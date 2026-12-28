import { useMemo, useState } from 'react';
import { BookOpen, Dices, Eye, Flame, Gauge, GitBranch, Globe, LayoutDashboard, LogOut, Megaphone, ScrollText, ShieldOff, Skull, Swords, Users } from 'lucide-react';
import { CompartirIniciativa } from '../../components/campana/CompartirIniciativa.jsx';
import { MesaDireccion } from '../../components/campana/MesaDireccion.jsx';
import { ZonaCampanas } from '../../components/campana/ZonaCampanas.jsx';
import { ElegirParticipantes } from '../../components/combate/ElegirParticipantes.jsx';
import { Pestanas } from '../../components/comunes/Pestanas.jsx';
import { Escritorio, Generadores, Historias, Mundo } from '../../components/mundo/diferidas.jsx';
import { useAvisos } from '../../contexto/ContextoAvisos.jsx';
import { GRUPOS_ADVERSARIO } from '../../datos/tierramedia/adversarios.js';
import { SISTEMA_TIERRA_MEDIA } from '../../dominio/sistemas.js';
import { useDireccion } from '../../hooks/useDireccion.js';
import { useFichaInspeccionada } from '../../hooks/useFichaAlDia.js';
import { usePanelMaster } from '../../hooks/usePanelMaster.js';
import { ESTADOS_SOMBRA } from '../../datos/tierramedia/aventura.js';
import { normalizarHeroe } from '../motor/crear.js';
import { paraCombate } from '../motor/criaturas.js';
import { recalcularHeroe } from '../motor/heroe.js';
import { TABLAS } from '../../datos/tierramedia/mundo.js';
import { FichaHeroe } from './FichaHeroe.jsx';
import { ListaAdversarios } from './compendio/Adversarios.jsx';
import { Compania, CompaniaDeJugador } from './mesa/Compania.jsx';
import { Cronica } from './mesa/Cronica.jsx';
import { Dificultad } from './mesa/Dificultad.jsx';
import { Iniciativa } from './mesa/Iniciativa.jsx';
import { TablaDeCamino } from './TablaDeCamino.jsx';
import { Aviso, Cabecera, Campo, Chip, Desplegable, Pagina, Placa, Retrato, Vacio } from './ui.jsx';

const PESTANAS = [
  { clave: 'mesa', etiqueta: 'Mesa', Icono: Megaphone },
  { clave: 'compania', etiqueta: 'La compañía', Icono: Flame },
  { clave: 'escritorio', etiqueta: 'Escritorio', Icono: LayoutDashboard },
  { clave: 'heroes', etiqueta: 'Héroes', Icono: Users },
  { clave: 'iniciativa', etiqueta: 'Iniciativa', Icono: Swords },
  { clave: 'adversarios', etiqueta: 'Adversarios', Icono: Skull },
  { clave: 'dificultad', etiqueta: 'Dificultad', Icono: Gauge },
  { clave: 'historia', etiqueta: 'Historia', Icono: GitBranch },
  { clave: 'mundo', etiqueta: 'Mundo', Icono: Globe },
  { clave: 'generadores', etiqueta: 'Generadores', Icono: Dices },
  { clave: 'bitacora', etiqueta: 'Bitácora', Icono: BookOpen },
  { clave: 'notas', etiqueta: 'Notas', Icono: ScrollText },
];

// Lo que la mesa necesita saber de un héroe.
export function resumenHeroe(ficha) {
  const heroe = normalizarHeroe(ficha);
  const derivado = recalcularHeroe(heroe);
  return {
    id: ficha.id,
    nombre: heroe.nombre,
    clase: [derivado.cultura?.etiqueta, derivado.vocacion?.etiqueta].filter(Boolean).join(', '),
    nivel: heroe.nivel,
    avatar: heroe.avatar,
    avatar_foco: heroe.avatar_foco,
    pvActual: derivado.puntosVida.actual,
    pvMaximo: derivado.puntosVida.maximo,
    pvTemporales: derivado.puntosVida.temporales,
    clase_armadura: derivado.claseArmadura.valor,
    percepcionPasiva: derivado.percepcionPasiva.valor,
    modificadorIniciativa: derivado.modificadorIniciativa,
    condiciones: heroe.condiciones ?? [],
    sombra: derivado.sombra,
  };
}

const COLOR = { hombres: '#b98838', orcos: '#8a9a5b', trols: '#9a9184', 'no-muertos': '#8fa6b0', lobos: '#a88a78', propios: '#e07a3f' };
const PALABRAS = { varios: 'héroes', pestanaCombate: 'iniciativa' };
const TEXTOS_ELEGIR = { criatura: ['adversario', 'adversarios'], personaje: ['héroe', 'héroes'], pestanaCriaturas: 'Adversarios', pestanaPersonajes: 'Héroes', buscar: 'Busca un adversario', ejemploMano: 'Una sombra en la puerta' };

// Los tesoros del libro, para las recompensas del generador.
const cargarTesoros = async () => (await import('../motor/recompensas.js')).objetosParaRepartir();

// Las campañas de la Tierra Media: la lista, la sala de quien juega y la mesa de quien
// dirige. Las que se crean aquí no salen en los otros modos.
export function PanelCampanas({ session, campanas, campanasDirigidas, campanaActiva, heroes, heroesCampana, mesaCampana, acciones, ...mando }) {
  return (
    <Pagina>
      {!campanaActiva && <Cabecera seccion="campanas" titulo="Campañas" />}
      {!campanaActiva && !session && (
        <div className="mb-4"><Aviso Icono={ShieldOff}>Estás en modo local: tus campañas se guardan solo en este navegador y nadie más puede entrar en ellas.</Aviso></div>
      )}
      <div>
        <ZonaCampanas
          campana={campanaActiva}
          mesa={mesaCampana}
          sistema={SISTEMA_TIERRA_MEDIA}
          dirigidas={campanasDirigidas}
          jugadas={campanas}
          personajes={heroes}
          fichas={heroesCampana}
          resumir={resumenHeroe}
          palabra="héroe"
          ejemplo="Lo que duerme en Fornost"
          conSesion={Boolean(session)}
          acciones={acciones}
          extraSala={({ mesa, mios, ajenas }) => <SalaTierraMedia mesa={mesa} fichas={[...mios, ...ajenas.filter((a) => !mios.some((m) => m.id === a.id))]} />}
        >
          {campanaActiva && <PuestoDeMando key={campanaActiva.id} campana={campanaActiva} fichas={heroesCampana} mesa={mesaCampana} {...mando} />}
        </ZonaCampanas>
      </div>
    </Pagina>
  );
}

function SalaTierraMedia({ mesa, fichas }) {
  const heroes = useMemo(() => fichas.map(normalizarHeroe), [fichas]);
  return <CompaniaDeJugador mesa={mesa} heroes={heroes} />;
}

function PuestoDeMando({ campana, fichas, mesa, onGuardarNotas, onGuardarBitacora, onGuardarDescripcion, onExpulsarHeroe, onExpulsarJugador, onGuardarHeroe, onAjustarVida, adversarios }) {
  const { confirmar, avisar } = useAvisos();
  const [viendoId, setViendoId] = useState(null);
  const [pestana, setPestana] = useState('mesa');
  const [eligiendo, setEligiendo] = useState(false);
  const criaturas = useMemo(() => adversarios.todos.map((a) => ({ ...paraCombate(a), color: COLOR[a.propio ? 'propios' : a.grupo], Icono: Skull, extra: {} })), [adversarios.todos]);
  const grupos = useMemo(() => GRUPOS_ADVERSARIO.filter((g) => criaturas.some((c) => c.grupo === g.clave)).map((g) => [g.clave, g.etiqueta]), [criaturas]);
  const gente = useMemo(() => fichas.map((f) => { const heroe = normalizarHeroe(f); return { heroe, derivado: recalcularHeroe(heroe) }; }), [fichas]);
  const heroesMesa = useMemo(() => gente.map((g) => g.heroe), [gente]);

  const panel = usePanelMaster(fichas, { resumir: resumenHeroe, prefijo: 'tierramedia', campanaId: campana.id, alAjustarVida: onAjustarVida });
  const { resumenesPersonajes: resumenes, participantes, ronda, turnoActivoId, combateIniciado, inicio } = panel;
  const { mundo, cambiar, llevarCriaturas, llevarPnj } = useDireccion({ campana, mesa, fichas, criaturas, participantes, agregarParticipante: panel.agregarParticipante, onGuardarBitacora });
  const media = Math.round(resumenes.reduce((n, r) => n + (r.nivel || 1), 0) / (resumenes.length || 1));
  const aIniciativa = (lista) => {
    llevarCriaturas(lista);
    setPestana('iniciativa');
  };

  const viendo = useFichaInspeccionada(fichas.find((f) => f.id === viendoId));
  if (viendo) return <FichaHeroe key={viendo.id} heroeInicial={viendo} onGuardar={onGuardarHeroe} onVolver={() => setViendoId(null)} mesa={{ compania: mesa.compania, heroes: heroesMesa }} soloLectura />;

  return (
    <div className="tm-pila">
      <Pestanas pestanas={PESTANAS} activa={pestana} onCambiar={setPestana} etiqueta="Secciones de la campaña" plegable />
      <CompartirIniciativa mesa={mesa} combate={{ participantes, ronda, turnoActivoId, combateIniciado, inicio }} visible={pestana === 'iniciativa'} />
      <div key={pestana} className="tm-aparece min-w-0">
        {pestana === 'mesa' && <MesaDireccion campana={campana} mesa={mesa} fichas={fichas} palabra="héroe" onExpulsarJugador={onExpulsarJugador} onGuardarDescripcion={onGuardarDescripcion} />}
        {pestana === 'compania' && <Compania campana={campana} mesa={mesa} fichas={fichas} gente={gente} onGuardarBitacora={onGuardarBitacora} />}
        {pestana === 'escritorio' && (
          <Escritorio
            campana={campana}
            mesa={mesa}
            mundo={mundo}
            cambiar={cambiar}
            fichas={fichas}
            resumenes={resumenes}
            combate={{ participantes, ronda, turnoActivoId, combateIniciado, ajustarVida: panel.ajustarVida, iniciarCombate: panel.iniciarCombate, siguienteTurno: panel.siguienteTurno, turnoAnterior: panel.turnoAnterior, abrirElegir: () => setEligiendo(true) }}
            onAjustarVida={onAjustarVida}
            onGuardarNotas={onGuardarNotas}
            irA={setPestana}
            palabras={PALABRAS}
          />
        )}
        {pestana === 'heroes' && (resumenes.length ? (
          <div className="tm-rejilla">
            {resumenes.map((r) => (
              <TarjetaMesa
                key={r.id}
                de={r}
                onVer={() => setViendoId(r.id)}
                onSacar={async () => {
                  if (await confirmar({ titulo: `¿Sacar a ${r.nombre} de la campaña?`, mensaje: 'Su ficha no se borra.', textoConfirmar: 'Sacar' })) onExpulsarHeroe(r.id);
                }}
              />
            ))}
          </div>
        ) : <Vacio titulo="Aún no ha llegado nadie">Pasa el código de invitación a tus jugadores. En cuanto entren con su héroe, saldrán aquí.</Vacio>)}
        {pestana === 'iniciativa' && (
          <Iniciativa participantes={participantes} ronda={ronda} turnoActivoId={turnoActivoId} combateIniciado={combateIniciado} onIniciar={panel.iniciarCombate} onSiguiente={panel.siguienteTurno} onAnterior={panel.turnoAnterior} onTerminar={panel.terminarCombate} onQuitar={panel.quitarParticipante} onActualizar={panel.actualizarParticipante} onAjustarVida={panel.ajustarVida} onAnadir={() => setEligiendo(true)} />
        )}
        {pestana === 'adversarios' && <ListaAdversarios registro={adversarios} onLlevar={(a) => { llevarCriaturas([{ id: a.id || a.clave, cantidad: 1 }]); avisar.exito('Está en la iniciativa.', { titulo: a.etiqueta }); }} />}
        {pestana === 'dificultad' && <Dificultad adversarios={adversarios.todos} resumenes={resumenes} onAIniciativa={aIniciativa} />}
        {pestana === 'historia' && <Historias campanaId={campana.id} sistema={SISTEMA_TIERRA_MEDIA} mundo={mundo} cambiar={cambiar} fichas={fichas} />}
        {pestana === 'mundo' && <Mundo sistema={SISTEMA_TIERRA_MEDIA} mundo={mundo} cambiar={cambiar} criaturas={criaturas} onAIniciativa={llevarPnj} />}
        {pestana === 'generadores' && (
          <div className="mb-5">
            <Placa titulo="Qué os sale al paso">
              <p className="tm-nota mb-2">Las tablas de Eriador, para cuando la noche o el camino se queden callados.</p>
              {TABLAS.map((t) => <Desplegable key={t.clave} titulo={t.etiqueta} original={t.nombre} extra={<Chip>d12</Chip>}><TablaDeCamino tabla={t} onLlevar={(c) => { llevarCriaturas([{ id: c, cantidad: 1 }]); avisar.exito('Está en la iniciativa.', { titulo: t.etiqueta }); }} /></Desplegable>)}
            </Placa>
          </div>
        )}
        {pestana === 'generadores' && <Generadores sistema={SISTEMA_TIERRA_MEDIA} cambiar={cambiar} mesa={mesa} fichas={fichas} cargarObjetos={cargarTesoros} media={media} />}
        {pestana === 'bitacora' && <Cronica campana={campana} onGuardarBitacora={onGuardarBitacora} />}
        {pestana === 'notas' && (
          <Placa>
            <Campo etiqueta="Notas de la campaña" ayuda="Solo las ves tú.">
              <textarea className="pz-campo" rows={14} value={campana.notas_master || ''} onChange={(e) => onGuardarNotas?.(e.target.value)} placeholder="Quién miente, qué hay detrás de la puerta y qué pasa si no llegan a tiempo…" />
            </Campo>
          </Placa>
        )}
      </div>
      {eligiendo && <ElegirParticipantes onCerrar={() => setEligiendo(false)} onAgregar={panel.agregarParticipante} participantes={participantes} personajes={resumenes} extraDe={() => ({})} criaturas={criaturas} grupos={grupos} textos={TEXTOS_ELEGIR} />}
    </div>
  );
}

function TarjetaMesa({ de, onVer, onSacar }) {
  const parte = de.pvMaximo ? Math.max(0, Math.min(1, de.pvActual / de.pvMaximo)) : 0;
  return (
    <Placa as="article">
      <div className="flex items-start gap-3">
        <Retrato de={de} />
        <div className="min-w-0 flex-1">
          <h3 className="texto-entero text-xl">{de.nombre || 'Sin nombre'}</h3>
          <p className="tm-nota">{de.clase}, nivel {de.nivel}</p>
        </div>
      </div>
      <div className="mt-3">
        <p className="tm-fila es-ancha text-sm"><span>Vida</span><b>{de.pvActual} de {de.pvMaximo}</b></p>
        <div className="tm-barra es-vida mt-1"><span style={{ width: `${parte * 100}%` }} /></div>
      </div>
      <p className="tm-fila mt-3">
        <Chip>CA {de.clase_armadura}</Chip>
        <Chip>Percepción {de.percepcionPasiva}</Chip>
        <Chip tono={de.sombra.estado === 'entero' ? '' : 'sombra'}>Sombra {de.sombra.total} de {de.sombra.maximo}{de.sombra.estado !== 'entero' && `, ${ESTADOS_SOMBRA[de.sombra.estado].etiqueta.toLowerCase()}`}</Chip>
      </p>
      <div className="tm-acciones mt-3">
        <button type="button" className="pz-btn" onClick={onVer}><Eye aria-hidden="true" /> Ver ficha</button>
        <button type="button" className="pz-btn" onClick={onSacar} aria-label={`Sacar a ${de.nombre} de la campaña`}><LogOut aria-hidden="true" /> Sacar</button>
      </div>
    </Placa>
  );
}
