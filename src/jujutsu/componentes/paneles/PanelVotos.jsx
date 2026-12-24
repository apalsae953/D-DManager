import { useState } from 'react';
import { Link2, Plus, Trash2, TriangleAlert, BookOpen, Check, Ban } from 'lucide-react';
import { Placa, Campo, Chip, ModalJujutsu, EstadoVacio } from '../ui.jsx';
import { VOTOS_VINCULANTES } from '../../../datos/jujutsu/reglas.js';

const ESTADOS = [
  { clave: 'activo', etiqueta: 'Activo', tono: 'maldito', Icono: Check },
  { clave: 'inactivo', etiqueta: 'Inactivo', tono: 'neutro', Icono: Ban },
  { clave: 'roto', etiqueta: 'Roto', tono: 'maldicion', Icono: TriangleAlert },
];

const VOTO_VACIO = {
  nombre: '',
  descripcion: '',
  condicion: '',
  beneficio: '',
  penalizacion: '',
  estado: 'activo',
  tipo: 'personal',
  notas: '',
};

// Sección de Votos Vinculantes. Cada voto se presenta como un contrato sellado:
// cadena lateral, sello de estado y las cuatro cláusulas del documento
// (condición, beneficio, penalización y notas).
export function PanelVotos({ hechicero, derivado, agregarA, actualizarEn, eliminarDe, soloLectura }) {
  const votos = hechicero.votos_vinculantes || [];
  const [editando, setEditando] = useState(null);
  const [referenciaAbierta, setReferenciaAbierta] = useState(false);

  const guardar = () => {
    if (!editando.nombre.trim()) return;
    if (editando.id) actualizarEn('votos_vinculantes', editando.id, editando);
    else agregarA('votos_vinculantes', editando);
    setEditando(null);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="jj-etiqueta">Votos Vinculantes · 束縛</p>
          <p className="mt-1 text-xs text-[color:var(--jj-tinta-media)]">
            {derivado.votos.activos} activos · límite recomendado: {derivado.votos.limiteRecomendado} (tu bono de competencia)
          </p>
        </div>
        <div className="flex gap-2">
          <button type="button" className="jj-btn" onClick={() => setReferenciaAbierta(true)}>
            <BookOpen className="h-4 w-4" /> Referencia
          </button>
          {!soloLectura && (
            <button type="button" className="jj-btn-primario" onClick={() => setEditando({ ...VOTO_VACIO })}>
              <Plus className="h-4 w-4" /> Nuevo voto
            </button>
          )}
        </div>
      </div>

      {derivado.votos.excedeRecomendado && (
        <p className="flex items-center gap-2 rounded border border-sello-500/40 bg-sello-500/[0.08] px-3 py-2 text-xs text-sello-300">
          <TriangleAlert className="h-3.5 w-3.5 shrink-0" />
          Superas el límite recomendado de votos activos. El documento permite ignorarlo, pero conviene acordarlo con tu DM.
        </p>
      )}

      {votos.length === 0 ? (
        <EstadoVacio
          kanji="縛"
          titulo="Ningún voto vinculante"
          descripcion="Los pactos otorgan gran poder a cambio de consecuencias aún mayores. Todos los hechiceros siguen una regla: no rompas un voto vinculante."
          accion={
            !soloLectura && (
              <button type="button" className="jj-btn-primario" onClick={() => setEditando({ ...VOTO_VACIO })}>
                <Plus className="h-4 w-4" /> Sellar un voto
              </button>
            )
          }
        />
      ) : (
        <div className="grid gap-3 lg:grid-cols-2">
          {votos.map((voto) => (
            <TarjetaVoto
              key={voto.id}
              voto={voto}
              soloLectura={soloLectura}
              onEditar={() => setEditando(voto)}
              onEliminar={() => eliminarDe('votos_vinculantes', voto.id)}
              onCambiarEstado={(estado) => actualizarEn('votos_vinculantes', voto.id, { estado })}
            />
          ))}
        </div>
      )}

      {/* --- Editor de voto --------------------------------------------------- */}
      <ModalJujutsu
        abierto={Boolean(editando)}
        alCerrar={() => setEditando(null)}
        titulo={editando?.id ? 'Editar voto vinculante' : 'Sellar un nuevo voto'}
        kanji="契約"
        pie={
          <div className="flex justify-end gap-2">
            <button type="button" className="jj-btn" onClick={() => setEditando(null)}>
              Cancelar
            </button>
            <button type="button" className="jj-btn-primario" onClick={guardar} disabled={!editando?.nombre.trim()}>
              Sellar
            </button>
          </div>
        }
      >
        {editando && (
          <div className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <Campo etiqueta="Nombre del voto">
                <input
                  value={editando.nombre}
                  onChange={(e) => setEditando({ ...editando, nombre: e.target.value })}
                  placeholder="Overtime, Revelar tu Mano…"
                  className="jj-input"
                />
              </Campo>
              <Campo etiqueta="Tipo">
                <select
                  value={editando.tipo}
                  onChange={(e) => setEditando({ ...editando, tipo: e.target.value })}
                  className="jj-input"
                >
                  <option value="personal">Voto personal</option>
                  <option value="multiple">Voto múltiple (2+ participantes)</option>
                  <option value="celestial">Restricción Celestial</option>
                </select>
              </Campo>
            </div>

            <Campo etiqueta="Descripción">
              <textarea
                rows={2}
                value={editando.descripcion}
                onChange={(e) => setEditando({ ...editando, descripcion: e.target.value })}
                className="jj-input resize-y"
              />
            </Campo>

            <Campo etiqueta="Condición" ayuda="Lo que entregas o te comprometes a cumplir.">
              <textarea
                rows={2}
                value={editando.condicion}
                onChange={(e) => setEditando({ ...editando, condicion: e.target.value })}
                className="jj-input resize-y"
              />
            </Campo>

            <div className="grid gap-4 sm:grid-cols-2">
              <Campo etiqueta="Beneficio">
                <textarea
                  rows={3}
                  value={editando.beneficio}
                  onChange={(e) => setEditando({ ...editando, beneficio: e.target.value })}
                  className="jj-input resize-y"
                />
              </Campo>
              <Campo etiqueta="Penalización">
                <textarea
                  rows={3}
                  value={editando.penalizacion}
                  onChange={(e) => setEditando({ ...editando, penalizacion: e.target.value })}
                  className="jj-input resize-y"
                />
              </Campo>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <Campo etiqueta="Estado">
                <select
                  value={editando.estado}
                  onChange={(e) => setEditando({ ...editando, estado: e.target.value })}
                  className="jj-input"
                >
                  {ESTADOS.map((estado) => (
                    <option key={estado.clave} value={estado.clave}>
                      {estado.etiqueta}
                    </option>
                  ))}
                </select>
              </Campo>
              <Campo etiqueta="Información adicional">
                <input
                  value={editando.notas}
                  onChange={(e) => setEditando({ ...editando, notas: e.target.value })}
                  className="jj-input"
                />
              </Campo>
            </div>
          </div>
        )}
      </ModalJujutsu>

      <ReferenciaVotos abierto={referenciaAbierta} alCerrar={() => setReferenciaAbierta(false)} />
    </div>
  );
}

function TarjetaVoto({ voto, soloLectura, onEditar, onEliminar, onCambiarEstado }) {
  const estado = ESTADOS.find((e) => e.clave === voto.estado) || ESTADOS[0];
  const roto = voto.estado === 'roto';

  return (
    <Placa
      className={`group relative overflow-hidden pl-5 pr-4 py-4 transition-all hover:border-white/15 ${
        roto ? 'opacity-70' : ''
      }`}
    >
      {/* Cadena/sello lateral que marca el estado del contrato */}
      <span
        aria-hidden="true"
        className="absolute inset-y-0 left-0 w-1"
        style={{
          background: roto
            ? 'repeating-linear-gradient(180deg, #e5323d 0 6px, transparent 6px 12px)'
            : voto.estado === 'inactivo'
              ? 'repeating-linear-gradient(180deg, #6e6a80 0 4px, transparent 4px 10px)'
              : 'linear-gradient(180deg, rgb(var(--maldito-400)), rgb(var(--maldito-700)))',
        }}
      />
      <span aria-hidden="true" className="jj-kanji absolute -right-2 -top-4 text-6xl font-bold text-white/[0.03]">
        縛
      </span>

      <div className="relative flex items-start justify-between gap-2">
        <div className="min-w-0">
          <h4 className={`font-mincho text-base font-bold ${roto ? 'line-through decoration-maldicion-500/60' : ''}`}>
            {voto.nombre}
          </h4>
          <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
            <Chip tono={estado.tono}>
              <estado.Icono className="h-2.5 w-2.5" />
              {estado.etiqueta}
            </Chip>
            <Chip>{voto.tipo === 'multiple' ? 'Múltiple' : voto.tipo === 'celestial' ? 'Celestial' : 'Personal'}</Chip>
          </div>
        </div>
        {!soloLectura && (
          <div className="flex shrink-0 gap-1 opacity-0 transition-opacity focus-within:opacity-100 group-hover:opacity-100">
            <button
              type="button"
              onClick={onEditar}
              className="rounded p-1.5 text-[color:var(--jj-tinta-tenue)] hover:bg-white/5 hover:text-white"
              aria-label={`Editar el voto ${voto.nombre}`}
            >
              <Link2 className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={onEliminar}
              className="rounded p-1.5 text-[color:var(--jj-tinta-tenue)] hover:bg-white/5 hover:text-maldicion-400"
              aria-label={`Eliminar el voto ${voto.nombre}`}
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </div>
        )}
      </div>

      {voto.descripcion && (
        <p className="relative mt-2 text-xs leading-relaxed text-[color:var(--jj-tinta-media)]">{voto.descripcion}</p>
      )}

      <dl className="relative mt-3 space-y-2 text-xs">
        {voto.condicion && (
          <div>
            <dt className="jj-etiqueta">Condición</dt>
            <dd className="mt-0.5 leading-relaxed text-[color:var(--jj-tinta-media)]">{voto.condicion}</dd>
          </div>
        )}
        {voto.beneficio && (
          <div>
            <dt className="jj-etiqueta text-maldito-400">Beneficio</dt>
            <dd className="mt-0.5 leading-relaxed text-[color:var(--jj-tinta-media)]">{voto.beneficio}</dd>
          </div>
        )}
        {voto.penalizacion && (
          <div>
            <dt className="jj-etiqueta text-maldicion-400">Penalización</dt>
            <dd className="mt-0.5 leading-relaxed text-[color:var(--jj-tinta-media)]">{voto.penalizacion}</dd>
          </div>
        )}
      </dl>

      {!soloLectura && (
        <div className="relative mt-3 flex gap-1.5 border-t border-white/5 pt-3">
          {ESTADOS.map((opcion) => (
            <button
              key={opcion.clave}
              type="button"
              onClick={() => onCambiarEstado(opcion.clave)}
              className={`jj-chip transition-colors ${
                voto.estado === opcion.clave ? 'border-maldito-500/50 bg-maldito-500/15 text-maldito-200' : ''
              }`}
            >
              {opcion.etiqueta}
            </button>
          ))}
        </div>
      )}
    </Placa>
  );
}

function ReferenciaVotos({ abierto, alCerrar }) {
  return (
    <ModalJujutsu abierto={abierto} alCerrar={alCerrar} titulo="Votos Vinculantes" kanji="束縛">
      <p className="text-sm leading-relaxed text-[color:var(--jj-tinta-media)]">{VOTOS_VINCULANTES.resumen}</p>
      <p className="mt-2 text-xs text-[color:var(--jj-tinta-tenue)]">{VOTOS_VINCULANTES.limite}</p>

      <h4 className="jj-etiqueta mb-2 mt-6">Ejemplos de voto personal</h4>
      <div className="space-y-2">
        {VOTOS_VINCULANTES.ejemplosSolo.map((ejemplo) => (
          <EjemploVoto key={ejemplo.nombre} ejemplo={ejemplo} />
        ))}
      </div>

      <h4 className="jj-etiqueta mb-2 mt-6">Ejemplos de voto múltiple</h4>
      <div className="space-y-2">
        {VOTOS_VINCULANTES.ejemplosMulti.map((ejemplo) => (
          <EjemploVoto key={ejemplo.nombre} ejemplo={ejemplo} />
        ))}
      </div>

      <h4 className="jj-etiqueta mb-2 mt-6">Consecuencias de romper un voto</h4>
      <p className="text-xs leading-relaxed text-[color:var(--jj-tinta-media)]">
        {VOTOS_VINCULANTES.consecuencias.texto}
      </p>
      <div className="mt-3 overflow-hidden rounded border border-white/[0.07]">
        {VOTOS_VINCULANTES.consecuencias.tabla.map((fila) => (
          <div key={fila.tirada} className="flex gap-3 border-b border-white/5 px-3 py-2 text-xs last:border-0">
            <span className="w-6 shrink-0 font-mono font-bold text-maldicion-400">{fila.tirada}</span>
            <span className="text-[color:var(--jj-tinta-media)]">{fila.desgracia}</span>
          </div>
        ))}
      </div>

      <h4 className="jj-etiqueta mb-2 mt-6">Avisos al crear tus propios votos</h4>
      <ul className="space-y-1.5 text-xs leading-relaxed text-[color:var(--jj-tinta-media)]">
        {VOTOS_VINCULANTES.avisos.map((aviso) => (
          <li key={aviso} className="flex gap-2">
            <span aria-hidden="true" className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-maldicion-500" />
            {aviso}
          </li>
        ))}
      </ul>
    </ModalJujutsu>
  );
}

function EjemploVoto({ ejemplo }) {
  return (
    <div className="rounded border border-white/[0.06] px-3 py-2.5">
      <div className="flex flex-wrap items-baseline gap-2">
        <span className="font-gotica text-sm font-bold">{ejemplo.etiqueta}</span>
        <span className="text-[10px] text-[color:var(--jj-tinta-tenue)]">{ejemplo.nombre}</span>
        {ejemplo.requisito && <Chip tono="sello">{ejemplo.requisito}</Chip>}
      </div>
      <p className="mt-1.5 text-xs leading-relaxed text-[color:var(--jj-tinta-media)]">
        <span className="jj-etiqueta">Condición · </span>
        {ejemplo.condicion}
      </p>
      <p className="mt-1 text-xs leading-relaxed text-[color:var(--jj-tinta-media)]">
        <span className="jj-etiqueta text-maldito-400">Beneficio · </span>
        {ejemplo.beneficio}
      </p>
      {ejemplo.penalizacion && (
        <p className="mt-1 text-xs leading-relaxed text-[color:var(--jj-tinta-media)]">
          <span className="jj-etiqueta text-maldicion-400">Penalización · </span>
          {ejemplo.penalizacion}
        </p>
      )}
    </div>
  );
}
