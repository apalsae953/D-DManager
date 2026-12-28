import { useCallback, useDeferredValue, useEffect, useMemo, useRef, useState } from 'react';
import { Dices, Search, SlidersHorizontal, X } from 'lucide-react';
import { COLABORACION, COLABORACIONES, GRUPOS } from '../../datos/bichopedia/colaboraciones.js';
import { ORDENES, TRAMOS, agrupar, cargarCatalogo, cromosDeMesa, filtrarCromos } from '../../dominio/bichopedia.js';
import { guardarLocal } from '../../servicios/almacen.js';
import { claveTipo, etiquetaTipo } from '../panel-master/criaturasDnd.js';
import { Cromo, Silueta } from './Cromo.jsx';
import { FichaBicho } from './FichaBicho.jsx';
import { LlevarACampana } from './LlevarACampana.jsx';

const POR_TANDA = 60;
const SIN_FILTROS = { texto: '', grupo: '', colab: '', tipo: '', tramo: '', fichados: false };
const CLAVE_GRUPO = 'dnd_bichopedia_grupo';

function leerGrupo() {
  try {
    const { heroes, nivel } = JSON.parse(localStorage.getItem(CLAVE_GRUPO)) || {};
    if (heroes >= 1 && heroes <= 10 && nivel >= 1 && nivel <= 20) return { heroes, nivel };
  } catch {
    // Lo guardado no vale: se usa el de siempre.
  }
  return { heroes: 4, nivel: 5 };
}

function useCatalogo() {
  const [estado, setEstado] = useState({});
  const [intento, setIntento] = useState(0);
  useEffect(() => {
    let vivo = true;
    setEstado({});
    cargarCatalogo().then(
      (catalogo) => vivo && setEstado({ catalogo }),
      () => vivo && setEstado({ fallo: true })
    );
    return () => {
      vivo = false;
    };
  }, [intento]);
  return { ...estado, reintentar: () => setIntento((n) => n + 1) };
}

function Fichas({ titulo, children, className = '' }) {
  return (
    <div className={`el-filtros ${className}`} role="group" aria-label={titulo}>
      {children}
    </div>
  );
}
const Ficha = ({ activa, onClick, children, ...resto }) => (
  <button type="button" aria-pressed={activa} onClick={onClick} {...resto}>
    {children}
  </button>
);

// Todas las criaturas en un álbum de cromos, cada una con su colaboración.
//  - `campana`: dentro del panel de una campaña. { heroes, nivel, fichados (Set de ids),
//    onFichar(cromo), onSoltar(cromo), onAIniciativa(cromo, cuantos) }.
//  - `campanas`, `onLlevar`, `onAbrirCampana`, `onCrearCampana`: fuera de ellas.
export function Bichopedia({ bestiario, campana, campanas = [], onLlevar, onAbrirCampana, onCrearCampana }) {
  const { catalogo, fallo, reintentar } = useCatalogo();
  const [filtro, setFiltro] = useState(SIN_FILTROS);
  const [orden, setOrden] = useState('colab');
  const [afinando, setAfinando] = useState(false);
  const [tope, setTope] = useState(POR_TANDA);
  const [abierto, setAbierto] = useState(null); // { cromo, sorpresa }
  const [llevando, setLlevando] = useState(null);
  const [cuantos, setCuantos] = useState(1);
  const [grupo, setGrupo] = useState(() => (campana?.heroes ? { heroes: Math.min(10, campana.heroes), nivel: campana.nivel } : leerGrupo()));

  const filtrar = (cambios) => {
    setFiltro((f) => ({ ...f, ...cambios }));
    setTope(POR_TANDA);
  };
  const cambiarGrupo = (nuevo) => {
    setGrupo(nuevo);
    if (!campana?.heroes) guardarLocal(CLAVE_GRUPO, nuevo);
  };

  const cromos = useMemo(() => {
    if (!catalogo) return [];
    return [...catalogo.cromos, ...cromosDeMesa(bestiario.todos, catalogo.siluetaDeTipo)].map((c) => ({ ...c, tipo: claveTipo(c.tipo) }));
  }, [catalogo, bestiario.todos]);
  const porColab = useMemo(() => cromos.reduce((cuenta, c) => cuenta.set(c.colab, (cuenta.get(c.colab) || 0) + 1), new Map()), [cromos]);
  const tipos = useMemo(() => [...new Set(cromos.map((c) => c.tipo))].map((t) => [t, etiquetaTipo(t)]).sort((a, b) => a[1].localeCompare(b[1], 'es')), [cromos]);

  // La búsqueda va por detrás de lo que se escribe: así el campo nunca se atasca.
  const pausado = useDeferredValue(filtro);
  const fichados = campana?.fichados;
  const visibles = useMemo(() => {
    const lista = filtrarCromos(cromos, pausado);
    return pausado.fichados ? lista.filter((c) => fichados?.has(c.id)) : lista;
  }, [cromos, pausado, fichados]);
  const grupos = useMemo(() => agrupar(visibles, orden, etiquetaTipo), [visibles, orden]);

  // Solo se pintan los primeros; al acercarse al final salen más.
  const final = useRef(null);
  const quedan = visibles.length > tope;
  useEffect(() => {
    if (!quedan || !final.current) return undefined;
    const vigia = new IntersectionObserver(([e]) => e.isIntersecting && setTope((t) => t + POR_TANDA), { rootMargin: '900px' });
    vigia.observe(final.current);
    return () => vigia.disconnect();
  }, [quedan, tope]);

  const abrir = useCallback((cromo) => {
    setCuantos(1);
    setAbierto({ cromo });
  }, []);
  const sorprender = () => {
    const otros = visibles.filter((c) => c.id !== abierto?.cromo.id);
    const cromo = otros[Math.floor(Math.random() * otros.length)];
    if (!cromo) return;
    setCuantos(1);
    setAbierto({ cromo, sorpresa: true });
  };

  if (fallo) {
    return (
      <div className="bp cp-hueco">
        <p className="cp-vacio">No se ha podido abrir la Bichopedia. Revisa la conexión.</p>
        <button type="button" className="pz-btn mt-3" onClick={reintentar}>
          Probar otra vez
        </button>
      </div>
    );
  }
  if (!catalogo) return <p className="bp cp-vacio cp-hueco">Despertando a los bichos…</p>;

  const sellos = filtro.grupo ? COLABORACIONES.filter((c) => c.grupo === filtro.grupo && porColab.get(c.clave)) : [];
  const afinados = Number(Boolean(filtro.tipo)) + Number(Boolean(filtro.tramo));
  const elegida = COLABORACION[filtro.colab];
  let pintados = 0;

  return (
    <div className="bp">
      <header className="bp-portada">
        <h1>Bichopedia</h1>
        <p>
          {cromos.length} bichos de {porColab.size} sitios distintos. Toca uno para ver su ficha, {campana ? 'meterlo en la iniciativa o ficharlo para luego' : 'saber si podéis con él y llevártelo a una campaña'}.
        </p>
      </header>

      <div className="bp-barra">
        <label className="el-buscar">
          <Search aria-hidden="true" />
          <input className="pz-campo" type="search" value={filtro.texto} onChange={(e) => filtrar({ texto: e.target.value })} placeholder="Creeper, pepinillo, dragón…" aria-label="Buscar un bicho" />
        </label>
        <label className="bp-orden">
          <span>Ordenar por</span>
          <select
            className="pz-campo"
            value={orden}
            onChange={(e) => {
              setOrden(e.target.value);
              setTope(POR_TANDA);
            }}
          >
            {ORDENES.map((o) => (
              <option key={o.clave} value={o.clave}>
                {o.etiqueta}
              </option>
            ))}
          </select>
        </label>
        <button type="button" className="pz-btn" aria-expanded={afinando} onClick={() => setAfinando((a) => !a)}>
          <SlidersHorizontal aria-hidden="true" /> Afinar{afinados > 0 && ` (${afinados})`}
        </button>
        <button type="button" className="pz-btn es-fuerte" disabled={!visibles.length} onClick={sorprender}>
          <Dices aria-hidden="true" /> Sorpréndeme
        </button>
      </div>

      <Fichas titulo="De dónde vienen">
        <Ficha activa={!filtro.grupo && !filtro.fichados} onClick={() => filtrar({ grupo: '', colab: '', fichados: false })}>
          Todos
        </Ficha>
        {fichados?.size > 0 && (
          <Ficha activa={filtro.fichados} onClick={() => filtrar({ grupo: '', colab: '', fichados: true })}>
            Fichados aquí ({fichados.size})
          </Ficha>
        )}
        {GRUPOS.map((g) => (
          <Ficha key={g.clave} activa={filtro.grupo === g.clave} onClick={() => filtrar({ grupo: g.clave, colab: '', fichados: false })}>
            {g.etiqueta}
          </Ficha>
        ))}
      </Fichas>

      {sellos.length > 1 && (
        <Fichas titulo="Colaboración" className="bp-sellos">
          {sellos.map((c) => (
            <Ficha key={c.clave} activa={filtro.colab === c.clave} onClick={() => filtrar({ colab: filtro.colab === c.clave ? '' : c.clave })} style={{ '--bp': c.color }}>
              <Silueta nombre={c.icono} className="bp-marca" /> {c.nombre} <small>{porColab.get(c.clave)}</small>
            </Ficha>
          ))}
        </Fichas>
      )}

      {afinando && (
        <div className="bp-afinar">
          <Fichas titulo="Fuerza">
            {TRAMOS.map((t) => (
              <Ficha key={t.clave} activa={filtro.tramo === t.clave} onClick={() => filtrar({ tramo: filtro.tramo === t.clave ? '' : t.clave })} title={t.texto}>
                {t.etiqueta}
              </Ficha>
            ))}
          </Fichas>
          <select className="pz-campo" value={filtro.tipo} onChange={(e) => filtrar({ tipo: e.target.value })} aria-label="Tipo de bicho">
            <option value="">Cualquier tipo</option>
            {tipos.map(([clave, etiqueta]) => (
              <option key={clave} value={clave}>
                {etiqueta}
              </option>
            ))}
          </select>
        </div>
      )}

      {elegida && orden !== 'colab' && (
        <p className="bp-elegida">
          <b>{elegida.nombre}.</b> {elegida.texto}
        </p>
      )}

      {visibles.length === 0 && (
        <div className="cp-hueco">
          <p className="cp-vacio">Aquí no hay ningún bicho así. Todavía.</p>
          <button type="button" className="pz-btn mt-3" onClick={() => filtrar(SIN_FILTROS)}>
            <X aria-hidden="true" /> Quitar los filtros
          </button>
        </div>
      )}

      {grupos.map((g) => {
        if (pintados >= tope) return null;
        const suyos = g.cromos.slice(0, tope - pintados);
        pintados += suyos.length;
        const colab = orden === 'colab' && COLABORACION[g.clave];
        return (
          <section key={g.clave} className="bp-tanda" style={colab ? { '--bp': colab.color } : undefined}>
            <header>
              {colab && <Silueta nombre={colab.icono} />}
              <h2>{g.etiqueta}</h2>
              <span>{g.cromos.length}</span>
              {g.texto && <p>{g.texto}</p>}
            </header>
            <ul className="bp-album">
              {suyos.map((c) => (
                <li key={c.id}>
                  <Cromo cromo={c} onAbrir={abrir} fichado={fichados?.has(c.id)} />
                </li>
              ))}
            </ul>
          </section>
        );
      })}
      {quedan && (
        <button ref={final} type="button" className="pz-btn bp-mas" onClick={() => setTope((t) => t + POR_TANDA)}>
          Enseñar más ({visibles.length - tope})
        </button>
      )}

      <details className="bp-creditos">
        <summary>De dónde sale todo esto</summary>
        <p>
          Los textos están escritos aquí. Cada ficha dice si sus cifras son las oficiales, si tiene licencia abierta o si es una versión nuestra. Los nombres y las marcas son de sus dueños, que no tienen nada que ver con esta web.
        </p>
        <p>
          Los clásicos salen de los documentos de referencia 5.1 y 5.2.1 de D&amp;D, de Wizards of the Coast, con licencia <a href="https://creativecommons.org/licenses/by/4.0/deed.es" target="_blank" rel="noreferrer">CC BY 4.0</a>. Los de Kobold Press, de <i lang="en">Tome of Beasts</i> y <i lang="en">Creature Codex</i>, con la <a href="/licencias/ogl-1.0a.txt" target="_blank" rel="noreferrer">Open Game License 1.0a</a>. Las siluetas son de <a href="https://game-icons.net" target="_blank" rel="noreferrer">game-icons.net</a> (Lorc, Delapouite y otros), con licencia <a href="https://creativecommons.org/licenses/by/3.0/deed.es" target="_blank" rel="noreferrer">CC BY 3.0</a>, y algunas son nuestras.
        </p>
      </details>

      {abierto && !llevando && (
        <FichaBicho
          key={abierto.cromo.id}
          cromo={abierto.cromo}
          sorpresa={abierto.sorpresa}
          onCerrar={() => setAbierto(null)}
          grupo={grupo}
          onGrupo={cambiarGrupo}
          cuantos={cuantos}
          onCuantos={setCuantos}
          campana={campana}
          onLlevar={onLlevar && setLlevando}
          onGuardar={bestiario.crearMonstruo && (({ id, ...monstruo }) => bestiario.crearMonstruo(monstruo))}
          guardado={bestiario.todos.some((m) => m.propietario_id === bestiario.userId && m.nombre === abierto.cromo.nombre)}
        />
      )}
      {llevando && (
        <LlevarACampana
          cromo={llevando}
          campanas={campanas}
          cuantos={cuantos}
          onCuantos={setCuantos}
          onLlevar={onLlevar}
          onAbrirCampana={onAbrirCampana}
          onCrearCampana={onCrearCampana}
          onCerrar={() => setLlevando(null)}
        />
      )}
    </div>
  );
}
