import { useEffect, useState } from 'react';
import { Check, Copy, Dices } from 'lucide-react';
import { useAvisos } from '../../contexto/ContextoAvisos.jsx';
import { TIPOS_NOMBRE } from '../../datos/generadores.js';
import { DIFICULTADES, generarNombres, proponerRecompensa } from '../../dominio/generadores.js';
import { nuevaFaccion, nuevoPnj, poner } from '../../dominio/mundo.js';
import { leerSistema, SISTEMA_JUJUTSU, SISTEMA_TIERRA_MEDIA } from '../../dominio/sistemas.js';
import { Pieza3D } from '../../piezas3d/Pieza3D.jsx';
import { useRevelar } from '../../piezas3d/useRevelar.js';
import { ElegirQuien, EntregarAMano, useEntregar } from './Entregar.jsx';
import '../../estilos/mundo.css';

// A qué parte del mundo puede ir cada tipo de nombre.
const DESTINO = {
  personaje: ['pnj', 'Guardar como personaje', (nombre) => nuevoPnj({ nombre })],
  ciudad: ['facciones', 'Guardar como lugar', (nombre) => nuevaFaccion({ nombre, tipo: 'lugar' })],
  reino: ['facciones', 'Guardar como lugar', (nombre) => nuevaFaccion({ nombre, tipo: 'lugar' })],
  lugar: ['facciones', 'Guardar como lugar', (nombre) => nuevaFaccion({ nombre, tipo: 'lugar' })],
  grupo: ['facciones', 'Guardar como facción', (nombre) => nuevaFaccion({ nombre })],
};

function Nombres({ sistema, cambiar }) {
  const { avisar } = useAvisos();
  const clave = leerSistema(sistema);
  const tipos = TIPOS_NOMBRE[clave];
  const [tipo, setTipo] = useState(tipos[0][0]);
  const [nombres, setNombres] = useState(() => generarNombres({ sistema: clave, tipo: tipos[0][0] }));
  const [copiado, setCopiado] = useState(null);
  const [guardados, setGuardados] = useState([]);
  const pedir = (cual) => {
    setTipo(cual);
    setNombres(generarNombres({ sistema: clave, tipo: cual }));
    setCopiado(null);
  };
  const [lista, accion, fabricar] = DESTINO[tipo] || [];
  return (
    <section className="cp-caja">
      <div className="mu-cabeza">
        <h2>Nombres</h2>
        <button type="button" className="pz-btn es-fuerte" onClick={() => pedir(tipo)}>
          <Dices aria-hidden="true" /> Otros ocho
        </button>
      </div>
      <div className="mu-ambientes" role="group" aria-label="De qué">
        {tipos.map(([c, etiqueta]) => (
          <button key={c} type="button" className="mu-pastilla" aria-pressed={c === tipo} onClick={() => pedir(c)}>
            {etiqueta}
          </button>
        ))}
      </div>
      <ul className="mu-nombres" aria-live="polite">
        {nombres.map((n) => (
          <li key={n}>
            <span>{n}</span>
            <div className="mu-acciones">
              {lista && (
                <button
                  type="button"
                  className="mu-enlace"
                  disabled={guardados.includes(n)}
                  onClick={() => {
                    cambiar((m) => poner(m, lista, fabricar(n)));
                    setGuardados((g) => [...g, n]);
                  }}
                >
                  {guardados.includes(n) ? 'Guardado' : accion}
                </button>
              )}
              <button
                type="button"
                className="pz-icono"
                aria-label={`Copiar ${n}`}
                title="Copiar"
                onClick={async () => {
                  try {
                    await navigator.clipboard.writeText(n);
                    setCopiado(n);
                  } catch {
                    avisar.aviso('El navegador no deja copiar. Selecciónalo a mano.');
                  }
                }}
              >
                {copiado === n ? <Check /> : <Copy />}
              </button>
            </div>
          </li>
        ))}
      </ul>
      {clave === SISTEMA_TIERRA_MEDIA && <p className="mu-pista">Los nombres de persona salen de las listas del manual. Los de pueblos, posadas, ruinas, reliquias y compañías los inventa esta web.</p>}
    </section>
  );
}

const PALABRA = { [SISTEMA_JUJUTSU]: 'Hechiceros', [SISTEMA_TIERRA_MEDIA]: 'Héroes' };
const DE_DONDE = {
  [SISTEMA_JUJUTSU]: 'del compendio de herramientas malditas, según el grado que toca por nivel',
  [SISTEMA_TIERRA_MEDIA]: 'de las tablas de tesoro mágico, y cuanto más nivel, mejores',
};

// Botín a la medida del combate, para repartirlo con un toque.
// Cuánto rebosa el cofre.
const CUANTO_BRILLA = { facil: 0.25, medio: 0.5, dificil: 0.75, mortal: 1 };

function Recompensas({ sistema, mesa, fichas, cargarObjetos, media }) {
  const entregar = useEntregar(mesa, fichas);
  const jujutsu = sistema === SISTEMA_JUJUTSU;
  const [objetos, setObjetos] = useState(null);
  const [jugadores, setJugadores] = useState(fichas.length || 4);
  const [nivel, setNivel] = useState(media || 3);
  const [dificultad, setDificultad] = useState('medio');
  const [botin, setBotin] = useState(null);
  const { orden, abriendo, abrir } = useRevelar(jujutsu ? 1500 : 1000);
  useEffect(() => {
    let vivo = true;
    cargarObjetos().then(
      (lista) => vivo && setObjetos(lista),
      () => vivo && setObjetos([])
    );
    return () => {
      vivo = false;
    };
  }, [cargarObjetos]);

  const generar = () => {
    const nuevo = proponerRecompensa({ sistema, nivel, jugadores, dificultad, objetos });
    setBotin(null);
    abrir({ cuanto: CUANTO_BRILLA[dificultad] }, () => setBotin(nuevo));
  };
  const numero = (poner, maximo) => (e) => poner(Math.max(1, Math.min(maximo, Math.floor(Number(e.target.value) || 1))));
  const unidad = jujutsu ? '$' : 'po';
  const parte = botin && fichas.length ? Math.floor(botin.cantidad / fichas.length) : 0;
  const dinero = (n) => (jujutsu ? { objetos: [], dinero: n } : { objetos: [], monedas: { po: n } });
  const quitar = (o) => setBotin((b) => ({ ...b, objetos: b.objetos.filter((x) => x !== o) }));

  return (
    <section className="cp-caja">
      <h2>Recompensas</h2>
      <div className="mu-cifras">
        <label className="mu-campo">
          <span className="mu-rotulo">{PALABRA[sistema] || 'Jugadores'}</span>
          <input className="pz-campo" type="number" min="1" max="12" inputMode="numeric" value={jugadores} onChange={numero(setJugadores, 12)} />
        </label>
        <label className="mu-campo">
          <span className="mu-rotulo">Nivel medio</span>
          <input className="pz-campo" type="number" min="1" max="20" inputMode="numeric" value={nivel} onChange={numero(setNivel, 20)} />
        </label>
        <label className="mu-campo">
          <span className="mu-rotulo">Combate</span>
          <select className="pz-campo" value={dificultad} onChange={(e) => setDificultad(e.target.value)}>
            {DIFICULTADES.map(([clave, etiqueta]) => (
              <option key={clave} value={clave}>
                {etiqueta}
              </option>
            ))}
          </select>
        </label>
      </div>
      <Pieza3D escena={jujutsu ? 'sellada' : 'cofre'} orden={orden} />
      <div className="cp-botones">
        <button type="button" className="pz-btn es-fuerte" disabled={!objetos || abriendo} onClick={generar}>
          <Dices aria-hidden="true" /> {orden ? 'Otro botín' : 'Generar botín'}
        </button>
      </div>
      {botin && (
        <ul className="mu-vistas" aria-live="polite">
          {botin.cantidad > 0 && (
            <li>
              <b>
                {botin.cantidad.toLocaleString('es-ES')} {unidad}
              </b>
              {parte > 0 && (
                <div className="cp-botones">
                  <button
                    type="button"
                    className="pz-btn"
                    onClick={async () => {
                      const hechos = await Promise.all(fichas.map((f) => entregar(f.id, dinero(parte), 'Tu parte del botín')));
                      if (hechos.every(Boolean)) setBotin((b) => ({ ...b, cantidad: 0 }));
                    }}
                  >
                    Repartir: {parte.toLocaleString('es-ES')} {unidad} cada uno
                  </button>
                  <ElegirQuien fichas={fichas} etiqueta="Todo para…" onElegir={async (para) => (await entregar(para, dinero(botin.cantidad))) && setBotin((b) => ({ ...b, cantidad: 0 }))} />
                </div>
              )}
            </li>
          )}
          {botin.objetos.map((o) => (
            <li key={`${o.nombre} ${o.rareza}`}>
              <b>{o.etiqueta || o.nombre}</b>
              <small>{[o.clase, o.rareza].filter(Boolean).join(', ')}</small>
              <details className="ht-mas">
                <summary>Qué hace</summary>
                <p className="mu-texto">{o.texto}</p>
              </details>
              <ElegirQuien fichas={fichas} onElegir={async (para) => (await entregar(para, { objetos: [o.cosa] })) && quitar(o)} />
            </li>
          ))}
          {!botin.cantidad && !botin.objetos.length && <li>Todo repartido.</li>}
        </ul>
      )}
      <p className="mu-pista">
        Los objetos salen {DE_DONDE[sistema] || 'del reglamento oficial, según la rareza que toca por nivel'}. La cantidad de dinero es una propuesta de esta web: cámbiala a tu gusto.
      </p>
    </section>
  );
}

export function Generadores({ sistema, cambiar, mesa, fichas, cargarObjetos, media }) {
  return (
    <div className="cp-sala mu">
      <div className="cp-columna">
        <Nombres sistema={sistema} cambiar={cambiar} />
        <EntregarAMano mesa={mesa} fichas={fichas} sistema={sistema} />
      </div>
      <div className="cp-columna">
        <Recompensas sistema={sistema} mesa={mesa} fichas={fichas} cargarObjetos={cargarObjetos} media={media} />
      </div>
    </div>
  );
}
