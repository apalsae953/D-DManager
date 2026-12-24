import { useEffect, useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { usePantalla } from '../../hooks/usePantalla.js';

// Pestañas de una pantalla. Si no caben en una línea bajan a la siguiente, que se
// reparte el ancho: nunca hay desplazamiento lateral. Con `plegable`, en un móvil se ve
// solo la que está abierta y las demás salen al tocarla.
export function Pestanas({ pestanas, activa, onCambiar, etiqueta, plegable = false }) {
  const [desplegada, setDesplegada] = useState(false);
  const estrecha = usePantalla('(max-width: 639px)');
  useEffect(() => setDesplegada(false), [activa]);
  const actual = pestanas.find((p) => p.clave === activa);
  const plegada = plegable && estrecha;
  const boton = plegada && (
    <button type="button" className="pz-desplegar" aria-expanded={desplegada} onClick={() => setDesplegada((d) => !d)}>
      {actual?.Icono && <actual.Icono aria-hidden="true" />}
      <span>{actual?.etiqueta}</span>
      <small>{desplegada ? 'Cerrar' : 'Más secciones'}</small>
      <ChevronDown aria-hidden="true" />
    </button>
  );
  if (plegada && !desplegada) {
    return (
      <nav className="pz-pestanas" aria-label={etiqueta}>
        {boton}
      </nav>
    );
  }
  return (
    <nav className="pz-pestanas" aria-label={etiqueta}>
      {boton}
      {pestanas.map(({ clave, etiqueta: texto, Icono }) => (
        <button key={clave} type="button" aria-current={activa === clave ? 'page' : undefined} onClick={() => onCambiar(clave)}>
          {Icono && <Icono aria-hidden="true" />}
          {texto}
        </button>
      ))}
    </nav>
  );
}
