import { Color, Group, Mesh, MeshBasicMaterial, PlaneGeometry, AdditiveBlending, DoubleSide } from 'three';
import { malla } from '../materiales.js';
import { lienzoDe, Particulas, resplandor } from '../efectos.js';
import { arranca, frena, tramo, vibra } from '../curvas.js';
import { bombilla, encuadrar, sol } from './decorado.js';

// Aceros sobre la propia página, sin decorado detrás:
//  «chocar»: dos espadas se cruzan y saltan chispas (empieza el combate).
//  «tajo»: una sola cruza la pantalla y deja su estela (un crítico).
const CHOQUE = 0.34;
const TONOS = { dnd: ['#ffd9a0', '#ff5a3a'], tierramedia: ['#fff0c8', '#ffa64a'], jujutsu: ['#efe4ff', '#a04dff'] };

export default {
  modelos: ['espada'],
  crear({ escena, camara, sistema, modelos, material }) {
    const [claro, vivo] = TONOS[sistema] || TONOS.dnd;
    escena.environmentIntensity = 1.15;
    const golpe = bombilla(claro, 0, [0, 0.1, 0.7], 6);
    escena.add(sol('#fff1dc', 2.6, [-2, 3, 4]), bombilla(vivo, 16, [2.4, -0.6, 1.4]), golpe);

    const p = modelos.espada;
    const espada = () => {
      const g = new Group();
      g.add(malla(p.hoja, material, { fibra: 'y', arista: 0.12 }), malla(p.guarda, material), malla(p.puno, material));
      const centro = new Group();
      g.position.y = -0.55; // gira por donde se cruzan
      centro.add(g);
      escena.add(centro);
      return centro;
    };
    const una = espada();
    const otra = espada();
    una.position.z = 0.02;
    otra.position.z = -0.02;

    // Estela del tajo: una media luna que se apaga.
    const estela = new Mesh(new PlaneGeometry(3.6, 3.6), new MeshBasicMaterial({
      map: lienzoDe(512, 512, (ctx) => {
        for (let k = 0; k < 70; k++) {
          ctx.strokeStyle = `rgba(255,255,255,${0.13 * (1 - k / 70) ** 2})`;
          ctx.lineWidth = 2 + k * 0.7;
          ctx.beginPath();
          ctx.arc(256, 330, 236 - k * 0.9, Math.PI * 1.07, Math.PI * 1.93);
          ctx.stroke();
        }
        const g = ctx.createLinearGradient(0, 0, 512, 0);
        g.addColorStop(0, 'rgba(0,0,0,0)');
        g.addColorStop(0.75, 'rgba(0,0,0,.85)');
        g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.globalCompositeOperation = 'destination-in';
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, 512, 512);
      }),
      color: new Color(claro), transparent: true, opacity: 0, depthWrite: false, blending: AdditiveBlending, side: DoubleSide,
    }));
    estela.position.z = 0.05;
    const destello = resplandor(vivo, 2.6, 0);
    destello.material.color.multiplyScalar(1.8);
    destello.position.z = 0.15;
    const raya = resplandor(vivo, 1, 0);
    raya.material.color.multiplyScalar(4); // el centro llega a blanco
    raya.scale.set(4.2, 0.09, 1);
    raya.position.z = 0.2;
    const chispas = new Particulas({ cuantas: 260, color: vivo, tamano: 0.055, peso: 5.5, freno: 1.2, cola: 11 });
    chispas.color.multiplyScalar(3);
    escena.add(estela, destello, raya, chispas.objeto);

    let que = null;
    let desde = 0;
    let saltaron = false;
    una.visible = otra.visible = false;
    const saltar = (n, fuerza) => chispas.soltar(n, () => {
      const a = Math.random() * Math.PI * 2;
      const f = fuerza * (0.25 + Math.random() ** 2);
      return { x: 0, y: 0.05, z: 0.08, vx: Math.cos(a) * f, vy: Math.sin(a) * f + 0.8, vz: Math.random() * f * 0.4, dura: 0.35 + Math.random() * 0.8, yaEsta: true };
    });
    return {
      asentar: 0.7,
      encajar: (proporcion) => encuadrar(camara, { centro: [0, 0, 0], radio: proporcion < 1 ? 0.72 : 0.8, desde: [0, 0.05, 3] }, proporcion),
      orden(nombre, datos, t) {
        if (nombre !== 'chocar' && nombre !== 'tajo') return;
        que = nombre;
        desde = t;
        saltaron = false;
      },
      avanzar(t, dt) {
        const s = t - desde;
        const base = camara.userData.base;
        if (que === 'chocar') {
          una.visible = otra.visible = true;
          const entra = arranca(tramo(s, 0, CHOQUE));
          const rebote = vibra(s - CHOQUE, 34, 8) * 0.07;
          const sale = arranca(tramo(s, 1.25, 1.75));
          [[una, 1], [otra, -1]].forEach(([e, lado]) => {
            // Llega girando desde fuera y se queda cruzada, temblando del golpe.
            e.rotation.set(0, lado * (1 - entra) * 1.1 + lado * 0.12, lado * (-0.72 - (1 - entra) * 1.5 - rebote - sale * 0.25));
            e.position.x = -lado * (1 - entra) * 1.5;
            e.position.y = -(1 - entra) * 0.5 - sale * 0.12;
          });
          if (!saltaron && s >= CHOQUE) {
            saltaron = true;
            saltar(150, 3.4);
          }
          const luz = s < CHOQUE ? 0 : Math.exp(-(s - CHOQUE) * 7);
          golpe.intensity = luz * 60;
          destello.material.opacity = luz;
          destello.scale.setScalar(1.2 + luz * 2);
          raya.material.opacity = luz * 0.8;
          raya.material.rotation = -0.22;
          camara.position.set(base.x + vibra(s - CHOQUE, 60, 9) * 0.05, base.y + vibra(s - CHOQUE, 47, 9) * 0.05, base.z - frena(tramo(s, CHOQUE, 1.4)) * 0.18);
        } else if (que === 'tajo') {
          una.visible = s < 0.55;
          otra.visible = false;
          const corta = frena(tramo(s, 0.04, 0.34));
          una.rotation.set(0.1, 0.5 - corta, 1.5 - corta * 3.1);
          una.position.set(-0.5 + corta * 1.1, -0.35 + Math.sin(corta * Math.PI) * 0.2, 0.2);
          estela.rotation.z = -0.12;
          estela.position.set(0.05, -0.25, 0.05);
          estela.material.opacity = tramo(s, 0.08, 0.2) * (1 - frena(tramo(s, 0.25, 0.75)));
          estela.scale.setScalar(1 + tramo(s, 0.2, 0.75) * 0.08);
          if (!saltaron && s >= 0.16) {
            saltaron = true;
            saltar(120, 3);
          }
          const luz = s < 0.14 ? 0 : Math.exp(-(s - 0.14) * 8);
          golpe.intensity = luz * 40;
          destello.material.opacity = luz * 0.8;
          raya.material.opacity = luz * 0.9;
          raya.material.rotation = 0.55;
          camara.position.set(base.x + vibra(s - 0.14, 60, 9) * 0.045, base.y - vibra(s - 0.14, 47, 9) * 0.045, base.z);
        }
        const quedan = chispas.avanzar(dt, t);
        return Boolean(que) && (s < 2 || quedan);
      },
    };
  },
};
