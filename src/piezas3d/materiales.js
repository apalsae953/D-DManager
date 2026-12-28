import { BufferAttribute, BufferGeometry, Color, DataTexture, LinearFilter, LinearMipmapLinearFilter, Mesh, MeshPhysicalMaterial, MeshStandardMaterial, RepeatWrapping, RGBAFormat, SRGBColorSpace } from 'three';
import { azarFijo } from '../jujutsu/escenas/utiles.js';

// De qué está hecho cada objeto. La veta, el grano y los golpes de martillo se calculan aquí:
// no hay imágenes que descargar.

const LADO = 256;

// Ruido suave que casa por los bordes: `cx` y `cy` son las celdas de cada lado.
function ruido(semilla, cx, cy, octavas = 4) {
  const total = new Float32Array(LADO * LADO);
  let peso = 1;
  let suma = 0;
  for (let o = 0; o < octavas; o++) {
    const [w, h] = [Math.min(LADO, cx << o), Math.min(LADO, cy << o)];
    const azar = azarFijo(semilla + o * 17);
    const rejilla = Float32Array.from({ length: w * h }, azar);
    for (let y = 0; y < LADO; y++) {
      const fy = (y / LADO) * h;
      const y0 = Math.floor(fy);
      const ty = (fy - y0) ** 2 * (3 - 2 * (fy - y0));
      const [a, b] = [(y0 % h) * w, ((y0 + 1) % h) * w];
      for (let x = 0; x < LADO; x++) {
        const fx = (x / LADO) * w;
        const x0 = Math.floor(fx);
        const tx = (fx - x0) ** 2 * (3 - 2 * (fx - x0));
        const x1 = (x0 + 1) % w;
        const arriba = rejilla[a + x0] + (rejilla[a + x1] - rejilla[a + x0]) * tx;
        const debajo = rejilla[b + x0] + (rejilla[b + x1] - rejilla[b + x0]) * tx;
        total[y * LADO + x] += (arriba + (debajo - arriba) * ty) * peso;
      }
    }
    suma += peso;
    peso *= 0.5;
  }
  return total.map((v) => v / suma);
}

const DIBUJOS = {
  // A lo largo de `u` va la fibra; a lo ancho, las vetas.
  veta() {
    const largo = ruido(3, 2, 18, 4);
    const fina = ruido(9, 4, 90, 2);
    const onda = ruido(21, 2, 3, 2);
    return largo.map((v, i) => {
      const y = Math.floor(i / LADO) / LADO;
      const anillo = 0.5 + 0.5 * Math.sin((y * 9 + onda[i] * 2.4) * Math.PI * 2);
      return 0.48 * v + 0.34 * fina[i] + 0.18 * anillo;
    });
  },
  roca() {
    const base = ruido(5, 5, 5, 5);
    const poros = ruido(31, 34, 34, 2);
    return base.map((v, i) => v * 0.86 + Math.min(1, poros[i] / 0.42) * 0.14);
  },
  // Losas a matajunta, con la junta hundida y cada una de su tono.
  losas() {
    const grano = ruido(5, 7, 7, 5);
    const canto = ruido(51, 22, 22, 3);
    return grano.map((v, i) => {
      const [x, y] = [(i % LADO) / LADO, Math.floor(i / LADO) / LADO];
      const fila = Math.floor(y * 4);
      const corre = x * 3 + (fila % 2) * 0.5 + alAzarDe(fila) * 0.2;
      const cual = Math.floor(corre) % 3;
      const borde = Math.min(Math.min(corre % 1, 1 - (corre % 1)) / 3, Math.min((y * 4) % 1, 1 - ((y * 4) % 1)) / 4) + (canto[i] - 0.5) * 0.012;
      const junta = Math.min(1, Math.max(0, (borde - 0.004) / 0.012));
      return junta * (0.3 + v * 0.42 + alAzarDe(fila * 7 + cual + 2) * 0.28);
    });
  },
  // Hierro batido: manchas anchas con el borde marcado.
  forja() {
    const golpes = ruido(13, 14, 14, 2);
    const fino = ruido(41, 40, 40, 3);
    return golpes.map((v, i) => 0.7 * (1 - Math.abs(v * 2 - 1)) + 0.3 * fino[i]);
  },
  // Paño: hilo grueso cruzado y zonas más gastadas.
  tela() {
    const gasto = ruido(61, 5, 5, 4);
    const hilo = ruido(67, 64, 64, 2);
    return gasto.map((v, i) => {
      const [x, y] = [i % LADO, Math.floor(i / LADO)];
      const cruce = 0.5 + 0.5 * Math.sin(((x + y) / 8) * Math.PI * 2) * Math.sin(((x - y) / 8) * Math.PI * 2);
      return 0.5 * v + 0.28 * hilo[i] + 0.22 * cruce;
    });
  },
  // Cota: anillas en filas que se montan.
  cota() {
    const brillo = ruido(71, 9, 9, 3);
    return brillo.map((v, i) => {
      const [x, y] = [(i % LADO) / 16, Math.floor(i / LADO) / 16];
      const anilla = (cx, cy) => Math.max(0, 1 - Math.abs(Math.hypot(((x + cx) % 1) - 0.5, ((y + cy) % 1) - 0.5) - 0.36) / 0.15);
      return Math.min(1, Math.max(anilla(0, 0), anilla(0.5, 0.5) * 0.85) * (0.65 + 0.35 * v));
    });
  },
  // Metal usado: huellas y rayas casi invisibles.
  pulido() {
    const manchas = ruido(17, 4, 4, 4);
    const rayas = ruido(23, 3, 120, 2);
    return manchas.map((v, i) => 0.65 * v + 0.35 * rayas[i]);
  },
};
const hechos = new Map();
const dibujo = (nombre) => {
  if (!hechos.has(nombre)) hechos.set(nombre, DIBUJOS[nombre]());
  return hechos.get(nombre);
};

// Prepara los dibujos de unos materiales de uno en uno, dejando respirar a la página: para las
// escenas que se montan mientras se ve otra cosa.
export async function prepararDibujos(materiales) {
  for (const nombre of new Set(materiales.map((m) => RECETAS[m].dibujo))) {
    if (hechos.has(nombre)) continue;
    dibujo(nombre);
    await new Promise((sigue) => setTimeout(sigue, 20));
  }
}

function textura(nombre, desde, hasta, { color = false } = {}) {
  const datos = new Uint8Array(LADO * LADO * 4);
  const tonos = dibujo(nombre);
  for (let i = 0, d = 0; i < tonos.length; i++, d += 4) {
    datos[d] = datos[d + 1] = datos[d + 2] = Math.max(0, Math.min(255, 255 * (desde + (hasta - desde) * tonos[i])));
    datos[d + 3] = 255;
  }
  const t = new DataTexture(datos, LADO, LADO, RGBAFormat);
  t.wrapS = t.wrapT = RepeatWrapping;
  t.magFilter = LinearFilter;
  t.minFilter = LinearMipmapLinearFilter;
  t.generateMipmaps = true;
  t.anisotropy = 8;
  if (color) t.colorSpace = SRGBColorSpace;
  t.needsUpdate = true;
  return t;
}

// dibujo, cuántas veces se repite por metro, relieve y contraste del color.
const RECETAS = {
  madera: { color: '#8a5530', metal: 0, rugoso: 0.86, dibujo: 'veta', escala: 1.25, relieve: 1.6, claro: [0.34, 1.18] },
  corteza: { color: '#4b382a', metal: 0, rugoso: 1, dibujo: 'veta', escala: 2.4, relieve: 5, claro: [0.3, 1.1] },
  hierro: { color: '#5a5c62', metal: 0.92, rugoso: 0.62, dibujo: 'forja', escala: 3.2, relieve: 1.1, claro: [0.5, 1.05] },
  laton: { color: '#d9a24a', metal: 1, rugoso: 0.42, dibujo: 'pulido', escala: 1.6, relieve: 0.25, claro: [0.7, 1.08] },
  oro: { color: '#ffae2b', metal: 1, rugoso: 0.44, dibujo: 'pulido', escala: 9, relieve: 0.2, claro: [0.8, 1.05] },
  acero: { color: '#cfd6de', metal: 1, rugoso: 0.3, dibujo: 'pulido', escala: 2.2, relieve: 0.18, claro: [0.75, 1.05] },
  bronce: { color: '#76805a', metal: 0.86, rugoso: 0.56, dibujo: 'forja', escala: 1.5, relieve: 0.6, claro: [0.5, 1.1] },
  losas: { color: '#9a9184', metal: 0, rugoso: 0.92, dibujo: 'losas', escala: 0.42, relieve: 7, claro: [0.16, 1.1] },
  piedra: { color: '#8d8579', metal: 0, rugoso: 0.95, dibujo: 'roca', escala: 1.1, relieve: 5, claro: [0.32, 1.12] },
  cuero: { color: '#4a2a1c', metal: 0, rugoso: 0.68, dibujo: 'roca', escala: 9, relieve: 1.2, claro: [0.6, 1.1] },
  cuerda: { color: '#a98c5b', metal: 0, rugoso: 0.95, dibujo: 'veta', escala: 9, relieve: 2, claro: [0.5, 1.1] },
  cordon: { color: '#9c1626', metal: 0, rugoso: 0.7, dibujo: 'veta', escala: 14, relieve: 1.6, claro: [0.55, 1.1] },
  laca: { color: '#120a10', metal: 0, rugoso: 0.34, dibujo: 'pulido', escala: 1.4, relieve: 0.1, claro: [0.8, 1.1], barniz: 1 },
  papel: { color: '#e9dcb8', metal: 0, rugoso: 0.9, dibujo: 'roca', escala: 4, relieve: 0.5, claro: [0.78, 1.04], doble: true },
  tinta: { color: '#4a0a12', metal: 0, rugoso: 0.7, dibujo: 'roca', escala: 6, relieve: 0, claro: [0.7, 1] },
  hueso: { color: '#e2d2a6', metal: 0, rugoso: 0.8, dibujo: 'roca', escala: 1.8, relieve: 0.4, claro: [0.72, 1.05] },
  esmalte: { color: '#a3161a', metal: 0.2, rugoso: 0.3, dibujo: 'pulido', escala: 2, relieve: 0.1, claro: [0.8, 1.05] },
  ascua: { color: '#1a0805', metal: 0, rugoso: 1, dibujo: 'roca', escala: 6, relieve: 3, claro: [0.3, 1], brilla: '#ff4a12' },
};

// Los materiales de una escena. Se piden por nombre y se comparten entre sus piezas.
export function crearMateriales(ajustes = {}) {
  const listos = new Map();
  // El relieve y el brillo de un dibujo son iguales en todos los materiales que lo usan.
  const texturas = new Map();
  const comun = (dibujado, desde, hasta) => {
    const clave = `${dibujado} ${desde} ${hasta}`;
    if (!texturas.has(clave)) texturas.set(clave, textura(dibujado, desde, hasta));
    return texturas.get(clave);
  };
  return (nombre) => {
    if (listos.has(nombre)) return listos.get(nombre);
    const r = { ...(RECETAS[nombre] || RECETAS.piedra), ...ajustes[nombre] };
    const Clase = r.barniz ? MeshPhysicalMaterial : MeshStandardMaterial;
    const m = new Clase({
      color: new Color(r.color), metalness: r.metal, roughness: r.rugoso, vertexColors: true,
      map: textura(r.dibujo, ...r.claro, { color: true }),
      roughnessMap: comun(r.dibujo, 1.05, 0.72),
      ...(r.relieve ? { bumpMap: comun(r.dibujo, 0, 1), bumpScale: r.relieve } : {}),
      ...(r.barniz ? { clearcoat: r.barniz, clearcoatRoughness: 0.08 } : {}),
      ...(r.doble ? { side: 2 } : {}),
      ...(r.brilla ? { emissive: new Color(r.brilla), emissiveIntensity: 2.4, emissiveMap: textura(r.dibujo, -0.6, 1.5, { color: true }) } : {}),
    });
    m.userData.escala = r.escala;
    listos.set(nombre, m);
    return m;
  };
}

const alAzarDe = (n) => {
  const x = Math.sin(n * 127.1 + 11.7) * 43758.5453;
  return x - Math.floor(x);
};

// Suelta los triángulos y calcula sus normales: suaves entre caras casi seguidas y vivas donde
// hay arista. Cada cara pesa según su tamaño, así un bisel no tuerce la cara grande de al lado.
function conAristas(geometria, arista) {
  const p = geometria.attributes.position.array;
  const vertices = p.length / 3;
  const indice = geometria.index?.array || Uint32Array.from({ length: vertices }, (_, i) => i);
  const esquinas = indice.length;
  // La normal de cada cara, sin normalizar, y su largo.
  const cruces = new Float32Array(esquinas);
  const largos = new Float32Array(esquinas / 3);
  // Las caras de cada vértice, seguidas: las de `v` van de `desde[v]` a `desde[v + 1]`.
  const desde = new Uint32Array(vertices + 1);
  for (let i = 0; i < esquinas; i++) desde[indice[i] + 1]++;
  for (let v = 0; v < vertices; v++) desde[v + 1] += desde[v];
  const hueco = desde.slice(0, vertices);
  const caras = new Uint32Array(esquinas);
  for (let i = 0; i < esquinas; i += 3) {
    const a = indice[i] * 3;
    const b = indice[i + 1] * 3;
    const d = indice[i + 2] * 3;
    const ux = p[b] - p[a];
    const uy = p[b + 1] - p[a + 1];
    const uz = p[b + 2] - p[a + 2];
    const vx = p[d] - p[a];
    const vy = p[d + 1] - p[a + 1];
    const vz = p[d + 2] - p[a + 2];
    cruces[i] = uy * vz - uz * vy;
    cruces[i + 1] = uz * vx - ux * vz;
    cruces[i + 2] = ux * vy - uy * vx;
    largos[i / 3] = Math.hypot(cruces[i], cruces[i + 1], cruces[i + 2]) || 1e-12;
    for (let k = 0; k < 3; k++) caras[hueco[indice[i + k]]++] = i;
  }
  const tope = Math.cos(arista);
  const posicion = new Float32Array(esquinas * 3);
  const normal = new Float32Array(esquinas * 3);
  for (let i = 0; i < esquinas; i++) {
    const v = indice[i];
    const c = i - (i % 3);
    let x = 0;
    let y = 0;
    let z = 0;
    for (let n = desde[v]; n < desde[v + 1]; n++) {
      const o = caras[n];
      const punto = (cruces[c] * cruces[o] + cruces[c + 1] * cruces[o + 1] + cruces[c + 2] * cruces[o + 2]) / (largos[c / 3] * largos[o / 3]);
      if (punto < tope) continue;
      x += cruces[o];
      y += cruces[o + 1];
      z += cruces[o + 2];
    }
    const l = Math.sqrt(x * x + y * y + z * z) || 1;
    normal[i * 3] = x / l;
    normal[i * 3 + 1] = y / l;
    normal[i * 3 + 2] = z / l;
    posicion[i * 3] = p[v * 3];
    posicion[i * 3 + 1] = p[v * 3 + 1];
    posicion[i * 3 + 2] = p[v * 3 + 2];
  }
  const g = new BufferGeometry();
  g.setAttribute('position', new BufferAttribute(posicion, 3));
  g.setAttribute('normal', new BufferAttribute(normal, 3));
  const { sombra } = geometria.attributes;
  if (sombra) g.setAttribute('sombra', new BufferAttribute(Float32Array.from(indice, (v) => sombra.array[v]), 1));
  return g;
}

// Remata una pieza recién leída: aristas vivas donde las hay, la textura proyectada por la
// cara que mira y cada tabla de su tono.
//  - `fibra`: 'x' si las tablas van tumbadas, 'y' si van de pie.
//  - `tabla(x, y, z)`: número de la tabla a la que pertenece un punto.
export function rematar(geometria, { escala = 1, fibra = 'x', tabla, tono = 0.34, arista = 0.6 } = {}) {
  const g = conAristas(geometria, arista);
  const { position, normal, sombra } = g.attributes;
  const uv = new Float32Array(position.count * 2);
  const color = new Float32Array(position.count * 3).fill(1);
  const p = position.array;
  const n = normal.array;
  const deCara = (a, i, k) => a[i * 3 + k] + a[i * 3 + 3 + k] + a[i * 3 + 6 + k];
  // Los dos ejes que se ven en cada cara: primero el de la fibra.
  const EJES = fibra === 'y' ? [[1, 2], [0, 2], [1, 0]] : [[2, 1], [0, 2], [0, 1]];
  for (let i = 0; i < position.count; i += 3) {
    const nx = Math.abs(deCara(n, i, 0));
    const ny = Math.abs(deCara(n, i, 1));
    const nz = Math.abs(deCara(n, i, 2));
    const cara = nx >= ny && nx >= nz ? 0 : ny >= nz ? 1 : 2;
    const ejes = EJES[cara];
    const cual = tabla ? tabla(deCara(p, i, 0) / 3, deCara(p, i, 1) / 3, deCara(p, i, 2) / 3) + cara * 0.01 * (tabla.caras ? 100 : 0) : 0;
    const salto = tabla ? alAzarDe(cual) : 0;
    const luz = tabla ? 1 - tono + tono * 1.6 * alAzarDe(cual + 5.3) : 1;
    for (let v = i; v < i + 3; v++) {
      uv[v * 2] = p[v * 3 + ejes[0]] * escala + salto * 7;
      uv[v * 2 + 1] = p[v * 3 + ejes[1]] * escala + salto * 3;
      color[v * 3] = color[v * 3 + 1] = color[v * 3 + 2] = sombra ? luz * sombra.array[v] : luz;
    }
  }
  g.deleteAttribute('sombra');
  g.setAttribute('uv', new BufferAttribute(uv, 2));
  g.setAttribute('color', new BufferAttribute(color, 3));
  return g;
}

// Una pieza del modelo convertida en malla, con sus sombras.
export function malla(pieza, material, opciones = {}) {
  const m = typeof material === 'function' ? material(opciones.material || pieza.material) : material;
  const hecha = new Mesh(rematar(pieza.geometria, { escala: m.userData.escala || 1, ...opciones }), m);
  hecha.castShadow = hecha.receiveShadow = true;
  return hecha;
}
