import { useMemo, useState } from 'react';
import { Zap, Plus, Trash2, Search, Sparkles, Wand2, Repeat, ChevronDown } from 'lucide-react';
import { Placa, Campo, Chip, ModalJujutsu, EstadoVacio } from '../ui.jsx';
import { TECNICAS_INNATAS } from '../../../datos/jujutsu/tecnicasInnatas.js';
import { AVANCES } from '../../../datos/jujutsu/reglas.js';

const TECNICA_VACIA = {
  nombre: '',
  descripcion: '',
  costeCE: '',
  tipo: 'lapse',
  requisitos: '',
  alcance: '',
  dano: '',
  accion: 'Acción',
  extensiones: '',
  mejoras: '',
  notas: '',
};

const TIPOS_TECNICA = [
  { clave: 'lapse', etiqueta: 'Aplicación directa', corto: 'Directa', original: 'Lapse' },
  { clave: 'extension', etiqueta: 'Extensión', corto: 'Extensión', original: 'Extension' },
  { clave: 'maximum', etiqueta: 'Máximo rendimiento', corto: 'Máximo', original: 'Maximum' },
  { clave: 'reversal', etiqueta: 'Técnica inversa', corto: 'Inversa', original: 'Reversal' },
  { clave: 'barrera', etiqueta: 'Barrera o cortina', corto: 'Barrera', original: 'Barrier' },
  { clave: 'shikigami', etiqueta: 'Shikigami', corto: 'Shikigami', original: 'Shikigami' },
  { clave: 'otra', etiqueta: 'Otra', corto: 'Otra', original: null },
];

const ACCIONES = ['Acción', 'Acción adicional', 'Reacción', 'Acción libre', 'Turno completo', 'Pasiva'];

// Sección de Técnicas Malditas: la técnica innata elegida del compendio (o una
// propia) y la lista de técnicas, extensiones y mejoras del personaje.
export function PanelTecnicas({ hechicero, derivado, actualizarCampo, agregarA, actualizarEn, eliminarDe, soloLectura }) {
  const [selectorAbierto, setSelectorAbierto] = useState(false);
  const [editando, setEditando] = useState(null);
  const innata = hechicero.tecnica_innata;

  const guardar = () => {
    if (!editando.nombre.trim()) return;
    if (editando.id) actualizarEn('tecnicas', editando.id, editando);
    else agregarA('tecnicas', editando);
    setEditando(null);
  };

  return (
    <div className="space-y-5">
      {/* --- Técnica innata -------------------------------------------------- */}
      <Placa energia className="relative overflow-hidden px-4 py-4 sm:px-5">
        <span aria-hidden="true" className="jj-kanji absolute -right-3 -top-6 text-[6rem] font-bold text-white/[0.035]">
          術式
        </span>
        <div className="relative flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div className="min-w-0">
            <span className="jj-etiqueta">Técnica Innata</span>
            <h3 className="jj-titulo mt-1 text-xl">{innata?.etiqueta || innata?.nombre || 'Sin técnica innata'}</h3>
            {innata?.etiqueta && innata.etiqueta !== innata.nombre && (
              <p className="text-xs italic text-[color:var(--jj-tinta-tenue)]">{innata.nombre}</p>
            )}
            {innata?.descripcion && (
              <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-[color:var(--jj-tinta-media)]">
                {innata.descripcion}
              </p>
            )}
            {innata?.dominio && (
              <div className="mt-2 flex flex-wrap items-center gap-2">
                <Chip tono="maldito">
                  <Sparkles className="h-2.5 w-2.5" /> Dominio: {innata.dominio.etiqueta || innata.dominio.nombre}
                </Chip>
                <Chip>Nivel {innata.dominio.nivel}</Chip>
              </div>
            )}
          </div>
          {!soloLectura && (
            <button type="button" className="jj-btn shrink-0" onClick={() => setSelectorAbierto(true)}>
              <Wand2 className="h-4 w-4" /> {innata ? 'Cambiar' : 'Elegir técnica'}
            </button>
          )}
        </div>

        {innata?.rasgos?.length > 0 && (
          <div className="relative mt-4 space-y-2">
            {innata.rasgos.map((rasgo, i) => (
              <RasgoTecnica key={`${rasgo.nombre}-${i}`} rasgo={rasgo} />
            ))}
            {innata.dominio && (
              <RasgoTecnica
                rasgo={{
                  ...innata.dominio,
                  nombre: `Expansión de Dominio: ${innata.dominio.etiqueta || innata.dominio.nombre}`,
                }}
                destacado
              />
            )}
          </div>
        )}
      </Placa>

      {/* --- Técnica Maldita Inversa ----------------------------------------- */}
      <PanelInversa
        hechicero={hechicero}
        derivado={derivado}
        actualizarCampo={actualizarCampo}
        soloLectura={soloLectura}
      />

      {/* --- Técnicas propias ------------------------------------------------- */}
      <div>
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <span className="jj-etiqueta">Técnicas, extensiones y mejoras</span>
          {!soloLectura && (
            <button type="button" className="jj-btn-primario" onClick={() => setEditando({ ...TECNICA_VACIA })}>
              <Plus className="h-4 w-4" /> Nueva técnica
            </button>
          )}
        </div>

        {(hechicero.tecnicas || []).length === 0 ? (
          <EstadoVacio
            kanji="術"
            titulo="Ninguna técnica registrada"
            descripcion="Añade aquí las aplicaciones de tu técnica innata, sus extensiones, mejoras y cualquier técnica maldita adicional."
          />
        ) : (
          <div className="grid gap-3 lg:grid-cols-2">
            {hechicero.tecnicas.map((tecnica) => (
              <TarjetaTecnica
                key={tecnica.id}
                tecnica={tecnica}
                soloLectura={soloLectura}
                onEditar={() => setEditando(tecnica)}
                onEliminar={() => eliminarDe('tecnicas', tecnica.id)}
              />
            ))}
          </div>
        )}
      </div>

      <SelectorTecnicaInnata
        abierto={selectorAbierto}
        alCerrar={() => setSelectorAbierto(false)}
        onElegir={(tecnica) => {
          actualizarCampo('tecnica_innata', tecnica);
          setSelectorAbierto(false);
        }}
        seleccionada={innata?.clave}
      />

      <ModalJujutsu
        abierto={Boolean(editando)}
        alCerrar={() => setEditando(null)}
        titulo={editando?.id ? 'Editar técnica' : 'Nueva técnica maldita'}
        kanji="術式"
        pie={
          <div className="flex justify-end gap-2">
            <button type="button" className="jj-btn" onClick={() => setEditando(null)}>
              Cancelar
            </button>
            <button type="button" className="jj-btn-primario" onClick={guardar} disabled={!editando?.nombre.trim()}>
              Guardar
            </button>
          </div>
        }
      >
        {editando && (
          <div className="space-y-4">
            <Campo etiqueta="Nombre">
              <input
                value={editando.nombre}
                onChange={(e) => setEditando({ ...editando, nombre: e.target.value })}
                className="jj-input"
              />
            </Campo>
            <Campo etiqueta="Descripción">
              <textarea
                rows={3}
                value={editando.descripcion}
                onChange={(e) => setEditando({ ...editando, descripcion: e.target.value })}
                className="jj-input resize-y"
              />
            </Campo>
            <div className="grid gap-4 sm:grid-cols-3">
              <Campo etiqueta="Coste de EM">
                <input
                  type="number"
                  min="0"
                  value={editando.costeCE}
                  onChange={(e) => setEditando({ ...editando, costeCE: e.target.value })}
                  className="jj-input"
                />
              </Campo>
              <Campo etiqueta="Acción">
                <select
                  value={editando.accion}
                  onChange={(e) => setEditando({ ...editando, accion: e.target.value })}
                  className="jj-input"
                >
                  {ACCIONES.map((accion) => (
                    <option key={accion} value={accion}>
                      {accion}
                    </option>
                  ))}
                </select>
              </Campo>
              <Campo etiqueta="Alcance">
                <input
                  value={editando.alcance}
                  onChange={(e) => setEditando({ ...editando, alcance: e.target.value })}
                  placeholder="30 pies, contacto…"
                  className="jj-input"
                />
              </Campo>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <Campo etiqueta="Tipo">
                <select
                  value={editando.tipo}
                  onChange={(e) => setEditando({ ...editando, tipo: e.target.value })}
                  className="jj-input"
                >
                  {TIPOS_TECNICA.map((tipo) => (
                    <option key={tipo.clave} value={tipo.clave}>
                      {tipo.etiqueta}
                      {tipo.original ? ` · ${tipo.original}` : ''}
                    </option>
                  ))}
                </select>
              </Campo>
              <Campo etiqueta="Daño / efecto">
                <input
                  value={editando.dano}
                  onChange={(e) => setEditando({ ...editando, dano: e.target.value })}
                  placeholder="4d10 necrótico, salvación de DES…"
                  className="jj-input"
                />
              </Campo>
            </div>
            <Campo etiqueta="Requisitos">
              <input
                value={editando.requisitos}
                onChange={(e) => setEditando({ ...editando, requisitos: e.target.value })}
                className="jj-input"
              />
            </Campo>
            <div className="grid gap-4 sm:grid-cols-2">
              <Campo etiqueta="Extensiones">
                <textarea
                  rows={3}
                  value={editando.extensiones}
                  onChange={(e) => setEditando({ ...editando, extensiones: e.target.value })}
                  className="jj-input resize-y"
                />
              </Campo>
              <Campo etiqueta="Mejoras">
                <textarea
                  rows={3}
                  value={editando.mejoras}
                  onChange={(e) => setEditando({ ...editando, mejoras: e.target.value })}
                  className="jj-input resize-y"
                />
              </Campo>
            </div>
            <Campo etiqueta="Información adicional">
              <textarea
                rows={2}
                value={editando.notas}
                onChange={(e) => setEditando({ ...editando, notas: e.target.value })}
                className="jj-input resize-y"
              />
            </Campo>
          </div>
        )}
      </ModalJujutsu>
    </div>
  );
}

function RasgoTecnica({ rasgo, destacado = false }) {
  const [abierto, setAbierto] = useState(false);
  return (
    <div
      className={`rounded border transition-colors ${
        destacado ? 'border-maldito-500/35 bg-maldito-500/[0.07]' : 'border-white/[0.06] hover:border-white/[0.12]'
      }`}
    >
      <button
        type="button"
        onClick={() => setAbierto(!abierto)}
        aria-expanded={abierto}
        className="flex w-full items-center gap-2 px-3 py-2 text-left"
      >
        <ChevronDown className={`h-3.5 w-3.5 shrink-0 transition-transform ${abierto ? 'rotate-180' : ''}`} />
        <span className={`min-w-0 flex-1 texto-entero font-gotica text-sm font-bold ${destacado ? 'text-maldito-200' : ''}`}>
          {rasgo.etiqueta || rasgo.nombre}
        </span>
        {rasgo.nivel && <Chip>Nv {rasgo.nivel}</Chip>}
        {rasgo.costeCE != null && <Chip tono="maldito">{rasgo.costeCE} EM</Chip>}
      </button>
      {abierto && (
        <div className="border-t border-white/5 px-3 py-2.5">
          {(rasgo.accion || rasgo.alcance) && (
            <div className="mb-2 flex flex-wrap gap-1.5">
              {rasgo.accion && <Chip>{rasgo.accion}</Chip>}
              {rasgo.alcance && <Chip>{rasgo.alcance}</Chip>}
            </div>
          )}
          <p className="whitespace-pre-line text-xs leading-relaxed text-[color:var(--jj-tinta-media)]">{rasgo.texto}</p>
        </div>
      )}
    </div>
  );
}

function TarjetaTecnica({ tecnica, soloLectura, onEditar, onEliminar }) {
  const tipo = TIPOS_TECNICA.find((t) => t.clave === tecnica.tipo);
  return (
    <Placa className="group relative overflow-hidden px-4 py-3.5 transition-all hover:border-maldito-500/30">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <h4 className="texto-entero font-mincho text-base font-bold">{tecnica.nombre}</h4>
          <div className="mt-1.5 flex flex-wrap gap-1.5">
            {tecnica.costeCE !== '' && tecnica.costeCE != null && <Chip tono="maldito">{tecnica.costeCE} EM</Chip>}
            {tecnica.accion && <Chip>{tecnica.accion}</Chip>}
            {tecnica.alcance && <Chip>{tecnica.alcance}</Chip>}
            {tipo && <Chip tono={tecnica.tipo === 'reversal' ? 'inversa' : 'neutro'}>{tipo.corto}</Chip>}
          </div>
        </div>
        {!soloLectura && (
          <div className="flex shrink-0 gap-1 opacity-0 transition-opacity focus-within:opacity-100 group-hover:opacity-100">
            <button
              type="button"
              onClick={onEditar}
              aria-label={`Editar ${tecnica.nombre}`}
              className="rounded p-1.5 text-[color:var(--jj-tinta-tenue)] hover:bg-white/5 hover:text-white"
            >
              <Zap className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={onEliminar}
              aria-label={`Eliminar ${tecnica.nombre}`}
              className="rounded p-1.5 text-[color:var(--jj-tinta-tenue)] hover:bg-white/5 hover:text-maldicion-400"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </div>
        )}
      </div>

      {tecnica.descripcion && (
        <p className="mt-2 text-xs leading-relaxed text-[color:var(--jj-tinta-media)]">{tecnica.descripcion}</p>
      )}
      {tecnica.dano && (
        <p className="mt-2 text-xs text-[color:var(--jj-tinta-media)]">
          <span className="jj-etiqueta text-maldicion-400">Daño · </span>
          {tecnica.dano}
        </p>
      )}
      {tecnica.requisitos && (
        <p className="mt-1 text-xs text-[color:var(--jj-tinta-media)]">
          <span className="jj-etiqueta">Requisitos · </span>
          {tecnica.requisitos}
        </p>
      )}
      {tecnica.extensiones && (
        <p className="mt-1 text-xs text-[color:var(--jj-tinta-media)]">
          <span className="jj-etiqueta">Extensiones · </span>
          {tecnica.extensiones}
        </p>
      )}
      {tecnica.mejoras && (
        <p className="mt-1 text-xs text-[color:var(--jj-tinta-media)]">
          <span className="jj-etiqueta">Mejoras · </span>
          {tecnica.mejoras}
        </p>
      )}
    </Placa>
  );
}

function PanelInversa({ hechicero, derivado, actualizarCampo, soloLectura }) {
  const tmi = derivado.tecnicaInversa;
  const puedeUsarla = derivado.energiaMaldita.disponible;

  if (!puedeUsarla && !tmi.desbloqueada) return null;

  return (
    <Placa className="px-4 py-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="jj-etiqueta flex items-center gap-1.5">
            <Repeat className="h-3 w-3 text-inversa-400" /> Técnica Maldita Inversa
          </span>
          <p className="mt-1 text-xs text-[color:var(--jj-tinta-tenue)]">{AVANCES.tecnicaInversa.formulaReserva}</p>
        </div>
        {!soloLectura && (
          <label className="flex items-center gap-2 text-xs text-[color:var(--jj-tinta-media)]">
            <input
              type="checkbox"
              checked={tmi.desbloqueada}
              onChange={(e) => actualizarCampo('tecnica_inversa.desbloqueada', e.target.checked)}
              className="h-4 w-4 accent-[#41d3a5]"
            />
            Desbloqueada
          </label>
        )}
      </div>

      {tmi.desbloqueada && (
        <>
          <div className="mt-3 flex items-baseline justify-between gap-2">
            <span className="jj-etiqueta">Reserva de curación</span>
            <span className="font-mincho text-lg font-bold text-inversa-300">
              {tmi.reserva}
              <span className="ml-1 text-xs font-normal text-[color:var(--jj-tinta-tenue)]">/ {tmi.reservaMaxima} PG</span>
            </span>
          </div>
          <div className="jj-barra mt-1.5" role="img" aria-label={`${tmi.reserva} de ${tmi.reservaMaxima} puntos de curación`}>
            <div
              className="jj-barra-relleno"
              style={{
                width: `${tmi.reservaMaxima ? (tmi.reserva / tmi.reservaMaxima) * 100 : 0}%`,
                background: 'linear-gradient(90deg, #128063, #41d3a5 70%, #7ee7c7)',
                boxShadow: '0 0 14px -3px rgba(65,211,165,0.8)',
              }}
            />
          </div>

          {!soloLectura && (
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <label className="jj-etiqueta">Reserva actual</label>
              <input
                type="number"
                min="0"
                max={tmi.reservaMaxima}
                value={tmi.reserva}
                onChange={(e) => actualizarCampo('tecnica_inversa.reserva', Number(e.target.value) || 0)}
                className="jj-input w-28 py-1 text-sm"
              />
              <button
                type="button"
                className="jj-btn px-2 py-1 text-xs"
                onClick={() => actualizarCampo('tecnica_inversa.reserva', null)}
              >
                Rellenar (descanso largo)
              </button>
            </div>
          )}

          <p className="mt-3 text-xs leading-relaxed text-[color:var(--jj-tinta-media)]">
            {AVANCES.tecnicaInversa.texto}
          </p>

          <Campo etiqueta="Reversión de tu técnica" className="mt-4">
            <textarea
              rows={3}
              value={hechicero.tecnica_inversa.reversion || ''}
              onChange={(e) => actualizarCampo('tecnica_inversa.reversion', e.target.value)}
              disabled={soloLectura}
              placeholder="Antigravity System → Gravity System…"
              className="jj-input resize-y"
            />
          </Campo>
        </>
      )}
    </Placa>
  );
}

function SelectorTecnicaInnata({ abierto, alCerrar, onElegir, seleccionada }) {
  const [busqueda, setBusqueda] = useState('');

  const resultados = useMemo(() => {
    const termino = busqueda.trim().toLowerCase();
    if (!termino) return TECNICAS_INNATAS;
    return TECNICAS_INNATAS.filter(
      (t) =>
        (t.etiqueta || '').toLowerCase().includes(termino) ||
        t.nombre.toLowerCase().includes(termino) ||
        t.descripcion.toLowerCase().includes(termino) ||
        (t.dominio?.etiqueta || '').toLowerCase().includes(termino) ||
        (t.dominio?.nombre || '').toLowerCase().includes(termino)
    );
  }, [busqueda]);

  return (
    <ModalJujutsu abierto={abierto} alCerrar={alCerrar} titulo="Elegir Técnica Innata" kanji="術式" ancho="max-w-3xl">
      <div className="relative mb-4">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[color:var(--jj-tinta-tenue)]" />
        <input
          value={busqueda}
          onChange={(e) => setBusqueda(e.target.value)}
          placeholder="Buscar entre las técnicas del compendio…"
          aria-label="Buscar técnica innata"
          className="jj-input pl-9"
        />
      </div>

      <div className="grid gap-2 sm:grid-cols-2">
        {resultados.map((tecnica) => (
          <button
            key={tecnica.clave}
            type="button"
            onClick={() => onElegir(tecnica)}
            className={`rounded border px-3 py-2.5 text-left transition-all hover:border-maldito-500/50 hover:bg-maldito-500/[0.07] ${
              seleccionada === tecnica.clave ? 'border-maldito-500/60 bg-maldito-500/10' : 'border-white/[0.07]'
            }`}
          >
            <span className="block texto-entero font-gotica text-sm font-bold">
              {tecnica.etiqueta || tecnica.nombre}
            </span>
            {tecnica.etiqueta && tecnica.etiqueta !== tecnica.nombre && (
              <span className="block texto-entero text-[10px] italic text-[color:var(--jj-tinta-tenue)]">
                {tecnica.nombre}
              </span>
            )}
            {tecnica.dominio && (
              <span className="mt-1 block texto-entero text-[10px] uppercase tracking-widest text-maldito-400">
                {tecnica.dominio.etiqueta || tecnica.dominio.nombre}
              </span>
            )}
            {tecnica.descripcion && (
              <span className="mt-1 block line-clamp-2 text-xs text-[color:var(--jj-tinta-tenue)]">
                {tecnica.descripcion}
              </span>
            )}
          </button>
        ))}
      </div>

      {resultados.length === 0 && (
        <p className="py-8 text-center text-sm text-[color:var(--jj-tinta-tenue)]">
          Ninguna técnica coincide con la búsqueda.
        </p>
      )}
    </ModalJujutsu>
  );
}
