import { useEffect, useState } from 'react';
import { Check, ChevronDown, Pencil, Plus, Trash2 } from 'lucide-react';
import { leerCapitulo } from '../../servicios/capitulosNormas.js';

// Piezas que se repiten en los pasos del creador de D&D.

// Una opción grande con su emblema. Las que ha creado el jugador se pueden cambiar.
export function Carta({ nombre, detalle, emblema, elegida, onElegir, onEditar, onEliminar }) {
  return (
    <li className="fj-carta">
      <button type="button" aria-pressed={elegida} onClick={onElegir}>
        {emblema && <span className="fj-carta-emblema">{emblema}</span>}
        <strong>{nombre}</strong>
        {detalle && <small>{detalle}</small>}
        {elegida && <Check className="fj-marca" aria-hidden="true" />}
      </button>
      {onEditar && (
        <span className="fj-carta-acciones">
          <button type="button" className="pz-icono" onClick={onEditar} aria-label={`Editar ${nombre}`}>
            <Pencil />
          </button>
          <button type="button" className="pz-icono" onClick={onEliminar} aria-label={`Eliminar ${nombre}`}>
            <Trash2 />
          </button>
        </span>
      )}
    </li>
  );
}

export function CartaNueva({ children, onClick }) {
  return (
    <li className="fj-carta es-nueva">
      <button type="button" onClick={onClick}>
        <Plus aria-hidden="true" />
        <strong>{children}</strong>
      </button>
    </li>
  );
}

// Varias a la vez, hasta `cuantas`: la que sobra es la que se eligió primero.
// `puestas`: las que ya se tienen por otro lado.
export function Fichas({ opciones, elegidas, cuantas, puestas = [], onCambiar }) {
  const pulsar = (clave) => onCambiar(elegidas.includes(clave) ? elegidas.filter((x) => x !== clave) : [...elegidas, clave].slice(-cuantas));
  return (
    <ul className="fj-fichas">
      {opciones.map(([clave, nombre]) => {
        const yaEsta = puestas.includes(clave);
        return (
          <li key={clave}>
            <button type="button" className="fj-ficha" aria-pressed={yaEsta || elegidas.includes(clave)} disabled={yaEsta} onClick={() => pulsar(clave)}>
              {nombre}
              {yaEsta && <small>ya la tienes</small>}
            </button>
          </li>
        );
      })}
    </ul>
  );
}

export function useCapitulo(ruta) {
  const [leido, setLeido] = useState({});
  useEffect(() => {
    if (!ruta) return undefined;
    let sigue = true;
    leerCapitulo(ruta).then(
      (nodos) => sigue && setLeido({ ruta, nodos }),
      () => sigue && setLeido({ ruta, fallo: true })
    );
    return () => {
      sigue = false;
    };
  }, [ruta]);
  return leido.ruta === ruta ? leido : {};
}

// Los rasgos tal como los cuenta el reglamento. Los cortos salen abiertos.
export function Rasgos({ titulo, rasgos, fallo }) {
  if (fallo) return <p className="fj-nota">No se ha podido abrir el reglamento. Puedes seguir: el personaje se crea igual.</p>;
  if (!rasgos?.length) return null;
  return (
    <section className="fj-rasgos">
      <h3>{titulo}</h3>
      {rasgos.map((r, i) => (
        <details key={i} open={r.descripcion.length < 170}>
          <summary>
            {r.titulo} <ChevronDown aria-hidden="true" />
          </summary>
          <p>{r.descripcion}</p>
        </details>
      ))}
      <p className="fj-nota">Del reglamento libre (SRD 5.1, de Wizards of the Coast, CC BY 4.0). Lo tienes entero en Normas.</p>
    </section>
  );
}
