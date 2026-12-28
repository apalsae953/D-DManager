// Utilidades de dibujo compartidas por las escenas. Todo se pinta en un lienzo,
// sin imágenes externas: el arte es propio y no pesa en la descarga.

export const PI2 = Math.PI * 2;
export const mezcla = (a, b, t) => a + (b - a) * t;
export const tramo = (t, desde, hasta) => Math.min(1, Math.max(0, (t - desde) / (hasta - desde)));
export const frenar = (t) => 1 - (1 - t) ** 3;
export const fraccion = (x) => x - Math.floor(x);

// Azar con semilla: la escena sale idéntica en cada repintado.
export function azarFijo(semilla) {
  let s = semilla >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function capa(ancho, alto, pintar) {
  const lienzo = document.createElement('canvas');
  lienzo.width = Math.max(1, Math.ceil(ancho));
  lienzo.height = Math.max(1, Math.ceil(alto));
  pintar(lienzo.getContext('2d'), lienzo.width, lienzo.height);
  return lienzo;
}

export function degradado(ctx, x0, y0, x1, y1, paradas) {
  const g = ctx.createLinearGradient(x0, y0, x1, y1);
  paradas.forEach(([p, c]) => g.addColorStop(p, c));
  return g;
}

export function halo(ctx, x, y, r0, r1, paradas) {
  const g = ctx.createRadialGradient(x, y, r0, x, y, r1);
  paradas.forEach(([p, c]) => g.addColorStop(p, c));
  return g;
}

// Trazo de pincel: grueso al apoyar y fino al levantar.
export function pincelada(ctx, x0, y0, x1, y1, grosor, curva = 0) {
  const dx = x1 - x0;
  const dy = y1 - y0;
  const largo = Math.hypot(dx, dy) || 1;
  const nx = -dy / largo;
  const ny = dx / largo;
  const mx = (x0 + x1) / 2 + nx * curva;
  const my = (y0 + y1) / 2 + ny * curva;
  ctx.beginPath();
  ctx.moveTo(x0 + nx * grosor, y0 + ny * grosor);
  ctx.quadraticCurveTo(mx + nx * grosor * 0.8, my + ny * grosor * 0.8, x1, y1);
  ctx.quadraticCurveTo(mx - nx * grosor * 0.8, my - ny * grosor * 0.8, x0 - nx * grosor, y0 - ny * grosor);
  ctx.closePath();
  ctx.fill();
}

// Glifo decorativo: imita el ritmo de trazos de un kanji sin querer decir nada.
export function glifo(ctx, x, y, lado, azar) {
  const m = lado / 2;
  const g = lado * 0.055;
  pincelada(ctx, x - m * 0.85, y - m * 0.55, x + m * 0.85, y - m * 0.62, g, lado * 0.03);
  pincelada(ctx, x + (azar() - 0.5) * m * 0.5, y - m, x - m * 0.1, y + m, g * 1.2, lado * 0.05);
  if (azar() > 0.4) pincelada(ctx, x - m * 0.6, y - m * 0.05, x + m * 0.65, y - m * 0.1, g * 0.9);
  pincelada(ctx, x - m * 0.1, y + m * 0.1, x - m * 0.85, y + m * 0.85, g, lado * 0.09);
  pincelada(ctx, x, y + m * 0.1, x + m * 0.9, y + m * 0.8, g * 1.25, -lado * 0.09);
  if (azar() > 0.5) pincelada(ctx, x - m * 0.7, y - m * 0.35, x - m * 0.55, y + m * 0.35, g * 0.8);
}

const ANCHO_SELLO = 72;
const ALTO_SELLO = 190;

// Seis talismanes de papel distintos, dibujados una vez y reutilizados. `detalle`: cuántas
// veces más grandes, para verlos de cerca.
export function crearSellos(detalle = 1) {
  return Array.from({ length: 6 }, (_, i) =>
    capa(ANCHO_SELLO * detalle, ALTO_SELLO * detalle, (ctx) => {
      const [w, h] = [ANCHO_SELLO, ALTO_SELLO];
      ctx.scale(detalle, detalle);
      const azar = azarFijo(97 + i * 131);
      ctx.fillStyle = degradado(ctx, 0, 0, w, h, [
        [0, '#f6ead0'],
        [0.6, '#e6d3ab'],
        [1, '#c5a877'],
      ]);
      ctx.beginPath();
      ctx.moveTo(2, 3);
      for (let x = 2; x <= w - 2; x += 10) ctx.lineTo(x, 2 + azar() * 2);
      for (let y = 4; y <= h - 3; y += 14) ctx.lineTo(w - 2 - azar() * 2, y);
      for (let x = w - 2; x >= 2; x -= 9) ctx.lineTo(x, h - 2 - azar() * 5);
      for (let y = h - 4; y >= 3; y -= 14) ctx.lineTo(2 + azar() * 2, y);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#a3202b';
      ctx.lineWidth = 2;
      ctx.strokeRect(9, 10, w - 18, h - 22);
      ctx.fillStyle = '#a3202b';
      ctx.beginPath();
      ctx.arc(w / 2, 30, 11, 0, PI2);
      ctx.fill();
      ctx.fillStyle = '#1c1114';
      glifo(ctx, w / 2, 72, 40, azar);
      glifo(ctx, w / 2, 118, 38, azar);
      glifo(ctx, w / 2, 158, 28, azar);
    })
  );
}

export function pintarSello(ctx, sello, x, y, alto, giro, volteo, opacidad) {
  const ancho = (alto * ANCHO_SELLO) / ALTO_SELLO;
  ctx.save();
  ctx.globalAlpha = opacidad;
  ctx.translate(x, y);
  ctx.rotate(giro);
  ctx.scale(Math.cos(volteo) || 0.02, 1);
  ctx.drawImage(sello, -ancho / 2, -alto / 2, ancho, alto);
  ctx.restore();
}

// Pavesas que suben. Su posición depende solo del tiempo, sin estado.
export function pavesas(ctx, w, h, t, cantidad, color, escala) {
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.fillStyle = color;
  for (let i = 0; i < cantidad; i += 1) {
    const a = fraccion(Math.sin(i * 91.7) * 4375.5);
    const b = fraccion(Math.sin(i * 37.3) * 9631.1);
    const vida = fraccion(a + t * (0.035 + b * 0.06));
    const x = (b + Math.sin(t * 0.6 + i) * 0.018) * w;
    ctx.globalAlpha = Math.sin(vida * Math.PI) * 0.85;
    ctx.beginPath();
    ctx.arc(x, h * (1.04 - vida * 1.1), escala * (0.4 + a), 0, PI2);
    ctx.fill();
  }
  ctx.restore();
}
