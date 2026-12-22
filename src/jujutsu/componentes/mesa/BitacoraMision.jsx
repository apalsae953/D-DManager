import { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2, ScrollText, Swords, CalendarDays } from 'lucide-react';
import { Placa, Campo, Chip, ModalJujutsu, EstadoVacio } from '../ui.jsx';
import { useAvisos } from '../../../contexto/ContextoAvisos.jsx';

const CLAVE_LOCAL = (id) => `dnd_bitacora_${id}`;

const SESION_VACIA = () => ({
  titulo: '',
  fecha: new Date().toISOString().split('T')[0],
  resumen: '',
  botin: '',
  npcs: '',
  proximosPasos: '',
});

const COMBATE_VACIO = () => ({
  nombreEncuentro: '',
  fecha: new Date().toISOString().split('T')[0],
  rondas: 3,
  enemigos: '',
  pxTotal: 0,
  resultado: 'Victoria',
  notas: '',
});

const RESULTADOS = ['Victoria', 'Derrota', 'Huida', 'Tablas', 'Exorcismo parcial'];

// Bitácora de la campaña: sesiones y combates. Guarda exactamente la misma
// estructura que la bitácora de D&D (`{ sesiones, combates }` dentro de la
// columna `bitacora`), de modo que el formato de los datos es común.
export function BitacoraMision({ campana, onGuardarBitacora }) {
  const { confirmar } = useAvisos();
  const [bitacora, setBitacora] = useState(() => leerBitacora(campana));
  const [subseccion, setSubseccion] = useState('sesiones');

  const [modalSesion, setModalSesion] = useState(false);
  const [sesionEditando, setSesionEditando] = useState(null);
  const [formSesion, setFormSesion] = useState(SESION_VACIA);

  const [modalCombate, setModalCombate] = useState(false);
  const [combateEditando, setCombateEditando] = useState(null);
  const [formCombate, setFormCombate] = useState(COMBATE_VACIO);

  // Al cambiar de campaña se recarga su propia bitácora.
  useEffect(() => {
    setBitacora(leerBitacora(campana));
  }, [campana?.id]);

  const sesiones = bitacora.sesiones || [];
  const combates = bitacora.combates || [];

  const guardar = (nueva) => {
    setBitacora(nueva);
    if (campana?.id) {
      try {
        localStorage.setItem(CLAVE_LOCAL(campana.id), JSON.stringify(nueva));
      } catch {
        /* almacenamiento no disponible */
      }
    }
    onGuardarBitacora?.(nueva);
  };

  // --- Sesiones --------------------------------------------------------------
  const abrirSesion = (sesion) => {
    setSesionEditando(sesion?.id || null);
    setFormSesion(
      sesion
        ? { ...SESION_VACIA(), ...sesion }
        : { ...SESION_VACIA(), titulo: `Sesión ${sesiones.length + 1}` }
    );
    setModalSesion(true);
  };

  const guardarSesion = () => {
    if (!formSesion.titulo.trim()) return;
    const nuevas = sesionEditando
      ? sesiones.map((s) => (s.id === sesionEditando ? { ...s, ...formSesion } : s))
      : [{ id: `sesion-${Date.now()}`, creado_en: new Date().toISOString(), ...formSesion }, ...sesiones];
    guardar({ ...bitacora, sesiones: nuevas });
    setModalSesion(false);
    setSesionEditando(null);
  };

  const borrarSesion = async (id) => {
    if (!(await confirmar({ titulo: '¿Eliminar esta sesión?', mensaje: 'Se borra de la bitácora.', textoConfirmar: 'Eliminar' }))) return;
    guardar({ ...bitacora, sesiones: sesiones.filter((s) => s.id !== id) });
  };

  // --- Combates --------------------------------------------------------------
  const abrirCombate = (combate) => {
    setCombateEditando(combate?.id || null);
    setFormCombate(combate ? { ...COMBATE_VACIO(), ...combate } : COMBATE_VACIO());
    setModalCombate(true);
  };

  const guardarCombate = () => {
    if (!formCombate.nombreEncuentro.trim()) return;
    const nuevos = combateEditando
      ? combates.map((c) => (c.id === combateEditando ? { ...c, ...formCombate } : c))
      : [{ id: `combate-${Date.now()}`, creado_en: new Date().toISOString(), ...formCombate }, ...combates];
    guardar({ ...bitacora, combates: nuevos });
    setModalCombate(false);
    setCombateEditando(null);
  };

  const borrarCombate = async (id) => {
    if (!(await confirmar({ titulo: '¿Eliminar este combate?', mensaje: 'Se borra de la bitácora.', textoConfirmar: 'Eliminar' }))) return;
    guardar({ ...bitacora, combates: combates.filter((c) => c.id !== id) });
  };

  const pxAcumulados = combates.reduce((suma, c) => suma + (Number(c.pxTotal) || 0), 0);

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-3 gap-2">
        <Resumen etiqueta="Sesiones" valor={sesiones.length} Icono={ScrollText} />
        <Resumen etiqueta="Combates" valor={combates.length} Icono={Swords} />
        <Resumen etiqueta="PX repartidos" valor={pxAcumulados.toLocaleString('es-ES')} Icono={CalendarDays} />
      </div>

      <nav className="grid grid-cols-2 gap-1.5 sm:flex sm:flex-wrap" aria-label="Secciones de la bitácora">
        {[
          ['sesiones', 'Sesiones', ScrollText],
          ['combates', 'Combates', Swords],
        ].map(([clave, etiqueta, Icono]) => (
          <button
            key={clave}
            type="button"
            onClick={() => setSubseccion(clave)}
            aria-current={subseccion === clave ? 'page' : undefined}
            className={`flex items-center justify-center gap-1.5 rounded-md border px-3 py-2.5 font-gotica text-xs font-bold transition-all sm:justify-start ${
              subseccion === clave
                ? 'border-maldito-500/50 bg-maldito-500/10 text-maldito-200'
                : 'border-white/[0.06] text-[color:var(--jj-tinta-tenue)] hover:text-[color:var(--jj-tinta)]'
            }`}
          >
            <Icono className="h-3.5 w-3.5" />
            {etiqueta}
          </button>
        ))}
        <button
          type="button"
          onClick={() => (subseccion === 'sesiones' ? abrirSesion(null) : abrirCombate(null))}
          className="jj-btn-primario col-span-2 sm:col-auto sm:ml-auto"
        >
          <Plus className="h-4 w-4" /> {subseccion === 'sesiones' ? 'Nueva sesión' : 'Nuevo combate'}
        </button>
      </nav>

      {subseccion === 'sesiones' &&
        (sesiones.length === 0 ? (
          <EstadoVacio
            kanji="記"
            titulo="La bitácora está en blanco"
            descripcion="Anota cada sesión: lo que ocurrió, con quién hablaron, qué se llevaron y por dónde sigue la investigación."
            accion={
              <button type="button" className="jj-btn-primario" onClick={() => abrirSesion(null)}>
                <Plus className="h-4 w-4" /> Registrar sesión
              </button>
            }
          />
        ) : (
          <div className="space-y-3">
            {sesiones.map((s) => (
              <Placa key={s.id} className="px-4 py-3.5">
                <div className="flex flex-wrap items-start gap-2">
                  <div className="min-w-0 flex-1">
                    <h4 className="font-mincho text-base font-bold">{s.titulo}</h4>
                    {s.fecha && <p className="text-[11px] text-[color:var(--jj-tinta-tenue)]">{s.fecha}</p>}
                  </div>
                  <Acciones onEditar={() => abrirSesion(s)} onBorrar={() => borrarSesion(s.id)} />
                </div>
                {s.resumen && (
                  <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-[color:var(--jj-tinta-media)]">
                    {s.resumen}
                  </p>
                )}
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {s.npcs && <Chip>Contactos: {s.npcs}</Chip>}
                  {s.botin && <Chip tono="sello">Botín: {s.botin}</Chip>}
                </div>
                {s.proximosPasos && (
                  <p className="mt-2 border-l-2 border-maldito-500/50 pl-3 text-xs leading-relaxed text-[color:var(--jj-tinta-tenue)]">
                    Siguiente paso: {s.proximosPasos}
                  </p>
                )}
              </Placa>
            ))}
          </div>
        ))}

      {subseccion === 'combates' &&
        (combates.length === 0 ? (
          <EstadoVacio
            kanji="戦"
            titulo="Ningún combate registrado"
            descripcion="Deja constancia de los exorcismos: contra qué se enfrentaron, cuántas rondas duró y cómo acabó."
            accion={
              <button type="button" className="jj-btn-primario" onClick={() => abrirCombate(null)}>
                <Plus className="h-4 w-4" /> Registrar combate
              </button>
            }
          />
        ) : (
          <div className="space-y-3">
            {combates.map((c) => (
              <Placa key={c.id} className="px-4 py-3.5">
                <div className="flex flex-wrap items-start gap-2">
                  <div className="min-w-0 flex-1">
                    <h4 className="font-mincho text-base font-bold">{c.nombreEncuentro}</h4>
                    {c.fecha && <p className="text-[11px] text-[color:var(--jj-tinta-tenue)]">{c.fecha}</p>}
                  </div>
                  <Acciones onEditar={() => abrirCombate(c)} onBorrar={() => borrarCombate(c.id)} />
                </div>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  <Chip tono={c.resultado === 'Derrota' ? 'maldicion' : 'maldito'}>{c.resultado}</Chip>
                  <Chip>{c.rondas} rondas</Chip>
                  {Number(c.pxTotal) > 0 && <Chip tono="sello">{Number(c.pxTotal).toLocaleString('es-ES')} PX</Chip>}
                </div>
                {c.enemigos && (
                  <p className="mt-2 text-sm text-[color:var(--jj-tinta-media)]">Enemigos: {c.enemigos}</p>
                )}
                {c.notas && (
                  <p className="mt-1.5 whitespace-pre-line text-xs leading-relaxed text-[color:var(--jj-tinta-tenue)]">
                    {c.notas}
                  </p>
                )}
              </Placa>
            ))}
          </div>
        ))}

      {/* --- Modales ------------------------------------------------------------ */}
      <ModalJujutsu
        abierto={modalSesion}
        alCerrar={() => setModalSesion(false)}
        titulo={sesionEditando ? 'Editar sesión' : 'Nueva sesión'}
        kanji="記録"
        pie={
          <div className="flex justify-end gap-2">
            <button type="button" className="jj-btn" onClick={() => setModalSesion(false)}>
              Cancelar
            </button>
            <button type="button" className="jj-btn-primario" onClick={guardarSesion} disabled={!formSesion.titulo.trim()}>
              Guardar
            </button>
          </div>
        }
      >
        <div className="space-y-3">
          <div className="grid gap-3 sm:grid-cols-[1fr_auto]">
            <Campo etiqueta="Título">
              <input
                value={formSesion.titulo}
                onChange={(e) => setFormSesion((f) => ({ ...f, titulo: e.target.value }))}
                className="jj-input"
                autoFocus
              />
            </Campo>
            <Campo etiqueta="Fecha">
              <input
                type="date"
                value={formSesion.fecha}
                onChange={(e) => setFormSesion((f) => ({ ...f, fecha: e.target.value }))}
                className="jj-input"
              />
            </Campo>
          </div>
          <Campo etiqueta="Resumen">
            <textarea
              rows={5}
              value={formSesion.resumen}
              onChange={(e) => setFormSesion((f) => ({ ...f, resumen: e.target.value }))}
              placeholder="Qué ocurrió en la misión…"
              className="jj-input resize-y leading-relaxed"
            />
          </Campo>
          <Campo etiqueta="Contactos y aliados">
            <input
              value={formSesion.npcs}
              onChange={(e) => setFormSesion((f) => ({ ...f, npcs: e.target.value }))}
              className="jj-input"
            />
          </Campo>
          <Campo etiqueta="Botín y herramientas obtenidas">
            <input
              value={formSesion.botin}
              onChange={(e) => setFormSesion((f) => ({ ...f, botin: e.target.value }))}
              className="jj-input"
            />
          </Campo>
          <Campo etiqueta="Próximos pasos">
            <input
              value={formSesion.proximosPasos}
              onChange={(e) => setFormSesion((f) => ({ ...f, proximosPasos: e.target.value }))}
              className="jj-input"
            />
          </Campo>
        </div>
      </ModalJujutsu>

      <ModalJujutsu
        abierto={modalCombate}
        alCerrar={() => setModalCombate(false)}
        titulo={combateEditando ? 'Editar combate' : 'Nuevo combate'}
        kanji="戦闘"
        pie={
          <div className="flex justify-end gap-2">
            <button type="button" className="jj-btn" onClick={() => setModalCombate(false)}>
              Cancelar
            </button>
            <button
              type="button"
              className="jj-btn-primario"
              onClick={guardarCombate}
              disabled={!formCombate.nombreEncuentro.trim()}
            >
              Guardar
            </button>
          </div>
        }
      >
        <div className="space-y-3">
          <div className="grid gap-3 sm:grid-cols-[1fr_auto]">
            <Campo etiqueta="Nombre del encuentro">
              <input
                value={formCombate.nombreEncuentro}
                onChange={(e) => setFormCombate((f) => ({ ...f, nombreEncuentro: e.target.value }))}
                className="jj-input"
                autoFocus
              />
            </Campo>
            <Campo etiqueta="Fecha">
              <input
                type="date"
                value={formCombate.fecha}
                onChange={(e) => setFormCombate((f) => ({ ...f, fecha: e.target.value }))}
                className="jj-input"
              />
            </Campo>
          </div>
          <div className="grid grid-cols-3 gap-2">
            <Campo etiqueta="Rondas">
              <input
                type="number"
                min={1}
                value={formCombate.rondas}
                onChange={(e) => setFormCombate((f) => ({ ...f, rondas: Number(e.target.value) }))}
                className="jj-input text-center"
              />
            </Campo>
            <Campo etiqueta="PX">
              <input
                type="number"
                min={0}
                value={formCombate.pxTotal}
                onChange={(e) => setFormCombate((f) => ({ ...f, pxTotal: Number(e.target.value) }))}
                className="jj-input text-center"
              />
            </Campo>
            <Campo etiqueta="Resultado">
              <select
                value={formCombate.resultado}
                onChange={(e) => setFormCombate((f) => ({ ...f, resultado: e.target.value }))}
                className="jj-input"
              >
                {RESULTADOS.map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>
            </Campo>
          </div>
          <Campo etiqueta="Enemigos">
            <input
              value={formCombate.enemigos}
              onChange={(e) => setFormCombate((f) => ({ ...f, enemigos: e.target.value }))}
              placeholder="Dedo Portador, dos Cabezas Mosca…"
              className="jj-input"
            />
          </Campo>
          <Campo etiqueta="Notas">
            <textarea
              rows={4}
              value={formCombate.notas}
              onChange={(e) => setFormCombate((f) => ({ ...f, notas: e.target.value }))}
              className="jj-input resize-y leading-relaxed"
            />
          </Campo>
        </div>
      </ModalJujutsu>
    </div>
  );
}

function leerBitacora(campana) {
  if (campana?.bitacora && (campana.bitacora.sesiones?.length || campana.bitacora.combates?.length)) {
    return campana.bitacora;
  }
  if (campana?.id) {
    try {
      const guardada = localStorage.getItem(CLAVE_LOCAL(campana.id));
      if (guardada) {
        const parseada = JSON.parse(guardada);
        if (parseada && (parseada.sesiones || parseada.combates)) return parseada;
      }
    } catch {
      /* almacenamiento no disponible */
    }
  }
  return { sesiones: [], combates: [] };
}

function Resumen({ etiqueta, valor, Icono }) {
  return (
    <Placa className="px-2.5 py-2.5 sm:px-3">
      <span className="jj-etiqueta flex items-center gap-1.5 tracking-normal text-[color:var(--jj-tinta-tenue)] sm:tracking-[0.22em]">
        <Icono className="hidden h-3 w-3 sm:block" /> {etiqueta}
      </span>
      <p className="mt-1 font-gotica text-xl font-bold text-maldito-200">{valor}</p>
    </Placa>
  );
}

function Acciones({ onEditar, onBorrar }) {
  return (
    <div className="flex shrink-0 gap-1">
      <button
        type="button"
        onClick={onEditar}
        aria-label="Editar"
        className="rounded p-1.5 text-[color:var(--jj-tinta-tenue)] transition-colors hover:text-maldito-300"
      >
        <Pencil className="h-3.5 w-3.5" />
      </button>
      <button
        type="button"
        onClick={onBorrar}
        aria-label="Eliminar"
        className="rounded p-1.5 text-[color:var(--jj-tinta-tenue)] transition-colors hover:text-maldicion-400"
      >
        <Trash2 className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}
