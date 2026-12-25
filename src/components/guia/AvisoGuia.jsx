import { useState } from 'react';
import { CircleHelp, X } from 'lucide-react';
import { guiaVista, marcarGuiaVista } from '../../servicios/guia.js';
import '../../estilos/guia.css';

// Presenta la guía una sola vez, en la primera pantalla de cada modo.
export function AvisoGuia({ onAbrir }) {
  const [visto, setVisto] = useState(guiaVista);
  if (visto) return null;
  return (
    <aside className="gu-aviso">
      <CircleHelp aria-hidden="true" />
      <p>
        <b>¿Quieres ver todo lo que se puede hacer?</b> En la guía está explicado con imágenes y ejemplos.
      </p>
      <button type="button" className="pz-btn es-fuerte" onClick={onAbrir}>
        Ver la guía
      </button>
      <button
        type="button"
        className="pz-cerrar"
        aria-label="Cerrar el aviso"
        onClick={() => {
          marcarGuiaVista();
          setVisto(true);
        }}
      >
        <X aria-hidden="true" />
      </button>
    </aside>
  );
}
