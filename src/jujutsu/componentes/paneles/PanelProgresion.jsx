import { useState } from 'react';
import { ChevronUp, ChevronDown, Dices, TrendingUp, Award, Check, Info } from 'lucide-react';
import { Placa, Campo, Chip, InsigniaGrado, ModalJujutsu } from '../ui.jsx';
import {
  EXPERIENCIA_POR_NIVEL,
  MODOS_SUBIDA_VIDA,
  NIVEL_MAXIMO,
  NOTA_ASCENSO_GRADO,
  NOTA_DESCANSO_LARGO,
  REQUISITOS_ASCENSO,
  VIAS_DE_SUBIDA,
  experienciaParaNivel,
  nivelPorExperiencia,
  progresoExperiencia,
} from '../../../datos/jujutsu/progresion.js';
import { GRADOS, gradoSugeridoPorNivel } from '../../../datos/jujutsu/grados.js';
import { completarRasgo } from '../../motor/propias.js';
import { novedadesDelNivel, pendientesDe, rasgosDeClase } from '../../motor/clase.js';
import { Rasgo } from '../taller/Rasgo.jsx';

// Progresión del hechicero: subida de nivel (por PX o por hitos) y ascenso de
// grado, que en este sistema son dos cosas independientes. El nivel mide poder;
// el grado es la valoración que hace la institución de tu capacidad para
// exorcizar maldiciones.
export function PanelProgresion({
  hechicero,
  derivado,
  actualizarCampo,
  subirNivel,
  bajarNivel,
  alternarRequisitoAscenso,
  ascenderGrado,
  soloLectura,
}) {
  const [modalNivel, setModalNivel] = useState(false);
  const [tirada, setTirada] = useState('');

  const via = hechicero.via_progresion || 'hito';
  const px = hechicero.puntos_experiencia || 0;
  const progreso = progresoExperiencia(px, hechicero.nivel);
  const nivelSegunPx = nivelPorExperiencia(px);
  const puedeSubirPorPx = via === 'experiencia' && nivelSegunPx > hechicero.nivel;
  const modo = hechicero.puntos_vida?.modo_subida || 'fijo';
  const dado = derivado.puntosVida.tamanoDadoGolpe;

  const gradoActual = GRADOS.find((g) => g.clave === hechicero.grado) || GRADOS[0];
  const gradoSiguiente = GRADOS.find((g) => g.orden === gradoActual.orden + 1) || null;
  const requisitosCumplidos = hechicero.ascenso_grado?.requisitos || [];
  const todosCumplidos = REQUISITOS_ASCENSO.every((r) => requisitosCumplidos.includes(r.clave));

  // Lo que llega con el nivel siguiente: de la técnica, de la clase y de lo apuntado
  // con nivel.
  const siguiente = hechicero.nivel + 1;
  const dominioNuevo = hechicero.tecnica_innata?.dominio;
  const { nuevos, mejoras } = novedadesDelNivel(hechicero, siguiente);
  const porElegir = rasgosDeClase(hechicero).filter((r) => pendientesDe(r, hechicero) > 0);
  const novedades = [
    ...nuevos,
    ...(dominioNuevo && Number(dominioNuevo.nivel) === siguiente
      ? [{ ...completarRasgo({ ...dominioNuevo, texto: [dominioNuevo.descripcion, dominioNuevo.texto].filter(Boolean).join('\n\n'), accion: 'Turno completo' }), id: 'dominio' }]
      : []),
  ];

  const confirmarSubida = () => {
    const entrada = { modo };
    if (modo === 'tirada') entrada.valor_tirada = Math.min(dado, Math.max(1, Number(tirada) || 1));
    if (modo === 'manual') entrada.valor_manual = Math.max(1, Number(tirada) || 1);
    subirNivel(entrada);
    setTirada('');
    setModalNivel(false);
  };

  return (
    <div className="space-y-5">
      {/* --- Nivel -------------------------------------------------------------- */}
      <Placa energia className="relative overflow-hidden px-4 py-5 sm:px-6">
        <span aria-hidden="true" className="jj-kanji absolute -right-3 -top-7 text-[7rem] font-bold text-white/[0.035]">
          成長
        </span>

        <div className="relative flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <span className="jj-etiqueta">Nivel de personaje</span>
            <p className="mt-1 font-mincho text-4xl font-bold leading-none">
              <span className="jj-texto-energia">{hechicero.nivel}</span>
              <span className="ml-2 text-sm font-normal text-[color:var(--jj-tinta-tenue)]">/ {NIVEL_MAXIMO}</span>
            </p>
            <p className="mt-2 text-xs text-[color:var(--jj-tinta-media)]">
              {derivado.puntosVida.maximo} PV máximos · dado de golpe d{dado} · competencia +
              {derivado.bonoCompetencia.valor}
            </p>
          </div>

          {!soloLectura && (
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={bajarNivel}
                disabled={hechicero.nivel <= 1}
                className="jj-btn px-3 py-2"
                aria-label="Bajar un nivel"
              >
                <ChevronDown className="h-4 w-4" /> Bajar
              </button>
              <button
                type="button"
                onClick={() => setModalNivel(true)}
                disabled={hechicero.nivel >= NIVEL_MAXIMO}
                className="jj-btn-primario px-4 py-2"
              >
                <ChevronUp className="h-4 w-4" /> Subir de nivel
              </button>
            </div>
          )}
        </div>

        {porElegir.length > 0 && (
          <p className="relative mt-3 text-sm text-sello-300">
            Te falta elegir algo de tu clase, en Expediente: {porElegir.map((r) => r.nombre).join(', ')}.
          </p>
        )}
        {puedeSubirPorPx && (
          <p className="relative mt-3 flex items-center gap-2 rounded border border-inversa-500/40 bg-inversa-500/[0.08] px-3 py-2 text-xs text-inversa-300">
            <TrendingUp className="h-3.5 w-3.5 shrink-0" />
            Tienes experiencia suficiente para el nivel {nivelSegunPx}. Aplícalo en tu próximo descanso largo.
          </p>
        )}
      </Placa>

      {/* --- Vía de progresión --------------------------------------------------- */}
      <Placa className="px-4 py-4">
        <h4 className="jj-etiqueta mb-3">Vía de progresión</h4>
        <div className="grid gap-2 sm:grid-cols-2">
          {VIAS_DE_SUBIDA.map((v) => (
            <button
              key={v.clave}
              type="button"
              disabled={soloLectura}
              onClick={() => actualizarCampo('via_progresion', v.clave)}
              aria-pressed={via === v.clave}
              className={`rounded border px-3 py-3 text-left transition-all ${
                via === v.clave
                  ? 'border-maldito-500/55 bg-maldito-500/10'
                  : 'border-white/[0.07] hover:border-maldito-500/35'
              }`}
            >
              <span className="block font-gotica text-sm font-bold">{v.etiqueta}</span>
              <span className="mt-1 block text-xs leading-relaxed text-[color:var(--jj-tinta-tenue)]">
                {v.descripcion}
              </span>
            </button>
          ))}
        </div>

        {via === 'experiencia' && (
          <div className="mt-4">
            <div className="mb-1.5 flex flex-wrap items-baseline justify-between gap-2">
              <span className="jj-etiqueta">Puntos de experiencia</span>
              <span className="font-mono text-xs text-[color:var(--jj-tinta-media)]">
                {progreso.actual.toLocaleString('es-ES')}
                {progreso.siguiente
                  ? ` / ${progreso.siguiente.toLocaleString('es-ES')} para el nivel ${hechicero.nivel + 1}`
                  : ' · nivel máximo'}
              </span>
            </div>
            <div className="jj-barra" role="img" aria-label={`${progreso.actual} puntos de experiencia`}>
              <div
                className="jj-barra-relleno"
                style={{
                  width: `${progreso.porcentaje}%`,
                  background: 'linear-gradient(90deg,#128063,#41d3a5,#7ee7c7)',
                }}
              />
            </div>

            {!soloLectura && (
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <input
                  type="number"
                  min="0"
                  value={px}
                  onChange={(e) => actualizarCampo('puntos_experiencia', Math.max(0, Number(e.target.value) || 0))}
                  aria-label="Puntos de experiencia"
                  className="jj-input w-32 py-1 text-sm"
                />
                {[100, 500, 1000].map((cantidad) => (
                  <button
                    key={cantidad}
                    type="button"
                    onClick={() => actualizarCampo('puntos_experiencia', px + cantidad)}
                    className="jj-btn px-2 py-1 text-xs"
                  >
                    +{cantidad}
                  </button>
                ))}
                <span className="text-[11px] text-[color:var(--jj-tinta-tenue)]">
                  Umbral del nivel {hechicero.nivel}: {experienciaParaNivel(hechicero.nivel).toLocaleString('es-ES')} PX
                </span>
              </div>
            )}
          </div>
        )}

        <p className="mt-4 flex items-start gap-2 text-xs leading-relaxed text-[color:var(--jj-tinta-tenue)]">
          <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" />
          {NOTA_DESCANSO_LARGO}
        </p>
      </Placa>

      {/* --- Puntos de golpe al subir --------------------------------------------- */}
      <Placa className="px-4 py-4">
        <h4 className="jj-etiqueta mb-3">Puntos de golpe al subir de nivel</h4>
        <div className="grid gap-2 sm:grid-cols-3">
          {MODOS_SUBIDA_VIDA.map((m) => (
            <button
              key={m.clave}
              type="button"
              disabled={soloLectura}
              onClick={() => actualizarCampo('puntos_vida.modo_subida', m.clave)}
              aria-pressed={modo === m.clave}
              className={`rounded border px-3 py-2.5 text-left transition-all ${
                modo === m.clave ? 'border-maldito-500/55 bg-maldito-500/10' : 'border-white/[0.07] hover:border-maldito-500/35'
              }`}
            >
              <span className="block font-gotica text-sm font-bold">{m.etiqueta}</span>
              <span className="mt-1 block text-[11px] leading-relaxed text-[color:var(--jj-tinta-tenue)]">
                {m.descripcion}
              </span>
            </button>
          ))}
        </div>

        {(hechicero.puntos_vida?.por_nivel || []).length > 0 && (
          <div className="mt-4">
            <span className="jj-etiqueta">Historial por nivel</span>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {hechicero.puntos_vida.por_nivel
                .slice()
                .sort((a, b) => a.nivel - b.nivel)
                .map((entrada) => (
                  <Chip key={entrada.nivel}>
                    Nv {entrada.nivel}
                    {entrada.valor_tirada ? ` · ${entrada.valor_tirada}` : ''}
                    {entrada.valor_manual ? ` · ${entrada.valor_manual}` : ''}
                  </Chip>
                ))}
            </div>
          </div>
        )}
      </Placa>

      {/* --- Grado ---------------------------------------------------------------- */}
      <Placa className="relative overflow-hidden px-4 py-5 sm:px-6">
        <span aria-hidden="true" className="jj-kanji absolute -right-3 -top-7 text-[7rem] font-bold text-white/[0.035]">
          昇級
        </span>

        <div className="relative flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="jj-etiqueta">Grado actual</span>
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <InsigniaGrado grado={hechicero.grado} tamano="lg" />
              {hechicero.grado !== gradoSugeridoPorNivel(hechicero.nivel) && (
                <Chip tono="sello">
                  Referencia por nivel: {GRADOS.find((g) => g.clave === gradoSugeridoPorNivel(hechicero.nivel))?.nombre}
                </Chip>
              )}
            </div>
            <p className="mt-2 max-w-xl text-xs text-[color:var(--jj-tinta-media)]">{gradoActual.descripcion}</p>
          </div>

          {gradoSiguiente && !soloLectura && (
            <button
              type="button"
              onClick={() => ascenderGrado(gradoSiguiente.clave)}
              disabled={!todosCumplidos}
              className="jj-btn-primario px-4 py-2"
              title={todosCumplidos ? '' : 'Todavía no cumples todos los requisitos de ascenso'}
            >
              <Award className="h-4 w-4" /> Ascender a {gradoSiguiente.nombre}
            </button>
          )}
        </div>

        <p className="relative mt-4 text-xs leading-relaxed text-[color:var(--jj-tinta-tenue)]">{NOTA_ASCENSO_GRADO}</p>

        <h4 className="jj-etiqueta relative mb-2 mt-5">Requisitos de ascenso</h4>
        <div className="relative space-y-1.5">
          {REQUISITOS_ASCENSO.map((requisito) => {
            const cumplido = requisitosCumplidos.includes(requisito.clave);
            return (
              <button
                key={requisito.clave}
                type="button"
                disabled={soloLectura}
                onClick={() => alternarRequisitoAscenso(requisito.clave)}
                aria-pressed={cumplido}
                className={`flex w-full items-start gap-3 rounded border px-3 py-2.5 text-left transition-all ${
                  cumplido ? 'border-inversa-500/35 bg-inversa-500/[0.07]' : 'border-white/[0.06] hover:border-white/[0.14]'
                }`}
              >
                <span
                  aria-hidden="true"
                  className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded border ${
                    cumplido ? 'border-inversa-400 bg-inversa-500/25 text-inversa-300' : 'border-white/20'
                  }`}
                >
                  {cumplido && <Check className="h-3 w-3" />}
                </span>
                <span className="min-w-0">
                  <span className={`block font-gotica text-sm font-bold ${cumplido ? 'text-inversa-300' : ''}`}>
                    {requisito.etiqueta}
                  </span>
                  <span className="mt-0.5 block text-[11px] text-[color:var(--jj-tinta-tenue)]">{requisito.detalle}</span>
                </span>
              </button>
            );
          })}
        </div>

        <Campo etiqueta="Notas del ascenso" className="relative mt-4">
          <textarea
            rows={2}
            value={hechicero.ascenso_grado?.notas || ''}
            onChange={(e) => actualizarCampo('ascenso_grado.notas', e.target.value)}
            disabled={soloLectura}
            placeholder="Quién te ha recomendado, con qué Grado 1 hiciste las misiones…"
            className="jj-input resize-y"
          />
        </Campo>
      </Placa>

      {/* --- Tabla de experiencia -------------------------------------------------- */}
      <Placa className="px-4 py-4">
        <h4 className="jj-etiqueta mb-3">Tabla de experiencia</h4>
        <div>
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-white/[0.08]">
                <th className="jj-etiqueta py-2 pr-3">Nivel</th>
                <th className="jj-etiqueta py-2 pr-3">PX<span className="hidden sm:inline"> necesarios</span></th>
                <th className="jj-etiqueta py-2 pr-3">Comp<span className="sm:hidden">.</span><span className="hidden sm:inline">etencia</span></th>
                <th className="jj-etiqueta py-2">Grado<span className="hidden sm:inline"> de referencia</span></th>
              </tr>
            </thead>
            <tbody>
              {EXPERIENCIA_POR_NIVEL.map((umbral, i) => {
                const nivel = i + 1;
                const esActual = nivel === hechicero.nivel;
                const gradoRef = GRADOS.find((g) => g.clave === gradoSugeridoPorNivel(nivel));
                return (
                  <tr
                    key={nivel}
                    className={`border-b border-white/[0.05] last:border-0 ${esActual ? 'bg-maldito-500/[0.08]' : ''}`}
                  >
                    <td className={`py-1.5 pr-3 font-mono font-bold ${esActual ? 'text-maldito-300' : ''}`}>{nivel}</td>
                    <td className="py-1.5 pr-3 font-mono text-[color:var(--jj-tinta-media)]">
                      {umbral.toLocaleString('es-ES')}
                    </td>
                    <td className="py-1.5 pr-3 font-mono text-[color:var(--jj-tinta-media)]">
                      +{2 + Math.floor((nivel - 1) / 4)}
                    </td>
                    <td className="py-1.5" style={{ color: gradoRef?.color }}>
                      {gradoRef?.nombre}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Placa>

      {/* --- Confirmación de subida de nivel ---------------------------------------- */}
      <ModalJujutsu
        abierto={modalNivel}
        alCerrar={() => setModalNivel(false)}
        titulo={`Subir al nivel ${hechicero.nivel + 1}`}
        kanji="成長"
        ancho="max-w-2xl"
        pie={
          <div className="flex justify-end gap-2">
            <button type="button" className="jj-btn" onClick={() => setModalNivel(false)}>
              Cancelar
            </button>
            <button type="button" className="jj-btn-primario" onClick={confirmarSubida}>
              <ChevronUp className="h-4 w-4" /> Subir de nivel
            </button>
          </div>
        }
      >
        <p className="text-sm text-[color:var(--jj-tinta-media)]">
          Vas a subir de nivel {hechicero.nivel} a nivel {hechicero.nivel + 1}. Los puntos de golpe se calcularán en modo{' '}
          <span className="font-bold text-[color:var(--jj-tinta)]">
            {MODOS_SUBIDA_VIDA.find((m) => m.clave === modo)?.etiqueta}
          </span>
          .
        </p>

        {modo === 'tirada' && (
          <Campo etiqueta={`Resultado de la tirada (1d${dado})`} className="mt-4">
            <div className="flex gap-2">
              <input
                type="number"
                min="1"
                max={dado}
                value={tirada}
                onChange={(e) => setTirada(e.target.value)}
                className="jj-input"
              />
              <button
                type="button"
                className="jj-btn shrink-0"
                onClick={() => setTirada(String(1 + Math.floor(Math.random() * dado)))}
              >
                <Dices className="h-4 w-4" /> Tirar
              </button>
            </div>
          </Campo>
        )}

        {modo === 'manual' && (
          <Campo etiqueta="Puntos de golpe ganados" className="mt-4" ayuda="Regla opcional: el DM puede conceder el valor máximo del dado.">
            <input
              type="number"
              min="1"
              value={tirada}
              onChange={(e) => setTirada(e.target.value)}
              placeholder={`Máximo del dado: ${dado}`}
              className="jj-input"
            />
          </Campo>
        )}

        {modo === 'fijo' && (
          <p className="mt-4 rounded border border-white/[0.08] px-3 py-2 text-xs text-[color:var(--jj-tinta-media)]">
            Ganarás {Math.floor(dado / 2) + 1} + tu modificador de Constitución en puntos de golpe (mínimo 1).
          </p>
        )}

        {novedades.length > 0 && (
          <div className="mt-5">
            <h4 className="jj-titulo mb-2 text-base">Lo que ganas</h4>
            <div className="tl-rasgos">
              {novedades.map((r) => (
                <Rasgo key={r.id} rasgo={r} juego={{ hechicero, derivado }} soloVer etiqueta={r.elige ? 'Lo eliges en Expediente' : undefined} />
              ))}
            </div>
          </div>
        )}
        {mejoras.length > 0 && (
          <div className="mt-5">
            <h4 className="jj-titulo mb-2 text-base">Lo que mejora</h4>
            <ul className="tl-escalones">
              {mejoras.map((m) => (
                <li key={m.id} data-alcanzado>
                  <b>{m.nombre}.</b> {m.texto}
                </li>
              ))}
            </ul>
          </div>
        )}
      </ModalJujutsu>
    </div>
  );
}
