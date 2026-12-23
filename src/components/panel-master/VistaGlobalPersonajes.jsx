import { Heart, Shield, Eye, UserMinus } from 'lucide-react';
import { useAvisos } from '../../contexto/ContextoAvisos.jsx';
import { RetratoMesa } from '../comunes/FotoRetrato.jsx';

// En pantallas grandes cada personaje ocupa una fila con las columnas alineadas;
// en el móvil la misma fila se reparte en varias líneas, sin scroll lateral.
const COLUMNAS = 'md:grid-cols-[minmax(0,2.4fr)_9.5rem_3.5rem_3.5rem_minmax(0,1fr)_2.5rem]';

// Vista global en tiempo real de los personajes vinculados a la partida:
// vida actual/maxima, CA, percepcion pasiva y estado (condiciones activas).
export function VistaGlobalPersonajes({ resumenesPersonajes, onExpulsarPersonaje, onInspeccionarPersonaje }) {
  const { confirmar } = useAvisos();
  if (resumenesPersonajes.length === 0) {
    return <p className="text-sm text-stone-400">Todavía no hay personajes vinculados a esta partida.</p>;
  }

  const expulsar = async (p) => {
    const seguro = await confirmar({
      titulo: `¿Expulsar a ${p.nombre || 'este personaje'}?`,
      mensaje: 'Saldrá de la mesa. Su ficha no se borra.',
      textoConfirmar: 'Expulsar',
    });
    if (seguro) onExpulsarPersonaje(p.id);
  };

  return (
    <ul className="divide-y divide-white/5 overflow-hidden rounded-lg border border-white/10 glass-panel text-sm">
      {resumenesPersonajes.map((p) => {
        const porcentajeVida = p.pvMaximo > 0 ? Math.round((p.pvActual / p.pvMaximo) * 100) : 0;
        return (
          <li
            key={p.id}
            className={`grid cursor-pointer grid-cols-[minmax(0,1fr)_2.5rem] items-center gap-x-4 gap-y-2.5 px-4 py-3 transition-colors hover:bg-white/5 ${COLUMNAS}`}
            onClick={() => onInspeccionarPersonaje?.(p.id)}
          >
            {/* El clic del botón lo recoge la fila; está para poder llegar con el teclado. */}
            <button type="button" className="sin-minimo-tactil flex items-center gap-3 text-left">
              <RetratoMesa resumen={p} />
              <span className="min-w-0">
                <span className="texto-entero block font-cinzel font-bold text-stone-200">{p.nombre || 'Sin nombre'}</span>
                <span className="block text-xs text-stone-400">
                  Nivel {p.nivel}, <span className="capitalize">{p.clase}</span>
                </span>
              </span>
            </button>

            <div className="col-span-2 row-start-2 flex items-center gap-2.5 md:col-span-1 md:row-start-auto" title="Vida">
              <Heart className="h-4 w-4 shrink-0 text-sangre-500" aria-hidden="true" />
              <span className="shrink-0 font-semibold tabular-nums text-stone-200">
                {p.pvActual}/{p.pvMaximo}
              </span>
              <span className="h-2 min-w-0 flex-1 overflow-hidden rounded-full border border-white/5 bg-dndoscuro-400">
                <span
                  className={`block h-full transition-all ${porcentajeVida > 50 ? 'bg-emerald-500' : porcentajeVida > 20 ? 'bg-amber-500' : 'bg-sangre-500'}`}
                  style={{ width: `${porcentajeVida}%` }}
                />
              </span>
            </div>

            <div className="col-span-2 flex flex-wrap items-center gap-x-5 gap-y-2 md:contents">
              <span className="flex items-center gap-1.5 font-bold text-stone-200" title="Clase de armadura">
                <Shield className="h-4 w-4 text-indigo-400" aria-hidden="true" />
                <span className="font-normal text-stone-400 md:sr-only">CA</span> {p.clase_armadura}
              </span>
              <span className="flex items-center gap-1.5 font-bold text-stone-200" title="Percepción pasiva">
                <Eye className="h-4 w-4 text-stone-300" aria-hidden="true" />
                <span className="font-normal text-stone-400 md:sr-only">Percepción pasiva</span> {p.percepcionPasiva}
              </span>
              <span className="flex flex-wrap gap-1">
                {p.condiciones.length === 0 ? (
                  <span className="text-xs italic text-stone-500">Sin condiciones</span>
                ) : (
                  p.condiciones.map((c) => (
                    <span key={c} className="rounded-full border border-sangre-500/30 bg-sangre-900/50 px-2 py-0.5 text-[11px] font-bold text-sangre-200">
                      {c}
                    </span>
                  ))
                )}
              </span>
            </div>

            <span className="col-start-2 row-start-1 justify-self-end md:col-start-6">
              {onExpulsarPersonaje && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    expulsar(p);
                  }}
                  className="rounded p-2.5 text-stone-400 transition-colors hover:bg-white/5 hover:text-red-500"
                  title="Expulsar personaje"
                  aria-label={`Expulsar a ${p.nombre || 'este personaje'}`}
                >
                  <UserMinus className="h-4 w-4" />
                </button>
              )}
            </span>
          </li>
        );
      })}
    </ul>
  );
}
