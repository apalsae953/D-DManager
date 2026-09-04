import { createPortal } from 'react-dom';
import { useSistema } from '../../contexto/ContextoSistema.jsx';
import { SISTEMA_JUJUTSU } from '../../dominio/sistemas.js';

// Chispas de energía dispersas alrededor del sello. Se generan una sola vez
// (posiciones fijas) para no recalcular nada durante la animación.
const CHISPAS = Array.from({ length: 14 }, (_, i) => {
  const angulo = (i / 14) * Math.PI * 2;
  const distancia = 120 + (i % 4) * 60;
  return {
    dx: `${Math.cos(angulo) * distancia}px`,
    dy: `${Math.sin(angulo) * distancia}px`,
    retraso: `${(i % 7) * 40}ms`,
  };
});

// Superposición a pantalla completa que cubre el cambio de sistema.
// Es puramente decorativa: se marca como aria-hidden y no bloquea el foco.
// Duración total ~1,1 s (velo → sello → revelado); con `prefers-reduced-motion`
// el contexto ni siquiera la monta y el cambio es instantáneo.
export function TransicionSistema() {
  const { faseTransicion, sistemaDestino } = useSistema();
  if (faseTransicion === 'inactiva') return null;

  const haciaJujutsu = sistemaDestino === SISTEMA_JUJUTSU;
  const acento = haciaJujutsu ? '#8b4ff0' : '#c12b33';
  const acentoSecundario = haciaJujutsu ? '#e5323d' : '#e6d3a5';
  const glifo = haciaJujutsu ? '呪' : '⚔';
  const rotulo = haciaJujutsu ? 'JUJUTSU' : 'D&D MANAGER';
  const cerrando = faseTransicion === 'cerrando';

  return createPortal(
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[9999] flex items-center justify-center overflow-hidden"
      style={{
        animation: `${cerrando ? 'jj-velo-entrada 340ms' : 'jj-velo-salida 300ms 260ms'} cubic-bezier(0.16, 1, 0.3, 1) both`,
        background: `radial-gradient(circle at 50% 50%, rgba(0,0,0,0.86) 0%, #000 72%)`,
      }}
    >
      {/* Onda de choque de energía */}
      <div
        className="absolute h-[42vmin] w-[42vmin] rounded-full"
        style={{
          border: `1px solid ${acento}`,
          boxShadow: `0 0 90px -10px ${acento}`,
          animation: 'jj-onda-choque 900ms cubic-bezier(0.16, 1, 0.3, 1) both',
        }}
      />
      <div
        className="absolute h-[42vmin] w-[42vmin] rounded-full"
        style={{
          border: `1px solid ${acentoSecundario}`,
          animation: 'jj-onda-choque 900ms 140ms cubic-bezier(0.16, 1, 0.3, 1) both',
          opacity: 0.5,
        }}
      />

      {/* Círculo de barrera: dos anillos contrarrotados */}
      <svg
        viewBox="0 0 200 200"
        className="absolute h-[34vmin] w-[34vmin] opacity-80"
        style={{ animation: 'jj-sello-expandir 950ms cubic-bezier(0.16, 1, 0.3, 1) both' }}
      >
        <circle cx="100" cy="100" r="92" fill="none" stroke={acento} strokeWidth="0.6" opacity="0.7" />
        <circle cx="100" cy="100" r="74" fill="none" stroke={acento} strokeWidth="1.4" strokeDasharray="6 10" />
        <circle cx="100" cy="100" r="52" fill="none" stroke={acentoSecundario} strokeWidth="0.8" strokeDasharray="2 6" />
        <polygon
          points="100,26 164,63 164,137 100,174 36,137 36,63"
          fill="none"
          stroke={acento}
          strokeWidth="0.8"
          opacity="0.6"
        />
      </svg>

      {/* Chispas de energía maldita */}
      {CHISPAS.map((chispa, i) => (
        <span
          key={i}
          className="absolute h-1 w-1 rounded-full"
          style={{
            background: i % 3 === 0 ? acentoSecundario : acento,
            boxShadow: `0 0 10px ${acento}`,
            '--dx': chispa.dx,
            '--dy': chispa.dy,
            animation: `jj-chispa 820ms ${chispa.retraso} cubic-bezier(0.16, 1, 0.3, 1) both`,
          }}
        />
      ))}

      {/* Glifo y rótulo del sistema de destino */}
      <div className="relative flex flex-col items-center gap-4">
        <span
          className="jj-kanji text-[20vmin] font-bold"
          style={{
            color: acento,
            textShadow: `0 0 60px ${acento}`,
            animation: 'jj-glifo 900ms 120ms cubic-bezier(0.16, 1, 0.3, 1) both',
          }}
        >
          {glifo}
        </span>
        <span
          className="text-[3vmin] font-bold uppercase tracking-[0.6em]"
          style={{
            color: '#fff',
            animation: 'jj-glifo 820ms 240ms cubic-bezier(0.16, 1, 0.3, 1) both',
          }}
        >
          {rotulo}
        </span>
      </div>
    </div>,
    document.body
  );
}
