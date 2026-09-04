import { useEffect } from 'react';
import { createPortal } from 'react-dom';

export const DURACION_ACTIVACION_DOMINIO = 1700;

// Anillos concéntricos de la barrera. Definidos fuera del componente para que
// no se reconstruyan en cada render de la animación.
const ANILLOS = [
  { radio: 96, ancho: 0.5, guion: undefined, opacidad: 0.5, giro: 'animate-jj-girar-lento' },
  { radio: 82, ancho: 1.2, guion: '4 8', opacidad: 0.9, giro: 'animate-jj-girar-inverso' },
  { radio: 64, ancho: 0.6, guion: '1 5', opacidad: 0.6, giro: 'animate-jj-girar-lento' },
];

// Secuencia ceremonial de Expansión de Dominio.
// Es un evento importante pero breve: oscurecimiento, círculo de barrera,
// nombre del dominio y onda de energía en ~1,7 s. Decorativa y aria-hidden;
// quien prefiere menos movimiento no llega a montarla (lo decide el panel).
export function ActivacionDominio({ nombre, letal = true, costeEM, alTerminar }) {
  useEffect(() => {
    const id = setTimeout(() => alTerminar?.(), DURACION_ACTIVACION_DOMINIO);
    return () => clearTimeout(id);
  }, [alTerminar]);

  const acento = letal ? '#8b4ff0' : '#41d3a5';
  const secundario = letal ? '#e5323d' : '#d4b247';

  return createPortal(
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[9998] flex flex-col items-center justify-center overflow-hidden"
      style={{
        background: 'radial-gradient(circle at 50% 50%, rgba(0,0,0,0.82) 0%, #000 78%)',
        animation: 'jj-velo-entrada 260ms ease-out both, jj-velo-salida 380ms 1320ms ease-in both',
      }}
    >
      {/* Ondas de expansión */}
      {[0, 200, 420].map((retraso) => (
        <div
          key={retraso}
          className="absolute h-[40vmin] w-[40vmin] rounded-full"
          style={{
            border: `1px solid ${retraso === 200 ? secundario : acento}`,
            boxShadow: `0 0 100px -20px ${acento}`,
            animation: `jj-onda-choque 1200ms ${retraso}ms cubic-bezier(0.16, 1, 0.3, 1) both`,
          }}
        />
      ))}

      {/* Círculo de barrera */}
      <svg
        viewBox="0 0 200 200"
        className="absolute h-[62vmin] w-[62vmin]"
        style={{ animation: 'jj-sello-expandir 1500ms cubic-bezier(0.16, 1, 0.3, 1) both' }}
      >
        {ANILLOS.map((anillo) => (
          <circle
            key={anillo.radio}
            cx="100"
            cy="100"
            r={anillo.radio}
            fill="none"
            stroke={acento}
            strokeWidth={anillo.ancho}
            strokeDasharray={anillo.guion}
            opacity={anillo.opacidad}
            style={{ transformOrigin: '100px 100px' }}
            className={anillo.giro}
          />
        ))}
        <polygon
          points="100,14 174,57 174,143 100,186 26,143 26,57"
          fill="none"
          stroke={secundario}
          strokeWidth="0.7"
          opacity="0.55"
        />
        <polygon
          points="100,34 158,67 158,133 100,166 42,133 42,67"
          fill="none"
          stroke={acento}
          strokeWidth="0.5"
          opacity="0.4"
        />
      </svg>

      {/* Rótulo del dominio */}
      <div className="relative z-10 flex flex-col items-center gap-3 px-6 text-center">
        <span
          className="jj-kanji text-[13vmin] font-bold leading-none"
          style={{ color: acento, textShadow: `0 0 70px ${acento}`, animation: 'jj-glifo 1300ms 120ms cubic-bezier(0.16,1,0.3,1) both' }}
        >
          領域展開
        </span>
        <span
          className="font-mincho text-[4.2vmin] font-bold uppercase tracking-[0.28em] text-white sm:text-2xl"
          style={{ animation: 'jj-glifo 1250ms 320ms cubic-bezier(0.16,1,0.3,1) both' }}
        >
          {nombre || 'Expansión de Dominio'}
        </span>
        <span
          className="font-gotica text-[10px] font-bold uppercase tracking-[0.4em]"
          style={{ color: secundario, animation: 'jj-glifo 1200ms 460ms cubic-bezier(0.16,1,0.3,1) both' }}
        >
          {letal ? 'Dominio letal' : 'Dominio no letal'}
          {costeEM ? ` · ${costeEM} EM` : ''}
        </span>
      </div>

      {/* Barrido de energía horizontal */}
      <div
        className="absolute inset-y-0 w-1/3"
        style={{
          background: `linear-gradient(90deg, transparent, ${acento}22, transparent)`,
          animation: 'jj-barrido 1500ms 100ms cubic-bezier(0.16,1,0.3,1) both',
        }}
      />
    </div>,
    document.body
  );
}
