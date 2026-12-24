import { useEffect, useSyncExternalStore } from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import { CLAVE_AMBIENTE } from '../../dominio/mesaCampana.js';
import { ajustarAmbiente, AMBIENTES, escucharAmbiente, estadoAmbiente, nombreAmbiente, pedirAmbiente } from '../../servicios/ambiente.js';
import '../../estilos/mundo.css';

export const useAmbiente = () => useSyncExternalStore(escucharAmbiente, estadoAmbiente);

// Hace sonar en este aparato lo que diga la mesa. Va una sola vez, en `App`.
export function useAmbienteDeMesa(ambiente) {
  const clave = ambiente?.clave || null;
  useEffect(() => pedirAmbiente(clave), [clave]);
  useEffect(() => () => pedirAmbiente(null), []);
}

export function MandosSonido({ children }) {
  const { oir, volumen, pide } = useAmbiente();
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
      {children?.(pide)}
    </div>
  );
}

// Quien dirige elige qué suena; llega al momento a todos.
export function ElegirAmbiente({ mesa }) {
  const suena = mesa.ambiente?.clave || null;
  const elegir = (clave) => (clave === suena ? mesa.quitar(CLAVE_AMBIENTE) : mesa.guardar(CLAVE_AMBIENTE, { titulo: 'Ambiente', valor: { clave } }));
  return (
    <section className="cp-caja">
      <h2>Ambiente</h2>
      <div className="mu-ambientes" role="group" aria-label="Qué suena en la mesa">
        {AMBIENTES.map(([clave, etiqueta]) => (
          <button key={clave} type="button" className="mu-pastilla" aria-pressed={clave === suena} onClick={() => elegir(clave)}>
            {etiqueta}
          </button>
        ))}
      </div>
      {suena && <MandosSonido />}
      <p className="mu-pista">{suena ? `Suena «${nombreAmbiente(suena)}» para toda la mesa. Cada jugador lo activa en su aparato. Púlsalo otra vez para pararlo.` : 'Elige qué suena mientras jugáis. Le llega a toda la mesa.'}</p>
    </section>
  );
}

export function AmbienteJugador({ mesa }) {
  const nombre = nombreAmbiente(mesa.ambiente?.clave);
  if (!nombre) return null;
  return (
    <section className="cp-caja mu-suena">
      <p>
        <b>{nombre}</b> es lo que suena ahora en la mesa.
      </p>
      <MandosSonido />
    </section>
  );
}
