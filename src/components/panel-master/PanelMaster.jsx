import { Suspense, lazy, useMemo, useState } from 'react';
import { Users, Swords, Skull, Calculator, Scroll, BookOpen, Megaphone, LayoutDashboard, GitBranch, Globe, Dices } from 'lucide-react';
import { usePanelMaster } from '../../hooks/usePanelMaster.js';
import { useDireccion } from '../../hooks/useDireccion.js';
import { useFichaInspeccionada } from '../../hooks/useFichaAlDia.js';
import { VistaGlobalPersonajes } from './VistaGlobalPersonajes.jsx';
import { TrackerIniciativa } from './TrackerIniciativa.jsx';
import { criaturasDnd, gruposDnd } from './criaturasDnd.js';
import { ElegirParticipantes } from '../combate/ElegirParticipantes.jsx';
import { CompartirIniciativa } from '../campana/CompartirIniciativa.jsx';
import { MesaDireccion } from '../campana/MesaDireccion.jsx';
import { Pestanas } from '../comunes/Pestanas.jsx';
import { Escritorio, Generadores, Historias, Mundo } from '../mundo/diferidas.jsx';
import { SISTEMA_DND } from '../../dominio/sistemas.js';
import { cargarObjetosDnd } from './objetosDnd.js';
import { conFichada, leerFichadas, resumenParaCampana } from '../../dominio/fichadas.js';
import { useAvisos } from '../../contexto/ContextoAvisos.jsx';
import { CalculadoraEncuentros } from '../bestiario/CalculadoraEncuentros.jsx';
import { BitacoraCampana } from './BitacoraCampana.jsx';
import { FichaPersonaje } from '../ficha-personaje/FichaPersonaje.jsx';

const ZonaBestiario = lazy(() => import('../bichopedia/ZonaBestiario.jsx').then((m) => ({ default: m.ZonaBestiario })));

const PESTANIAS = [
  { clave: 'mesa', etiqueta: 'Mesa', Icono: Megaphone },
  { clave: 'escritorio', etiqueta: 'Escritorio', Icono: LayoutDashboard },
  { clave: 'historia', etiqueta: 'Historia', Icono: GitBranch },
  { clave: 'mundo', etiqueta: 'Mundo', Icono: Globe },
  { clave: 'personajes', etiqueta: 'Personajes', Icono: Users },
  { clave: 'combate', etiqueta: 'Iniciativa', Icono: Swords },
  { clave: 'bestiario', etiqueta: 'Bestiario', Icono: Skull },
  { clave: 'calculadora', etiqueta: 'Encuentros', Icono: Calculator },
  { clave: 'generadores', etiqueta: 'Generadores', Icono: Dices },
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

const PALABRAS_ESCRITORIO = { varios: 'personajes', pestanaCombate: 'combate' };
// Estas pestañas ya traen sus propias cajas.
const SIN_MARCO = ['mesa', 'escritorio', 'historia', 'mundo', 'generadores'];

// Puesto de mando de quien dirige una campaña de D&D.
export function PanelMaster({ bestiario, partida, empezarEn = 'mesa', personajes, mesaCampana, onExpulsarPersonaje, onExpulsarJugador, onGuardarDescripcion, onGuardarNotas, onGuardarBitacora, onAjustarVida }) {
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
  // A las del bestiario se suman las que se han fichado en la Bichopedia para esta campaña.
  const { avisar } = useAvisos();
  const guardados = partida.bitacora?.fichados;
  const fichados = useMemo(() => leerFichadas(guardados), [guardados]);
  const monstruos = useMemo(() => {
    const fichas = new Set(fichados.map((f) => f.id));
    return [...fichados, ...bestiario.todos.filter((m) => !fichas.has(m.id))];
  }, [bestiario.todos, fichados]);
  const criaturas = useMemo(() => criaturasDnd(monstruos, bestiario.userId), [monstruos, bestiario.userId]);
  const grupos = useMemo(() => gruposDnd(criaturas), [criaturas]);

  const { mundo, cambiar, llevarCriaturas, llevarPnj } = useDireccion({ campana: partida, mesa: mesaCampana, fichas: personajes, criaturas, participantes, agregarParticipante, onGuardarBitacora });
  const media = Math.round(resumenesPersonajes.reduce((n, r) => n + (r.nivel || 1), 0) / (resumenesPersonajes.length || 1));

  const [pestaniaActiva, setPestaniaActiva] = useState(empezarEn);
  const [modalAgregarAbierto, setModalAgregarAbierto] = useState(false);
  const [personajeInspeccionadoId, setPersonajeInspeccionadoId] = useState(null);

  const idsFichados = useMemo(() => new Set(fichados.map((f) => f.id)), [fichados]);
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

  const agregarMonstruoAIniciativa = (monstruo) => llevarCriaturas([{ id: monstruo.id || monstruo.nombre }]);
  const fichar = (cromo) => onGuardarBitacora((bitacora) => ({ ...bitacora, fichados: conFichada(bitacora.fichados, cromo) }));
  const bichopedia = {
    heroes: resumenesPersonajes.length,
    nivel: media,
    fichados: idsFichados,
    onFichar: (cromo) => {
      fichar(cromo);
      avisar.exito('Lo tienes en «Fichados aquí» y al añadir a la iniciativa.', { titulo: `${cromo.nombre}, fichado` });
    },
    onSoltar: ({ id }) => onGuardarBitacora((bitacora) => ({ ...bitacora, fichados: leerFichadas(bitacora.fichados).filter((f) => f.id !== id) })),
    // Queda también fichado: así su ficha está a mano durante el combate.
    onAIniciativa: (cromo, cantidad) => {
      if (cromo.colab !== 'propias') fichar(cromo);
      llevarCriaturas([{ id: cromo.id, cantidad }], criaturasDnd([resumenParaCampana(cromo)]));
    },
  };

  return (
    <div className="space-y-4">
      <Pestanas pestanas={PESTANIAS} activa={pestaniaActiva} onCambiar={setPestaniaActiva} etiqueta="Secciones de la campaña" plegable />
      <CompartirIniciativa mesa={mesaCampana} combate={{ participantes, ronda, turnoActivoId, combateIniciado, inicio }} visible={pestaniaActiva === 'combate'} />

      {pestaniaActiva === 'escritorio' && (
        <Escritorio
          campana={partida}
          mesa={mesaCampana}
          mundo={mundo}
          cambiar={cambiar}
          fichas={personajes}
          resumenes={resumenesPersonajes}
          combate={{ participantes, ronda, turnoActivoId, combateIniciado, ajustarVida, iniciarCombate, siguienteTurno, turnoAnterior, abrirElegir: () => setModalAgregarAbierto(true) }}
          onAjustarVida={onAjustarVida}
          onGuardarNotas={onGuardarNotas}
          irA={setPestaniaActiva}
          palabras={PALABRAS_ESCRITORIO}
        />
      )}
      {pestaniaActiva === 'historia' && <Historias campanaId={partida.id} sistema={SISTEMA_DND} mundo={mundo} cambiar={cambiar} fichas={personajes} />}
      {pestaniaActiva === 'mundo' && <Mundo sistema={SISTEMA_DND} mundo={mundo} cambiar={cambiar} criaturas={criaturas} onAIniciativa={llevarPnj} />}
      {pestaniaActiva === 'generadores' && <Generadores sistema={SISTEMA_DND} cambiar={cambiar} mesa={mesaCampana} fichas={personajes} cargarObjetos={cargarObjetosDnd} media={media} />}

      {pestaniaActiva === 'mesa' && (
        <MesaDireccion
          campana={partida}
          mesa={mesaCampana}
          fichas={personajes}
          palabra="personaje"
          onExpulsarJugador={onExpulsarJugador}
          onGuardarDescripcion={onGuardarDescripcion}
        />
      )}
      {!SIN_MARCO.includes(pestaniaActiva) && (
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
                monstruos={bestiario.todos}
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
              <Suspense fallback={<p className="cp-vacio cp-hueco">Abriendo la Bichopedia…</p>}>
                <ZonaBestiario bestiario={bestiario} onAgregarAIniciativa={agregarMonstruoAIniciativa} campana={bichopedia} />
              </Suspense>
            )}
            {pestaniaActiva === 'calculadora' && (
              <CalculadoraEncuentros
                monstruosDisponibles={monstruos}
                grupo={{ cantidad: resumenesPersonajes.length, nivel: media }}
                onAIniciativa={(lista) => {
                  llevarCriaturas(lista);
                  setPestaniaActiva('combate');
                }}
              />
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
