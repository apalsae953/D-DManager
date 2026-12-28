// Genera los modelos 3D de `src/piezas3d/modelos/` a partir de sus `.sculta`.
//   node scripts/modelos.mjs            todos
//   node scripts/modelos.mjs cofre      solo ese
// Hace falta el modelador Sculta (`sculta` en el PATH). El resultado es un GLB corriente con
// las posiciones en enteros de 16 bits y sin normales: ocupa diez veces menos y las normales
// las calcula la web al abrirlo.
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const CARPETA = 'src/piezas3d/modelos';
const pedidos = process.argv.slice(2);
const nombres = readdirSync(CARPETA).filter((f) => f.endsWith('.sculta')).map((f) => f.slice(0, -7)).filter((n) => !pedidos.length || pedidos.includes(n));

function leerGlb(ruta) {
  const b = readFileSync(ruta);
  const largo = b.readUInt32LE(12);
  const json = JSON.parse(b.subarray(20, 20 + largo));
  const datos = b.subarray(20 + largo + 8);
  const leer = (i) => {
    const a = json.accessors[i];
    const v = json.bufferViews[a.bufferView];
    const inicio = datos.byteOffset + (v.byteOffset || 0) + (a.byteOffset || 0);
    const n = a.count * (a.type === 'VEC3' ? 3 : 1);
    const Tipo = { 5126: Float32Array, 5125: Uint32Array, 5123: Uint16Array }[a.componentType];
    return new Tipo(datos.buffer.slice(inicio, inicio + n * Tipo.BYTES_PER_ELEMENT));
  };
  return { json, leer };
}

function compactar({ json, leer }) {
  const trozos = [];
  let largo = 0;
  const salida = { asset: { version: '2.0', generator: 'scripts/modelos.mjs' }, extensionsUsed: ['KHR_mesh_quantization'], extensionsRequired: ['KHR_mesh_quantization'], scene: 0, scenes: [{ nodes: [] }], nodes: [], meshes: [], materials: [], accessors: [], bufferViews: [], buffers: [] };
  const guardar = (vista, extra) => {
    const b = Buffer.from(vista.buffer, vista.byteOffset, vista.byteLength);
    salida.bufferViews.push({ buffer: 0, byteOffset: largo, byteLength: b.length, ...extra });
    const relleno = (4 - (b.length % 4)) % 4;
    trozos.push(b, Buffer.alloc(relleno));
    largo += b.length + relleno;
    return salida.bufferViews.length - 1;
  };
  const materiales = new Map();
  for (const nodo of json.nodes) {
    if (nodo.mesh === undefined) continue;
    const primitivas = [];
    // Una sola escala por pieza, para que sus partes sigan casando.
    const partes = json.meshes[nodo.mesh].primitives.map((p) => ({ p, pos: leer(p.attributes.POSITION), ind: p.indices === undefined ? null : leer(p.indices) }));
    let tope = 0;
    partes.forEach(({ pos }) => pos.forEach((x) => (tope = Math.max(tope, Math.abs(x)))));
    for (const { p, pos, ind } of partes) {
      const vistos = new Map();
      const unicos = [];
      const caras = [];
      const de = (i) => {
        const q = [0, 1, 2].map((k) => Math.round((pos[i * 3 + k] / tope) * 32767));
        const clave = q.join();
        if (!vistos.has(clave)) {
          vistos.set(clave, vistos.size);
          unicos.push(...q, 0);
        }
        return vistos.get(clave);
      };
      const total = ind ? ind.length : pos.length / 3;
      for (let i = 0; i < total; i += 3) {
        const t = [0, 1, 2].map((k) => de(ind ? ind[i + k] : i + k));
        if (t[0] !== t[1] && t[1] !== t[2] && t[0] !== t[2]) caras.push(...t);
      }
      const n = unicos.length / 4;
      const min = [32767, 32767, 32767];
      const max = [-32767, -32767, -32767];
      for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) {
        min[k] = Math.min(min[k], unicos[i * 4 + k]);
        max[k] = Math.max(max[k], unicos[i * 4 + k]);
      }
      const vPos = guardar(new Int16Array(unicos), { byteStride: 8, target: 34962 });
      const ancho = n > 65535;
      const vInd = guardar(ancho ? new Uint32Array(caras) : new Uint16Array(caras), { target: 34963 });
      salida.accessors.push({ bufferView: vPos, componentType: 5122, normalized: true, count: n, type: 'VEC3', min, max }, { bufferView: vInd, componentType: ancho ? 5125 : 5123, count: caras.length, type: 'SCALAR' });
      const nombre = json.materials?.[p.material]?.name || 'liso';
      if (!materiales.has(nombre)) {
        materiales.set(nombre, salida.materials.length);
        salida.materials.push({ name: nombre, pbrMetallicRoughness: json.materials?.[p.material]?.pbrMetallicRoughness });
      }
      primitivas.push({ attributes: { POSITION: salida.accessors.length - 2 }, indices: salida.accessors.length - 1, material: materiales.get(nombre) });
    }
    salida.scenes[0].nodes.push(salida.nodes.length);
    salida.nodes.push({ name: nodo.name, mesh: salida.meshes.length, scale: [tope, tope, tope] });
    salida.meshes.push({ name: nodo.name, primitives: primitivas });
  }
  salida.buffers.push({ byteLength: largo });
  let texto = Buffer.from(JSON.stringify(salida));
  texto = Buffer.concat([texto, Buffer.alloc((4 - (texto.length % 4)) % 4, 0x20)]);
  const cabeza = Buffer.alloc(20);
  cabeza.write('glTF', 0);
  cabeza.writeUInt32LE(2, 4);
  cabeza.writeUInt32LE(20 + texto.length + 8 + largo, 8);
  cabeza.writeUInt32LE(texto.length, 12);
  cabeza.write('JSON', 16);
  const medio = Buffer.alloc(8);
  medio.writeUInt32LE(largo, 0);
  medio.write('BIN\0', 4, 'latin1');
  return Buffer.concat([cabeza, texto, medio, ...trozos]);
}

const temporal = mkdtempSync(join(tmpdir(), 'modelos-'));
for (const nombre of nombres) {
  const crudo = join(temporal, `${nombre}.glb`);
  const salida = execFileSync('sculta', ['eval', '--strict', '--scene', '--out', crudo], { input: readFileSync(`${CARPETA}/${nombre}.sculta`), encoding: 'utf8' });
  if (/^ERR/m.test(salida)) throw new Error(`${nombre}: ${salida}`);
  const ligero = compactar(leerGlb(crudo));
  writeFileSync(`${CARPETA}/${nombre}.glb`, ligero);
  console.log(nombre, `${(ligero.length / 1024).toFixed(0)} KB`);
}
rmSync(temporal, { recursive: true });
