import { createPortal } from 'react-dom';
import { X, Sword } from 'lucide-react';
import { etiquetaTipo } from '../panel-master/criaturasDnd.js';
import { CuerpoFichaMonstruo } from './CuerpoFichaMonstruo.jsx';

export function ModalDetalleMonstruo({ monstruo, alCerrar, onAgregarAIniciativa }) {
  if (!monstruo) return null;

  return createPortal(
    <div className="fixed inset-0 z-[9999] flex items-center justify-center p-3 sm:p-6 bg-black/85 backdrop-blur-md animate-fade-in" onClick={alCerrar}>
      <div className="relative w-full max-w-2xl max-h-[90dvh] overflow-y-auto rounded-xl border border-sangre-800/60 bg-dndoscuro-600 shadow-2xl p-4 sm:p-6 text-stone-300 animate-scale-in" onClick={(e) => e.stopPropagation()}>
        
        {/* Botón cerrar */}
        <button
          onClick={alCerrar}
          className="absolute top-4 right-4 text-stone-400 hover:text-white p-1 rounded-lg hover:bg-white/10 transition-colors"
        >
          <X className="h-6 w-6" />
        </button>

        {/* Encabezado */}
        <div className="border-b-2 border-sangre-800/80 pb-3 mb-4 pr-10">
          <h2 className="text-2xl sm:text-3xl font-cinzel font-bold text-sangre-100">{monstruo.nombre}</h2>
          <p className="text-sm text-stone-400 italic capitalize">
            {etiquetaTipo(monstruo.tipo)}, {monstruo.tamano?.toLowerCase()} {monstruo.subtipo ? `(${monstruo.subtipo})` : ''}
            {monstruo.alineamiento ? `, ${monstruo.alineamiento}` : ''}
          </p>
        </div>

        <CuerpoFichaMonstruo monstruo={monstruo} />

        {/* Botones inferiores */}
        <div className="mt-6 flex justify-end gap-3 pt-3 border-t border-white/10">
          {onAgregarAIniciativa && (
            <button
              onClick={() => {
                onAgregarAIniciativa(monstruo);
                alCerrar();
              }}
              className="flex items-center gap-2 rounded-lg bg-sangre-700 hover:bg-sangre-600 px-4 py-2 text-sm font-bold text-white transition-colors"
            >
              <Sword className="h-4 w-4" /> Agregar a Iniciativa
            </button>
          )}
          <button
            onClick={alCerrar}
            className="rounded-lg border border-white/10 bg-dndoscuro-400 hover:bg-white/10 px-4 py-2 text-sm font-bold text-stone-300 transition-colors"
          >
            Cerrar
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}
