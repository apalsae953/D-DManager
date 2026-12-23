import { Placa, Campo, Chip, InsigniaGrado } from '../ui.jsx';
import {
  FORMULAS_EM,
  RAZAS_JJK,
  CLASES_JJK,
  TRASFONDOS_JJK,
  MENTALIDADES_JJK,
  RESTRICCIONES_CELESTIALES,
} from '../../../datos/jujutsu/creacion.js';
import { GRADOS, gradoSugeridoPorNivel, ASCENSO_DE_GRADO } from '../../../datos/jujutsu/grados.js';
import { HABILIDADES_INFO } from '../../../datos/datosCreacion.js';
import { PROPIA, claseDe, razaDe, trasfondoDe } from '../../motor/propias.js';
import { ListaRasgos } from '../taller/ListaRasgos.jsx';
import { RasgosClase } from '../taller/RasgosClase.jsx';
import { ClasePropia, RazaPropia, TrasfondoPropio } from '../taller/OrigenPropio.jsx';

// Expediente del hechicero: identidad, grado, origen y rasgos narrativos.
export function PanelExpediente({ hechicero, derivado, actualizarCampo, usarRasgo, agregarA, actualizarEn, eliminarDe, soloLectura }) {
  const raza = razaDe(hechicero);
  const clase = claseDe(hechicero);
  const subraza = raza?.subrazas?.find((s) => s.clave === hechicero.subraza_jjk);
  const trasfondo = trasfondoDe(hechicero);
  const mentalidad = MENTALIDADES_JJK.find((m) => m.clave === hechicero.mentalidad);
  const restriccion = RESTRICCIONES_CELESTIALES.find((r) => r.clave === hechicero.restriccion_celestial);
  const gradoSugerido = gradoSugeridoPorNivel(hechicero.nivel);
  const juego = { hechicero, derivado, actualizarCampo, usarRasgo };

  return (
    <div className="space-y-5">
      {/* --- Identidad --------------------------------------------------------- */}
      <Placa className="px-4 py-4">
        <h4 className="jj-etiqueta mb-4">Identidad</h4>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <Campo etiqueta="Nombre">
            <input
              value={hechicero.nombre}
              onChange={(e) => actualizarCampo('nombre', e.target.value)}
              disabled={soloLectura}
              className="jj-input"
            />
          </Campo>

          <Campo etiqueta="Nivel">
            <input
              type="number"
              min="1"
              max="20"
              value={hechicero.nivel}
              onChange={(e) => actualizarCampo('nivel', Math.min(20, Math.max(1, Number(e.target.value) || 1)))}
              disabled={soloLectura}
              className="jj-input"
            />
          </Campo>

          <Campo etiqueta="Grado" ayuda={`Sugerido por nivel: ${GRADOS.find((g) => g.clave === gradoSugerido)?.nombre}`}>
            <select
              value={hechicero.grado}
              onChange={(e) => actualizarCampo('grado', e.target.value)}
              disabled={soloLectura}
              className="jj-input"
            >
              {GRADOS.map((grado) => (
                <option key={grado.clave} value={grado.clave}>
                  {grado.nombre} — {grado.referencia}
                </option>
              ))}
            </select>
          </Campo>

          <Campo etiqueta="Raza">
            <select
              value={hechicero.raza_jjk}
              onChange={(e) => {
                actualizarCampo('raza_jjk', e.target.value);
                actualizarCampo('subraza_jjk', '');
              }}
              disabled={soloLectura}
              className="jj-input"
            >
              {RAZAS_JJK.map((r) => (
                <option key={r.clave} value={r.clave}>
                  {r.etiqueta} · {r.nombre}
                </option>
              ))}
              <option value={PROPIA}>Una propia…</option>
            </select>
          </Campo>

          <Campo etiqueta="Subraza">
            <select
              value={hechicero.subraza_jjk}
              onChange={(e) => actualizarCampo('subraza_jjk', e.target.value)}
              disabled={soloLectura || !raza?.subrazas?.length}
              className="jj-input"
            >
              <option value="">— Sin subraza —</option>
              {(raza?.subrazas || []).map((s) => (
                <option key={s.clave} value={s.clave}>
                  {s.etiqueta} · {s.nombre}
                </option>
              ))}
            </select>
          </Campo>

          <Campo etiqueta="Clase">
            <select
              value={hechicero.clase_jjk}
              onChange={(e) => actualizarCampo('clase_jjk', e.target.value)}
              disabled={soloLectura}
              className="jj-input"
            >
              {CLASES_JJK.map((c) => (
                <option key={c.clave} value={c.clave}>
                  {c.etiqueta} · {c.nombre}
                </option>
              ))}
              <option value={PROPIA}>Una propia…</option>
            </select>
          </Campo>

          <Campo etiqueta="Trasfondo">
            <select
              value={hechicero.trasfondo_jjk}
              onChange={(e) => actualizarCampo('trasfondo_jjk', e.target.value)}
              disabled={soloLectura}
              className="jj-input"
            >
              <option value="">— Sin trasfondo —</option>
              {TRASFONDOS_JJK.map((t) => (
                <option key={t.clave} value={t.clave}>
                  {t.etiqueta} · {t.nombre}
                </option>
              ))}
              <option value={PROPIA}>Uno propio…</option>
            </select>
          </Campo>

          <Campo etiqueta="Mentalidad" ayuda="Alternativa al sistema de inspiración.">
            <select
              value={hechicero.mentalidad}
              onChange={(e) => actualizarCampo('mentalidad', e.target.value)}
              disabled={soloLectura}
              className="jj-input"
            >
              <option value="">— Sin mentalidad —</option>
              {MENTALIDADES_JJK.map((m) => (
                <option key={m.clave} value={m.clave}>
                  {m.etiqueta} · {m.nombre}
                </option>
              ))}
            </select>
          </Campo>

          <Campo etiqueta="Afiliación" ayuda="Clan, escuela u organización.">
            <input
              value={hechicero.afiliacion || ''}
              onChange={(e) => actualizarCampo('afiliacion', e.target.value)}
              disabled={soloLectura}
              placeholder="Escuela de Jujutsu de Tokio"
              className="jj-input"
            />
          </Campo>
        </div>
      </Placa>

      {/* --- Restricción Celestial --------------------------------------------- */}
      <Placa className="px-4 py-4">
        <h4 className="jj-etiqueta mb-3">Restricción Celestial</h4>
        <Campo etiqueta="Tipo de pacto">
          <select
            value={hechicero.restriccion_celestial}
            onChange={(e) => {
              actualizarCampo('restriccion_celestial', e.target.value);
              const elegida = RESTRICCIONES_CELESTIALES.find((r) => r.clave === e.target.value);
              actualizarCampo('energia_maldita.forzar_sin_em', Boolean(elegida?.sinEnergiaMaldita));
            }}
            disabled={soloLectura}
            className="jj-input"
          >
            {RESTRICCIONES_CELESTIALES.map((r) => (
              <option key={r.clave} value={r.clave}>
                {r.nombre}
              </option>
            ))}
          </select>
        </Campo>
        {restriccion && restriccion.clave !== 'ninguna' && (
          <p className="mt-3 rounded border border-sello-500/30 bg-sello-500/[0.07] px-3 py-2 text-xs leading-relaxed text-sello-300">
            {restriccion.descripcion}
          </p>
        )}
        {clase?.sinEnergiaMaldita && (
          <p className="mt-3 rounded border border-white/[0.08] px-3 py-2 text-xs leading-relaxed text-[color:var(--jj-tinta-media)]">
            La clase {clase.etiqueta} no tiene energía maldita: la ficha oculta la reserva, la CD y las acciones que la requieren.
          </p>
        )}
      </Placa>

      {/* --- Lo inventado: se escribe aquí mismo -------------------------------- */}
      {!soloLectura && raza?.propia && (
        <Placa className="px-4 py-4">
          <h4 className="jj-titulo text-lg">Tu raza</h4>
          <RazaPropia valor={hechicero.raza_propia} onCambiar={(v) => actualizarCampo('raza_propia', v)} />
        </Placa>
      )}
      {!soloLectura && clase?.propia && (
        <Placa className="px-4 py-4">
          <h4 className="jj-titulo text-lg">Tu clase</h4>
          <ClasePropia
            valor={hechicero.clase_propia}
            onCambiar={(v) => {
              actualizarCampo('clase_propia', v);
              actualizarCampo('competencias_salvacion', v.salvaciones);
            }}
          />
        </Placa>
      )}
      {!soloLectura && trasfondo?.propia && (
        <Placa className="px-4 py-4">
          <h4 className="jj-titulo text-lg">Tu trasfondo</h4>
          <TrasfondoPropio valor={hechicero.trasfondo_propio} onCambiar={(v) => actualizarCampo('trasfondo_propio', v)} />
          <p className="mt-3 text-xs text-[color:var(--jj-tinta-tenue)]">Las habilidades en las que eres competente se marcan en Estadísticas.</p>
        </Placa>
      )}

      {/* --- Detalle de raza, clase, trasfondo y mentalidad --------------------- */}
      <div className="grid gap-4 lg:grid-cols-2">
        {raza && !(raza.propia && !soloLectura) && (
          <FichaReferencia titulo={raza.etiqueta} subtitulo={raza.nombre} kanji={raza.kanji} descripcion={raza.descripcion}>
            <ul className="space-y-1.5">
              {raza.rasgos.map((rasgo) => (
                <li key={rasgo} className="flex gap-2 text-xs leading-relaxed text-[color:var(--jj-tinta-media)]">
                  <span aria-hidden="true" className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-maldito-500" />
                  {rasgo}
                </li>
              ))}
            </ul>
            {subraza && (
              <div className="mt-3 rounded border border-maldito-500/20 bg-maldito-500/[0.06] px-3 py-2">
                <p className="font-gotica text-sm font-bold text-maldito-200">
                  {subraza.etiqueta}
                  <span className="ml-2 font-normal text-[color:var(--jj-tinta-tenue)]">{subraza.nombre}</span>
                </p>
                <p className="mt-1 text-xs text-[color:var(--jj-tinta-media)]">{subraza.descripcion}</p>
                <ul className="mt-2 space-y-1">
                  {subraza.rasgos.map((rasgo) => (
                    <li key={rasgo} className="flex gap-2 text-xs leading-relaxed text-[color:var(--jj-tinta-media)]">
                      <span aria-hidden="true" className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-maldito-400" />
                      {rasgo}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </FichaReferencia>
        )}

        {clase && !(clase.propia && !soloLectura) && (
          <FichaReferencia titulo={clase.etiqueta} subtitulo={clase.nombre} kanji={clase.kanji} descripcion={clase.descripcion}>
            <div className="mb-3 flex flex-wrap gap-1.5">
              <Chip>d{clase.dadoGolpe} de golpe</Chip>
              <Chip>
                Salvaciones: {clase.salvaciones.map((s) => s.toUpperCase()).join(' / ') || 'ninguna'}
              </Chip>
              <Chip tono={clase.sinEnergiaMaldita ? 'maldicion' : 'maldito'}>
                {clase.sinEnergiaMaldita ? 'Sin energía maldita' : `EM: ${FORMULAS_EM[clase.formulaEM].etiqueta}`}
              </Chip>
            </div>
            <ul className="space-y-1.5">
              {/* Los del manual salen completos más abajo, en «Rasgos de…». */}
              {(clase.propia ? clase.rasgosClave : []).map((rasgo) => (
                <li key={rasgo} className="flex gap-2 text-xs leading-relaxed text-[color:var(--jj-tinta-media)]">
                  <span aria-hidden="true" className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-maldito-500" />
                  {rasgo}
                </li>
              ))}
            </ul>
            <p className="mt-3 text-xs text-[color:var(--jj-tinta-tenue)]">
              Armaduras: {clase.armaduras} · Armas: {clase.armas}
            </p>
          </FichaReferencia>
        )}

        {trasfondo && !(trasfondo.propia && !soloLectura) && (
          <FichaReferencia titulo={trasfondo.etiqueta} subtitulo={trasfondo.nombre} kanji="経" descripcion={trasfondo.descripcion}>
            <div className="space-y-1.5 text-xs text-[color:var(--jj-tinta-media)]">
              <p>
                <span className="jj-etiqueta">Dote · </span>
                {trasfondo.dote}
              </p>
              <p>
                <span className="jj-etiqueta">Competencias · </span>
                {trasfondo.propia ? trasfondo.habilidades.map((h) => HABILIDADES_INFO.find((x) => x.clave === h)?.nombre).join(', ') : trasfondo.competencias}
              </p>
              <p className="leading-relaxed">
                <span className="jj-etiqueta">Rasgo · </span>
                {trasfondo.rasgo}
              </p>
            </div>
          </FichaReferencia>
        )}

        {mentalidad && (
          <FichaReferencia titulo={mentalidad.etiqueta} subtitulo={mentalidad.nombre} kanji="心" descripcion={mentalidad.efecto} />
        )}
      </div>

      {/* --- Grado y ascenso ----------------------------------------------------- */}
      <Placa className="px-4 py-4">
        <div className="mb-3 flex flex-wrap items-center gap-3">
          <h4 className="jj-etiqueta">Grado actual</h4>
          <InsigniaGrado grado={hechicero.grado} tamano="lg" />
          {hechicero.grado !== gradoSugerido && (
            <Chip tono="sello">Sugerido por nivel: {GRADOS.find((g) => g.clave === gradoSugerido)?.nombre}</Chip>
          )}
        </div>
        <p className="mb-3 text-xs text-[color:var(--jj-tinta-media)]">
          {GRADOS.find((g) => g.clave === hechicero.grado)?.descripcion}
        </p>
        <h5 className="jj-etiqueta mb-2">Requisitos de ascenso</h5>
        <ol className="space-y-1.5 text-xs leading-relaxed text-[color:var(--jj-tinta-media)]">
          {ASCENSO_DE_GRADO.map((paso, i) => (
            <li key={paso} className="flex gap-2">
              <span className="shrink-0 font-mono text-maldito-400">{i + 1}.</span>
              {paso}
            </li>
          ))}
        </ol>
      </Placa>

      {/* --- Rasgos ------------------------------------------------------------- */}
      {clase && <RasgosClase key={clase.clave} clase={clase} juego={juego} soloLectura={soloLectura} />}
      <ListaRasgos
        titulo="Rasgos, dotes y mejoras"
        vacio={`Apunta aquí lo que te dan tu raza, ${clase?.propia ? 'tu clase, ' : ''}tu trasfondo y tus dotes. Lo que gaste energía o tenga usos sale con su botón.`}
        boton="Añadir rasgo"
        coleccion="rasgos"
        de="rasgo"
        juego={juego}
        agregarA={agregarA}
        actualizarEn={actualizarEn}
        eliminarDe={eliminarDe}
        soloLectura={soloLectura}
      />

      {/* --- Historia y notas ---------------------------------------------------- */}
      <div className="grid gap-4 lg:grid-cols-2">
        <Placa className="px-4 py-4">
          <Campo etiqueta="Historia">
            <textarea
              rows={8}
              value={hechicero.historia || ''}
              onChange={(e) => actualizarCampo('historia', e.target.value)}
              disabled={soloLectura}
              placeholder="Origen, formación, motivaciones, vínculos…"
              className="jj-input resize-y leading-relaxed"
            />
          </Campo>
        </Placa>
        <Placa className="px-4 py-4">
          <Campo etiqueta="Notas">
            <textarea
              rows={8}
              value={hechicero.notas || ''}
              onChange={(e) => actualizarCampo('notas', e.target.value)}
              disabled={soloLectura}
              placeholder="Pistas de misión, contactos, recordatorios…"
              className="jj-input resize-y leading-relaxed"
            />
          </Campo>
        </Placa>
      </div>

    </div>
  );
}

function FichaReferencia({ titulo, subtitulo, kanji, descripcion, children }) {
  return (
    <Placa className="relative overflow-hidden px-4 py-4">
      {kanji && (
        <span aria-hidden="true" className="jj-kanji absolute -right-2 -top-5 text-6xl font-bold text-white/[0.035]">
          {kanji}
        </span>
      )}
      <div className="relative">
        <h4 className="font-mincho text-base font-bold">{titulo}</h4>
        {subtitulo && <p className="text-[10px] uppercase tracking-[0.22em] text-maldito-400">{subtitulo}</p>}
        {descripcion && (
          <p className="mt-2 text-xs leading-relaxed text-[color:var(--jj-tinta-media)]">{descripcion}</p>
        )}
        {children && <div className="mt-3">{children}</div>}
      </div>
    </Placa>
  );
}
