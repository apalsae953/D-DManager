import { useState } from 'react';
import { Swords, ChevronLeft, ChevronRight, Plus, Trash2, Eye, EyeOff, ScrollText, Skull, User } from 'lucide-react';
import { useAvisos } from '../../contexto/ContextoAvisos.jsx';
import { CampoVida, CondicionesRapidas, VidaRapida } from '../combate/FilaIniciativa.jsx';
import { esDeBichopedia } from '../../dominio/fichadas.js';
import { FichaDeCombate } from './FichaDeCombate.jsx';

export function TrackerIniciativa({
  participantes,
  monstruos = [],
  ronda,
  turnoActivoId,
  combateIniciado,
  onIniciarCombate,
  onSiguienteTurno,
  onTurnoAnterior,
  onTerminarCombate,
  onQuitar,
  onActualizar,
  onAjustarVida,
  onAbrirModalAgregar,
}) {
  const { confirmar } = useAvisos();
  const [consultada, setConsultada] = useState(null); // la criatura cuya ficha se está viendo
  const tieneFicha = ({ monstruo_id: id }) => Boolean(id) && (esDeBichopedia(id) || monstruos.some((m) => m.id === id));
  // Terminar vacía la lista entera: se pregunta antes.
  const terminar = async () => {
    const seguro = await confirmar({ titulo: '¿Terminar el combate?', mensaje: 'Se vacía la iniciativa con la vida y las condiciones de cada participante.', textoConfirmar: 'Terminar' });
    if (seguro) onTerminarCombate();
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-white/10 glass-panel p-3">
        <div className="flex items-center gap-2 text-lg font-cinzel font-bold text-stone-200">
          <Swords className="h-5 w-5 text-sangre-500" /> Ronda {ronda}
        </div>
        <div className="flex flex-wrap gap-2">
          {!combateIniciado ? (
            <button
              onClick={onIniciarCombate}
              disabled={participantes.length === 0}
              className="btn-primary"
            >
              Iniciar combate
            </button>
          ) : (
            <>
              <button onClick={onTurnoAnterior} aria-label="Turno anterior" className="rounded-lg border border-white/10 p-1.5 text-stone-400 hover:bg-white/10 hover:text-white transition-colors">
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                onClick={onSiguienteTurno}
                className="flex items-center gap-1 btn-primary"
              >
                Siguiente turno <ChevronRight className="h-4 w-4" />
              </button>
              <button onClick={terminar} className="rounded-lg border border-white/10 px-3 py-1.5 text-sm text-stone-400 hover:bg-white/10 hover:text-white transition-colors">
                Terminar
              </button>
            </>
          )}
          <button
            onClick={onAbrirModalAgregar}
            className="flex items-center gap-1 rounded-lg border border-white/10 px-3 py-1.5 text-sm text-stone-400 hover:bg-white/10 hover:text-white transition-colors"
          >
            <Plus className="h-4 w-4" /> Añadir
          </button>
        </div>
      </div>

      {participantes.length === 0 && (
        <p className="text-sm text-stone-400">Aún no hay nadie en la iniciativa. Añade jugadores o monstruos.</p>
      )}

      <div className="space-y-2">
        {participantes.map((p) => (
          <FilaParticipante
            key={p.id}
            participante={p}
            activo={p.id === turnoActivoId}
            onVerFicha={tieneFicha(p) ? () => setConsultada(p) : undefined}
            onQuitar={() => onQuitar(p.id)}
            onActualizar={(cambios) => onActualizar(p.id, cambios)}
            onAjustarVida={(tipo, cantidad) => onAjustarVida(p.id, tipo, cantidad)}
          />
        ))}
      </div>
      {consultada && <FichaDeCombate id={consultada.monstruo_id} monstruos={monstruos} onCerrar={() => setConsultada(null)} />}
    </div>
  );
}

function FilaParticipante({ participante, activo, onVerFicha, onQuitar, onActualizar, onAjustarVida }) {
  const esMonstruo = !participante.personaje_id;

  const nombre = participante.nombre_visible;
  const caido = participante.pv_maximo > 0 && participante.pv_actual <= 0;

  return (
    <div className={`rounded-lg border p-3 transition-colors ${activo ? 'border-amber-500/50 bg-amber-900/20 shadow-neon' : 'border-white/5 bg-dndoscuro-400/50'}`}>
      <div className="flex flex-wrap items-center gap-2 sm:gap-3">
        <span
          title={esMonstruo ? 'Monstruo' : 'Jugador'}
          className={`rounded-full p-1.5 ${esMonstruo ? 'bg-sangre-900/50 text-sangre-500 border border-sangre-500/30' : 'bg-indigo-900/50 text-indigo-400 border border-indigo-500/30'}`}
        >
          {esMonstruo ? <Skull className="h-4 w-4" /> : <User className="h-4 w-4" />}
        </span>

        <input
          type="number"
          value={participante.iniciativa}
          onChange={(evento) => onActualizar({ iniciativa: Number(evento.target.value) })}
          title="Iniciativa"
          aria-label={`Iniciativa de ${nombre}`}
          className="w-16 input-dnd px-2 py-1 text-center font-bold font-mono text-amber-300 sm:w-20"
        />

        <span className={`fila-nombre texto-entero font-bold font-cinzel text-stone-200${caido ? ' line-through opacity-50' : ''}`}>{nombre}</span>

        <div className="flex items-center gap-1 text-sm">
          <CampoVida nombre={nombre} valor={participante.pv_actual} onFijar={(n) => onAjustarVida('fijar', n)} className="w-16 input-dnd px-2 py-1 text-center font-bold font-mono sm:w-20" />
          <span className="text-stone-400 font-bold">/ {participante.pv_maximo}</span>
          {participante.pv_temporales > 0 && <span title="Puntos de vida temporales" className="font-bold text-sky-300">+{participante.pv_temporales}</span>}
        </div>

        <label className="flex items-center gap-1.5 text-sm text-stone-400 font-bold">
          CA
          <input
            type="number"
            value={participante.clase_armadura}
            onChange={(evento) => onActualizar({ clase_armadura: Number(evento.target.value) })}
            className="w-14 input-dnd px-2 py-1 text-center font-bold font-mono sm:w-16"
          />
        </label>

        <div className="ml-auto flex items-center">
        {onVerFicha && (
          <button onClick={onVerFicha} title="Ver su ficha" aria-label={`Ver la ficha de ${nombre}`} className="rounded p-1.5 text-amber-300 hover:bg-white/10 transition-colors">
            <ScrollText className="h-4 w-4" />
          </button>
        )}
        <button
          onClick={() => onActualizar({ visible_para_jugadores: !participante.visible_para_jugadores })}
          title={participante.visible_para_jugadores ? 'Visible para jugadores' : 'Oculto para jugadores'}
          className={`rounded p-1.5 hover:bg-white/10 transition-colors ${participante.visible_para_jugadores ? 'text-indigo-400' : 'text-stone-500'}`}
        >
          {participante.visible_para_jugadores ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
        </button>

        <button onClick={onQuitar} title="Quitar de la iniciativa" className="rounded p-1.5 text-stone-500 hover:bg-sangre-900/30 hover:text-sangre-500 transition-colors">
          <Trash2 className="h-4 w-4" />
        </button>
        </div>
      </div>

      <VidaRapida nombre={nombre} actual={participante.pv_actual} maximo={participante.pv_maximo} onAjustar={onAjustarVida} />
      <CondicionesRapidas nombre={nombre} activas={participante.condiciones} onCambiar={(condiciones) => onActualizar({ condiciones })} />
    </div>
  );
}
