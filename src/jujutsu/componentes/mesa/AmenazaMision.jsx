import { useMemo, useState } from 'react';
import { Skull, Trash2, Plus, Users } from 'lucide-react';
import { calcularDificultadEncuentro } from '../../../motor/index.js';
import { pxDeMaldicion } from '../../motor/maldiciones.js';
import { ProponerEncuentro } from '../../../components/mundo/ProponerEncuentro.jsx';
import { Placa, Campo, EstadoVacio } from '../ui.jsx';

// Mismos umbrales de 5e que usa D&D; solo cambian los nombres en pantalla.
const NIVEL_AMENAZA = {
  trivial: { texto: 'Trivial', clase: 'border-white/[0.08] text-[color:var(--jj-tinta-media)]' },
  facil: { texto: 'Baja', clase: 'border-inversa-500/40 bg-inversa-500/10 text-inversa-300' },
  medio: { texto: 'Media', clase: 'border-sello-500/40 bg-sello-500/10 text-sello-300' },
  dificil: { texto: 'Alta', clase: 'border-maldito-500/45 bg-maldito-500/10 text-maldito-200' },
  mortal: { texto: 'Mortal', clase: 'border-maldicion-500/45 bg-maldicion-500/10 text-maldicion-300' },
};

const NOMBRES_DIFICULTAD = Object.fromEntries(Object.entries(NIVEL_AMENAZA).map(([clave, { texto }]) => [clave, texto]));

// Evaluación de la dificultad de una misión. Reutiliza la calculadora de
// encuentros del motor: los grados del sistema se traducen a nivel de desafío
// tal y como indica la tabla de grados del manual.
export function AmenazaMision({ maldiciones = [], hechiceros = [], onAIniciativa }) {
  const [cantidad, setCantidad] = useState(hechiceros.length || 4);
  const [nivel, setNivel] = useState(hechiceros[0]?.nivel || 5);
  const [seleccionadas, setSeleccionadas] = useState([]);
  const [claveElegida, setClaveElegida] = useState('');
  const criaturas = useMemo(() => maldiciones.map((m) => ({ id: m.clave || m.id, nombre: m.etiqueta || m.nombre, px: pxDeMaldicion(m) })), [maldiciones]);

  const resultado = useMemo(() => {
    const niveles = Array.from({ length: Math.max(0, cantidad) }, () => nivel);
    return calcularDificultadEncuentro({ nivelesJugadores: niveles, monstruos: seleccionadas });
  }, [cantidad, nivel, seleccionadas]);

  const agregar = () => {
    const maldicion = maldiciones.find((m) => (m.clave || m.id) === claveElegida);
    if (!maldicion) return;
    const id = maldicion.clave || maldicion.id;
    const px = pxDeMaldicion(maldicion);
    setSeleccionadas((prev) => {
      const existente = prev.find((m) => m.id === id);
      if (existente) return prev.map((m) => (m.id === id ? { ...m, cantidad: m.cantidad + 1 } : m));
      return [...prev, { id, nombre: maldicion.etiqueta || maldicion.nombre, px, cantidad: 1 }];
    });
  };

  const cambiarCantidad = (id, valor) =>
    setSeleccionadas((prev) => prev.map((m) => (m.id === id ? { ...m, cantidad: Math.max(1, valor) } : m)));

  const quitar = (id) => setSeleccionadas((prev) => prev.filter((m) => m.id !== id));

  const amenaza = NIVEL_AMENAZA[resultado.dificultad];

  return (
    <div className="space-y-4">
      <Placa className="px-4 py-4">
        <h3 className="jj-etiqueta mb-3 flex items-center gap-1.5">
          <Users className="h-3 w-3" /> Unidad asignada
        </h3>
        <div className="grid grid-cols-2 gap-3">
          <Campo etiqueta="Hechiceros">
            <input
              type="number"
              min={1}
              value={cantidad}
              onChange={(e) => setCantidad(Math.max(1, Number(e.target.value) || 1))}
              className="jj-input text-center"
            />
          </Campo>
          <Campo etiqueta="Nivel medio">
            <input
              type="number"
              min={1}
              max={20}
              value={nivel}
              onChange={(e) => setNivel(Math.min(20, Math.max(1, Number(e.target.value) || 1)))}
              className="jj-input text-center"
            />
          </Campo>
        </div>
      </Placa>

      <Placa className="px-4 py-4">
        <h3 className="jj-etiqueta mb-3 flex items-center gap-1.5">
          <Skull className="h-3 w-3" /> Maldiciones del encuentro
        </h3>

        <div className="flex flex-col gap-2 sm:flex-row">
          <select value={claveElegida} onChange={(e) => setClaveElegida(e.target.value)} className="jj-input flex-1">
            <option value="">Elige una maldición…</option>
            {maldiciones.map((m) => (
              <option key={m.clave || m.id} value={m.clave || m.id}>
                {(m.etiqueta || m.nombre) + ' · ND ' + (m.cr || '—')}
              </option>
            ))}
          </select>
          <button type="button" onClick={agregar} disabled={!claveElegida} className="jj-btn-primario shrink-0">
            <Plus className="h-4 w-4" /> Añadir
          </button>
        </div>

        {seleccionadas.length === 0 ? (
          <p className="mt-3 text-xs text-[color:var(--jj-tinta-tenue)]">
            Añade maldiciones para calcular a qué se enfrenta la unidad.
          </p>
        ) : (
          <ul className="mt-3 space-y-2">
            {seleccionadas.map((m) => (
              <li
                key={m.id}
                className="flex items-center gap-2 rounded-md border border-white/[0.06] bg-black/20 px-3 py-2"
              >
                <span className="min-w-0 flex-1 texto-entero text-sm">{m.nombre}</span>
                <span className="shrink-0 text-[11px] text-[color:var(--jj-tinta-tenue)]">{m.px} PX</span>
                <input
                  type="number"
                  min={1}
                  value={m.cantidad}
                  onChange={(e) => cambiarCantidad(m.id, Number(e.target.value))}
                  aria-label={`Cantidad de ${m.nombre}`}
                  className="jj-input w-16 shrink-0 px-2 py-1 text-center"
                />
                <button
                  type="button"
                  onClick={() => quitar(m.id)}
                  aria-label={`Quitar ${m.nombre}`}
                  className="shrink-0 rounded p-1.5 text-[color:var(--jj-tinta-tenue)] transition-colors hover:text-maldicion-400"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </Placa>

      <Placa energia className="px-4 py-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="jj-etiqueta">Nivel de amenaza</span>
            <p className="mt-1 font-mincho text-3xl font-bold">{amenaza.texto}</p>
          </div>
          <span className={`jj-chip border px-3 py-1.5 text-xs ${amenaza.clase}`}>
            {resultado.pxAjustado.toLocaleString('es-ES')} PX ajustados
          </span>
        </div>

        <dl className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
          {[
            ['Baja', resultado.umbrales.facil],
            ['Media', resultado.umbrales.medio],
            ['Alta', resultado.umbrales.dificil],
            ['Mortal', resultado.umbrales.mortal],
          ].map(([etiqueta, valor]) => (
            <div key={etiqueta} className="rounded-md border border-white/[0.06] bg-black/25 px-3 py-2">
              <dt className="jj-etiqueta text-[color:var(--jj-tinta-tenue)]">{etiqueta}</dt>
              <dd className="mt-0.5 font-gotica text-base font-bold text-maldito-200">
                {valor.toLocaleString('es-ES')}
              </dd>
            </div>
          ))}
        </dl>

        <p className="mt-3 text-xs leading-relaxed text-[color:var(--jj-tinta-tenue)]">
          {resultado.pxTotal.toLocaleString('es-ES')} PX en bruto · multiplicador ×{resultado.multiplicador} por{' '}
          {resultado.cantidadMonstruos} {resultado.cantidadMonstruos === 1 ? 'maldición' : 'maldiciones'}.
        </p>
      </Placa>

      <ProponerEncuentro criaturas={criaturas} cantidad={cantidad} nivel={nivel} nombres={NOMBRES_DIFICULTAD} elegidas={seleccionadas} onProponer={setSeleccionadas} onAIniciativa={onAIniciativa} />

      {maldiciones.length === 0 && (
        <EstadoVacio
          kanji="霊"
          titulo="Sin maldiciones en el archivo"
          descripcion="El compendio de maldiciones alimenta esta calculadora. Registra alguna para poder medir la amenaza."
        />
      )}
    </div>
  );
}
