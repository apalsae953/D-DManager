import { PI2, azarFijo, capa, frenar, halo, mezcla, pavesas, tramo } from '../jujutsu/escenas/utiles.js';
import { HEROES } from './figuras.js';

// «El ojo del dragón»: un párpado de escamas se abre y el iris de fuego enfoca a
// quien mira. En la pupila se refleja una figura diminuta con su espada.

function escama(ctx, lado, luz, azar) {
  // La punta mira hacia fuera del ojo; el borde de dentro recoge su luz.
  const largo = lado * 1.35;
  ctx.beginPath();
  ctx.moveTo(-lado * 0.35, 0);
  ctx.bezierCurveTo(-lado * 0.3, -lado * 0.62, largo * 0.5, -lado * 0.66, largo, 0);
  ctx.bezierCurveTo(largo * 0.5, lado * 0.66, -lado * 0.3, lado * 0.62, -lado * 0.35, 0);
  ctx.closePath();
  const matiz = 0.75 + azar() * 0.5;
  const c = (r, g, b) => `rgb(${[r, g, b].map((v) => Math.round(Math.min(255, v * matiz))).join()})`;
  const g = ctx.createLinearGradient(-lado * 0.35, 0, largo, 0);
  g.addColorStop(0, c(mezcla(30, 176, luz), mezcla(7, 58, luz), mezcla(9, 26, luz)));
  g.addColorStop(0.45, c(mezcla(22, 92, luz), mezcla(5, 20, luz), mezcla(8, 16, luz)));
  g.addColorStop(1, c(mezcla(8, 24, luz), 3, 5));
  ctx.fillStyle = g;
  ctx.fill();
  ctx.strokeStyle = 'rgba(4, 1, 2, 0.9)';
  ctx.lineWidth = lado * 0.07;
  ctx.stroke();
  // Quilla central
  ctx.strokeStyle = `rgba(255, 150, 90, ${0.05 + luz * 0.22})`;
  ctx.lineWidth = lado * 0.035;
  ctx.beginPath();
  ctx.moveTo(-lado * 0.1, 0);
  ctx.lineTo(largo * 0.74, 0);
  ctx.stroke();
}

function pintarPiel(w, h, cx, cy, a, b) {
  return capa(w, h, (ctx) => {
    ctx.fillStyle = '#080304';
    ctx.fillRect(0, 0, w, h);
    const azar = azarFijo(777);
    // Anillos de escamas de fuera adentro: cada uno monta sobre el siguiente. Los
    // de dentro son almendrados, como el párpado; los de fuera, ya redondos.
    const lejos = Math.hypot(Math.max(cx, w - cx) / a, Math.max(cy, h - cy) / b) * 1.15;
    const anillos = [];
    for (let k = 1.03, paso = 0.1; k < lejos + 0.3; k += paso, paso *= 1.13) anillos.push([k, paso]);
    anillos.reverse().forEach(([k, paso], n) => {
      const lado = paso * b * 1.3;
      const rx = a * (1 + (k - 1) * mezcla(b / a, 1, 0.55));
      const ry = b * k * 0.98;
      const punta = 2 / mezcla(1.42, 2, Math.min(1, (k - 1) / 1.4));
      const eje = (v) => Math.sign(v) * Math.abs(v) ** punta;
      const linea = Array.from({ length: 361 }, (_, i) => [cx + eje(Math.cos((i / 360) * PI2)) * rx, cy + eje(Math.sin((i / 360) * PI2)) * ry]);
      const tramos = linea.slice(1).map((q, i) => Math.hypot(q[0] - linea[i][0], q[1] - linea[i][1]));
      const vuelta = tramos.reduce((s, x) => s + x, 0);
      const separacion = vuelta / Math.max(16, Math.round(vuelta / (lado * 0.98)));
      const luz = Math.max(0, 1 - (k - 1.02) / 1.5) ** 2;
      let falta = (n % 2) * separacion * 0.5;
      tramos.forEach((largo, i) => {
        falta -= largo;
        if (falta > 0) return;
        falta += separacion;
        const [x, y] = linea[i + 1];
        if (x < -lado * 2 || x > w + lado * 2 || y < -lado * 2 || y > h + lado * 2) return;
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(Math.atan2(y - linea[i][1], x - linea[i][0]) - Math.PI / 2 + (azar() - 0.5) * 0.14);
        escama(ctx, lado * (0.92 + azar() * 0.16), luz, azar);
        ctx.restore();
      });
    });
  });
}

function pintarIris(r) {
  return capa(r * 2, r * 2, (ctx) => {
    const azar = azarFijo(41);
    ctx.beginPath();
    ctx.arc(r, r, r - 1, 0, PI2);
    ctx.clip();
    ctx.fillStyle = halo(ctx, r, r, 0, r, [
      [0, '#fff2b0'],
      [0.24, '#ffc94a'],
      [0.5, '#f5801f'],
      [0.78, '#b92a14'],
      [1, '#3a0808'],
    ]);
    ctx.fillRect(0, 0, r * 2, r * 2);
    ctx.translate(r, r);
    for (let i = 0; i < 520; i += 1) {
      const a = azar() * PI2;
      const desde = r * (0.1 + azar() * 0.34);
      const hasta = r * (0.55 + azar() * 0.43);
      const onda = (azar() - 0.5) * 0.16;
      ctx.strokeStyle = azar() > 0.46 ? `rgba(255, 236, 150, ${0.08 + azar() * 0.3})` : `rgba(92, 14, 6, ${0.1 + azar() * 0.34})`;
      ctx.lineWidth = r * (0.003 + azar() * 0.012);
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * desde, Math.sin(a) * desde);
      ctx.quadraticCurveTo(Math.cos(a + onda) * r * 0.55, Math.sin(a + onda) * r * 0.55, Math.cos(a + onda * 0.4) * hasta, Math.sin(a + onda * 0.4) * hasta);
      ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(24, 3, 4, 0.75)';
    ctx.lineWidth = r * 0.09;
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.97, 0, PI2);
    ctx.stroke();
  });
}

// Reflejo en la pupila: alguien que ha entrado donde no debía.
function pintarReflejo(ctx, x, y, alto, alfa) {
  ctx.save();
  ctx.globalAlpha = alfa;
  ctx.translate(x, y);
  ctx.scale(alto, alto);
  ctx.fillStyle = '#f7953c';
  ctx.strokeStyle = '#f7953c';
  ctx.lineCap = 'round';
  HEROES.paladin(ctx, 0);
  ctx.restore();
}

export function crearOjo(w, h, foco) {
  const cx = w * foco.x;
  const cy = h * Math.min(foco.y, 0.43);
  const a = Math.min(w * 0.44, h * 0.62); // medio ancho del ojo
  const b = a * 0.56;
  const rIris = b * 1.12;
  const piel = pintarPiel(w, h, cx, cy, a, b);
  const iris = pintarIris(rIris);

  // Los dos párpados se cortan en los lagrimales; `abre` va de 0 a 1.
  const contorno = (ctx, abre) => {
    ctx.beginPath();
    ctx.moveTo(cx - a, cy + b * 0.16);
    ctx.bezierCurveTo(cx - a * 0.55, cy + b * 0.16 - b * 1.46 * abre, cx + a * 0.4, cy - b * 1.42 * abre, cx + a, cy - b * 0.1);
    ctx.bezierCurveTo(cx + a * 0.5, cy + b * 1.12 * abre, cx - a * 0.45, cy + b * 0.16 + b * 1.12 * abre, cx - a, cy + b * 0.16);
    ctx.closePath();
  };

  return (ctx, t, p) => {
    // Primero una rendija de luz, luego se abre de golpe. Después parpadea.
    const rendija = tramo(p, 0.08, 0.3) * 0.07;
    const apertura = frenar(tramo(p, 0.36, 0.58));
    const ciclo = (t + 2.4) % 6.2;
    const parpadeo = p >= 1 && ciclo < 0.34 ? Math.sin((ciclo / 0.34) * Math.PI) : 0;
    const abre = Math.max(0.004, mezcla(rendija, 1, apertura) * (1 - parpadeo * 0.97));
    const latido = 0.9 + Math.sin(t * 1.7) * 0.1;
    const destello = p > 0.36 && p < 1 ? (1 - tramo(p, 0.36, 0.8)) ** 2 : 0;

    ctx.globalAlpha = 1;
    ctx.drawImage(piel, 0, 0);
    // La piel está a oscuras hasta que el ojo la alumbra.
    ctx.fillStyle = `rgba(5, 1, 2, ${mezcla(0.88, 0.12, apertura * (1 - parpadeo * 0.5))})`;
    ctx.fillRect(0, 0, w, h);

    ctx.save();
    contorno(ctx, abre);
    ctx.clip();
    ctx.fillStyle = '#240506';
    ctx.fillRect(cx - a, cy - b * 1.4, a * 2, b * 2.8);
    const mira = p >= 1 ? Math.sin(t * 0.47) * 0.09 + Math.sin(t * 1.13) * 0.03 : (1 - frenar(tramo(p, 0.5, 0.85))) * -0.18;
    const ix = cx + mira * a;
    const iy = cy + Math.sin(t * 0.6) * b * 0.02;
    ctx.drawImage(iris, ix - rIris, iy - rIris);
    ctx.globalCompositeOperation = 'lighter';
    ctx.fillStyle = halo(ctx, ix, iy, 0, rIris, [
      [0, `rgba(255, 196, 80, ${0.34 * latido + destello * 0.6})`],
      [1, 'rgba(255, 90, 20, 0)'],
    ]);
    ctx.fillRect(ix - rIris, iy - rIris, rIris * 2, rIris * 2);
    ctx.globalCompositeOperation = 'source-over';

    // La pupila se cierra en una raya al enfocar.
    const ancho = rIris * mezcla(0.46, 0.17 + Math.sin(t * 0.9) * 0.015, frenar(tramo(p, 0.5, 0.82)));
    const altoPupila = rIris * 0.9;
    ctx.fillStyle = '#080203';
    ctx.shadowColor = 'rgba(90, 10, 4, 0.9)';
    ctx.shadowBlur = rIris * 0.08;
    ctx.beginPath();
    ctx.moveTo(ix, iy - altoPupila);
    ctx.quadraticCurveTo(ix + ancho * 1.5, iy, ix, iy + altoPupila);
    ctx.quadraticCurveTo(ix - ancho * 1.5, iy, ix, iy - altoPupila);
    ctx.fill();
    ctx.shadowBlur = 0;
    pintarReflejo(ctx, ix - ancho * 0.1, iy + rIris * 0.2, rIris * 0.32, 0.8 * tramo(p, 0.6, 0.9));

    // Sombra del párpado de arriba y brillo húmedo.
    ctx.fillStyle = ctx.createLinearGradient(0, cy - b * abre, 0, cy + b * 0.35);
    ctx.fillStyle.addColorStop(0, 'rgba(12, 2, 3, 0.92)');
    ctx.fillStyle.addColorStop(0.5, 'rgba(12, 2, 3, 0.28)');
    ctx.fillStyle.addColorStop(1, 'rgba(12, 2, 3, 0)');
    ctx.fillRect(cx - a, cy - b * 1.4, a * 2, b * 2);
    ctx.fillStyle = 'rgba(255, 250, 232, 0.74)';
    ctx.beginPath();
    ctx.ellipse(cx - rIris * 0.36, cy - rIris * 0.3, rIris * 0.095, rIris * 0.05, -0.5, 0, PI2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255, 240, 210, 0.3)';
    ctx.beginPath();
    ctx.ellipse(cx + rIris * 0.42, cy + rIris * 0.36, rIris * 0.07, rIris * 0.04, -0.5, 0, PI2);
    ctx.fill();
    ctx.restore();

    // Borde del párpado: grueso, oscuro y con un filo encendido.
    contorno(ctx, abre);
    ctx.strokeStyle = '#120405';
    ctx.lineWidth = b * 0.15;
    ctx.lineJoin = 'round';
    ctx.stroke();
    contorno(ctx, abre);
    ctx.strokeStyle = `rgba(255, 128, 52, ${0.3 + 0.35 * latido + destello * 0.3})`;
    ctx.lineWidth = b * 0.018;
    ctx.stroke();

    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const rLuz = a * (1.5 + destello * 0.8);
    ctx.fillStyle = halo(ctx, cx, cy, a * 0.2, rLuz, [
      [0, 'rgba(255, 120, 40, 0)'],
      [0.3, `rgba(255, 120, 40, ${(0.2 * latido + destello * 0.45) * Math.max(abre, rendija * 4)})`],
      [1, 'rgba(255, 70, 20, 0)'],
    ]);
    ctx.fillRect(cx - rLuz, cy - rLuz, rLuz * 2, rLuz * 2);
    ctx.restore();
    pavesas(ctx, w, h, t, 40, '#ff8a3c', Math.min(w, h) * 0.0032);
  };
}
