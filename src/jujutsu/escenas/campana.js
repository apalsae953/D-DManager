import { PI2, azarFijo, capa, degradado, frenar, glifo, halo, mezcla, pavesas, tramo } from './utiles.js';

// «La Campana»: una campana de templo y quien la hace sonar. Cada golpe
// enciende los sellos del bronce y lanza ondas doradas sobre el valle.

const CICLO = 3.6; // segundos entre golpes
const PRIMER_GOLPE = 0.95;

const contorno = (ctx, a, h) => {
  ctx.beginPath();
  ctx.moveTo(-a * 0.36, 0);
  ctx.bezierCurveTo(-a * 0.47, h * 0.02, -a * 0.485, h * 0.09, -a * 0.485, h * 0.2);
  ctx.bezierCurveTo(-a * 0.49, h * 0.55, -a * 0.5, h * 0.78, -a * 0.545, h * 0.97);
  ctx.quadraticCurveTo(0, h * 1.035, a * 0.545, h * 0.97);
  ctx.bezierCurveTo(a * 0.5, h * 0.78, a * 0.49, h * 0.55, a * 0.485, h * 0.2);
  ctx.bezierCurveTo(a * 0.485, h * 0.09, a * 0.47, h * 0.02, a * 0.36, 0);
  ctx.quadraticCurveTo(0, -h * 0.05, -a * 0.36, 0);
  ctx.closePath();
};

// Bronce y grabados van en capas distintas: los grabados brillan al sonar.
function pintarBronce(a, h) {
  return capa(a * 1.3, h * 1.3, (ctx) => {
    ctx.translate(a * 0.65, h * 0.2);
    contorno(ctx, a, h);
    ctx.fillStyle = degradado(ctx, -a * 0.52, 0, a * 0.52, 0, [
      [0, '#0c0b0d'],
      [0.16, '#3b2f22'],
      [0.34, '#a37c43'],
      [0.42, '#e8c488'],
      [0.52, '#8d6836'],
      [0.8, '#2e2319'],
      [1, '#0a0809'],
    ]);
    ctx.fill();
    ctx.save();
    ctx.clip();
    ctx.lineWidth = h * 0.008;
    [0.31, 0.33, 0.62, 0.64, 0.87, 0.9].forEach((y) => {
      ctx.strokeStyle = 'rgba(10, 6, 4, 0.7)';
      ctx.beginPath();
      ctx.ellipse(0, h * (y - 0.03), a * 0.53, h * 0.035, 0, 0, Math.PI);
      ctx.stroke();
    });
    for (let fila = 0; fila < 3; fila += 1) {
      for (let col = -4; col <= 4; col += 1) {
        if (!col) continue;
        const x = Math.sin(col * 0.33) * a * 0.485;
        const y = h * (0.1 + fila * 0.07) + Math.cos(col * 0.33) * h * 0.02;
        ctx.fillStyle = 'rgba(8, 5, 4, 0.55)';
        ctx.beginPath();
        ctx.arc(x + a * 0.006, y + a * 0.01, a * 0.02 * Math.cos(col * 0.3), 0, PI2);
        ctx.fill();
        ctx.fillStyle = 'rgba(246, 214, 150, 0.6)';
        ctx.beginPath();
        ctx.arc(x, y, a * 0.013 * Math.cos(col * 0.3), 0, PI2);
        ctx.fill();
      }
    }
    ctx.fillStyle = degradado(ctx, 0, 0, 0, h, [
      [0, 'rgba(5, 8, 16, 0.55)'],
      [0.25, 'rgba(5, 8, 16, 0)'],
      [0.8, 'rgba(5, 8, 16, 0)'],
      [1, 'rgba(5, 8, 16, 0.75)'],
    ]);
    ctx.fillRect(-a, -h * 0.1, a * 2, h * 1.3);
    ctx.restore();
    // Asa
    ctx.strokeStyle = '#5b452a';
    ctx.lineWidth = a * 0.05;
    ctx.beginPath();
    ctx.arc(0, -h * 0.02, a * 0.1, Math.PI, PI2);
    ctx.stroke();
  });
}

function pintarGrabados(a, h) {
  return capa(a * 1.3, h * 1.3, (ctx) => {
    const azar = azarFijo(404);
    ctx.translate(a * 0.65, h * 0.2);
    ctx.fillStyle = '#ffd98a';
    ctx.shadowColor = '#ff9d2e';
    ctx.shadowBlur = a * 0.05;
    for (let col = -3; col <= 3; col += 1) {
      const giro = Math.cos(col * 0.36);
      for (let fila = 0; fila < 3; fila += 1) {
        ctx.save();
        ctx.translate(Math.sin(col * 0.36) * a * 0.5, h * (0.39 + fila * 0.085) + giro * h * 0.012);
        ctx.scale(giro, 1);
        glifo(ctx, 0, 0, a * 0.085, azar);
        ctx.restore();
      }
    }
    ctx.strokeStyle = '#ffd98a';
    ctx.lineWidth = a * 0.008;
    [0.05, 0.075].forEach((r) => {
      ctx.beginPath();
      ctx.arc(0, h * 0.755, a * r, 0, PI2);
      ctx.stroke();
    });
    for (let i = 0; i < 8; i += 1) {
      const g = (i / 8) * PI2;
      ctx.beginPath();
      ctx.ellipse(Math.cos(g) * a * 0.03, h * 0.755 + Math.sin(g) * a * 0.03, a * 0.018, a * 0.008, g, 0, PI2);
      ctx.fill();
    }
  });
}

function pintarCedros(w, h, base, alto, color, semilla) {
  return capa(w, h, (ctx) => {
    const azar = azarFijo(semilla);
    ctx.fillStyle = color;
    ctx.fillRect(0, base - 1, w, h);
    for (let x = -alto * 0.2; x < w + alto * 0.2; x += alto * (0.13 + azar() * 0.16)) {
      const a = alto * (0.5 + azar() * 0.6);
      ctx.beginPath();
      ctx.moveTo(x, base - a);
      for (let i = 1; i <= 7; i += 1) {
        const y = base - a + (a * i) / 7;
        ctx.lineTo(x + a * 0.032 * i, y);
        ctx.lineTo(x + a * 0.018 * i, y - a * 0.014);
      }
      ctx.lineTo(x, base + 2);
      for (let i = 7; i >= 1; i -= 1) {
        const y = base - a + (a * i) / 7;
        ctx.lineTo(x - a * 0.018 * i, y - a * 0.014);
        ctx.lineTo(x - a * 0.032 * i, y);
      }
      ctx.closePath();
      ctx.fill();
    }
  });
}

// La campanera: túnica amplia, moño con horquilla y las dos manos en la cuerda.
function pintarCampanera(ctx, x, y, alto, tiron, t) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(alto, alto);
  ctx.rotate(-0.05 + tiron * 0.16);
  ctx.fillStyle = '#04060c';
  ctx.beginPath();
  ctx.moveTo(-0.06, -0.8);
  ctx.quadraticCurveTo(-0.17, -0.72, -0.17, -0.5);
  ctx.quadraticCurveTo(-0.2, -0.2, -0.28 + Math.sin(t * 1.4) * 0.01, 0);
  ctx.lineTo(0.2, 0);
  ctx.quadraticCurveTo(0.12, -0.3, 0.13, -0.55);
  ctx.quadraticCurveTo(0.14, -0.74, 0.05, -0.8);
  ctx.closePath();
  ctx.fill();
  // Manga y brazos hacia la cuerda
  ctx.beginPath();
  ctx.moveTo(0.02, -0.76);
  ctx.quadraticCurveTo(0.2, -0.78, 0.36, -0.82);
  ctx.lineTo(0.37, -0.76);
  ctx.quadraticCurveTo(0.27, -0.66, 0.21, -0.46);
  ctx.quadraticCurveTo(0.1, -0.52, 0.02, -0.6);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(0.01, -0.885, 0.062, 0.075, 0.1, 0, PI2);
  ctx.ellipse(-0.045, -0.975, 0.042, 0.038, 0, 0, PI2);
  ctx.fill();
  ctx.strokeStyle = '#e9b765';
  ctx.lineWidth = 0.011;
  ctx.beginPath();
  ctx.moveTo(-0.12, -1.0);
  ctx.lineTo(0.035, -0.955);
  ctx.stroke();
  ctx.fillStyle = '#c8202e';
  ctx.beginPath();
  ctx.moveTo(-0.172, -0.52);
  ctx.lineTo(0.128, -0.56);
  ctx.lineTo(0.128, -0.5);
  ctx.lineTo(-0.176, -0.455);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

export function crearCampana(w, h, foco) {
  const alto = Math.min(h * 0.6, w * 0.72);
  const ancho = alto * 0.78;
  const cx = w * foco.x;
  const arriba = h * foco.y - alto * 0.58;
  const suelo = Math.min(h * 0.95, arriba + alto * 1.32);
  const bronce = pintarBronce(ancho, alto);
  const grabados = pintarGrabados(ancho, alto);
  const lejos = pintarCedros(w, h, suelo - alto * 0.04, alto * 0.62, '#0b1a28', 8);
  const cerca = pintarCedros(w, h, suelo + alto * 0.05, alto * 0.34, '#050a12', 31);
  const cielo = capa(w, h, (ctx) => {
    ctx.fillStyle = degradado(ctx, 0, 0, 0, h, [
      [0, '#03060c'],
      [0.55, '#0c1c2c'],
      [1, '#1d3442'],
    ]);
    ctx.fillRect(0, 0, w, h);
  });

  return (ctx, t, p) => {
    const entrada = frenar(tramo(p, 0, 0.35));
    const desde = t - PRIMER_GOLPE;
    const numero = Math.floor(desde / CICLO);
    const eco = desde >= 0 ? desde - numero * CICLO : -1; // segundos desde el último golpe
    const brillo = eco >= 0 ? Math.exp(-eco * 1.15) : 0;
    const balanceo = eco >= 0 ? Math.sin(eco * 5.2) * 0.035 * Math.exp(-eco * 0.8) : 0;
    const hastaGolpe = desde < 0 ? -desde : CICLO - eco;
    // El tronco retrocede con calma, cae de golpe y rebota.
    const tiron = hastaGolpe < 1.5 ? Math.sin(tramo(1.5 - hastaGolpe, 0, 1.18) * Math.PI * 0.5) * (1 - tramo(1.5 - hastaGolpe, 1.18, 1.5) ** 2) : Math.max(0, Math.sin(Math.max(0, eco) * 3)) * 0.18 * Math.exp(-Math.max(0, eco));

    ctx.globalAlpha = 1;
    ctx.drawImage(cielo, 0, 0);
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = 0.25 + brillo * 0.75;
    ctx.fillStyle = halo(ctx, cx, arriba + alto * 0.6, alto * 0.1, alto * 1.5, [
      [0, 'rgba(255, 184, 84, 0.5)'],
      [0.4, 'rgba(196, 112, 40, 0.18)'],
      [1, 'rgba(30, 60, 80, 0)'],
    ]);
    ctx.fillRect(0, 0, w, h);
    ctx.restore();
    ctx.globalAlpha = 1;
    ctx.drawImage(lejos, 0, 0);

    // Ondas del sonido: tres anillos por golpe, de dos golpes a la vez.
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.strokeStyle = '#ffce7a';
    for (let g = 0; g < 2; g += 1) {
      for (let i = 0; i < 3; i += 1) {
        const edad = eco + g * CICLO - i * 0.24;
        if (eco < 0 || edad < 0 || edad > 3.4 || numero - g < 0) continue;
        const q = edad / 3.4;
        ctx.globalAlpha = (1 - q) ** 2 * (0.75 - i * 0.18);
        ctx.lineWidth = alto * mezcla(0.018, 0.002, q);
        ctx.beginPath();
        ctx.ellipse(cx, arriba + alto * 0.78, ancho * (0.5 + frenar(q) * 2.6), alto * (0.14 + frenar(q) * 0.85), 0, 0, PI2);
        ctx.stroke();
      }
    }
    ctx.restore();

    // Viga del campanario
    ctx.fillStyle = '#04060b';
    ctx.fillRect(0, arriba - alto * 0.32, w, alto * 0.12);
    ctx.fillStyle = `rgba(255, 196, 110, ${0.12 + brillo * 0.3})`;
    ctx.fillRect(0, arriba - alto * 0.205, w, Math.max(1, alto * 0.006));

    ctx.save();
    ctx.translate(cx, arriba - alto * 0.2 - (1 - entrada) * alto * 0.25);
    ctx.rotate(balanceo);
    ctx.fillStyle = '#04060b';
    ctx.fillRect(-ancho * 0.028, 0, ancho * 0.056, alto * 0.14);
    ctx.globalAlpha = entrada;
    ctx.drawImage(bronce, -ancho * 0.65, 0);
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = entrada * (0.12 + brillo * 0.88);
    ctx.drawImage(grabados, -ancho * 0.65, 0);
    ctx.restore();

    // Tronco colgado y campanera
    const yTronco = arriba + alto * 0.755;
    const punta = cx - ancho * 0.52 - tiron * ancho * 0.42;
    const largo = ancho * 0.56;
    ctx.globalAlpha = entrada;
    ctx.strokeStyle = '#04060b';
    ctx.lineWidth = Math.max(1, alto * 0.009);
    ctx.beginPath();
    [0.22, 0.78].forEach((q) => {
      ctx.moveTo(cx - ancho * 0.52 - largo * q, arriba - alto * 0.22);
      ctx.lineTo(punta - largo * q, yTronco);
    });
    ctx.stroke();
    ctx.lineCap = 'butt';
    ctx.strokeStyle = degradado(ctx, 0, yTronco - alto * 0.035, 0, yTronco + alto * 0.035, [
      [0, '#6e5233'],
      [0.35, '#3a2a1b'],
      [1, '#0b0806'],
    ]);
    ctx.lineWidth = alto * 0.07;
    ctx.beginPath();
    ctx.moveTo(punta - largo, yTronco);
    ctx.lineTo(punta, yTronco);
    ctx.stroke();
    ctx.globalAlpha = 1;
    ctx.drawImage(cerca, 0, 0);
    ctx.globalAlpha = entrada;
    pintarCampanera(ctx, punta - largo - alto * 0.17, suelo + alto * 0.04, alto * 0.52, -tiron, t);
    ctx.globalAlpha = 1;
    pavesas(ctx, w, h, t, 30, brillo > 0.3 ? '#ffd590' : '#b08a58', alto * 0.005);
  };
}
