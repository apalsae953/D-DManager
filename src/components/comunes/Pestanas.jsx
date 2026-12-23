// Pestañas de una pantalla. Si no caben en una línea bajan a la siguiente, que se
// reparte el ancho: nunca hay desplazamiento lateral.
export function Pestanas({ pestanas, activa, onCambiar, etiqueta }) {
  return (
    <nav className="pz-pestanas" aria-label={etiqueta}>
      {pestanas.map(({ clave, etiqueta: texto, Icono }) => (
        <button key={clave} type="button" aria-current={activa === clave ? 'page' : undefined} onClick={() => onCambiar(clave)}>
          {Icono && <Icono aria-hidden="true" />}
          {texto}
        </button>
      ))}
    </nav>
  );
}
