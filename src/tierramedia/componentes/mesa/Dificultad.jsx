import { useMemo, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { ProponerEncuentro } from '../../../components/mundo/ProponerEncuentro.jsx';
import { calcularDificultadEncuentro } from '../../../motor/index.js';
import { paraCombate } from '../../motor/criaturas.js';
import { Campo, Contador, Placa } from '../ui.jsx';

const NOMBRES = { trivial: 'Trivial', facil: 'Fácil', medio: 'Normal', dificil: 'Difícil', mortal: 'Mortal' };
const TONO = { trivial: 'var(--pz-tinta-2)', facil: 'var(--tm-musgo)', medio: 'var(--tm-oro-claro)', dificil: 'var(--tm-brasa)', mortal: '#d3666c' };

// Lo duro que será un combate, con los umbrales de 5e.
export function Dificultad({ adversarios, resumenes, onAIniciativa }) {
  const criaturas = useMemo(() => adversarios.map(paraCombate), [adversarios]);
  const [cantidad, setCantidad] = useState(resumenes.length || 4);
  const [nivel, setNivel] = useState(() => Math.max(1, Math.round(resumenes.reduce((n, r) => n + (r.nivel || 1), 0) / (resumenes.length || 1)) || 1));
  const [elegidas, setElegidas] = useState([]);
  const resultado = useMemo(() => calcularDificultadEncuentro({ nivelesJugadores: Array(Math.max(1, cantidad)).fill(nivel), monstruos: elegidas }), [cantidad, nivel, elegidas]);
  const cuanta = (id, n) => setElegidas((antes) => (n < 1 ? antes.filter((m) => m.id !== id) : antes.map((m) => (m.id === id ? { ...m, cantidad: n } : m))));
  const anadir = (id) => {
    const c = criaturas.find((x) => x.id === id);
    if (!c) return;
    setElegidas((antes) => (antes.some((m) => m.id === id) ? antes.map((m) => (m.id === id ? { ...m, cantidad: m.cantidad + 1 } : m)) : [...antes, { id, nombre: c.nombre, px: c.px, cantidad: 1 }]));
  };

  return (
    <div className="tm-dos">
      <div className="tm-pila">
        <Placa titulo="El combate">
          <div className="tm-fila">
            <span className="tm-nota">Héroes</span><Contador etiqueta="Héroes" valor={cantidad} minimo={1} maximo={12} onCambiar={setCantidad} />
            <span className="tm-nota">de nivel</span><Contador etiqueta="Nivel medio" valor={nivel} minimo={1} maximo={20} onCambiar={setNivel} />
          </div>
          <Campo etiqueta="Contra quién" className="mt-4">
            <span className="tm-con-boton">
              <select className="pz-campo" value="" onChange={(e) => anadir(e.target.value)}>
                <option value="">Añadir un adversario…</option>
                {criaturas.map((c) => <option key={c.id} value={c.id}>{`${c.nombre}, ${c.px} PX`}</option>)}
              </select>
              <Plus aria-hidden="true" />
            </span>
          </Campo>
          {elegidas.map((m) => (
            <div key={m.id} className="tm-objeto">
              <span><b>{m.nombre}</b><br /><span className="tm-nota">{m.px} PX cada uno</span></span>
              <span className="tm-fila">
                <Contador etiqueta={m.nombre} valor={m.cantidad} minimo={1} maximo={40} onCambiar={(n) => cuanta(m.id, n)} />
                <button type="button" className="pz-btn" onClick={() => cuanta(m.id, 0)} aria-label={`Quitar ${m.nombre}`}><Trash2 aria-hidden="true" /></button>
              </span>
            </div>
          ))}
        </Placa>
        <ProponerEncuentro criaturas={criaturas} cantidad={cantidad} nivel={nivel} nombres={NOMBRES} elegidas={elegidas} onProponer={setElegidas} onAIniciativa={onAIniciativa} />
      </div>
      <Placa titulo="Cómo pinta">
        <p className="font-[family-name:var(--pz-titular)] text-5xl font-bold leading-none" style={{ color: TONO[resultado.dificultad] }} aria-live="polite">{NOMBRES[resultado.dificultad]}</p>
        <p className="tm-nota mt-3">{resultado.pxAjustado.toLocaleString('es-ES')} PX ajustados: {resultado.pxTotal.toLocaleString('es-ES')} por {resultado.multiplicador}, según cuántos sean.</p>
        <table className="tm-tabla mt-4">
          <thead><tr><th>Dificultad</th><th>Desde</th></tr></thead>
          <tbody>{['facil', 'medio', 'dificil', 'mortal'].map((c) => <tr key={c}><td>{NOMBRES[c]}</td><td>{resultado.umbrales[c].toLocaleString('es-ES')} PX</td></tr>)}</tbody>
        </table>
      </Placa>
    </div>
  );
}
