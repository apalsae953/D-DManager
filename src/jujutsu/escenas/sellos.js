import { PI2, azarFijo, capa, crearSellos, fraccion, frenar, glifo, halo, mezcla, pintarSello, tramo } from './utiles.js';

// «Los Mil Sellos»: el interior de una barrera hecha de talismanes que giran en
// espiral alrededor de un círculo de sellado. Al entrar se atraviesa a toda
// velocidad y luego se queda flotando.

const CUANTOS = 190;

function pintarCirculo(lado) {
  return capa(lado, lado, (ctx) => {
    const azar = azarFijo(1313);
    const r = lado / 2;
    ctx.translate(r, r);
    ctx.strokeStyle = '#f3d9a0';
    ctx.fillStyle = '#f3d9a0';
    const anillo = (q, g) => {
      ctx.lineWidth = lado * g;
      ctx.beginPath();
      ctx.arc(0, 0, r * q, 0, PI2);
      ctx.stroke();
    };
    anillo(0.96, 0.006);
    anillo(0.92, 0.002);
    anillo(0.7, 0.004);
    anillo(0.34, 0.004);
    ctx.lineWidth = lado * 0.002;
    for (let i = 0; i < 84; i += 1) {
      const a = (i / 84) * PI2;
      const largo = i % 7 ? 0.9 : 0.87;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * r * 0.92, Math.sin(a) * r * 0.92);
      ctx.lineTo(Math.cos(a) * r * largo, Math.sin(a) * r * largo);
      ctx.stroke();
    }
    for (let i = 0; i < 14; i += 1) {
      ctx.save();
      ctx.rotate((i / 14) * PI2);
      ctx.translate(0, -r * 0.8);
      glifo(ctx, 0, 0, r * 0.13, azar);
      ctx.restore();
    }
    // Estrella de siete puntas trazada de una sola línea
    ctx.lineWidth = lado * 0.0035;
    ctx.beginPath();
    for (let i = 0; i <= 7; i += 1) {
      const a = ((i * 3) / 7) * PI2 - Math.PI / 2;
      ctx.lineTo(Math.cos(a) * r * 0.7, Math.sin(a) * r * 0.7);
    }
    ctx.stroke();
  });
}

export function crearMilSellos(w, h, foco) {
  const azar = azarFijo(555);
  const cx = w * foco.x;
  const cy = h * foco.y;
  const base = Math.min(w, h);
  const lado = base * 0.62;
  const circulo = pintarCirculo(lado);
  const centro = capa(lado * 0.36, lado * 0.36, (ctx, a) => {
    ctx.fillStyle = '#fff3d6';
    ctx.shadowColor = '#e5323d';
    ctx.shadowBlur = a * 0.1;
    glifo(ctx, a / 2, a / 2, a * 0.62, azarFijo(3));
  });
  const sprites = crearSellos();
  const papeles = Array.from({ length: CUANTOS }, (_, i) => ({
    angulo: i * 2.39996, // ángulo áureo: reparto sin huecos ni repeticiones
    z: i / CUANTOS, radio: 0.62 + azar() * 0.5, giro: mezcla(-0.6, 0.6, azar()), volteo: azar() * PI2, sello: i % 6,
  }));

  return (ctx, t, p) => {
    ctx.globalAlpha = 1;
    ctx.fillStyle = '#07060d';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = halo(ctx, cx, cy, 0, Math.max(w, h) * 0.75, [
      [0, 'rgba(178, 42, 78, 0.62)'],
      [0.22, 'rgba(92, 34, 140, 0.42)'],
      [0.6, 'rgba(28, 18, 62, 0.35)'],
      [1, 'rgba(7, 6, 13, 0)'],
    ]);
    ctx.fillRect(0, 0, w, h);

    const aparece = frenar(tramo(p, 0.25, 0.8));
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.translate(cx, cy);
    ctx.scale(mezcla(0.2, 1, aparece), mezcla(0.2, 1, aparece));
    ctx.globalAlpha = aparece * 0.85;
    ctx.rotate(t * 0.07 + (1 - aparece) * 2);
    ctx.drawImage(circulo, -lado / 2, -lado / 2);
    ctx.rotate(-(t * 0.07 + (1 - aparece) * 2) * 1.0);
    ctx.globalAlpha = aparece * (0.85 + Math.sin(t * 1.6) * 0.15);
    ctx.drawImage(centro, -centro.width / 2, -centro.height / 2);
    ctx.restore();

    // Frenada: arranca muy rápido y se posa en una deriva lenta.
    const avance = t * 0.028 + (1 - Math.exp(-t * 1.5)) * 1.25;
    papeles
      .map((s) => ({ s, z: fraccion(s.z - avance) }))
      .sort((a, b) => b.z - a.z)
      .forEach(({ s, z }) => {
        const cerca = 1 / (0.12 + z * 1.9);
        const a = s.angulo + z * 2.2 + t * 0.05;
        const radio = base * 0.36 * s.radio * cerca;
        const x = cx + Math.cos(a) * radio;
        const y = cy + Math.sin(a) * radio * 0.86;
        const alto = base * 0.085 * cerca;
        if (x < -alto || x > w + alto || y < -alto || y > h + alto) return;
        // Se funden en la niebla al fondo y al rozar la cámara.
        const opacidad = tramo(z, 1, 0.72) * tramo(z, 0, 0.09);
        pintarSello(ctx, sprites[s.sello], x, y, alto, a + Math.PI / 2 + s.giro, s.volteo + t * 0.45, opacidad * mezcla(0.9, 0.4, z));
      });
  };
}
