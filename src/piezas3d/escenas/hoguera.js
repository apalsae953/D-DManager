import { BufferAttribute, BufferGeometry, Color, ConeGeometry, Group, InstancedMesh, Matrix4, Mesh, MeshBasicMaterial, MeshStandardMaterial, Points, PointsMaterial, Quaternion, SphereGeometry, Vector3 } from 'three';
import { azarFijo } from '../../jujutsu/escenas/utiles.js';
import { malla, rematar } from '../materiales.js';
import { fuego, Particulas, resplandor, titilar } from '../efectos.js';
import { Muelle, suave, tramo } from '../curvas.js';
import { ambiente, bombilla, encuadrar, suelo } from './decorado.js';

// Una hoguera en un claro, de noche. «fuerza» { cuanto } dice lo que le queda (0 a 1) y
// «amanecer» hace pasar la noche entera: el fuego baja y clarea por detrás de los árboles.
const NOCHE = new Color('#05070d');
const ALBA = new Color('#c9805a');

export default {
  modelos: ['hoguera'],
  crear({ escena, camara, modelos, material }) {
    ambiente(escena, { fondo: '#05070d', cerca: 5, lejos: 15, cielo: '#26324a', tierra: '#0b0705', fuerza: 0.5 });
    escena.environmentIntensity = 0.08;
    escena.add(suelo(material('piedra'), { lado: 40, escala: 1.3, tono: '#54442f' }));
    const azar = azarFijo(12);

    // Cielo con estrellas y abetos recortados.
    const estrellas = new BufferGeometry();
    const puntos = Float32Array.from({ length: 260 * 3 });
    for (let i = 0; i < 260; i++) {
      const [a, h] = [azar() * Math.PI, 0.1 + azar() * 0.9];
      puntos.set([Math.cos(a) * 24, 1 + h * 13, -Math.sin(a) * 24], i * 3);
    }
    estrellas.setAttribute('position', new BufferAttribute(puntos, 3));
    const cielo = new Points(estrellas, new PointsMaterial({ color: '#cfdcff', size: 0.07, transparent: true, opacity: 0.8, fog: false }));
    escena.add(cielo);
    const boveda = new Mesh(new SphereGeometry(30, 24, 12), new MeshBasicMaterial({ side: 1, fog: false, vertexColors: true }));
    const alturas = boveda.geometry.attributes.position;
    boveda.geometry.setAttribute('color', new BufferAttribute(new Float32Array(alturas.count * 3), 3));
    const pintarCielo = (alba) => {
      const c = new Color();
      for (let i = 0; i < alturas.count; i++) {
        const h = Math.max(0, alturas.getY(i) / 30);
        c.copy(NOCHE).lerp(new Color('#1a2c50'), alba * 0.8).lerp(ALBA, alba * Math.max(0, 1 - h * 2.6) ** 1.5);
        c.addScalar(0.012 * (1 - h));
        boveda.geometry.attributes.color.setXYZ(i, c.r, c.g, c.b);
      }
      boveda.geometry.attributes.color.needsUpdate = true;
      escena.fog.color.copy(NOCHE).lerp(ALBA, alba * 0.45);
      cielo.material.opacity = 0.8 * (1 - alba);
    };
    escena.add(boveda);
    pintarCielo(0);

    const copa = new ConeGeometry(0.62, 1.5, 9);
    const verde = new MeshStandardMaterial({ color: '#101a14', roughness: 1 });
    const arboles = new InstancedMesh(copa, verde, 26 * 4);
    const m4 = new Matrix4();
    const q = new Quaternion();
    let n = 0;
    for (let i = 0; i < 26; i++) {
      const a = Math.PI * (0.02 + 0.96 * ((i + azar() * 0.7) / 26));
      const lejos = 6.5 + azar() * 6;
      const alto = 1.1 + azar() * 1.1;
      for (let k = 0; k < 4; k++) {
        const e = alto * (1 - k * 0.2);
        q.setFromAxisAngle(new Vector3(0, 1, 0), azar() * 6);
        arboles.setMatrixAt(n++, m4.compose(new Vector3(Math.cos(a) * lejos * 1.5, (0.55 + k * 0.72) * alto, -Math.sin(a) * lejos), q, new Vector3(e, e, e)));
      }
    }
    escena.add(arboles);

    const p = modelos.hoguera;
    const fogata = new Group();
    const gPiedra = rematar(p.piedra.geometria, { escala: 1.6, arista: 0.5 });
    for (let i = 0; i < 11; i++) {
      const roca = new Mesh(gPiedra, material('piedra'));
      const a = (i / 11) * Math.PI * 2 + azar() * 0.15;
      roca.position.set(Math.cos(a) * 0.62, 0.05, Math.sin(a) * 0.62);
      roca.rotation.set(azar() * 0.6, azar() * 6, azar() * 0.6);
      roca.scale.setScalar(0.85 + azar() * 0.5);
      roca.castShadow = roca.receiveShadow = true;
      fogata.add(roca);
    }
    for (let i = 0; i < 6; i++) {
      const palo = malla(p.leno, material, { fibra: 'y', escala: 3, arista: 0.9 });
      const eje = new Group();
      const a = (i / 6) * Math.PI * 2 + 0.3;
      palo.rotation.set(0, i * 1.9, 0);
      eje.add(palo);
      eje.position.set(Math.cos(a) * 0.4, 0.02, Math.sin(a) * 0.4);
      eje.rotation.set(-Math.sin(a) * 0.78, 0, Math.cos(a) * 0.78);
      eje.scale.setScalar(0.86);
      fogata.add(eje);
    }
    const gAscua = rematar(p.ascua.geometria, { escala: 6 });
    const brasas = new InstancedMesh(gAscua, material('ascua'), 80);
    for (let i = 0; i < 80; i++) {
      const [r, a] = [Math.sqrt(azar()) * 0.42, azar() * 7];
      q.setFromAxisAngle(new Vector3(azar(), azar(), azar()).normalize(), azar() * 6);
      brasas.setMatrixAt(i, m4.compose(new Vector3(Math.cos(a) * r, 0.03 + (0.42 - r) * 0.16, Math.sin(a) * r), q, new Vector3(1, 1, 1).multiplyScalar(0.7 + azar())));
    }
    fogata.add(brasas);
    escena.add(fogata);

    const llamas = fuego(1.15, 1.5, 4);
    llamas.position.y = 0.06;
    escena.add(llamas);
    const luz = bombilla('#ff8a34', 20, [0, 0.75, 0.1], 11);
    escena.add(bombilla('#5a78b8', 5, [-1.2, 2.2, 3.4], 9));
    luz.castShadow = true;
    luz.shadow.mapSize.set(512, 512);
    luz.shadow.bias = -0.004;
    luz.shadow.radius = 4;
    const halo = resplandor('#ff7a22', 3.4, 0.34);
    halo.position.y = 0.6;
    const chispas = new Particulas({ cuantas: 110, color: '#ff9a3c', tamano: 0.06, peso: -0.35, freno: 0.35, turbulencia: 0.5 });
    escena.add(luz, halo, chispas.objeto);

    const vigor = new Muelle(1, 9, 5);
    let amanece = -1;
    let resto = 0;
    let vistoAlba = 0;
    return {
      asentar: 3,
      encajar: (proporcion) => encuadrar(camara, { centro: [0, proporcion < 1 ? 0.8 : 0.72, 0], radio: proporcion < 1.2 ? 1.25 : 1, desde: [0.1, 0.42, 2.6] }, proporcion),
      orden(que, datos, t) {
        if (que === 'fuerza') {
          const antes = vigor.meta;
          vigor.meta = 0.12 + 0.88 * (datos?.cuanto ?? 1);
          if (vigor.meta > antes + 0.01) chispas.soltar(40, () => ({ x: (Math.random() - 0.5) * 0.5, y: 0.3, z: (Math.random() - 0.5) * 0.4, vx: (Math.random() - 0.5) * 1.2, vy: 1 + Math.random() * 1.8, vz: (Math.random() - 0.5) * 1.2, dura: 0.9 + Math.random() * 1.2 }));
        } else if (que === 'amanecer') amanece = t;
      },
      avanzar(t, dt) {
        vigor.avanzar(dt);
        const alba = amanece < 0 ? 0 : suave(tramo(t - amanece, 0.7, 2.6));
        if (Math.abs(alba - vistoAlba) > 0.01) pintarCielo((vistoAlba = alba));
        const f = Math.max(0.04, vigor.valor * (1 - alba * 0.8));
        const tiembla = titilar(t, 1);
        llamas.userData.poner(t, f, camara);
        llamas.scale.setScalar(0.62 + f * 0.42);
        luz.intensity = (4 + 24 * f) * tiembla;
        luz.position.x = Math.sin(t * 7.3) * 0.03;
        halo.material.opacity = (0.1 + 0.28 * f) * tiembla;
        material('ascua').emissiveIntensity = 1.3 + 1.6 * (0.5 + 0.5 * Math.sin(t * 1.9)) + f;
        resto += dt * (3 + 20 * f);
        while (resto > 1) {
          resto -= 1;
          chispas.soltar(1, () => ({ x: (Math.random() - 0.5) * 0.4, y: 0.35 + Math.random() * 0.4, z: (Math.random() - 0.5) * 0.3, vx: (Math.random() - 0.5) * 0.35, vy: 0.5 + Math.random() * 0.9, vz: (Math.random() - 0.5) * 0.3, dura: 1 + Math.random() * 1.9 }));
        }
        chispas.avanzar(dt, t);
        return true;
      },
    };
  },
};
