import { COLORES } from '../../dominio/aspecto.js';
import '../../estilos/ficha.css';

// Muestras de color. `propio` es la que deja el color como está.
export function ElegirColor({ valor, onCambiar, propio = ['', 'El de la web'], etiqueta = 'Color' }) {
  return (
    <div className="ff-colores" role="radiogroup" aria-label={etiqueta}>
      {[propio, ...COLORES].map(([clave, nombre]) => (
        <button key={clave} type="button" role="radio" aria-checked={valor === clave} data-acento={clave || undefined} onClick={() => onCambiar(clave)}>
          <i aria-hidden="true" /> {nombre}
        </button>
      ))}
    </div>
  );
}
