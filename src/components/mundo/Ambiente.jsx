import { useEffect, useSyncExternalStore } from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import { useSistema } from '../../contexto/ContextoSistema.jsx';
import { CLAVE_AMBIENTE } from '../../dominio/mesaCampana.js';
import { AMBIENTE_PROPIO, ambienteDe, sonidoDeMesa } from '../../dominio/sonidos.js';
import { ajustarAmbiente, ambientesDe, escucharAmbiente, estadoAmbiente, nombreAmbiente, pedirAmbiente, ponerPropio } from '../../servicios/ambiente.js';
import { TusSonidos, useSonidos } from './TusSonidos.jsx';
import '../../estilos/mundo.css';

export const useAmbiente = () => useSyncExternalStore(escucharAmbiente, estadoAmbiente);

// Hace sonar en este aparato lo que diga la mesa. Va una sola vez, en `App`.
export function useAmbienteDeMesa(ambiente, campanaId) {
  const { clave = null, huella, nombre } = ambiente || {};
  useEffect(() => pedirAmbiente(clave && { clave, huella, nombre }), [clave, huella, nombre]);
  // Al salir de la campaña se para todo, también lo que cada uno se haya puesto.
  useEffect(() => () => ponerPropio(null), [campanaId]);
  useEffect(() => () => pedirAmbiente(null), []);
}

const nombreDe = (ambiente, sistema) => (ambiente?.clave === AMBIENTE_PROPIO ? ambiente.nombre || 'Un audio de quien dirige' : nombreAmbiente(ambiente?.clave, sistema));

export function MandosSonido() {
  const { oir, volumen } = useAmbiente();
  return (
    <div className="mu-sonido">
      <button type="button" className={`pz-btn ${oir ? '' : 'es-fuerte'}`} aria-pressed={oir} onClick={() => ajustarAmbiente({ oir: !oir })}>
        {oir ? <Volume2 aria-hidden="true" /> : <VolumeX aria-hidden="true" />}
        {oir ? 'Silenciar aquí' : 'Oírlo aquí'}
      </button>
      <label>
        <span className="sr-only">Volumen</span>
        <input type="range" min="0" max="1" step="0.05" value={volumen} disabled={!oir} onChange={(e) => ajustarAmbiente({ volumen: Number(e.target.value) })} />
      </label>
    </div>
  );
}

// Quien dirige elige qué suena; llega al momento a todos.
export function ElegirAmbiente({ mesa }) {
  const { sonidos, cargados } = useSonidos();
  const { ambiente } = mesa;
  const { sistema } = useSistema();
  const suena = nombreDe(ambiente, sistema);
  const mio = sonidoDeMesa(ambiente, sonidos);
  const deOtroAparato = ambiente?.clave === AMBIENTE_PROPIO && cargados && !mio;
  const parar = () => mesa.quitar(CLAVE_AMBIENTE);
  const poner = (valor) => mesa.guardar(CLAVE_AMBIENTE, { titulo: 'Ambiente', valor });
  const elegirPropio = (sonido) => {
    if (sonido.id === mio?.id) {
      parar();
      return;
    }
    // Es su archivo: si no lo oye quien lo pone, puede que no lo oiga nadie.
    ajustarAmbiente({ oir: true });
    poner(ambienteDe(sonido));
  };
  return (
    <section className="cp-caja">
      <h2>Ambiente</h2>
      <div className="mu-ambientes" role="group" aria-label="Qué suena en la mesa">
        {ambientesDe(sistema).map(([clave, etiqueta]) => (
          <button key={clave} type="button" className="mu-pastilla" aria-pressed={clave === ambiente?.clave} onClick={() => (clave === ambiente?.clave ? parar() : poner({ clave }))}>
            {etiqueta}
          </button>
        ))}
      </div>
      {suena && !deOtroAparato && <MandosSonido />}
      {!suena && <p className="mu-pista">Elige qué suena mientras jugáis. Le llega a toda la mesa.</p>}
      {suena && ambiente.clave !== AMBIENTE_PROPIO && <p className="mu-pista">Suena «{suena}» para toda la mesa. Cada jugador lo activa en su aparato. Púlsalo otra vez para pararlo.</p>}
      {mio && <p className="mu-pista">Suena «{mio.nombre}» en este aparato. A cada jugador le sonará si tiene añadido el mismo audio; si no, solo verá el nombre. Púlsalo otra vez para pararlo.</p>}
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
  const mio = sonidos.find((s) => s.id === propio);
  const falta = mesa.ambiente?.clave === AMBIENTE_PROPIO && cargados && !sonidoDeMesa(mesa.ambiente, sonidos);
  return (
    <section className="cp-caja mu-suena">
      <h2>Ambiente</h2>
      {nombre && (
        <p>
          <b>{nombre}</b> es lo que suena ahora en la mesa.{falta && ' Es un audio de quien dirige: pídeselo, añádelo aquí y te sonará a ti también.'}
        </p>
      )}
      {mio && (
        <p>
          Tú estás oyendo <b>{mio.nombre}</b>, solo en este aparato. Púlsalo otra vez para {nombre && !falta ? 'volver a lo de la mesa' : 'pararlo'}.
        </p>
      )}
      {(mio || (nombre && !falta)) && <MandosSonido />}
      <TusSonidos elegido={mio?.id} onElegir={(s) => ponerPropio(s.id === propio ? null : s.id)} pista="Ponte lo que quieras mientras juegas: solo lo oyes tú." />
    </section>
  );
}
