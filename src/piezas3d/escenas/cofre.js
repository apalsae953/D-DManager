import { DynamicDrawUsage, Group, InstancedMesh, Matrix4, Quaternion, Vector3 } from 'three';
import { malla, rematar } from '../materiales.js';
import { haces, Particulas, resplandor, titilar } from '../efectos.js';
import { frena, rebota, tramo, vibra } from '../curvas.js';
import { ambiente, bombilla, encuadrar, foco, suelo } from './decorado.js';

// Un cofre en el suelo de una cámara. «abrir» levanta la tapa y saltan las monedas; con
// `cuanto` (0 a 1) se dice si el tesoro es pobre o de los que se cantan.
const TONOS = {
  dnd: { fondo: '#0b0807', luz: '#ffb877', contra: '#c8452a', cielo: '#5a4334' },
  tierramedia: { fondo: '#090b08', luz: '#ffc584', contra: '#7f9a5c', cielo: '#4d5240' },
};
const SUELTAS = 90;
const DENTRO = 190;
const BISAGRA = [0, 0.5, -0.36];
const TABLA_CAJA = Object.assign((x, y) => Math.min(2, Math.floor(y * 6)), { caras: true });
const TABLA_TAPA = (x, y, z) => 20 + Math.floor((Math.atan2(z, y - 0.385) * (180 / Math.PI) + 71.8) / 17.95);

export default {
  modelos: ['cofre', 'moneda'],
  crear({ escena, camara, sistema, modelos, material }) {
    const c = TONOS[sistema] || TONOS.dnd;
    ambiente(escena, { fondo: c.fondo, cerca: 3.2, lejos: 7.5, cielo: c.cielo, tierra: '#120c08', fuerza: 0.7 });
    escena.add(suelo(material('losas'), { escala: 0.42, tono: '#b3a28e' }));
    const principal = foco(c.luz, 34, [-2.1, 3, 2.6], [0, 0.3, 0], 0.62);
    const contra = bombilla(c.contra, 9, [2.4, 1.5, -1.9]);
    const interior = bombilla('#ffb52e', 0, [0, 0.62, 0.05], 5);
    escena.add(principal, principal.target, contra, interior);

    const p = modelos.cofre;
    const cofre = new Group();
    const caja = new Group();
    const tapa = new Group();
    caja.add(malla(p.caja_madera, material, { tabla: TABLA_CAJA }), malla(p.caja_hierro, material), malla(p.caja_laton, material));
    [malla(p.tapa_madera, material, { tabla: TABLA_TAPA }), malla(p.tapa_hierro, material)].forEach((m) => {
      m.position.set(-BISAGRA[0], -BISAGRA[1], -BISAGRA[2]);
      tapa.add(m);
    });
    tapa.position.set(...BISAGRA);
    cofre.add(caja, tapa);
    cofre.rotation.y = -0.42;
    escena.add(cofre);

    // El montón de dentro: una cúpula de monedas de canto, tumbadas y a medio caer.
    const gMoneda = rematar(modelos.moneda.moneda.geometria, { escala: 9, arista: 0.7 });
    const oro = material('oro');
    const monton = new InstancedMesh(gMoneda, oro, DENTRO);
    const m4 = new Matrix4();
    const q = new Quaternion();
    const v = new Vector3();
    const uno = new Vector3(1, 1, 1);
    const eje = new Vector3();
    for (let i = 0; i < DENTRO; i++) {
      const r = Math.sqrt((i + 0.5) / DENTRO);
      const a = i * 2.39996;
      v.set(Math.cos(a) * r * 0.5, 0.41 - r * r * 0.1 + ((i * 7) % 5) * 0.006, Math.sin(a) * r * 0.26);
      eje.set(Math.sin(i * 3.1), 0.2, Math.cos(i * 1.7)).normalize();
      q.setFromAxisAngle(eje, 0.25 + ((i * 13) % 10) / 9);
      monton.setMatrixAt(i, m4.compose(v, q, uno));
    }
    monton.receiveShadow = true;
    monton.visible = false;
    cofre.add(monton);

    const vuelo = new InstancedMesh(gMoneda, oro, SUELTAS);
    vuelo.instanceMatrix.setUsage(DynamicDrawUsage);
    vuelo.castShadow = true;
    vuelo.frustumCulled = false;
    const nada = new Matrix4().makeScale(0, 0, 0);
    for (let i = 0; i < SUELTAS; i++) vuelo.setMatrixAt(i, nada);
    escena.add(vuelo);
    let sueltas = [];

    const rayos = haces('#ffa63a', 7, 2.1, 1.1);
    rayos.position.set(0, 0.42, 0);
    cofre.add(rayos);
    const brillo = resplandor('#ffb640', 1.9, 0);
    brillo.position.set(0, 0.62, 0.1);
    cofre.add(brillo);
    const motas = new Particulas({ cuantas: 130, color: '#ffd27a', tamano: 0.045, freno: 0.6, turbulencia: 0.12 });
    escena.add(motas.objeto);

    let abre = -1; // cuándo empezó a abrirse; -1, cerrado
    let cuanto = 0.5;
    let saltaron = true;
    let pendiente = 0;
    const lanzar = () => {
      const n = Math.round(12 + cuanto * (SUELTAS - 12));
      sueltas = Array.from({ length: n }, (_, i) => {
        const a = Math.random() * Math.PI * 2;
        const f = 0.35 + Math.random() * 0.95;
        return {
          i, espera: Math.random() * 0.42, x: (Math.random() - 0.5) * 0.6, y: 0.5, z: (Math.random() - 0.5) * 0.25,
          vx: Math.cos(a) * f, vy: 1.5 + Math.random() * 1.5, vz: Math.sin(a) * f * 0.75 + 0.45,
          giro: new Quaternion().random(), eje: new Vector3().randomDirection(), vel: 5 + Math.random() * 14, quieta: false,
        };
      });
    };
    const girando = new Quaternion();
    const tumbada = new Quaternion();
    const arriba = new Vector3(0, 1, 0);
    const mover = (dt) => {
      let vivas = false;
      sueltas.forEach((s) => {
        if (s.quieta) return;
        vivas = true;
        if ((s.espera -= dt) > 0) return;
        s.vy -= 6.4 * dt;
        s.x += s.vx * dt; s.y += s.vy * dt; s.z += s.vz * dt;
        // El cofre es macizo: por delante y por los lados no se atraviesa.
        const [cx, cz] = [Math.cos(cofre.rotation.y), Math.sin(cofre.rotation.y)];
        const lx = s.x * cx - s.z * cz;
        const lz = s.x * cz + s.z * cx;
        if (s.y < 0.48 && Math.abs(lx) < 0.68 && Math.abs(lz) < 0.44) {
          const [ex, ez] = [0.68 - Math.abs(lx), 0.44 - Math.abs(lz)];
          const [nx, nz] = ex < ez ? [Math.sign(lx) * 0.68, lz] : [lx, Math.sign(lz) * 0.44];
          s.x = nx * cx + nz * cz;
          s.z = -nx * cz + nz * cx;
        }
        girando.setFromAxisAngle(s.eje, s.vel * dt);
        s.giro.premultiply(girando);
        if (s.y < 0.012) {
          s.y = 0.012;
          if (Math.abs(s.vy) < 0.5) {
            // Se tumba del lado al que caía.
            v.copy(arriba).applyQuaternion(s.giro);
            tumbada.setFromUnitVectors(v, arriba.clone().multiplyScalar(v.y < 0 ? -1 : 1)).multiply(s.giro);
            s.giro.copy(tumbada);
            s.y = 0.002 + (s.i % 4) * 0.0025;
            s.quieta = true;
          } else {
            s.vy *= -0.42; s.vx *= 0.62; s.vz *= 0.62; s.vel *= 0.6;
          }
        }
        vuelo.setMatrixAt(s.i, m4.compose(v.set(s.x, s.y, s.z), s.giro, uno));
      });
      vuelo.instanceMatrix.needsUpdate = true;
      return vivas;
    };

    return {
      asentar: 4,
      encajar: (proporcion) => encuadrar(camara, { centro: [0.04, 0.55, 0], radio: proporcion < 1.2 ? 1.08 : 0.98, desde: [0.25, 0.8, 2.6] }, proporcion),
      orden(que, datos, t) {
        if (que !== 'abrir') return;
        cuanto = datos?.cuanto ?? 0.5;
        abre = t;
        saltaron = false;
        for (let i = 0; i < SUELTAS; i++) vuelo.setMatrixAt(i, nada);
        vuelo.instanceMatrix.needsUpdate = true;
        sueltas = [];
      },
      avanzar(t, dt) {
        principal.intensity = 34 * titilar(t * 0.5);
        if (abre < 0) {
          tapa.rotation.x = 0;
          return true;
        }
        const s = t - abre;
        // Primero forcejea, luego se vence de golpe y rebota contra sus bisagras.
        const forcejeo = s < 0.42 ? Math.abs(Math.sin(s * 30)) * 0.035 * Math.sin((s / 0.42) * Math.PI) : 0;
        const vence = rebota(tramo(s, 0.42, 1.12), 1.1);
        tapa.rotation.x = -(forcejeo + (s > 0.42 ? vence * 1.95 : 0));
        cofre.position.y = Math.max(0, vibra(s - 0.46, 26, 7) * 0.018);
        cofre.rotation.z = s < 0.42 ? Math.sin(s * 34) * 0.012 : vibra(s - 0.46, 22, 6) * 0.012;
        monton.visible = s > 0.4;
        const luz = frena(tramo(s, 0.42, 0.95));
        const queda = 0.42 + 0.58 * (1 - tramo(s, 1.2, 3.2));
        interior.intensity = luz * queda * (5 + cuanto * 7) * titilar(t * 0.7, 2);
        brillo.material.opacity = luz * queda * (0.3 + cuanto * 0.25);
        rayos.userData.poner(luz * queda * (0.16 + cuanto * 0.2), t);
        if (!saltaron && s > 0.55) {
          saltaron = true;
          lanzar();
          motas.soltar(60, () => ({ x: (Math.random() - 0.5) * 0.8, y: 0.5, z: (Math.random() - 0.5) * 0.4, vx: (Math.random() - 0.5) * 0.9, vy: 0.5 + Math.random() * 1.7, vz: (Math.random() - 0.3) * 0.9, dura: 1.4 + Math.random() * 1.6 }));
        }
        pendiente += dt * 9;
        while (pendiente > 1 && luz > 0) {
          pendiente -= 1;
          motas.soltar(1, () => ({ x: (Math.random() - 0.5) * 0.8, y: 0.5, z: (Math.random() - 0.5) * 0.4, vx: 0, vy: 0.12 + Math.random() * 0.22, vz: 0, dura: 2 + Math.random() * 2 }));
        }
        motas.avanzar(dt, t);
        mover(dt);
        return true;
      },
    };
  },
};
