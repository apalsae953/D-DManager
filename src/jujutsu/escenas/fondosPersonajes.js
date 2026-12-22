import { PI2, azarFijo, capa, degradado, frenar, halo, mezcla, pavesas, tramo } from './utiles.js';

// Fondos animados de cada personaje. Todos siguen el mismo guion: tensión hasta
// GOLPE, destello, y después un movimiento suave que puede quedarse de fondo.
// El CSS de `.pj-*` descubre la figura justo en ese instante.
const GOLPE = 0.4;

const destello = (ctx, w, h, x, y, e, color) => {
  const fuerza = e < GOLPE ? 0 : 1 - tramo(e, GOLPE, GOLPE + 0.2);
  if (!fuerza) return;
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.globalAlpha = fuerza ** 1.5;
  ctx.fillStyle = halo(ctx, x, y, 0, Math.hypot(w, h) * mezcla(0.95, 0.35, fuerza), [
    [0, '#ffffff'],
    [0.35, color],
    [1, 'rgba(0, 0, 0, 0)'],
  ]);
  ctx.fillRect(0, 0, w, h);
  ctx.restore();
};

// Gojo: estelas que salen del centro y dos esferas que chocan en violeta.
export function crearVacio(w, h, foco) {
  const cx = w * foco.x;
  const cy = h * foco.y;
  const radio = Math.hypot(w, h) * 0.62;
  const azar = azarFijo(71);
  const colores = ['#dfeeff', '#8fb8ff', '#b48bff', '#ffffff'];
  const estelas = Array.from({ length: 170 }, () => ({
    a: azar() * PI2, v: 0.35 + azar() * 0.8, f: azar(), g: 0.4 + azar() * 1.5, c: colores[Math.floor(azar() * 4)],
  }));
  const fondo = capa(w, h, (ctx) => {
    ctx.fillStyle = halo(ctx, cx, cy, 0, radio * 1.1, [
      [0, '#4a2bb0'],
      [0.28, '#23136b'],
      [0.65, '#0d0730'],
      [1, '#050410'],
    ]);
    ctx.fillRect(0, 0, w, h);
  });

  const esfera = (ctx, x, y, r, color, nucleo) => {
    ctx.fillStyle = halo(ctx, x, y, 0, r * 3.4, [
      [0, nucleo],
      [0.16, color],
      [0.42, `${color}55`],
      [1, `${color}00`],
    ]);
    ctx.fillRect(x - r * 3.4, y - r * 3.4, r * 6.8, r * 6.8);
  };

  return (ctx, t, e) => {
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';
    ctx.drawImage(fondo, 0, 0);
    ctx.globalCompositeOperation = 'lighter';

    const acelera = frenar(tramo(e, 0, 0.75)) * 2.6;
    ctx.lineCap = 'round';
    estelas.forEach((s) => {
      const fase = (s.f + (t * 0.16 + acelera) * s.v) % 1;
      const r0 = fase ** 1.7 * radio;
      const r1 = r0 + radio * (0.03 + fase * 0.13) * (e < 1 ? 1.6 : 1);
      ctx.globalAlpha = Math.sin(fase * Math.PI) * 0.62;
      ctx.strokeStyle = s.c;
      ctx.lineWidth = (s.g * h) / 620;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(s.a) * r0, cy + Math.sin(s.a) * r0);
      ctx.lineTo(cx + Math.cos(s.a) * r1, cy + Math.sin(s.a) * r1);
      ctx.stroke();
    });

    // Resplandor violeta que queda tras el choque.
    ctx.globalAlpha = tramo(e, GOLPE, GOLPE + 0.08) * (0.72 + Math.sin(t * 1.7) * 0.08);
    ctx.fillStyle = halo(ctx, cx, cy, 0, h * 0.72, [
      [0, '#c89bff'],
      [0.3, '#8b3dfa'],
      [1, 'rgba(70, 20, 160, 0)'],
    ]);
    ctx.fillRect(0, 0, w, h);

    ctx.globalAlpha = 1;
    if (e < GOLPE) {
      const junta = tramo(e, 0.04, GOLPE) ** 2.2;
      const lado = mezcla(Math.min(w * 0.42, h * 0.75), 0, junta);
      const alza = Math.sin(junta * Math.PI) * h * 0.1;
      const r = h * mezcla(0.05, 0.085, junta);
      esfera(ctx, cx - lado, cy + alza, r, '#2f8dff', '#e6f3ff');
      esfera(ctx, cx + lado, cy - alza, r, '#ff3347', '#ffe9ea');
    } else {
      const giro = t * 0.55;
      const lejos = Math.min(w * 0.4, h * 0.62);
      ctx.globalAlpha = tramo(e, 0.6, 1);
      esfera(ctx, cx + Math.cos(giro) * lejos, cy + Math.sin(giro) * h * 0.16, h * 0.028, '#2f8dff', '#e6f3ff');
      esfera(ctx, cx - Math.cos(giro) * lejos, cy - Math.sin(giro) * h * 0.16, h * 0.028, '#ff3347', '#ffe9ea');
    }
    destello(ctx, w, h, cx, cy, e, '#a55cff');
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';
  };
}

// Higuruma: una sala a oscuras, focos cenitales y una balanza que se inclina.
export function crearTribunal(w, h, foco) {
  const cx = w * foco.x;
  const cy = h * foco.y;
  const fondo = capa(w, h, (ctx) => {
    ctx.fillStyle = degradado(ctx, 0, 0, 0, h, [
      [0, '#17110a'],
      [0.55, '#0c0908'],
      [1, '#040304'],
    ]);
    ctx.fillRect(0, 0, w, h);
    // Columnas al fondo, apenas insinuadas.
    for (let i = -6; i <= 6; i += 1) {
      const x = cx + i * h * 0.27;
      const ancho = h * 0.11;
      ctx.fillStyle = degradado(ctx, x - ancho / 2, 0, x + ancho / 2, 0, [
        [0, 'rgba(255, 205, 120, 0)'],
        [0.35, 'rgba(255, 205, 120, 0.075)'],
        [1, 'rgba(0, 0, 0, 0.25)'],
      ]);
      ctx.fillRect(x - ancho / 2, 0, ancho, h);
    }
  });

  const balanza = (ctx, inclinacion, alfa) => {
    const brazo = Math.min(h * 0.62, w * 0.44);
    const y0 = h * 0.17;
    ctx.save();
    ctx.globalAlpha = alfa;
    ctx.strokeStyle = '#d9a441';
    ctx.fillStyle = '#d9a441';
    ctx.lineWidth = Math.max(1.5, h / 210);
    ctx.beginPath();
    ctx.moveTo(cx, y0 - h * 0.06);
    ctx.lineTo(cx, h);
    ctx.stroke();
    const dx = Math.cos(inclinacion) * brazo;
    const dy = Math.sin(inclinacion) * brazo;
    ctx.lineWidth *= 1.7;
    ctx.beginPath();
    ctx.moveTo(cx - dx, y0 - dy);
    ctx.quadraticCurveTo(cx, y0 - h * 0.045, cx + dx, y0 + dy);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(cx, y0 - h * 0.035, h * 0.018, 0, PI2);
    ctx.fill();
    ctx.lineWidth /= 2.4;
    [[cx - dx, y0 - dy], [cx + dx, y0 + dy]].forEach(([x, y]) => {
      const plato = h * 0.13;
      const baja = h * 0.34;
      ctx.beginPath();
      ctx.moveTo(x - plato, y + baja);
      ctx.lineTo(x, y);
      ctx.lineTo(x + plato, y + baja);
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(x, y + baja, plato, h * 0.05, 0, 0, Math.PI);
      ctx.fill();
    });
    ctx.restore();
  };

  return (ctx, t, e) => {
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';
    // El mazazo sacude la sala un instante.
    const sacudida = e >= GOLPE ? (1 - tramo(e, GOLPE, GOLPE + 0.14)) * h * 0.014 : 0;
    ctx.save();
    ctx.translate(Math.sin(t * 90) * sacudida, Math.cos(t * 77) * sacudida);
    ctx.drawImage(fondo, 0, 0);

    ctx.globalCompositeOperation = 'lighter';
    const luz = 0.25 + tramo(e, GOLPE, GOLPE + 0.05) * 0.75;
    [-0.62, 0, 0.62].forEach((lado, i) => {
      const x = cx + lado * h;
      const ancho = h * (i === 1 ? 0.5 : 0.26);
      ctx.globalAlpha = luz * (i === 1 ? 0.5 : 0.26) * (0.92 + Math.sin(t * 0.8 + i * 2) * 0.08);
      ctx.fillStyle = degradado(ctx, 0, 0, 0, h, [
        [0, 'rgba(255, 206, 120, 0.75)'],
        [1, 'rgba(255, 180, 80, 0)'],
      ]);
      ctx.beginPath();
      ctx.moveTo(x - ancho * 0.12, 0);
      ctx.lineTo(x + ancho * 0.12, 0);
      ctx.lineTo(x + ancho, h);
      ctx.lineTo(x - ancho, h);
      ctx.fill();
    });
    ctx.globalCompositeOperation = 'source-over';

    const golpe = e >= GOLPE ? Math.exp(-tramo(e, GOLPE, 1) * 5) * 0.2 : 0;
    balanza(ctx, Math.sin(t * 0.7) * 0.05 + golpe * Math.cos(t * 7), 0.18 + tramo(e, GOLPE, GOLPE + 0.1) * 0.5);

    // Onda del mazazo a ras de suelo.
    const onda = tramo(e, GOLPE, GOLPE + 0.3);
    if (onda > 0 && onda < 1) {
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = (1 - onda) ** 1.5;
      ctx.strokeStyle = '#ffd98a';
      ctx.lineWidth = h * 0.02 * (1 - onda) + 1;
      ctx.beginPath();
      ctx.ellipse(cx, h * 0.86, frenar(onda) * w * 0.8, frenar(onda) * h * 0.2, 0, 0, PI2);
      ctx.stroke();
    }
    ctx.restore();
    pavesas(ctx, w, h, t, 34, '#ffcf7a', h / 330);
    destello(ctx, w, h, cx, cy, e, '#ffbf4d');
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';
  };
}

// Nanami: última luz de la tarde entre persianas y una regla de diez marcas que
// se corta por la séptima.
export function crearSieteTres(w, h, foco) {
  const cx = w * foco.x;
  const cy = h * foco.y;
  const largo = Math.hypot(w, h) * 1.1;
  const angulo = -0.42;
  const fondo = capa(w, h, (ctx) => {
    ctx.fillStyle = degradado(ctx, 0, 0, w, h, [
      [0, '#0c1d24'],
      [0.5, '#12303a'],
      [1, '#080f14'],
    ]);
    ctx.fillRect(0, 0, w, h);
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(-0.16);
    for (let i = -14; i <= 14; i += 1) {
      ctx.fillStyle = degradado(ctx, -w, 0, w, 0, [
        [0, 'rgba(240, 178, 72, 0)'],
        [0.5, `rgba(240, 178, 72, ${0.2 - Math.abs(i) * 0.011})`],
        [1, 'rgba(240, 178, 72, 0)'],
      ]);
      ctx.fillRect(-w, i * h * 0.085, w * 2, h * 0.04);
    }
    ctx.restore();
  });

  return (ctx, t, e) => {
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';
    ctx.drawImage(fondo, 0, 0);
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = 0.5 + Math.sin(t * 0.9) * 0.06;
    ctx.fillStyle = halo(ctx, cx, cy, 0, h * 0.85, [
      [0, 'rgba(236, 190, 96, 0.75)'],
      [1, 'rgba(236, 190, 96, 0)'],
    ]);
    ctx.fillRect(0, 0, w, h);

    // Regla de diez tramos en diagonal; el corte cae siempre en el siete.
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(angulo);
    const regla = Math.min(w * 0.94, h * 1.5);
    const trazada = frenar(tramo(e, 0.03, 0.3));
    const x0 = -regla / 2;
    const corte = x0 + regla * 0.7;
    ctx.globalAlpha = 0.9;
    ctx.strokeStyle = '#f7e2a8';
    ctx.lineWidth = Math.max(1.5, h / 260);
    ctx.beginPath();
    ctx.moveTo(x0, 0);
    ctx.lineTo(x0 + regla * trazada, 0);
    ctx.stroke();
    for (let i = 0; i <= 10; i += 1) {
      if (i / 10 > trazada) break;
      const alto = h * (i === 7 ? 0.06 : 0.026);
      ctx.beginPath();
      ctx.moveTo(x0 + (regla * i) / 10, -alto);
      ctx.lineTo(x0 + (regla * i) / 10, alto);
      ctx.stroke();
    }
    // Punto débil: late antes del golpe y queda encendido después.
    const latido = e < GOLPE ? tramo(e, 0.24, GOLPE) : 0.55 + Math.sin(t * 2.4) * 0.12;
    ctx.globalAlpha = latido;
    ctx.fillStyle = halo(ctx, corte, 0, 0, h * 0.16, [
      [0, '#ffffff'],
      [0.18, '#ffd35c'],
      [1, 'rgba(255, 170, 40, 0)'],
    ]);
    ctx.fillRect(corte - h * 0.16, -h * 0.16, h * 0.32, h * 0.32);
    // Tajo perpendicular.
    const tajo = tramo(e, GOLPE - 0.03, GOLPE + 0.05);
    if (tajo > 0) {
      const queda = e < 1 ? 1 - tramo(e, GOLPE + 0.1, 0.95) * 0.75 : 0.25;
      ctx.globalAlpha = queda;
      ctx.fillStyle = '#fff6d8';
      const y = mezcla(-largo, largo, tajo);
      const g = h * 0.011 * queda;
      ctx.beginPath();
      ctx.moveTo(corte + h * 0.1, -largo);
      ctx.lineTo(corte + g, 0);
      ctx.lineTo(corte - h * 0.1 * (y / largo), y);
      ctx.lineTo(corte - g, 0);
      ctx.fill();
    }
    ctx.restore();
    pavesas(ctx, w, h, t, 22, '#ffd987', h / 380);
    destello(ctx, w, h, cx + Math.cos(angulo) * regla * 0.2, cy + Math.sin(angulo) * regla * 0.2, e, '#ffc24a');
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';
  };
}
