import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { conjurosPorElegir } from '../../dominio/creador.js';

const CIFRA = { 1: 'un', 2: 'dos', 3: 'tres', 4: 'cuatro', 5: 'cinco', 6: 'seis' };

// Los conjuros de nivel 1: una lista por cada cosa que se elige. Se toca el nombre
// para cogerlo y la flecha para leer qué hace.
export function PasoConjuros({ datos, cambiar, raza, clase, totales }) {
  const grupos = conjurosPorElegir(datos, raza, clase, totales);
  return grupos.map((g) => <Grupo key={`${clase.clave}-${g.campo}`} grupo={g} elegidos={datos[g.campo]} onCambiar={(nombres) => cambiar({ [g.campo]: nombres })} />);
}

function Grupo({ grupo, elegidos, onCambiar }) {
  const [abierto, setAbierto] = useState(null);
  const { titulo, nota, cuantos, opciones } = grupo;
  const llevas = opciones.filter((h) => elegidos.includes(h.nombre)).length;
  // Con todos cogidos, el nuevo sustituye al que se eligió primero.
  const pulsar = (nombre) => onCambiar(elegidos.includes(nombre) ? elegidos.filter((x) => x !== nombre) : [...elegidos, nombre].slice(-cuantos));

  return (
    <section>
      <div className="fj-cuenta">
        <h3>
          {titulo}: elige {CIFRA[cuantos] || cuantos}
        </h3>
        <span role="status">
          Llevas {llevas} de {cuantos}
        </span>
      </div>
      {nota && <p className="fj-nota">{nota}</p>}
      <ul className="fj-conjuros">
        {opciones.map((h) => (
          <li key={h.nombre} className={abierto === h.nombre ? 'esta-abierto' : undefined}>
            <button type="button" aria-pressed={elegidos.includes(h.nombre)} onClick={() => pulsar(h.nombre)}>
              <strong>{h.nombre}</strong>
              <small>
                {h.escuela}, {h.tiempo_lanzamiento}, {h.alcance.toLowerCase()}
              </small>
            </button>
            <button type="button" className="pz-icono" aria-expanded={abierto === h.nombre} aria-label={`Qué hace ${h.nombre}`} onClick={() => setAbierto(abierto === h.nombre ? null : h.nombre)}>
              <ChevronDown />
            </button>
            {abierto === h.nombre && (
              <p>
                {h.descripcion}
                {'\n\n'}Duración: {h.duracion.toLowerCase()}. Componentes: {h.componentes}.
              </p>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}
