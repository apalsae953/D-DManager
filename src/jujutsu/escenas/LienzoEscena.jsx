import { useEffect, useRef } from 'react';
import { crearErrante } from './errante.js';
import { crearCampana } from './campana.js';
import { crearMilSellos } from './sellos.js';
import { crearSieteTres, crearTribunal, crearVacio } from './fondosPersonajes.js';
import { PERSONAJE_POR_CLAVE } from './personajes.js';
import { Figura } from '../../tierramedia/escenas/Figura.jsx';
import { useFoto } from '../../tierramedia/escenas/fotosPropias.js';
import { pavesas } from './utiles.js';
import { crearDado } from '../../escenasDnd/dado.js';
import { crearOjo } from '../../escenasDnd/ojo.js';
import { crearUmbral } from '../../escenasDnd/umbral.js';
import { menosMovimiento } from '../../servicios/ajustes.js';
import { useAjustes } from '../../contexto/ContextoAjustes.jsx';

// Solo el polvo de luz, para ponerlo sobre una foto.
const crearPavesas = (w, h) => (ctx, t) => {
  ctx.clearRect(0, 0, w, h);
  pavesas(ctx, w, h, t, 80, '#ffb45c', Math.max(1.5, Math.min(w, h) / 420));
};

const FABRICAS = {
  gojo: crearVacio,
  higuruma: crearTribunal,
  nanami: crearSieteTres,
  errante: crearErrante,
  campana: crearCampana,
  sellos: crearMilSellos,
  dado: crearDado,
  ojo: crearOjo,
  umbral: crearUmbral,
  pavesas: crearPavesas,
};
const FOCO_CENTRO = { x: 0.5, y: 0.45 };
const INSTANTE_FIJO = 8.15; // fotograma de las miniaturas: las tres escenas lucen

// Escena completa: el fondo animado y, si es de un personaje, su figura delante. Las de la
// Tierra Media son figuras (`Figura`), que se pueden cambiar por una foto propia.
// Quien la usa le da el encuadre con una clase (`.entrada-modo`, `.portada-jj`…).
// `encuadre` es el `object-position` de la imagen propia.
export function Escena({ escena, imagen, encuadre, foco, ...resto }) {
  const { ilustraciones } = useAjustes().ajustes;
  const foto = useFoto(escena);
  // Las miniaturas de los selectores se ven siempre.
  if (!ilustraciones && !resto.quieta) return null;
  // La propia tarda un instante en abrirse: hasta entonces se queda el fondo.
  if (escena === 'imagen') return imagen ? <img src={imagen} alt="" className="escena-foto" style={{ objectPosition: encuadre }} /> : null;
  if (foto) return <Figura key={escena} foto={foto} mini={resto.quieta} />;
  if (!FABRICAS[escena]) return null;
  const personaje = PERSONAJE_POR_CLAVE[escena];
  return (
    <>
      <LienzoEscena key={escena} escena={escena} foco={foco ?? personaje?.foco} {...resto} />
      {personaje && <img key={`pj-${escena}`} src={personaje.imagen} alt="" draggable={false} className={`pj pj-${escena}`} />}
    </>
  );
}

// Lienzo de una escena.
//  - `entrada`: segundos que dura la aparición; sin él, la escena ya está hecha.
//  - `quieta`: pinta un único fotograma (miniaturas y movimiento reducido).
// Se detiene sola cuando no se ve, para no gastar batería.
export function LienzoEscena({ escena, foco = FOCO_CENTRO, entrada = 0, quieta = false, fps = 60, className = '' }) {
  const refLienzo = useRef(null);
  const { x, y } = foco;

  useEffect(() => {
    const lienzo = refLienzo.current;
    const ctx = lienzo.getContext('2d');
    const fija = quieta || menosMovimiento();
    const inicio = performance.now();
    let pintar = null;
    let marco = 0;
    let ultimo = 0;
    let visible = true;

    const fotograma = (ahora) => {
      marco = 0;
      if (!pintar) return;
      if (ahora - ultimo >= 1000 / fps - 4 || fija) {
        ultimo = ahora;
        const t = fija ? INSTANTE_FIJO : (ahora - inicio) / 1000;
        pintar(ctx, entrada || fija ? t : t + 5, entrada && !fija ? Math.min(1, t / entrada) : 1);
      }
      if (!fija && visible) marco = requestAnimationFrame(fotograma);
    };
    const arrancar = () => {
      if (!marco) marco = requestAnimationFrame(fotograma);
    };

    const medidas = new ResizeObserver(() => {
      const escala = Math.min(window.devicePixelRatio || 1, 1.75);
      const ancho = Math.round(lienzo.clientWidth * escala);
      const alto = Math.round(lienzo.clientHeight * escala);
      if (!ancho || !alto || (pintar && lienzo.width === ancho && lienzo.height === alto)) return;
      lienzo.width = ancho;
      lienzo.height = alto;
      pintar = FABRICAS[escena](ancho, alto, { x, y });
      arrancar();
    });
    medidas.observe(lienzo);

    const vista = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible) arrancar();
    });
    vista.observe(lienzo);

    return () => {
      cancelAnimationFrame(marco);
      medidas.disconnect();
      vista.disconnect();
    };
  }, [escena, x, y, entrada, quieta, fps]);

  return <canvas ref={refLienzo} aria-hidden="true" className={`block h-full w-full ${className}`} />;
}
