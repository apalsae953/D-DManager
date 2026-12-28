import { AdditiveBlending, BackSide, CapsuleGeometry, Color, DirectionalLight, Group, HemisphereLight, InstancedMesh, Matrix4, Mesh, MeshBasicMaterial, MeshStandardMaterial, PlaneGeometry, Quaternion, ShaderMaterial, SphereGeometry, Vector3 } from 'three';
import { azarFijo } from '../../jujutsu/escenas/utiles.js';
import { malla, prepararDibujos, rematar } from '../materiales.js';
import { Particulas, resplandor } from '../efectos.js';
import { frena, mezcla, suave, tramo } from '../curvas.js';
import { bombilla } from './decorado.js';

// Star Wars, próximamente: una empuñadura llega dando vueltas y se enciende sobre un planeta
// con su cinturón de rocas. El fondo es transparente: detrás van las estrellas y el nombre.
//  - «poner» { desde, sitio, bando }: cuándo empezó la pantalla, dónde va el sable (de 0 a 1:
//    { x, y, ancho }) y de qué lado está.
const LEJOS = 10; // de la cámara al sable
const CAMPO = 32;
const llega = 2.7; // el fin del hiperespacio
const LARGO = 3.25; // la empuñadura, en sus propias unidades
const BOCA = { luz: 1.3, oscuro: 1.2 };
const HOJAS = { luz: new Color('#3f97ff'), oscuro: new Color('#ff2418') };
const CAMBIO = 1.15; // lo que tarda en cambiar de bando

const RUIDO = `
float azar(vec3 p){ return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453); }
float ruido(vec3 p){ vec3 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f);
  return mix(mix(mix(azar(i), azar(i+vec3(1,0,0)), f.x), mix(azar(i+vec3(0,1,0)), azar(i+vec3(1,1,0)), f.x), f.y),
             mix(mix(azar(i+vec3(0,0,1)), azar(i+vec3(1,0,1)), f.x), mix(azar(i+vec3(0,1,1)), azar(i+vec3(1,1,1)), f.x), f.y), f.z); }
float nube(vec3 p){ return 0.52*ruido(p) + 0.27*ruido(p*2.1) + 0.14*ruido(p*4.3) + 0.07*ruido(p*8.7); }`;

const planetaria = (extra) => new ShaderMaterial({
  uniforms: { borde: { value: new Color() }, sol: { value: new Vector3(0.42, -0.13, -0.9).normalize() }, ver: { value: 1 } },
  vertexShader: 'varying vec3 n; varying vec3 v; varying vec3 p; void main(){ p = position; n = normalize(mat3(modelMatrix) * normal); vec4 m = modelMatrix * vec4(position, 1.0); v = normalize(cameraPosition - m.xyz); gl_Position = projectionMatrix * viewMatrix * m; }',
  ...extra,
});

export default {
  modelos: ['sable'],
  antes: () => prepararDibujos(['acero', 'cuero', 'hierro', 'piedra']),
  materiales: { acero: { rugoso: 0.24, escala: 1.4 }, laton: { escala: 1.2 }, cuero: { escala: 3, color: '#5a3322' }, hierro: { color: '#7b7f89', escala: 1.5, rugoso: 0.42 }, laca: { color: '#0c0c10', escala: 0.8 }, piedra: { color: '#6d6a72', escala: 0.4, relieve: 4 } },
  crear({ escena, camara, modelos, material, quieta }) {
    escena.environmentIntensity = 0.7;
    camara.fov = CAMPO;
    camara.position.set(0, 0, LEJOS);
    const p = modelos.sable;
    const tinte = HOJAS.luz.clone();

    escena.add(new HemisphereLight('#9fb4e0', '#0a0a12', 0.35));
    const clave = new DirectionalLight('#fff4e2', 2.4);
    clave.position.set(-4, 6, 7);
    const sol = new DirectionalLight('#ffffff', 2.6);
    sol.position.set(6, 7, -14);
    const deHoja = [0.25, 0.65].map((donde) => Object.assign(bombilla('#ffffff', 0, [0, 0, 0], 14), { userData: { donde } }));
    escena.add(clave, sol, ...deHoja);

    // El planeta, de noche: ciudades encendidas y el amanecer por el borde.
    const mundo = new Group();
    const suelo = new Mesh(new SphereGeometry(1, 96, 64), planetaria({
      fragmentShader: `${RUIDO}
varying vec3 n; varying vec3 v; varying vec3 p; uniform vec3 borde; uniform vec3 sol; uniform float ver;
void main(){
  vec3 q = p * 5.0;
  float tierra = smoothstep(0.47, 0.54, nube(q + nube(q * 1.7) * 0.8));
  float nubes = smoothstep(0.5, 0.74, nube(p * vec3(7.0, 13.0, 7.0) + 9.0));
  float dia = smoothstep(-0.12, 0.5, dot(n, sol));
  float canto = 1.0 - max(0.0, dot(n, v));
  vec3 c = mix(vec3(0.010, 0.016, 0.032), vec3(0.034, 0.032, 0.036), tierra);
  float barrio = smoothstep(0.52, 0.72, ruido(p * 26.0)) * tierra * (1.0 - nubes * 0.85);
  float luces = smoothstep(0.80, 0.97, ruido(p * 230.0)) * barrio;
  c += vec3(1.0, 0.62, 0.26) * luces * 1.5 * (1.0 - dia) * (1.0 - smoothstep(0.90, 0.995, canto));
  c = mix(c, vec3(0.10, 0.12, 0.16), nubes * 0.42);
  c += (mix(vec3(0.16, 0.17, 0.2), vec3(0.34), nubes) + borde * 0.2) * dia * 0.9;
  c += borde * (pow(canto, 8.0) * 0.16 + pow(canto, 40.0) * 1.7);
  gl_FragColor = vec4(c * ver, ver);
}`,
      transparent: true,
    }));
    const aire = new Mesh(new SphereGeometry(1.035, 96, 64), planetaria({
      fragmentShader: `varying vec3 n; varying vec3 v; varying vec3 p; uniform vec3 borde; uniform vec3 sol; uniform float ver;
void main(){ float a = pow(clamp(-dot(n, v) / 0.27, 0.0, 1.0), 2.6); gl_FragColor = vec4(mix(borde, vec3(1.0), a * 0.35) * a * 1.15 * ver, a * ver); }`,
      side: BackSide, transparent: true, blending: AdditiveBlending, depthWrite: false,
    }));
    mundo.add(suelo, aire);
    const amanecer = resplandor('#ffca8c', 9, 0);
    amanecer.material.depthTest = true;
    escena.add(mundo, amanecer);

    // Rocas a la deriva entre el planeta y el sable.
    const azar = azarFijo(41);
    const cuantas = 90;
    const rocas = new InstancedMesh(rematar(p.roca.geometria, { escala: 0.5, arista: 0.9 }), material('piedra'), cuantas);
    rocas.frustumCulled = false;
    const sueltas = Array.from({ length: cuantas }, (_, i) => {
      const cerca = i < 7;
      const z = cerca ? mezcla(-1, -5, azar()) : mezcla(-9, -44, azar() ** 0.8);
      const lado = cerca ? (i % 2 ? 1 : -1) * mezcla(0.62, 1.05, azar()) : mezcla(-1.15, 1.15, azar());
      return { z, lado, alto: cerca ? mezcla(-0.95, 0.9, azar()) : -0.54 + (azar() - 0.5) * 0.24 - Math.abs(lado) * 0.08, tam: cerca ? mezcla(0.07, 0.17, azar()) : mezcla(0.08, 0.46, azar() ** 2.4), eje: new Vector3(azar() - 0.5, azar() - 0.5, azar() - 0.5).normalize(), gira: mezcla(0.08, 0.45, azar()), va: mezcla(0.002, 0.007, azar()), fase: azar() * 6 };
    });
    escena.add(rocas);

    // El sable: `vuelo` lo coloca y lo voltea; `mango` gira sobre su eje.
    const vuelo = new Group();
    const mango = new Group();
    const cristales = {};
    const bandos = Object.fromEntries([['luz', ['luz_acero', 'luz_laton', 'luz_cuero'], 'cristal'], ['oscuro', ['oscuro_laca', 'oscuro_hierro'], 'brasa']].map(([bando, partes, luz]) => {
      const g = new Group();
      partes.forEach((n) => g.add(malla(p[n], material, { fibra: 'y', arista: n === 'luz_cuero' ? 1 : 0.5 })));
      cristales[bando] = new MeshStandardMaterial({ color: '#dfeaff', emissive: HOJAS[bando], emissiveIntensity: 1, roughness: 0.12 });
      g.add(new Mesh(rematar(p[luz].geometria, { arista: 0.2 }), cristales[bando]));
      mango.add(g);
      return [bando, g];
    }));
    const filo = new Mesh(new CapsuleGeometry(0.082, 1, 10, 20).translate(0, 0.5, 0), new MeshBasicMaterial({ color: '#ffffff', toneMapped: false }));
    // El resplandor sigue el largo de la hoja, así que su forma se calcula, no se estira.
    const halo = new Mesh(new PlaneGeometry(1, 1), new ShaderMaterial({
      uniforms: { color: { value: tinte }, medida: { value: new Vector3(1, 1, 1) }, fuerza: { value: 1 } },
      vertexShader: 'varying vec2 q; uniform vec3 medida; void main(){ q = position.xy * medida.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(q.x, q.y, 0.0, 1.0); }',
      fragmentShader: `varying vec2 q; uniform vec3 color; uniform vec3 medida; uniform float fuerza;
void main(){ float medio = max(0.0, medida.z * 0.5); float d = length(vec2(q.x, max(0.0, abs(q.y) - medio)));
  float a = (exp(-pow(max(0.0, d - 0.06) / 0.075, 1.25)) * 0.95 + exp(-d / 0.3) * 0.62 + exp(-d / 0.95) * 0.2) * fuerza;
  a *= smoothstep(medida.x * 0.5, medida.x * 0.26, abs(q.x)) * smoothstep(medida.y * 0.5, medida.y * 0.5 - 1.2, abs(q.y));
  gl_FragColor = vec4(mix(color, vec3(1.0), smoothstep(0.55, 1.2, a) * 0.55) * a, a); }`,
      transparent: true, depthWrite: false, blending: AdditiveBlending, toneMapped: false,
    }));
    halo.frustumCulled = false;
    const golpe = resplandor('#ffffff', 2.4, 0);
    vuelo.add(mango, filo, halo, golpe);
    escena.add(vuelo);
    const chispas = new Particulas({ cuantas: 120, color: '#9fd0ff', tamano: 0.05, freno: 2.2, turbulencia: 0.2 });
    escena.add(chispas.objeto);

    let sitio = { x: 0.12, y: 0.56, ancho: 0.76 };
    let bando = 'luz';
    let inicio = null; // el reloj es el de la pantalla, para ir a la vez que el texto
    let cambio = -9;
    let puesto = 'luz';
    let encendido = 0;
    const tapa = new Vector3();
    const q = new Quaternion();
    const m4 = new Matrix4();
    const escala3 = new Vector3();
    const mitad = Math.tan((CAMPO * Math.PI) / 360);
    const reloj = (t) => (inicio === null || quieta ? t : (performance.now() - inicio) / 1000);
    return {
      asentar: 5,
      encajar(proporcion) {
        // El borde del planeta asoma siempre a la misma altura de la pantalla.
        const radio = Math.asin(proporcion < 1 ? 0.56 : 0.78);
        const baja = Math.atan(mitad * (proporcion < 1 ? 0.78 : 0.7)) + radio;
        mundo.userData = { x: 0, y: -Math.sin(baja) * 60, z: LEJOS - Math.cos(baja) * 60, r: Math.sin(radio) * 60 };
      },
      orden(que, datos, t) {
        if (que !== 'poner') return;
        inicio ??= datos.desde;
        if (datos.sitio) sitio = datos.sitio;
        if (datos.bando && datos.bando !== bando) {
          bando = datos.bando;
          cambio = reloj(t);
        }
      },
      avanzar(cruda, dt) {
        const t = reloj(cruda);
        const alto = mitad * LEJOS;
        const ancho = alto * camara.aspect;
        const largo = sitio.ancho * 2 * ancho;
        const mide = Math.min(largo * 0.3, 3.4);
        const e = mide / LARGO;

        // Llega girando desde muy cerca de la cámara.
        const viene = tramo(t, llega - 0.75, llega + 0.2);
        const entra = frena(viene);
        const c = t - cambio;
        const muda = tramo(c, 0.2, CAMBIO - 0.25);
        if (c > (CAMBIO - 0.05) / 2) puesto = bando;
        const vuelta = suave(muda);
        const x = (sitio.x * 2 - 1) * ancho + mide * 0.525;
        const y = (1 - sitio.y * 2) * alto;
        vuelo.visible = viene > 0;
        vuelo.scale.setScalar(e);
        vuelo.position.set(mezcla(ancho * 0.5, x, entra), mezcla(-alto * 1.5, y, entra) + Math.sin(muda * Math.PI) * alto * 0.28, mezcla(6.4, 0, entra) + Math.sin(muda * Math.PI) * 1.4);
        vuelo.rotation.set(0, (1 - entra) * 2.4, -Math.PI / 2 - (1 - entra) * 8.5 - vuelta * Math.PI * 2);
        mango.rotation.y = 0.5 + Math.sin(t * 0.55) * 0.35 + vuelta * 7 + (1 - entra) * 5;
        Object.entries(bandos).forEach(([n, g]) => (g.visible = n === puesto));

        // La hoja sale y se recoge.
        const sale = Math.min(tramo(t, llega + 0.25, llega + 0.55), c < CAMBIO ? 1 - tramo(c, 0, 0.18) : 1) + (c < CAMBIO + 0.4 ? tramo(c, CAMBIO - 0.1, CAMBIO + 0.16) : 0);
        const hoja = frena(Math.min(1, sale));
        if (hoja > 0.05 && encendido <= 0.05) {
          chispas.soltar(40, () => ({ x: x + mide * 0.45, y, z: 0.1, vx: 0.6 + Math.random() * 3.4, vy: (Math.random() - 0.5) * 1.8, vz: Math.random(), dura: 0.3 + Math.random() * 0.6 }), HOJAS[bando].clone().lerp(new Color('#fff'), 0.4));
          golpe.userData.t = t;
        }
        encendido = hoja;
        tinte.lerp(HOJAS[hoja > 0.02 ? bando : puesto], 1 - Math.exp(-dt * 14));
        const tiembla = 1 + Math.sin(t * 47) * 0.025 + Math.sin(t * 31.3) * 0.02;
        const hasta = Math.max(0.001, (largo - mide) / e - 0.15) * hoja;
        filo.visible = halo.visible = hoja > 0.004;
        filo.position.y = BOCA[puesto];
        estira(filo.geometry, hasta + 0.2);
        halo.position.y = BOCA[puesto] + 0.2 + hasta / 2;
        halo.material.uniforms.medida.value.set(7, hasta + 6, hasta);
        halo.material.uniforms.fuerza.value = Math.min(1, hoja * 1.5) * tiembla;
        const fogonazo = golpe.userData.t === undefined ? 0 : Math.exp(-(t - golpe.userData.t) * 7);
        golpe.position.y = BOCA[puesto] + 0.35;
        golpe.scale.setScalar(2 + fogonazo * 3);
        golpe.material.opacity = fogonazo * 0.9;
        golpe.material.color.copy(tinte).lerp(new Color('#fff'), 0.4);
        Object.entries(cristales).forEach(([n, mat]) => (mat.emissiveIntensity = n === puesto ? 1.1 + hoja * 2.2 * tiembla : 0));
        deHoja.forEach((l) => {
          l.position.set(x + mide * 0.5 + (largo - mide) * hoja * l.userData.donde, y, 0.8);
          l.color.copy(tinte);
          l.intensity = hoja * 26 * tiembla;
        });
        chispas.avanzar(dt, t);

        // El planeta sube y las rocas frenan al salir del salto.
        const asoma = frena(tramo(t, llega - 0.1, llega + 1.5));
        const { r } = mundo.userData;
        mundo.position.set(0, mundo.userData.y - (1 - asoma) * 9, mundo.userData.z);
        mundo.scale.setScalar(r);
        suelo.rotation.set(0.5, t * 0.006, 0.2);
        [suelo, aire].forEach((m) => {
          m.material.uniforms.borde.value.copy(tinte).lerp(new Color('#ffffff'), 0.12);
          m.material.uniforms.ver.value = tramo(t, llega - 0.1, llega + 0.4);
        });
        const nace = suave(tramo(t, llega + 0.4, llega + 2.6));
        const giro = 0.2;
        tapa.set(Math.sin(giro), Math.cos(giro), 0).multiplyScalar(r * mezcla(0.97, 1.012, nace));
        amanecer.position.copy(mundo.position).add(tapa);
        amanecer.position.z -= 6;
        amanecer.scale.set(mezcla(6, 19, nace), mezcla(4, 11, nace), 1);
        amanecer.material.opacity = nace * 0.95;
        sueltas.forEach((s, i) => {
          const d = LEJOS - s.z;
          const [w, h] = [d * mitad * camara.aspect, d * mitad];
          const corre = (((s.lado + s.va * t + 1.2) % 2.4) + 2.4) % 2.4 - 1.2;
          const pasa = 1 - frena(tramo(t, llega - 0.2, llega + 1.1));
          tapa.set(corre * w, s.alto * h - pasa * 2, s.z - pasa * 50);
          q.setFromAxisAngle(s.eje, s.fase + t * s.gira);
          rocas.setMatrixAt(i, m4.compose(tapa, q, escala3.setScalar(s.tam * tramo(t, llega - 0.15, llega + 0.3))));
        });
        rocas.instanceMatrix.needsUpdate = true;
        return true;
      },
    };
  },
};

// Alarga la hoja sin deformar la punta: solo se mueve la mitad de arriba.
function estira(geometria, largo) {
  const a = geometria.attributes.position;
  geometria.userData.base ??= Float32Array.from(a.array);
  const { base } = geometria.userData;
  for (let i = 0; i < a.count; i++) a.array[i * 3 + 1] = base[i * 3 + 1] > 0.5 ? base[i * 3 + 1] - 1 + largo : base[i * 3 + 1];
  a.needsUpdate = true;
}
