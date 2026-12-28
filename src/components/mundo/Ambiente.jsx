import { useEffect, useState, useSyncExternalStore } from 'react';
import { Music, Pause, Play, Volume2, VolumeX } from 'lucide-react';
import { useAvisos } from '../../contexto/ContextoAvisos.jsx';
import { useSistema } from '../../contexto/ContextoSistema.jsx';
import { CLAVE_AMBIENTE } from '../../dominio/mesaCampana.js';
import { AMBIENTE_PROPIO, ambienteDe, aReloj, deReloj, salidaDe, sonidoDeMesa } from '../../dominio/sonidos.js';
import { ajustarAmbiente, ambientesDe, escucharAmbiente, estadoAmbiente, irAlSegundo, nombreAmbiente, pedirAmbiente, ponerPropio, posicionAmbiente } from '../../servicios/ambiente.js';
import { empezarEn } from '../../servicios/sonidosPropios.js';
import { Ventana } from '../comunes/Ventana.jsx';
import { TusSonidos, useSonidos } from './TusSonidos.jsx';
import '../../estilos/mundo.css';

export const useAmbiente = () => useSyncExternalStore(escucharAmbiente, estadoAmbiente);

// Hace sonar en este aparato lo que diga la mesa. Va una sola vez, en `App`. Lo que cada
// uno se pone para sí sigue sonando al salir de la campaña, hasta que cierre la sesión.
export function useAmbienteDeMesa(ambiente, dentro) {
  const { clave = null, huella, nombre, desde } = ambiente || {};
  const { segundo, en, inicio } = desde || {};
  useEffect(() => pedirAmbiente(clave && { clave, huella, nombre, desde: en ? { segundo, en, inicio } : undefined }), [clave, huella, nombre, segundo, en, inicio]);
  useEffect(() => {
    if (!dentro) ponerPropio(null);
  }, [dentro]);
  useEffect(() => () => pedirAmbiente(null), []);
}

const nombreDe = (ambiente, sistema) => (ambiente?.clave === AMBIENTE_PROPIO ? ambiente.nombre || 'Un audio de quien dirige' : nombreAmbiente(ambiente?.clave, sistema));

// Con `propio`, lo que suena es solo de este aparato y se puede dejar a medias.
export function MandosSonido({ propio = false }) {
  const { oir, volumen } = useAmbiente();
  const [Suena, Calla] = propio ? [Pause, Play] : [Volume2, VolumeX];
  const [parar, seguir] = propio ? ['Pausar', 'Seguir'] : ['Silenciar aquí', 'Oírlo aquí'];
  return (
    <div className="mu-sonido">
      <button type="button" className={`pz-btn ${oir ? '' : 'es-fuerte'}`} aria-pressed={propio ? undefined : oir} onClick={() => ajustarAmbiente({ oir: !oir })}>
        {oir ? <Suena aria-hidden="true" /> : <Calla aria-hidden="true" />}
        {oir ? parar : seguir}
      </button>
      <label>
        <span className="sr-only">Volumen</span>
        <input type="range" min="0" max="1" step="0.05" value={volumen} disabled={!oir} onChange={(e) => ajustarAmbiente({ volumen: Number(e.target.value) })} />
      </label>
    </div>
  );
}

// Por qué minuto va el audio, y llevarlo a otro arrastrando o escribiéndolo.
function Minuto({ sonido, onIr }) {
  const { avisar } = useAvisos();
  const [va, setVa] = useState(posicionAmbiente);
  const [arrastra, setArrastra] = useState(null);
  const [escrito, setEscrito] = useState('');
  useEffect(() => {
    const mirar = () => setVa(posicionAmbiente());
    mirar();
    const reloj = setInterval(mirar, 400);
    return () => clearInterval(reloj);
  }, [sonido.id]);
  if (!va) return null;

  const fin = Number.isFinite(va.dura) ? va.dura : 0;
  const segundo = arrastra ?? Math.min(va.segundo, fin || va.segundo);
  const ir = (a) => {
    onIr(a);
    setVa({ ...va, segundo: a });
  };
  const soltar = () => {
    if (arrastra === null) return;
    ir(arrastra);
    setArrastra(null);
  };
  const fijar = (inicio) => empezarEn(sonido.id, inicio).catch(() => avisar.error('El navegador no ha dejado guardar el cambio. Prueba otra vez.'));
  const irAlEscrito = (e) => {
    e.preventDefault();
    const a = deReloj(escrito);
    if (a === null) avisar.info('Escribe el minuto así: 1:30.');
    else if (fin && a >= fin) avisar.info(`«${sonido.nombre}» dura ${aReloj(fin)}.`);
    else {
      ir(a);
      setEscrito('');
    }
  };
  return (
    <div className="mu-minuto">
      <div className="mu-linea-tiempo">
        <span>{aReloj(segundo)}</span>
        <input
          type="range"
          min="0"
          max={Math.floor(fin)}
          step="1"
          value={Math.floor(segundo)}
          disabled={!fin}
          aria-label="Minuto del audio"
          aria-valuetext={`${aReloj(segundo)} de ${aReloj(fin)}`}
          onChange={(e) => setArrastra(Number(e.target.value))}
          onPointerUp={soltar}
          onPointerCancel={soltar}
          onKeyUp={soltar}
          onBlur={soltar}
        />
        <span>{aReloj(fin)}</span>
      </div>
      <form className="mu-ir-minuto" onSubmit={irAlEscrito}>
        <input className="pz-campo" value={escrito} onChange={(e) => setEscrito(e.target.value)} placeholder="1:30" maxLength={8} aria-label="Ir al minuto" />
        <button type="submit" className="pz-btn" disabled={!escrito.trim()}>
          Ir al minuto
        </button>
        <button type="button" className="pz-btn" disabled={segundo < 1} onClick={() => fijar(Math.floor(segundo))}>
          Empezar siempre aquí
        </button>
      </form>
      {sonido.inicio > 0 && (
        <p className="mu-pista">
          Empieza siempre en {aReloj(sonido.inicio)}.{' '}
          <button type="button" className="mu-enlace" onClick={() => fijar(0)}>
            Que empiece desde el principio
          </button>
        </p>
      )}
    </div>
  );
}

function Pastillas({ sistema, elegida, onElegir, etiqueta }) {
  return (
    <div className="mu-ambientes" role="group" aria-label={etiqueta}>
      {ambientesDe(sistema).map(([clave, nombre]) => (
        <button key={clave} type="button" className="mu-pastilla" aria-pressed={clave === elegida} onClick={() => onElegir(clave)}>
          {nombre}
        </button>
      ))}
    </div>
  );
}

const LUGARES = [
  ['aqui', 'Solo en este aparato'],
  ['mesa', 'En toda la mesa'],
];

// Quien dirige elige qué suena y dónde: solo en su aparato o, al momento, en el de todos.
export function ElegirAmbiente({ mesa }) {
  const { sonidos, cargados } = useSonidos();
  const { propio, donde } = useAmbiente();
  const { sistema } = useSistema();
  // Lo que ya suena para todos manda. Sin cuenta no hay nadie más a quien mandárselo.
  const lugar = mesa.ambiente ? 'mesa' : mesa.usuarioId ? donde : 'aqui';
  const enMesa = lugar === 'mesa';
  const actual = enMesa ? mesa.ambiente : propio;
  const suena = nombreDe(actual, sistema);
  const mio = sonidoDeMesa(actual, sonidos);
  const deOtroAparato = actual?.clave === AMBIENTE_PROPIO && cargados && !mio;

  const paraTodos = (ambiente) => {
    // Se pone aquí ya, sin esperar a la respuesta, para que no haya un corte.
    pedirAmbiente(ambiente);
    ponerPropio(null);
    mesa.guardar(CLAVE_AMBIENTE, { titulo: 'Ambiente', valor: ambiente });
  };
  const parar = () => {
    ponerPropio(null);
    if (mesa.ambiente) mesa.quitar(CLAVE_AMBIENTE);
  };
  const conSalida = (sonido, segundo) => ({ ...ambienteDe(sonido), desde: salidaDe(segundo, sonido.inicio) });
  const poner = (ambiente, sonido) => {
    if (!enMesa) ponerPropio(ambiente);
    else paraTodos(sonido ? conSalida(sonido, sonido.inicio) : ambiente);
  };
  const elegirPropio = (sonido) => {
    if (sonido.id === mio?.id) {
      parar();
      return;
    }
    // Es su archivo: si no lo oye quien lo pone, puede que no lo oiga nadie.
    ajustarAmbiente({ oir: true });
    poner(ambienteDe(sonido), sonido);
  };
  // Lo que esté sonando se cambia de sitio sin cortarse.
  const cambiarLugar = (nuevo) => {
    if (nuevo === lugar) return;
    ajustarAmbiente({ donde: nuevo });
    if (!actual) return;
    if (nuevo === 'mesa') paraTodos(mio ? conSalida(mio, posicionAmbiente()?.segundo) : actual);
    else {
      if (!deOtroAparato) ponerPropio(mio ? ambienteDe(mio) : { clave: actual.clave });
      mesa.quitar(CLAVE_AMBIENTE);
    }
  };

  return (
    <section className="cp-caja">
      <h2>Ambiente</h2>
      {mesa.usuarioId && (
        <div className="mu-lugar" role="radiogroup" aria-label="Dónde suena">
          {LUGARES.map(([clave, etiqueta]) => (
            <button key={clave} type="button" role="radio" aria-checked={clave === lugar} onClick={() => cambiarLugar(clave)}>
              {etiqueta}
            </button>
          ))}
        </div>
      )}
      <Pastillas sistema={sistema} elegida={actual?.clave} etiqueta="Qué suena" onElegir={(clave) => (clave === actual?.clave ? parar() : poner({ clave }))} />
      {suena && !deOtroAparato && <MandosSonido propio={!enMesa} />}
      {mio && <Minuto key={mio.id} sonido={mio} onIr={(a) => (enMesa ? paraTodos(conSalida(mio, a)) : irAlSegundo(a))} />}
      {!suena && <p className="mu-pista">{enMesa ? 'Elige qué suena mientras jugáis. Le llega a toda la mesa.' : 'Elige qué suena mientras jugáis. Sale solo por este aparato.'}</p>}
      {suena && !enMesa && <p className="mu-pista">Suena «{suena}» solo en este aparato. Púlsalo otra vez para pararlo.</p>}
      {suena && enMesa && !mio && !deOtroAparato && <p className="mu-pista">Suena «{suena}» para toda la mesa. Cada jugador lo activa en su aparato. Púlsalo otra vez para pararlo.</p>}
      {mio && enMesa && <p className="mu-pista">Suena «{mio.nombre}» para toda la mesa, por el mismo minuto. A cada jugador le sonará si tiene añadido el mismo audio; si no, solo verá el nombre. Púlsalo otra vez para pararlo.</p>}
      {deOtroAparato && (
        <div className="cp-linea mu-fuera">
          <p className="mu-pista">Has puesto «{suena}», pero ese audio no está en este aparato.</p>
          <button type="button" className="pz-btn" onClick={parar}>
            Pararlo
          </button>
        </div>
      )}
      <TusSonidos elegido={mio?.id} onElegir={elegirPropio} onBorrado={(s) => s.id === mio?.id && parar()} pista="Añade tu música o tus efectos." />
    </section>
  );
}

// Cada jugador oye lo que suena en la mesa o, si quiere, algo suyo que no oye nadie más.
export function AmbienteJugador({ mesa }) {
  const { propio } = useAmbiente();
  const { sonidos, cargados } = useSonidos();
  const { sistema } = useSistema();
  const nombre = nombreDe(mesa.ambiente, sistema);
  const mio = sonidoDeMesa(propio, sonidos);
  const suyo = nombreDe(propio, sistema);
  const falta = mesa.ambiente?.clave === AMBIENTE_PROPIO && cargados && !sonidoDeMesa(mesa.ambiente, sonidos);
  return (
    <section className="cp-caja mu-suena">
      <h2>Ambiente</h2>
      {nombre && (
        <p>
          <b>{nombre}</b> es lo que suena ahora en la mesa.{falta && ' Es un audio de quien dirige: pídeselo, añádelo aquí y te sonará a ti también.'}
        </p>
      )}
      {suyo && (
        <p>
          Tú estás oyendo <b>{suyo}</b>, solo en este aparato.{' '}
          <button type="button" className="mu-enlace" onClick={() => ponerPropio(null)}>
            {nombre && !falta ? 'Volver a lo de la mesa' : 'Pararlo'}
          </button>
        </p>
      )}
      {(suyo || (nombre && !falta)) && <MandosSonido propio={Boolean(suyo)} />}
      {mio && <Minuto key={mio.id} sonido={mio} onIr={irAlSegundo} />}
      <TusSonidos elegido={mio?.id} onElegir={(s) => ponerPropio(s.id === mio?.id ? null : ambienteDe(s))} pista="Ponte lo que quieras mientras juegas: solo lo oyes tú." />
    </section>
  );
}

// --- Tu música, sin campaña -----------------------------------------------------------

let abierta = false;
const oyentes = new Set();
const abrir = (valor) => {
  abierta = valor;
  oyentes.forEach((f) => f());
};
const escuchar = (f) => {
  oyentes.add(f);
  return () => oyentes.delete(f);
};

// Botón de las barras de cada modo. Se enciende mientras suene algo en este aparato.
export function BotonMusica({ className = '', children, antes }) {
  const { oir, propio, pide } = useAmbiente();
  const suena = oir && Boolean(propio || pide);
  return (
    <button
      type="button"
      className={`mu-boton-musica ${suena ? 'esta-sonando' : ''} ${className}`}
      aria-label={children ? undefined : suena ? 'Tu música, sonando' : 'Tu música'}
      title="Tu música y ambientes"
      onClick={() => {
        antes?.();
        abrir(true);
      }}
    >
      <Music aria-hidden="true" />
      {children}
    </button>
  );
}

// La música de este aparato, desde cualquier pantalla y sin entrar en una campaña.
export function VentanaMusica() {
  const visible = useSyncExternalStore(escuchar, () => abierta);
  return visible ? <TuMusica onCerrar={() => abrir(false)} /> : null;
}

function TuMusica({ onCerrar }) {
  const { propio, pide } = useAmbiente();
  const { sonidos } = useSonidos();
  const { sistema } = useSistema();
  const mio = sonidoDeMesa(propio, sonidos);
  const suena = nombreDe(propio, sistema);
  const deMesa = nombreDe(pide, sistema);
  return (
    <Ventana titulo="Tu música" onCerrar={onCerrar} className="mu-musica">
      <p>{suena ? <>Suena <b>{suena}</b> solo en este aparato, también al cambiar de pantalla.</> : 'Pon un ambiente o tu propia música. Suena solo en este aparato y no hace falta estar en una campaña.'}</p>
      {suena && (
        <div className="mu-sonando">
          <MandosSonido propio />
          {mio && <Minuto key={mio.id} sonido={mio} onIr={irAlSegundo} />}
          <button type="button" className="pz-btn" onClick={() => ponerPropio(null)}>
            {deMesa ? 'Quitarla y oír la mesa' : 'Quitarla'}
          </button>
        </div>
      )}
      {!suena && deMesa && (
        <>
          <p>
            En la mesa suena <b>{deMesa}</b>. Si te pones algo, dejas de oírlo.
          </p>
          <MandosSonido />
        </>
      )}
      <h3 className="mu-subtitulo">Ambientes</h3>
      <Pastillas sistema={sistema} elegida={propio?.clave} etiqueta="Ambientes" onElegir={(clave) => ponerPropio(clave === propio?.clave ? null : { clave })} />
      <TusSonidos elegido={mio?.id} onElegir={(s) => ponerPropio(s.id === mio?.id ? null : ambienteDe(s))} pista="Añade tu música o tus efectos y tenlos a mano en todas tus campañas." />
    </Ventana>
  );
}
