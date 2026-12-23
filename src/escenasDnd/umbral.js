import { PI2, azarFijo, capa, degradado, frenar, halo, mezcla, pavesas, tramo } from '../jujutsu/escenas/utiles.js';
import { HEROES, palo, trazo } from './figuras.js';

// «El umbral»: cuatro aventureros a contraluz ante una puerta de piedra que se
// abre. Todo sale de una sola luz: la que hay al otro lado.

const TINTA = '#0a0405';

function pintarMuro(w, h, cx, suelo, arco) {
  return capa(w, h, (ctx) => {
    const azar = azarFijo(1974);
    ctx.fillStyle = '#0d0708';
    ctx.fillRect(0, 0, w, h);
    const alto = arco.alto * 0.105;
    for (let y = suelo, fila = 0; y > -alto; y -= alto, fila += 1) {
      for (let x = -azar() * alto * 2 - (fila % 2) * alto; x < w; ) {
        const largo = alto * (1.5 + azar() * 1.3);
        const v = 0.7 + azar() * 0.6;
        ctx.fillStyle = `rgb(${Math.round(46 * v)}, ${Math.round(30 * v)}, ${Math.round(28 * v)})`;
        ctx.beginPath();
        ctx.roundRect(x + alto * 0.03, y - alto * 0.97, largo - alto * 0.06, alto * 0.94, alto * 0.09);
        ctx.fill();
        ctx.fillStyle = 'rgba(255, 200, 160, 0.05)';
        ctx.fillRect(x + alto * 0.08, y - alto * 0.95, largo - alto * 0.16, alto * 0.05);
        if (azar() > 0.7) {
          ctx.strokeStyle = 'rgba(0, 0, 0, 0.4)';
          ctx.lineWidth = Math.max(1, alto * 0.02);
          ctx.beginPath();
          const gx = x + largo * azar();
          ctx.moveTo(gx, y - alto * 0.9);
          ctx.lineTo(gx + (azar() - 0.5) * alto * 0.5, y - alto * 0.5);
          ctx.lineTo(gx + (azar() - 0.5) * alto * 0.7, y - alto * 0.15);
          ctx.stroke();
        }
        x += largo;
      }
    }
    // Dovelas del arco: piedras en cuña alrededor del hueco.
    const { medio, arranque } = arco;
    const grueso = medio * 0.24;
    const piedra = (puntos, v) => {
      ctx.fillStyle = `rgb(${Math.round(74 * v)}, ${Math.round(50 * v)}, ${Math.round(42 * v)})`;
      ctx.strokeStyle = '#0b0506';
      ctx.lineWidth = Math.max(1, medio * 0.02);
      ctx.beginPath();
      puntos.forEach(([x, y], i) => ctx[i ? 'lineTo' : 'moveTo'](x, y));
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    };
    const n = 13;
    for (let i = 0; i < n; i += 1) {
      const [a0, a1] = [Math.PI + (i / n) * Math.PI, Math.PI + ((i + 1) / n) * Math.PI];
      const clave = i === (n - 1) / 2 ? 1.35 : 1;
      const q = (a, r) => [cx + Math.cos(a) * r, suelo - arranque + Math.sin(a) * r];
      piedra([q(a0, medio), q(a1, medio), q(a1, medio + grueso * clave), q(a0, medio + grueso * clave)], 0.8 + azar() * 0.4);
    }
    const filas = 6;
    for (let i = 0; i < filas; i += 1) {
      const [y0, y1] = [suelo - (arranque * i) / filas, suelo - (arranque * (i + 1)) / filas];
      const saliente = grueso * (i % 2 ? 1.05 : 1.3);
      [-1, 1].forEach((s) => piedra([[cx + s * medio, y0], [cx + s * medio, y1], [cx + s * (medio + saliente), y1], [cx + s * (medio + saliente), y0]], 0.75 + azar() * 0.4));
    }
  });
}

export function crearUmbral(w, h, foco) {
  const cx = w * foco.x;
  const suelo = h * 0.7;
  const medio = Math.min(h * 0.235, w * 0.3); // medio ancho del hueco
  const arranque = medio * 1.05; // de ahí para arriba, media circunferencia
  const arco = { medio, arranque, alto: medio + arranque };
  const centroLuz = suelo - arranque * 0.9;
  const muro = pintarMuro(w, h, cx, suelo, arco);
  const separacion = Math.min(medio * 0.62, w * 0.17);
  const grupo = [
    { quien: 'enano', x: -1.62, alto: 1.16, fase: 1 },
    { quien: 'paladin', x: -0.42, alto: 1.2, fase: 0 },
    { quien: 'maga', x: 0.72, alto: 1.12, fase: 2.2 },
    { quien: 'exploradora', x: 1.7, alto: 1.1, fase: 3.5 },
  ].map((g) => ({ ...g, x: cx + g.x * separacion, alto: g.alto * medio * 0.92 }));
  const antorchas = [-1, 1].map((s) => ({ x: cx + s * Math.min(medio * 2.05, w * 0.42), y: suelo - arranque * 1.25 }));

  // Sombras del grupo, en una sola capa opaca: así no se oscurecen donde se pisan.
  const pies = suelo + (h - suelo) * 0.2;
  const sombras = capa(w, h, (ctx) => {
    ctx.fillStyle = TINTA;
    ctx.strokeStyle = TINTA;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    grupo.forEach((g) => {
      ctx.save();
      ctx.translate(g.x, pies);
      ctx.transform(g.alto, 0, ((g.x - cx) / medio) * -0.5 * g.alto, -0.78 * g.alto, 0, 0);
      HEROES[g.quien](ctx, 0);
      ctx.restore();
    });
  });

  const hueco = (ctx) => {
    ctx.beginPath();
    ctx.moveTo(cx - medio, suelo);
    ctx.lineTo(cx - medio, suelo - arranque);
    ctx.arc(cx, suelo - arranque, medio, Math.PI, PI2);
    ctx.lineTo(cx + medio, suelo);
    ctx.closePath();
  };

  const llama = (ctx, x, y, r, t) => {
    ctx.save();
    ctx.strokeStyle = '#120708';
    ctx.lineCap = 'round';
    palo(ctx, x, y + r * 1.5, x, y, r * 0.2);
    palo(ctx, x - r * 0.24, y + r * 0.05, x + r * 0.24, y + r * 0.05, r * 0.16);
    ctx.globalCompositeOperation = 'lighter';
    ['rgba(200, 50, 16, 0.75)', 'rgba(255, 138, 40, 0.8)', 'rgba(255, 226, 150, 0.9)'].forEach((color, i) => {
      const k = 1 - i * 0.3;
      const punta = Math.sin(t * 7 + x + i) * r * 0.13 + Math.sin(t * 11.3 + i * 2) * r * 0.07;
      const alto = r * (1.35 + Math.sin(t * 9 + x * 0.1) * 0.12) * k;
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.bezierCurveTo(x - r * 0.52 * k, y - alto * 0.2, x - r * 0.2 * k, y - alto * 0.6, x + punta, y - alto);
      ctx.bezierCurveTo(x + r * 0.24 * k, y - alto * 0.55, x + r * 0.5 * k, y - alto * 0.2, x, y);
      ctx.fill();
    });
    ctx.restore();
  };

  return (ctx, t, p) => {
    const abre = frenar(tramo(p, 0.3, 0.85));
    const rendija = tramo(p, 0.16, 0.3);
    const luz = Math.max(rendija * 0.16, abre) * (0.94 + Math.sin(t * 1.9) * 0.06);
    ctx.globalAlpha = 1;
    ctx.drawImage(muro, 0, 0);

    // Suelo de losas en perspectiva
    ctx.fillStyle = degradado(ctx, 0, suelo, 0, h, [
      [0, '#1c0f0f'],
      [1, '#080405'],
    ]);
    ctx.fillRect(0, suelo, w, h - suelo);
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.55)';
    ctx.lineWidth = Math.max(1, h * 0.0018);
    ctx.beginPath();
    for (let i = -14; i <= 14; i += 1) {
      ctx.moveTo(cx + i * medio * 0.34, suelo);
      ctx.lineTo(cx + i * medio * 1.25, h);
    }
    for (let i = 1; i < 6; i += 1) {
      const y = suelo + (h - suelo) * (i / 6) ** 1.7;
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
    }
    ctx.stroke();

    // Penumbra: el muro solo se ve cerca de las antorchas y del hueco.
    ctx.fillStyle = `rgba(6, 2, 3, ${mezcla(0.62, 0.4, abre)})`;
    ctx.fillRect(0, 0, w, h);
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    antorchas.forEach((a, i) => {
      const r = medio * (1.55 + Math.sin(t * 8 + i * 3) * 0.05);
      ctx.fillStyle = halo(ctx, a.x, a.y, 0, r, [
        [0, 'rgba(255, 130, 50, 0.4)'],
        [0.4, 'rgba(200, 70, 24, 0.16)'],
        [1, 'rgba(150, 40, 10, 0)'],
      ]);
      ctx.fillRect(a.x - r, a.y - r, r * 2, r * 2);
    });
    ctx.restore();

    // Al otro lado de la puerta
    ctx.save();
    hueco(ctx);
    ctx.clip();
    ctx.fillStyle = '#070304';
    ctx.fillRect(cx - medio, suelo - arco.alto, medio * 2, arco.alto);
    ctx.globalAlpha = Math.min(1, luz * 1.4);
    ctx.fillStyle = halo(ctx, cx, centroLuz, 0, medio * 1.75, [
      [0, '#fffbe6'],
      [0.28, '#ffe39a'],
      [0.62, '#f0953a'],
      [1, '#7e2016'],
    ]);
    ctx.fillRect(cx - medio, suelo - arco.alto, medio * 2, arco.alto);
    ctx.globalAlpha = 1;
    // Hojas: giran hacia dentro, así que el canto libre se aleja y mengua.
    [-1, 1].forEach((s) => {
      const giro = abre * 1.24 + rendija * 0.03;
      const ancho = medio * Math.cos(giro);
      const mengua = 1 - Math.sin(giro) * 0.2;
      const bisagra = cx + s * medio;
      const canto = bisagra - s * ancho;
      const techo = suelo - arco.alto * 1.02;
      ctx.beginPath();
      ctx.moveTo(bisagra, suelo);
      ctx.lineTo(bisagra, techo);
      ctx.lineTo(canto, suelo - arco.alto * mengua * 1.02);
      ctx.lineTo(canto, suelo - arco.alto * (1 - mengua) * 0.35);
      ctx.closePath();
      ctx.fillStyle = degradado(ctx, bisagra, 0, canto, 0, [
        [0, '#1a0c0a'],
        [0.8, '#38190f'],
        [1, `rgb(${Math.round(mezcla(50, 236, abre))}, ${Math.round(mezcla(24, 150, abre))}, ${Math.round(mezcla(16, 70, abre))})`],
      ]);
      ctx.fill();
      ctx.strokeStyle = 'rgba(0, 0, 0, 0.6)';
      for (let i = 1; i < 4; i += 1) palo(ctx, mezcla(bisagra, canto, i / 4), suelo, mezcla(bisagra, canto, i / 4), techo, medio * 0.012);
      [0.28, 0.62, 0.95].forEach((q) => palo(ctx, bisagra, suelo - arranque * 1.6 * q, canto, suelo - arranque * 1.6 * mezcla(q, 0.6, 1 - mengua), medio * 0.045));
    });
    ctx.restore();

    // La luz sale: charco en el suelo, haces y resplandor en la piedra.
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = luz;
    const boca = medio * Math.max(0.03, 1 - Math.cos(abre * 1.24));
    ctx.fillStyle = degradado(ctx, 0, suelo, 0, h, [
      [0, 'rgba(255, 186, 96, 0.72)'],
      [0.5, 'rgba(240, 120, 46, 0.24)'],
      [1, 'rgba(200, 70, 20, 0)'],
    ]);
    trazo(ctx, [[cx - boca - medio * 0.3 * abre, suelo], [cx + boca + medio * 0.3 * abre, suelo], [cx + (boca + medio * 0.3) * 2.7, h], [cx - (boca + medio * 0.3) * 2.7, h]]);
    for (let i = 0; i < 9; i += 1) {
      const a = -Math.PI / 2 + (i - 4) * 0.33 + Math.sin(t * 0.23 + i * 1.7) * 0.07;
      const abertura = 0.035 + 0.03 * Math.sin(t * 0.5 + i * 2.3) ** 2;
      const largo = medio * 3.1;
      ctx.fillStyle = halo(ctx, cx, centroLuz, medio * 0.3, largo, [
        [0, 'rgba(255, 210, 130, 0.17)'],
        [1, 'rgba(255, 150, 60, 0)'],
      ]);
      trazo(ctx, [[cx, centroLuz], [cx + Math.cos(a - abertura) * largo, centroLuz + Math.sin(a - abertura) * largo], [cx + Math.cos(a + abertura) * largo, centroLuz + Math.sin(a + abertura) * largo]]);
    }
    const r = medio * 2.6;
    ctx.fillStyle = halo(ctx, cx, centroLuz, 0, r, [
      [0, 'rgba(255, 190, 100, 0.42)'],
      [0.45, 'rgba(240, 110, 40, 0.16)'],
      [1, 'rgba(200, 60, 20, 0)'],
    ]);
    ctx.fillRect(cx - r, centroLuz - r, r * 2, r * 2);
    ctx.restore();

    antorchas.forEach((a) => llama(ctx, a.x, a.y, medio * 0.2, t));

    ctx.globalAlpha = 0.66 * luz;
    ctx.drawImage(sombras, 0, 0);
    ctx.globalAlpha = 1;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    grupo.forEach((g) => {
      const aire = Math.sin(t * 1.3 + g.fase) * 0.018;
      const pinta = (color, preparar) => {
        ctx.save();
        ctx.fillStyle = color;
        ctx.strokeStyle = color;
        ctx.translate(g.x, pies);
        preparar?.();
        ctx.scale(g.alto, g.alto);
        HEROES[g.quien](ctx, aire);
        ctx.restore();
      };
      // Filo de luz: la misma silueta, un pelo más grande, por detrás.
      pinta(`rgba(255, 196, 110, ${0.85 * luz})`, () => ctx.translate((cx - g.x) * 0.012, -medio * 0.012));
      pinta(TINTA);
    });
    const maga = grupo[2];
    const [bx, by] = [maga.x - 0.245 * maga.alto, pies - 1.08 * maga.alto];
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const rb = medio * (0.2 + Math.sin(t * 2.6) * 0.03);
    ctx.fillStyle = halo(ctx, bx, by, 0, rb, [
      [0, 'rgba(210, 240, 255, 0.95)'],
      [0.2, 'rgba(110, 190, 255, 0.55)'],
      [1, 'rgba(60, 110, 255, 0)'],
    ]);
    ctx.fillRect(bx - rb, by - rb, rb * 2, rb * 2);
    ctx.restore();
    pavesas(ctx, w, h, t, 36, '#ffc27a', Math.min(w, h) * 0.0026);
  };
}
