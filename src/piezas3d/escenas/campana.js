import { AdditiveBlending, Color, DoubleSide, Group, Mesh, MeshBasicMaterial, PlaneGeometry, RingGeometry } from 'three';
import { azarFijo } from '../../jujutsu/escenas/utiles.js';
import { malla } from '../materiales.js';
import { lienzoDe, Particulas, resplandor } from '../efectos.js';
import { arranca, frena, tramo, vibra } from '../curvas.js';
import { ambiente, bombilla, sol, suelo } from './decorado.js';
import { cielo, enTelon } from './cielo.js';

// «La campana»: un templo sobre el valle, de noche. El mazo golpea, el bronce tiembla y cada
// onda barre las sombras que rondaban. «golpe» lo repite.
const GOLPE = 0.72;
const TELON = -17;
const ALTO = 2.05; // a qué altura cuelga la boca de la campana

export default {
  modelos: ['campana'],
  crear({ escena, camara, modelos, material }) {
    ambiente(escena, { fondo: '#0a0718', cerca: 5, lejos: 17, cielo: '#5a4aa0', tierra: '#0b0713', fuerza: 0.75 });
    escena.environmentIntensity = 0.4;
    const piso = suelo(material('madera'), { lado: 9, escala: 0.4, tono: '#5a4048' });
    escena.add(piso);
    escena.add(sol('#aebcff', 2.6, [-4, 6, -3.5], 4), bombilla('#ffb070', 34, [1.9, 1.7, 2.7], 9), bombilla('#7a3cff', 14, [-3, 1, 2], 8));

    const telon = cielo({ z: TELON, linde: -0.4, altura: 11, arriba: '#070716', medio: '#1d1850', abajo: '#5a3f9a', clara: '#fff0dc', oscura: '#9c86b4', aura: '#a884ff', niebla: '#4a3c86', monte: '#0e0a24' });
    escena.add(telon.objeto);

    const p = modelos.campana;
    [[-1.7, -0.55], [1.7, -0.55], [-1.7, 1.1], [1.7, 1.1]].forEach(([x, z]) => {
      if (z > 0) return;
      const poste = malla(p.poste, material, { fibra: 'y' });
      poste.position.set(x, 0, z);
      poste.scale.y = 1.35;
      poste.material = poste.material.clone();
      poste.material.color.set('#7c1f1a');
      escena.add(poste);
    });
    [[3.55, -0.55, 1.15], [3.98, -0.55, 1.25]].forEach(([y, z, e]) => {
      const viga = malla(p.viga, material);
      viga.position.set(0, y, z);
      viga.scale.set(e * 1.12, e, e);
      escena.add(viga);
    });

    // La campana cuelga de la viga y se mece desde ahí.
    const colgada = new Group();
    colgada.position.set(0, ALTO + 1.36, -0.55);
    const cuerpo = new Group();
    cuerpo.add(malla(p.cuerpo, material, { arista: 0.8 }), malla(p.relieve, material, { arista: 0.8 }));
    cuerpo.position.y = -1.26;
    colgada.scale.setScalar(1.42);
    colgada.position.y = ALTO + 1.5;
    colgada.add(cuerpo);
    escena.add(colgada);
    const mazo = new Group();
    const palo = new Group();
    palo.add(malla(p.mazo, material, { fibra: 'x' }), malla(p.mazo_cuerda, material));
    // Llega por la derecha, a la altura del loto.
    palo.rotation.y = Math.PI / 2;
    mazo.add(palo);
    escena.add(mazo);

    const mapaOnda = lienzoDe(256, 256, (ctx) => {
      const g = ctx.createRadialGradient(128, 128, 88, 128, 128, 127);
      g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.82, 'rgba(255,255,255,.5)'); g.addColorStop(0.93, '#fff'); g.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = g; ctx.fillRect(0, 0, 256, 256);
    });
    const ondas = [0, 0.16, 0.36].map((retraso, i) => {
      const m = new Mesh(new PlaneGeometry(1, 1), new MeshBasicMaterial({ map: mapaOnda, color: ['#ffe9c4', '#c79bff', '#8b4ff0'][i], transparent: true, opacity: 0, blending: AdditiveBlending, depthWrite: false, side: DoubleSide, fog: false }));
      m.position.set(0, ALTO + 0.45, -0.5 + i * 0.05);
      escena.add(m);
      return { m, retraso };
    });
    const rasante = new Mesh(new RingGeometry(0.86, 1, 72), new MeshBasicMaterial({ color: '#b98cff', transparent: true, opacity: 0, blending: AdditiveBlending, depthWrite: false, side: DoubleSide, fog: false }));
    rasante.rotation.x = -Math.PI / 2;
    rasante.position.set(0, 0.02, -0.5);
    const luz = bombilla('#ffdca8', 0, [0.9, ALTO + 0.4, 0.7], 8);
    const destello = resplandor('#ffe2b0', 2.6, 0);
    destello.position.set(0.62, ALTO + 0.22, 0);
    escena.add(rasante, luz, destello);

    // Sombras que flotan hasta que las alcanza la onda.
    const azar = azarFijo(3);
    const jiron = lienzoDe(64, 64, (ctx) => {
      // Aquí manda lo claro que sea, no la transparencia.
      ctx.fillStyle = '#000';
      ctx.fillRect(0, 0, 64, 64);
      ctx.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 9; i++) {
        const [x, y, r] = [32 + (azar() - 0.5) * 22, 32 + (azar() - 0.5) * 26, 7 + azar() * 13];
        const g = ctx.createRadialGradient(x, y, 0, x, y, r);
        g.addColorStop(0, 'rgba(255,255,255,.5)'); g.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = g; ctx.fillRect(0, 0, 64, 64);
      }
    });
    const sombras = Array.from({ length: 26 }, (_, i) => {
      const m = new Mesh(new PlaneGeometry(1, 1), new MeshBasicMaterial({ alphaMap: jiron, color: '#07030f', transparent: true, opacity: 0.85, depthWrite: false, fog: false }));
      const [a, r] = [azar() * Math.PI * 2, 1.1 + azar() * 2.4];
      m.userData = { a, r, y: 0.5 + azar() * 3, e: 0.8 + azar() * 1.1, fase: i };
      escena.add(m);
      return m;
    });
    const motas = new Particulas({ cuantas: 260, color: '#c79bff', tamano: 0.055, freno: 1.1, turbulencia: 0.25 });
    escena.add(motas.objeto);

    let golpea = 0;
    let sono = false;
    let estrecha = false;
    const violeta = new Color('#b06bff');
    return {
      asentar: 1.5,
      encajar(proporcion) {
        estrecha = proporcion < 1;
        camara.fov = estrecha ? 54 : 40;
        // La luna asoma tras la campana, desde donde acaba mirando la cámara.
        camara.position.set(0.45, 1.35, estrecha ? 6.1 : 4.6);
        camara.lookAt(0, ALTO + 0.16, -0.5);
        const c = enTelon(camara, TELON, estrecha ? 0.3 : 0.33, estrecha ? 0.2 : 0.37);
        telon.u.luna.value.set(c.x, c.y, estrecha ? 2.7 : 3.1);
      },
      orden(que, datos, t) {
        if (que !== 'golpe') return;
        golpea = t;
        sono = false;
      },
      avanzar(t, dt) {
        const s = t - golpea;
        telon.u.t.value = t;
        // El mazo toma impulso, golpea y se va meciéndose.
        const atras = Math.sin(tramo(s, 0, GOLPE * 0.72) * Math.PI * 0.5) * 0.62;
        const va = arranca(tramo(s, GOLPE * 0.72, GOLPE));
        const x = s < GOLPE ? atras * (1 - va) : 0.42 * frena(tramo(s, GOLPE, GOLPE + 0.6)) * (0.75 + 0.25 * Math.cos((s - GOLPE) * 2.2));
        mazo.position.set(1.4 + x, ALTO + 0.14 + x * x * 0.12, -0.55);
        const r = s - GOLPE;
        colgada.rotation.z = vibra(r, 4.4, 0.55) * 0.075;
        colgada.position.x = vibra(r, 88, 4) * 0.012;
        if (!sono && r >= 0) {
          sono = true;
          motas.soltar(50, () => {
            const a = Math.random() * Math.PI * 2;
            return { x: 0.6, y: ALTO + 0.3, z: -0.3, vx: Math.cos(a) * 2 + 0.6, vy: Math.sin(a) * 2, vz: Math.random() * 1.6, dura: 0.5 + Math.random() * 0.8 };
          }, new Color('#ffd9a0'));
        }
        const fogonazo = r < 0 ? 0 : Math.exp(-r * 5);
        telon.u.fuerza.value = 1 + (r > 0 ? Math.exp(-r * 2.2) * 0.35 : 0);
        luz.intensity = fogonazo * 60;
        destello.material.opacity = fogonazo;
        ondas.forEach(({ m, retraso }) => {
          const k = tramo(r, retraso, retraso + 1.5);
          m.scale.setScalar(1 + frena(k) * 11);
          m.material.opacity = k > 0 && k < 1 ? (1 - k) ** 1.6 * 0.75 : 0;
          m.lookAt(camara.position);
        });
        const k = tramo(r, 0, 1.3);
        rasante.scale.setScalar(0.3 + frena(k) * 7);
        rasante.material.opacity = r > 0 ? (1 - k) * 0.5 : 0;
        const frente = r < 0 ? 0 : frena(tramo(r, 0, 1.5)) * 5.5;
        sombras.forEach((m) => {
          const d = m.userData;
          const a = d.a + t * 0.16;
          m.position.set(Math.cos(a) * d.r, d.y + Math.sin(t * 0.8 + d.fase) * 0.13, Math.sin(a) * d.r * 0.7 - 0.3);
          m.lookAt(camara.position);
          m.scale.set(d.e * (1 + 0.15 * Math.sin(t * 2 + d.fase)), d.e * 1.25, 1);
          const lejos = Math.hypot(m.position.x, m.position.y - ALTO - 0.4);
          if (r > 0 && lejos < frente && !d.limpia) {
            d.limpia = t;
            motas.soltar(8, () => ({ x: m.position.x + (Math.random() - 0.5) * 0.4, y: m.position.y + (Math.random() - 0.5) * 0.4, z: m.position.z, vx: m.position.x * 0.5 + (Math.random() - 0.5), vy: 0.4 + Math.random(), vz: Math.random() * 0.5, dura: 0.7 + Math.random() }), violeta);
          }
          m.material.opacity = 0.85 * tramo(t, 0, 0.4) * (d.limpia ? 1 - tramo(t - d.limpia, 0, 0.35) : 1);
        });
        motas.avanzar(dt, t);
        const anda = frena(tramo(t, 0, 3.4));
        const tiembla = vibra(r, 50, 7) * 0.03;
        camara.position.set(1.15 - anda * 0.7 + tiembla, 1.15 + anda * 0.2 + tiembla * 0.6, (estrecha ? 7 : 5.5) - anda * 0.9);
        camara.lookAt(0, ALTO + 0.16, -0.5);
        return true;
      },
    };
  },
};
