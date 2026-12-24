import { useState } from 'react';
import { Sparkles, ShieldCheck, Clock, Gauge, TriangleAlert, Radius, CircleDot, Plus, Minus } from 'lucide-react';
import { Placa, Campo, Chip, ModalJujutsu, EstadoVacio } from '../ui.jsx';
import { menosMovimiento } from '../../../servicios/ajustes.js';
import { ActivacionDominio } from '../efectos/ActivacionDominio.jsx';
import { REFINAMIENTO_DOMINIO, METODOS_REFINAMIENTO, DOMINIO } from '../../../datos/jujutsu/reglas.js';

// Sección de Expansión de Dominio de la ficha: datos del dominio, refinamiento
// con sus beneficios desbloqueados y el ritual de activación.
export function PanelDominio({ hechicero, derivado, actualizarCampo, activarDominio, cerrarDominio, soloLectura }) {
  const dominio = derivado.dominio;
  const [ceremonia, setCeremonia] = useState(null);
  const [aviso, setAviso] = useState(null);
  const [confirmando, setConfirmando] = useState(false);
  const [tablaAbierta, setTablaAbierta] = useState(false);

  const ejecutarActivacion = () => {
    setConfirmando(false);
    const resultado = activarDominio();
    if (!resultado.activado) {
      setAviso(`No tienes suficiente energía maldita: la expansión cuesta ${resultado.coste} EM.`);
      return;
    }
    setAviso(null);
    if (!menosMovimiento()) {
      setCeremonia({ nombre: hechicero.dominio.nombre, letal: dominio.letal, coste: resultado.coste });
    }
  };

  // El de la técnica innata llega ya escrito, salvo que la ficha tenga otro.
  const desbloquear = () => {
    const suyo = hechicero.tecnica_innata?.dominio;
    actualizarCampo('dominio', {
      ...hechicero.dominio,
      desbloqueado: true,
      ...(suyo && !hechicero.dominio.nombre
        ? { nombre: suyo.etiqueta || suyo.nombre || '', descripcion: suyo.descripcion || '', efectos: suyo.texto || '', letal: suyo.letal !== false }
        : {}),
    });
  };

  if (!dominio.desbloqueado) {
    return (
      <div className="space-y-4">
        <EstadoVacio
          kanji="領"
          titulo="Dominio no desbloqueado"
          descripcion="La Expansión de Dominio es la técnica suprema de cualquier usuario de jujutsu. La mayoría de técnicas innatas la conceden a nivel 18."
          accion={
            !soloLectura && (
              <button type="button" className="jj-btn-primario" onClick={desbloquear}>
                <Sparkles className="h-4 w-4" /> Desbloquear dominio
              </button>
            )
          }
        />
        <ReglasBaseDominio />
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {ceremonia && (
        <ActivacionDominio
          nombre={ceremonia.nombre}
          letal={ceremonia.letal}
          costeEM={ceremonia.coste}
          alTerminar={() => setCeremonia(null)}
        />
      )}

      {/* --- Cabecera del dominio ------------------------------------------- */}
      <Placa
        energia
        className={`relative overflow-hidden px-4 py-5 sm:px-6 ${dominio.activo ? 'ring-1 ring-maldito-500/40' : ''}`}
      >
        <span aria-hidden="true" className="jj-kanji absolute -right-3 -top-8 text-[7rem] font-bold text-white/[0.035]">
          領域
        </span>
        {dominio.activo && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 animate-jj-pulso"
            style={{ background: 'radial-gradient(60% 100% at 50% 0%, rgb(var(--maldito-400)/0.16), transparent 70%)' }}
          />
        )}

        <div className="relative flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="jj-etiqueta">Expansión de Dominio</span>
              <Chip tono={dominio.letal ? 'maldicion' : 'inversa'}>{dominio.letal ? 'Letal' : 'No letal'}</Chip>
              {dominio.activo && (
                <Chip tono="maldito" className="animate-jj-pulso">
                  <CircleDot className="h-2.5 w-2.5" /> Activo
                </Chip>
              )}
            </div>

            {soloLectura ? (
              <h3 className="jj-titulo mt-2 text-2xl">{hechicero.dominio.nombre || 'Dominio sin nombre'}</h3>
            ) : (
              <input
                value={hechicero.dominio.nombre || ''}
                onChange={(e) => actualizarCampo('dominio.nombre', e.target.value)}
                placeholder="Nombre del dominio"
                aria-label="Nombre del dominio"
                className="jj-input mt-2 border-transparent bg-transparent px-0 font-mincho text-2xl font-bold focus:border-maldito-500/50 focus:px-3"
              />
            )}

            <div className="mt-3 flex flex-wrap gap-3 text-xs text-[color:var(--jj-tinta-media)]">
              <span className="inline-flex items-center gap-1.5">
                <Sparkles className="h-3.5 w-3.5 text-maldito-400" /> {dominio.costeEM} EM
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Clock className="h-3.5 w-3.5 text-maldito-400" /> {dominio.accion} · {dominio.duracion}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Radius className="h-3.5 w-3.5 text-maldito-400" /> Radio {dominio.radioPies} pies
              </span>
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="h-3.5 w-3.5 text-maldito-400" />
                {dominio.puntosGolpe.actual} / {dominio.puntosGolpe.maximo} PG de barrera
              </span>
            </div>
          </div>

          {!soloLectura && (
            <div className="flex shrink-0 flex-col items-stretch gap-2 lg:w-56">
              {dominio.activo ? (
                <button type="button" onClick={cerrarDominio} className="jj-btn-peligro w-full">
                  Cerrar dominio
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmando(true)}
                  className="jj-btn-primario w-full py-3 text-base"
                >
                  <Sparkles className="h-4 w-4" /> Activar dominio
                </button>
              )}
              <label className="flex items-center justify-between gap-2 text-xs text-[color:var(--jj-tinta-media)]">
                <span>Dominio letal</span>
                <input
                  type="checkbox"
                  checked={dominio.letal}
                  onChange={(e) => actualizarCampo('dominio.letal', e.target.checked)}
                  className="h-4 w-4 accent-maldito-400"
                />
              </label>
            </div>
          )}
        </div>

        {aviso && (
          <p className="relative mt-3 flex items-center gap-2 rounded border border-maldicion-500/40 bg-maldicion-500/10 px-3 py-2 text-xs text-maldicion-200">
            <TriangleAlert className="h-3.5 w-3.5 shrink-0" /> {aviso}
          </p>
        )}
      </Placa>

      {/* --- Burnout de técnica --------------------------------------------- */}
      {hechicero.burnout?.activo && (
        <Placa className="flex items-start gap-3 border-maldicion-500/40 px-4 py-3">
          <TriangleAlert className="mt-0.5 h-4 w-4 shrink-0 text-maldicion-400" />
          <div className="min-w-0">
            <p className="font-gotica text-sm font-bold text-maldicion-200">{DOMINIO.burnout.etiqueta}</p>
            <p className="mt-1 text-xs text-[color:var(--jj-tinta-media)]">
              {DOMINIO.burnout.texto} Actualmente: {hechicero.burnout.niveles_agotamiento} niveles de agotamiento.
            </p>
          </div>
        </Placa>
      )}

      {/* --- Refinamiento ---------------------------------------------------- */}
      <Placa className="px-4 py-4">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <span className="jj-etiqueta flex items-center gap-1.5">
            <Gauge className="h-3 w-3" /> Refinamiento del dominio
          </span>
          <span className="font-mincho text-lg font-bold">
            <span className="jj-texto-energia">{dominio.refinamiento}</span>
            <span className="ml-1 text-xs font-normal text-[color:var(--jj-tinta-tenue)]">
              / {dominio.refinamientoMaximo}
            </span>
          </span>
        </div>

        <div className="jj-barra h-2" role="img" aria-label={`${dominio.refinamiento} puntos de refinamiento`}>
          <div
            className="jj-barra-relleno"
            style={{
              width: `${(dominio.refinamiento / dominio.refinamientoMaximo) * 100}%`,
              background: 'linear-gradient(90deg, rgb(var(--maldito-700)), rgb(var(--maldito-400)) 70%, #d4b247)',
              boxShadow: '0 0 14px -3px rgb(var(--maldito-400)/0.9)',
            }}
          />
        </div>

        {/* Marcas de los hitos de la tabla de refinamiento */}
        <div className="mt-1.5 flex justify-between text-[10px] text-[color:var(--jj-tinta-tenue)]">
          {[0, 200, 400, 600, 800, 1000].map((hito) => (
            <span key={hito}>{hito}</span>
          ))}
        </div>

        {!soloLectura && (
          <div className="mt-3 flex flex-wrap items-center gap-1.5">
            {[1, 20, 100].map((cantidad) => (
              <button
                key={`mas-${cantidad}`}
                type="button"
                className="jj-btn px-2 py-1 text-xs"
                onClick={() =>
                  actualizarCampo('dominio.refinamiento', Math.min(dominio.refinamientoMaximo, dominio.refinamiento + cantidad))
                }
                aria-label={`Sumar ${cantidad} puntos de refinamiento`}
              >
                <Plus className="h-3 w-3" /> {cantidad}
              </button>
            ))}
            <button
              type="button"
              className="jj-btn px-2 py-1 text-xs"
              onClick={() => actualizarCampo('dominio.refinamiento', Math.max(0, dominio.refinamiento - 10))}
              aria-label="Restar 10 puntos de refinamiento"
            >
              <Minus className="h-3 w-3" /> 10
            </button>
            <input
              type="number"
              min="0"
              max={dominio.refinamientoMaximo}
              value={dominio.refinamiento}
              onChange={(e) =>
                actualizarCampo(
                  'dominio.refinamiento',
                  Math.min(dominio.refinamientoMaximo, Math.max(0, Number(e.target.value) || 0))
                )
              }
              aria-label="Puntos de refinamiento"
              className="jj-input ml-auto w-24 py-1 text-sm"
            />
          </div>
        )}

        {dominio.siguienteBeneficio && (
          <p className="mt-3 text-xs text-[color:var(--jj-tinta-tenue)]">
            Siguiente hito en <span className="text-maldito-300">{dominio.siguienteBeneficio.puntos}</span> puntos:{' '}
            <span className="text-[color:var(--jj-tinta-media)]">{dominio.siguienteBeneficio.etiqueta}</span>
          </p>
        )}

        <div className="mt-4 space-y-2">
          {dominio.beneficios.length === 0 ? (
            <p className="text-xs italic text-[color:var(--jj-tinta-tenue)]">
              Todavía no has desbloqueado ningún beneficio de refinamiento.
            </p>
          ) : (
            dominio.beneficios.map((beneficio) => (
              <div key={beneficio.puntos} className="rounded border border-maldito-500/20 bg-maldito-500/[0.06] px-3 py-2">
                <div className="flex items-baseline justify-between gap-2">
                  <span className="font-gotica text-sm font-bold text-maldito-200">{beneficio.etiqueta}</span>
                  <span className="shrink-0 font-mono text-[10px] text-[color:var(--jj-tinta-tenue)]">
                    {beneficio.puntos} pts
                  </span>
                </div>
                <p className="mt-1 text-xs leading-relaxed text-[color:var(--jj-tinta-media)]">{beneficio.descripcion}</p>
              </div>
            ))
          )}
        </div>

        <button type="button" onClick={() => setTablaAbierta(true)} className="jj-btn mt-4 w-full py-1.5 text-xs">
          Ver tabla completa de refinamiento
        </button>
      </Placa>

      {/* --- Descripción, efectos y requisitos -------------------------------- */}
      <div className="grid gap-4 md:grid-cols-2">
        <Placa className="px-4 py-4">
          <Campo etiqueta="Descripción del dominio" ayuda="El entorno y el terreno los decidís tu personaje y el DM.">
            <textarea
              value={hechicero.dominio.descripcion || ''}
              onChange={(e) => actualizarCampo('dominio.descripcion', e.target.value)}
              disabled={soloLectura}
              rows={5}
              placeholder="Un santuario en ruinas bajo un cielo partido…"
              className="jj-input resize-y"
            />
          </Campo>
        </Placa>
        <Placa className="px-4 py-4">
          <Campo etiqueta="Efectos" ayuda="Qué ocurre en iniciativa 20 y qué garantiza el acierto seguro.">
            <textarea
              value={hechicero.dominio.efectos || ''}
              onChange={(e) => actualizarCampo('dominio.efectos', e.target.value)}
              disabled={soloLectura}
              rows={5}
              placeholder="En iniciativa 20…"
              className="jj-input resize-y"
            />
          </Campo>
        </Placa>
        <Placa className="px-4 py-4 md:col-span-2">
          <Campo etiqueta="Requisitos e información adicional">
            <textarea
              value={hechicero.dominio.requisitos || ''}
              onChange={(e) => actualizarCampo('dominio.requisitos', e.target.value)}
              disabled={soloLectura}
              rows={3}
              placeholder="Signo de manos, condiciones de apertura, votos vinculantes asociados…"
              className="jj-input resize-y"
            />
          </Campo>
        </Placa>
      </div>

      <ReglasBaseDominio />

      {/* --- Confirmación de activación --------------------------------------- */}
      <ModalJujutsu
        abierto={confirmando}
        alCerrar={() => setConfirmando(false)}
        titulo="Confirmar Expansión de Dominio"
        kanji="領域展開"
        ancho="max-w-md"
        pie={
          <div className="flex justify-end gap-2">
            <button type="button" className="jj-btn" onClick={() => setConfirmando(false)}>
              Cancelar
            </button>
            <button type="button" className="jj-btn-primario" onClick={ejecutarActivacion}>
              <Sparkles className="h-4 w-4" /> Expandir
            </button>
          </div>
        }
      >
        <p className="text-sm text-[color:var(--jj-tinta-media)]">
          Vas a expandir <span className="font-bold text-[color:var(--jj-tinta)]">{hechicero.dominio.nombre || 'tu dominio'}</span>.
        </p>
        <ul className="mt-4 space-y-2 text-sm text-[color:var(--jj-tinta-media)]">
          <li className="flex justify-between gap-4 border-b border-white/5 pb-2">
            <span>Coste</span>
            <span className="font-mincho font-bold text-maldito-300">{dominio.costeEM} EM</span>
          </li>
          <li className="flex justify-between gap-4 border-b border-white/5 pb-2">
            <span>Energía disponible</span>
            <span className="font-mincho font-bold">
              {derivado.energiaMaldita.actual + derivado.energiaMaldita.temporal} EM
            </span>
          </li>
          <li className="flex justify-between gap-4 border-b border-white/5 pb-2">
            <span>Coste de acción</span>
            <span>{dominio.accion}</span>
          </li>
          <li className="flex justify-between gap-4">
            <span>Duración</span>
            <span>{dominio.duracion}</span>
          </li>
        </ul>
        <p className="mt-4 rounded border border-maldicion-500/30 bg-maldicion-500/[0.07] px-3 py-2 text-xs text-maldicion-200">
          Al cerrarlo sufrirás Sobrecarga de Técnica: no podrás usar rasgos de técnica innata y ganarás{' '}
          {dominio.beneficios.some((b) => b.puntos === 700) ? 1 : 2} niveles de agotamiento durante 1 minuto.
        </p>
      </ModalJujutsu>

      <ModalJujutsu
        abierto={tablaAbierta}
        alCerrar={() => setTablaAbierta(false)}
        titulo="Tabla de refinamiento"
        kanji="錬"
      >
        <div className="space-y-2">
          {REFINAMIENTO_DOMINIO.map((beneficio) => {
            const desbloqueado = dominio.refinamiento >= beneficio.puntos;
            return (
              <div
                key={beneficio.puntos}
                className={`rounded border px-3 py-2.5 ${
                  desbloqueado ? 'border-maldito-500/30 bg-maldito-500/[0.07]' : 'border-white/[0.06]'
                }`}
              >
                <div className="flex items-baseline justify-between gap-2">
                  <span className={`font-gotica text-sm font-bold ${desbloqueado ? 'text-maldito-200' : ''}`}>
                    {beneficio.etiqueta}
                    <span className="ml-2 font-normal text-[color:var(--jj-tinta-tenue)]">{beneficio.nombre}</span>
                  </span>
                  <span className="shrink-0 font-mono text-[10px] text-[color:var(--jj-tinta-tenue)]">
                    {beneficio.puntos}
                  </span>
                </div>
                <p className="mt-1 text-xs leading-relaxed text-[color:var(--jj-tinta-media)]">{beneficio.descripcion}</p>
              </div>
            );
          })}
        </div>

        <h4 className="jj-etiqueta mt-6 mb-2">Métodos de refinamiento</h4>
        <div className="space-y-2">
          {METODOS_REFINAMIENTO.map((metodo) => (
            <div key={metodo.nombre} className="rounded border border-white/[0.06] px-3 py-2.5">
              <div className="flex items-baseline justify-between gap-2">
                <span className="font-gotica text-sm font-bold">{metodo.etiqueta}</span>
                <span className="shrink-0 text-[10px] text-sello-300">{metodo.recompensa}</span>
              </div>
              <p className="mt-1 text-xs leading-relaxed text-[color:var(--jj-tinta-media)]">{metodo.descripcion}</p>
            </div>
          ))}
        </div>
      </ModalJujutsu>
    </div>
  );
}

function ReglasBaseDominio() {
  return (
    <Placa className="px-4 py-4">
      <h4 className="jj-etiqueta mb-2">Reglas básicas del dominio</h4>
      <ul className="space-y-1.5 text-xs leading-relaxed text-[color:var(--jj-tinta-media)]">
        {DOMINIO.reglasBase.map((regla) => (
          <li key={regla} className="flex gap-2">
            <span aria-hidden="true" className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-maldito-500" />
            {regla}
          </li>
        ))}
      </ul>
    </Placa>
  );
}
