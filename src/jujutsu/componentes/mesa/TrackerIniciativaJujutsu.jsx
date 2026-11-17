import { Swords, ChevronLeft, ChevronRight, Plus, Trash2, Eye, EyeOff, Skull, User } from 'lucide-react';
import { CONDICIONES } from '../../../datos/datosCreacion.js';
import { Placa, EstadoVacio } from '../ui.jsx';

// Orden de iniciativa de la mesa de Jujutsu. Funciona igual que el de D&D
// (mismo estado, mismas condiciones de 5e) con la piel del archivo.
export function TrackerIniciativaJujutsu({
  participantes,
  ronda,
  turnoActivoId,
  combateIniciado,
  onIniciarCombate,
  onSiguienteTurno,
  onTurnoAnterior,
  onTerminarCombate,
  onQuitar,
  onActualizar,
  onAbrirModalAgregar,
}) {
  return (
    <div className="space-y-3">
      <Placa className="flex flex-wrap items-center justify-between gap-2 px-4 py-3">
        <div className="flex items-center gap-2 font-mincho text-lg font-bold">
          <Swords className="h-5 w-5 text-maldito-400" /> Ronda {ronda}
        </div>
        <div className="flex flex-wrap gap-2">
          {!combateIniciado ? (
            <button
              type="button"
              onClick={onIniciarCombate}
              disabled={participantes.length === 0}
              className="jj-btn-primario"
            >
              Iniciar combate
            </button>
          ) : (
            <>
              <button type="button" onClick={onTurnoAnterior} aria-label="Turno anterior" className="jj-btn px-2.5">
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button type="button" onClick={onSiguienteTurno} className="jj-btn-primario">
                Siguiente turno <ChevronRight className="h-4 w-4" />
              </button>
              <button type="button" onClick={onTerminarCombate} className="jj-btn">
                Terminar
              </button>
            </>
          )}
          <button type="button" onClick={onAbrirModalAgregar} className="jj-btn">
            <Plus className="h-4 w-4" /> Añadir
          </button>
        </div>
      </Placa>

      {participantes.length === 0 ? (
        <EstadoVacio
          kanji="戦"
          titulo="Nadie en la iniciativa"
          descripcion="Añade hechiceros de la campaña, maldiciones del compendio o un participante suelto para empezar el combate."
          accion={
            <button type="button" className="jj-btn-primario" onClick={onAbrirModalAgregar}>
              <Plus className="h-4 w-4" /> Añadir participante
            </button>
          }
        />
      ) : (
        <div className="space-y-2">
          {participantes.map((p) => (
            <FilaParticipante
              key={p.id}
              participante={p}
              activo={p.id === turnoActivoId}
              onQuitar={() => onQuitar(p.id)}
              onActualizar={(cambios) => onActualizar(p.id, cambios)}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function FilaParticipante({ participante, activo, onQuitar, onActualizar }) {
  const esMaldicion = !participante.personaje_id;

  const alternarCondicion = (condicion) => {
    const conjunto = new Set(participante.condiciones);
    if (conjunto.has(condicion)) conjunto.delete(condicion);
    else conjunto.add(condicion);
    onActualizar({ condiciones: Array.from(conjunto) });
  };

  return (
    <div
      className={`rounded-lg border p-3 transition-colors ${
        activo
          ? 'border-maldito-500/55 bg-maldito-500/[0.09] shadow-maldito-sm'
          : 'border-white/[0.06] bg-vacio-400/40'
      }`}
    >
      <div className="flex flex-wrap items-center gap-2 sm:gap-3">
        <span
          title={esMaldicion ? 'Maldición' : 'Hechicero'}
          className={`rounded-full border p-1.5 ${
            esMaldicion
              ? 'border-maldicion-500/35 bg-maldicion-500/10 text-maldicion-300'
              : 'border-maldito-500/35 bg-maldito-500/10 text-maldito-300'
          }`}
        >
          {esMaldicion ? <Skull className="h-4 w-4" /> : <User className="h-4 w-4" />}
        </span>

        <input
          type="number"
          value={participante.iniciativa}
          onChange={(e) => onActualizar({ iniciativa: Number(e.target.value) })}
          aria-label="Iniciativa"
          title="Iniciativa"
          className="jj-input w-16 px-2 py-1 text-center font-mono font-bold text-maldito-200"
        />

        <span className="min-w-[7rem] flex-1 truncate font-mincho font-bold">{participante.nombre_visible}</span>

        <div className="flex items-center gap-1 text-sm">
          <input
            type="number"
            value={participante.pv_actual}
            onChange={(e) => onActualizar({ pv_actual: Number(e.target.value) })}
            aria-label="Puntos de vida actuales"
            title="PV actuales"
            className="jj-input w-16 px-2 py-1 text-center font-mono font-bold"
          />
          <span className="font-bold text-[color:var(--jj-tinta-tenue)]">/ {participante.pv_maximo}</span>
        </div>

        <label className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-[color:var(--jj-tinta-tenue)]">
          CA
          <input
            type="number"
            value={participante.clase_armadura}
            onChange={(e) => onActualizar({ clase_armadura: Number(e.target.value) })}
            aria-label="Clase de armadura"
            className="jj-input w-14 px-2 py-1 text-center font-mono font-bold"
          />
        </label>

        {participante.energia_maldita_maxima > 0 && (
          <label className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-maldito-300">
            EM
            <input
              type="number"
              value={participante.energia_maldita_actual ?? 0}
              onChange={(e) => onActualizar({ energia_maldita_actual: Number(e.target.value) })}
              aria-label="Energía maldita actual"
              className="jj-input w-14 px-2 py-1 text-center font-mono font-bold"
            />
            <span className="text-[color:var(--jj-tinta-tenue)]">/ {participante.energia_maldita_maxima}</span>
          </label>
        )}

        <button
          type="button"
          onClick={() => onActualizar({ visible_para_jugadores: !participante.visible_para_jugadores })}
          title={participante.visible_para_jugadores ? 'Visible para los jugadores' : 'Oculto para los jugadores'}
          aria-label={participante.visible_para_jugadores ? 'Ocultar a los jugadores' : 'Mostrar a los jugadores'}
          className={`rounded p-1.5 transition-colors hover:bg-white/10 ${
            participante.visible_para_jugadores ? 'text-maldito-300' : 'text-[color:var(--jj-tinta-tenue)]'
          }`}
        >
          {participante.visible_para_jugadores ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
        </button>

        <button
          type="button"
          onClick={onQuitar}
          title="Quitar de la iniciativa"
          aria-label={`Quitar a ${participante.nombre_visible} de la iniciativa`}
          className="rounded p-1.5 text-[color:var(--jj-tinta-tenue)] transition-colors hover:bg-maldicion-500/15 hover:text-maldicion-400"
        >
          <Trash2 className="h-4 w-4" />
        </button>
      </div>

      <div className="mt-2 flex flex-wrap gap-1.5">
        {CONDICIONES.map((c) => {
          const activa = participante.condiciones.includes(c);
          return (
            <button
              key={c}
              type="button"
              onClick={() => alternarCondicion(c)}
              className={`rounded-full px-2 py-0.5 font-gotica text-[10px] font-bold uppercase tracking-wider transition-colors ${
                activa
                  ? 'bg-maldicion-600 text-white'
                  : 'bg-white/[0.04] text-[color:var(--jj-tinta-tenue)] hover:bg-white/10 hover:text-[color:var(--jj-tinta)]'
              }`}
            >
              {c}
            </button>
          );
        })}
      </div>
    </div>
  );
}
