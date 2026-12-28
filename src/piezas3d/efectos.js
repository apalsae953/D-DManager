import { AdditiveBlending, BufferAttribute, BufferGeometry, CanvasTexture, Color, DoubleSide, Group, Mesh, MeshBasicMaterial, PlaneGeometry, Points, PointsMaterial, ShaderMaterial, Sprite, SpriteMaterial, SRGBColorSpace } from 'three';

// Luz, polvo, chispas y fuego que comparten las escenas.

export const lienzoDe = (ancho, alto, pintar) => {
  const c = document.createElement('canvas');
  c.width = ancho;
  c.height = alto;
  pintar(c.getContext('2d'), ancho, alto);
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace;
  t.anisotropy = 8;
  return t;
};

const mancha = () =>
  lienzoDe(64, 64, (ctx) => {
    const g = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, '#fff');
    g.addColorStop(0.25, 'rgba(255,255,255,.6)');
    g.addColorStop(0.6, 'rgba(255,255,255,.13)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 64, 64);
  });

// Resplandor redondo que siempre mira a la cámara. Va por encima de todo, como el brillo que
// deja una luz fuerte en la lente: si no, cortaría las caras que atraviesa.
export function resplandor(color, tamano, opacidad = 1) {
  const s = new Sprite(new SpriteMaterial({ map: mancha(), color: new Color(color), blending: AdditiveBlending, depthWrite: false, depthTest: false, transparent: true, opacity: opacidad }));
  s.scale.setScalar(tamano);
  return s;
}

// Haces de luz que salen de un punto hacia arriba y se abren.
export function haces(color, cuantos, alto, ancho) {
  const grupo = new Group();
  const mapa = lienzoDe(64, 256, (ctx, w, h) => {
    const imagen = ctx.createImageData(w, h);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const v = 1 - y / h; // 0 abajo, 1 arriba
      const u = Math.abs((x + 0.5) / w - 0.5) * 2;
      const abre = 0.18 + 0.8 * v;
      const a = Math.max(0, 1 - u / abre) ** 1.6 * (1 - v) ** 1.5 * Math.min(1, v * 5);
      imagen.data.set([255, 255, 255, a * 255], (y * w + x) * 4);
    }
    ctx.putImageData(imagen, 0, 0);
  });
  for (let i = 0; i < cuantos; i++) {
    const g = new PlaneGeometry(ancho * (0.6 + ((i * 37) % 10) / 12), alto);
    g.translate(0, alto / 2, 0);
    const m = new Mesh(g, new MeshBasicMaterial({ map: mapa, color: new Color(color), blending: AdditiveBlending, transparent: true, depthWrite: false, side: DoubleSide, opacity: 0, fog: false }));
    m.rotation.set(0, (i / cuantos) * Math.PI, ((i % 3) - 1) * 0.22);
    m.userData.fase = i * 1.7;
    grupo.add(m);
  }
  grupo.userData.poner = (fuerza, t) => grupo.children.forEach((m) => {
    m.material.opacity = fuerza * (0.55 + 0.45 * Math.sin(t * 0.9 + m.userData.fase));
    m.rotation.z = Math.sin(t * 0.35 + m.userData.fase) * 0.24;
  });
  return grupo;
}

// Partículas con luz. `nacer(i)` da { x, y, z, vx, vy, vz, dura, tam? } o null.
export class Particulas {
  constructor({ cuantas, color, tamano, peso = 0, freno = 0, suelo = null, turbulencia = 0, cola = 1 }) {
    // `cola`: puntos que arrastra cada una; con unos cuantos parece una chispa de forja.
    Object.assign(this, { cuantas, peso, freno, suelo, turbulencia, cola });
    this.color = new Color(color);
    this.lista = Array.from({ length: cuantas }, () => ({ vida: 0 }));
    this.siguiente = 0;
    const g = new BufferGeometry();
    g.setAttribute('position', new BufferAttribute(new Float32Array(cuantas * cola * 3).fill(-99), 3));
    g.setAttribute('color', new BufferAttribute(new Float32Array(cuantas * cola * 3), 3));
    this.objeto = new Points(g, new PointsMaterial({ size: tamano, map: mancha(), vertexColors: true, transparent: true, depthWrite: false, blending: AdditiveBlending, fog: false }));
    this.objeto.frustumCulled = false;
  }

  soltar(cuantas, nacer, color) {
    for (let i = 0; i < cuantas; i++) {
      this.lista[this.siguiente] = { vida: 1, color: color || this.color, fase: Math.random() * 9, ...nacer(i) };
      this.siguiente = (this.siguiente + 1) % this.cuantas;
    }
  }

  avanzar(dt, t = 0) {
    const { position, color } = this.objeto.geometry.attributes;
    let vivas = 0;
    this.lista.forEach((c, i) => {
      if (c.vida <= 0) {
        if (position.array[i * this.cola * 3 + 1] !== -99) for (let j = 0; j < this.cola; j++) position.setXYZ(i * this.cola + j, 0, -99, 0);
        return;
      }
      vivas++;
      c.vida -= dt / c.dura;
      c.vy -= this.peso * dt;
      const f = Math.exp(-this.freno * dt);
      c.vx *= f; c.vy *= f; c.vz *= f;
      const soplo = this.turbulencia * dt;
      c.x += c.vx * dt + Math.sin(t * 2.1 + c.fase + c.y * 3) * soplo;
      c.y += c.vy * dt;
      c.z += c.vz * dt + Math.cos(t * 1.7 + c.fase * 2 + c.y * 2) * soplo;
      if (this.suelo !== null && c.y < this.suelo) {
        c.y = this.suelo;
        c.vy *= -0.35; c.vx *= 0.6; c.vz *= 0.6;
      }
      const v = Math.max(0, c.vida);
      const luz = Math.min(1, v * 1.6) * Math.min(1, (1 - v) * 8 + (c.yaEsta ? 1 : 0.15));
      for (let j = 0; j < this.cola; j++) {
        const k = i * this.cola + j;
        const l = luz * (1 - j / this.cola);
        const atras = j * 0.0036;
        position.setXYZ(k, c.x - c.vx * atras, c.y - c.vy * atras, c.z - c.vz * atras);
        color.setXYZ(k, l * c.color.r, l * c.color.g, l * c.color.b);
      }
    });
    position.needsUpdate = color.needsUpdate = true;
    return vivas > 0;
  }
}

// Fuego: varias láminas que miran a la cámara, cada una con su propio movimiento.
const VERTICE = 'varying vec2 v; void main(){ v = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }';
const FRAGMENTO = `
uniform float t; uniform float semilla; uniform float fuerza; uniform vec3 dentro; uniform vec3 medio; uniform vec3 fuera; varying vec2 v;
float azar(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float ruido(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f);
  return mix(mix(azar(i), azar(i+vec2(1,0)), f.x), mix(azar(i+vec2(0,1)), azar(i+vec2(1,1)), f.x), f.y); }
float nube(vec2 p){ return 0.55*ruido(p) + 0.28*ruido(p*2.1+7.0) + 0.17*ruido(p*4.3+3.0); }
void main(){
  float y = v.y; float x = (v.x - 0.5) * 2.0;
  float sube = t * 1.55;
  float n = nube(vec2(x*1.5 + semilla, y*2.0 - sube));
  float d = nube(vec2(x*3.2 + semilla*2.0 + n*1.3, y*3.4 - sube*1.7));
  x += (n - 0.5) * 1.15 * y + sin(t*2.3 + semilla + y*4.0) * 0.09 * y;
  float alto = 0.30 + 0.48 * fuerza;
  float a = y / alto;
  float ancho = 0.60 * pow(max(0.0, 1.0 - a), 0.72) * smoothstep(-0.12, 0.20, a) + 0.02;
  float f = 1.0 - smoothstep(ancho*0.05, ancho, abs(x) + (d - 0.45) * 0.42 * (0.35 + a));
  f *= 1.0 - smoothstep(0.45, 1.05, a + (d - 0.5) * 0.9);
  f *= smoothstep(0.0, 0.07, y);
  f = clamp(f, 0.0, 1.0);
  vec3 c = mix(fuera, medio, smoothstep(0.12, 0.55, f));
  c = mix(c, dentro, smoothstep(0.55, 0.98, f) * (1.0 - a*0.55));
  gl_FragColor = vec4(c * f * 1.25, f * 0.9);
}`;
export const CALIDO = { dentro: '#ffe9a0', medio: '#ff8a1e', fuera: '#c21c05' };

export function fuego(ancho, alto, laminas = 3, tonos = CALIDO) {
  const grupo = new Group();
  for (let i = 0; i < laminas; i++) {
    const g = new PlaneGeometry(ancho, alto);
    g.translate(0, alto / 2, 0);
    const m = new Mesh(g, new ShaderMaterial({
      vertexShader: VERTICE, fragmentShader: FRAGMENTO, transparent: true, depthWrite: false, blending: AdditiveBlending, side: DoubleSide,
      uniforms: { t: { value: 0 }, semilla: { value: i * 3.7 + 1 }, fuerza: { value: 1 }, dentro: { value: new Color(tonos.dentro) }, medio: { value: new Color(tonos.medio) }, fuera: { value: new Color(tonos.fuera) } },
    }));
    m.position.set((i - (laminas - 1) / 2) * ancho * 0.13, 0, (i % 2 ? 1 : -1) * ancho * 0.07 * i);
    m.scale.setScalar(1 - i * 0.13);
    grupo.add(m);
  }
  grupo.userData.poner = (t, fuerza, camara) => {
    if (camara) grupo.rotation.y = Math.atan2(camara.position.x - grupo.position.x, camara.position.z - grupo.position.z);
    grupo.children.forEach((m, i) => {
      m.material.uniforms.t.value = t * (1 + i * 0.11);
      m.material.uniforms.fuerza.value = fuerza;
    });
  };
  return grupo;
}

// Temblor de una llama, para la luz que da: entre 0,8 y 1,2 más o menos.
export const titilar = (t, semilla = 0) => 1 + 0.11 * Math.sin(t * 11 + semilla) + 0.07 * Math.sin(t * 23.7 + semilla * 3) + 0.05 * Math.sin(t * 5.1 + semilla * 7);
