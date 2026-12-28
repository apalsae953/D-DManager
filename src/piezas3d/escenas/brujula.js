import { CanvasTexture, Group, Mesh, MeshStandardMaterial, PlaneGeometry, SRGBColorSpace } from 'three';
import { azarFijo } from '../../jujutsu/escenas/utiles.js';
import { malla } from '../materiales.js';
import { titilar } from '../efectos.js';
import { Muelle } from '../curvas.js';
import { ambiente, bombilla, encuadrar, foco, suelo } from './decorado.js';

// Una brújula abierta sobre un mapa. La aguja busca el rumbo y se queda quieta:
//  «rumbo» { vuelta, brusco, perdida }: apunta a otro lado; perdida, no se está quieta, que por ahí
//  la Sombra pesa.

// Un mapa de ningún sitio: curvas de nivel, un río, bosque y un camino a trazos.
function mapa() {
  const c = document.createElement('canvas');
  c.width = c.height = 1024;
  const ctx = c.getContext('2d');
  const azar = azarFijo(77);
  ctx.fillStyle = '#d3b98a';
  ctx.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 260; i++) {
    const [x, y, r] = [azar() * 1024, azar() * 1024, 30 + azar() * 130];
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    const [tono, a] = azar() < 0.6 ? ['98,62,28', 0.05] : ['255,236,196', 0.06];
    g.addColorStop(0, `rgba(${tono},${a})`);
    g.addColorStop(1, `rgba(${tono},0)`);
    ctx.fillStyle = g;
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
  }
  ctx.lineCap = 'round';
  const curva = (cx, cy, r, bulto, giro) => {
    ctx.beginPath();
    for (let a = 0; a <= 72; a++) {
      const w = (a / 72) * Math.PI * 2;
      const q = r * (1 + bulto * Math.sin(w * 2 + giro) + bulto * 0.6 * Math.sin(w * 3 + giro * 2) + bulto * 0.3 * Math.sin(w * 7 + giro));
      ctx[a ? 'lineTo' : 'moveTo'](cx + Math.cos(w) * q * 1.3, cy + Math.sin(w) * q);
    }
    ctx.stroke();
  };
  ctx.strokeStyle = 'rgba(84,50,22,.42)';
  ctx.lineWidth = 1.6;
  [[220, 250, 5], [800, 210, 6], [840, 800, 5], [250, 830, 4]].forEach(([x, y, n], i) => {
    for (let k = 1; k <= n; k++) curva(x, y, k * 30, 0.13, i * 2 + k * 0.12);
  });
  ctx.strokeStyle = 'rgba(58,80,88,.6)';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(-10, 560);
  ctx.bezierCurveTo(220, 470, 260, 660, 470, 620);
  ctx.bezierCurveTo(700, 570, 640, 380, 1034, 440);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(66,42,20,.72)';
  ctx.lineWidth = 2.4;
  for (let i = 0; i < 70; i++) {
    const [x, y] = [470 + azar() * 230, 760 + azar() * 170];
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x, y - 9);
    ctx.moveTo(x - 9, y - 8);
    ctx.quadraticCurveTo(x, y - 34, x + 9, y - 8);
    ctx.closePath();
    ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(134,26,18,.85)';
  ctx.lineWidth = 6;
  ctx.setLineDash([20, 17]);
  ctx.beginPath();
  ctx.moveTo(90, 960);
  ctx.bezierCurveTo(240, 700, 120, 420, 420, 330);
  ctx.bezierCurveTo(620, 270, 760, 420, 940, 120);
  ctx.stroke();
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

export default {
  modelos: ['brujula'],
  materiales: { tinta: { color: '#2c1a10', rugoso: 0.8 } },
  crear({ escena, camara, modelos, material }) {
    ambiente(escena, { fondo: '#0c0906', cerca: 4, lejos: 9, cielo: '#6b5638', tierra: '#150e08', fuerza: 0.6 });
    escena.environmentIntensity = 0.55;
    const mesa = suelo(material('madera'), { escala: 0.42, tono: '#7a5f4a' });
    mesa.position.y = -0.03;
    escena.add(mesa);
    const g = new PlaneGeometry(4.6, 3.6, 40, 30);
    const onda = g.attributes.position;
    for (let i = 0; i < onda.count; i++) {
      const [x, y] = [onda.getX(i), onda.getY(i)];
      const borde = Math.max(0, Math.abs(x) / 2.3 - 0.8) + Math.max(0, Math.abs(y) / 1.8 - 0.8);
      onda.setZ(i, 0.012 * Math.sin(x * 2.3) * Math.cos(y * 1.9) + borde * borde * 1.4 - 0.012);
    }
    g.computeVertexNormals();
    const papel = new Mesh(g, new MeshStandardMaterial({ map: mapa(), roughness: 0.94, side: 2 }));
    papel.rotation.set(-Math.PI / 2, 0, 0.16);
    papel.receiveShadow = papel.castShadow = true;
    escena.add(papel);

    const vela = foco('#ffc07a', 32, [-2.4, 2.7, 1.1], [0, 0, 0], 0.7);
    escena.add(vela, vela.target, bombilla('#6f8fb0', 7, [2.6, 1.6, -2]));

    const p = modelos.brujula;
    const caja = new Group();
    caja.position.y = 0.012;
    caja.rotation.y = 0.24;
    ['caja', 'bisel', 'esfera', 'rosa'].forEach((n) => caja.add(malla(p[n], material, { arista: n === 'rosa' ? 0.4 : 0.7 })));
    const aguja = new Group();
    aguja.add(malla(p.norte, material), malla(p.sur, material));
    caja.add(aguja);
    const tapa = new Group();
    const chapa = malla(p.tapa, material);
    chapa.rotation.x = Math.PI; // el modelo viene boca abajo
    chapa.position.z = 0.56;
    tapa.add(chapa);
    tapa.position.set(0, 0.13, -0.575);
    tapa.rotation.x = -1.98;
    caja.add(tapa);
    escena.add(caja);

    const giro = new Muelle(-2.6, 17, 1.5);
    giro.meta = 0.35;
    let perdida = false;
    return {
      asentar: 6,
      encajar: (proporcion) => encuadrar(camara, { centro: [0, 0.2, -0.16], radio: proporcion < 1.2 ? 1 : 0.82, desde: [0.3, 2.3, 1.75] }, proporcion),
      orden(que, datos) {
        if (que === 'rumbo') {
          perdida = Boolean(datos?.perdida);
          giro.velocidad += datos?.brusco ? 16 : 5;
          giro.meta = ((datos?.vuelta || 0) % 1) * Math.PI * 2 - Math.PI + (datos?.brusco ? Math.PI * 4 : 0);
        }
      },
      avanzar(t, dt) {
        if (perdida) giro.velocidad += (Math.sin(t * 1.3) * 5 + Math.sin(t * 3.7) * 8) * dt;
        giro.avanzar(dt);
        aguja.rotation.y = giro.valor;
        // Una aguja de verdad cabecea un poco cuando frena.
        aguja.rotation.x = Math.max(-0.035, Math.min(0.035, giro.velocidad * 0.006));
        vela.intensity = 32 * titilar(t * 0.45);
        return true;
      },
    };
  },
};
