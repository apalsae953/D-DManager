import { useState } from 'react';
import { ImagePlus } from 'lucide-react';
import { EmblemaClase } from '../comunes/EmblemaClase.jsx';
import { FotoRetrato } from '../comunes/FotoRetrato.jsx';
import { VentanaRetrato } from '../comunes/VentanaRetrato.jsx';
import { CARACTERISTICAS } from '../../dominio/creador.js';
import { NOMBRE_CARACTERISTICA } from '../../datos/datosCreacion.js';

// El personaje según va quedando: retrato, nombre y cifras, siempre a la vista. En
// el móvil es una tira, salvo en el primer paso y en el último (`amplia`).
export function LaminaHeroe({ datos, linea, vida, armadura, totales, amplia, onRetrato }) {
  const [eligiendo, setEligiendo] = useState(false);

  return (
    <aside className={`fj-lamina ${amplia ? 'es-amplia' : ''}`} aria-label="Así va tu personaje">
      <button type="button" className="fj-retrato" aria-label={datos.avatar ? 'Cambiar retrato' : 'Poner retrato'} onClick={() => setEligiendo(true)}>
        {datos.avatar ? <FotoRetrato de={datos} /> : <EmblemaClase clase={datos.clase} tamano="h-2/5 w-2/5" tinta="text-white/70" />}
        <span className="fj-subir">
          <ImagePlus aria-hidden="true" /> {datos.avatar ? 'Cambiar retrato' : 'Poner retrato'}
        </span>
      </button>
      {eligiendo && <VentanaRetrato ficha={datos} onCambiar={onRetrato} onCerrar={() => setEligiendo(false)} />}
      <div className="fj-placa">
        <p className="fj-placa-nombre">{datos.nombre.trim() || 'Sin nombre todavía'}</p>
        <p>{linea}</p>
      </div>
      <dl className="fj-cifras">
        <div>
          <dt><abbr title="Puntos de golpe">PG</abbr></dt>
          <dd>{vida}</dd>
        </div>
        <div>
          <dt><abbr title="Clase de armadura">CA</abbr></dt>
          <dd>{armadura}</dd>
        </div>
        {CARACTERISTICAS.map((c) => (
          <div key={c}>
            <dt><abbr title={NOMBRE_CARACTERISTICA[c]}>{c.toUpperCase()}</abbr></dt>
            <dd>{totales[c]}</dd>
          </div>
        ))}
      </dl>
    </aside>
  );
}
