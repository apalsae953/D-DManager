import { useMemo, useState } from 'react';
import { Plus, Search, Skull, Trash2, Pencil } from 'lucide-react';
import { CabeceraSeccion, Placa, Chip, InsigniaGrado, ModalJujutsu, Campo, EstadoVacio } from '../ui.jsx';
import { crearMaldicionPorDefecto } from '../../hooks/useMaldiciones.js';
import { GRADOS } from '../../../datos/jujutsu/grados.js';
import { NOTAS_MALDICIONES } from '../../../datos/jujutsu/reglas.js';
import { CLASIFICACIONES_MALDICION, CLASIFICACION_POR_CLAVE } from '../../../datos/jujutsu/maldiciones.js';
import { DetalleMaldicion } from './DetalleMaldicion.jsx';
import { CifrasMaldicion } from './FichaMaldicion.jsx';
import { useAvisos } from '../../../contexto/ContextoAvisos.jsx';
import { useRetrato } from '../../../contexto/ContextoAjustes.jsx';

// Compendio de Maldiciones: entradas del documento más las que cree el DM.
// La tarjeta se diferencia deliberadamente de la de un hechicero: marco rojizo,
// clasificación en lugar de clase y ficha de amenaza en lugar de progresión.
export function CompendioMaldiciones({ registro, conSesion }) {
  const { todas, crear, actualizar, eliminar } = registro;
  const [busqueda, setBusqueda] = useState('');
  const [filtroGrado, setFiltroGrado] = useState('todos');
  const [filtroClase, setFiltroClase] = useState('todas');
  const [editando, setEditando] = useState(null);
  const [guardando, setGuardando] = useState(false);
  const [detalle, setDetalle] = useState(null);

  const visibles = useMemo(() => {
    const termino = busqueda.trim().toLowerCase();
    return todas.filter((m) => {
      if (filtroGrado !== 'todos' && (m.grado || 'sin-graduar') !== filtroGrado) return false;
      if (filtroClase !== 'todas' && m.clasificacion !== filtroClase) return false;
      if (!termino) return true;
      return (
        (m.etiqueta || '').toLowerCase().includes(termino) ||
        m.nombre.toLowerCase().includes(termino) ||
        (m.lore || '').toLowerCase().includes(termino)
      );
    });
  }, [todas, busqueda, filtroGrado, filtroClase]);

  // Si no se ha podido guardar, el formulario se queda abierto con todo puesto.
  const guardar = async () => {
    if (!editando.nombre.trim() || guardando) return;
    setGuardando(true);
    const hecho = editando.id ? await actualizar(editando.id, editando) : await crear(editando);
    setGuardando(false);
    if (hecho) setEditando(null);
  };

  return (
    <div className="animate-jj-aparecer mx-auto max-w-6xl px-3 py-4 sm:px-6 sm:py-6">
      <CabeceraSeccion
        titulo="Maldiciones"
        kanji="呪霊"
        descripcion="Registro de espíritus malditos y cadáveres malditos catalogados por la institución."
        acciones={
          <button type="button" className="jj-btn-primario" onClick={() => setEditando(crearMaldicionPorDefecto())}>
            <Plus className="h-4 w-4" /> Catalogar maldición
          </button>
        }
      />

      {/* --- Filtros ----------------------------------------------------------- */}
      <div className="mb-5 space-y-2">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[color:var(--jj-tinta-tenue)]" />
          <input
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            placeholder="Buscar maldición…"
            aria-label="Buscar maldición"
            className="jj-input pl-9"
          />
        </div>
        <div className="flex flex-wrap gap-1.5">
          <BotonFiltro activo={filtroGrado === 'todos'} onClick={() => setFiltroGrado('todos')}>
            Todos los grados
          </BotonFiltro>
          <BotonFiltro activo={filtroGrado === 'sin-graduar'} onClick={() => setFiltroGrado('sin-graduar')}>
            Sin graduar
          </BotonFiltro>
          {GRADOS.map((g) => (
            <BotonFiltro
              key={g.clave}
              activo={filtroGrado === g.clave}
              color={g.color}
              onClick={() => setFiltroGrado(g.clave)}
            >
              {g.nombre}
            </BotonFiltro>
          ))}
        </div>
        <div className="flex flex-wrap gap-1.5">
          <BotonFiltro activo={filtroClase === 'todas'} onClick={() => setFiltroClase('todas')}>
            Todas las clasificaciones
          </BotonFiltro>
          {CLASIFICACIONES_MALDICION.map((c) => (
            <BotonFiltro
              key={c.clave}
              activo={filtroClase === c.clave}
              color={c.color}
              onClick={() => setFiltroClase(c.clave)}
            >
              <span className="jj-kanji mr-1">{c.kanji}</span>
              {c.etiqueta.replace('Espíritu Maldito ', '')}
            </BotonFiltro>
          ))}
        </div>
      </div>

      {visibles.length === 0 ? (
        <EstadoVacio kanji="霊" titulo="Sin coincidencias" descripcion="Ninguna maldición coincide con los filtros." />
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {visibles.map((maldicion) => (
            <TarjetaMaldicion
              key={maldicion.id || maldicion.clave}
              maldicion={maldicion}
              onAbrir={() => setDetalle(maldicion)}
              onEditar={maldicion.propia ? () => setEditando(maldicion) : null}
              onEliminar={maldicion.propia ? () => eliminar(maldicion.id) : null}
            />
          ))}
        </div>
      )}

      {/* --- Reglas generales sobre maldiciones --------------------------------- */}
      <Placa className="mt-6 px-4 py-4">
        <h2 className="jj-etiqueta mb-3">Reglas generales de las maldiciones</h2>
        <div className="grid gap-3 sm:grid-cols-2">
          {NOTAS_MALDICIONES.map((nota) => (
            <div key={nota.nombre} className="rounded border border-white/[0.06] px-3 py-2.5">
              <p className="font-gotica text-sm font-bold text-maldicion-200">{nota.etiqueta}</p>
              <p className="mt-1 text-xs leading-relaxed text-[color:var(--jj-tinta-media)]">{nota.texto}</p>
            </div>
          ))}
        </div>
      </Placa>

      <DetalleMaldicion maldicion={detalle} alCerrar={() => setDetalle(null)} />

      <EditorMaldicion
        editando={editando}
        setEditando={setEditando}
        onGuardar={guardar}
        guardando={guardando}
        conSesion={conSesion}
      />
    </div>
  );
}

function BotonFiltro({ activo, color, onClick, children }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={activo}
      className="jj-chip shrink-0 whitespace-nowrap transition-colors"
      style={
        activo
          ? {
              color: color || 'var(--jj-tinta)',
              borderColor: `${color || '#e5323d'}66`,
              backgroundColor: `${color || '#e5323d'}1f`,
            }
          : undefined
      }
    >
      {children}
    </button>
  );
}

function TarjetaMaldicion({ maldicion, onAbrir, onEditar, onEliminar }) {
  const verRetrato = useRetrato();
  const { confirmar } = useAvisos();
  const clasificacion = CLASIFICACION_POR_CLAVE[maldicion.clasificacion];
  const color = clasificacion?.color || '#e5323d';

  return (
    <Placa
      className="group relative overflow-hidden transition-all hover:shadow-maldicion"
      style={{ borderColor: `${color}26` }}
    >
      {/* Franja de clasificación: distingue de un vistazo a una maldición de un hechicero */}
      <span aria-hidden="true" className="absolute inset-x-0 top-0 h-0.5" style={{ background: color, opacity: 0.7 }} />
      <span aria-hidden="true" className="jj-kanji absolute -right-2 -top-4 text-6xl font-bold" style={{ color: `${color}12` }}>
        {clasificacion?.kanji || '呪'}
      </span>

      <button type="button" onClick={onAbrir} className="relative block w-full px-4 py-3.5 text-left">
        <div className="flex items-start gap-3">
          {verRetrato(maldicion.avatar) ? (
            <img src={maldicion.avatar} alt="" className="h-12 w-12 shrink-0 rounded object-cover" />
          ) : (
            <span
              className="flex h-12 w-12 shrink-0 items-center justify-center rounded border"
              style={{ borderColor: `${color}40`, backgroundColor: `${color}0f` }}
            >
              <Skull className="h-5 w-5" style={{ color }} />
            </span>
          )}
          <div className="min-w-0 flex-1">
            <h3 className="texto-entero font-mincho text-base font-bold">{maldicion.etiqueta || maldicion.nombre}</h3>
            {maldicion.etiqueta && maldicion.etiqueta !== maldicion.nombre && (
              <p className="texto-entero text-[11px] italic text-[color:var(--jj-tinta-tenue)]">{maldicion.nombre}</p>
            )}
            <p className="mt-0.5 texto-entero text-[11px] uppercase tracking-widest" style={{ color }}>
              {clasificacion?.etiqueta || maldicion.clasificacionEtiqueta || 'Sin clasificar'}
            </p>
          </div>
        </div>

        <div className="mt-2.5 flex flex-wrap gap-1.5">
          {maldicion.grado ? <InsigniaGrado grado={maldicion.grado} tamano="sm" /> : <Chip>Sin graduar</Chip>}
          {maldicion.cr && <Chip>ND {maldicion.cr}</Chip>}
          {maldicion.riesgo && <Chip tono="maldicion">Riesgo: {maldicion.riesgo}</Chip>}
          {maldicion.propia && <Chip tono="sello">Propia</Chip>}
        </div>

        <CifrasMaldicion maldicion={maldicion} />

        {maldicion.lore && (
          <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-[color:var(--jj-tinta-tenue)]">{maldicion.lore}</p>
        )}
      </button>

      {(onEditar || onEliminar) && (
        <div className="absolute right-2 top-2 flex gap-1 opacity-0 transition-opacity focus-within:opacity-100 group-hover:opacity-100">
          {onEditar && (
            <button
              type="button"
              onClick={onEditar}
              aria-label={`Editar ${maldicion.etiqueta || maldicion.nombre}`}
              className="rounded bg-black/60 p-1.5 text-[color:var(--jj-tinta-tenue)] hover:text-white"
            >
              <Pencil className="h-3.5 w-3.5" />
            </button>
          )}
          {onEliminar && (
            <button
              type="button"
              onClick={async () => {
                if (await confirmar({ titulo: `¿Eliminar ${maldicion.etiqueta || maldicion.nombre}?`, mensaje: 'Se borra del archivo.', textoConfirmar: 'Eliminar' })) onEliminar();
              }}
              aria-label={`Eliminar ${maldicion.etiqueta || maldicion.nombre}`}
              className="rounded bg-black/60 p-1.5 text-[color:var(--jj-tinta-tenue)] hover:text-maldicion-400"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      )}
    </Placa>
  );
}

function EditorMaldicion({ editando, setEditando, onGuardar, guardando, conSesion }) {
  return (
    <ModalJujutsu
      abierto={Boolean(editando)}
      alCerrar={() => setEditando(null)}
      titulo={editando?.id ? 'Editar maldición' : 'Catalogar maldición'}
      kanji="呪霊"
      pie={
        <div className="flex flex-wrap items-center justify-end gap-2">
          <p className="mr-auto text-xs text-[color:var(--jj-tinta-media)]">
            {conSesion ? 'Se guarda en tu cuenta.' : 'Se guarda en este navegador. Si entras con tu cuenta, pasará a ella.'}
          </p>
          <button type="button" className="jj-btn" onClick={() => setEditando(null)}>
            Cancelar
          </button>
          <button type="button" className="jj-btn-primario" onClick={onGuardar} disabled={!editando?.nombre.trim() || guardando}>
            Guardar
          </button>
        </div>
      }
    >
      {editando && (
        <div className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <Campo etiqueta="Nombre">
              <input
                value={editando.nombre}
                onChange={(e) => setEditando({ ...editando, nombre: e.target.value })}
                className="jj-input"
              />
            </Campo>
            <Campo etiqueta="Imagen (dirección)" ayuda="Cuadrada, desde 512 × 512 px, con la criatura centrada.">
              <input
                value={editando.avatar || ''}
                onChange={(e) => setEditando({ ...editando, avatar: e.target.value || null })}
                placeholder="https://…"
                className="jj-input"
              />
            </Campo>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Campo etiqueta="Clasificación">
              <select
                value={editando.clasificacion}
                onChange={(e) => setEditando({ ...editando, clasificacion: e.target.value })}
                className="jj-input"
              >
                {CLASIFICACIONES_MALDICION.map((c) => (
                  <option key={c.clave} value={c.clave}>
                    {c.etiqueta}
                  </option>
                ))}
              </select>
            </Campo>
            <Campo etiqueta="Grado">
              <select
                value={editando.grado || ''}
                onChange={(e) => setEditando({ ...editando, grado: e.target.value || null })}
                className="jj-input"
              >
                <option value="">Sin graduar</option>
                {GRADOS.map((g) => (
                  <option key={g.clave} value={g.clave}>
                    {g.nombre} — {g.referencia}
                  </option>
                ))}
              </select>
            </Campo>
            <Campo etiqueta="Nivel de desafío (ND)">
              <input
                value={editando.cr}
                onChange={(e) => setEditando({ ...editando, cr: e.target.value })}
                placeholder="1/2, 5, 17+…"
                className="jj-input"
              />
            </Campo>
          </div>

          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            <Campo etiqueta="Puntos de vida">
              <input
                value={editando.puntosGolpe}
                onChange={(e) => setEditando({ ...editando, puntosGolpe: e.target.value })}
                className="jj-input"
              />
            </Campo>
            <Campo etiqueta="Clase de armadura">
              <input
                value={editando.claseArmadura}
                onChange={(e) => setEditando({ ...editando, claseArmadura: e.target.value })}
                className="jj-input"
              />
            </Campo>
            <Campo etiqueta="Energía maldita">
              <input
                value={editando.energiaMaldita}
                onChange={(e) => setEditando({ ...editando, energiaMaldita: e.target.value })}
                className="jj-input"
              />
            </Campo>
            <Campo etiqueta="Riesgo">
              <input
                value={editando.riesgo}
                onChange={(e) => setEditando({ ...editando, riesgo: e.target.value })}
                className="jj-input"
              />
            </Campo>
          </div>

          {[
            ['tecnica', 'Técnica'],
            ['habilidades', 'Habilidades'],
            ['debilidades', 'Debilidades'],
            ['resistencias', 'Resistencias'],
            ['acciones', 'Acciones'],
            ['dominio', 'Dominio'],
          ].map(([clave, etiqueta]) => (
            <Campo key={clave} etiqueta={etiqueta}>
              <textarea
                rows={2}
                value={editando[clave] || ''}
                onChange={(e) => setEditando({ ...editando, [clave]: e.target.value })}
                className="jj-input resize-y"
              />
            </Campo>
          ))}

          <Campo etiqueta="Información narrativa">
            <textarea
              rows={4}
              value={editando.lore || ''}
              onChange={(e) => setEditando({ ...editando, lore: e.target.value })}
              className="jj-input resize-y"
            />
          </Campo>
        </div>
      )}
    </ModalJujutsu>
  );
}
