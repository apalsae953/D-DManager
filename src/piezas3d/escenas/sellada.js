import { Group } from 'three';
import { malla } from '../materiales.js';
import { haces, Particulas, resplandor } from '../efectos.js';
import { arranca, frena, suave, tramo, vibra } from '../curvas.js';
import { ambiente, bombilla, encuadrar, foco, suelo } from './decorado.js';

// Una caja lacada, atada y con papeles pegados. «abrir» quema los papeles, suelta el cordón y
// aparta la tapa: lo de dentro no se ve, solo alumbra.
const PAPELES = [
  // x, y, z, giros: dos en el frente y uno que cruza de la tapa al frente.
  { en: [-0.05, 0.5, 0.356], giro: [0, 0, 0.09], escala: 1 },
  { en: [0.13, 0.44, 0.352], giro: [0, 0, -0.13], escala: 0.86 },
  { en: [0.02, 0.566, 0.24], giro: [-Math.PI / 2, 0, 0.35], escala: 0.9 },
];

// Hace que un material se consuma: el borde arde antes de desaparecer.
function consumible(material, color) {
  const m = material.clone();
  const u = { value: 0 };
  m.onBeforeCompile = (s) => {
    s.uniforms.quemado = u;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vSitio;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvSitio = position;');
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', `#include <common>
uniform float quemado; varying vec3 vSitio;
float qAzar(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
float qRuido(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f); return mix(mix(qAzar(i), qAzar(i+vec2(1,0)), f.x), mix(qAzar(i+vec2(0,1)), qAzar(i+vec2(1,1)), f.x), f.y); }`)
      .replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>
vec2 qp = vSitio.xy + vSitio.z * 0.7;
float qn = 0.6 * qRuido(qp * 16.0) + 0.4 * qRuido(qp * 47.0);
float qd = qn + 0.02 - quemado * 1.08;
if (qd < 0.0) discard;`)
      .replace('#include <map_fragment>', `#include <map_fragment>
diffuseColor.rgb *= mix(1.0, smoothstep(0.06, 0.34, qd), step(0.001, quemado));`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
totalEmissiveRadiance += ${color} * (1.0 - smoothstep(0.0, 0.1, qd)) * step(0.001, quemado) * 7.0;`);
  };
  m.userData = { ...material.userData, quemar: (x) => (u.value = x) };
  return m;
}

export default {
  modelos: ['sellada'],
  crear({ escena, camara, modelos, material }) {
    ambiente(escena, { fondo: '#08060d', cerca: 3, lejos: 7, cielo: '#4a3a6e', tierra: '#0a0710', fuerza: 0.8 });
    escena.environmentIntensity = 0.7;
    escena.add(suelo(material('madera'), { escala: 0.55, tono: '#5c4a52' }));
    const principal = foco('#ffe6d2', 24, [-1.9, 3, 2.7], [0, 0.3, 0], 0.6);
    const contra = bombilla('#8b3cff', 16, [2.2, 1.3, -1.8]);
    const interior = bombilla('#a24dff', 0, [0, 0.6, 0.05], 5);
    escena.add(principal, principal.target, contra, interior);

    const p = modelos.sellada;
    const todo = new Group();
    todo.rotation.y = -0.38;
    escena.add(todo);
    todo.add(malla(p.caja, material), malla(p.herraje, material));
    const tapa = new Group();
    tapa.add(malla(p.tapa, material), malla(p.tapa_laton, material));
    todo.add(tapa);
    const papel = consumible(material('papel'), 'vec3(0.62, 0.22, 1.0)');
    const tinta = consumible(material('tinta'), 'vec3(0.62, 0.22, 1.0)');
    const cordon = consumible(material('cordon'), 'vec3(1.0, 0.16, 0.3)');
    const atadura = malla(p.cordon, cordon);
    todo.add(atadura);
    PAPELES.forEach(({ en, giro, escala }) => {
      const hoja = new Group();
      hoja.add(malla(p.papel, papel), malla(p.trazo, tinta));
      hoja.position.set(...en);
      hoja.rotation.set(...giro);
      hoja.scale.setScalar(escala);
      todo.add(hoja);
    });

    const rayos = haces('#9a4dff', 9, 2.4, 1.7);
    rayos.position.set(0, 0.42, 0);
    const brillo = resplandor('#8d3dff', 2, 0);
    brillo.position.set(0, 0.6, 0.1);
    todo.add(rayos, brillo);
    const motas = new Particulas({ cuantas: 220, color: '#b678ff', tamano: 0.05, freno: 0.5, turbulencia: 0.3 });
    escena.add(motas.objeto);

    let abre = -1;
    let ultimo = 0;
    return {
      asentar: 4,
      encajar: (proporcion) => encuadrar(camara, { centro: [0, 0.38, 0], radio: proporcion < 1.2 ? 0.92 : 0.76, desde: [0.2, 1.05, 2.6] }, proporcion),
      orden(que, datos, t) {
        if (que === 'abrir') abre = t;
      },
      avanzar(t, dt) {
        if (abre < 0) {
          // Cerrada, de vez en cuando algo empuja desde dentro.
          const empuje = Math.max(0, Math.sin(t * 0.9)) ** 24;
          tapa.position.y = empuje * 0.006;
          interior.intensity = empuje * 5;
          todo.rotation.z = empuje * Math.sin(t * 60) * 0.004;
          return true;
        }
        const s = t - abre;
        const arde = tramo(s, 0.05, 0.85);
        papel.userData.quemar(arde);
        tinta.userData.quemar(arde);
        cordon.userData.quemar(tramo(s, 0.4, 1.05));
        atadura.position.y = -arranca(tramo(s, 0.5, 1.05)) * 0.05;
        atadura.visible = s < 1.05;
        const salta = tramo(s, 0.95, 1.9);
        tapa.position.set(0, Math.sin(Math.min(1, salta * 1.15) * Math.PI * 0.86) * 0.3 * (1 - salta * 0.3) - suave(tramo(salta, 0.55, 1)) * 0.27, -frena(salta) * 0.62);
        tapa.rotation.x = -suave(salta) * 0.95;
        todo.rotation.z = s < 0.95 ? Math.sin(s * 48) * 0.006 * tramo(s, 0.2, 0.9) : vibra(s - 0.95, 26, 6) * 0.01;
        const luz = frena(tramo(s, 0.95, 1.5));
        const queda = 0.45 + 0.55 * (1 - tramo(s, 1.8, 3.6));
        interior.intensity = 6 * arde * (1 - luz) + luz * queda * 24 * (1 + 0.12 * Math.sin(t * 5));
        brillo.material.opacity = luz * queda * 0.8;
        rayos.userData.poner(luz * queda * 0.8, t);
        ultimo += dt * (s < 0.95 ? 70 * arde : s < 2 ? 90 : 14);
        while (ultimo > 1) {
          ultimo -= 1;
          const a = Math.random() * Math.PI * 2;
          if (s < 0.95) motas.soltar(1, () => ({ x: (Math.random() - 0.4) * 0.4, y: 0.2 + Math.random() * 0.35, z: 0.38, vx: 0, vy: 0.2 + Math.random() * 0.4, vz: 0.05, dura: 0.6 + Math.random() * 0.7 }));
          else motas.soltar(1, () => ({ x: Math.cos(a) * 0.3, y: 0.45, z: Math.sin(a) * 0.18, vx: -Math.sin(a) * 0.45, vy: 0.35 + Math.random() * 0.9, vz: Math.cos(a) * 0.45, dura: 1.2 + Math.random() * 1.6 }));
        }
        motas.avanzar(dt, t);
        return true;
      },
    };
  },
};
