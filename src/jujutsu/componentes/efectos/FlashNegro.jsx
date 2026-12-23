import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { azarFijo } from '../../escenas/utiles.js';
import { menosMovimiento } from '../../../servicios/ajustes.js';

const DURACION = 1500;

// Grietas que nacen en el centro y se ramifican. Cada segmento guarda en qué
// momento (0-1) aparece, para dibujarlas creciendo.
function crearGrietas(w, h) {
  const azar = azarFijo(Date.now() & 0xffff);
  const segmentos = [];
  const largo = Math.hypot(w, h) / 2;
  const crecer = (x, y, angulo, recorrido, grosor, nivel) => {
    let [px, py, a, d] = [x, y, angulo, recorrido];
    while (d < 1 && grosor > 0.3) {
      const paso = largo * (0.035 + azar() * 0.06);
      a += (azar() - 0.5) * 0.95;
      const nx = px + Math.cos(a) * paso;
      const ny = py + Math.sin(a) * paso;
      const fin = d + paso / largo;
      segmentos.push([px, py, nx, ny, d, fin, grosor]);
      if (nivel < 3 && azar() < 0.3) crecer(nx, ny, a + (azar() < 0.5 ? -1 : 1) * (0.5 + azar() * 0.6), fin, grosor * 0.55, nivel + 1);
      [px, py, d] = [nx, ny, fin];
      grosor *= 0.93;
    }
  };
  const ramas = 9;
  for (let i = 0; i < ramas; i += 1) crecer(w / 2, h / 2, ((i + azar() * 0.7) / ramas) * Math.PI * 2, 0, 7, 0);
  return segmentos;
}

// Flash Negro: la pantalla se apaga y se resquebraja en oro, como la cerámica
// reparada. Diseño propio, sin destellos blancos que puedan molestar.
export function FlashNegro({ alTerminar }) {
  const refLienzo = useRef(null);
  const refTerminar = useRef(alTerminar);
  refTerminar.current = alTerminar;

  useEffect(() => {
    const fin = setTimeout(() => refTerminar.current(), DURACION);
    const lienzo = refLienzo.current;
    const escala = Math.min(window.devicePixelRatio || 1, 1.75);
    const w = window.innerWidth;
    const h = window.innerHeight;
    lienzo.width = w * escala;
    lienzo.height = h * escala;
    const ctx = lienzo.getContext('2d');
    ctx.scale(escala, escala);
    ctx.lineCap = 'round';
    const grietas = crearGrietas(w, h);
    const quieto = menosMovimiento();
    const inicio = performance.now();
    let marco = 0;

    const pintar = (ahora) => {
      const t = quieto ? 1 : Math.min(1, (ahora - inicio) / 420);
      const avance = 1 - (1 - t) ** 3;
      ctx.clearRect(0, 0, w, h);
      [
        ['rgba(214, 120, 30, 0.28)', 3.6],
        ['#e9b84f', 1],
        ['#fff1c9', 0.34],
      ].forEach(([color, factor]) => {
        ctx.strokeStyle = color;
        grietas.forEach(([x0, y0, x1, y1, desde, hasta, grosor]) => {
          if (avance <= desde) return;
          const q = Math.min(1, (avance - desde) / (hasta - desde));
          ctx.lineWidth = grosor * factor;
          ctx.beginPath();
          ctx.moveTo(x0, y0);
          ctx.lineTo(x0 + (x1 - x0) * q, y0 + (y1 - y0) * q);
          ctx.stroke();
        });
      });
      if (t < 1) marco = requestAnimationFrame(pintar);
    };
    marco = requestAnimationFrame(pintar);
    return () => {
      clearTimeout(fin);
      cancelAnimationFrame(marco);
    };
  }, []);

  return createPortal(
    <div className="flash-negro" aria-hidden="true">
      <canvas ref={refLienzo} />
      <p>Flash Negro</p>
    </div>,
    document.body
  );
}
