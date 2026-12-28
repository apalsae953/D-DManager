import { Color, Group, Mesh, MeshStandardMaterial, PlaneGeometry, Quaternion, Vector3 } from 'three';
import { azarFijo } from '../../jujutsu/escenas/utiles.js';
import { cargarLetra, crearGeometria, crearMaterial, crearNumeros } from '../../dados3d/apariencia.js';
import { formaDe } from '../../dados3d/formas.js';
import { malla } from '../materiales.js';
import { fuego, lienzoDe, Particulas, resplandor, titilar } from '../efectos.js';
import { frena, suave, tramo, vibra } from '../curvas.js';
import { ambiente, bombilla, foco, suelo } from './decorado.js';

// «Veinte natural»: el d20 cae sobre el mapa de la partida, bota tres veces y se planta en el 20.
// Cada bote: cuándo toca, qué altura alcanza antes y por dónde va.
const BOTES = [[0, 3.4, -2.6, 0.9], [0.42, 1.15, -1.25, 0.35], [0.86, 0.5, -0.5, 0.12], [1.18, 0.16, -0.14, 0.03], [1.38, 0, 0, 0]];
const PARADO = 1.38;

// El plano de la mazmorra, dibujado a tinta sobre pergamino.
const mapaMazmorra = () => lienzoDe(1024, 768, (ctx, w, h) => {
  const azar = azarFijo(77);
  ctx.fillStyle = '#cdb07c';
  ctx.fillRect(0, 0, w, h);
  for (let i = 0; i < 420; i++) {
    const [x, y, r] = [azar() * w, azar() * h, 12 + azar() * 90];
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    const tono = azar() < 0.6 ? '110,70,28' : '240,214,160';
    g.addColorStop(0, `rgba(${tono},.10)`);
    g.addColorStop(1, `rgba(${tono},0)`);
    ctx.fillStyle = g;
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
  }
  const borde = ctx.createRadialGradient(w / 2, h / 2, h * 0.42, w / 2, h / 2, w * 0.64);
  borde.addColorStop(0, 'rgba(70,36,12,0)');
  borde.addColorStop(1, 'rgba(70,36,12,.72)');
  ctx.fillStyle = borde;
  ctx.fillRect(0, 0, w, h);
  const tinta = '#3a2010';
  ctx.lineCap = 'round';
  // Salas y pasillos: primero el rayado de la roca, luego el hueco limpio y su cuadrícula.
  const salas = [[90, 90, 200, 150], [390, 70, 170, 130], [670, 96, 250, 190], [110, 380, 180, 260], [400, 330, 230, 190], [740, 420, 190, 230], [430, 610, 160, 90]];
  const pasos = [[290, 140, 100, 34], [560, 120, 110, 34], [180, 240, 34, 140], [470, 200, 34, 130], [290, 440, 110, 34], [630, 440, 110, 34], [800, 286, 34, 134], [490, 520, 34, 90]];
  ctx.strokeStyle = tinta;
  [...salas, ...pasos].forEach(([x, y, a, b]) => {
    for (let i = 0; i < (a + b) / 5; i++) {
      const u = azar() * 2 * (a + b);
      const [px, py] = u < a ? [x + u, y] : u < a + b ? [x + a, y + u - a] : u < 2 * a + b ? [x + u - a - b, y + b] : [x, y + u - 2 * a - b];
      ctx.lineWidth = 1.6;
      ctx.globalAlpha = 0.5;
      ctx.beginPath();
      const giro = Math.floor(azar() * 3) * 1.05 + 0.4;
      for (let k = -1; k <= 1; k++) {
        const [ox, oy] = [px + Math.cos(giro + 1.57) * k * 6, py + Math.sin(giro + 1.57) * k * 6];
        ctx.moveTo(ox - Math.cos(giro) * 11, oy - Math.sin(giro) * 11);
        ctx.lineTo(ox + Math.cos(giro) * 11, oy + Math.sin(giro) * 11);
      }
      ctx.stroke();
    }
  });
  ctx.globalAlpha = 1;
  ctx.lineWidth = 5;
  [...salas, ...pasos].forEach((r) => ctx.strokeRect(...r));
  ctx.fillStyle = '#dcc491';
  [...salas, ...pasos].forEach(([x, y, a, b]) => ctx.fillRect(x + 1, y + 1, a - 2, b - 2));
  ctx.lineWidth = 1;
  ctx.globalAlpha = 0.35;
  salas.forEach(([x, y, a, b]) => {
    ctx.beginPath();
    for (let k = 34; k < a; k += 34) { ctx.moveTo(x + k, y); ctx.lineTo(x + k, y + b); }
    for (let k = 34; k < b; k += 34) { ctx.moveTo(x, y + k); ctx.lineTo(x + a, y + k); }
    ctx.stroke();
  });
  ctx.globalAlpha = 1;
  // Pilares, escalera, trampa y, claro, el tesoro.
  ctx.fillStyle = tinta;
  [[430, 366], [600, 366], [430, 486], [600, 486], [706, 130], [884, 130], [706, 250], [884, 250]].forEach(([x, y]) => ctx.fillRect(x - 8, y - 8, 16, 16));
  ctx.lineWidth = 3;
  for (let k = 0; k < 8; k++) ctx.strokeRect(446 + k * 16, 634, 16, 42);
  ctx.strokeStyle = '#a01c12';
  ctx.lineWidth = 11;
  ctx.beginPath();
  ctx.moveTo(806, 512); ctx.lineTo(864, 570); ctx.moveTo(864, 512); ctx.lineTo(806, 570);
  ctx.stroke();
  ctx.lineWidth = 5;
  ctx.setLineDash([16, 14]);
  ctx.beginPath();
  ctx.moveTo(190, 160); ctx.lineTo(197, 460); ctx.lineTo(520, 456); ctx.lineTo(800, 460);
  ctx.stroke();
  ctx.setLineDash([]);
});

export default {
  modelos: ['mesa', 'moneda'],
  materiales: {
    cera: { color: '#ecd9ae', metal: 0, rugoso: 0.5, dibujo: 'pulido', escala: 1, relieve: 0.1, claro: [0.97, 1.02], brilla: '#a8501a' },
    vidrio: { color: '#bfe6e0', metal: 0, rugoso: 0.08, dibujo: 'pulido', escala: 1, relieve: 0, claro: [0.95, 1] },
    pocion: { color: '#7a0f2e', metal: 0, rugoso: 0.2, dibujo: 'pulido', escala: 1, relieve: 0, claro: [0.8, 1.1], brilla: '#c0123c' },
    cuero: { color: '#5c1a18', escala: 0.8, relieve: 2, rugoso: 0.6 },
    cuero_azul: { color: '#22385e', metal: 0, rugoso: 0.6, dibujo: 'roca', escala: 0.8, relieve: 2, claro: [0.6, 1.1] },
    cuero_verde: { color: '#2c4a2a', metal: 0, rugoso: 0.6, dibujo: 'roca', escala: 0.8, relieve: 2, claro: [0.6, 1.1] },
    papel: { color: '#d8c394', dibujo: 'veta', escala: 1.6, relieve: 2.4, claro: [0.5, 1.08] },
  },
  antes: () => cargarLetra('dnd'),
  crear({ escena, camara, sistema, modelos, material }) {
    ambiente(escena, { fondo: '#0a0605', cerca: 7, lejos: 17, cielo: '#5a4030', tierra: '#0d0705', fuerza: 0.5 });
    escena.environmentIntensity = 0.5;
    const mesa = suelo(material('madera'), { lado: 26, escala: 0.3, tono: '#8f7a68' });
    escena.add(mesa);
    const vela = foco('#ffc98e', 100, [-4.6, 6, 3.4], [0, 0.4, 0], 0.62);
    const contra = bombilla('#ff6a48', 20, [4.4, 2.6, -3.4], 14);
    const premio = bombilla('#ffcf6b', 0, [3.6, 3.4, 1.6], 12);
    escena.add(vela, vela.target, contra, premio);

    // El mapa, con las puntas levantadas de tanto enrollarlo.
    const gMapa = new PlaneGeometry(8.6, 6.4, 48, 36).rotateX(-Math.PI / 2);
    const lugares = gMapa.attributes.position;
    for (let i = 0; i < lugares.count; i++) {
      const [x, z] = [Math.abs(lugares.getX(i)) / 4.3, Math.abs(lugares.getZ(i)) / 3.2];
      lugares.setY(i, 0.02 + 0.85 * Math.max(0, x + z - 1.42) ** 1.8 + 0.16 * Math.max(0, x - 0.86) * 4);
    }
    gMapa.computeVertexNormals();
    const pergamino = new Mesh(gMapa, new MeshStandardMaterial({ map: mapaMazmorra(), roughness: 0.92, side: 2 }));
    pergamino.position.set(0.1, 0, -0.3);
    pergamino.rotation.y = 0.13;
    pergamino.castShadow = pergamino.receiveShadow = true;
    escena.add(pergamino);

    // Lo que hay siempre en una mesa de juego: manuales, una vela, monedas, una poción.
    const p = modelos.mesa;
    const pila = new Group();
    const libro = (x, y, z, giro, piel) => {
      const g = new Group();
      g.add(malla(p.libro_tapa, material, { material: piel }), malla(p.libro_hojas, material, { arista: 0.3 }), malla(p.libro_metal, material));
      g.position.set(x, y, z);
      g.rotation.y = giro;
      pila.add(g);
    };
    libro(5.1, 0, -3.5, 0.32, 'cuero_azul');
    libro(4.9, 0.9, -3.4, 0.62, 'cuero');
    libro(-1.1, 0, -5.4, 1.42, 'cuero_verde');
    const candil = new Group();
    candil.add(malla(p.vela_cera, material, { arista: 0.8 }), malla(p.vela_plato, material, { arista: 0.8 }), malla(p.vela_pabilo, material));
    candil.rotation.y = 2.4;
    candil.scale.setScalar(0.86);
    const llama = fuego(0.46, 1, 3);
    const lumbre = bombilla('#ff9d4a', 0, [0, 0, 0], 9);
    const nimbo = resplandor('#ff9a3c', 3.4, 0.4);
    escena.add(pila, candil, llama, lumbre, nimbo);
    // Con la pantalla de pie, lo del fondo se junta para que quepa.
    const recoger = (junto) => {
      const [x, z] = junto ? [-1.75, -3.4] : [-4.1, -2.5];
      candil.position.set(x, 0, z);
      llama.position.set(x, 2.1, z);
      lumbre.position.set(x, 2.75, z + 0.25);
      nimbo.position.set(x, 2.5, z - 0.1);
      pila.position.set(junto ? -2.9 : 0, 0, junto ? -1.3 : 0);
    };
    const botella = new Group();
    const vidrio = malla(p.frasco, material, { arista: 0.9 });
    Object.assign(vidrio.material, { transparent: true, opacity: 0.3, depthWrite: false });
    vidrio.castShadow = false;
    botella.add(malla(p.pocion, material, { arista: 0.9 }), malla(p.corcho, material), vidrio);
    botella.position.set(3.05, 0, -1.55);
    pila.add(botella);
    const alAzar = azarFijo(12);
    [[-3.1, 0.02, 1.1], [-2.55, 0.02, 1.5], [-2.95, 0.12, 1.32], [3.5, 0.02, 0.5], [-3.6, 0.02, 0.55]].forEach(([x, y, z], i) => {
      const m = malla(modelos.moneda.moneda, material, { escala: 9, arista: 0.7 });
      m.scale.setScalar(6);
      m.position.set(x, y + 0.03, z);
      m.rotation.set(i === 2 ? 0.16 : 0, alAzar() * 6, i === 2 ? 0.1 : 0);
      escena.add(m);
    });
    // Los otros dados de la bolsa, ya quietos.
    [[8, 2.75, 1.1, 0.72, 0.4], [6, -2.5, -0.75, 0.62, 0.5], [12, 4.05, -0.35, 0.82, 1.1]].forEach(([caras, x, z, tam, giro]) => {
      const f = formaDe(caras);
      const d = new Mesh(crearGeometria(caras), crearMaterial(caras, { sistema, numeros: crearNumeros(caras, { sistema }) }));
      d.scale.setScalar(tam / f.interior);
      d.quaternion.setFromUnitVectors(new Vector3(...f.lados[0].normal), new Vector3(0, -1, 0)).premultiply(new Quaternion().setFromAxisAngle(new Vector3(0, 1, 0), giro));
      d.position.set(x, tam + 0.03, z);
      d.castShadow = d.receiveShadow = true;
      escena.add(d);
    });

    const forma = formaDe(20);
    const numeros = crearNumeros(20, { sistema });
    const dado = new Mesh(crearGeometria(20), crearMaterial(20, { sistema, numeros }));
    dado.castShadow = dado.receiveShadow = true;
    dado.scale.setScalar(1 / forma.interior);
    escena.add(dado);

    // Postura final: el 20 arriba y vuelto hacia quien mira.
    const veinte = forma.lados[forma.valores.indexOf(20)];
    const alto = new Vector3(0, 0.5, 0.87).normalize();
    const fin = new Quaternion().setFromUnitVectors(new Vector3(...veinte.normal), new Vector3(0, 1, 0));
    const letra = new Vector3(...veinte.arriba).applyQuaternion(fin);
    fin.premultiply(new Quaternion().setFromAxisAngle(new Vector3(0, 1, 0), Math.atan2(letra.x, letra.z) * -1 + Math.PI));
    const ladeo = new Quaternion().setFromUnitVectors(new Vector3(0, 1, 0), alto);

    const { uGana, uLuz, uMarca } = dado.material.userData.propios;
    uGana.value.set(...veinte.normal);
    const halo = resplandor('#ffb24a', 5, 0);
    halo.material.depthTest = true;
    const chispas = new Particulas({ cuantas: 260, color: '#ffd27a', tamano: 0.075, peso: 1.1, freno: 1, turbulencia: 0.35, suelo: 0.03 });
    escena.add(halo, chispas.objeto);
    const eje = new Vector3(0.5, 0.25, -0.82).normalize();
    const vuelta = new Quaternion();
    let canto = false;
    let bote = 0;
    let estrecha = false;
    return {
      asentar: 2.6,
      encajar(proporcion) {
        estrecha = proporcion < 1;
        camara.fov = estrecha ? 44 : 32;
        recoger(estrecha);
      },
      orden() {},
      avanzar(t, dt) {
        const i = Math.max(0, BOTES.findIndex(([cuando], k) => k > 0 && t < cuando) - 1);
        const quieto = t >= PARADO;
        const [t0, h, x0, z0] = quieto ? BOTES.at(-1) : BOTES[i];
        const [t1, , x1, z1] = quieto ? [t0 + 1, 0, 0, 0] : BOTES[i + 1];
        const k = quieto ? 0 : (t - t0) / (t1 - t0);
        // El primero solo cae; los demás suben y bajan.
        const y = quieto ? 0 : i === 0 ? h * (1 - k * k) : h * 4 * k * (1 - k);
        const premia = suave(tramo(t, PARADO + 0.12, PARADO + 0.75));
        dado.position.set(x0 + (x1 - x0) * k, 1 + y + premia * 0.42 + Math.sin(t * 1.6) * 0.03 * premia, z0 + (z1 - z0) * k);
        const falta = 1 - frena(tramo(t, 0, PARADO));
        vuelta.setFromAxisAngle(eje, falta * 17 + vibra(t - PARADO, 24, 9) * 0.04);
        dado.quaternion.copy(fin).premultiply(vuelta);
        if (premia) dado.quaternion.premultiply(vuelta.identity().slerp(ladeo, premia));
        if (i > bote && !quieto) {
          bote = i;
          chispas.soltar(16, () => ({ x: x0 + (Math.random() - 0.5), y: 0.05, z: z0 + (Math.random() - 0.5), vx: (Math.random() - 0.5) * 2, vy: 0.4 + Math.random(), vz: (Math.random() - 0.5) * 2, dura: 0.4 + Math.random() * 0.4 }), new Color('#b98a5a'));
        }
        if (!canto && t > PARADO + 0.15) {
          canto = true;
          chispas.soltar(170, () => {
            const a = Math.random() * Math.PI * 2;
            const f = 1.6 + Math.random() * 2.8;
            return { x: Math.cos(a) * 0.8, y: 1, z: Math.sin(a) * 0.8, vx: Math.cos(a) * f, vy: 0.8 + Math.random() * 3.2, vz: Math.sin(a) * f, dura: 0.9 + Math.random() * 1.6 };
          });
        }
        const brillo = Math.exp(-Math.max(0, t - PARADO - 0.15) * 2.4) * (canto ? 1 : 0);
        halo.position.copy(dado.position);
        halo.material.opacity = premia * 0.22 + brillo * 0.35;
        halo.position.z -= 1.2; // por detrás: que no tape el número
        uMarca.value = premia * 0.05 + brillo * 0.25;
        uLuz.value = premia * 0.45 + brillo * 0.5;
        halo.scale.setScalar(6 + brillo * 4);
        premio.intensity = premia * 14 + brillo * 40;
        const tiembla = titilar(t * 0.4);
        vela.intensity = 100 * tiembla;
        lumbre.intensity = 26 * titilar(t);
        nimbo.material.opacity = 0.34 * tiembla;
        llama.userData.poner(t, 0.85, camara);
        chispas.avanzar(dt, t);
        const anda = frena(tramo(t, 0, 3.2));
        const golpe = [0.42, 0.86, 1.18].reduce((s, g, n) => s + vibra(t - g, 55, 12) * (0.07 - n * 0.02), 0);
        camara.position.set(1.1 - anda * 1.1 + Math.sin(t * 0.3) * 0.12, 3.5 + anda * 0.7 + golpe, (estrecha ? 12.6 : 10.4) - anda * 1.3);
        camara.lookAt(0, estrecha ? 0.2 : 0.42, 0);
        return true;
      },
    };
  },
};
