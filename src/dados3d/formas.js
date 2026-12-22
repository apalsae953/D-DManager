// Geometría y numeración de los dados. Matemática pura, sin gráficos ni React,
// para poder comprobar que cada dado tiene todas sus caras y ninguna repetida.

const AUREA = (1 + Math.sqrt(5)) / 2;

const resta = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const escala = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
const suma = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const largo = (a) => Math.hypot(...a);
export const punto = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const cruz = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const unitario = (a) => escala(a, 1 / largo(a));
const media = (lista) => escala(lista.reduce(suma), 1 / lista.length);

const signos = [-1, 1];
// (x, y, z), (z, x, y) e (y, z, x): las tres rotaciones de coordenadas.
const ciclos = ([x, y, z]) => [[x, y, z], [z, x, y], [y, z, x]];

const VERTICES = {
  4: () => [[1, 1, 1], [-1, -1, 1], [-1, 1, -1], [1, -1, -1]],
  6: () => signos.flatMap((x) => signos.flatMap((y) => signos.map((z) => [x, y, z]))),
  8: () => signos.flatMap((s) => ciclos([s, 0, 0])),
  // Trapezoedro pentagonal: dos puntas y diez vértices en zigzag. Esa altura
  // del zigzag es la única que deja planas las diez cometas.
  10: () => {
    const c = Math.cos(Math.PI / 5);
    const h = (1 - c) / (1 + c);
    const cintura = Array.from({ length: 10 }, (_, i) => [Math.cos((i * Math.PI) / 5), i % 2 ? h : -h, Math.sin((i * Math.PI) / 5)]);
    return [[0, 1, 0], [0, -1, 0], ...cintura];
  },
  12: () => [
    ...VERTICES[6](),
    ...signos.flatMap((a) => signos.flatMap((b) => ciclos([0, a / AUREA, b * AUREA]))),
  ],
  20: () => signos.flatMap((a) => signos.flatMap((b) => ciclos([0, a, b * AUREA]))),
};

// Del centro a la punta más lejana. Los de pocas caras van algo mayores para
// que en la mesa todos parezcan del mismo juego.
const RADIO = { 4: 1.75, 6: 1.3, 8: 1.28, 10: 1.24, 12: 1.22, 20: 1.3 };

// Caras de un cuerpo convexo: planos que dejan todos los vértices a un lado.
function buscarCaras(vertices) {
  const vistas = new Map();
  const n = vertices.length;
  for (let i = 0; i < n; i++) {
    for (let j = i + 1; j < n; j++) {
      for (let k = j + 1; k < n; k++) {
        let normal = cruz(resta(vertices[j], vertices[i]), resta(vertices[k], vertices[i]));
        if (largo(normal) < 1e-6) continue;
        normal = unitario(normal);
        if (punto(normal, vertices[i]) < 0) normal = escala(normal, -1);
        const plano = punto(normal, vertices[i]);
        if (vertices.some((v) => punto(normal, v) > plano + 1e-6)) continue;
        const clave = normal.map((x) => Math.round(x * 1e4) + 0).join();
        if (vistas.has(clave)) continue;
        const enPlano = vertices.map((v, q) => q).filter((q) => punto(normal, vertices[q]) > plano - 1e-6);
        const centro = media(enPlano.map((q) => vertices[q]));
        const u = unitario(resta(vertices[enPlano[0]], centro));
        const w = cruz(normal, u);
        const angulo = (q) => Math.atan2(punto(resta(vertices[q], centro), w), punto(resta(vertices[q], centro), u));
        vistas.set(clave, { normal, centro, indices: enPlano.sort((a, b) => angulo(a) - angulo(b)) });
      }
    }
  }
  return [...vistas.values()];
}

// Reparte los números como en un dado de verdad: las caras opuestas suman lo
// mismo y alrededor de cada punta se compensan altos y bajos.
function numerar(caras, vertices, bajo) {
  const n = caras.length;
  const total = 2 * bajo + n - 1;
  const parejas = [];
  const usadas = new Set();
  caras.forEach((c, i) => {
    if (usadas.has(i)) return;
    const j = caras.findIndex((d) => punto(c.normal, d.normal) < -0.999);
    usadas.add(i).add(j);
    parejas.push([i, j]);
  });
  let semilla = 7;
  const azar = () => (semilla = (semilla * 16807) % 2147483647) / 2147483647;
  let mejor = null;
  for (let intento = 0; intento < 500; intento++) {
    const orden = parejas.map((_, i) => i);
    for (let i = orden.length - 1; i > 0; i--) {
      const j = Math.floor(azar() * (i + 1));
      [orden[i], orden[j]] = [orden[j], orden[i]];
    }
    const valores = [];
    parejas.forEach(([a, b], i) => {
      const v = bajo + orden[i];
      const [x, y] = azar() < 0.5 ? [a, b] : [b, a];
      valores[x] = v;
      valores[y] = total - v;
    });
    const desajuste = Math.max(
      ...vertices.map((_, v) => {
        const alrededor = caras.map((c, i) => (c.indices.includes(v) ? valores[i] : null)).filter((x) => x !== null);
        return Math.abs(alrededor.reduce((a, b) => a + b) - (alrededor.length * total) / 2) / Math.sqrt(alrededor.length);
      })
    );
    if (!mejor || desajuste < mejor.desajuste) mejor = { desajuste, valores };
  }
  return mejor.valores;
}

function crearForma(caras) {
  const crudos = VERTICES[caras]();
  const factor = RADIO[caras] / Math.max(...crudos.map(largo));
  const vertices = crudos.map((v) => escala(v, factor));
  const lados = buscarCaras(vertices);
  const interior = punto(lados[0].normal, lados[0].centro);

  lados.forEach((lado) => {
    // Hacia dónde mira la parte de arriba del número.
    const puntas = lado.indices.map((i) => vertices[i]);
    const guia = caras === 6 ? media(puntas.slice(0, 2)) : caras === 10 ? puntas.find((v) => Math.abs(v[0]) + Math.abs(v[2]) < 1e-6) : puntas[0];
    lado.arriba = unitario(resta(guia, lado.centro));
    lado.derecha = cruz(lado.arriba, lado.normal);
    lado.alcance = Math.max(...puntas.map((v) => largo(resta(v, lado.centro)))) * 1.02;
    lado.holgura = Math.min(
      ...puntas.map((v, i) => {
        const sig = puntas[(i + 1) % puntas.length];
        return largo(cruz(resta(sig, v), resta(lado.centro, v))) / largo(resta(sig, v));
      })
    );
  });

  // En el d4 cuenta la punta que queda arriba; en los demás, la cara.
  const porPunta = caras === 4;
  const valores = porPunta ? [1, 2, 3, 4] : numerar(lados, vertices, caras === 10 ? 0 : 1);
  const direcciones = porPunta ? vertices.map(unitario) : lados.map((l) => l.normal);
  const vecina = Math.max(...direcciones.slice(1).map((d) => punto(d, direcciones[0])));
  return {
    caras,
    vertices,
    lados,
    radio: RADIO[caras],
    interior,
    porPunta,
    valores,
    direcciones,
    // Coseno del ángulo hasta medio camino de la dirección vecina.
    alcanceCara: Math.cos(Math.acos(vecina) / 2),
  };
}

const hechas = new Map();
export function formaDe(caras) {
  if (!hechas.has(caras)) hechas.set(caras, crearForma(caras));
  return hechas.get(caras);
}

// Gira un vector con un cuaternión {x, y, z, w}.
export function girar(v, q) {
  const eje = [q.x, q.y, q.z];
  const t = escala(cruz(eje, v), 2);
  return suma(suma(v, escala(t, q.w)), cruz(eje, t));
}

// Qué número ha salido. `rectitud` es 1 si el dado está perfectamente apoyado.
export function leerDado(forma, giro) {
  let indice = 0;
  let rectitud = -1;
  forma.direcciones.forEach((d, i) => {
    const alto = girar(d, giro)[1];
    if (alto > rectitud) {
      rectitud = alto;
      indice = i;
    }
  });
  return { valor: forma.valores[indice], indice, rectitud };
}

// Dados físicos que hacen falta para cada tirada. El d100 son dos d10: decenas
// y unidades. El d20 lleva dos si hay ventaja o desventaja.
export function dadosPara(caras, cantidad = 1) {
  if (caras === 100) return [{ caras: 10, decenas: true }, { caras: 10 }];
  return Array.from({ length: cantidad }, () => ({ caras }));
}

// De lo que marcan los dados a los resultados de la tirada.
export function resultadosDe(caras, leidos) {
  if (caras === 100) return [leidos[0] * 10 + leidos[1] || 100];
  return caras === 10 ? leidos.map((v) => v || 10) : leidos;
}
