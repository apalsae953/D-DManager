import { BufferAttribute, BufferGeometry, Color, DirectionalLight, DoubleSide, Group, HemisphereLight, InstancedMesh, Matrix4, Mesh, MeshStandardMaterial, ShaderMaterial, SphereGeometry, Vector3 } from 'three';
import { azarFijo } from '../../jujutsu/escenas/utiles.js';
import { HEROES } from '../../escenasDnd/figuras.js';
import { rematar } from '../materiales.js';
import { lienzoDe, Particulas, resplandor } from '../efectos.js';
import { frena, mezcla, suave, tramo } from '../curvas.js';
import { bombilla } from './decorado.js';

// «El ojo del dragón»: una rendija de fuego entre las escamas, el párpado se abre de golpe y la
// pupila se cierra al enfocarte. En ella te ves reflejado. El ojo es una esfera de radio 1; los
// párpados resbalan sobre ella y la piel son anillos de escamas alrededor.
const CAMPO = 28;
const GRADOS = Math.PI / 180;
const PARPADO = 1.065; // radio por el que corren los párpados
const MEDIO = 1.2; // medio ancho del ojo con su pliegue

const escalon = (a, b, v) => suave(Math.min(1, Math.max(0, (v - a) / (b - a))));
const campana = (v, centro, ancho) => Math.exp(-(((v - centro) / ancho) ** 2));

// La piel: `k` vale 1 en el pliegue del párpado y crece hacia fuera; `a` es el ángulo.
function piel(a, k, donde = new Vector3()) {
  const punta = 2 / mezcla(1.55, 2, escalon(1, 2.2, k));
  const eje = (v) => Math.sign(v) * Math.abs(v) ** punta;
  const [c, s] = [Math.cos(a), Math.sin(a)];
  const x = eje(c) * 1.1 * (1 + (k - 1) * 0.76);
  const y = eje(s) * (s > 0 ? 0.8 : 0.68) * k;
  const arriba = escalon(-0.1, 0.75, s);
  const cuenca = Math.sqrt(Math.max(0.02, 1.15 ** 2 - x * x - y * y));
  const cara = 0.56 - 0.055 * x * x - 0.075 * y * y + campana(k, 1.6, 0.42) * mezcla(0.26, 0.6, arriba);
  return donde.set(x, y, mezcla(cuenca, cara, escalon(0.98, 1.55, k)));
}

// Los párpados: `u` va de lagrimal a lagrimal, `v` del borde (0) al pliegue (1).
const PLIEGUE = { alto: 49, bajo: -40 };
const ABIERTO = { alto: 35, bajo: -25 };
function parpado(cual, u, v, abre, donde = new Vector3()) {
  const arco = Math.max(0, 1 - Math.abs(u) ** 2.1) ** 0.85;
  const cerrado = -8 * arco + u * 2;
  // El de arriba cae más por el lado de dentro: mirada de pocos amigos.
  const ceño = cual === 'alto' ? 1 - 0.2 * escalon(0.1, -0.9, u) : 1;
  const borde = mezcla(cerrado, ABIERTO[cual] * arco * ceño, abre);
  const lat = mezcla(borde, PLIEGUE[cual] * arco + (cual === 'alto' ? 2 : -2), v) * GRADOS;
  const lon = u * 82 * GRADOS;
  const r = PARPADO + Math.sin(Math.min(1, v * 1.4) * Math.PI) * 0.035;
  return donde.set(Math.sin(lon) * Math.cos(lat) * r, Math.sin(lat) * r, Math.cos(lon) * Math.cos(lat) * r);
}

const GLOBO = {
  vertexShader: 'varying vec3 p; void main(){ p = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: `
varying vec3 p; uniform vec3 camara; uniform vec2 mira; uniform float t; uniform float pupila; uniform float abre; uniform float brillo; uniform float tela; uniform float reflejo; uniform sampler2D figura;
float azar(vec2 q){ return fract(sin(dot(q, vec2(127.1, 311.7))) * 43758.5453); }
float ruido(vec2 q){ vec2 i = floor(q), f = fract(q); f = f*f*(3.0-2.0*f);
  return mix(mix(azar(i), azar(i+vec2(1,0)), f.x), mix(azar(i+vec2(0,1)), azar(i+vec2(1,1)), f.x), f.y); }
float nube(vec2 q){ return 0.55*ruido(q) + 0.28*ruido(q*2.1+7.0) + 0.17*ruido(q*4.3+3.0); }
// Fibras: ruido alrededor de la pupila, sin costura al dar la vuelta.
float fibra(vec2 d, float r, float f, float s){ return nube(vec2(d.x * f + s, d.y * f + r * 1.7 + s)); }
void main(){
  vec3 n = normalize(p);
  vec3 v = normalize(camara - p);
  vec3 g = normalize(vec3(mira, 1.0));
  vec3 gx = normalize(cross(vec3(0.0, 1.0, 0.0), g));
  vec3 gy = cross(g, gx);
  // La luz se dobla en la córnea: el iris queda hundido detrás.
  vec3 r = refract(-v, n, 0.75);
  float baja = (0.72 - dot(n, g)) / min(-0.05, dot(r, g));
  vec3 q = n + r * max(0.0, baja);
  vec2 c = vec2(dot(q, gx), dot(q, gy)) / 0.71;
  float d = length(c);
  vec2 dir = c / max(d, 0.001);

  float hebras = fibra(dir, d, 15.0, 2.0);
  float finas = fibra(dir, d * 0.6, 46.0, 9.0);
  float ondas = fibra(dir + 0.35 * (hebras - 0.5), d * 2.4, 4.0, 5.0);
  vec3 iris = mix(vec3(1.0, 0.86, 0.36), vec3(1.0, 0.52, 0.09), smoothstep(0.12, 0.52, d + (hebras - 0.5) * 0.34));
  iris = mix(iris, vec3(0.72, 0.13, 0.03), smoothstep(0.46, 0.90, d + (hebras - 0.5) * 0.3));
  iris *= 0.36 + 1.05 * smoothstep(0.24, 0.78, hebras * 0.62 + finas * 0.38);
  iris += vec3(1.0, 0.62, 0.16) * pow(smoothstep(0.52, 0.86, finas), 2.0) * 0.55 * (1.0 - d * 0.7);
  // Fuego lento por dentro.
  float lumbre = nube(vec2(dir.x * 2.2 + 4.0, dir.y * 2.2 - d * 3.0 + t * 0.5));
  iris += vec3(1.0, 0.36, 0.05) * pow(lumbre, 3.0) * 1.5 * (1.0 - smoothstep(0.75, 1.0, d));
  iris *= 0.72 + 0.4 * ondas;
  // Corona clara junto a la pupila y aro oscuro por fuera.
  float raya = pupila * pow(max(0.0, 1.0 - pow(abs(c.y) / 0.90, 2.0)), 1.15) + (hebras - 0.5) * 0.02;
  float junto = abs(c.x) - raya;
  iris += vec3(1.0, 0.80, 0.34) * exp(-max(0.0, junto) * 13.0) * 0.55 * step(abs(c.y), 0.92);
  iris *= 1.0 - smoothstep(0.80, 1.0, d) * 0.88;
  vec3 blanco = mix(vec3(0.24, 0.055, 0.03), vec3(0.07, 0.015, 0.015), smoothstep(1.0, 1.5, d));
  float vena = smoothstep(0.055, 0.0, abs(nube(dir * 7.0 + d * 1.5) - 0.5));
  blanco += vec3(0.5, 0.07, 0.03) * vena * 0.55;
  vec3 color = mix(iris, blanco, smoothstep(0.95, 1.03, d));
  // Dentro de la pupila, quien mira: una figura a contraluz de las llamas.
  float hueco = smoothstep(0.012, -0.022, junto) * step(abs(c.y), 0.92);
  float llama = nube(vec2(c.x * 9.0, c.y * 4.0 - t * 1.3)) * smoothstep(0.30, -0.62, c.y);
  float quien = texture2D(figura, vec2(c.x / 0.46 + 0.5, (c.y + 0.40) / 0.46)).a * step(abs(c.x), 0.22) * step(-0.40, c.y) * step(c.y, 0.06);
  vec3 fondo = vec3(0.022, 0.006, 0.008) + vec3(1.0, 0.36, 0.08) * pow(llama, 1.5) * 3.4 * reflejo;
  fondo = mix(fondo, vec3(0.015, 0.004, 0.006), quien * reflejo);
  color = mix(color, fondo, hueco);
  color *= brillo;

  // Sombra de los párpados.
  float lat = asin(clamp(n.y, -1.0, 1.0)) * 57.3;
  float arco = pow(max(0.0, 1.0 - pow(abs(n.x) / 0.99, 2.1)), 0.85);
  float techo = mix(-8.0, 35.0, abre) * arco;
  color *= 0.16 + 0.84 * smoothstep(-1.0, 17.0, techo - lat);
  color *= 0.45 + 0.55 * smoothstep(-2.0, 7.0, lat - mix(-8.0, -25.0, abre) * arco);
  color *= 1.0 - 0.72 * smoothstep(0.70, 0.99, abs(n.x));

  // Tercer párpado: una tela que cruza de lado.
  float orilla = mix(-1.35, 1.35, tela) + n.y * n.y * 0.35;
  float velo = smoothstep(0.02, -0.02, n.x - orilla) * step(0.001, tela);
  float nervio = smoothstep(0.05, 0.0, abs(nube(vec2(n.x * 5.0, n.y * 9.0)) - 0.5));
  vec3 piel = vec3(0.46, 0.17, 0.09) * (0.7 + 0.5 * nube(n.xy * 6.0)) + vec3(0.30, 0.03, 0.02) * nervio;
  color = mix(color, color * 0.35 + piel * 0.62, velo * 0.9);
  color += vec3(1.0, 0.68, 0.42) * smoothstep(0.035, 0.0, abs(n.x - orilla)) * 0.5 * step(0.001, tela) * step(tela, 0.999);

  // Brillos húmedos: una ventana de luz fría arriba y el rescoldo por abajo.
  vec3 e = reflect(-v, n);
  vec2 w = vec2(dot(e, normalize(vec3(0.86, 0.10, -0.42))), dot(e, normalize(vec3(-0.24, 0.90, -0.30))));
  vec2 luz = w - vec2(-0.66, 0.30);
  float ventana = smoothstep(0.150, 0.110, abs(luz.x)) * smoothstep(0.095, 0.065, abs(luz.y + luz.x * 0.25)) * (1.0 - 0.8 * smoothstep(0.018, 0.006, abs(luz.x + 0.02)));
  color += vec3(0.80, 0.88, 1.0) * ventana * 0.72 * smoothstep(0.2, 0.8, abre) * smoothstep(-0.62, -0.5, n.x);
  color += vec3(1.0, 0.55, 0.22) * pow(max(0.0, dot(e, normalize(vec3(0.55, -0.75, 0.42)))), 60.0) * 0.55 * abre;
  float filo = 1.0 - max(0.0, dot(n, v));
  color += vec3(0.16, 0.20, 0.30) * pow(filo, 3.0) * 0.5;
  gl_FragColor = vec4(color, 1.0);
}`,
};

// Una escama lista para repetirse: sin la cara de abajo, que nunca se ve, y con la punta clara
// y la raíz en sombra para que cada una se distinga de la de debajo.
function tejas(geometria) {
  const g = rematar(geometria, { escala: 0.7, arista: 1.1 });
  const { position, color, normal } = g.attributes;
  const quedan = [];
  for (let i = 0; i < position.count; i += 3) if (normal.array[i * 3 + 1] + normal.array[i * 3 + 4] + normal.array[i * 3 + 7] > -0.6) quedan.push(i, i + 1, i + 2);
  for (let i = 0; i < position.count; i++) {
    const s = escalon(-0.1, 1.05, position.getX(i));
    const quilla = campana(position.getZ(i), 0, 0.12);
    color.setXYZ(i, 0.3 + s * 0.95 + quilla * 0.22, 0.24 + s * 1.15 + quilla * 0.3, 0.26 + s * 0.95 + quilla * 0.22);
  }
  const limpia = new BufferGeometry();
  Object.entries(g.attributes).forEach(([nombre, a]) => limpia.setAttribute(nombre, new BufferAttribute(Float32Array.from(quedan.flatMap((i) => Array.from(a.array.slice(i * a.itemSize, (i + 1) * a.itemSize)))), a.itemSize)));
  return limpia;
}

export default {
  modelos: ['ojo'],
  materiales: {
    escama: { color: '#8c3420', metal: 0.18, rugoso: 0.52, dibujo: 'roca', escala: 0.7, relieve: 1.1, claro: [0.6, 1.1] },
    borde: { color: '#3a0f0a', metal: 0, rugoso: 0.3, dibujo: 'roca', escala: 2, relieve: 1.4, claro: [0.6, 1.1], barniz: 1 },
    cuerno: { color: '#5b463a', metal: 0, rugoso: 0.5, dibujo: 'veta', escala: 1.6, relieve: 2.4, claro: [0.35, 1.15] },
  },
  crear({ escena, camara, modelos, material }) {
    escena.background = new Color('#050203');
    escena.environmentIntensity = 0.32;
    camara.fov = CAMPO;
    const p = modelos.ojo;
    const azar = azarFijo(777);
    const cabeza = new Group();
    cabeza.rotation.z = -0.13;
    escena.add(cabeza);

    escena.add(new HemisphereLight('#4c5a80', '#160606', 0.35));
    const luna = new DirectionalLight('#b4c8ff', 3);
    luna.position.set(-5, 6, 4.5);
    const lejana = new DirectionalLight('#ff7a3a', 0.9);
    lejana.position.set(6, -3, 2.5);
    escena.add(luna, lejana);
    const lumbre = bombilla('#ff9c50', 0, [0, 0.02, 1.95], 7);
    const cerca = bombilla('#ff6a1c', 0, [0.1, 0, 1.24], 2.6);
    cabeza.add(lumbre, cerca);

    // Colocar una pieza sobre la piel: su +x va hacia `rumbo` y su cara de fuera sigue `normal`.
    const base = new Matrix4();
    const [ejeX, ejeZ] = [new Vector3(), new Vector3()];
    const poner = (donde, normal, rumbo, [largo, alto, ancho], levanta) => {
      ejeX.copy(rumbo).addScaledVector(normal, -rumbo.dot(normal)).normalize();
      ejeZ.crossVectors(ejeX, normal);
      const [c, s] = [Math.cos(levanta), Math.sin(levanta)];
      const x = ejeX.clone().multiplyScalar(c).addScaledVector(normal, s);
      const y = normal.clone().multiplyScalar(c).addScaledVector(ejeX, -s);
      base.makeBasis(x.multiplyScalar(largo), y.multiplyScalar(alto), ejeZ.clone().multiplyScalar(ancho));
      return base.setPosition(donde);
    };
    const [p0, p1, p2, normal, rumbo] = Array.from({ length: 5 }, () => new Vector3());
    const enPiel = (a, k) => {
      piel(a, k, p0);
      p1.copy(piel(a, k + 0.05, p1)).sub(p0);
      p2.copy(piel(a + 0.03, k, p2)).sub(p0);
      normal.crossVectors(p1, p2).normalize();
      if (normal.z < 0) normal.negate();
      rumbo.copy(p1).normalize();
    };

    // Una cicatriz vieja cruza la ceja: allí las escamas están rotas y pálidas.
    const cicatriz = (q) => {
      const s = ((q.x + 0.95) * 0.55 + (q.y - 2.1) * -1.6) / (0.55 ** 2 + 1.6 ** 2);
      const l = Math.min(1, Math.max(0, s));
      return Math.hypot(q.x + 0.95 - l * 0.55, q.y - 2.1 + l * 1.6);
    };
    const listas = { escama: [], placa: [], cuerno: [] };
    // Las mismas escamas en cada anillo, y los anillos cada vez más anchos: así encajan como tejas.
    const POR_ANILLO = 46;
    const vuelta = [0];
    const pasos = 720;
    for (let i = 1; i <= pasos; i++) vuelta.push(vuelta[i - 1] + piel(((i - 1) / pasos) * Math.PI * 2, 1.5, p1).distanceTo(piel((i / pasos) * Math.PI * 2, 1.5, p2)));
    const anguloDe = (parte) => {
      const meta = (((parte % 1) + 1) % 1) * vuelta[pasos];
      const i = Math.max(1, vuelta.findIndex((v) => v >= meta));
      return ((i - 1 + (meta - vuelta[i - 1]) / (vuelta[i] - vuelta[i - 1])) / pasos) * Math.PI * 2;
    };
    for (let k = 0.99, fila = 0; k < 4.9; k *= 1.078, fila++) for (let i = 0; i < POR_ANILLO; i++) {
      const parte = (i + (fila % 2) * 0.5) / POR_ANILLO;
      const ang = anguloDe(parte);
      const largo = piel(ang, k, p1).distanceTo(piel(ang, k * 1.078, p2));
      const ancho = piel(anguloDe(parte - 0.5 / POR_ANILLO), k, p1).distanceTo(piel(anguloDe(parte + 0.5 / POR_ANILLO), k, p2));
      enPiel(ang, k);
      if (Math.abs(p0.x) > 3.6 || Math.abs(p0.y) > 4.2) continue;
      const roto = Math.max(0, 1 - cicatriz(p0) / 0.13);
      const ceja = escalon(0.2, 0.8, Math.sin(ang)) * campana(k, 1.62, 0.32);
      rumbo.x += (azar() - 0.5) * 0.16;
      rumbo.y += (azar() - 0.5) * 0.16;
      const suerte = 0.94 + azar() * 0.16;
      const tono = (0.72 + azar() * 0.42) * mezcla(1, 0.62, escalon(1.8, 3.8, k));
      const color = new Color(tono, tono * mezcla(0.78, 1.25, azar()), tono * mezcla(0.8, 1.2, azar())).lerp(new Color(1.7, 1.9, 1.9), roto * 0.5);
      listas[azar() < 0.1 + ceja * 0.55 ? 'placa' : 'escama'].push([poner(p0, normal, rumbo, [largo * 1.62 * suerte * (1 - roto * 0.25), ancho * (0.72 + ceja * 0.5) * suerte, ancho * 1.17 * suerte], 0.17 + azar() * 0.07 - roto * 0.2).clone(), color]);
    }
    // Cuernos: una hilera por la ceja, echados hacia atrás, y unos pocos sueltos.
    const cuerno = (grados, k, g, atras, tono) => {
      enPiel(grados * GRADOS, k);
      rumbo.x += atras;
      listas.cuerno.push([poner(p0, normal, rumbo, [g, g, g], -0.12).clone(), new Color(tono, tono * 0.96, tono * 0.92)]);
    };
    for (let i = 0; i < 7; i++) cuerno(mezcla(30, 146, i / 6), 1.6 + (i % 2) * 0.09, mezcla(0.78, 0.4, i / 6) * (i % 2 ? 0.84 : 1.05), 0.9, 0.85 + azar() * 0.35);
    [[60, 2.35, 0.8], [36, 2.5, 0.95], [90, 2.5, 0.62], [12, 2.1, 0.55], [-20, 1.95, 0.34], [-46, 2.1, 0.38], [-70, 2.05, 0.28], [118, 2.4, 0.5], [74, 3.2, 1.0], [102, 3.35, 0.85]].forEach(([g, k, tam]) => cuerno(g, k, tam, 0.75, 0.8));
    Object.entries(listas).forEach(([nombre, lista]) => {
      const m = new InstancedMesh(nombre === 'cuerno' ? rematar(p.cuerno.geometria, { escala: 1.6, arista: 0.9 }) : tejas(p[nombre].geometria), material(nombre === 'cuerno' ? 'cuerno' : 'escama'), lista.length);
      lista.forEach(([matriz, color], i) => { m.setMatrixAt(i, matriz); m.setColorAt(i, color); });
      m.frustumCulled = false;
      cabeza.add(m);
    });

    // Lo que se ve entre escama y escama.
    const oscura = new MeshStandardMaterial({ color: '#160504', roughness: 0.9, side: DoubleSide });
    const rejilla = (n, m, punto) => {
      const g = new BufferGeometry();
      g.setAttribute('position', new BufferAttribute(new Float32Array((n + 1) * (m + 1) * 3), 3));
      const caras = [];
      for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) {
        const o = i * (m + 1) + j;
        caras.push(o, o + 1, o + m + 1, o + 1, o + m + 2, o + m + 1);
      }
      g.setIndex(caras);
      g.userData.poner = () => {
        for (let i = 0; i <= n; i++) for (let j = 0; j <= m; j++) {
          const q = punto(i / n, j / m);
          g.attributes.position.setXYZ(i * (m + 1) + j, q.x, q.y, q.z);
        }
        g.attributes.position.needsUpdate = true;
        g.computeVertexNormals();
      };
      return g;
    };
    const fondo = rejilla(96, 30, (i, j) => {
      const q = piel(i * Math.PI * 2, 0.97 + j * j * 4.2, p0);
      q.z -= 0.03;
      return q;
    });
    fondo.userData.poner();
    cabeza.add(new Mesh(fondo, oscura));

    // Párpados: una tela oscura, filas de escamas y el borde húmedo. Se recolocan al moverse.
    let abre = 0;
    const FILAS = 6;
    const POR_FILA = 21;
    const GRANOS = 32;
    const gLid = tejas(p.escama.geometria);
    const gBorde = rematar(p.borde.geometria, { escala: 2, arista: 1.4 });
    const parpados = ['alto', 'bajo'].map((cual) => {
      const tela = rejilla(36, 6, (i, j) => parpado(cual, i * 2 - 1, j, abre, p0).multiplyScalar(0.985));
      const escamas = new InstancedMesh(gLid, material('escama'), FILAS * POR_FILA);
      const granos = new InstancedMesh(gBorde, material('borde'), GRANOS);
      const suerte = Array.from({ length: FILAS * POR_FILA }, () => [azar(), azar(), azar()]);
      suerte.forEach(([a, b], i) => escamas.setColorAt(i, new Color(0.72 + a * 0.34, 0.6 + b * 0.36, 0.6 + b * 0.3)));
      escamas.frustumCulled = granos.frustumCulled = false;
      cabeza.add(new Mesh(tela, oscura), escamas, granos);
      const mover = () => {
        tela.userData.poner();
        for (let f = 0; f < FILAS; f++) for (let i = 0; i < POR_FILA; i++) {
          const n = f * POR_FILA + i;
          const u = (((i + (f % 2) * 0.5) / (POR_FILA - 0.5)) * 2 - 1) * 0.97;
          const v = 0.03 + (f / FILAS) * 1.02;
          parpado(cual, u, v, abre, p0);
          normal.copy(p0).normalize();
          rumbo.copy(parpado(cual, u, v + 1 / FILAS, abre, p1)).sub(p0);
          const paso = rumbo.length();
          rumbo.normalize();
          const g = 0.14 * mezcla(0.8, 1, Math.sqrt(Math.max(0, 1 - u * u))) * (0.95 + suerte[n][2] * 0.12);
          escamas.setMatrixAt(n, poner(p0, normal, rumbo, [Math.max(0.1, paso * 1.5), g * 0.6, g * 1.16], mezcla(0.13, 0.3, abre)));
        }
        for (let i = 0; i < GRANOS; i++) {
          const u = (i / (GRANOS - 1)) * 2 - 1;
          parpado(cual, u, 0.005, abre, p0);
          normal.copy(p0).normalize();
          rumbo.copy(parpado(cual, Math.min(1, u + 0.03), 0.005, abre, p1)).sub(parpado(cual, Math.max(-1, u - 0.03), 0.005, abre, p2)).normalize();
          const g = 0.86 + 0.24 * Math.sin(i * 5.1) ** 2;
          granos.setMatrixAt(i, poner(p0, normal, rumbo, [0.13 * g, 0.1 * g, 0.062 * g], 0));
        }
        escamas.instanceMatrix.needsUpdate = granos.instanceMatrix.needsUpdate = true;
      };
      return mover;
    });

    const figura = lienzoDe(256, 256, (ctx) => {
      ctx.translate(128, 250);
      ctx.scale(232, 232);
      ctx.fillStyle = ctx.strokeStyle = '#fff';
      ctx.lineCap = 'round';
      HEROES.paladin(ctx, 0);
    });
    const globo = new Mesh(new SphereGeometry(1, 72, 48), new ShaderMaterial({
      ...GLOBO,
      uniforms: { camara: { value: new Vector3() }, mira: { value: { x: 0, y: 0 } }, t: { value: 0 }, pupila: { value: 0.4 }, abre: { value: 0 }, brillo: { value: 1 }, tela: { value: 0 }, reflejo: { value: 0 }, figura: { value: figura } },
    }));
    const u = globo.material.uniforms;
    const halo = resplandor('#ff6a1e', 4.6, 0);
    halo.position.z = 1.2;
    cabeza.add(globo, halo);

    const pavesas = new Particulas({ cuantas: 90, color: '#ff8a3c', tamano: 0.045, freno: 0.1, turbulencia: 0.35 });
    escena.add(pavesas.objeto);
    let resto = 0;
    let lejos = 6;
    let baja = 0;
    let mitad = 1.1;
    const media = Math.tan((CAMPO * Math.PI) / 360);
    return {
      asentar: 3.4,
      encajar(proporcion) {
        // El ojo entero de lado a lado, y algo por encima del centro para dejar sitio al título.
        mitad = Math.max(MEDIO / (0.93 * proporcion), 1.36);
        lejos = mitad / media + 0.5;
        baja = mitad * (proporcion < 1 ? 0.2 : 0.16);
      },
      orden() {},
      avanzar(t, dt) {
        // Rendija, tirón, y después parpadea de vez en cuando.
        const rendija = suave(tramo(t, 0.12, 0.75)) * (0.14 + Math.sin(t * 9) * 0.01);
        const tiron = frena(tramo(t, 0.95, 1.32));
        const ciclo = (t - 3.6) % 5.4;
        const pestañeo = t > 3.6 && ciclo < 0.36 ? Math.sin((ciclo / 0.36) * Math.PI) : 0;
        const antes = abre;
        abre = Math.max(0, mezcla(rendija, 1, tiron) * (1 - pestañeo * 0.98) + Math.sin(t * 1.4) * 0.012 * tiron);
        if (abre !== antes || t < 0.1) parpados.forEach((mover) => mover());
        const susto = Math.exp(-Math.max(0, t - 0.95) * 3.6) * tramo(t, 0.9, 1);
        const latido = 0.92 + 0.08 * Math.sin(t * 1.9);

        // Busca a los lados, te encuentra y se clava en ti.
        const busca = tramo(t, 1.1, 1.45);
        const halla = suave(tramo(t, 1.55, 1.78));
        const ronda = tramo(t, 3.2, 4);
        u.mira.value.x = mezcla(-0.3 * suave(busca), 0, halla) + (Math.sin(t * 0.47) * 0.1 + Math.sin(t * 1.13) * 0.03) * ronda;
        u.mira.value.y = mezcla(0.06 * busca, -0.015, halla) + Math.sin(t * 0.6) * 0.03 * ronda;
        u.pupila.value = mezcla(mezcla(0.42, 0.36, busca), 0.155 + Math.sin(t * 0.9) * 0.012, frena(tramo(t, 1.62, 2.05)));
        u.tela.value = t > 2.25 && t < 2.85 ? Math.sin(tramo(t, 2.25, 2.85) * Math.PI) ** 0.8 : t > 9 && (t - 9) % 10.8 < 0.7 ? Math.sin((((t - 9) % 10.8) / 0.7) * Math.PI) : 0;
        u.reflejo.value = tramo(t, 1.7, 2.3);
        u.brillo.value = (0.96 + susto * 0.7 + (1 - tiron) * 2.6) * latido;
        u.abre.value = abre;
        u.t.value = t;

        const luz = Math.max(abre, rendija * 2) * latido + susto * 0.9;
        lumbre.intensity = luz * 6.6;
        cerca.intensity = luz * 3.2;
        halo.material.opacity = 0.1 * abre * latido + susto * 0.26 + rendija * 1.1 * (1 - tiron);
        halo.scale.set(4.6 + susto * 2, mezcla(1.1, 3.4, abre) + susto, 1);

        resto += dt * (5 + tiron * 9);
        while (resto > 1) {
          resto -= 1;
          pavesas.soltar(1, () => ({ x: (Math.random() - 0.5) * mitad * 3.4, y: -mitad * 1.1 + Math.random() * mitad * 0.8, z: 1.3 + Math.random() * 1.4, vx: (Math.random() - 0.5) * 0.2, vy: 0.25 + Math.random() * 0.45, vz: 0, dura: 2 + Math.random() * 2 }));
        }
        pavesas.avanzar(dt, t);

        // Respira, y la cámara se acerca sin prisa.
        cabeza.position.z = Math.sin(t * 1.1) * 0.025 + susto * 0.05;
        cabeza.rotation.y = Math.sin(t * 0.38) * 0.05 * ronda + (1 - frena(tramo(t, 0, 2.6))) * -0.14;
        const llega = frena(tramo(t, 0, 3.2));
        camara.position.set(Math.sin(t * 0.3) * 0.08, -baja + Math.sin(t * 0.41) * 0.04, lejos * mezcla(1.22, 1, llega));
        camara.lookAt(0, -baja, 0.5);
        camara.updateMatrixWorld();
        cabeza.updateMatrixWorld();
        u.camara.value.copy(camara.position);
        globo.worldToLocal(u.camara.value);
        return true;
      },
    };
  },
};
