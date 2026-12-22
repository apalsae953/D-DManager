import { useCallback, useMemo, useState } from 'react';
import {
  Plus,
  Trash2,
  Copy,
  Check,
  Users,
  ScrollText,
  ShieldOff,
  Zap,
  Heart,
  LogOut,
  Eye,
  Swords,
  Skull,
  Gauge,
  BookOpen,
} from 'lucide-react';
import { CabeceraSeccion, Placa, Campo, Chip, InsigniaGrado, ModalJujutsu, EstadoVacio } from './ui.jsx';
import { FichaHechicero } from './FichaHechicero.jsx';
import { TrackerIniciativaJujutsu } from './mesa/TrackerIniciativaJujutsu.jsx';
import { ModalAgregarParticipante } from './mesa/ModalAgregarParticipante.jsx';
import { AmenazaMision } from './mesa/AmenazaMision.jsx';
import { BitacoraMision } from './mesa/BitacoraMision.jsx';
import { normalizarHechicero } from '../hooks/useFichaHechicero.js';
import { useMaldiciones } from '../hooks/useMaldiciones.js';
import { recalcularHechicero } from '../motor/hechicero.js';
import { usePanelMaster } from '../../hooks/usePanelMaster.js';
import { useAvisos } from '../../contexto/ContextoAvisos.jsx';

const PESTANAS = [
  { clave: 'hechiceros', etiqueta: 'Hechiceros', kanji: '術師', Icono: Users },
  { clave: 'iniciativa', etiqueta: 'Iniciativa', kanji: '戦闘', Icono: Swords },
  { clave: 'maldiciones', etiqueta: 'Maldiciones', kanji: '呪霊', Icono: Skull },
  { clave: 'amenaza', etiqueta: 'Amenaza', kanji: '脅威', Icono: Gauge },
  { clave: 'bitacora', etiqueta: 'Bitácora', kanji: '記録', Icono: BookOpen },
  { clave: 'notas', etiqueta: 'Notas', kanji: '手記', Icono: ScrollText },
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

// Puesto de mando del director de misiones: el equivalente exacto del Panel del
// Master de D&D (mismos apartados y mismas capacidades) con la terminología y
// la interfaz de Jujutsu. Las campañas creadas aquí pertenecen a este sistema y
// no aparecen en D&D Mode.
export function PanelMisiones({
  campanasDirigidas = [],
  campanaActiva,
  hechicerosCampana = [],
  session,
  onCrearCampana,
  onEliminarCampana,
  onSeleccionarCampana,
  onGuardarNotas,
  onGuardarBitacora,
  onExpulsarHechicero,
  onGuardarHechicero,
  onAjustarVida,
}) {
  const { confirmar } = useAvisos();
  const [nombreNueva, setNombreNueva] = useState('');
  const [creando, setCreando] = useState(false);
  const [copiado, setCopiado] = useState(false);
  const [inspeccionadoId, setInspeccionadoId] = useState(null);
  const [pestana, setPestana] = useState('hechiceros');
  const [modalAgregar, setModalAgregar] = useState(false);

  const { todas: maldiciones } = useMaldiciones();

  const resumir = useCallback(resumenHechicero, []);
  const {
    resumenesPersonajes: resumenes,
    participantes,
    ronda,
    turnoActivoId,
    combateIniciado,
    agregarParticipante,
    quitarParticipante,
    actualizarParticipante,
    ajustarVida,
    iniciarCombate,
    siguienteTurno,
    turnoAnterior,
    terminarCombate,
  } = usePanelMaster(hechicerosCampana, { resumir, prefijo: 'jujutsu', alAjustarVida: onAjustarVida });

  const fichasPorId = useMemo(
    () => new Map(hechicerosCampana.map((h) => [h.id, h])),
    [hechicerosCampana]
  );

  const inspeccionado = fichasPorId.get(inspeccionadoId);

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

  const crear = () => {
    if (!nombreNueva.trim()) return;
    onCrearCampana(nombreNueva.trim());
    setNombreNueva('');
    setCreando(false);
  };

  const copiarCodigo = async () => {
    if (!campanaActiva?.codigo_invitacion) return;
    try {
      await navigator.clipboard.writeText(campanaActiva.codigo_invitacion);
      setCopiado(true);
      setTimeout(() => setCopiado(false), 2000);
    } catch {
      /* el portapapeles puede estar bloqueado: el código se ve igualmente en pantalla */
    }
  };

  return (
    <div className="animate-jj-aparecer mx-auto max-w-6xl px-3 py-4 sm:px-6 sm:py-6">
      <CabeceraSeccion
        titulo="Misiones"
        personaje="nanami"
        kanji="任務"
        descripcion="Puesto de mando: crea y dirige campañas, lleva la iniciativa, mide la amenaza y registra cada sesión."
        acciones={
          <button type="button" className="jj-btn-primario" onClick={() => setCreando(true)}>
            <Plus className="h-4 w-4" /> Nueva campaña
          </button>
        }
      />

      {!session && (
        <Placa className="mb-5 flex items-start gap-3 border-sello-500/40 px-4 py-3">
          <ShieldOff className="mt-0.5 h-4 w-4 shrink-0 text-sello-400" />
          <p className="text-xs leading-relaxed text-[color:var(--jj-tinta-media)]">
            Estás en modo local: las campañas se guardan solo en este navegador y no tienen código de invitación. Inicia
            sesión para compartirlas con tus jugadores.
          </p>
        </Placa>
      )}

      {/* --- Campañas que diriges ------------------------------------------------ */}
      <section className="mb-6">
        <h2 className="jj-etiqueta mb-3">Campañas que diriges</h2>

        {campanasDirigidas.length === 0 ? (
          <EstadoVacio
            kanji="任"
            titulo="No diriges ninguna campaña"
            descripcion="Crea una campaña para invitar a tus hechiceros. Recibirás un código de invitación que ellos podrán usar desde su ficha."
            accion={
              <button type="button" className="jj-btn-primario" onClick={() => setCreando(true)}>
                <Plus className="h-4 w-4" /> Crear campaña
              </button>
            }
          />
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {campanasDirigidas.map((campana) => {
              const activa = campanaActiva?.id === campana.id;
              return (
                <Placa
                  key={campana.id}
                  className={`group relative overflow-hidden px-4 py-3.5 transition-all ${
                    activa ? 'border-maldito-500/45 shadow-maldito-sm' : 'hover:border-white/[0.16]'
                  }`}
                >
                  <span aria-hidden="true" className="jj-kanji absolute -right-2 -top-4 text-5xl font-bold text-white/[0.035]">
                    任
                  </span>
                  <button
                    type="button"
                    onClick={() => onSeleccionarCampana(activa ? null : campana)}
                    className="relative block w-full pr-8 text-left"
                  >
                    <span className="block texto-entero font-mincho text-base font-bold">{campana.nombre}</span>
                    <span className="mt-1.5 flex flex-wrap gap-1.5">
                      {activa && <Chip tono="maldito">Activa</Chip>}
                      {campana.codigo_invitacion && <Chip>Código {campana.codigo_invitacion}</Chip>}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={async () => {
                      if (
                        await confirmar({
                          titulo: `¿Eliminar la campaña «${campana.nombre}»?`,
                          mensaje: 'Se pierden sus notas y su bitácora. Los hechiceros quedan desvinculados, pero no se borran.',
                          textoConfirmar: 'Eliminar campaña',
                        })
                      ) {
                        onEliminarCampana(campana.id);
                      }
                    }}
                    aria-label={`Eliminar la campaña ${campana.nombre}`}
                    className="absolute right-2 top-2 rounded p-1.5 text-[color:var(--jj-tinta-tenue)] opacity-0 transition-all hover:text-maldicion-400 focus:opacity-100 group-hover:opacity-100"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </Placa>
              );
            })}
          </div>
        )}
      </section>

      {/* --- Campaña activa ------------------------------------------------------- */}
      {campanaActiva ? (
        <>
          <Placa energia className="relative mb-5 overflow-hidden px-4 py-5 sm:px-6">
            <div className="jj-trama-olas pointer-events-none absolute inset-0 opacity-50" />
            <span aria-hidden="true" className="jj-kanji absolute -right-3 -top-8 text-[7rem] font-bold text-white/[0.03]">
              作戦
            </span>
            <div className="relative flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="min-w-0">
                <span className="jj-etiqueta">Campaña activa</span>
                <h2 className="jj-titulo mt-1 texto-entero text-2xl">{campanaActiva.nombre}</h2>
                <p className="mt-1 text-xs text-[color:var(--jj-tinta-media)]">
                  {resumenes.length} {resumenes.length === 1 ? 'hechicero asignado' : 'hechiceros asignados'}
                </p>
              </div>

              {campanaActiva.codigo_invitacion && (
                <button
                  type="button"
                  onClick={copiarCodigo}
                  className="jj-btn shrink-0 px-3 py-2 font-mono tracking-[0.3em]"
                  title="Copiar el código de invitación"
                >
                  {copiado ? <Check className="h-4 w-4 text-inversa-400" /> : <Copy className="h-4 w-4" />}
                  {campanaActiva.codigo_invitacion}
                </button>
              )}
            </div>
          </Placa>

          <nav className="mb-5 grid grid-cols-3 gap-1.5 sm:flex sm:flex-wrap" aria-label="Secciones de la campaña">
            {PESTANAS.map(({ clave, etiqueta, kanji, Icono }) => (
              <button
                key={clave}
                type="button"
                onClick={() => setPestana(clave)}
                aria-current={pestana === clave ? 'page' : undefined}
                className={`flex flex-col items-center justify-center gap-1 rounded-md border px-1 py-2 text-center font-gotica text-[10px] font-bold leading-tight transition-all sm:flex-row sm:gap-2 sm:px-4 sm:text-xs ${
                  pestana === clave
                    ? 'border-maldito-500/50 bg-maldito-500/10 text-maldito-200 shadow-maldito-sm'
                    : 'border-white/[0.06] text-[color:var(--jj-tinta-tenue)] hover:border-white/[0.14] hover:text-[color:var(--jj-tinta)]'
                }`}
              >
                <Icono className="h-4 w-4 shrink-0 sm:h-3.5 sm:w-3.5" />
                {etiqueta}
                <span aria-hidden="true" className="jj-kanji ml-0.5 hidden text-[10px] opacity-40 sm:inline">
                  {kanji}
                </span>
              </button>
            ))}
          </nav>

          <div key={pestana} className="animate-jj-aparecer">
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

            {pestana === 'amenaza' && <AmenazaMision maldiciones={maldiciones} hechiceros={resumenes} />}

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
        </>
      ) : (
        campanasDirigidas.length > 0 && (
          <Placa className="flex items-start gap-3 px-4 py-4">
            <ScrollText className="mt-0.5 h-4 w-4 shrink-0 text-[color:var(--jj-tinta-tenue)]" />
            <p className="text-xs leading-relaxed text-[color:var(--jj-tinta-media)]">
              Selecciona una campaña de arriba para ver su código de invitación, sus hechiceros, la iniciativa y su
              bitácora.
            </p>
          </Placa>
        )
      )}

      {/* --- Modales -------------------------------------------------------------- */}
      <ModalAgregarParticipante
        abierto={modalAgregar}
        alCerrar={() => setModalAgregar(false)}
        resumenes={resumenes}
        maldiciones={maldiciones}
        onAgregar={agregarParticipante}
      />

      <ModalJujutsu
        abierto={creando}
        alCerrar={() => setCreando(false)}
        titulo="Nueva campaña"
        kanji="任務"
        ancho="max-w-md"
        pie={
          <div className="flex justify-end gap-2">
            <button type="button" className="jj-btn" onClick={() => setCreando(false)}>
              Cancelar
            </button>
            <button type="button" className="jj-btn-primario" onClick={crear} disabled={!nombreNueva.trim()}>
              <Plus className="h-4 w-4" /> Crear
            </button>
          </div>
        }
      >
        <Campo etiqueta="Nombre de la campaña">
          <input
            value={nombreNueva}
            onChange={(e) => setNombreNueva(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && crear()}
            placeholder="Incidente de Shibuya"
            autoFocus
            className="jj-input"
          />
        </Campo>
        <p className="mt-4 text-xs leading-relaxed text-[color:var(--jj-tinta-tenue)]">
          La campaña queda registrada en Jujutsu Mode: no aparecerá en D&amp;D Manager. Al crearla recibirás un código de
          invitación que tus jugadores introducen desde su hechicero, en «Unir a campaña».
        </p>
      </ModalJujutsu>
    </div>
  );
}

// Catálogo de maldiciones de consulta rápida durante la partida.
function ListaMaldicionesMesa({ maldiciones, onAIniciativa }) {
  const [busqueda, setBusqueda] = useState('');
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
            <Placa key={m.clave || m.id} className="px-4 py-3.5">
              <div className="flex items-start justify-between gap-2">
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
              {m.lore && (
                <p className="mt-2 line-clamp-4 text-xs leading-relaxed text-[color:var(--jj-tinta-media)]">{m.lore}</p>
              )}
            </Placa>
          ))}
        </div>
      )}
    </div>
  );
}

function TarjetaHechiceroMision({ resumen, onInspeccionar, onExpulsar }) {
  const porcentajePV = resumen.pvMaximo ? (resumen.pvActual / resumen.pvMaximo) * 100 : 0;

  return (
    <Placa className="group relative overflow-hidden px-4 py-3.5 transition-all hover:border-maldito-500/35">
      <div className="flex items-start gap-3">
        <div className="h-11 w-11 shrink-0 overflow-hidden rounded border border-white/[0.08]">
          {resumen.avatar ? (
            <img src={resumen.avatar} alt="" className="h-full w-full object-cover" />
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
                  background: 'linear-gradient(90deg,#5b23ad,#8b4ff0,#c4aaff)',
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
          className="jj-chip transition-colors hover:border-maldicion-500/50 hover:text-maldicion-300"
        >
          <LogOut className="h-2.5 w-2.5" /> Sacar
        </button>
        {resumen.dominioDesbloqueado && <Chip tono="maldicion">Dominio</Chip>}
      </div>
    </Placa>
  );
}
