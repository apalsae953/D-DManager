import { useRetrato } from '../../contexto/ContextoAjustes.jsx';
import { posicionDe } from '../../dominio/medidasImagen.js';

// El retrato de una ficha (o de su resumen) llenando su hueco, sin perder la cara.
export function FotoRetrato({ de, alt = '', className = 'h-full w-full object-cover' }) {
  return <img src={de.avatar} alt={alt} style={{ objectPosition: posicionDe(de.avatar_foco) }} className={className} />;
}

// El redondo de las listas de la mesa: sin foto, la inicial del nombre.
export function RetratoMesa({ resumen }) {
  const verRetrato = useRetrato();
  return <span className="cp-retrato">{verRetrato(resumen.avatar) ? <FotoRetrato de={resumen} /> : (resumen.nombre || '?').trim().charAt(0).toUpperCase()}</span>;
}
