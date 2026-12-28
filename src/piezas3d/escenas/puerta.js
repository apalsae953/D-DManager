import { Color, DirectionalLight, DoubleSide, Group, InstancedMesh, Matrix4, Mesh, MeshBasicMaterial, MeshStandardMaterial, Path, PlaneGeometry, Quaternion, Shape, ShapeGeometry, SpotLight, Vector3 } from 'three';
import { azarFijo } from '../../jujutsu/escenas/utiles.js';
import { malla, rematar } from '../materiales.js';
import { fuego, lienzoDe, Particulas, resplandor, titilar } from '../efectos.js';
import { frena, suave, tramo, vibra } from '../curvas.js';
import { bruma, perfila, tela } from '../contraluz.js';
import { ambiente, bombilla, foco, suelo } from './decorado.js';

// «El umbral»: cuatro héroes ante una puerta de mazmorra que se abre sola. Entra andando la
// cámara, las hojas ceden y la luz de dentro les recorta el perfil y alarga sus sombras.
const HOJA = 0.8;
// La puerta se hace mayor que su modelo: así la luz los alcanza a los cuatro.
const PUERTA = 1.34;
// Quién, dónde (x, z), cuánto se gira y su tamaño.
const GRUPO = [['maga', -1.42, 1.0, -0.16, 1], ['paladin', -0.5, 0.72, -0.05, 1], ['enano', 0.46, 1.12, 0.1, 1.02], ['exploradora', 1.4, 0.8, 0.16, 1]];
// Las telas: cuánta luz dejan pasar, desde qué altura cuelgan y cuánto vuelan.
const TELAS = { capa: { luz: 0.13, alto: 1.5, vuelo: 1.3 }, capa_verde: { luz: 0.16, alto: 1.4 }, tunica: { luz: 0.2, alto: 1.0, vuelo: 0.6 }, esclavina: { luz: 0.15, alto: 1.3, vuelo: 0.3 }, fieltro: { luz: 0.1, vuelo: 0 }, plumas: { luz: 0.3, alto: 1.9, vuelo: 0.5 } };
const OTRA = { exploradora: { capa: 'capa_verde' } };

export default {
  modelos: ['puerta', 'heroe_paladin', 'heroe_maga', 'heroe_enano', 'heroe_exploradora'],
  materiales: {
    piedra: { color: '#655b50', escala: 0.9 },
    dovela: { color: '#7d7060', dibujo: 'roca', metal: 0, rugoso: 0.95, escala: 0.9, relieve: 3, claro: [0.32, 1.12] },
    losas: { rugoso: 0.7, relieve: 5 },
    capa: { color: '#7d1418', metal: 0, rugoso: 0.88, dibujo: 'tela', escala: 5, relieve: 0.8, claro: [0.55, 1.1] },
    capa_verde: { color: '#39553a', metal: 0, rugoso: 0.92, dibujo: 'tela', escala: 5, relieve: 1, claro: [0.5, 1.1] },
    tunica: { color: '#2a3564', metal: 0, rugoso: 0.86, dibujo: 'tela', escala: 5, relieve: 0.8, claro: [0.55, 1.1] },
    esclavina: { color: '#3d2f66', metal: 0, rugoso: 0.86, dibujo: 'tela', escala: 6, relieve: 1, claro: [0.5, 1.1] },
    fieltro: { color: '#211a38', metal: 0, rugoso: 0.95, dibujo: 'tela', escala: 6, relieve: 1, claro: [0.5, 1.1] },
    ropa: { color: '#6b5138', metal: 0, rugoso: 0.94, dibujo: 'tela', escala: 7, relieve: 1.2, claro: [0.5, 1.1] },
    manta: { color: '#8a4a34', metal: 0, rugoso: 0.96, dibujo: 'tela', escala: 8, relieve: 1.6, claro: [0.5, 1.1] },
    pelaje: { color: '#75604b', metal: 0, rugoso: 0.95, dibujo: 'veta', escala: 9, relieve: 1, claro: [0.35, 1.15] },
    pelo: { color: '#7a4422', metal: 0, rugoso: 0.5, dibujo: 'veta', escala: 12, relieve: 0.8, claro: [0.45, 1.15] },
    piel: { color: '#b07f64', metal: 0, rugoso: 0.62, dibujo: 'roca', escala: 3, relieve: 0.2, claro: [0.85, 1.05] },
    plumas: { color: '#a3201f', metal: 0, rugoso: 0.8, dibujo: 'veta', escala: 16, relieve: 0.4, claro: [0.5, 1.1] },
    cristal: { color: '#9fdcff', metal: 0, rugoso: 0.12, dibujo: 'pulido', escala: 4, relieve: 0, claro: [0.8, 1.1], brilla: '#4fb8ff' },
    cota: { color: '#8f949b', metal: 0.9, rugoso: 0.48, dibujo: 'cota', escala: 5, relieve: 3, claro: [0.12, 1.1] },
    acero: { color: '#aeb6bf', metal: 1, rugoso: 0.36, dibujo: 'forja', escala: 2.4, relieve: 0.35, claro: [0.6, 1.05] },
    filo: { color: '#d5dbe2', metal: 1, rugoso: 0.24, dibujo: 'pulido', escala: 2.2, relieve: 0.1, claro: [0.8, 1.05] },
    madera: { color: '#6d4a30', escala: 3 },
    cuero: { color: '#5e3c28', rugoso: 0.6 },
  },
  crear({ escena, camara, modelos, material }) {
    ambiente(escena, { fondo: '#060404', cerca: 6, lejos: 13, cielo: '#4b4a5c', tierra: '#120a06', fuerza: 0.3 });
    escena.environmentIntensity = 0.1;
    const p = modelos.puerta;
    const azar = azarFijo(4);
    const losa = suelo(material('losas'), { lado: 18, escala: 0.36, tono: '#a8957f' });
    escena.add(losa);

    // Muro de sillares alrededor del arco.
    const gSillar = rematar(p.ladrillo.geometria, { escala: 1.2 });
    const sitios = [];
    for (let fila = 0; fila < 21; fila++) for (let i = -11; i <= 11; i++) {
      const x = (i + (fila % 2) * 0.5) * 0.585;
      const y = 0.14 + fila * 0.288;
      const dentro = y < 1.7 * PUERTA ? Math.abs(x) < 1.1 * PUERTA : Math.hypot(x, y - 1.7 * PUERTA) < 1.14 * PUERTA;
      if (!dentro) sitios.push([x, y]);
    }
    const muro = new InstancedMesh(gSillar, material('piedra'), sitios.length);
    const m4 = new Matrix4();
    const q = new Quaternion();
    const eje = new Vector3();
    sitios.forEach(([x, y], i) => {
      q.setFromAxisAngle(eje.set(azar() - 0.5, azar() - 0.5, azar() - 0.5).normalize(), azar() * 0.035);
      muro.setMatrixAt(i, m4.compose(new Vector3(x, y, -0.06 + azar() * 0.05), q, new Vector3(1.02, 1.01, 1)));
      const v = 0.55 + azar() * 0.5;
      muro.setColorAt(i, new Color(v, v * (0.94 + azar() * 0.06), v * (0.86 + azar() * 0.1)));
    });
    muro.castShadow = muro.receiveShadow = true;
    // Detrás, la argamasa: tapa las juntas para que la luz solo salga por el vano.
    const pared = new Shape([[-9, -1], [9, -1], [9, 7], [-9, 7]].map(([x, y]) => ({ x, y })));
    const vano = new Path();
    vano.moveTo(-0.9 * PUERTA, -0.5);
    vano.lineTo(-0.9 * PUERTA, 1.7 * PUERTA);
    vano.absarc(0, 1.7 * PUERTA, 0.9 * PUERTA, Math.PI, 0, true);
    vano.lineTo(0.9 * PUERTA, -0.5);
    pared.holes.push(vano);
    const mortero = new Mesh(new ShapeGeometry(pared, 20), new MeshStandardMaterial({ color: '#2a2019', roughness: 1, side: DoubleSide }));
    mortero.position.z = -0.02;
    mortero.castShadow = true;
    const portal = new Group();
    portal.scale.setScalar(PUERTA);
    const arcada = (tono) => {
      const a = malla(p.arco, material, { material: 'dovela', tono, tabla: (x, y) => Math.floor(Math.atan2(y - 1.7, x) * 3.5) + (y < 1.7 ? Math.floor(y / 0.34) * 9 + Math.sign(x) * 4 : 0) });
      a.receiveShadow = false; // la luz le entra tan de lado que saldrían rayas
      portal.add(a);
      return a;
    };
    arcada(0.3);
    escena.add(muro, mortero, portal);

    const hojas = [1, -1].map((lado) => {
      const h = new Group();
      const cuerpo = new Group();
      cuerpo.add(malla(p.hoja_madera, material, { fibra: 'y', tabla: (x) => Math.floor((x + 0.8) / 0.196) }), malla(p.hoja_hierro, material));
      cuerpo.position.x = HOJA;
      h.add(cuerpo);
      h.position.x = -HOJA * lado;
      // La otra hoja es la misma dada la vuelta.
      if (lado < 0) h.rotation.y = Math.PI;
      portal.add(h);
      return h;
    });

    // Lo que hay detrás: un pasillo de arcos y, al fondo, una luz que ciega.
    const claridad = new Mesh(new PlaneGeometry(4.4, 4.4), new MeshBasicMaterial({
      map: lienzoDe(256, 256, (ctx) => {
        const g = ctx.createRadialGradient(128, 134, 4, 128, 128, 150);
        g.addColorStop(0, '#fff6e2'); g.addColorStop(0.1, '#ffe2ad'); g.addColorStop(0.24, '#f2a552'); g.addColorStop(0.42, '#bd5c1c'); g.addColorStop(0.7, '#5c2409'); g.addColorStop(1, '#240b04');
        ctx.fillStyle = g; ctx.fillRect(0, 0, 256, 256);
      }), fog: false, toneMapped: false,
    }));
    claridad.position.set(0, 1.35, -6.6);
    escena.add(claridad);
    claridad.scale.setScalar(1.5);
    const neblina = [-1.5, -3, -4.7].map((z, i) => {
      const arco = arcada(0.2);
      arco.position.set(0, i * -0.06, z);
      arco.scale.set(1.04 + i * 0.13, 1.02 + i * 0.05, 1.3);
      arco.castShadow = false;
      const velo = resplandor('#ff7428', 3.4, 0);
      velo.position.set(0, 1.2, z - 0.7);
      velo.material.depthTest = true;
      portal.add(velo);
      return velo;
    });
    // El suelo del pasillo, encendido desde el fondo: así no se ve dónde acaba.
    const reguero = new Mesh(new PlaneGeometry(3.4, 7).rotateX(-Math.PI / 2), new MeshBasicMaterial({
      map: lienzoDe(64, 256, (ctx) => {
        const g = ctx.createLinearGradient(0, 0, 0, 256);
        g.addColorStop(0, 'rgba(236,150,72,0.95)'); g.addColorStop(0.45, 'rgba(226,130,56,0.6)'); g.addColorStop(0.75, 'rgba(216,116,44,0.32)'); g.addColorStop(1, 'rgba(210,110,40,0)');
        ctx.fillStyle = g; ctx.fillRect(0, 0, 64, 256);
      }), transparent: true, opacity: 0, depthWrite: false, fog: false, toneMapped: false,
    }));
    reguero.position.set(0, 0.012, -3.1);
    escena.add(reguero);
    // Alta y cerca de la puerta: las sombras caben enteras en el suelo que se ve.
    const dentro = foco('#ffbd74', 0, [0, 3.75, -1.8], [0, 0.2, 1.7], 0.9);
    dentro.shadow.mapSize.set(2048, 2048);
    dentro.shadow.radius = 3;
    dentro.shadow.normalBias = 0.03;
    dentro.shadow.camera.near = 1;
    const halo = resplandor('#ff9c3e', 5.4, 0);
    halo.position.set(0, 1.7, 0.1);
    halo.material.depthTest = true; // los héroes lo tapan
    halo.material.toneMapped = false;
    const aire = bruma(dentro);
    escena.add(dentro, dentro.target, halo, aire);

    // Antorchas, una a cada lado.
    const teas = [-1, 1].map((lado) => {
      const g = new Group();
      g.add(malla(p.antorcha_madera, material, { fibra: 'y' }), malla(p.antorcha_hierro, material));
      g.position.set(lado * 2.6, 1.92, 0.12);
      const f = fuego(0.42, 0.62, 3);
      f.position.set(lado * 2.6, 2.13, 0.4);
      const l = bombilla('#ff9a55', 6, [lado * 2.6, 2.4, 0.5], 6);
      escena.add(g, f, l);
      return { f, l };
    });

    // Los héroes, de espaldas a quien mira. Un poco de luz fría deja adivinar los colores.
    const telas = new Set();
    const heroes = GRUPO.map(([quien, x, z, giro, tam]) => {
      const g = new Group();
      Object.values(modelos[`heroe_${quien}`]).forEach((pieza) => {
        const nombre = OTRA[quien]?.[pieza.material] || pieza.material;
        const m = material(nombre);
        if (!TELAS[nombre]) perfila(m);
        else if (!telas.has(m)) telas.add(tela(m, TELAS[nombre]));
        g.add(malla(pieza, m, { fibra: 'y', arista: ['acero', 'hierro', 'oro', 'cuero'].includes(nombre) ? 1.1 : 3.2 }));
      });
      g.position.set(x, 0, z);
      g.rotation.y = giro;
      g.scale.setScalar(tam);
      escena.add(g);
      return g;
    });
    const fria = new DirectionalLight('#8ea6e8', 0);
    fria.position.set(-3.5, 5, 6.5);
    // Desde detrás de cada antorcha, sin tocar el muro: despega del fondo a los de los lados.
    const recortes = [-1, 1].map((lado) => {
      const l = new SpotLight('#ffa968', 0, 5, 0.44, 0.8, 1.4);
      l.position.set(lado * 2.7, 2.6, 0.3);
      l.target.position.set(lado * 1.38, 1.1, 1.15);
      escena.add(l, l.target);
      return l;
    });
    const magia = bombilla('#5cbcff', 0, [-1.82, 1.78, 0.85], 2.6);
    const chispa = resplandor('#6cc4ff', 0.5, 0);
    chispa.position.set(-1.84, 1.75, 0.95);
    escena.add(fria, magia, chispa);

    const polvo = new Particulas({ cuantas: 150, color: '#ffce86', tamano: 0.035, freno: 0.2, turbulencia: 0.16 });
    escena.add(polvo.objeto);
    let resto = 0;
    let estrecha = false;
    return {
      asentar: 2.8,
      encajar(proporcion) {
        estrecha = proporcion < 1;
        camara.fov = estrecha ? 50 : 36;
      },
      orden() {},
      avanzar(t, dt) {
        // Cede a los 0,45 s, se atranca un instante y termina de abrirse.
        const abre = 0.09 * frena(tramo(t, 0.45, 0.7)) + 0.91 * suave(tramo(t, 0.82, 2.35));
        const golpe = vibra(t - 0.45, 38, 7) * 0.012;
        hojas[0].rotation.y = abre * 1.72 + golpe;
        hojas[1].rotation.y = Math.PI - abre * 1.62 - golpe;
        const luz = Math.min(1, abre * 1.25);
        dentro.intensity = luz * 62;
        aire.userData.poner(luz * 0.013, t);
        telas.forEach((m) => {
          m.userData.aire.hora.value = t;
          m.userData.aire.soplo.value = abre * (0.75 + 0.25 * Math.sin(t * 0.8)) + tramo(t, 0.8, 1.6) * (1 - tramo(t, 1.6, 3.4)) * 0.9;
        });
        halo.material.opacity = luz * 0.07;
        reguero.material.opacity = luz * 0.85;
        claridad.material.color.setScalar(0.2 + luz * 0.75);
        neblina.forEach((m, i) => (m.material.opacity = luz * (0.05 + 0.015 * Math.sin(t * 0.7 + i * 2))));
        fria.intensity = 0.5 + luz * 0.1;
        const latido = tramo(t, 0.3, 1.2) * (0.8 + 0.2 * Math.sin(t * 2.7));
        magia.intensity = latido * 1.6;
        chispa.material.opacity = latido * 0.6;
        teas.forEach(({ f, l }, i) => {
          f.userData.poner(t + i * 3, 0.8, camara);
          l.intensity = 3.4 * titilar(t, i * 4);
          recortes[i].intensity = 11 * titilar(t, i * 4);
        });
        heroes.forEach((g, i) => {
          g.scale.y = g.scale.x * (1 + Math.sin(t * 1.5 + i) * 0.004);
          g.rotation.z = Math.sin(t * 0.9 + i * 1.7) * 0.006;
        });
        resto += dt * (12 + luz * 40);
        while (resto > 1) {
          resto -= 1;
          polvo.soltar(1, () => ({ x: (Math.random() - 0.5) * 3, y: Math.random() * 2.6, z: Math.random() * 2, vx: (Math.random() - 0.5) * 0.1, vy: 0.04, vz: luz * (0.1 + Math.random() * 0.5), dura: 1.6 + Math.random() * 1.6 }));
        }
        polvo.avanzar(dt, t);
        const anda = frena(tramo(t, 0, 3.4));
        // Los pies quedan por encima del título.
        camara.position.set(Math.sin(t * 0.5) * 0.06 + (1 - anda) * 0.4, estrecha ? 2.3 : 2.15, (estrecha ? 12 : 8.9) - anda * 1.35);
        camara.lookAt(0, estrecha ? 0.9 : 0.78, 0);
        return true;
      },
    };
  },
};
