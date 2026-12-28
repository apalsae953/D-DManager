import { AdditiveBlending, Color, DirectionalLight, Fog, Group, HemisphereLight, InstancedMesh, Matrix4, Mesh, MeshBasicMaterial, PlaneGeometry, Quaternion, ShaderMaterial, SphereGeometry, Vector3 } from 'three';
import { azarFijo, fraccion, glifo } from '../../jujutsu/escenas/utiles.js';
import { malla, rematar } from '../materiales.js';
import { lienzoDe, Particulas, resplandor } from '../efectos.js';
import { talismanes } from '../talismanes.js';
import { frena, mezcla, tramo, vibra } from '../curvas.js';
import { bombilla } from './decorado.js';

// «Los Mil Sellos»: dentro de una barrera de talismanes, un mecanismo de anillos gira cada uno
// en su eje hasta que encaja y encierra lo que late en el centro. Se cruza a toda velocidad y
// luego se queda flotando.
const CIERRA = 1.35;
const CUANTOS = 236;
const PEGADOS = 9; // los que van sobre el núcleo
const CADENAS = 7;
const ESLABONES = 24;
const HONDO = 17; // largo del túnel

const NUCLEO = `
varying vec3 n; varying vec3 v; varying vec3 q; uniform float t; uniform float preso;
float azar(vec3 p){ return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453); }
float ruido(vec3 p){ vec3 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f);
  return mix(mix(mix(azar(i), azar(i+vec3(1,0,0)), f.x), mix(azar(i+vec3(0,1,0)), azar(i+vec3(1,1,0)), f.x), f.y),
             mix(mix(azar(i+vec3(0,0,1)), azar(i+vec3(1,0,1)), f.x), mix(azar(i+vec3(0,1,1)), azar(i+vec3(1,1,1)), f.x), f.y), f.z); }
float nube(vec3 p){ return 0.52*ruido(p) + 0.27*ruido(p*2.1) + 0.14*ruido(p*4.3) + 0.07*ruido(p*8.7); }
void main(){
  vec3 p = q * 2.6; p += 0.9 * vec3(nube(p + t * 0.35), nube(p + 5.0 - t * 0.28), nube(p + 9.0));
  float a = nube(p * 1.25 + vec3(0.0, -t * 0.4, 0.0));
  float grieta = pow(1.0 - abs(a * 2.0 - 1.0), 9.0);
  float canto = 1.0 - max(0.0, dot(n, v));
  vec3 c = vec3(0.016, 0.004, 0.022);
  c += mix(vec3(1.0, 0.10, 0.30), vec3(1.0, 0.74, 0.62), grieta) * grieta * mix(1.5, 0.16, preso) * (0.8 + 0.2 * sin(t * 3.0));
  c += vec3(0.55, 0.10, 0.90) * pow(canto, 2.4) * 0.95 + vec3(1.0, 0.35, 0.55) * pow(canto, 7.0);
  gl_FragColor = vec4(c, 1.0);
}`;

const FONDO = `
varying vec2 p; uniform float t; uniform float fuerza; uniform vec2 centro;
float azar(vec2 q){ return fract(sin(dot(q, vec2(127.1, 311.7))) * 43758.5453); }
float ruido(vec2 q){ vec2 i = floor(q), f = fract(q); f = f*f*(3.0-2.0*f);
  return mix(mix(azar(i), azar(i+vec2(1,0)), f.x), mix(azar(i+vec2(0,1)), azar(i+vec2(1,1)), f.x), f.y); }
float nube(vec2 q){ return 0.55*ruido(q) + 0.28*ruido(q*2.1+7.0) + 0.17*ruido(q*4.3+3.0); }
void main(){
  vec2 q = (p - centro) / 11.0; float d = length(q);
  float a = 1.9 * log(d + 0.12) - t * 0.10; mat2 g = mat2(cos(a), -sin(a), sin(a), cos(a));
  vec2 w = g * q; float n = nube(w * 3.4 + 4.0) * 0.6 + nube(w * 8.0 - t * 0.05) * 0.4;
  vec3 c = mix(vec3(0.50, 0.09, 0.24), vec3(0.19, 0.07, 0.36), smoothstep(0.04, 0.55, d));
  c = mix(c, vec3(0.030, 0.018, 0.070), smoothstep(0.35, 1.25, d + (n - 0.5) * 0.5));
  c *= 0.42 + 1.15 * smoothstep(0.28, 0.74, n);
  c += vec3(1.0, 0.36, 0.42) * exp(-d * 7.5) * (0.35 + 0.5 * fuerza);
  c += (azar(gl_FragCoord.xy) - 0.5) / 150.0;
  gl_FragColor = vec4(c, 1.0);
}`;

export default {
  modelos: ['sellos'],
  materiales: {
    oro: { color: '#e8a040', metal: 0.62, rugoso: 0.42, escala: 1.4, relieve: 0.3 },
    laca: { color: '#1c0a14' },
    hierro: { color: '#5b5764', escala: 4, rugoso: 0.5 },
    cordon: { color: '#a5182a' },
  },
  crear({ escena, camara, modelos, material }) {
    escena.background = new Color('#07050e');
    escena.fog = new Fog('#1a0c2c', 9, 21);
    escena.environmentIntensity = 0.5;
    camara.fov = 42;
    const p = modelos.sellos;
    const azar = azarFijo(555);

    const fondo = new Mesh(new PlaneGeometry(80, 60), new ShaderMaterial({
      uniforms: { t: { value: 0 }, fuerza: { value: 0 }, centro: { value: { x: 0, y: 0 } } }, depthWrite: false, fog: false, fragmentShader: FONDO,
      vertexShader: 'varying vec2 p; void main(){ p = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    }));
    fondo.position.z = -14;
    fondo.renderOrder = -10;
    escena.add(fondo);

    escena.add(new HemisphereLight('#8a6ad8', '#2a0a22', 0.55));
    const clave = new DirectionalLight('#ffe2b8', 2.6);
    clave.position.set(-4, 6, 7);
    const contra = new DirectionalLight('#b26bff', 2.6);
    contra.position.set(5, -2, -5);
    const dentro = bombilla('#ff5a6a', 0, [0, 0, 2.6], 11);
    const detras = bombilla('#ff3d7a', 0, [0, 0, -1.6], 9);
    escena.add(clave, contra, dentro, detras);

    // El mecanismo: cada anillo tumba sobre su propio eje y luego gira como un reloj.
    const aparato = new Group();
    const anillos = [
      { piezas: ['fuera'], eje: [1, 0.25, 0], vueltas: 1.25, paso: 28, ritmo: 1.6, sentido: 1 },
      { piezas: ['medio_oro', 'medio_laca'], eje: [0.2, 1, 0], vueltas: -1.75, paso: 14, ritmo: 2.4, sentido: -1 },
      { piezas: ['estrella'], eje: [1, -0.6, 0], vueltas: 2.25, paso: 7, ritmo: 3.2, sentido: 1 },
      { piezas: ['dentro'], eje: [-0.4, 1, 0], vueltas: -2.75, paso: 14, ritmo: 1.6, sentido: -1 },
    ].map(({ piezas, eje, ...resto }) => {
      const vuelco = new Group();
      const rueda = new Group();
      piezas.forEach((n) => rueda.add(malla(p[n], material, { arista: 0.5 })));
      vuelco.add(rueda);
      aparato.add(vuelco);
      return { vuelco, rueda, eje: new Vector3(...eje).normalize(), ...resto };
    });
    // En las placas de laca, un signo grabado que se enciende.
    const signos = lienzoDe(1024, 1024, (ctx) => {
      const letra = azarFijo(1313);
      ctx.fillStyle = '#ffffff';
      for (let i = 0; i < 14; i++) {
        ctx.save();
        ctx.translate(512, 512);
        ctx.rotate((i / 14) * Math.PI * 2);
        glifo(ctx, 0, -1.505 * (512 / 1.75), 54, letra);
        ctx.restore();
      }
    });
    const grabado = new Mesh(new PlaneGeometry(3.5, 3.5), new MeshBasicMaterial({ map: signos, color: '#ff7a5c', transparent: true, opacity: 0, blending: AdditiveBlending, depthWrite: false, fog: false }));
    grabado.position.z = 0.052;
    anillos[1].rueda.add(grabado);

    // Lo que hay encerrado, con talismanes pegados y un signo por delante.
    const nucleo = new Mesh(new SphereGeometry(0.36, 48, 32), new ShaderMaterial({
      uniforms: { t: { value: 0 }, preso: { value: 0 } }, fragmentShader: NUCLEO,
      vertexShader: 'varying vec3 n; varying vec3 v; varying vec3 q; void main(){ q = position / 0.36; vec4 m = modelMatrix * vec4(position, 1.0); n = normalize(mat3(modelMatrix) * normal); v = normalize(cameraPosition - m.xyz); gl_Position = projectionMatrix * viewMatrix * m; }',
    }));
    const signo = new Mesh(new PlaneGeometry(1.02, 1.02), new MeshBasicMaterial({
      map: lienzoDe(512, 512, (ctx) => {
        ctx.fillStyle = '#fff';
        ctx.shadowColor = '#fff';
        ctx.shadowBlur = 40;
        glifo(ctx, 256, 256, 300, azarFijo(3));
        ctx.shadowBlur = 0;
        glifo(ctx, 256, 256, 300, azarFijo(3));
      }), color: '#ffc27a', transparent: true, opacity: 0, blending: AdditiveBlending, depthWrite: false, depthTest: false, fog: false, toneMapped: false,
    }));
    signo.position.z = 0.62;
    const aura = resplandor('#ff3a68', 3.4, 0);
    const fogonazo = resplandor('#ffd0b0', 7, 0);
    aparato.add(nucleo, signo, aura, fogonazo);
    escena.add(aparato);

    // Cadenas que tiran del aro hacia la oscuridad.
    const cadenas = new InstancedMesh(rematar(p.eslabon.geometria, { escala: 4, arista: 1 }), material('hierro'), CADENAS * ESLABONES);
    cadenas.frustumCulled = false;
    escena.add(cadenas);
    const tiros = Array.from({ length: CADENAS }, (_, i) => {
      const a = ((i + 0.5) / CADENAS) * Math.PI * 2 + 0.12;
      return { a, hasta: new Vector3(Math.cos(a) * 6.4, Math.sin(a) * 6.4, mezcla(-3.4, 1.6, azar())), fase: azar() * 6 };
    });

    // Los talismanes: un túnel en espiral, y unos cuantos sobre el núcleo.
    const papeles = talismanes(CUANTOS + PEGADOS, { curva: 0.1, color: '#ff3d3a' });
    escena.add(papeles.malla);
    const hojas = Array.from({ length: CUANTOS }, (_, i) => ({ a: i * 2.39996, z: i / CUANTOS, r: mezcla(2.55, 4.6, azar() ** 1.3), tam: mezcla(0.5, 0.78, azar()), giro: mezcla(-0.7, 0.7, azar()), cabeceo: azar() * 6, vuelco: mezcla(0.25, 0.7, azar()) * (azar() < 0.5 ? -1 : 1) }));

    const ascuas = new Particulas({ cuantas: 260, color: '#ff7a68', tamano: 0.05, freno: 1.5, turbulencia: 0.35 });
    escena.add(ascuas.objeto);

    const [m4, m5] = [new Matrix4(), new Matrix4()];
    const [q1, q2] = [new Quaternion(), new Quaternion()];
    const [lugar, tam, desde, dir] = [new Vector3(), new Vector3(), new Vector3(), new Vector3()];
    const ejeX = new Vector3(1, 0, 0);
    const ejeZ = new Vector3(0, 0, 1);
    let cerrado = false;
    let resto = 0;
    let lejos = 8;
    let baja = 0;
    return {
      asentar: 3.6,
      encajar(proporcion) {
        const media = Math.tan((camara.fov * Math.PI) / 360);
        const mitad = Math.max(2.95, 2.3 / proporcion);
        lejos = mitad / media;
        baja = mitad * (proporcion < 1 ? 0.18 : 0.17);
        fondo.material.uniforms.centro.value = { x: 0, y: baja * 1.6 };
      },
      orden() {},
      avanzar(t, dt) {
        const r = t - CIERRA;
        const golpe = r > 0 ? Math.exp(-r * 5) : 0;
        const encaja = tramo(t, 0.1, CIERRA);
        const giro = 1 - (1 - encaja) ** 2.6; // rueda deprisa y encaja en seco
        anillos.forEach(({ vuelco, rueda, eje, vueltas, paso, ritmo, sentido }, i) => {
          vuelco.quaternion.setFromAxisAngle(eje, (1 - giro) * vueltas * Math.PI * 2 + vibra(r, 30 - i * 4, 7) * 0.05);
          // Un salto por diente, con su rebote, como un mecanismo de relojería.
          const n = Math.max(0, r) / ritmo;
          const salto = Math.floor(n) + frena(tramo(fraccion(n), 0, 0.16)) + vibra(fraccion(n) - 0.12, 40, 16) * 0.08;
          rueda.rotation.z = sentido * salto * ((Math.PI * 2) / paso) * (r > 0 ? 1 : 0) + (1 - giro) * 3 * sentido;
        });
        const vive = tramo(r, 0, 0.5);
        aparato.rotation.set(Math.sin(t * 0.43) * 0.13 * vive - 0.04, Math.sin(t * 0.31 + 0.6) * 0.2 * vive, 0);
        aparato.scale.setScalar(mezcla(0.55, 1, frena(tramo(t, 0, 0.9))) * (1 + golpe * 0.05));

        const late = 0.5 + 0.5 * Math.sin(t * 2.6) ** 3;
        nucleo.material.uniforms.t.value = t;
        nucleo.material.uniforms.preso.value = vive;
        nucleo.scale.setScalar((1 + late * 0.03 + Math.sin(t * 23) * 0.02 * (1 - vive)) * mezcla(1.25, 1, vive));
        signo.material.opacity = tramo(r, 0, 0.25) * (0.74 + 0.16 * late) + golpe * 0.5;
        signo.scale.setScalar(1 + golpe * 0.8);
        grabado.material.opacity = tramo(r, 0.05, 0.6) * (0.75 + 0.25 * Math.sin(t * 1.7)) + golpe;
        aura.material.opacity = 0.2 + 0.1 * late + golpe * 0.3;
        fogonazo.material.opacity = golpe * 0.5;
        fogonazo.scale.setScalar(5 + (1 - golpe) * 6);
        dentro.intensity = 20 + late * 6 + golpe * 70;
        detras.intensity = 26 + late * 8 + golpe * 60;
        fondo.material.uniforms.t.value = t;
        fondo.material.uniforms.fuerza.value = 0.35 + late * 0.2 + golpe * 1.6;

        // Cadenas: se tensan al cerrar y quedan temblando.
        tiros.forEach(({ a, hasta, fase }, i) => {
          desde.set(Math.cos(a) * 2.04, Math.sin(a) * 2.04, 0).applyEuler(aparato.rotation).multiplyScalar(aparato.scale.x);
          const flojo = mezcla(0.95, 0.16, frena(tramo(r, -0.15, 0.12))) + vibra(r, 34 + i, 3.2) * 0.12;
          for (let k = 0; k < ESLABONES; k++) {
            const u = k / (ESLABONES - 1);
            const comba = 4 * u * (1 - u) * flojo;
            const punto = (v, donde) => donde.lerpVectors(desde, hasta, v).setY(mezcla(desde.y, hasta.y, v) - 4 * v * (1 - v) * flojo);
            punto(Math.min(1, u + 0.02), dir).sub(punto(Math.max(0, u - 0.02), lugar)).normalize();
            lugar.lerpVectors(desde, hasta, u);
            lugar.y -= comba;
            lugar.x += Math.sin(u * 9 + t * 1.3 + fase) * 0.02;
            q1.setFromUnitVectors(ejeX, dir).multiply(q2.setFromAxisAngle(ejeX, (k % 2) * (Math.PI / 2) + 0.4));
            const largo = desde.distanceTo(hasta) / (ESLABONES - 1);
            cadenas.setMatrixAt(i * ESLABONES + k, m4.compose(lugar, q1, tam.set(largo / 0.232, 1.12, 1.12)));
          }
        });
        cadenas.instanceMatrix.needsUpdate = true;

        // Se entra a toda velocidad y se frena en una deriva lenta.
        const avance = t * 0.012 + (1 - Math.exp(-t * 1.9)) * 0.95;
        hojas.forEach((h, i) => {
          const z = fraccion(h.z + avance); // 0 al fondo, 1 junto a la cámara
          const hondura = mezcla(-HONDO + 6, 7.6, z);
          const a = h.a + (1 - z) * 2.4 + t * 0.04;
          const abre = h.r * (1 + (1 - Math.exp(-golpe * 1.2)) * 0.12);
          lugar.set(Math.cos(a) * abre, Math.sin(a) * abre * 0.92, hondura);
          q1.setFromAxisAngle(ejeZ, a + Math.PI / 2 + h.giro);
          q2.setFromAxisAngle(ejeX, h.vuelco + Math.sin(t * 0.7 + h.cabeceo) * 0.35 + golpe * 0.8);
          q1.multiply(q2);
          const crece = tramo(z, 0, 0.08) * tramo(z, 1, 0.95);
          papeles.malla.setMatrixAt(i, m4.compose(lugar, q1, tam.setScalar(Math.max(0.0001, h.tam * crece))));
          const distancia = Math.hypot(lugar.x, lugar.y, lugar.z);
          papeles.arder(i, 0.05 + Math.exp(-(((distancia - Math.max(0, r) * 9) / 1.1) ** 2)) * 1.5 * (r > 0 ? 1 : 0) + 0.10 * vive);
        });
        aparato.updateMatrixWorld();
        for (let i = 0; i < PEGADOS; i++) {
          const alto = 1 - (2 * (i + 0.5)) / PEGADOS;
          const a = i * 2.39996 + 0.4;
          const plano = Math.sqrt(1 - alto * alto);
          dir.set(Math.cos(a) * plano, alto * 0.86, Math.sin(a) * plano).normalize();
          const pega = frena(tramo(t, 0.75 + i * 0.05, 1.15 + i * 0.05));
          lugar.copy(dir).multiplyScalar(mezcla(2.4, 0.375, pega));
          q1.setFromUnitVectors(ejeZ, dir).multiply(q2.setFromAxisAngle(ejeZ, mezcla(-0.6, 0.6, ((i * 5) % 9) / 8) + (1 - pega) * 4));
          m5.compose(lugar, q1, tam.set(0.34, 0.34, -0.34 * 1.1));
          papeles.malla.setMatrixAt(CUANTOS + i, m4.multiplyMatrices(aparato.matrixWorld, m5));
          papeles.arder(CUANTOS + i, 0.12 + golpe * 2 + late * 0.12);
        }
        papeles.malla.instanceMatrix.needsUpdate = true;

        if (!cerrado && r >= 0) {
          cerrado = true;
          ascuas.soltar(150, () => {
            const a = Math.random() * Math.PI * 2;
            const v = 1.5 + Math.random() * 5;
            return { x: Math.cos(a) * 0.6, y: Math.sin(a) * 0.6, z: 0.3, vx: Math.cos(a) * v, vy: Math.sin(a) * v, vz: Math.random() * 2.4, dura: 0.6 + Math.random() * 1.1 };
          }, new Color('#ffb48a'));
        }
        resto += dt * 18;
        while (resto > 1) {
          resto -= 1;
          const a = Math.random() * Math.PI * 2;
          ascuas.soltar(1, () => ({ x: Math.cos(a) * 0.5, y: Math.sin(a) * 0.5, z: 0.2, vx: Math.cos(a) * 0.45, vy: Math.sin(a) * 0.45 + 0.1, vz: 0.2, dura: 1.6 + Math.random() * 1.6 }));
        }
        ascuas.avanzar(dt, t);

        const llega = frena(tramo(t, 0, 2.2));
        const tiembla = r > 0 ? vibra(r, 52, 7) * 0.06 : 0;
        camara.position.set(Math.sin(t * 0.27) * 0.22 + tiembla, -baja + Math.sin(t * 0.35) * 0.1, lejos * mezcla(1.5, 1, llega));
        camara.lookAt(0, -baja + tiembla * 0.5, 0);
        camara.rotateZ((1 - llega) * 0.5);
        return true;
      },
    };
  },
};
