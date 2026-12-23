import { useMemo, useState } from 'react';
import { Users, Swords, Skull, Calculator, Scroll, BookOpen, Megaphone } from 'lucide-react';
import { usePanelMaster } from '../../hooks/usePanelMaster.js';
import { useFichaInspeccionada } from '../../hooks/useFichaAlDia.js';
import { VistaGlobalPersonajes } from './VistaGlobalPersonajes.jsx';
import { TrackerIniciativa } from './TrackerIniciativa.jsx';
import { criaturasDnd, gruposDnd } from './criaturasDnd.js';
import { ElegirParticipantes } from '../combate/ElegirParticipantes.jsx';
import { CompartirIniciativa } from '../campana/CompartirIniciativa.jsx';
import { MesaDireccion } from '../campana/MesaDireccion.jsx';
import { Pestanas } from '../comunes/Pestanas.jsx';
import { useAvisos } from '../../contexto/ContextoAvisos.jsx';
import { nombresDeGrupo, tirarIniciativa } from '../../dominio/participantes.js';
import { Bestiario } from '../bestiario/Bestiario.jsx';
import { CalculadoraEncuentros } from '../bestiario/CalculadoraEncuentros.jsx';
import { BitacoraCampana } from './BitacoraCampana.jsx';
import { FichaPersonaje } from '../ficha-personaje/FichaPersonaje.jsx';

const PESTANIAS = [
  { clave: 'mesa', etiqueta: 'Mesa', Icono: Megaphone },
  { clave: 'personajes', etiqueta: 'Personajes', Icono: Users },
  { clave: 'combate', etiqueta: 'Iniciativa', Icono: Swords },
  { clave: 'bestiario', etiqueta: 'Bestiario', Icono: Skull },
  { clave: 'calculadora', etiqueta: 'Encuentros', Icono: Calculator },
  { clave: 'bitacora', etiqueta: 'Bitácora', Icono: BookOpen },
  { clave: 'notas', etiqueta: 'Notas', Icono: Scroll },
];

const TEXTOS_ELEGIR = {
  criatura: ['criatura', 'criaturas'],
  personaje: ['personaje', 'personajes'],
  pestanaCriaturas: 'Criaturas',
  pestanaPersonajes: 'Personajes',
  buscar: 'Busca una criatura',
  ejemploMano: 'Goblin arquero',
};

// Puesto de mando de quien dirige una campaña de D&D.
export function PanelMaster({ bestiario, partida, personajes, mesaCampana, onExpulsarPersonaje, onExpulsarJugador, onGuardarDescripcion, onGuardarNotas, onGuardarBitacora, onAjustarVida }) {
  const { avisar } = useAvisos();
  const {
    resumenesPersonajes,
    participantes,
    ronda,
    turnoActivoId,
    combateIniciado,
    inicio,
    agregarParticipante,
    quitarParticipante,
    actualizarParticipante,
    ajustarVida,
    iniciarCombate,
    siguienteTurno,
    turnoAnterior,
    terminarCombate,
  } = usePanelMaster(personajes, { alAjustarVida: onAjustarVida, campanaId: partida.id });
  const criaturas = useMemo(() => criaturasDnd(bestiario.todos, bestiario.userId), [bestiario.todos, bestiario.userId]);
  const grupos = useMemo(() => gruposDnd(criaturas), [criaturas]);

  const [pestaniaActiva, setPestaniaActiva] = useState('mesa');
  const [modalAgregarAbierto, setModalAgregarAbierto] = useState(false);
  const [personajeInspeccionadoId, setPersonajeInspeccionadoId] = useState(null);

  const personajeInspeccionado = useFichaInspeccionada(personajes.find((p) => p.id === personajeInspeccionadoId));

  if (personajeInspeccionado) {
    return (
      <div className="h-full">
        <FichaPersonaje
          key={personajeInspeccionado.id}
          personajeInicial={personajeInspeccionado} 
          onGuardar={() => {}} 
          onVolver={() => setPersonajeInspeccionadoId(null)}
          modoLectura={true}
        />
      </div>
    );
  }

  const agregarMonstruoAIniciativa = (monstruo) => {
    const criatura = criaturas.find((c) => c.id === (monstruo.id || monstruo.nombre));
    if (!criatura) return;
    const [nombre_visible] = nombresDeGrupo(criatura.nombre, 1, participantes.map((p) => p.nombre_visible));
    agregarParticipante({
      personaje_id: null,
      ...criatura.extra,
      nombre_visible,
      iniciativa: tirarIniciativa(criatura.iniciativa),
      pv_actual: criatura.vida,
      pv_maximo: criatura.vida,
      clase_armadura: criatura.armadura,
      visible_para_jugadores: false,
    });
    avisar.exito(`${nombre_visible} está en la iniciativa.`);
  };

  return (
    <div className="space-y-4">
      <Pestanas pestanas={PESTANIAS} activa={pestaniaActiva} onCambiar={setPestaniaActiva} etiqueta="Secciones de la campaña" />
      <CompartirIniciativa mesa={mesaCampana} combate={{ participantes, ronda, turnoActivoId, combateIniciado, inicio }} visible={pestaniaActiva === 'combate'} />

      {pestaniaActiva === 'mesa' ? (
        <MesaDireccion
          campana={partida}
          mesa={mesaCampana}
          fichas={personajes}
          palabra="personaje"
          onExpulsarJugador={onExpulsarJugador}
          onGuardarDescripcion={onGuardarDescripcion}
        />
      ) : (
          <main className="rounded-xl glass-panel p-4 shadow-inner relative overflow-hidden min-h-[500px]">
            {pestaniaActiva === 'personajes' && (
              <VistaGlobalPersonajes 
                resumenesPersonajes={resumenesPersonajes} 
                onExpulsarPersonaje={onExpulsarPersonaje} 
                onInspeccionarPersonaje={setPersonajeInspeccionadoId}
              />
            )}
            {pestaniaActiva === 'combate' && (
              <TrackerIniciativa
                participantes={participantes}
                ronda={ronda}
                turnoActivoId={turnoActivoId}
                combateIniciado={combateIniciado}
                onIniciarCombate={iniciarCombate}
                onSiguienteTurno={siguienteTurno}
                onTurnoAnterior={turnoAnterior}
                onTerminarCombate={terminarCombate}
                onQuitar={quitarParticipante}
                onActualizar={actualizarParticipante}
                onAjustarVida={ajustarVida}
                onAbrirModalAgregar={() => setModalAgregarAbierto(true)}
              />
            )}
            {pestaniaActiva === 'bestiario' && (
              <Bestiario bestiario={bestiario} onAgregarAIniciativa={agregarMonstruoAIniciativa} />
            )}
            {pestaniaActiva === 'calculadora' && (
              <CalculadoraEncuentros monstruosDisponibles={bestiario.todos} />
            )}
            {pestaniaActiva === 'bitacora' && (
              <BitacoraCampana 
                partida={partida} 
                onGuardarBitacora={onGuardarBitacora} 
              />
            )}
            {pestaniaActiva === 'notas' && (
              <div className="h-full flex flex-col p-4 animate-fade-in overflow-y-auto pr-2 pb-10">
                <h3 className="text-xl font-cinzel text-stone-200 mb-4 flex items-center gap-2">
                  <Scroll className="w-6 h-6 text-sangre-500" /> Notas de la Campaña
                </h3>
                <textarea
                  value={partida.notas_master || ''}
                  onChange={(e) => {
                    onGuardarNotas?.(e.target.value);
                    e.target.style.height = 'auto';
                    e.target.style.height = (e.target.scrollHeight + 2) + 'px';
                  }}
                  ref={(el) => {
                    if (el) {
                      el.style.height = 'auto';
                      el.style.height = (el.scrollHeight + 2) + 'px';
                    }
                  }}
                  placeholder="Apunta aquí la trama, nombres de NPCs, secretos o recordatorios para la próxima sesión..."
                  className="w-full bg-dndoscuro-400/50 text-stone-200 border border-white/10 rounded-lg p-4 resize-none focus:outline-none focus:border-sangre-500/50 transition-colors overflow-hidden min-h-[400px] break-words"
                />
              </div>
            )}
          </main>
      )}

      {modalAgregarAbierto && (
        <ElegirParticipantes
          onCerrar={() => setModalAgregarAbierto(false)}
          onAgregar={agregarParticipante}
          participantes={participantes}
          personajes={resumenesPersonajes}
          criaturas={criaturas}
          grupos={grupos}
          textos={TEXTOS_ELEGIR}
        />
      )}
    </div>
  );
}
