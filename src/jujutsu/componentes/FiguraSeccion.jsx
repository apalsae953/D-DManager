import { createPortal } from 'react-dom';
import { PERSONAJE_POR_CLAVE } from '../escenas/personajes.js';
import { useAjustes } from '../../contexto/ContextoAjustes.jsx';

// Personaje que acompaña a una sección: asoma dentro de la cabecera y, si la
// pantalla deja hueco a los lados del contenido, también de cuerpo entero al
// borde. Es decoración: no recibe clics ni lo anuncian los lectores.
export function FiguraSeccion({ personaje, lado = 'derecha' }) {
  const { ilustraciones } = useAjustes().ajustes;
  const datos = PERSONAJE_POR_CLAVE[personaje];
  if (!datos || !ilustraciones) return null;
  return (
    <>
      <span aria-hidden="true" className={`figura-cabecera figura-${personaje}`} style={{ backgroundImage: `url(${datos.imagen})` }} />
      {createPortal(
        <div aria-hidden="true" className={`figura-lateral figura-${personaje} al-${lado}`}>
          <img src={datos.imagen} alt="" draggable={false} loading="lazy" />
        </div>,
        document.body
      )}
    </>
  );
}
