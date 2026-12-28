import { AdditiveBlending, BufferAttribute, BufferGeometry, Color, DirectionalLight, DoubleSide, Fog, Group, HemisphereLight, InstancedMesh, Matrix4, Mesh, MeshBasicMaterial, PlaneGeometry, Quaternion, RingGeometry, ShaderMaterial, Vector3 } from 'three';
import { azarFijo } from '../../jujutsu/escenas/utiles.js';
import { malla } from '../materiales.js';
import { Particulas, resplandor } from '../efectos.js';
import { talismanes } from '../talismanes.js';
import { arranca, frena, mezcla, suave, tramo, vibra } from '../curvas.js';
import { bombilla, sol } from './decorado.js';
import { cielo, enTelon } from './cielo.js';

// «El Errante»: un exorcista con sombrero de paja en lo alto de una loma, a contraluz de una
// luna de eclipse. Golpea el suelo con el bastón de anillas y sus sellos despiertan. El
// personaje y la composición son propios.
const GOLPE = 0.92;
const TELON = -17;
const SELLOS = 30;
const EN_MANO = SELLOS - 1; // el que sostiene entre los dedos

// Una tela: rejilla de puntos que se recoloca en cada fotograma.
function tela(columnas, filas, material, punto) {
  const g = new BufferGeometry();
  const total = (columnas + 1) * (filas + 1);
  const lugar = new Float32Array(total * 3);
  const uv = new Float32Array(total * 2);
  const caras = [];
  for (let i = 0; i <= columnas; i++) for (let j = 0; j <= filas; j++) {
    const o = i * (filas + 1) + j;
    uv.set([(i / columnas) * 3, (j / filas) * 3], o * 2);
    if (i < columnas && j < filas) caras.push(o, o + 1, o + filas + 1, o + 1, o + filas + 2, o + filas + 1);
  }
  g.setAttribute('position', new BufferAttribute(lugar, 3));
  g.setAttribute('uv', new BufferAttribute(uv, 2));
  g.setAttribute('color', new BufferAttribute(new Float32Array(total * 3).fill(1), 3));
  g.setIndex(caras);
  const m = new Mesh(g, material);
  m.frustumCulled = false;
  m.castShadow = m.receiveShadow = true;
  const q = [0, 0, 0];
  m.userData.mover = (t, viento) => {
    for (let i = 0; i <= columnas; i++) for (let j = 0; j <= filas; j++) {
      punto(i / columnas, j / filas, t, viento, q);
      lugar.set(q, (i * (filas + 1) + j) * 3);
    }
    g.attributes.position.needsUpdate = true;
    g.computeVertexNormals();
  };
  return m;
}

// La capa va del hombro derecho a la espalda y termina detrás del brazo del bastón.
function capa(u, v, t, viento, q) {
  const a = mezcla(38, -172, u) * (Math.PI / 180);
  const hombro = Math.min(1, v / 0.09);
  const cae = Math.max(0, (v - 0.09) / 0.91);
  const lado = Math.max(0, Math.cos(a));
  const jiron = 1 - 0.09 * Math.abs(Math.sin(u * 23)) - 0.07 * Math.abs(Math.sin(u * 9.3 + 1));
  const pliegue = 0.036 * cae * Math.sin(u * 31) + 0.05 * cae ** 1.4 * Math.sin(u * 11 + cae * 5 - t * 6.2) * (0.5 + viento);
  const rx = mezcla(0.09, 0.25, Math.sin(hombro * Math.PI * 0.5)) + 0.17 * cae ** 0.8 + pliegue;
  const rz = mezcla(0.085, 0.145, Math.sin(hombro * Math.PI * 0.5)) + 0.16 * cae + pliegue;
  const sopla = cae ** 1.65 * viento;
  q[0] = Math.cos(a) * rx + sopla * (0.2 + 0.52 * lado) + 0.035 * cae * Math.sin(t * 4.1 + cae * 3) * lado;
  q[1] = 1.465 - 0.1 * hombro ** 2 - cae * 1.06 * jiron + sopla * (0.05 + 0.4 * lado) + 0.05 * cae * lado * Math.sin(t * 5.3 + cae * 4);
  q[2] = Math.sin(a) * rz - 0.015 - sopla * 0.1 + 0.05 * cae * Math.sin(t * 3.4 + u * 6);
}

const cola = (n) => (u, v, t, viento, q) => {
  const largo = (n ? 0.62 : 0.86) * (0.72 + viento * 0.5);
  const onda = u * (0.05 + u * 0.075);
  const ancho = (0.115 - n * 0.02) * (1 - 0.28 * u) * (u > 0.93 ? 1 - ((u - 0.93) / 0.07) * 0.35 : 1);
  const tuerce = Math.sin(u * 4.2 - t * 3.1 + n * 1.4) * 0.75 * u;
  q[0] = 0.07 + u * largo;
  q[1] = 1.455 - n * 0.045 + u * (0.17 - n * 0.15) + Math.sin(u * 7.2 - t * 6.6 + n) * onda + (v - 0.5) * ancho * Math.cos(tuerce);
  q[2] = -0.105 - n * 0.02 + Math.cos(u * 5.4 - t * 5.2 + n * 2) * onda * 0.9 + (v - 0.5) * ancho * Math.sin(tuerce);
};

export default {
  modelos: ['errante'],
  materiales: {
    paja: { color: '#b08a4c', metal: 0, rugoso: 0.86, dibujo: 'veta', escala: 9, relieve: 2, claro: [0.4, 1.15] },
    tela: { color: '#3a3158', metal: 0, rugoso: 0.92, dibujo: 'veta', escala: 5, relieve: 1.2, claro: [0.6, 1.1] },
    capa: { color: '#2a2140', metal: 0, rugoso: 0.9, dibujo: 'veta', escala: 1, relieve: 1.4, claro: [0.55, 1.12], doble: true },
    lana: { color: '#c81a2c', metal: 0, rugoso: 0.92, dibujo: 'veta', escala: 7, relieve: 1.6, claro: [0.6, 1.1], doble: true },
    faja: { color: '#a08a62', metal: 0, rugoso: 0.88, dibujo: 'veta', escala: 8, relieve: 1.4, claro: [0.55, 1.1] },
    piel: { color: '#a5745c', metal: 0, rugoso: 0.68, dibujo: 'roca', escala: 3, relieve: 0.3, claro: [0.85, 1.05] },
    madera: { color: '#6e4a34' },
    piedra: { color: '#2b2230', escala: 0.5, relieve: 4 },
  },
  crear({ escena, camara, modelos, material }) {
    escena.background = new Color('#0a0514');
    escena.fog = new Fog('#1c0d26', 7, 17);
    escena.environmentIntensity = 0.28;
    camara.fov = 30;
    const p = modelos.errante;
    const azar = azarFijo(2024);
    const telon = cielo({ z: TELON, linde: 0.1, altura: 11, arriba: '#0b0718', medio: '#2c123c', abajo: '#7a2440', clara: '#ffb06a', oscura: '#b52a30', aura: '#ff6a3e', niebla: '#6b2140', monte: '#1b0b26' });
    escena.add(telon.objeto);

    escena.add(new HemisphereLight('#7a66b8', '#2a1020', 0.75));
    const luna = sol('#ffa066', 4.2, [1.4, 4.2, -7], 2.6);
    const fria = new DirectionalLight('#a094e8', 2);
    fria.position.set(-6, 2.4, -2.5);
    const frente = new DirectionalLight('#c3b0ff', 0.75);
    frente.position.set(-2.5, 3, 6);
    const magia = bombilla('#ff5a38', 0, [0.12, 1.15, 0.75], 4);
    const filo = new DirectionalLight('#ff9a5c', 3.4);
    filo.position.set(6, 2.6, -3.4);
    escena.add(luna, fria, filo, frente, magia);

    // La loma, con una vereda pelada por donde ha subido.
    const alturaDe = (x, z) => -0.012 * x * x - (z > 0 ? 0.05 * z * z : 0.02 * z * z) + 0.045 * Math.sin(x * 1.7 + z) + 0.03 * Math.sin(x * 3.1 - z * 2.3) - 0.03;
    const gLoma = new PlaneGeometry(16, 9, 70, 40).rotateX(-Math.PI / 2);
    const pLoma = gLoma.attributes.position;
    const calma = (x, z) => Math.min(1, Math.hypot(x, z) / 0.7);
    for (let i = 0; i < pLoma.count; i++) pLoma.setY(i, alturaDe(pLoma.getX(i), pLoma.getZ(i)) * calma(pLoma.getX(i), pLoma.getZ(i)));
    gLoma.computeVertexNormals();
    gLoma.setAttribute('color', new BufferAttribute(new Float32Array(pLoma.count * 3).fill(1), 3));
    gLoma.attributes.uv.array.forEach((v, i, l) => (l[i] = v * (i % 2 ? 4 : 7)));
    const loma = new Mesh(gLoma, material('piedra'));
    loma.receiveShadow = true;
    escena.add(loma);

    // Hierba alta. El viento y el golpe del bastón la doblan en la propia tarjeta gráfica.
    const BRIZNAS = 2600;
    const gBrizna = new PlaneGeometry(0.016, 1, 1, 5).translate(0, 0.5, 0);
    for (let i = 0, q = gBrizna.attributes.position; i < q.count; i++) q.setX(i, q.getX(i) * (1 - q.getY(i) ** 1.5 * 0.92));
    const hierba = new InstancedMesh(gBrizna, new ShaderMaterial({
      side: DoubleSide,
      uniforms: { t: { value: 0 }, viento: { value: 0.4 }, onda: { value: -1 }, luz: { value: 0 } },
      vertexShader: `uniform float t; uniform float viento; uniform float onda; varying float alto; varying float cerca; varying float brillo; varying float hondo;
void main(){ vec4 pie = modelMatrix * instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0); vec4 m = modelMatrix * instanceMatrix * vec4(position, 1.0);
  float h = position.y; float a = h * h * (m.y - pie.y + 0.05) * 1.1;
  float racha = sin(pie.x * 1.6 - t * 3.4 + pie.z) * 0.5 + sin(pie.x * 4.1 - t * 6.3) * 0.22;
  float d = length(pie.xz); float golpe = exp(-pow((d - onda) / 0.42, 2.0)) * step(0.0, onda);
  m.x += a * (viento * (0.55 + 0.5 * racha)) + a * golpe * pie.x / max(0.2, d) * 1.5; m.z += a * golpe * pie.z / max(0.2, d) * 1.5; m.y -= a * (viento * 0.25 + golpe * 0.5);
  alto = h; cerca = 1.0 - smoothstep(0.5, 3.6, length(pie.xy - vec2(0.5, 0.0))); brillo = golpe; vec4 v = viewMatrix * m; hondo = -v.z; gl_Position = projectionMatrix * v; }`,
      fragmentShader: `uniform float luz; varying float alto; varying float cerca; varying float brillo; varying float hondo;
void main(){ vec3 c = mix(vec3(0.030, 0.014, 0.040), vec3(0.20, 0.075, 0.11), alto); c += vec3(0.95, 0.40, 0.20) * pow(alto, 2.2) * (0.10 + 0.55 * cerca) * luz; c += vec3(1.0, 0.45, 0.25) * brillo * alto * 0.8;
  gl_FragColor = vec4(mix(c, vec3(0.22, 0.08, 0.17), smoothstep(8.0, 14.0, hondo)), 1.0); }`,
    }), BRIZNAS);
    hierba.frustumCulled = false;
    const m4 = new Matrix4();
    const giro = new Quaternion();
    const lugar = new Vector3();
    const tam = new Vector3();
    const arriba = new Vector3(0, 1, 0);
    for (let i = 0; i < BRIZNAS; i++) {
      let [x, z] = [(azar() - 0.5) * 11, mezcla(-3, 2.6, azar() ** 0.8)];
      if (Math.hypot(x, z * 0.8) < 0.62) [x, z] = [x + Math.sign(x || 1) * 0.75, z - 0.3];
      const alto = (0.16 + azar() * 0.3) * (z > 0.8 ? 0.62 : 1) * (0.7 + 0.5 * Math.min(1, Math.abs(x) / 2.4));
      giro.setFromAxisAngle(arriba, (azar() - 0.5) * 1.6);
      hierba.setMatrixAt(i, m4.compose(lugar.set(x, alturaDe(x, z) - 0.02, z), giro, tam.set(0.8 + azar() * 0.9, alto, 1)));
    }
    escena.add(hierba);

    // Tablas de difuntos, torcidas por los años.
    [[-1.62, -0.9, 0.16, 0.92], [-1.36, -1.25, -0.09, 1.1], [-2.15, -0.35, -0.2, 0.76], [1.75, -1.1, 0.13, 1], [2.1, -0.55, -0.12, 0.78], [2.9, -1.5, 0.2, 1.1], [-3.1, -1.4, 0.1, 1.05]].forEach(([x, z, cae, e], i) => {
      const t = malla(p.tabla, material, { fibra: 'y' });
      t.position.set(x, alturaDe(x, z), z);
      t.rotation.set((azar() - 0.5) * 0.2, (azar() - 0.5) * 0.9 + (i % 2 ? 0.2 : -0.2), cae);
      t.scale.setScalar(e * 0.86);
      escena.add(t);
    });

    // El exorcista. El cuerpo no se mueve: lo que vive es la tela, el bastón y el sombrero.
    const figura = new Group();
    figura.rotation.y = 0.2;
    ['calzon', 'chaqueta', 'piel', 'fajin', 'sandalias'].forEach((n) => figura.add(malla(p[n], material, { fibra: 'y', arista: n === 'calzon' ? 0.45 : 0.9 })));
    figura.add(malla(p.bufanda, material, { arista: 1.2 }));
    const sombrero = malla(p.sombrero, material, { arista: 0.75 });
    sombrero.position.set(0, 1.565, 0.012);
    figura.add(sombrero);
    const gesto = malla(p.gesto, material, { arista: 1 });
    gesto.position.set(0.105, 1.225, 0.245);
    gesto.rotation.set(-0.12, -0.25, 0.1);
    figura.add(gesto);
    const paños = [tela(56, 22, material('capa'), capa), tela(30, 4, material('lana'), cola(0)), tela(24, 4, material('lana'), cola(1))];
    figura.add(...paños);
    escena.add(figura);

    // El bastón y la mano que lo lleva suben y bajan juntos.
    const baston = new Group();
    baston.position.set(-0.405, 0, 0.128);
    const puno = malla(p.puno, material, { arista: 1 });
    puno.position.y = 1.1;
    puno.rotation.y = 0.5;
    baston.add(malla(p.vara, material, { fibra: 'y' }), malla(p.remate, material, { arista: 0.8 }), puno);
    const anillas = [-1, 1].flatMap((lado) => [0, 1, 2].map((i) => {
      const a = malla(p.anilla, material, { arista: 1 });
      a.position.set(lado * (0.083 + i * 0.006), 1.735 + i * 0.03, 0);
      a.rotation.y = 0.5 * lado + i * 0.5;
      a.userData = { fase: i * 1.3 + lado, dureza: 15 + i * 2.6 };
      baston.add(a);
      return a;
    }));
    figura.add(baston);

    // Los sellos: esperan apagados entre la hierba y, con el golpe, suben a girar a su alrededor.
    const papeles = talismanes(SELLOS, { curva: 0.09 });
    papeles.malla.castShadow = true;
    escena.add(papeles.malla);
    const orbitas = Array.from({ length: SELLOS }, (_, i) => ({ a: i * 2.39996, r: mezcla(0.86, 1.75, azar()), y: mezcla(0.35, 1.95, ((i * 7) % SELLOS) / SELLOS), va: mezcla(0.22, 0.4, azar()), tam: mezcla(0.2, 0.27, azar()), sale: azar() * 0.35, fase: azar() * 6, nace: [(azar() - 0.5) * 3.2, mezcla(-0.6, 1, azar())] }));
    const [ejeX, ejeY, ejeZ] = [new Vector3(), new Vector3(), new Vector3()];
    const enMano = new Vector3();

    // El golpe: un aro de luz que corre por la loma.
    const aros = [0, 0.13].map((retraso, i) => {
      const m = new Mesh(new RingGeometry(0.9, 1, 90), new MeshBasicMaterial({ color: i ? '#ff3a2a' : '#ffd49a', transparent: true, opacity: 0, blending: AdditiveBlending, depthWrite: false, side: DoubleSide, fog: false }));
      m.rotation.x = -Math.PI / 2;
      m.position.set(-0.36, 0.04 + i * 0.03, 0.2);
      escena.add(m);
      return { m, retraso };
    });
    const destello = resplandor('#ffc98a', 1.6, 0);
    destello.position.set(-0.36, 0.05, 0.25);
    const vela = resplandor('#ff5a34', 0.62, 0);
    escena.add(destello, vela);
    const motas = new Particulas({ cuantas: 220, color: '#ff8a4a', tamano: 0.028, freno: 1.4, turbulencia: 0.5 });
    escena.add(motas.objeto);

    let sono = false;
    let resto = 0;
    let estrecha = false;
    const centro = new Vector3();
    return {
      asentar: 3.4,
      encajar(proporcion) {
        estrecha = proporcion < 1;
        const mitad = estrecha ? Math.max(1.95, 0.84 / proporcion) : 1.72;
        centro.set(estrecha ? 0.02 : 0.05, estrecha ? mitad * 0.2 : 0.6, mitad / Math.tan((15 * Math.PI) / 180));
        camara.position.set(0, 0.42, centro.z);
        camara.lookAt(centro.x, centro.y, 0);
        const c = enTelon(camara, TELON, 0.5, estrecha ? 0.34 : 0.375);
        const borde = enTelon(camara, TELON, 0.5, 0);
        telon.u.luna.value.set(c.x, c.y, estrecha ? Math.min((borde.y - c.y) * 0.62, Math.abs(enTelon(camara, TELON, 1, 0.34).x) * 0.92) : (borde.y - c.y) * 0.94);
      },
      orden() {},
      avanzar(t, dt) {
        const r = t - GOLPE;
        const alza = suave(tramo(t, 0.3, 0.72)) * (1 - arranca(tramo(t, 0.78, GOLPE))) * 0.1;
        baston.position.y = alza;
        baston.rotation.z = alza * 0.35;
        const tintineo = r > 0 ? Math.exp(-r * 1.5) : alza * 3;
        anillas.forEach((a) => (a.rotation.z = Math.sin(t * a.userData.dureza + a.userData.fase) * (0.05 + 0.75 * tintineo)));

        // Racha con el golpe; después, viento de noche.
        const viento = 0.42 + 0.1 * Math.sin(t * 0.9) + 0.05 * Math.sin(t * 2.3) + (r > 0 ? Math.exp(-r * 1.6) * tramo(r, 0, 0.12) * 0.75 : 0);
        paños.forEach((m) => m.userData.mover(t, viento));
        sombrero.rotation.set(0.2 - alza * 0.8 - (r > 0 ? vibra(r, 9, 3) * 0.05 : 0), 0, Math.sin(t * 1.1) * 0.012);
        figura.position.y = Math.sin(t * 1.5) * 0.0025;
        const despierta = tramo(r, 0, 0.5);
        const h = hierba.material.uniforms;
        h.t.value = t;
        h.viento.value = viento * 0.9;
        h.onda.value = r > 0 && r < 1.6 ? frena(r / 1.6) * 5 : -1;
        h.luz.value = 0.55 + 0.45 * despierta;

        // La sombra se retira de la luna al sonar el bastón.
        telon.u.t.value = t;
        telon.u.eclipse.value = mezcla(1, 0.42, frena(tramo(r, 0, 1.5))) - Math.sin(t * 0.12) * 0.02;
        telon.u.fuerza.value = mezcla(0.62, 1, despierta) + (r > 0 ? Math.exp(-r * 4) * 0.35 : 0);
        luna.intensity = mezcla(2, 4.8, despierta);

        if (!sono && r >= 0) {
          sono = true;
          motas.soltar(110, () => {
            const a = Math.random() * Math.PI * 2;
            const v = 0.7 + Math.random() * 2.2;
            return { x: -0.36, y: 0.05, z: 0.2, vx: Math.cos(a) * v, vy: 0.3 + Math.random() * 1.5, vz: Math.sin(a) * v * 0.7, dura: 0.6 + Math.random() * 1.2 };
          }, new Color('#ffb070'));
        }
        aros.forEach(({ m, retraso }) => {
          const k = tramo(r, retraso, retraso + 1.1);
          m.scale.setScalar(0.1 + frena(k) * 4.4);
          m.material.opacity = k > 0 && k < 1 ? (1 - k) ** 1.5 * 0.85 : 0;
        });
        destello.material.opacity = r > 0 ? Math.exp(-r * 6) * 0.9 : 0;

        // Sellos.
        const brasa = 0.8 + 0.2 * Math.sin(t * 3.3);
        orbitas.forEach((o, i) => {
          if (i === EN_MANO) return;
          const sube = frena(tramo(r, o.sale, o.sale + 0.95));
          const a = o.a + t * o.va + sube * 1.6;
          const ox = Math.cos(a) * o.r * (estrecha ? 0.6 : 1);
          const oz = Math.sin(a) * o.r * 0.8;
          const oy = o.y + Math.sin(t * 0.9 + o.fase) * 0.05;
          lugar.set(mezcla(o.nace[0], ox, sube), mezcla(0.03, oy, sube), mezcla(o.nace[1], oz, sube));
          // De pie, mirando hacia fuera, con un cabeceo; tumbados mientras esperan.
          ejeZ.set(Math.cos(a), 0.12 * Math.sin(t * 1.3 + o.fase), Math.sin(a)).normalize();
          ejeY.set(Math.sin(t * 0.8 + o.fase) * 0.16 + (1 - sube) * Math.cos(o.fase), sube + 0.02, (1 - sube) * Math.sin(o.fase)).normalize();
          ejeX.crossVectors(ejeY, ejeZ).normalize();
          ejeZ.crossVectors(ejeX, ejeY);
          m4.makeBasis(ejeX, ejeY, ejeZ).scale(tam.setScalar(o.tam)).setPosition(lugar);
          papeles.malla.setMatrixAt(i, m4);
          papeles.arder(i, 0.02 + sube * (0.32 * brasa) + Math.max(0, 1 - Math.abs(r - o.sale - 0.2) * 4) * 1.6);
        });
        gesto.updateWorldMatrix(true, false);
        enMano.set(-0.013, 0.17, 0.004);
        m4.makeRotationZ(Math.sin(t * 6.5) * 0.05 * viento).setPosition(enMano).scale(tam.setScalar(0.2));
        papeles.malla.setMatrixAt(EN_MANO, m4.premultiply(gesto.matrixWorld));
        papeles.arder(EN_MANO, 0.1 + despierta * 0.9 * brasa);
        papeles.malla.instanceMatrix.needsUpdate = true;
        vela.position.copy(enMano).applyMatrix4(gesto.matrixWorld);
        vela.material.opacity = despierta * 0.42 * brasa;
        magia.intensity = despierta * 2.4 * brasa + (r > 0 ? Math.exp(-r * 5) * 7 : 0);

        resto += dt * 16;
        while (resto > 1) {
          resto -= 1;
          motas.soltar(1, () => ({ x: (Math.random() - 0.7) * 4, y: Math.random() * 0.4, z: (Math.random() - 0.5) * 2.4, vx: 0.3 + Math.random() * 0.5, vy: 0.2 + Math.random() * 0.45, vz: 0, dura: 2 + Math.random() * 2 }));
        }
        motas.avanzar(dt, t);

        const llega = frena(tramo(t, 0, 3.4));
        const tiembla = r > 0 ? vibra(r, 46, 6) * 0.022 : 0;
        camara.position.set(Math.sin(t * 0.32) * 0.07 + (1 - llega) * -0.5, 0.42 - (1 - llega) * 0.16 + tiembla, centro.z * mezcla(0.86, 1, llega));
        camara.lookAt(centro.x, centro.y + tiembla * 0.6 + (1 - llega) * 0.12, 0);
        return true;
      },
    };
  },
};
