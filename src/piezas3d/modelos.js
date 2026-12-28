import { BufferAttribute, BufferGeometry } from 'three';

// Lee los GLB que hacen `scripts/modelos.mjs` y `scripts/heroes.py`: solo traen posiciones y el
// nombre de cada pieza y de su material, así que no hace falta el cargador completo de three.
// Los héroes traen además, en el hueco que sobra tras cada posición, cuánta luz llega a ese punto.
const RUTAS = import.meta.glob('./modelos/*.glb', { query: '?url&no-inline', import: 'default', eager: true });
const descargas = new Map();

function descargar(nombre) {
  if (!descargas.has(nombre)) {
    const pedido = fetch(RUTAS[`./modelos/${nombre}.glb`]).then((r) => {
      if (!r.ok) throw new Error(`No se ha podido bajar el modelo ${nombre}`);
      return r.arrayBuffer();
    });
    pedido.catch(() => descargas.delete(nombre)); // si falla, la próxima vez se vuelve a pedir
    descargas.set(nombre, pedido);
  }
  return descargas.get(nombre);
}

// { caja_madera: { material: 'madera', geometria }, … }
export function abrirModelo(bufer) {
  const largo = new DataView(bufer).getUint32(12, true);
  const json = JSON.parse(new TextDecoder().decode(new Uint8Array(bufer, 20, largo)));
  const inicio = 20 + largo + 8;
  const piezas = {};
  json.nodes.forEach((nodo) => {
    const { attributes, indices, material } = json.meshes[nodo.mesh].primitives[0];
    const donde = json.accessors[attributes.POSITION];
    const enteros = new Int16Array(bufer, inicio + json.bufferViews[donde.bufferView].byteOffset, donde.count * 4);
    const posicion = new Float32Array(donde.count * 3);
    const escala = nodo.scale[0] / 32767;
    for (let i = 0; i < donde.count; i++) for (let k = 0; k < 3; k++) posicion[i * 3 + k] = enteros[i * 4 + k] * escala;
    const caras = json.accessors[indices];
    const Tipo = caras.componentType === 5125 ? Uint32Array : Uint16Array;
    const geometria = new BufferGeometry();
    geometria.setAttribute('position', new BufferAttribute(posicion, 3));
    if (nodo.extras?.sombra) geometria.setAttribute('sombra', new BufferAttribute(Float32Array.from({ length: donde.count }, (_, i) => enteros[i * 4 + 3] / 32767), 1));
    geometria.setIndex(new BufferAttribute(new Tipo(bufer, inicio + json.bufferViews[caras.bufferView].byteOffset, caras.count), 1));
    piezas[nodo.name] = { material: json.materials[material].name, geometria };
  });
  return piezas;
}

export async function cargarModelos(nombres) {
  const abiertos = await Promise.all(nombres.map((n) => descargar(n).then(abrirModelo)));
  return Object.fromEntries(nombres.map((n, i) => [n, abiertos[i]]));
}
