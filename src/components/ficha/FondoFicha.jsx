import { aspectoDe } from '../../dominio/aspecto.js';
import { useRetrato } from '../../contexto/ContextoAjustes.jsx';
import '../../estilos/ficha.css';

// El fondo elegido para una ficha, detrás de todo.
export function FondoFicha({ ficha, muestra = false }) {
  const verRetrato = useRetrato();
  const { color, fondo } = aspectoDe(ficha);
  const foto = fondo === 'retrato' && verRetrato(ficha.avatar);
  if (!fondo || (fondo === 'retrato' && !foto)) return null;
  return <div className={`ff-fondo ${muestra ? 'es-muestra' : ''}`} data-fondo={fondo} data-acento={color || undefined} style={foto ? { '--ff-foto': `url("${foto}")` } : undefined} aria-hidden="true" />;
}
