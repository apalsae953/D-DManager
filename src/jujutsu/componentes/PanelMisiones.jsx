import { useMemo, useState } from 'react';
import { Users, ScrollText, ShieldOff, Zap, Heart, LogOut, Eye, Swords, Skull, Gauge, BookOpen, Megaphone, LayoutDashboard, GitBranch, Globe, Dices } from 'lucide-react';
import { CabeceraSeccion, Placa, Campo, Chip, InsigniaGrado, EstadoVacio } from './ui.jsx';
import { FichaHechicero } from './FichaHechicero.jsx';
import { TrackerIniciativaJujutsu } from './mesa/TrackerIniciativaJujutsu.jsx';
import { AmenazaMision } from './mesa/AmenazaMision.jsx';
import { BitacoraMision } from './mesa/BitacoraMision.jsx';
import { TecnicasMesa } from './mesa/TecnicasMesa.jsx';
import { DetalleMaldicion } from './compendio/DetalleMaldicion.jsx';
import { CifrasMaldicion } from './compendio/FichaMaldicion.jsx';
import { normalizarHechicero } from '../hooks/useFichaHechicero.js';
import { recalcularHechicero } from '../motor/hechicero.js';
import { herramientaParaFicha } from '../motor/equipo.js';
import { combateDeMaldicion, desafioNumerico } from '../motor/maldiciones.js';
import { porRevisar, tecnicaDeFicha } from '../motor/tecnicaCompartida.js';
import { CLASIFICACION_POR_CLAVE, CLASIFICACIONES_MALDICION } from '../../datos/jujutsu/maldiciones.js';
import { GRADO_POR_CLAVE } from '../../datos/jujutsu/grados.js';
import { HERRAMIENTAS_MALDITAS } from '../../datos/jujutsu/herramientasMalditas.js';
import { SISTEMA_JUJUTSU } from '../../dominio/sistemas.js';
import { CompartirIniciativa } from '../../components/campana/CompartirIniciativa.jsx';
import { MesaDireccion } from '../../components/campana/MesaDireccion.jsx';
import { ZonaCampanas } from '../../components/campana/ZonaCampanas.jsx';
import { ElegirParticipantes } from '../../components/combate/ElegirParticipantes.jsx';
import { Pestanas } from '../../components/comunes/Pestanas.jsx';
import { Escritorio, Generadores, Historias, Mundo } from '../../components/mundo/diferidas.jsx';
import { usePanelMaster } from '../../hooks/usePanelMaster.js';
import { useDireccion } from '../../hooks/useDireccion.js';
import { useFichaInspeccionada } from '../../hooks/useFichaAlDia.js';
import { useAvisos } from '../../contexto/ContextoAvisos.jsx';
import { FotoRetrato } from '../../components/comunes/FotoRetrato.jsx';
import { useRetrato } from '../../contexto/ContextoAjustes.jsx';

const PESTANAS = [
  { clave: 'mesa', etiqueta: 'Mesa', Icono: Megaphone },
  { clave: 'escritorio', etiqueta: 'Escritorio', Icono: LayoutDashboard },
  { clave: 'historia', etiqueta: 'Historia', Icono: GitBranch },
  { clave: 'mundo', etiqueta: 'Mundo', Icono: Globe },
  { clave: 'hechiceros', etiqueta: 'Hechiceros', Icono: Users },
  { clave: 'iniciativa', etiqueta: 'Iniciativa', Icono: Swords },
  { clave: 'maldiciones', etiqueta: 'Maldiciones', Icono: Skull },
  { clave: 'amenaza', etiqueta: 'Amenaza', Icono: Gauge },
  { clave: 'generadores', etiqueta: 'Generadores', Icono: Dices },
  { clave: 'bitacora', etiqueta: 'Bitácora', Icono: BookOpen },
  { clave: 'notas', etiqueta: 'Notas', Icono: ScrollText },
];

// Reduce un hechicero al resumen que necesita la mesa del director: es el
// equivalente de `resumenPersonaje` de D&D, pero con el motor de Jujutsu.
function resumenHechicero(ficha) {
  const hechicero = normalizarHechicero(ficha);
  const derivado = recalcularHechicero(hechicero);
  return {
    id: ficha.id,
    nombre: hechicero.nombre,
    clase: derivado.clase?.etiqueta || hechicero.clase,
    nivel: hechicero.nivel,
    grado: hechicero.grado,
    avatar: hechicero.avatar,
    avatar_foco: hechicero.avatar_foco,
    pvActual: derivado.puntosVida.actual,
    pvMaximo: derivado.puntosVida.maximo,
    pvTemporales: hechicero.puntos_vida?.temporales || 0,
    clase_armadura: derivado.claseArmadura.valor,
    percepcionPasiva: derivado.percepcionPasiva.valor,
    modificadorIniciativa: derivado.modificadorIniciativa,
    condiciones: hechicero.condiciones ?? [],
    emActual: derivado.energiaMaldita.actual,
    emMaximo: derivado.energiaMaldita.maximo,
    emDisponible: derivado.energiaMaldita.disponible,
    dominioDesbloqueado: derivado.dominio.desbloqueado,
  };
}

// Las maldiciones del compendio y las propias, como las pide el selector de la
// iniciativa.
const COLOR_PROPIA = '#8f8ca3';
function criaturasJujutsu(maldiciones) {
  return maldiciones.map((m) => {
    const { vida, armadura, energia, iniciativa } = combateDeMaldicion(m);
    const clasificacion = CLASIFICACION_POR_CLAVE[m.clasificacion];
    return {
      id: m.clave || m.id,
      nombre: m.etiqueta || m.nombre,
      original: m.etiqueta ? m.nombre : null,
      detalle: [clasificacion?.etiqueta, m.riesgo && `riesgo ${m.riesgo.toLowerCase()}`].filter(Boolean).join(', '),
      grupo: m.clasificacion,
      desafio: desafioNumerico(m.cr),
      vida,
      armadura,
      iniciativa,
      propia: Boolean(m.propia),
      color: clasificacion?.color || COLOR_PROPIA,
      Icono: Skull,
      extra: { maldicion_clave: m.clave, energia_maldita_actual: energia, energia_maldita_maxima: energia },
    };
  });
}
const energiaDe = (r) => ({ energia_maldita_actual: r.emActual, energia_maldita_maxima: r.emMaximo });

const PALABRAS_ESCRITORIO = { varios: 'hechiceros', pestanaCombate: 'iniciativa' };

// Las herramientas malditas del compendio, para las recompensas.
const cargarHerramientas = async () =>
  HERRAMIENTAS_MALDITAS.map((h) => ({ nombre: h.nombre, etiqueta: h.etiqueta, grado: h.grado, clase: h.categoriaEtiqueta || h.categoria, rareza: GRADO_POR_CLAVE[h.grado]?.nombre, texto: h.texto, cosa: { lista: 'herramientas', objeto: { id: 'nueva', ...herramientaParaFicha(h) } } }));

const TEXTOS_ELEGIR = {
  criatura: ['maldición', 'maldiciones'],
  personaje: ['hechicero', 'hechiceros'],
  pestanaCriaturas: 'Maldiciones',
  pestanaPersonajes: 'Hechiceros',
  buscar: 'Busca una maldición',
  ejemploMano: 'Maldición sin catalogar',
};

// Campañas de Jujutsu: la lista, la sala de quien juega y el puesto de mando de
// quien dirige. Las creadas aquí no aparecen en D&D.
export function PanelMisiones({ campanasDirigidas, campanas, campanaActiva, hechiceros, hechicerosCampana, mesaCampana, session, acciones, ...mando }) {
  return (
    <div className="animate-jj-aparecer mx-auto max-w-6xl px-3 py-4 sm:px-6 sm:py-6">
      {!campanaActiva && (
        <CabeceraSeccion titulo="Campañas" personaje="nanami" kanji="任務" descripcion="Dirige tus misiones o entra en las de otra persona. Las campañas de Jujutsu no se mezclan con las de D&D." />
      )}
      {!campanaActiva && !session && (
        <Placa className="mb-5 flex items-start gap-3 border-sello-500/40 px-4 py-3">
          <ShieldOff className="mt-0.5 h-4 w-4 shrink-0 text-sello-400" />
          <p className="text-xs leading-relaxed text-[color:var(--jj-tinta-media)]">
            Estás en modo local: tus campañas se guardan solo en este navegador y nadie más puede entrar en ellas.
          </p>
        </Placa>
      )}
      <ZonaCampanas
        campana={campanaActiva}
        mesa={mesaCampana}
        sistema={SISTEMA_JUJUTSU}
        dirigidas={campanasDirigidas}
        jugadas={campanas}
        personajes={hechiceros}
        fichas={hechicerosCampana}
        resumir={resumenHechicero}
        palabra="hechicero"
        ejemplo="Incidente de Shibuya"
        conSesion={Boolean(session)}
        acciones={acciones}
        extraSala={({ mesa, mios, ajenas }) => <TecnicasMesa mesa={mesa} mias={mios} fichas={ajenas} onGuardar={acciones.guardarPersonaje} />}
      >
        {campanaActiva && <PuestoDeMando key={campanaActiva.id} campanaActiva={campanaActiva} hechicerosCampana={hechicerosCampana} mesaCampana={mesaCampana} {...mando} />}
      </ZonaCampanas>
    </div>
  );
}

function PuestoDeMando({
  campanaActiva,
  hechicerosCampana,
  mesaCampana,
  onGuardarNotas,
  onGuardarBitacora,
  onGuardarDescripcion,
  onExpulsarHechicero,
  onExpulsarJugador,
  onGuardarHechicero,
  onAjustarVida,
  maldiciones,
}) {
  const { confirmar } = useAvisos();
  const [inspeccionadoId, setInspeccionadoId] = useState(null);
  const [pestana, setPestana] = useState('mesa');
  const [modalAgregar, setModalAgregar] = useState(false);
  const criaturas = useMemo(() => criaturasJujutsu(maldiciones), [maldiciones]);
  const grupos = useMemo(
    () => CLASIFICACIONES_MALDICION.filter((c) => criaturas.some((m) => m.grupo === c.clave)).map((c) => [c.clave, c.etiqueta.replace(/^Espíritu Maldito (de )?/, '')]),
    [criaturas]
  );

  const {
    resumenesPersonajes: resumenes,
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
  } = usePanelMaster(hechicerosCampana, { resumir: resumenHechicero, prefijo: 'jujutsu', campanaId: campanaActiva.id, alAjustarVida: onAjustarVida });

  const { mundo, cambiar, llevarCriaturas, llevarPnj } = useDireccion({ campana: campanaActiva, mesa: mesaCampana, fichas: hechicerosCampana, criaturas, participantes, agregarParticipante, onGuardarBitacora });
  const media = Math.round(resumenes.reduce((n, r) => n + (r.nivel || 1), 0) / (resumenes.length || 1));

  const tecnicasPendientes = useMemo(
    () => hechicerosCampana.filter((h) => porRevisar(tecnicaDeFicha(h, mesaCampana.tecnicas)?.estado)).length,
    [hechicerosCampana, mesaCampana.tecnicas]
  );

  const inspeccionado = useFichaInspeccionada(hechicerosCampana.find((h) => h.id === inspeccionadoId));

  if (inspeccionado) {
    return (
      <FichaHechicero
        key={inspeccionado.id}
        hechiceroInicial={inspeccionado}
        onGuardar={onGuardarHechicero}
        onVolver={() => setInspeccionadoId(null)}
        soloLectura
      />
    );
  }

  return (
    <div className="space-y-4">
      <Pestanas pestanas={PESTANAS} activa={pestana} onCambiar={setPestana} etiqueta="Secciones de la campaña" plegable />
      {tecnicasPendientes > 0 && pestana !== 'hechiceros' && (
        <div className="tl-pendientes">
          <p>{tecnicasPendientes === 1 ? 'Hay una técnica por revisar.' : `Hay ${tecnicasPendientes} técnicas por revisar.`}</p>
          <button type="button" className="pz-btn" onClick={() => setPestana('hechiceros')}>
            Revisar
          </button>
        </div>
      )}
      <CompartirIniciativa mesa={mesaCampana} combate={{ participantes, ronda, turnoActivoId, combateIniciado, inicio }} visible={pestana === 'iniciativa'} />

      <div key={pestana} className="animate-jj-aparecer">
        {pestana === 'mesa' && (
          <MesaDireccion
            campana={campanaActiva}
            mesa={mesaCampana}
            fichas={hechicerosCampana}
            palabra="hechicero"
            onExpulsarJugador={onExpulsarJugador}
            onGuardarDescripcion={onGuardarDescripcion}
          />
        )}
        {pestana === 'escritorio' && (
          <Escritorio
            campana={campanaActiva}
            mesa={mesaCampana}
            mundo={mundo}
            cambiar={cambiar}
            fichas={hechicerosCampana}
            resumenes={resumenes}
            combate={{ participantes, ronda, turnoActivoId, combateIniciado, ajustarVida, iniciarCombate, siguienteTurno, turnoAnterior, abrirElegir: () => setModalAgregar(true) }}
            onAjustarVida={onAjustarVida}
            onGuardarNotas={onGuardarNotas}
            irA={setPestana}
            palabras={PALABRAS_ESCRITORIO}
          />
        )}
        {pestana === 'historia' && <Historias campanaId={campanaActiva.id} sistema={SISTEMA_JUJUTSU} mundo={mundo} cambiar={cambiar} fichas={hechicerosCampana} />}
        {pestana === 'mundo' && <Mundo sistema={SISTEMA_JUJUTSU} mundo={mundo} cambiar={cambiar} criaturas={criaturas} onAIniciativa={llevarPnj} />}
        {pestana === 'generadores' && <Generadores sistema={SISTEMA_JUJUTSU} cambiar={cambiar} mesa={mesaCampana} fichas={hechicerosCampana} cargarObjetos={cargarHerramientas} media={media} />}
        {pestana === 'hechiceros' && resumenes.length > 0 && (
          <div className="mb-4">
            <TecnicasMesa mesa={mesaCampana} fichas={hechicerosCampana} />
          </div>
        )}
        {pestana === 'hechiceros' &&
          (resumenes.length === 0 ? (
            <EstadoVacio
              kanji="員"
              titulo="Nadie asignado todavía"
              descripcion="Pasa el código de invitación a tus jugadores. Al usarlo desde su hechicero, aparecerán aquí."
            />
          ) : (
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
              {resumenes.map((r) => (
                <TarjetaHechiceroMision
                  key={r.id}
                  resumen={r}
                  onInspeccionar={() => setInspeccionadoId(r.id)}
                  onExpulsar={async () => {
                    if (await confirmar({ titulo: `¿Sacar a ${r.nombre} de la campaña?`, mensaje: 'Su expediente no se borra.', textoConfirmar: 'Sacar' })) onExpulsarHechicero(r.id);
                  }}
                />
              ))}
            </div>
          ))}

        {pestana === 'iniciativa' && (
          <TrackerIniciativaJujutsu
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
            onAbrirModalAgregar={() => setModalAgregar(true)}
          />
        )}

        {pestana === 'maldiciones' && (
          <ListaMaldicionesMesa
            maldiciones={maldiciones}
            onAIniciativa={() => {
              setPestana('iniciativa');
              setModalAgregar(true);
            }}
          />
        )}

        {pestana === 'amenaza' && <AmenazaMision
            maldiciones={maldiciones}
            hechiceros={resumenes}
            onAIniciativa={(lista) => {
              llevarCriaturas(lista);
              setPestana('iniciativa');
            }}
          />}

        {pestana === 'bitacora' && (
          <BitacoraMision campana={campanaActiva} onGuardarBitacora={onGuardarBitacora} />
        )}

        {pestana === 'notas' && (
          <Placa className="px-4 py-4">
            <Campo
              etiqueta="Notas de la campaña"
              ayuda="Trama, contactos, maldiciones pendientes, recordatorios para la próxima sesión."
            >
              <textarea
                rows={12}
                value={campanaActiva.notas_master || ''}
                onChange={(e) => onGuardarNotas?.(e.target.value)}
                placeholder="Anota aquí la investigación en curso, los objetivos de la unidad y lo que tus jugadores todavía no saben…"
                className="jj-input resize-y leading-relaxed"
              />
            </Campo>
          </Placa>
        )}
      </div>

      {modalAgregar && (
        <ElegirParticipantes
          onCerrar={() => setModalAgregar(false)}
          onAgregar={agregarParticipante}
          participantes={participantes}
          personajes={resumenes}
          extraDe={energiaDe}
          criaturas={criaturas}
          grupos={grupos}
          textos={TEXTOS_ELEGIR}
        />
      )}
    </div>
  );
}

// Catálogo de maldiciones de consulta rápida durante la partida.
function ListaMaldicionesMesa({ maldiciones, onAIniciativa }) {
  const [busqueda, setBusqueda] = useState('');
  const [detalle, setDetalle] = useState(null);
  const filtradas = useMemo(() => {
    const texto = busqueda.trim().toLowerCase();
    if (!texto) return maldiciones;
    return maldiciones.filter((m) =>
      `${m.etiqueta || ''} ${m.nombre || ''} ${m.clasificacionEtiqueta || ''}`.toLowerCase().includes(texto)
    );
  }, [maldiciones, busqueda]);

  return (
    <div className="space-y-3">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
        <input
          value={busqueda}
          onChange={(e) => setBusqueda(e.target.value)}
          placeholder="Buscar maldición…"
          aria-label="Buscar maldición"
          className="jj-input flex-1"
        />
        <button type="button" className="jj-btn shrink-0" onClick={onAIniciativa}>
          <Swords className="h-4 w-4" /> Llevar a iniciativa
        </button>
      </div>

      {filtradas.length === 0 ? (
        <EstadoVacio kanji="霊" titulo="Sin resultados" descripcion="Ninguna maldición coincide con la búsqueda." />
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {filtradas.map((m) => (
            <Placa
              key={m.clave || m.id}
              as="button"
              type="button"
              onClick={() => setDetalle(m)}
              className="flex flex-col px-4 py-3.5 text-left transition-colors hover:border-white/[0.16]"
            >
              <div className="flex w-full items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="texto-entero font-mincho text-base font-bold">{m.etiqueta || m.nombre}</p>
                  {m.nombre && m.etiqueta && m.nombre !== m.etiqueta && (
                    <p className="texto-entero text-[11px] italic text-[color:var(--jj-tinta-tenue)]">{m.nombre}</p>
                  )}
                </div>
                <Chip tono="maldicion">ND {m.cr || '—'}</Chip>
              </div>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {m.clasificacionEtiqueta && <Chip>{m.clasificacionEtiqueta}</Chip>}
                {m.riesgo && <Chip tono="sello">Riesgo {m.riesgo}</Chip>}
              </div>
              <CifrasMaldicion maldicion={m} />
              {m.lore && (
                <p className="mt-2 line-clamp-4 text-xs leading-relaxed text-[color:var(--jj-tinta-media)]">{m.lore}</p>
              )}
            </Placa>
          ))}
        </div>
      )}

      <DetalleMaldicion maldicion={detalle} alCerrar={() => setDetalle(null)} />
    </div>
  );
}

function TarjetaHechiceroMision({ resumen, onInspeccionar, onExpulsar }) {
  const verRetrato = useRetrato();
  const porcentajePV = resumen.pvMaximo ? (resumen.pvActual / resumen.pvMaximo) * 100 : 0;

  return (
    <Placa className="group relative overflow-hidden px-4 py-3.5 transition-all hover:border-maldito-500/35">
      <div className="flex items-start gap-3">
        <div className="h-11 w-11 shrink-0 overflow-hidden rounded border border-white/[0.08]">
          {verRetrato(resumen.avatar) ? (
            <FotoRetrato de={resumen} />
          ) : (
            <span className="flex h-full w-full items-center justify-center bg-vacio-400">
              <Users className="h-4 w-4 text-white/15" />
            </span>
          )}
        </div>
        <div className="min-w-0 flex-1">
          <p className="texto-entero font-mincho text-base font-bold">{resumen.nombre || 'Sin nombre'}</p>
          <p className="texto-entero text-[11px] text-[color:var(--jj-tinta-tenue)]">
            Nv {resumen.nivel} · {resumen.clase} · CA {resumen.clase_armadura}
          </p>
        </div>
        <InsigniaGrado grado={resumen.grado} tamano="sm" mostrarKanji={false} />
      </div>

      <div className="mt-3 space-y-2">
        <div>
          <div className="mb-1 flex items-center justify-between text-[10px] uppercase tracking-widest text-[color:var(--jj-tinta-tenue)]">
            <span className="flex items-center gap-1">
              <Heart className="h-2.5 w-2.5" /> PV
            </span>
            <span>
              {resumen.pvActual} / {resumen.pvMaximo}
            </span>
          </div>
          <div className="jj-barra h-1.5">
            <div
              className="jj-barra-relleno"
              style={{ width: `${porcentajePV}%`, background: 'linear-gradient(90deg,#730b12,#e5323d)' }}
            />
          </div>
        </div>

        {resumen.emDisponible ? (
          <div>
            <div className="mb-1 flex items-center justify-between text-[10px] uppercase tracking-widest text-[color:var(--jj-tinta-tenue)]">
              <span className="flex items-center gap-1">
                <Zap className="h-2.5 w-2.5" /> EM
              </span>
              <span>
                {resumen.emActual} / {resumen.emMaximo}
              </span>
            </div>
            <div className="jj-barra h-1.5">
              <div
                className="jj-barra-relleno"
                style={{
                  width: `${resumen.emMaximo ? (resumen.emActual / resumen.emMaximo) * 100 : 0}%`,
                  background: 'linear-gradient(90deg,rgb(var(--maldito-600)),rgb(var(--maldito-400)),rgb(var(--maldito-200)))',
                }}
              />
            </div>
          </div>
        ) : (
          <p className="text-[10px] uppercase tracking-widest text-sello-400">Restricción Celestial · Sin EM</p>
        )}
      </div>

      <div className="mt-3 flex flex-wrap gap-1.5 border-t border-white/[0.05] pt-3">
        <button type="button" onClick={onInspeccionar} className="jj-chip">
          <Eye className="h-2.5 w-2.5" /> Ver ficha
        </button>
        <button
          type="button"
          onClick={onExpulsar}
          aria-label={`Sacar a ${resumen.nombre} de la campaña`}
          className="jj-chip transition-colors hover:border-maldicion-500/50 hover:text-maldicion-300"
        >
          <LogOut className="h-2.5 w-2.5" /> Sacar
        </button>
        {resumen.dominioDesbloqueado && <Chip tono="maldicion">Dominio</Chip>}
      </div>
    </Placa>
  );
}
