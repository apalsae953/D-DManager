import { memo } from 'react';
import { COLABORACION } from '../../datos/bichopedia/colaboraciones.js';
import { textoDesafio } from '../../dominio/participantes.js';

// Dibujo de `public/bichopedia/siluetas.svg`, del color del texto.
export const Silueta = ({ nombre, className = 'bp-silueta' }) => (
  <svg className={className} viewBox="0 0 512 512" aria-hidden="true">
    <use href={`/bichopedia/siluetas.svg#${nombre}`} />
  </svg>
);

// Un cromo del álbum. Es un botón si se puede abrir. Los de desafío 20 o más brillan.
export const Cromo = memo(function Cromo({ cromo, onAbrir, fichado = false }) {
  const { nombre, silueta, nd } = cromo;
  const colab = COLABORACION[cromo.colab];
  const Caja = onAbrir ? 'button' : 'div';
  return (
    <Caja
      {...(onAbrir && { type: 'button', onClick: () => onAbrir(cromo) })}
      className={`bp-cromo ${nd >= 20 ? 'es-brillante' : ''} ${fichado ? 'esta-fichado' : ''}`}
      style={{ '--bp': colab.color }}
    >
      <span className="bp-arte">
        <Silueta nombre={silueta} />
        <span className="bp-fuerza">
          <small>ND</small>
          {textoDesafio(nd)}
        </span>
        {fichado && <span className="bp-sello">Fichado</span>}
      </span>
      <span className="bp-pie">
        <b lang="es">{nombre}</b>
        <span>
          <Silueta nombre={colab.icono} className="bp-marca" /> {colab.nombre}
        </span>
      </span>
    </Caja>
  );
});
