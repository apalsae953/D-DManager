import { useMemo, useState } from 'react';
import { Dices, Heart, Minus, Plus, Search, Shield } from 'lucide-react';
import { filtrarCriaturas, nombresDeGrupo, textoDesafio, tirarIniciativa, TRAMOS_DESAFIO } from '../../dominio/participantes.js';
import { Pestanas } from '../comunes/Pestanas.jsx';
import { Ventana } from '../comunes/Ventana.jsx';

const POR_TANDA = 60;
const plural = (n, uno, varios) => `${n} ${n === 1 ? uno : varios}`;

function Filtros({ titulo, opciones, valor, onCambiar }) {
  return (
    <div className="el-filtros" role="group" aria-label={titulo}>
      {opciones.map(([clave, etiqueta, Icono]) => (
        <button key={clave} type="button" aria-pressed={valor === clave} onClick={() => onCambiar(valor === clave ? '' : clave)}>
          {Icono && <Icono aria-hidden="true" />}
          {etiqueta}
        </button>
      ))}
    </div>
  );
}

function Criatura({ criatura, cantidad, onCambiar }) {
  const { nombre, original, detalle, vida, armadura, desafio, color, Icono } = criatura;
  return (
    <li className={`el-criatura ${cantidad ? 'esta-elegida' : ''}`} style={{ '--el-color': color }}>
      <button type="button" className="el-criatura-boton" onClick={() => onCambiar(cantidad + 1)} aria-label={`Añadir ${nombre}, desafío ${textoDesafio(desafio)}`}>
        <span className="el-emblema" aria-hidden="true">
          <Icono />
        </span>
        <span className="el-nombre">
          <b>{nombre}</b>
          {original && original !== nombre && <i>{original}</i>}
          <small>{detalle}</small>
          <span className="el-cifras">
            <span title="Clase de armadura">
              <Shield aria-hidden="true" /> {armadura}
            </span>
            <span title="Puntos de vida">
              <Heart aria-hidden="true" /> {vida}
            </span>
          </span>
        </span>
        <span className="el-desafio" title="Desafío">
          <small>ND</small>
          {textoDesafio(desafio)}
        </span>
      </button>
      {cantidad > 0 && (
        <span className="el-cantidad">
          <button type="button" onClick={() => onCambiar(cantidad - 1)} aria-label={`Quitar un ${nombre}`}>
            <Minus />
          </button>
          <output aria-label={`${nombre} elegidos`}>{cantidad}</output>
          <button type="button" onClick={() => onCambiar(cantidad + 1)} aria-label={`Otro ${nombre}`}>
            <Plus />
          </button>
        </span>
      )}
    </li>
  );
}

function Casilla({ marcada, onCambiar, children }) {
  return (
    <label className="el-casilla">
      <input type="checkbox" checked={marcada} onChange={(e) => onCambiar(e.target.checked)} />
      {children}
    </label>
  );
}

// Alta de participantes en la iniciativa, igual en todos los modos. Las criaturas se
// eligen por tarjetas, tantas como haga falta y de una vez.
//  - `criaturas`: { id, nombre, original, detalle, grupo, desafio, vida, armadura,
//    iniciativa, propia, color, Icono, extra }. `extra` va tal cual al participante.
//  - `grupos`: [clave, etiqueta, Icono] por los que se puede filtrar.
//  - `personajes`: resúmenes de la campaña; `extraDe(resumen)`, sus campos propios.
export function ElegirParticipantes({ onCerrar, onAgregar, participantes, personajes, extraDe, criaturas, grupos, textos, empezarEn = 'criaturas' }) {
  const [pestana, setPestana] = useState(empezarEn);
  const [filtro, setFiltro] = useState({ texto: '', grupo: '', tramo: '', propias: false });
  const [tope, setTope] = useState(POR_TANDA);
  const [elegidas, setElegidas] = useState({}); // id → cuántas
  const [juntas, setJuntas] = useState(true);
  const [ocultas, setOcultas] = useState(true);
  const [marcados, setMarcados] = useState({}); // id de personaje → iniciativa escrita ('' = la tira la web)
  const [mano, setMano] = useState({ nombre: '', vida: '', armadura: '', iniciativa: '', cuantos: 1 });

  const filtrar = (cambios) => {
    setFiltro((f) => ({ ...f, ...cambios }));
    setTope(POR_TANDA);
  };
  const visibles = useMemo(() => filtrarCriaturas(criaturas, filtro), [criaturas, filtro]);
  const enUso = participantes.map((p) => p.nombre_visible || '');
  const dentro = new Set(participantes.map((p) => p.personaje_id).filter(Boolean));
  const libres = personajes.filter((p) => !dentro.has(p.id));
  const seleccion = criaturas.filter((c) => elegidas[c.id]);
  const total = seleccion.reduce((suma, c) => suma + elegidas[c.id], 0);
  const listos = libres.filter((p) => p.id in marcados);

  const poner = (id) => (n) => setElegidas((previas) => ({ ...previas, [id]: Math.min(30, Math.max(0, n)) }));

  const agregarGrupo = (base, cuantos, modificador, comun) => {
    const compartida = tirarIniciativa(modificador);
    nombresDeGrupo(base, cuantos, enUso).forEach((nombre_visible) =>
      onAgregar({ personaje_id: null, ...comun, nombre_visible, iniciativa: juntas ? compartida : tirarIniciativa(modificador), visible_para_jugadores: !ocultas })
    );
  };
  const agregarCriaturas = () => {
    seleccion.forEach((c) => agregarGrupo(c.nombre, elegidas[c.id], c.iniciativa, { ...c.extra, pv_actual: c.vida, pv_maximo: c.vida, clase_armadura: c.armadura }));
    onCerrar();
  };
  const agregarPersonajes = () => {
    listos.forEach((p) => {
      const escrita = marcados[p.id];
      onAgregar({
        ...extraDe?.(p),
        personaje_id: p.id,
        nombre_visible: p.nombre || 'Sin nombre',
        iniciativa: escrita === '' ? tirarIniciativa(p.modificadorIniciativa) : Number(escrita) || 0,
        pv_actual: p.pvActual,
        pv_maximo: p.pvMaximo,
        clase_armadura: p.clase_armadura,
        visible_para_jugadores: true,
      });
    });
    onCerrar();
  };
  const agregarAMano = (e) => {
    e.preventDefault();
    const nombre = mano.nombre.trim();
    if (!nombre) return;
    const vida = Math.max(1, Number(mano.vida) || 1);
    const comun = { personaje_id: null, pv_actual: vida, pv_maximo: vida, clase_armadura: Number(mano.armadura) || 10, visible_para_jugadores: !ocultas };
    nombresDeGrupo(nombre, Math.min(30, Math.max(1, Number(mano.cuantos) || 1)), enUso).forEach((nombre_visible) =>
      onAgregar({ ...comun, nombre_visible, iniciativa: mano.iniciativa === '' ? tirarIniciativa() : Number(mano.iniciativa) || 0 })
    );
    onCerrar();
  };

  const alternar = (id) =>
    setMarcados((previos) => {
      const { [id]: estaba, ...resto } = previos;
      return estaba === undefined ? { ...previos, [id]: '' } : resto;
    });
  const casillaOcultas = (
    <Casilla marcada={ocultas} onCambiar={setOcultas}>
      Ocultas para los jugadores
    </Casilla>
  );

  const pie = {
    criaturas: (
      <>
        {seleccion.length > 0 && (
          <div className="el-opciones">
            {total > 1 && (
              <Casilla marcada={juntas} onCambiar={setJuntas}>
                Misma iniciativa para las iguales
              </Casilla>
            )}
            {casillaOcultas}
          </div>
        )}
        <button type="button" className="pz-btn es-fuerte" disabled={!total} onClick={agregarCriaturas}>
          {total ? `Añadir ${plural(total, ...textos.criatura)}` : 'Toca las que quieras añadir'}
        </button>
      </>
    ),
    personajes: libres.length > 0 && (
      <button type="button" className="pz-btn es-fuerte" disabled={!listos.length} onClick={agregarPersonajes}>
        {listos.length ? `Añadir ${plural(listos.length, ...textos.personaje)}` : 'Marca quién entra'}
      </button>
    ),
    mano: (
      <>
        <div className="el-opciones">{casillaOcultas}</div>
        <button type="submit" form="el-mano" className="pz-btn es-fuerte" disabled={!mano.nombre.trim()}>
          Añadir a la iniciativa
        </button>
      </>
    ),
  };

  return (
    <Ventana titulo="Añadir a la iniciativa" onCerrar={onCerrar} ancho="es-ancha" className="elegir" pie={pie[pestana]}>
      <Pestanas
        etiqueta="Qué añadir"
        activa={pestana}
        onCambiar={setPestana}
        pestanas={[
          { clave: 'criaturas', etiqueta: textos.pestanaCriaturas },
          { clave: 'personajes', etiqueta: textos.pestanaPersonajes },
          { clave: 'mano', etiqueta: 'A mano' },
        ]}
      />

      {pestana === 'criaturas' && (
        <>
          <label className="el-buscar">
            <Search aria-hidden="true" />
            <input className="pz-campo" type="search" value={filtro.texto} onChange={(e) => filtrar({ texto: e.target.value })} placeholder={textos.buscar} aria-label={textos.buscar} />
          </label>
          <Filtros titulo="Desafío" valor={filtro.tramo} onCambiar={(tramo) => filtrar({ tramo })} opciones={TRAMOS_DESAFIO.map((t) => [t.clave, `ND ${t.etiqueta.toLowerCase()}`])} />
          <Filtros
            titulo="Tipo"
            valor={filtro.propias ? 'propias' : filtro.grupo}
            onCambiar={(clave) => filtrar(clave === 'propias' ? { propias: true, grupo: '' } : { propias: false, grupo: clave })}
            opciones={[...(criaturas.some((c) => c.propia) ? [['propias', 'Creadas por ti']] : []), ...grupos]}
          />
          {visibles.length === 0 ? (
            <p className="cp-vacio cp-hueco">Nada coincide. Prueba con otro filtro o añádela a mano.</p>
          ) : (
            <ul className="el-lista">
              {visibles.slice(0, tope).map((c) => (
                <Criatura key={c.id} criatura={c} cantidad={elegidas[c.id] || 0} onCambiar={poner(c.id)} />
              ))}
            </ul>
          )}
          {visibles.length > tope && (
            <button type="button" className="pz-btn" onClick={() => setTope((t) => t + POR_TANDA)}>
              Enseñar más ({visibles.length - tope})
            </button>
          )}
        </>
      )}

      {pestana === 'personajes' &&
        (libres.length === 0 ? (
          <p className="cp-vacio cp-hueco">{personajes.length ? 'Ya están todos en la iniciativa.' : 'Aún no hay nadie en la campaña.'}</p>
        ) : (
          <>
            <div className="el-cabeza">
              <p className="cp-vacio">Escribe lo que haya sacado cada cual. Si lo dejas vacío, lo tira la web.</p>
              <button type="button" className="pz-btn" onClick={() => setMarcados(listos.length === libres.length ? {} : Object.fromEntries(libres.map((p) => [p.id, marcados[p.id] ?? ''])))}>
                {listos.length === libres.length ? 'Ninguno' : 'Marcar todos'}
              </button>
            </div>
            <ul className="el-personajes">
              {libres.map((p) => (
                <li key={p.id} className={p.id in marcados ? 'esta-elegida' : ''}>
                  <Casilla marcada={p.id in marcados} onCambiar={() => alternar(p.id)}>
                    <span className="el-nombre">
                      <b>{p.nombre || 'Sin nombre'}</b>
                      <small>
                        {p.clase} de nivel {p.nivel}, {p.pvActual}/{p.pvMaximo} PV, CA {p.clase_armadura}
                      </small>
                    </span>
                  </Casilla>
                  <input
                    className="pz-campo"
                    type="number"
                    inputMode="numeric"
                    value={marcados[p.id] ?? ''}
                    onChange={(e) => setMarcados((previos) => ({ ...previos, [p.id]: e.target.value }))}
                    placeholder={`d20${p.modificadorIniciativa >= 0 ? '+' : ''}${p.modificadorIniciativa || 0}`}
                    aria-label={`Iniciativa de ${p.nombre || 'este personaje'}`}
                  />
                  <button
                    type="button"
                    className="pz-icono"
                    onClick={() => setMarcados((previos) => ({ ...previos, [p.id]: String(tirarIniciativa(p.modificadorIniciativa)) }))}
                    aria-label={`Tirar la iniciativa de ${p.nombre || 'este personaje'}`}
                    title="Tirar"
                  >
                    <Dices />
                  </button>
                </li>
              ))}
            </ul>
          </>
        ))}

      {pestana === 'mano' && (
        <form id="el-mano" className="el-mano" onSubmit={agregarAMano}>
          {[
            ['nombre', 'Nombre', 'text', textos.ejemploMano],
            ['vida', 'Puntos de vida', 'number', '10'],
            ['armadura', 'Clase de armadura', 'number', '10'],
            ['iniciativa', 'Iniciativa', 'number', 'La tira la web'],
            ['cuantos', 'Cuántas', 'number', '1'],
          ].map(([clave, etiqueta, tipo, ejemplo]) => (
            <label key={clave} className={clave === 'nombre' ? 'es-ancha' : ''}>
              {etiqueta}
              <input className="pz-campo" type={tipo} inputMode={tipo === 'number' ? 'numeric' : undefined} value={mano[clave]} placeholder={ejemplo} onChange={(e) => setMano((m) => ({ ...m, [clave]: e.target.value }))} />
            </label>
          ))}
        </form>
      )}
    </Ventana>
  );
}
