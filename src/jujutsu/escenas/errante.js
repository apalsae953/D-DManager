import { PI2, azarFijo, capa, crearSellos, degradado, frenar, halo, mezcla, pavesas, pintarSello, tramo } from './utiles.js';

// «El Errante»: un exorcista con sombrero de paja, bastón de anillas y una
// bufanda roja al viento, a contraluz de una luna de eclipse. Sus sellos orbitan
// alrededor. Personaje y composición propios.

const TINTA = '#07050b';

function pintarLuna(r) {
  return capa(r * 2, r * 2, (ctx) => {
    const azar = azarFijo(2024);
    ctx.beginPath();
    ctx.arc(r, r, r - 1, 0, PI2);
    ctx.clip();
    ctx.fillStyle = halo(ctx, r * 1.12, r * 1.3, r * 0.1, r * 1.65, [
      [0, '#ffcf8f'],
      [0.32, '#f0713c'],
      [0.62, '#b8232f'],
      [1, '#3f0a1c'],
    ]);
    ctx.fillRect(0, 0, r * 2, r * 2);
    for (let i = 0; i < 46; i += 1) {
      const a = azar() * PI2;
      const d = Math.sqrt(azar()) * r;
      const x = r + Math.cos(a) * d;
      const y = r + Math.sin(a) * d;
      const rr = r * (0.03 + azar() ** 3 * 0.26);
      ctx.fillStyle = halo(ctx, x, y, 0, rr, [
        [0, `rgba(74, 8, 24, ${0.1 + azar() * 0.22})`],
        [0.75, 'rgba(74, 8, 24, 0.1)'],
        [1, 'rgba(74, 8, 24, 0)'],
      ]);
      ctx.fillRect(x - rr, y - rr, rr * 2, rr * 2);
    }
    // Sombra de la Tierra entrando por arriba a la izquierda.
    ctx.fillStyle = halo(ctx, r * 0.35, r * 0.2, r * 0.45, r * 1.5, [
      [0, 'rgba(12, 4, 16, 0.92)'],
      [0.55, 'rgba(20, 4, 18, 0.45)'],
      [1, 'rgba(20, 4, 18, 0)'],
    ]);
    ctx.fillRect(0, 0, r * 2, r * 2);
  });
}

function pintarCordillera(w, h, base, altura, color, semilla) {
  return capa(w, h, (ctx) => {
    const azar = azarFijo(semilla);
    const fases = [azar() * 6, azar() * 6, azar() * 6];
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(0, h);
    for (let x = 0; x <= w; x += Math.max(2, w / 260)) {
      const n = x / h;
      const y = Math.sin(n * 2.1 + fases[0]) * 0.5 + Math.sin(n * 5.3 + fases[1]) * 0.28 + Math.abs(Math.sin(n * 11 + fases[2])) * 0.16;
      ctx.lineTo(x, base - y * altura);
    }
    ctx.lineTo(w, h);
    ctx.closePath();
    ctx.fill();
  });
}

// La figura se dibuja con altura 1 y el origen en los pies; el viento mueve la
// capa y la bufanda en cada fotograma.
function pintarFigura(ctx, x, y, alto, t) {
  const viento = (desfase, fuerza) => Math.sin(t * 1.9 + desfase) * fuerza;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(alto, alto);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  // Bufanda: el único color de la silueta. Las dos colas acaban en pico.
  for (let cola = 1; cola >= 0; cola -= 1) {
    const largo = 0.72 - cola * 0.2;
    const puntos = Array.from({ length: 19 }, (_, i) => {
      const p = i / 18;
      return [0.02 + p * largo, -0.775 + cola * 0.025 - p * (0.13 - cola * 0.05) + Math.sin(p * 7.5 - t * 3.4 + cola) * 0.055 * p, 0.036 * Math.sin(Math.min(1, (1 - p) * 2.4) * Math.PI * 0.5)];
    });
    ctx.fillStyle = cola ? '#7d1220' : '#c8202e';
    ctx.beginPath();
    puntos.forEach(([px, py, g], i) => (i ? ctx.lineTo(px, py - g) : ctx.moveTo(px, py - g)));
    [...puntos].reverse().forEach(([px, py, g]) => ctx.lineTo(px, py + g));
    ctx.closePath();
    ctx.fill();
  }

  ctx.fillStyle = TINTA;
  ctx.strokeStyle = TINTA;

  // Piernas y sandalias
  ctx.beginPath();
  ctx.moveTo(-0.1, -0.36);
  ctx.lineTo(-0.115, -0.03);
  ctx.lineTo(-0.16, 0.005);
  ctx.lineTo(-0.045, 0.005);
  ctx.lineTo(0, -0.27);
  ctx.lineTo(0.06, 0.005);
  ctx.lineTo(0.165, 0.005);
  ctx.lineTo(0.115, -0.035);
  ctx.lineTo(0.12, -0.36);
  ctx.closePath();
  ctx.fill();

  // Capa: ceñida al hombro izquierdo y abierta por el viento hacia la derecha,
  // con el bajo hecho jirones.
  ctx.beginPath();
  ctx.moveTo(-0.045, -0.82);
  ctx.quadraticCurveTo(-0.125, -0.785, -0.145, -0.69);
  ctx.quadraticCurveTo(-0.16, -0.48, -0.175 + viento(0, 0.006), -0.19);
  const bajo = [
    [-0.13, -0.24], [-0.105, -0.15], [-0.055, -0.225], [-0.01, -0.13], [0.045, -0.215], [0.11, -0.12], [0.15, -0.215],
    [0.25, -0.14], [0.27, -0.24], [0.385, -0.195], [0.365, -0.285], [0.5, -0.27], [0.44, -0.345], [0.575, -0.375],
  ];
  bajo.forEach(([bx, by], i) => {
    const p = i / bajo.length;
    ctx.lineTo(bx + viento(p * 4, 0.03) * p, by + viento(p * 5 + 1, 0.032) * p);
  });
  ctx.bezierCurveTo(0.4 + viento(2, 0.02), -0.43, 0.23 + viento(1, 0.01), -0.52, 0.155, -0.7);
  ctx.quadraticCurveTo(0.125, -0.785, 0.045, -0.82);
  ctx.closePath();
  ctx.fill();

  // Cabeza en sombra y sombrero de paja
  ctx.beginPath();
  ctx.ellipse(0, -0.845, 0.055, 0.065, 0, 0, PI2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(0.005, -1.02);
  ctx.quadraticCurveTo(0.1, -0.95, 0.275, -0.868);
  ctx.quadraticCurveTo(0, -0.815, -0.265, -0.868);
  ctx.quadraticCurveTo(-0.09, -0.95, 0.005, -1.02);
  ctx.closePath();
  ctx.fill();
  // Filo de luz de la luna sobre el ala y el hombro
  ctx.strokeStyle = 'rgba(255, 168, 104, 0.55)';
  ctx.lineWidth = 0.006;
  ctx.beginPath();
  ctx.moveTo(0.02, -1.01);
  ctx.quadraticCurveTo(0.11, -0.948, 0.27, -0.87);
  ctx.moveTo(0.095, -0.785);
  ctx.quadraticCurveTo(0.14, -0.755, 0.165, -0.67);
  ctx.bezierCurveTo(0.235, -0.53, 0.36, -0.45, 0.5, -0.4);
  ctx.stroke();

  // Brazo y bastón de anillas
  ctx.strokeStyle = TINTA;
  ctx.lineWidth = 0.06;
  ctx.beginPath();
  ctx.moveTo(-0.13, -0.68);
  ctx.quadraticCurveTo(-0.24, -0.6, -0.285, -0.555);
  ctx.stroke();
  ctx.lineWidth = 0.017;
  ctx.beginPath();
  ctx.moveTo(-0.3, 0.01);
  ctx.lineTo(-0.285, -1.12);
  ctx.stroke();
  ctx.strokeStyle = '#e9b765';
  ctx.lineWidth = 0.012;
  ctx.beginPath();
  ctx.ellipse(-0.284, -1.18, 0.042, 0.06, 0, 0, PI2);
  ctx.stroke();
  ctx.lineWidth = 0.007;
  for (let i = 0; i < 4; i += 1) {
    const lado = i < 2 ? -1 : 1;
    ctx.beginPath();
    ctx.ellipse(-0.284 + lado * (0.04 + (i % 2) * 0.012), -1.155 + (i % 2) * 0.035 + viento(i, 0.004), 0.016, 0.022, lado * 0.3 + viento(i, 0.2), 0, PI2);
    ctx.stroke();
  }
  ctx.restore();
}

export function crearErrante(w, h, foco) {
  const r = Math.min(h * 0.36, w * 0.4);
  const cx = w * foco.x;
  const cy = h * foco.y;
  const suelo = Math.min(h * 0.93, cy + r * 1.02);
  const altoFigura = r * 1.28;
  const azar = azarFijo(77);

  const cielo = capa(w, h, (ctx) => {
    ctx.fillStyle = degradado(ctx, 0, 0, 0, h, [
      [0, '#05040b'],
      [0.45, '#150b26'],
      [0.8, '#3b1030'],
      [1, '#5b1526'],
    ]);
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 90; i += 1) {
      ctx.fillStyle = `rgba(255, 236, 214, ${0.1 + azar() * 0.45})`;
      const lado = Math.max(1, (h / 900) * (0.6 + azar() * 1.6));
      ctx.fillRect(azar() * w, azar() * h * 0.6, lado, lado);
    }
  });
  const luna = pintarLuna(r);
  const lejos = pintarCordillera(w, h, suelo - r * 0.05, r * 0.3, 'rgba(48, 14, 40, 0.92)', 5);
  const cerca = pintarCordillera(w, h, suelo + r * 0.1, r * 0.12, TINTA, 23);
  const sellos = crearSellos();

  // Bandas de niebla planas y de puntas redondas, como en los biombos.
  const bandas = Array.from({ length: 6 }, () => ({
    x: azar(), y: mezcla(-0.75, 0.75, azar()), largo: 0.7 + azar() * 1.3, grosor: 0.035 + azar() * 0.05, v: 0.01 + azar() * 0.018,
  }));
  const orbitas = Array.from({ length: 16 }, (_, i) => ({
    fase: (i / 16) * PI2 + azar() * 0.2, radio: 1.12 + (i % 3) * 0.2, altura: mezcla(-0.35, 0.28, azar()), giro: mezcla(-0.35, 0.35, azar()), v: 0.2 + (i % 3) * 0.035, sello: i % 6,
  }));
  const briznas = Array.from({ length: 110 }, () => ({ x: azar(), alto: 0.12 + azar() * 0.25, inclina: 0.05 + azar() * 0.16, fase: azar() * 6 }));

  return (ctx, t, p) => {
    const salida = frenar(tramo(p, 0.02, 0.5));
    const yLuna = cy + (1 - salida) * r * 0.75;
    ctx.globalAlpha = 1;
    ctx.drawImage(cielo, 0, 0);

    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = salida * (0.9 + Math.sin(t * 0.9) * 0.1);
    ctx.fillStyle = halo(ctx, cx, yLuna, r * 0.85, r * 2.5, [
      [0, 'rgba(255, 110, 60, 0.42)'],
      [0.3, 'rgba(190, 34, 60, 0.2)'],
      [1, 'rgba(90, 20, 90, 0)'],
    ]);
    ctx.fillRect(0, 0, w, h);
    ctx.restore();
    ctx.globalAlpha = mezcla(0.15, 1, salida);
    ctx.drawImage(luna, cx - r, yLuna - r);

    ctx.lineCap = 'round';
    bandas.forEach((b) => {
      const largo = b.largo * r;
      const x = ((((b.x + t * b.v) % 1) + 1) % 1) * (w + largo * 2) - largo;
      ctx.globalAlpha = 0.5;
      ctx.strokeStyle = '#1a0a1e';
      ctx.lineWidth = b.grosor * r;
      ctx.beginPath();
      ctx.moveTo(x - largo / 2, cy + b.y * r);
      ctx.lineTo(x + largo / 2, cy + b.y * r);
      ctx.stroke();
    });
    ctx.globalAlpha = 1;
    ctx.drawImage(lejos, 0, 0);

    // Los sellos llegan desde fuera de plano y se quedan en órbita: la mitad de
    // atrás se pinta antes que la figura y la de delante, después.
    const llegada = frenar(tramo(p, 0.2, 0.75));
    const pintarOrbita = (delante) =>
      orbitas.forEach((o) => {
        const a = o.fase + t * o.v + (1 - llegada) * 2.4;
        const fondo = Math.sin(a);
        if (fondo > 0 !== delante) return;
        const radio = r * o.radio * mezcla(3.4, 1, llegada);
        const alto = r * 0.23 * (1 + fondo * 0.32);
        pintarSello(
          ctx, sellos[o.sello],
          cx + Math.cos(a) * radio,
          suelo - altoFigura * 0.55 + o.altura * r + fondo * r * 0.2 + Math.sin(t * 1.3 + o.fase) * r * 0.03,
          alto, o.giro + Math.sin(t + o.fase) * 0.1, a * 1.4,
          llegada * (delante ? 1 : 0.62)
        );
      });

    pintarOrbita(false);
    ctx.globalAlpha = 1;
    pintarFigura(ctx, cx, suelo + r * 0.03, altoFigura, t);
    ctx.drawImage(cerca, 0, 0);
    ctx.strokeStyle = TINTA;
    ctx.lineWidth = Math.max(1, r * 0.007);
    ctx.beginPath();
    briznas.forEach((b) => {
      const x = b.x * w;
      const alto = b.alto * r;
      const vaiven = (b.inclina + Math.sin(t * 1.5 + b.fase + b.x * 5) * 0.05) * r;
      ctx.moveTo(x, suelo + r * 0.16);
      ctx.quadraticCurveTo(x, suelo + r * 0.1 - alto * 0.6, x + vaiven, suelo + r * 0.1 - alto);
    });
    ctx.stroke();
    ctx.fillStyle = TINTA;
    ctx.fillRect(0, suelo + r * 0.14, w, h);
    pintarOrbita(true);
    pavesas(ctx, w, h, t, 34, '#ff9a55', r * 0.008);
  };
}
