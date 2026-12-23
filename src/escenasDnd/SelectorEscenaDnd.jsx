import { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Shuffle, X } from 'lucide-react';
import { Escena } from '../jujutsu/escenas/LienzoEscena.jsx';
import { ESCENAS_DND, guardarEntradaDnd, guardarEscenaDnd, usePreferenciaEscenaDnd } from './preferencia.js';

// Elección de la escena que abre el modo D&D, y si se quiere ver.
export function SelectorEscenaDnd({ onCerrar }) {
  const { elegida, entrada } = usePreferenciaEscenaDnd();

  useEffect(() => {
    const alPulsar = (e) => e.key === 'Escape' && onCerrar();
    window.addEventListener('keydown', alPulsar);
    return () => window.removeEventListener('keydown', alPulsar);
  }, [onCerrar]);

  return createPortal(
    <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/85 p-3 backdrop-blur-md animate-fade-in sm:p-6" onClick={onCerrar}>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="titulo-escena-dnd"
        className="max-h-[90dvh] w-full max-w-4xl overflow-y-auto rounded-2xl border border-sangre-600/40 bg-dndoscuro-900 p-4 text-stone-200 shadow-2xl animate-scale-in sm:p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-4 flex items-center justify-between gap-3">
          <h2 id="titulo-escena-dnd" className="font-cinzel text-xl text-sangre-100 sm:text-2xl">Escena de entrada</h2>
          <button type="button" autoFocus onClick={onCerrar} aria-label="Cerrar" className="rounded-full p-2 text-stone-400 transition-colors hover:bg-white/10 hover:text-white">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="grid gap-3 sm:grid-cols-3">
          {ESCENAS_DND.map((escena) => (
            <button key={escena.clave} type="button" aria-pressed={elegida === escena.clave} onClick={() => guardarEscenaDnd(escena.clave)} className="selector-escena">
              <Escena escena={escena.clave} quieta />
              <span>
                <strong>{escena.nombre}</strong>
                {escena.texto}
              </span>
            </button>
          ))}
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            aria-pressed={elegida === 'azar'}
            onClick={() => guardarEscenaDnd('azar')}
            className={`${elegida === 'azar' ? 'btn-primary' : 'btn-secondary'} flex items-center gap-2 px-4 text-sm`}
          >
            <Shuffle className="h-4 w-4 shrink-0" /> Una distinta cada vez
          </button>
          <label className="flex items-center gap-2 py-2 text-sm text-stone-300">
            <input type="checkbox" checked={entrada} onChange={(e) => guardarEntradaDnd(e.target.checked)} className="h-4 w-4 accent-[#c12b33]" />
            Mostrarla al abrir el modo
          </label>
        </div>
      </div>
    </div>,
    document.body
  );
}
