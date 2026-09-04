import { useMemo, useState } from 'react';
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
} from 'lucide-react';
import { CabeceraSeccion, Placa, Campo, Chip, InsigniaGrado, ModalJujutsu, EstadoVacio } from './ui.jsx';
import { FichaHechicero } from './FichaHechicero.jsx';
import { normalizarHechicero } from '../hooks/useFichaHechicero.js';
import { recalcularHechicero } from '../motor/hechicero.js';

// Puesto de mando del director de misiones (el equivalente al Panel del Master
// de D&D, pero con la terminología y la interfaz de Jujutsu). Las campañas son
// las mismas de la aplicación: se comparte tabla, código de invitación y
// permisos, de modo que una campaña creada aquí también existe en D&D Mode.
export function PanelMisiones({
  campanasDirigidas = [],
  campanaActiva,
  hechicerosCampana = [],
  session,
  onCrearCampana,
  onEliminarCampana,
  onSeleccionarCampana,
  onGuardarNotas,
  onExpulsarHechicero,
  onGuardarHechicero,
}) {
  const [nombreNueva, setNombreNueva] = useState('');
  const [creando, setCreando] = useState(false);
  const [copiado, setCopiado] = useState(false);
  const [inspeccionadoId, setInspeccionadoId] = useState(null);

  const resumenes = useMemo(
    () =>
      hechicerosCampana.map((h) => {
        const normalizado = normalizarHechicero(h);
        return { ficha: h, hechicero: normalizado, derivado: recalcularHechicero(normalizado) };
      }),
    [hechicerosCampana]
  );

  const inspeccionado = hechicerosCampana.find((h) => h.id === inspeccionadoId);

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
        kanji="任務"
        descripcion="Puesto de mando: crea y dirige campañas, reparte el código de invitación y sigue el estado de tus hechiceros."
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
            Estás en modo local. Para crear campañas y compartirlas con tus jugadores necesitas iniciar sesión.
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
                    className="relative block w-full text-left"
                  >
                    <span className="block truncate font-mincho text-base font-bold">{campana.nombre}</span>
                    <span className="mt-1.5 flex flex-wrap gap-1.5">
                      {activa && <Chip tono="maldito">Activa</Chip>}
                      {campana.codigo_invitacion && <Chip>Código {campana.codigo_invitacion}</Chip>}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      if (
                        window.confirm(
                          `¿Eliminar la campaña "${campana.nombre}"? Los hechiceros quedarán desvinculados, pero no se borrarán.`
                        )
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
                <h2 className="jj-titulo mt-1 truncate text-2xl">{campanaActiva.nombre}</h2>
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

          <section className="mb-5">
            <h2 className="jj-etiqueta mb-3 flex items-center gap-1.5">
              <Users className="h-3 w-3" /> Hechiceros de la campaña
            </h2>

            {resumenes.length === 0 ? (
              <EstadoVacio
                kanji="員"
                titulo="Nadie asignado todavía"
                descripcion="Pasa el código de invitación a tus jugadores. Al usarlo desde su hechicero, aparecerán aquí."
              />
            ) : (
              <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                {resumenes.map(({ ficha, hechicero, derivado }) => (
                  <TarjetaHechiceroMision
                    key={ficha.id}
                    ficha={ficha}
                    hechicero={hechicero}
                    derivado={derivado}
                    onInspeccionar={() => setInspeccionadoId(ficha.id)}
                    onExpulsar={() => {
                      if (window.confirm(`¿Sacar a "${hechicero.nombre}" de la campaña?`)) onExpulsarHechicero(ficha.id);
                    }}
                  />
                ))}
              </div>
            )}
          </section>

          <Placa className="px-4 py-4">
            <Campo etiqueta="Notas de la campaña" ayuda="Trama, contactos, maldiciones pendientes, recordatorios para la próxima sesión.">
              <textarea
                rows={8}
                value={campanaActiva.notas_master || ''}
                onChange={(e) => onGuardarNotas?.(e.target.value)}
                placeholder="Anota aquí la investigación en curso, los objetivos de la unidad y lo que tus jugadores todavía no saben…"
                className="jj-input resize-y leading-relaxed"
              />
            </Campo>
          </Placa>
        </>
      ) : (
        campanasDirigidas.length > 0 && (
          <Placa className="flex items-start gap-3 px-4 py-4">
            <ScrollText className="mt-0.5 h-4 w-4 shrink-0 text-[color:var(--jj-tinta-tenue)]" />
            <p className="text-xs leading-relaxed text-[color:var(--jj-tinta-media)]">
              Selecciona una campaña de arriba para ver su código de invitación, sus hechiceros y sus notas.
            </p>
          </Placa>
        )
      )}

      {/* --- Crear campaña -------------------------------------------------------- */}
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
          Al crearla recibirás un código de invitación. Tus jugadores lo introducen desde su hechicero, en «Unir a
          campaña», y quedarán asignados a esta campaña.
        </p>
      </ModalJujutsu>
    </div>
  );
}

function TarjetaHechiceroMision({ ficha, hechicero, derivado, onInspeccionar, onExpulsar }) {
  const em = derivado.energiaMaldita;
  const porcentajePV = derivado.puntosVida.maximo
    ? (derivado.puntosVida.actual / derivado.puntosVida.maximo) * 100
    : 0;

  return (
    <Placa className="group relative overflow-hidden px-4 py-3.5 transition-all hover:border-maldito-500/35">
      <div className="flex items-start gap-3">
        <div className="h-11 w-11 shrink-0 overflow-hidden rounded border border-white/[0.08]">
          {hechicero.avatar ? (
            <img src={hechicero.avatar} alt="" className="h-full w-full object-cover" />
          ) : (
            <span className="flex h-full w-full items-center justify-center bg-vacio-400">
              <Users className="h-4 w-4 text-white/15" />
            </span>
          )}
        </div>
        <div className="min-w-0 flex-1">
          <p className="truncate font-mincho text-base font-bold">{hechicero.nombre || 'Sin nombre'}</p>
          <p className="truncate text-[11px] text-[color:var(--jj-tinta-tenue)]">
            Nv {hechicero.nivel} · {derivado.clase?.etiqueta || hechicero.clase}
          </p>
        </div>
        <InsigniaGrado grado={hechicero.grado} tamano="sm" mostrarKanji={false} />
      </div>

      <div className="mt-3 space-y-2">
        <div>
          <div className="mb-1 flex items-center justify-between text-[10px] uppercase tracking-widest text-[color:var(--jj-tinta-tenue)]">
            <span className="flex items-center gap-1">
              <Heart className="h-2.5 w-2.5" /> PV
            </span>
            <span>
              {derivado.puntosVida.actual} / {derivado.puntosVida.maximo}
            </span>
          </div>
          <div className="jj-barra h-1.5">
            <div
              className="jj-barra-relleno"
              style={{ width: `${porcentajePV}%`, background: 'linear-gradient(90deg,#730b12,#e5323d)' }}
            />
          </div>
        </div>

        {em.disponible ? (
          <div>
            <div className="mb-1 flex items-center justify-between text-[10px] uppercase tracking-widest text-[color:var(--jj-tinta-tenue)]">
              <span className="flex items-center gap-1">
                <Zap className="h-2.5 w-2.5" /> EM
              </span>
              <span>
                {em.actual} / {em.maximo}
              </span>
            </div>
            <div className="jj-barra h-1.5">
              <div
                className="jj-barra-relleno"
                style={{
                  width: `${em.maximo ? (em.actual / em.maximo) * 100 : 0}%`,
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
        {derivado.dominio.desbloqueado && <Chip tono="maldicion">Dominio</Chip>}
      </div>
    </Placa>
  );
}
