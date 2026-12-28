import assert from 'node:assert/strict';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import test from 'node:test';

const raiz = new URL('../src/piezas3d/', import.meta.url);
const leer = (ruta) => readFileSync(new URL(ruta, raiz));
const escenas = readdirSync(new URL('escenas/', raiz)).filter((n) => n !== 'decorado.js');

// Lee un modelo como lo hace la web: cabecera, piezas y sitio que ocupa cada una.
function piezasDe(nombre) {
  const b = leer(`modelos/${nombre}.glb`);
  assert.equal(b.toString('latin1', 0, 4), 'glTF', nombre);
  const largo = b.readUInt32LE(12);
  const json = JSON.parse(b.subarray(20, 20 + largo));
  const datos = b.length - (28 + largo);
  for (const v of json.bufferViews) assert.ok(v.byteOffset + v.byteLength <= datos, `${nombre}: faltan datos`);
  return json.nodes.map((n) => n.name);
}

test('cada modelo tiene su guion, se abre y pesa poco', () => {
  const archivos = readdirSync(new URL('modelos/', raiz));
  const modelos = archivos.filter((n) => n.endsWith('.glb')).map((n) => n.replace('.glb', ''));
  const heroes = readFileSync(new URL('../scripts/heroes.py', import.meta.url), 'utf8');
  assert.ok(modelos.length >= 8);
  for (const nombre of modelos) {
    // Los héroes se esculpen con Blender y llevan más detalle; lo demás, con Sculta.
    const heroe = nombre.startsWith('heroe_');
    if (heroe) assert.match(heroes, new RegExp(`def ${nombre.replace('heroe_', '')}\\(`), nombre);
    else assert.ok(archivos.includes(`${nombre}.sculta`), nombre);
    assert.ok(piezasDe(nombre).length > 0, nombre);
    assert.ok(statSync(new URL(`modelos/${nombre}.glb`, raiz)).size < (heroe ? 320 : 200) * 1024, `${nombre} pesa demasiado`);
  }
});

test('las escenas solo usan piezas que están en su modelo', () => {
  for (const archivo of escenas) {
    const codigo = leer(`escenas/${archivo}`).toString();
    const modelos = [...(codigo.match(/modelos: \[([^\]]*)\]/)?.[1] || '').matchAll(/'(\w+)'/g)].map((m) => m[1]);
    const hay = new Set(modelos.flatMap(piezasDe));
    for (const [, pieza] of codigo.matchAll(/malla\(p\.(\w+)/g)) assert.ok(hay.has(pieza), `${archivo} pide «${pieza}»`);
  }
});

test('lo que se monta en la web tiene su escena', () => {
  const lista = leer('Pieza3D.jsx').toString().match(/escenas\/\{([^}]*)\}/)[1].split(',');
  for (const nombre of lista) assert.ok(escenas.includes(`${nombre}.js`), nombre);
  for (const [, nombre] of leer('Momentos.jsx').toString().matchAll(/escena: '(\w+)'/g)) assert.ok(lista.includes(nombre), nombre);
});
