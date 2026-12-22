import { useState } from 'react';
import { Plus, Trash2, Pencil } from 'lucide-react';
import { Placa, Campo, Chip, InsigniaGrado, ModalJujutsu } from '../ui.jsx';
import {
  RAZAS_JJK,
  RAZA_POR_CLAVE,
  CLASES_JJK,
  CLASE_POR_CLAVE,
  TRASFONDOS_JJK,
  MENTALIDADES_JJK,
  RESTRICCIONES_CELESTIALES,
} from '../../../datos/jujutsu/creacion.js';
import { GRADOS, gradoSugeridoPorNivel, ASCENSO_DE_GRADO } from '../../../datos/jujutsu/grados.js';

const RASGO_VACIO = { nombre: '', descripcion: '', origen: 'clase' };

// Expediente del hechicero: identidad, grado, origen y rasgos narrativos.
export function PanelExpediente({ hechicero, derivado, actualizarCampo, agregarA, actualizarEn, eliminarDe, soloLectura }) {
  const raza = RAZA_POR_CLAVE[hechicero.raza_jjk];
  const clase = CLASE_POR_CLAVE[hechicero.clase_jjk];
  const subraza = raza?.subrazas?.find((s) => s.clave === hechicero.subraza_jjk);
  const trasfondo = TRASFONDOS_JJK.find((t) => t.clave === hechicero.trasfondo_jjk);
  const mentalidad = MENTALIDADES_JJK.find((m) => m.clave === hechicero.mentalidad);
  const restriccion = RESTRICCIONES_CELESTIALES.find((r) => r.clave === hechicero.restriccion_celestial);
  const gradoSugerido = gradoSugeridoPorNivel(hechicero.nivel);

  const [editandoRasgo, setEditandoRasgo] = useState(null);

  const guardarRasgo = () => {
    if (!editandoRasgo.nombre.trim()) return;
    if (editandoRasgo.id) actualizarEn('rasgos', editandoRasgo.id, editandoRasgo);
    else agregarA('rasgos', editandoRasgo);
    setEditandoRasgo(null);
  };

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
              placeholder="Escuela Técnica de Jujutsu de Tokio…"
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

      {/* --- Detalle de raza, clase, trasfondo y mentalidad --------------------- */}
      <div className="grid gap-4 lg:grid-cols-2">
        {raza && (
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

        {clase && (
          <FichaReferencia titulo={clase.etiqueta} subtitulo={clase.nombre} kanji={clase.kanji} descripcion={clase.descripcion}>
            <div className="mb-3 flex flex-wrap gap-1.5">
              <Chip>d{clase.dadoGolpe} de golpe</Chip>
              <Chip>
                Salvaciones: {clase.salvaciones.map((s) => s.toUpperCase()).join(' / ')}
              </Chip>
              <Chip tono={clase.sinEnergiaMaldita ? 'maldicion' : 'maldito'}>
                {clase.formulaEM === 'nivel-mod-comp'
                  ? 'EM: nivel + mod. + competencia'
                  : clase.sinEnergiaMaldita
                    ? 'Sin energía maldita'
                    : 'EM: nivel + mod.'}
              </Chip>
            </div>
            <ul className="space-y-1.5">
              {clase.rasgosClave.map((rasgo) => (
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

        {trasfondo && (
          <FichaReferencia titulo={trasfondo.etiqueta} subtitulo={trasfondo.nombre} kanji="経" descripcion={trasfondo.descripcion}>
            <div className="space-y-1.5 text-xs text-[color:var(--jj-tinta-media)]">
              <p>
                <span className="jj-etiqueta">Dote · </span>
                {trasfondo.dote}
              </p>
              <p>
                <span className="jj-etiqueta">Competencias · </span>
                {trasfondo.competencias}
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
      <Placa className="px-4 py-4">
        <div className="mb-3 flex items-center justify-between gap-2">
          <h4 className="jj-etiqueta">Rasgos, dotes y mejoras</h4>
          {!soloLectura && (
            <button type="button" className="jj-btn px-2 py-1 text-xs" onClick={() => setEditandoRasgo({ ...RASGO_VACIO })}>
              <Plus className="h-3 w-3" /> Añadir
            </button>
          )}
        </div>
        {(hechicero.rasgos || []).length === 0 ? (
          <p className="text-xs italic text-[color:var(--jj-tinta-tenue)]">Ningún rasgo registrado todavía.</p>
        ) : (
          <div className="space-y-2">
            {hechicero.rasgos.map((rasgo) => (
              <div key={rasgo.id} className="group rounded border border-white/[0.06] px-3 py-2.5">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <span className="block truncate font-gotica text-sm font-bold">{rasgo.nombre}</span>
                    {rasgo.origen && <Chip className="mt-1">{rasgo.origen}</Chip>}
                  </div>
                  {!soloLectura && (
                    <div className="flex shrink-0 gap-1 opacity-0 transition-opacity focus-within:opacity-100 group-hover:opacity-100">
                      <button
                        type="button"
                        onClick={() => setEditandoRasgo(rasgo)}
                        aria-label={`Editar ${rasgo.nombre}`}
                        className="rounded p-1.5 text-[color:var(--jj-tinta-tenue)] hover:bg-white/5 hover:text-white"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => eliminarDe('rasgos', rasgo.id)}
                        aria-label={`Eliminar ${rasgo.nombre}`}
                        className="rounded p-1.5 text-[color:var(--jj-tinta-tenue)] hover:bg-white/5 hover:text-maldicion-400"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  )}
                </div>
                {rasgo.descripcion && (
                  <p className="mt-1.5 text-xs leading-relaxed text-[color:var(--jj-tinta-media)]">{rasgo.descripcion}</p>
                )}
              </div>
            ))}
          </div>
        )}
      </Placa>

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

      <ModalJujutsu
        abierto={Boolean(editandoRasgo)}
        alCerrar={() => setEditandoRasgo(null)}
        titulo={editandoRasgo?.id ? 'Editar rasgo' : 'Nuevo rasgo'}
        kanji="特性"
        ancho="max-w-lg"
        pie={
          <div className="flex justify-end gap-2">
            <button type="button" className="jj-btn" onClick={() => setEditandoRasgo(null)}>
              Cancelar
            </button>
            <button type="button" className="jj-btn-primario" onClick={guardarRasgo} disabled={!editandoRasgo?.nombre.trim()}>
              Guardar
            </button>
          </div>
        }
      >
        {editandoRasgo && (
          <div className="space-y-4">
            <Campo etiqueta="Nombre">
              <input
                value={editandoRasgo.nombre}
                onChange={(e) => setEditandoRasgo({ ...editandoRasgo, nombre: e.target.value })}
                className="jj-input"
              />
            </Campo>
            <Campo etiqueta="Origen">
              <select
                value={editandoRasgo.origen}
                onChange={(e) => setEditandoRasgo({ ...editandoRasgo, origen: e.target.value })}
                className="jj-input"
              >
                <option value="clase">Clase</option>
                <option value="raza">Raza</option>
                <option value="trasfondo">Trasfondo</option>
                <option value="dote">Dote</option>
                <option value="otro">Otro</option>
              </select>
            </Campo>
            <Campo etiqueta="Descripción">
              <textarea
                rows={5}
                value={editandoRasgo.descripcion}
                onChange={(e) => setEditandoRasgo({ ...editandoRasgo, descripcion: e.target.value })}
                className="jj-input resize-y"
              />
            </Campo>
          </div>
        )}
      </ModalJujutsu>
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
