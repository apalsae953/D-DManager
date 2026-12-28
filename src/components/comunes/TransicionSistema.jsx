import { createPortal } from 'react-dom';
import { useSistema } from '../../contexto/ContextoSistema.jsx';
import { SISTEMA_JUJUTSU, SISTEMA_TIERRA_MEDIA } from '../../dominio/sistemas.js';
import { SelloTierraMedia } from './MarcaTierraMedia.jsx';

const MORADO = '#8b4ff0';
const ROJO = '#e5323d';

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

// Tapa el cambio de modo cuando su entrada está quitada, y cada destino lo hace a su manera:
// en D&D se cierran y se abren las hojas de un portón, en Tierra Media un aro de oro se abre
// como un ojo de buey y en Jujutsu se expande un sello. Solo adorna: dura 1,1 s, no bloquea
// el foco y con movimiento reducido el contexto ni la monta.
export function TransicionSistema() {
  const { faseTransicion, sistemaDestino } = useSistema();
  if (faseTransicion === 'inactiva') return null;
  const Destino = { [SISTEMA_JUJUTSU]: Sello, [SISTEMA_TIERRA_MEDIA]: Aro }[sistemaDestino] || Porton;
  return createPortal(<Destino fase={faseTransicion} />, document.body);
}

function Porton({ fase }) {
  return (
    <div aria-hidden="true" className={`tr de-dnd ${fase}`}>
      <span className="tr-hoja es-izq" />
      <span className="tr-hoja es-der" />
      <span className="tr-rendija" />
    </div>
  );
}

function Aro({ fase }) {
  return (
    <div aria-hidden="true" className={`tr de-tierramedia ${fase}`}>
      <span className="tr-velo" />
      <span className="tr-velo es-dentro" />
      <svg viewBox="0 0 100 100" className="tr-aro"><circle cx="50" cy="50" r="46" pathLength="100" /></svg>
      <span className="tr-sello"><SelloTierraMedia className="h-[22vmin] w-[22vmin]" /></span>
    </div>
  );
}

function Sello({ fase }) {
  const cerrando = fase === 'cerrando';
  return (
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
          border: `1px solid ${MORADO}`,
          boxShadow: `0 0 90px -10px ${MORADO}`,
          animation: 'jj-onda-choque 900ms cubic-bezier(0.16, 1, 0.3, 1) both',
        }}
      />
      <div
        className="absolute h-[42vmin] w-[42vmin] rounded-full"
        style={{
          border: `1px solid ${ROJO}`,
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
        <circle cx="100" cy="100" r="92" fill="none" stroke={MORADO} strokeWidth="0.6" opacity="0.7" />
        <circle cx="100" cy="100" r="74" fill="none" stroke={MORADO} strokeWidth="1.4" strokeDasharray="6 10" />
        <circle cx="100" cy="100" r="52" fill="none" stroke={ROJO} strokeWidth="0.8" strokeDasharray="2 6" />
        <polygon
          points="100,26 164,63 164,137 100,174 36,137 36,63"
          fill="none"
          stroke={MORADO}
          strokeWidth="0.8"
          opacity="0.6"
        />
      </svg>

      {/* Chispas */}
      {CHISPAS.map((chispa, i) => (
        <span
          key={i}
          className="absolute h-1 w-1 rounded-full"
          style={{
            background: i % 3 === 0 ? ROJO : MORADO,
            boxShadow: `0 0 10px ${MORADO}`,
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
            color: MORADO,
            textShadow: `0 0 60px ${MORADO}`,
            animation: 'jj-glifo 900ms 120ms cubic-bezier(0.16, 1, 0.3, 1) both',
          }}
        >
          呪
        </span>
        <span
          className="text-[3vmin] font-bold uppercase tracking-[0.6em]"
          style={{
            color: '#fff',
            animation: 'jj-glifo 820ms 240ms cubic-bezier(0.16, 1, 0.3, 1) both',
          }}
        >
          JUJUTSU
        </span>
      </div>
    </div>
  );
}
