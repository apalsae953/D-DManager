import { PI2 } from '../jujutsu/escenas/utiles.js';

export const trazo = (ctx, puntos) => {
  ctx.beginPath();
  puntos.forEach((q, i) => {
    if (!i) ctx.moveTo(q[0], q[1]);
    else if (q.length === 4) ctx.quadraticCurveTo(...q);
    else ctx.lineTo(q[0], q[1]);
  });
  ctx.closePath();
  ctx.fill();
};
export const palo = (ctx, x0, y0, x1, y1, grosor) => {
  ctx.lineWidth = grosor;
  ctx.beginPath();
  ctx.moveTo(x0, y0);
  ctx.lineTo(x1, y1);
  ctx.stroke();
};
const bola = (ctx, x, y, r) => {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, PI2);
  ctx.fill();
};

// Las cuatro figuras, de espaldas, con altura 1 y el origen entre los pies.
export const HEROES = {
  // Paladín: capa larga, hombreras y espadón apoyado en el suelo.
  paladin(ctx, aire) {
    trazo(ctx, [[-0.1, 0], [-0.12, -0.3], [-0.02, -0.34], [0.02, -0.34], [0.12, -0.3], [0.1, 0], [0.03, 0], [0, -0.22], [-0.03, 0]]);
    trazo(ctx, [[-0.13, -0.8], [-0.2, -0.5, -0.22 + aire * 0.4, -0.08], [-0.12, -0.03], [-0.03, -0.07], [0.06, -0.02], [0.17 + aire, -0.06], [0.2, -0.5, 0.13, -0.8]]);
    trazo(ctx, [[-0.2, -0.7], [-0.2, -0.85, -0.06, -0.83], [0.06, -0.83], [0.2, -0.85, 0.2, -0.7], [0.1, -0.68], [-0.1, -0.68]]);
    bola(ctx, 0, -0.905, 0.066);
    palo(ctx, 0, -0.86, 0, -0.8, 0.08);
    trazo(ctx, [[-0.066, -0.92], [-0.05, -1.01, 0, -1.01], [0.05, -1.01, 0.066, -0.92]]);
    palo(ctx, 0.17, -0.74, 0.27, -0.52, 0.06);
    palo(ctx, 0.27, -0.58, 0.27, 0, 0.032);
    palo(ctx, 0.205, -0.5, 0.335, -0.5, 0.022);
  },
  // Maga: sombrero de punta doblada, túnica acampanada y bastón con cristal.
  maga(ctx, aire) {
    trazo(ctx, [[-0.09, -0.76], [-0.13, -0.4, -0.21, 0], [0.2 + aire * 0.6, 0], [0.13, -0.4, 0.09, -0.76]]);
    bola(ctx, 0, -0.8, 0.06);
    trazo(ctx, [[-0.19, -0.81], [0, -0.87, 0.19, -0.8], [0.09, -0.87], [0.07, -0.98, 0.13 + aire * 0.4, -1.1], [0, -1.07, -0.08, -0.87]]);
    trazo(ctx, [[-0.08, -0.7], [-0.27, -0.62], [-0.22, -0.46], [-0.09, -0.56]]);
    palo(ctx, -0.255, 0, -0.245, -1.02, 0.024);
    ctx.lineWidth = 0.02;
    ctx.beginPath();
    ctx.arc(-0.245, -1.08, 0.055, 0.7, PI2 - 0.5);
    ctx.stroke();
  },
  // Enano: ancho, casco con cuernos y hacha al hombro.
  enano(ctx) {
    trazo(ctx, [[-0.17, 0], [-0.19, -0.2], [0.19, -0.2], [0.17, 0], [0.05, 0], [0.02, -0.12], [-0.02, -0.12], [-0.05, 0]]);
    trazo(ctx, [[-0.2, -0.14], [-0.27, -0.4, -0.18, -0.56], [0.18, -0.56], [0.27, -0.4, 0.2, -0.14]]);
    bola(ctx, 0, -0.62, 0.095);
    trazo(ctx, [[-0.1, -0.63], [-0.1, -0.75, 0, -0.75], [0.1, -0.75, 0.1, -0.63]]);
    trazo(ctx, [[-0.09, -0.69], [-0.2, -0.7, -0.2, -0.82], [-0.14, -0.76, -0.07, -0.74]]);
    trazo(ctx, [[0.09, -0.69], [0.2, -0.7, 0.2, -0.82], [0.14, -0.76, 0.07, -0.74]]);
    palo(ctx, -0.2, -0.44, -0.33, -0.3, 0.085);
    palo(ctx, -0.36, -0.1, -0.28, -0.86, 0.03);
    trazo(ctx, [[-0.3, -0.86], [-0.38, -0.96, -0.5, -0.9], [-0.44, -0.8, -0.49, -0.68], [-0.38, -0.66, -0.3, -0.72]]);
  },
  // Exploradora: capucha, arco cruzado y capa corta.
  exploradora(ctx, aire) {
    trazo(ctx, [[-0.08, 0], [-0.09, -0.42], [0.09, -0.42], [0.1, 0], [0.035, 0], [0.005, -0.3], [-0.03, 0]]);
    trazo(ctx, [[-0.09, -0.78], [-0.14, -0.55, -0.15, -0.32], [-0.03, -0.38], [0.05, -0.3], [0.17 + aire, -0.36], [0.13, -0.6, 0.09, -0.78]]);
    trazo(ctx, [[-0.08, -0.77], [-0.09, -0.95, 0.01, -0.97], [0.09, -0.94, 0.08, -0.77]]);
    palo(ctx, 0.09, -0.7, 0.2, -0.52, 0.045);
    ctx.lineWidth = 0.022;
    ctx.beginPath();
    ctx.moveTo(0.17, -0.98);
    ctx.quadraticCurveTo(0.36, -0.54, 0.17, -0.12);
    ctx.stroke();
    palo(ctx, 0.17, -0.98, 0.17, -0.12, 0.006);
    palo(ctx, -0.1, -0.5, -0.02, -0.88, 0.05);
  },
};
