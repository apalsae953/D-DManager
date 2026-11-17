import { useState } from 'react';
import { Plus, Minus } from 'lucide-react';

const UMBRALES_XP = [0, 300, 900, 2700, 6500, 14000, 23000, 34000, 48000, 64000, 85000, 100000, 120000, 140000, 165000, 195000, 225000, 265000, 305000, 355000];

export function MiniBarraXP({ personaje, actualizarCampo, subirNivel, modoSubida, setEntradaNivel, soloLectura }) {
  const [sumarXP, setSumarXP] = useState('');

  const xpActual = personaje.puntos_experiencia || 0;
  const xpBaseNivelActual = UMBRALES_XP[personaje.nivel - 1] || 0;
  const xpSiguienteNivel = UMBRALES_XP[personaje.nivel] || UMBRALES_XP[19];
  const progresoXP = personaje.nivel >= 20 ? 100 : Math.min(100, Math.max(0, ((xpActual - xpBaseNivelActual) / (xpSiguienteNivel - xpBaseNivelActual)) * 100));

  const solicitarSubidaNivel = () => {
    if (personaje.nivel >= 20) return;
    if (modoSubida === 'fijo') {
      subirNivel(personaje.nivel + 1);
    } else {
      setEntradaNivel({ valor: modoSubida === 'tirada' ? 1 : 0 });
    }
  };

  const bajarNivel = () => {
    if (personaje.nivel <= 1) return;
    subirNivel(personaje.nivel - 1);
  };

  const manejarAñadirXP = () => {
    const xpAñadida = parseInt(sumarXP);
    if (!isNaN(xpAñadida) && xpAñadida > 0) {
      const nuevaXP = xpActual + xpAñadida;
      actualizarCampo('puntos_experiencia', nuevaXP);
      setSumarXP('');
      
      if (nuevaXP >= xpSiguienteNivel && personaje.nivel < 20) {
        solicitarSubidaNivel();
      }
    }
  };

  // Auto-level
  if (xpActual >= xpSiguienteNivel && personaje.nivel < 20 && !soloLectura && setEntradaNivel) {
    solicitarSubidaNivel();
  }

  return (
    <div className="flex w-full flex-col gap-1.5 rounded-lg border border-white/5 bg-dndoscuro-400/30 p-2 sm:max-w-[230px] sm:border-0 sm:bg-transparent sm:p-0">
      <div className="flex items-center gap-1.5">
        <button
          onClick={bajarNivel}
          aria-label="Bajar de nivel"
          className="rounded-full p-1.5 text-stone-500 transition-colors hover:bg-white/10 hover:text-white sm:p-0.5"
        >
          <Minus className="h-4 w-4 sm:h-3 sm:w-3" />
        </button>
        <span className="whitespace-nowrap text-sm font-bold text-stone-200 sm:text-xs">Nvl {personaje.nivel}</span>
        <button
          onClick={solicitarSubidaNivel}
          aria-label="Subir de nivel"
          className="rounded-full p-1.5 text-stone-500 transition-colors hover:bg-white/10 hover:text-white sm:p-0.5"
        >
          <Plus className="h-4 w-4 sm:h-3 sm:w-3" />
        </button>
        <div className="ml-1 flex flex-1 flex-col">
          <div className="mb-[1px] flex justify-between text-[10px] font-semibold text-stone-500 sm:text-[9px]">
            <span>{xpActual}</span>
            <span>{personaje.nivel < 20 ? xpSiguienteNivel : 'MAX'}</span>
          </div>
          <div className="h-1.5 w-full bg-dndoscuro-400 rounded-full overflow-hidden shadow-inner">
            <div className="h-full bg-emerald-600 transition-all duration-500" style={{ width: `${progresoXP}%` }}></div>
          </div>
        </div>
      </div>
      {!soloLectura && personaje.nivel < 20 && (
        <div className="mt-0.5 flex items-center gap-1.5 sm:justify-end">
          <input
            type="number"
            value={sumarXP}
            onChange={(e) => setSumarXP(e.target.value)}
            placeholder="+XP"
            aria-label="Experiencia a sumar"
            className="w-full min-w-0 rounded border border-white/5 bg-dndoscuro-400/50 px-2 py-1.5 text-sm text-stone-300 outline-none focus:border-sangre-600 sm:w-14 sm:px-1 sm:py-0.5 sm:text-[10px]"
          />
          <button
            onClick={manejarAñadirXP}
            className="shrink-0 rounded bg-sangre-700/80 px-3 py-1.5 text-xs font-bold uppercase tracking-wider text-white transition-colors hover:bg-sangre-600 sm:px-1.5 sm:py-0.5 sm:text-[9px]"
          >
            Añadir
          </button>
        </div>
      )}
    </div>
  );
}
