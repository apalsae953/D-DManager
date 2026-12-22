import { Body, ContactMaterial, ConvexPolyhedron, Material, Plane, Sphere, Vec3, World } from 'cannon-es';
import { cruz, formaDe, girar, leerDado } from './formas.js';

// Mundo físico de la bandeja: suelo, cuatro paredes y los dados. No sabe nada
// de gráficos, así que las tiradas se pueden simular y contar aparte.

const PASO = 1 / 120;
const GRAVEDAD = 46;
const EMPUJE = 24; // supera al rozamiento con el suelo
// Las caras chocan con la bandeja; entre dados chocan esferas. Es mucho más
// barato que cruzar poliedros y evita que uno se quede apoyado en otro.
const BANDEJA = 1;
const ENTRE_DADOS = 2;
const CARAS = 4;

const azarEntre = (a, b) => a + Math.random() * (b - a);

export class MundoDados {
  constructor() {
    this.mundo = new World({ gravity: new Vec3(0, -GRAVEDAD, 0), allowSleep: true });
    this.mundo.solver.iterations = 16;
    const suelo = new Material('suelo');
    const pared = new Material('pared');
    this.dado = new Material('dado');
    this.mundo.addContactMaterial(new ContactMaterial(suelo, this.dado, { friction: 0.32, restitution: 0.42 }));
    this.mundo.addContactMaterial(new ContactMaterial(pared, this.dado, { friction: 0.02, restitution: 0.72 }));
    this.mundo.addContactMaterial(new ContactMaterial(this.dado, this.dado, { friction: 0.05, restitution: 0.5 }));

    const plano = (material, x, y) => {
      const cuerpo = new Body({ type: Body.STATIC, material });
      cuerpo.addShape(new Plane({ collisionFilterGroup: BANDEJA, collisionFilterMask: CARAS }));
      cuerpo.quaternion.setFromEuler(x, y, 0);
      this.mundo.addBody(cuerpo);
      return cuerpo;
    };
    plano(suelo, -Math.PI / 2, 0);
    this.paredes = [plano(pared, 0, -Math.PI / 2), plano(pared, 0, Math.PI / 2), plano(pared, 0, Math.PI), plano(pared, 0, 0)];
    this.dados = [];
    this.impactos = [];
    this.ajustar(6, 4);
  }

  ajustar(mitadX, mitadZ) {
    this.mitadX = mitadX;
    this.mitadZ = mitadZ;
    const [derecha, izquierda, cerca, lejos] = this.paredes;
    derecha.position.set(mitadX, 0, 0);
    izquierda.position.set(-mitadX, 0, 0);
    cerca.position.set(0, 0, mitadZ);
    lejos.position.set(0, 0, -mitadZ);
  }

  poner(tipos) {
    this.dados.forEach((d) => this.mundo.removeBody(d.cuerpo));
    this.dados = tipos.map((caras) => {
      const forma = formaDe(caras);
      const cuerpo = new Body({ mass: 1, material: this.dado, linearDamping: 0.12, angularDamping: 0.14 });
      const poliedro = new ConvexPolyhedron({ vertices: forma.vertices.map((v) => new Vec3(...v)), faces: forma.lados.map((l) => [...l.indices]) });
      poliedro.collisionFilterGroup = CARAS;
      poliedro.collisionFilterMask = BANDEJA;
      cuerpo.addShape(poliedro);
      const esfera = new Sphere((forma.interior + forma.radio) / 2);
      esfera.collisionFilterGroup = ENTRE_DADOS;
      esfera.collisionFilterMask = ENTRE_DADOS;
      cuerpo.addShape(esfera);
      cuerpo.sleepSpeedLimit = 0.45;
      cuerpo.sleepTimeLimit = 0.14;
      cuerpo.addEventListener('collide', ({ contact }) => {
        const fuerza = Math.abs(contact.getImpactVelocityAlongNormal());
        if (fuerza > 4) this.impactos.push({ fuerza, x: cuerpo.position.x, y: cuerpo.position.y, z: cuerpo.position.z, alSuelo: Math.abs(contact.ni.y) > 0.7 });
      });
      this.mundo.addBody(cuerpo);
      const dado = { forma, cuerpo };
      this.coger(dado);
      this.orientarAlAzar(dado);
      return dado;
    });
    return this.dados;
  }

  // En la mano el dado no cae ni choca: lo mueve quien lo lleva.
  coger({ cuerpo }) {
    cuerpo.type = Body.KINEMATIC;
    cuerpo.updateMassProperties();
    cuerpo.velocity.setZero();
    cuerpo.angularVelocity.setZero();
    cuerpo.wakeUp();
  }

  orientarAlAzar({ cuerpo }) {
    // Cuaternión uniforme: ninguna cara sale favorecida.
    const [a, b, c] = [Math.random(), Math.random() * 2 * Math.PI, Math.random() * 2 * Math.PI];
    cuerpo.quaternion.set(Math.sqrt(1 - a) * Math.sin(b), Math.sqrt(1 - a) * Math.cos(b), Math.sqrt(a) * Math.sin(c), Math.sqrt(a) * Math.cos(c));
  }

  // Suelta el dado con la velocidad de la mano. Un gesto demasiado flojo se
  // refuerza: posar el dado con cuidado no puede servir para elegir número.
  lanzar({ cuerpo }, vx, vz) {
    let rapidez = Math.hypot(vx, vz);
    if (rapidez < 2) {
      const rumbo = Math.random() * 2 * Math.PI;
      [vx, vz, rapidez] = [Math.cos(rumbo), Math.sin(rumbo), 1];
    }
    const nueva = Math.min(34, Math.max(13, rapidez)) * azarEntre(0.92, 1.08);
    [vx, vz] = [(vx / rapidez) * nueva, (vz / rapidez) * nueva];
    cuerpo.type = Body.DYNAMIC;
    cuerpo.updateMassProperties();
    cuerpo.wakeUp();
    cuerpo.velocity.set(vx, azarEntre(1, 5), vz);
    cuerpo.angularVelocity.set(vz * 0.9 + azarEntre(-9, 9), azarEntre(-9, 9), -vx * 0.9 + azarEntre(-9, 9));
    this.rodando = 0;
    this.empujones = 0;
  }

  // Empuje suave para que nadie acabe recostado en la pared o en otro dado: ahí
  // no se sabría qué cara manda.
  separar() {
    this.dados.forEach(({ forma, cuerpo }, i) => {
      if (cuerpo.sleepState === Body.SLEEPING) return;
      const { position: p, velocity: v } = cuerpo;
      const margen = forma.radio * 0.9;
      const empuje = EMPUJE * PASO;
      if (Math.abs(p.x) > this.mitadX - margen) v.x -= Math.sign(p.x) * empuje;
      if (Math.abs(p.z) > this.mitadZ - margen) v.z -= Math.sign(p.z) * empuje;
      this.dados.forEach(({ forma: otra, cuerpo: vecino }, j) => {
        if (i === j) return;
        const dx = p.x - vecino.position.x;
        const dz = p.z - vecino.position.z;
        const lejania = Math.hypot(dx, dz) || 0.01;
        if (lejania > (forma.radio + otra.radio) * 0.98 || Math.abs(p.y - vecino.position.y) > 2) return;
        v.x += (dx / lejania) * empuje;
        v.z += (dz / lejania) * empuje;
      });
    });
  }

  // Avanza `segundos` a pasos fijos, igual de deprisa en cualquier pantalla.
  avanzar(segundos) {
    this.resto = Math.min((this.resto || 0) + segundos, 0.1);
    while (this.resto >= PASO) {
      this.resto -= PASO;
      this.rodando += PASO;
      this.separar();
      this.mundo.step(PASO);
      this.dados.forEach(({ cuerpo }) => {
        // Si tarda demasiado en pararse se le va quitando energía.
        const cansancio = Math.min(1, Math.max(0, this.rodando - 1.3));
        cuerpo.angularDamping = 0.14 + cansancio * 0.7;
        cuerpo.linearDamping = 0.12 + cansancio * 0.5;
        const fuera = Math.abs(cuerpo.position.x) > this.mitadX + 1 || Math.abs(cuerpo.position.z) > this.mitadZ + 1 || cuerpo.position.y < -1;
        if (fuera) {
          cuerpo.position.set(0, 3, 0);
          cuerpo.velocity.setZero();
        }
      });
    }
  }

  // Todos parados y bien apoyados. Al que quede torcido se le da un toque. Pasado
  // un rato se da por buena la cara más alta: nadie quiere esperar a un dado.
  quietos() {
    const amontonado = this.dados.some(({ forma, cuerpo }) => cuerpo.position.y > forma.radio + 0.2);
    if (this.rodando > (amontonado ? 6 : 4.2)) return true;
    if (this.dados.some(({ cuerpo }) => cuerpo.sleepState !== Body.SLEEPING)) return false;
    const torcidos = this.dados.map((dado) => ({ ...dado, ...leerDado(dado.forma, dado.cuerpo.quaternion) })).filter((d) => d.rectitud < 0.985);
    if (!torcidos.length) return true;
    this.empujones += 1;
    torcidos.forEach(({ forma, cuerpo, indice }) => {
      cuerpo.wakeUp();
      // Quieto en equilibrio sobre una arista: se deja caer hacia su cara.
      if (cuerpo.position.y < forma.radio && this.empujones % 3) {
        const [x, , z] = cruz(girar(forma.direcciones[indice], cuerpo.quaternion), [0, 1, 0]);
        const largo = Math.hypot(x, z) || 1;
        cuerpo.angularVelocity.set((x / largo) * 4, 0, (z / largo) * 4);
        return;
      }
      cuerpo.velocity.set(azarEntre(-3, 3), 6, azarEntre(-3, 3));
      cuerpo.angularVelocity.set(azarEntre(-9, 9), azarEntre(-9, 9), azarEntre(-9, 9));
    });
    return false;
  }

  leer() {
    return this.dados.map(({ forma, cuerpo }) => leerDado(forma, cuerpo.quaternion));
  }
}
