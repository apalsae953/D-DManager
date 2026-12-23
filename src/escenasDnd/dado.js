import { PI2, azarFijo, capa, degradado, frenar, halo, mezcla, pavesas, tramo } from '../jujutsu/escenas/utiles.js';

// «Veinte natural»: un d20 de cristal rojo cae girando sobre un círculo de runas
// y se queda en el 20. El dado es un icosaedro de verdad, proyectado a mano.

const AUREA = (1 + Math.sqrt(5)) / 2;
const CAIDA = 0.42; // momento de la entrada en que toca la mesa

const menos = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const punto = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cruz = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const unitario = (a) => a.map((x) => x / Math.hypot(...a));
const centroDe = (puntos) => [0, 1, 2].map((i) => puntos.reduce((s, p) => s + p[i], 0) / puntos.length);

// Vértices y caras ya colocados en la postura final: el 20 de frente y derecho.
function crearCuerpo() {
  const crudos = [];
  [-1, 1].forEach((a) => [-1, 1].forEach((b) => crudos.push([0, a, b * AUREA], [b * AUREA, 0, a], [a, b * AUREA, 0])));
  const radio = Math.hypot(1, AUREA);
  const caras = [];
  for (let i = 0; i < 12; i += 1)
    for (let j = i + 1; j < 12; j += 1)
      for (let k = j + 1; k < 12; k += 1)
        if ([[i, j], [j, k], [i, k]].every(([p, q]) => Math.abs(Math.hypot(...menos(crudos[p], crudos[q])) - 2) < 1e-6)) caras.push([i, j, k]);

  const frente = caras[0].map((i) => crudos[i]);
  const z = unitario(centroDe(frente));
  const y = unitario(menos(frente[0], centroDe(frente)));
  const x = cruz(y, z);
  const vertices = crudos.map((v) => [punto(v, x) / radio, punto(v, y) / radio, punto(v, z) / radio]);

  // Vecindad de un d20 real: el 20 toca al 2, el 8 y el 14, y las caras
  // opuestas suman 21.
  const comunes = (a, b) => a.filter((i) => b.includes(i)).length;
  const numeros = new Map([[0, 20]]);
  const vecinas = (n) => caras.map((_, i) => i).filter((i) => comunes(caras[i], caras[n]) === 2);
  vecinas(0).forEach((v, i) => {
    numeros.set(v, [2, 8, 14][i]);
    vecinas(v).filter((o) => o !== 0).forEach((o, k) => numeros.set(o, [[12, 18], [10, 16], [4, 6]][i][k]));
  });
  const normal = (i) => unitario(centroDe(caras[i].map((q) => vertices[q])));
  [...numeros].forEach(([i, n]) => numeros.set(caras.findIndex((_, j) => punto(normal(i), normal(j)) < -0.999), 21 - n));

  return {
    vertices,
    // Cada número apunta al vértice más alto de su cara, para que se lea derecho.
    caras: caras.map((indices, i) => ({ numero: numeros.get(i), indices: [...indices].sort((a, b) => vertices[b][1] - vertices[a][1]) })),
  };
}

function girar([x, y, z], [ax, ay, az]) {
  let [a, b] = [y * Math.cos(ax) - z * Math.sin(ax), y * Math.sin(ax) + z * Math.cos(ax)];
  y = a;
  z = b;
  [a, b] = [x * Math.cos(ay) + z * Math.sin(ay), -x * Math.sin(ay) + z * Math.cos(ay)];
  x = a;
  z = b;
  return [x * Math.cos(az) - y * Math.sin(az), x * Math.sin(az) + y * Math.cos(az), z];
}

const LUZ = unitario([-0.45, 0.62, 0.64]);
const tono = (k) => {
  // De la sombra al brillo pasando por el rojo de la casa.
  const [a, b, t] = k < 0.55 ? [[26, 4, 8], [138, 22, 32], k / 0.55] : [[138, 22, 32], [246, 112, 104], (k - 0.55) / 0.45];
  return `rgb(${a.map((v, i) => Math.round(mezcla(v, b[i], t))).join()})`;
};

function pintarDado(ctx, cuerpo, x, y, r, giro, brillo) {
  const v = cuerpo.vertices.map((p) => {
    const [px, py, pz] = girar(p, giro);
    const f = r / (1 - pz * 0.16);
    return { x: x + px * f, y: y - py * f, p: [px, py, pz] };
  });
  ctx.lineJoin = 'round';
  cuerpo.caras.forEach(({ numero, indices }) => {
    const [a, b, c] = indices.map((i) => v[i]);
    const centro = centroDe([a.p, b.p, c.p]);
    const normal = unitario(centro);
    if (normal[2] < 0.12) return;
    const luz = Math.max(0, punto(normal, LUZ));
    const cx = (a.x + b.x + c.x) / 3;
    const cy = (a.y + b.y + c.y) / 3;

    ctx.beginPath();
    ctx.moveTo(a.x, a.y);
    ctx.lineTo(b.x, b.y);
    ctx.lineTo(c.x, c.y);
    ctx.closePath();
    ctx.fillStyle = degradado(ctx, cx - r * 0.42, cy - r * 0.5, cx + r * 0.42, cy + r * 0.5, [
      [0, tono(Math.min(1, luz * 0.95 + 0.12))],
      [0.5, tono(luz * 0.72)],
      [1, tono(luz * 0.4)],
    ]);
    ctx.fill();
    ctx.strokeStyle = `rgba(240, 205, 140, ${0.35 + luz * 0.55})`;
    ctx.lineWidth = Math.max(1, r * 0.014);
    ctx.stroke();

    // El número va en el plano de la cara: se deforma con ella.
    const arriba = [a.x - cx, a.y - cy];
    const lado = [(c.x - b.x) / Math.sqrt(3), (c.y - b.y) / Math.sqrt(3)];
    const signo = Math.sign(lado[0] * -arriba[1] + lado[1] * arriba[0]) || 1;
    const esVeinte = numero === 20;
    ctx.save();
    ctx.transform((lado[0] * signo) / 100, (lado[1] * signo) / 100, -arriba[0] / 100, -arriba[1] / 100, cx, cy);
    ctx.font = `700 ${esVeinte ? 78 : 58}px Cinzel, Georgia, serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    if (esVeinte && brillo > 0) {
      ctx.shadowColor = `rgba(255, 196, 92, ${brillo})`;
      ctx.shadowBlur = r * 0.22 * brillo;
    }
    ctx.fillStyle = esVeinte ? `rgb(255, ${Math.round(mezcla(214, 240, brillo))}, ${Math.round(mezcla(150, 196, brillo))})` : `rgba(240, 210, 150, ${0.45 + luz * 0.5})`;
    ctx.fillText(numero, 0, 6);
    if (numero === 6 || numero === 9) ctx.fillRect(-16, 34, 32, 5);
    ctx.restore();
  });
}

// Runa inventada: palos rectos, como tallada a cuchillo.
function runa(ctx, lado, azar) {
  const m = lado / 2;
  ctx.beginPath();
  ctx.moveTo(-m * 0.3, -m);
  ctx.lineTo(-m * 0.3, m);
  const ramas = 1 + Math.floor(azar() * 3);
  for (let i = 0; i < ramas; i += 1) {
    const alto = mezcla(-m, m * 0.6, azar());
    ctx.moveTo(-m * 0.3, alto);
    ctx.lineTo(m * 0.55, alto + (azar() > 0.5 ? 1 : -1) * m * 0.5);
  }
  if (azar() > 0.5) {
    ctx.moveTo(m * 0.55, -m * 0.7);
    ctx.lineTo(m * 0.55, m * 0.8);
  }
  ctx.stroke();
}

function pintarCirculo(r) {
  return capa(r * 2, r * 2, (ctx) => {
    const azar = azarFijo(3520);
    ctx.translate(r, r);
    ctx.strokeStyle = '#f0c983';
    ctx.lineCap = 'round';
    const aro = (radio, grosor) => {
      ctx.lineWidth = r * grosor;
      ctx.beginPath();
      ctx.arc(0, 0, r * radio, 0, PI2);
      ctx.stroke();
    };
    aro(0.985, 0.006);
    aro(0.955, 0.0025);
    aro(0.8, 0.004);
    ctx.lineWidth = r * 0.008;
    for (let i = 0; i < 20; i += 1) {
      ctx.save();
      ctx.rotate((i / 20) * PI2);
      ctx.translate(0, -r * 0.878);
      runa(ctx, r * 0.088, azar);
      ctx.restore();
    }
    ctx.lineWidth = r * 0.0035;
    for (let s = 0; s < 2; s += 1) {
      ctx.beginPath();
      for (let i = 0; i <= 5; i += 1) {
        const a = ((i * 2) / 5 + s / 10) * PI2 - PI2 / 4;
        ctx[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r * 0.8, Math.sin(a) * r * 0.8);
      }
      ctx.stroke();
    }
  });
}

export function crearDado(w, h, foco) {
  const cuerpo = crearCuerpo();
  const r = Math.min(h * 0.235, w * 0.29);
  const cx = w * foco.x;
  const cy = h * Math.min(foco.y, 0.42);
  const rCirculo = Math.min(h * 0.43, w * 0.62);
  const circulo = pintarCirculo(rCirculo);
  const azar = azarFijo(20);
  const chispas = Array.from({ length: 70 }, () => ({ a: azar() * PI2, v: 0.35 + azar() ** 2 * 1.5, g: 0.4 + azar(), cae: azar() }));
  const mesa = capa(w, h, (ctx) => {
    ctx.fillStyle = halo(ctx, cx, cy, 0, Math.hypot(w, h) * 0.62, [
      [0, '#47141a'],
      [0.38, '#260b10'],
      [1, '#080405'],
    ]);
    ctx.fillRect(0, 0, w, h);
    // Veta de cuero: rasguños casi invisibles que solo asoman junto a la luz.
    for (let i = 0; i < 260; i += 1) {
      const x = azar() * w;
      const y = azar() * h;
      const a = azar() * 0.5 - 0.25;
      const largo = (0.01 + azar() * 0.05) * h;
      ctx.strokeStyle = azar() > 0.5 ? 'rgba(255, 190, 150, 0.035)' : 'rgba(0, 0, 0, 0.16)';
      ctx.lineWidth = Math.max(1, h / 900);
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + Math.cos(a) * largo, y + Math.sin(a) * largo);
      ctx.stroke();
    }
  });

  return (ctx, t, p) => {
    const vuelo = tramo(p, 0, CAIDA);
    const tras = tramo(p, CAIDA, 1);
    const destello = p >= CAIDA ? (1 - tras) ** 3 : 0;
    const reposo = frenar(tramo(p, CAIDA, 0.72));

    ctx.globalAlpha = 1;
    ctx.drawImage(mesa, 0, 0);

    // El círculo se enciende con el golpe y luego gira muy despacio.
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.translate(cx, cy);
    ctx.rotate(t * 0.05);
    ctx.globalAlpha = mezcla(0.05, 0.5 + Math.sin(t * 1.4) * 0.07, reposo) + destello * 0.5;
    const escala = 1 + destello * 0.06;
    ctx.drawImage(circulo, -rCirculo * escala, -rCirculo * escala, rCirculo * 2 * escala, rCirculo * 2 * escala);
    ctx.restore();

    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const rHalo = r * (2.1 + destello * 2.6);
    ctx.fillStyle = halo(ctx, cx, cy, r * 0.3, rHalo, [
      [0, `rgba(255, 168, 82, ${0.3 * reposo + destello * 0.7})`],
      [1, 'rgba(255, 120, 60, 0)'],
    ]);
    ctx.fillRect(cx - rHalo, cy - rHalo, rHalo * 2, rHalo * 2);
    ctx.restore();

    // Cae desde encima de la cámara: grande y movido al principio.
    const lejos = (1 - vuelo) ** 1.6;
    const bote = p >= CAIDA ? Math.abs(Math.sin(tras * Math.PI * 2.5)) * (1 - tras) ** 4 * 0.42 : 0;
    const x = cx + lejos * w * 0.5;
    const y = cy - lejos * h * 0.75 - bote * r;
    const tamano = r * (1 + lejos * 2.4 + bote * 0.16);
    const vueltas = (1 - vuelo) * 2.3 + (p >= CAIDA ? (1 - tras) ** 5 * 0.16 : 0.16);
    const calma = reposo * 0.1;
    const giro = [vueltas * 5.1 + Math.sin(t * 0.8) * calma, vueltas * -3.7 + Math.cos(t * 0.63) * calma * 1.3, vueltas * 2.2];

    ctx.fillStyle = halo(ctx, cx, cy + r * 0.92, 0, r * 1.25, [
      [0, `rgba(0, 0, 0, ${0.62 * mezcla(0.25, 1, vuelo) * (1 - bote)})`],
      [1, 'rgba(0, 0, 0, 0)'],
    ]);
    ctx.save();
    ctx.translate(0, (cy + r * 0.92) * 0.68);
    ctx.scale(1, 0.32);
    ctx.fillRect(cx - r * 1.4, cy + r * 0.92 - r * 1.4, r * 2.8, r * 2.8);
    ctx.restore();
    pintarDado(ctx, cuerpo, x, y, tamano, giro, reposo * (0.75 + Math.sin(t * 2.1) * 0.25));

    if (tras > 0 && tras < 1) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.lineCap = 'round';
      const e = frenar(tras);
      ctx.strokeStyle = `rgba(255, 206, 128, ${(1 - tras) ** 2 * 0.8})`;
      ctx.lineWidth = r * 0.03 * (1 - tras);
      ctx.beginPath();
      ctx.arc(cx, cy, r * (1 + e * 3.4), 0, PI2);
      ctx.stroke();
      chispas.forEach((c) => {
        const d = r * (0.95 + e * c.v * 2.4);
        const largo = r * 0.2 * c.v * (1 - tras);
        const caida = tras ** 2 * r * 0.9 * c.cae;
        ctx.globalAlpha = (1 - tras) ** 1.4;
        ctx.strokeStyle = c.g > 0.9 ? '#fff0c8' : '#ff9a4a';
        ctx.lineWidth = r * 0.012 * c.g;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(c.a) * d, cy + Math.sin(c.a) * d + caida);
        ctx.lineTo(cx + Math.cos(c.a) * (d + largo), cy + Math.sin(c.a) * (d + largo) + caida);
        ctx.stroke();
      });
      ctx.restore();
      ctx.globalAlpha = 1;
    }
    pavesas(ctx, w, h, t, 26, '#ffb266', Math.min(w, h) * 0.0026);
  };
}
