import { useEffect, useId, useRef } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';

// Ventana de todos los modos: cabecera fija, contenido que se desplaza y pie fijo.
// Se cierra con Escape o pulsando fuera, y devuelve el foco a donde estaba.
export function Ventana({ titulo, onCerrar, ancho = '', pie, children, className = '' }) {
  const id = useId();
  const caja = useRef(null);
  const cerrar = useRef(onCerrar);
  cerrar.current = onCerrar;

  useEffect(() => {
    const antes = document.activeElement;
    if (!caja.current?.contains(antes)) caja.current?.focus({ preventScroll: true });
    const alPulsar = (e) => {
      // Encima puede haber una confirmación: esa se cierra primero.
      if (e.key !== 'Escape' || document.querySelector('.app-dialogo')) return;
      e.stopPropagation();
      cerrar.current();
    };
    document.addEventListener('keydown', alPulsar);
    const { overflow } = document.body.style;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', alPulsar);
      document.body.style.overflow = overflow;
      antes?.focus?.({ preventScroll: true });
    };
  }, []);

  return createPortal(
    <div className="pz-velo" onPointerDown={(e) => e.target === e.currentTarget && onCerrar()}>
      <div ref={caja} role="dialog" aria-modal="true" aria-labelledby={id} tabIndex={-1} className={`pz-ventana ${ancho} ${className}`}>
        <header>
          <h2 id={id}>{titulo}</h2>
          <button type="button" className="pz-cerrar" onClick={onCerrar} aria-label="Cerrar">
            <X />
          </button>
        </header>
        <div className="pz-ventana-cuerpo">{children}</div>
        {pie && <footer>{pie}</footer>}
      </div>
    </div>,
    document.body
  );
}
