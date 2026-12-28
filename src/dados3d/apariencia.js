import { BufferGeometry, CanvasTexture, Color, Data3DTexture, DataUtils, Float32BufferAttribute, HalfFloatType, LinearFilter, MeshPhysicalMaterial, RedFormat, RepeatWrapping, Vector3 } from 'three';
import { formaDe, punto, unitario } from './formas.js';

// Cómo se ven los dados: canto redondeado, números grabados y una resina con
// profundidad. Un juego de colores por modo.

export const ESTILOS = {
  dnd: {
    letra: '700 100px Cinzel, serif',
    oscuro: '#1d0104', claro: '#8c0a16', veta: '#d9572f', numero: '#ffdf9a', energia: 0.12,
    decenas: { oscuro: '#0b0a0a', claro: '#3a3230', veta: '#d9a441' },
    brillo: '#ffcf6b', suelo: '#1a1b1f', sello: '#caa45c', borde: '#2b1710', filo: '#c8963e',
    luz: '#fff0dc', contraluz: '#ff7a55', chispa: '#ffc163',
  },
  jujutsu: {
    letra: '800 100px "Shippori Mincho B1", serif',
    oscuro: '#07040f', claro: '#3b1487', veta: '#a855ff', numero: '#efe4ff', energia: 0.9,
    decenas: { oscuro: '#080204', claro: '#5a0a18', veta: '#ff3b52' },
    brillo: '#c79bff', suelo: '#17141f', sello: '#8b5cf6', borde: '#0b0a11', filo: '#8b5cf6',
    luz: '#e9e0ff', contraluz: '#7c3aed', chispa: '#b98cff',
  },
  // Verde de capa élfica con el número en oro; las decenas, de hierro al rojo.
  tierramedia: {
    letra: '700 100px "Alegreya", serif',
    oscuro: '#0a1a12', claro: '#24573b', veta: '#c9a24b', numero: '#ffe7a8', energia: 0.14,
    decenas: { oscuro: '#120806', claro: '#4a1c0c', veta: '#ff7a2a' },
    brillo: '#ffd98a', suelo: '#1c2019', sello: '#d2aa55', borde: '#2c1c10', filo: '#cda04a',
    luz: '#fff1d6', contraluz: '#ff9348', chispa: '#ffd27a',
  },
};

// Los números se graban con la letra del modo: hay que tenerla antes de dibujarlos.
export const cargarLetra = (sistema) => Promise.race([document.fonts?.load(ESTILOS[sistema].letra, '0123456789'), new Promise((r) => setTimeout(r, 1500))]).catch(() => {});

const CANTO = 0.19; // radio del canto, en fracción de la distancia a las caras
const PASOS = 5;

// Tamaño del número respecto al hueco de la cara.
const LETRA = { 4: 0.98, 6: 1.4, 8: 1.3, 10: 1.25, 12: 1.3, 20: 1.2 };

const mezcla = (a, b, t) => a.map((x, i) => x + (b[i] - x) * t);
const rejilla = (forma) => Math.ceil(Math.sqrt(forma.lados.length + 1));

// Poliedro con los cantos redondeados de verdad: caras planas, un cuarto de
// caña en cada arista y un casquete en cada punta.
export function crearGeometria(caras) {
  const forma = formaDe(caras);
  const { vertices, lados, interior } = forma;
  const radio = interior * CANTO;
  const encogidos = vertices.map((v) => v.map((x) => (x * (interior - radio)) / interior));
  const lado = rejilla(forma);
  const posicion = [];
  const normal = [];
  const uv = [];
  // La última celda de la textura está vacía: la usan cantos y puntas.
  const vacio = [(lado - 0.5) / lado, 0.5 / lado];

  const vertice = (centro, n, coordenada = vacio) => {
    posicion.push(...centro.map((x, i) => x + n[i] * radio));
    normal.push(...n);
    uv.push(...coordenada);
  };

  lados.forEach((cara, c) => {
    const enTextura = (p) => {
      const d = p.map((x, i) => x - cara.centro[i]);
      const x = (c % lado) + 0.5 + punto(d, cara.derecha) / (2 * cara.alcance);
      const y = Math.floor(c / lado) + 0.5 - punto(d, cara.arriba) / (2 * cara.alcance);
      return [x / lado, 1 - y / lado];
    };
    const puntas = cara.indices.map((i) => encogidos[i]);
    const poner = (p) => vertice(p, cara.normal, enTextura(p.map((x, i) => x + cara.normal[i] * radio)));
    for (let i = 1; i < puntas.length - 1; i++) [puntas[0], puntas[i], puntas[i + 1]].forEach(poner);
  });

  // Aristas: cada una se recorre una vez, desde la cara que la ve en su orden.
  lados.forEach((cara, c) => {
    cara.indices.forEach((a, i) => {
      const b = cara.indices[(i + 1) % cara.indices.length];
      const otra = lados.findIndex((l, j) => j !== c && l.indices.includes(a) && l.indices.includes(b));
      if (otra < c) return;
      for (let t = 0; t < PASOS; t++) {
        const n1 = unitario(mezcla(cara.normal, lados[otra].normal, t / PASOS));
        const n2 = unitario(mezcla(cara.normal, lados[otra].normal, (t + 1) / PASOS));
        const [p, q] = [encogidos[a], encogidos[b]];
        [[p, n1], [q, n2], [q, n1], [p, n1], [p, n2], [q, n2]].forEach(([v, n]) => vertice(v, n));
      }
    });
  });

  // Puntas: las normales de sus caras, en orden, cierran un trozo de esfera.
  vertices.forEach((v, i) => {
    const eje = unitario(v);
    const base = unitario([eje[1] - eje[2], eje[2] - eje[0], eje[0] - eje[1] + 1e-4]);
    const x = unitario(base.map((b, k) => b - eje[k] * punto(base, eje)));
    const y = [eje[1] * x[2] - eje[2] * x[1], eje[2] * x[0] - eje[0] * x[2], eje[0] * x[1] - eje[1] * x[0]];
    const giro = (n) => Math.atan2(punto(n, y), punto(n, x));
    const normales = lados.filter((l) => l.indices.includes(i)).map((l) => l.normal).sort((a, b) => giro(a) - giro(b));
    const polo = unitario(normales.reduce((a, b) => a.map((q, k) => q + b[k])));
    const enCasquete = (borde, t) => unitario(mezcla(polo, borde, t));
    normales.forEach((n, k) => {
      const siguiente = normales[(k + 1) % normales.length];
      for (let s = 0; s < PASOS; s++) {
        const b1 = unitario(mezcla(n, siguiente, s / PASOS));
        const b2 = unitario(mezcla(n, siguiente, (s + 1) / PASOS));
        for (let t = 0; t < PASOS; t++) {
          const [t1, t2] = [t / PASOS, (t + 1) / PASOS];
          const [a, b, c, d] = [enCasquete(b1, t1), enCasquete(b1, t2), enCasquete(b2, t2), enCasquete(b2, t1)];
          [a, b, c, a, c, d].forEach((q) => vertice(encogidos[i], q));
        }
      }
    });
  });

  const geometria = new BufferGeometry();
  geometria.setAttribute('position', new Float32BufferAttribute(posicion, 3));
  geometria.setAttribute('normal', new Float32BufferAttribute(normal, 3));
  geometria.setAttribute('uv', new Float32BufferAttribute(uv, 2));
  return geometria;
}

// Textura de los números. Rojo: relieve suavizado para que el grabado tenga
// pared. Verde: la forma nítida, que decide dónde va el metal.
export function crearNumeros(caras, { decenas = false, sistema }) {
  const forma = formaDe(caras);
  const lado = rejilla(forma);
  const celda = lado > 3 ? 256 : 384;
  const lienzo = document.createElement('canvas');
  lienzo.width = lienzo.height = lado * celda;

  const escribir = (ctx, color) => {
    ctx.fillStyle = color;
    ctx.strokeStyle = color;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'alphabetic';
    const texto = (cadena, tamano) => {
      ctx.font = ESTILOS[sistema].letra.replace('100px', `${tamano}px`);
      const m = ctx.measureText(cadena);
      const ancho = m.width;
      const alto = m.actualBoundingBoxAscent;
      ctx.fillText(cadena, 0, alto / 2);
      // Sin la raya, un 6 y un 9 son el mismo número.
      if (/^(6|9)$/.test(cadena) || /^(60|90)$/.test(cadena)) ctx.fillRect(-ancho * 0.4, alto / 2 + tamano * 0.1, ancho * 0.8, tamano * 0.07);
    };
    forma.lados.forEach((cara, c) => {
      const escala = celda / (2 * cara.alcance);
      ctx.save();
      ctx.translate(((c % lado) + 0.5) * celda, (Math.floor(c / lado) + 0.5) * celda);
      if (forma.porPunta) {
        cara.indices.forEach((i) => {
          const d = forma.vertices[i].map((x, k) => x - cara.centro[k]);
          const [x, y] = [punto(d, cara.derecha) * escala, -punto(d, cara.arriba) * escala];
          ctx.save();
          ctx.translate(x * 0.46, y * 0.46);
          ctx.rotate(Math.atan2(y, x) + Math.PI / 2);
          texto(String(forma.valores[i]), cara.holgura * escala * LETRA[4]);
          ctx.restore();
        });
      } else {
        const valor = forma.valores[c];
        const cadena = decenas ? `${valor}0` : String(valor);
        texto(cadena, cara.holgura * escala * LETRA[caras] * (decenas ? 0.82 : 1));
      }
      ctx.restore();
    });
  };

  const pequeno = document.createElement('canvas');
  pequeno.width = pequeno.height = (lado * celda) / 4;
  const reducido = pequeno.getContext('2d');
  reducido.scale(0.25, 0.25);
  escribir(reducido, '#f00');
  const ctx = lienzo.getContext('2d');
  ctx.fillStyle = '#000';
  ctx.fillRect(0, 0, lienzo.width, lienzo.height);
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(pequeno, 0, 0, lienzo.width, lienzo.height);
  ctx.globalCompositeOperation = 'lighter';
  escribir(ctx, '#0f0');

  const textura = new CanvasTexture(lienzo);
  textura.anisotropy = 8;
  return textura;
}

// Ruido suave a partir de una rejilla ya calculada: si se calcula en la tarjeta gráfica, la
// primera vez tarda segundos en estar lista.
const CELDAS = 32;
let valores = null;
function crearRejilla() {
  if (!valores) {
    const resto = (v) => v - Math.floor(v);
    const azar = (...p) => {
      const [x, y, z] = p.map((v) => resto(v * 0.3183099 + 0.1) * 17);
      return resto(x * y * z * (x + y + z));
    };
    valores = Uint16Array.from({ length: CELDAS ** 3 }, (_, i) => DataUtils.toHalfFloat(azar(i % CELDAS, Math.floor(i / CELDAS) % CELDAS, Math.floor(i / CELDAS ** 2))));
  }
  const t = new Data3DTexture(valores, CELDAS, CELDAS, CELDAS);
  Object.assign(t, { format: RedFormat, type: HalfFloatType, minFilter: LinearFilter, magFilter: LinearFilter, wrapS: RepeatWrapping, wrapT: RepeatWrapping, wrapR: RepeatWrapping, unpackAlignment: 2, needsUpdate: true });
  return t;
}

const RUIDO = /* glsl */ `
  uniform highp sampler3D uRejilla;
  float ruido(vec3 x) {
    vec3 i = floor(x), f = fract(x);
    return textureLod(uRejilla, (i + f * f * (3.0 - 2.0 * f) + 0.5) / ${CELDAS}.0, 0.0).r;
  }
  float nube(vec3 p) { return ruido(p) * 0.55 + ruido(p * 2.03 + 7.0) * 0.3 + ruido(p * 4.1 + 3.0) * 0.15; }
`;

// Resina: el dibujo se calcula dentro del dado, en tres capas que se desplazan
// con la mirada, y por eso parece tener fondo. El metal solo va en los números.
export function crearMaterial(caras, { decenas = false, sistema, numeros }) {
  const estilo = ESTILOS[sistema];
  const tono = decenas ? estilo.decenas : estilo;
  const propios = {
    uOscuro: { value: new Color(tono.oscuro) },
    uClaro: { value: new Color(tono.claro) },
    uVeta: { value: new Color(tono.veta) },
    uNumero: { value: new Color(estilo.numero) },
    uBrillo: { value: new Color(estilo.brillo) },
    uEnergia: { value: estilo.energia },
    uSemilla: { value: Math.random() * 40 },
    uRejilla: { value: crearRejilla() },
    uTiempo: { value: 0 },
    uGana: { value: new Vector3(0, 1, 0) },
    uAlcance: { value: formaDe(caras).alcanceCara },
    uLuz: { value: 0 },
    uMarca: { value: 0 },
  };
  const material = new MeshPhysicalMaterial({ roughness: 0.24, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.2, bumpMap: numeros, bumpScale: -3.2 });
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, propios);
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vDentro;\nvarying vec3 vMirada;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvDentro = position;\nvMirada = position - (inverse(modelMatrix) * vec4(cameraPosition, 1.0)).xyz;');
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>
        varying vec3 vDentro; varying vec3 vMirada;
        uniform vec3 uOscuro, uClaro, uVeta, uNumero, uBrillo, uGana;
        uniform float uEnergia, uSemilla, uTiempo, uAlcance, uLuz, uMarca;
        ${RUIDO}`)
      .replace('#include <color_fragment>', `#include <color_fragment>
        float metal = smoothstep(0.35, 0.65, texture2D(bumpMap, vBumpMapUv).g);
        vec3 haciaDentro = normalize(vMirada);
        vec3 resina = vec3(0.0);
        float vetas = 0.0;
        for (int i = 0; i < 3; i++) {
          float hondo = float(i);
          vec3 p = (vDentro + haciaDentro * hondo * 0.2) * 1.15 + uSemilla;
          p.y += uTiempo * 0.12 * uEnergia;
          float n = nube(p + nube(p * 1.7) * 0.9);
          float vena = smoothstep(0.05, 0.0, abs(n - 0.5)) * (1.0 - hondo * 0.28);
          resina += mix(uOscuro, uClaro, smoothstep(0.32, 0.72, n)) * (0.5 - hondo * 0.12);
          vetas += vena * 0.5;
        }
        resina += uVeta * vetas * 0.22;
        diffuseColor.rgb = mix(resina, uNumero, metal);`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = mix(roughnessFactor, 0.3, metal);')
      .replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\nmetalnessFactor = metal * (0.75 - uEnergia * 0.4);')
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        float cerca = dot(normalize(vDentro), uGana);
        float gana = smoothstep(uAlcance - 0.02, uAlcance + 0.02, cerca) * uLuz;
        float halo = smoothstep(uAlcance, 1.0, cerca) * uLuz;
        totalEmissiveRadiance += uVeta * vetas * uEnergia * 0.55 + uNumero * metal * (0.16 + uEnergia * 0.36);
        totalEmissiveRadiance += uBrillo * (gana * metal * 1.6 + halo * 0.16);
        float contorno = 1.0 - abs(dot(normal, normalize(vViewPosition)));
        totalEmissiveRadiance += uBrillo * uMarca * (0.1 + smoothstep(0.25, 0.85, contorno) * 0.75);`);
  };
  material.userData.propios = propios;
  material.addEventListener('dispose', () => propios.uRejilla.value.dispose());
  return material;
}
