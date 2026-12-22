// Dado de veinte caras dibujado para la aplicación. Lo comparten el botón
// flotante, el resultado de las tiradas y el icono de la pestaña.
export function IconoD20({ className = '', children }) {
  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
      <polygon points="24,2.5 43,13.2 43,34.8 24,45.5 5,34.8 5,13.2" fill="var(--dado-relleno, none)" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
      <path
        d="M24 2.5 L35.5 31 H12.5 Z M5 13.2 L12.5 31 L5 34.8 M43 13.2 L35.5 31 L43 34.8 M12.5 31 L24 45.5 L35.5 31 M5 13.2 L24 2.5 L43 13.2"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.3"
        strokeLinejoin="round"
        opacity="0.55"
      />
      {children}
    </svg>
  );
}
