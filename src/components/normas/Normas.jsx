import { useCallback, useDeferredValue, useEffect, useMemo, useRef, useState } from 'react';
import { ChevronDown, ChevronLeft, ChevronRight, Search } from 'lucide-react';
import { buscarNormas, caminoDe, extracto, loQueSeVe, marcar, palabrasDe, prepararBusqueda, VERSIONES } from '../../dominio/normas.js';
import { guardarLocal } from '../../servicios/almacen.js';
import { leerCapitulo } from '../../servicios/capitulosNormas.js';
import { esCriatura } from '../../dominio/criaturaNormas.js';
import { AlBestiario } from './AlBestiario.jsx';
import { NodoNormas } from './TextoNormas.jsx';

const CLAVE_VERSION = 'normas_version';
const POR_TANDA = 40;
const NADA = [];

const leerVersion = () => {
  try {
    const guardada = localStorage.getItem(CLAVE_VERSION);
    return VERSIONES.some((v) => v.clave === guardada) ? guardada : VERSIONES[0].clave;
  } catch {
    return VERSIONES[0].clave;
  }
};

const Marcado = ({ texto, palabras }) => marcar(texto, palabras).map((t, i) => (t.marcado ? <mark key={i}>{t.texto}</mark> : t.texto));

function Resultados({ resultados, palabras, capitulos, onAbrir }) {
  const [tope, setTope] = useState(POR_TANDA);
  if (!resultados.length) return <p className="cp-vacio cp-hueco">Nada coincide en esta versión. Prueba con menos palabras o cambia de versión.</p>;
  return (
    <>
      <p className="cp-vacio" role="status">
        {resultados.length === 1 ? 'Un apartado' : `${resultados.length} apartados`}
      </p>
      <ul className="nm-resultados">
        {resultados.slice(0, tope).map((r) => {
          const { nodos, t } = capitulos.get(r.capitulo);
          const camino = [t, ...caminoDe(nodos, r.indice).slice(1).map((i) => nodos[i].t)];
          return (
            <li key={`${r.capitulo}/${r.id}`}>
              <button type="button" onClick={() => onAbrir(r.capitulo, r.id)}>
                <b>
                  <Marcado texto={r.titulo} palabras={palabras} />
                </b>
                <small>{camino.join(', ')}</small>
                {r.texto && (
                  <span>
                    <Marcado texto={extracto(r.texto, palabras)} palabras={palabras} />
                  </span>
                )}
              </button>
            </li>
          );
        })}
      </ul>
      {resultados.length > tope && (
        <button type="button" className="pz-btn" onClick={() => setTope((n) => n + POR_TANDA)}>
          Enseñar más
        </button>
      )}
    </>
  );
}

function Hoja({ capitulo, nodos, id, palabras, onAbrir, vecinos, trasTitulo }) {
  const indice = Math.max(0, nodos.findIndex((n) => n.i === id));
  const { desde, hasta, hijos } = useMemo(() => loQueSeVe(nodos, indice), [nodos, indice]);
  const camino = caminoDe(nodos, indice);
  return (
    <article className="nm-hoja">
      {camino.length > 0 && (
        <nav className="nm-camino" aria-label="Estás en">
          {camino.map((i) => (
            <span key={i} className="inline-flex items-center gap-1">
              <button type="button" onClick={() => onAbrir(capitulo.id, nodos[i].i)}>
                {nodos[i].t}
              </button>
              <ChevronRight aria-hidden="true" />
            </span>
          ))}
          <span>{nodos[indice].t}</span>
        </nav>
      )}
      <div className="nm-texto">
        {nodos.slice(desde, hasta).map((nodo) => (
          <NodoNormas key={nodo.i} nodo={nodo} salto={nodos[desde].n} palabras={palabras} tras={trasTitulo(nodo)} />
        ))}
      </div>
      {hijos.length > 0 && (
        <ul className="nm-hijos">
          {hijos.map((i) => (
            <li key={nodos[i].i}>
              <button type="button" onClick={() => onAbrir(capitulo.id, nodos[i].i)}>
                {nodos[i].t} <ChevronRight aria-hidden="true" />
              </button>
            </li>
          ))}
        </ul>
      )}
      <div className="nm-pasar">
        {vecinos.antes && (
          <button type="button" className="pz-btn" onClick={() => onAbrir(...vecinos.antes.destino)}>
            <ChevronLeft aria-hidden="true" /> {vecinos.antes.titulo}
          </button>
        )}
        {vecinos.despues && (
          <button type="button" className="pz-btn" onClick={() => onAbrir(...vecinos.despues.destino)}>
            {vecinos.despues.titulo} <ChevronRight aria-hidden="true" />
          </button>
        )}
      </div>
    </article>
  );
}

// A dónde llevan «anterior» y «siguiente»: al apartado hermano o, si no hay, al
// capítulo de al lado.
function vecinosDe(indice, nodos, id, capitulo) {
  const i = Math.max(0, nodos.findIndex((n) => n.i === id));
  const { n } = nodos[i];
  const nodo = (j) => ({ titulo: nodos[j].t, destino: [capitulo, nodos[j].i] });
  const orden = indice.findIndex((c) => c.id === capitulo);
  const deCapitulo = (c) => c && { titulo: c.t, destino: [c.id, null] };
  let antes = null;
  let despues = null;
  for (let j = i - 1; n > 1 && j >= 0 && nodos[j].n >= n; j--) if (nodos[j].n === n) { antes = nodo(j); break; }
  for (let j = i + 1; n > 1 && j < nodos.length && nodos[j].n >= n; j++) if (nodos[j].n === n) { despues = nodo(j); break; }
  if (n === 1) {
    antes = deCapitulo(indice[orden - 1]);
    despues = deCapitulo(indice[orden + 1]);
  }
  return { antes, despues };
}

// Reglamento oficial de D&D en español, por versiones y con buscador.
// Con `bestiario` (lo que devuelve useBestiario), sus criaturas se pueden copiar.
export default function Normas({ bestiario, onVerCriatura }) {
  const [version, setVersion] = useState(leerVersion);
  const [indice, setIndice] = useState(null);
  const [capitulos, setCapitulos] = useState(() => new Map()); // id → { t, nodos }
  const [sitio, setSitio] = useState({ capitulo: null, nodo: null });
  const [consulta, setConsulta] = useState('');
  const [indiceAbierto, setIndiceAbierto] = useState(false);
  const [resaltar, setResaltar] = useState(NADA);
  const [fallo, setFallo] = useState(false);
  const [intento, setIntento] = useState(0);
  const arriba = useRef(null);

  const buscado = useDeferredValue(consulta);
  const palabras = useMemo(() => palabrasDe(buscado), [buscado]);
  const buscando = palabras.length > 0;
  const datos = VERSIONES.find((v) => v.clave === version);

  // El índice de la versión y, después, el capítulo abierto o todos si se busca.
  useEffect(() => {
    let vivo = true;
    setFallo(false);
    leerCapitulo(`${version}/indice`)
      .then(async (lista) => {
        if (!vivo) return;
        setIndice(lista);
        const abierto = lista.find((c) => c.id === sitio.capitulo) || lista[0];
        const hacenFalta = buscando ? lista : [abierto];
        const listos = await Promise.all(hacenFalta.map(async (c) => [c.id, { t: c.t, nodos: await leerCapitulo(`${version}/${c.id}`) }]));
        if (vivo) setCapitulos((previos) => (listos.every(([id]) => previos.has(id)) ? previos : new Map([...previos, ...listos])));
      })
      .catch(() => vivo && setFallo(true));
    return () => {
      vivo = false;
    };
  }, [version, sitio.capitulo, buscando, intento]);

  const todos = Boolean(indice) && indice.every((c) => capitulos.has(c.id));
  const entradas = useMemo(() => (buscando && todos ? prepararBusqueda(indice.map((c) => ({ id: c.id, nodos: capitulos.get(c.id).nodos }))) : null), [buscando, todos, indice, capitulos]);
  const resultados = useMemo(() => (entradas ? buscarNormas(entradas, buscado) : null), [entradas, buscado]);

  const abrir = useCallback(
    (capitulo, nodo) => {
      setResaltar(consulta ? palabrasDe(consulta) : NADA);
      setSitio({ capitulo, nodo });
      setConsulta('');
      setIndiceAbierto(false);
      requestAnimationFrame(() => {
        const caja = arriba.current;
        if (caja && caja.getBoundingClientRect().top < 0) window.scrollTo({ top: caja.getBoundingClientRect().top + window.scrollY - 70 });
      });
    },
    [consulta]
  );
  const cambiarVersion = (clave) => {
    guardarLocal(CLAVE_VERSION, clave);
    setVersion(clave);
    setIndice(null);
    setCapitulos(new Map());
    setSitio({ capitulo: null, nodo: null });
    setResaltar(NADA);
  };

  const trasTitulo = (nodo) => bestiario && esCriatura(nodo) && <AlBestiario nodo={nodo} version={version} bestiario={bestiario} onVer={onVerCriatura} />;

  const actual = indice?.find((c) => c.id === sitio.capitulo) || indice?.[0];
  const nodos = actual && capitulos.get(actual.id)?.nodos;

  return (
    <div className="nm">
      <header className="nm-cabecera">
        <div>
          <h1>Normas</h1>
          <p>El reglamento oficial de Dungeons & Dragons en español, en sus dos versiones.</p>
        </div>
        <div className="aj-opciones" role="radiogroup" aria-label="Versión de las reglas">
          {VERSIONES.map((v) => (
            <button key={v.clave} type="button" role="radio" aria-checked={version === v.clave} onClick={() => version !== v.clave && cambiarVersion(v.clave)}>
              {v.etiqueta}
            </button>
          ))}
        </div>
      </header>

      <div className="nm-buscar" ref={arriba}>
        <label className="el-buscar">
          <Search aria-hidden="true" />
          <input className="pz-campo" type="search" value={consulta} onChange={(e) => setConsulta(e.target.value)} placeholder="Busca en las normas…" aria-label="Buscar en las normas" enterKeyHint="search" />
        </label>
      </div>

      {fallo ? (
        <div className="cp-caja">
          <p>No se ha podido abrir el reglamento. Revisa la conexión.</p>
          <button type="button" className="pz-btn" onClick={() => setIntento((n) => n + 1)}>
            Volver a intentarlo
          </button>
        </div>
      ) : buscando ? (
        resultados ? (
          <Resultados key={buscado} resultados={resultados} palabras={palabras} capitulos={capitulos} onAbrir={abrir} />
        ) : (
          <p className="cp-vacio cp-hueco">Buscando en todo el reglamento…</p>
        )
      ) : (
        <div className="nm-cuerpo">
          <nav className={`nm-indice ${indiceAbierto ? '' : 'esta-cerrado'}`} aria-label="Capítulos">
            <button type="button" className="pz-btn" aria-expanded={indiceAbierto} onClick={() => setIndiceAbierto((v) => !v)}>
              {actual?.t || 'Capítulos'} <ChevronDown aria-hidden="true" />
            </button>
            <ul className="nm-capitulos">
              {(indice || []).map((c) => (
                <li key={c.id}>
                  <button type="button" aria-current={c.id === actual?.id ? 'page' : undefined} onClick={() => abrir(c.id, null)}>
                    {c.t}
                  </button>
                </li>
              ))}
            </ul>
          </nav>
          {nodos ? (
            <Hoja capitulo={actual} nodos={nodos} id={sitio.nodo} palabras={resaltar} onAbrir={abrir} trasTitulo={trasTitulo} vecinos={vecinosDe(indice, nodos, sitio.nodo, actual.id)} />
          ) : (
            <p className="cp-vacio cp-hueco">Abriendo…</p>
          )}
        </div>
      )}

      <footer className="nm-fuente">
        <p>
          De dónde salen: del documento de referencia del sistema (SRD {datos.corta}), que es la parte de las reglas que Wizards of the Coast publica gratis y en español. Los manuales completos traen además contenido
          que no está aquí, como más subclases, conjuros y monstruos.{' '}
          <a href="https://www.dndbeyond.com/srd" target="_blank" rel="noreferrer">
            Página oficial
          </a>{' '}
          y{' '}
          <a href={datos.pdf} target="_blank" rel="noreferrer">
            documento original en PDF
          </a>
          .
        </p>
        <p>{datos.atribucion}</p>
        <p>El texto se ha pasado del PDF a esta página sin cambiar su contenido.</p>
      </footer>
    </div>
  );
}
