import { useState } from 'react';
import { Swords } from 'lucide-react';
import { useSistema } from '../../contexto/ContextoSistema.jsx';
import { SISTEMA_JUJUTSU } from '../../dominio/sistemas.js';

// Marca de la aplicación y, a la vez, conmutador entre sistemas.
// Es un <button> real para que funcione con teclado y lectores de pantalla:
// el tooltip visual se acompaña siempre de un aria-label descriptivo.
export function LogoSistema({ compacto = false }) {
  const { sistema, identidad, identidadOpuesta, cambiarSistema, transicionando } = useSistema();
  const [tooltipVisible, setTooltipVisible] = useState(false);

  const esJujutsu = sistema === SISTEMA_JUJUTSU;
  const etiquetaCambio = identidad.tooltipCambio;

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => cambiarSistema()}
        onMouseEnter={() => setTooltipVisible(true)}
        onMouseLeave={() => setTooltipVisible(false)}
        onFocus={() => setTooltipVisible(true)}
        onBlur={() => setTooltipVisible(false)}
        disabled={transicionando}
        aria-label={etiquetaCambio}
        title={etiquetaCambio}
        className={`group flex items-center gap-2.5 rounded-lg px-1.5 py-1 transition-all disabled:opacity-60 ${
          esJujutsu ? 'hover:bg-white/[0.04]' : 'hover:bg-white/5'
        }`}
      >
        {esJujutsu ? <MarcaJujutsu compacto={compacto} /> : <MarcaDnd compacto={compacto} />}
      </button>

      {tooltipVisible && !transicionando && (
        <div
          role="tooltip"
          className={`absolute left-0 top-full z-50 mt-2 whitespace-nowrap rounded-md border px-2.5 py-1.5 text-[11px] font-semibold shadow-xl ${
            esJujutsu
              ? 'border-maldito-500/40 bg-vacio-500/95 text-maldito-200'
              : 'border-white/10 bg-dndoscuro-900/95 text-stone-200'
          }`}
        >
          {etiquetaCambio}
          <span className={`ml-2 font-normal ${esJujutsu ? 'text-maldito-400/70' : 'text-stone-500'}`}>
            {identidadOpuesta.marcaCorta}
          </span>
        </div>
      )}
    </div>
  );
}

function MarcaDnd({ compacto }) {
  return (
    <>
      <Swords className="h-6 w-6 text-sangre-500 transition-transform group-hover:rotate-12" />
      {!compacto && (
        <span className="nav-marca hidden font-cinzel text-xl font-bold tracking-wider text-stone-100 sm:inline-block">
          D&amp;D Manager
        </span>
      )}
    </>
  );
}

function MarcaJujutsu({ compacto }) {
  return (
    <>
      {/* Sello hexagonal con el kanji 呪 (maldición) */}
      <span className="relative flex h-8 w-8 items-center justify-center">
        <svg viewBox="0 0 40 40" className="absolute inset-0 h-full w-full">
          <polygon
            points="20,3 34,11.5 34,28.5 20,37 6,28.5 6,11.5"
            fill="rgb(var(--maldito-400)/0.12)"
            stroke="#8b4ff0"
            strokeWidth="1.2"
          />
          <polygon
            points="20,7 30.5,13.5 30.5,26.5 20,33 9.5,26.5 9.5,13.5"
            fill="none"
            stroke="#e5323d"
            strokeWidth="0.6"
            opacity="0.5"
            className="origin-center transition-transform duration-500 group-hover:rotate-180"
          />
        </svg>
        <span className="jj-kanji relative text-[15px] font-bold text-maldito-200 transition-colors group-hover:text-white">
          呪
        </span>
      </span>
      {!compacto && (
        <span className="hidden flex-col items-start leading-none sm:flex">
          <span className="font-mincho text-lg font-bold tracking-[0.14em] text-[color:var(--jj-tinta)]">JUJUTSU</span>
          <span className="mt-0.5 font-gotica text-[10px] font-semibold uppercase tracking-[0.38em] text-maldito-400">
            Archive
          </span>
        </span>
      )}
    </>
  );
}
