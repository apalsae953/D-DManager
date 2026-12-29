import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const archivos = (carpeta) =>
  readdirSync(carpeta, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? archivos(join(carpeta, e.name)) : /\.(jsx?|css|json|html)$/.test(e.name) ? [join(carpeta, e.name)] : []
  );
const HOJA = readFileSync('src/estilos/letras.css', 'utf8');
const codigo = [...archivos('src'), 'index.html', 'vercel.json', 'public/tema.js'].map((ruta) => [ruta, readFileSync(ruta, 'utf8')]);

test('la web no le pide las letras a nadie', () => {
  for (const [ruta, texto] of codigo) assert.doesNotMatch(texto, /fonts\.(googleapis|gstatic)\.com/, ruta);
});

test('cada letra de la hoja tiene su archivo, y al revés', () => {
  const pedidas = new Set([...HOJA.matchAll(/url\('\.\.\/letras\/([^']+)'\)/g)].map((m) => m[1]));
  assert.ok(pedidas.size > 0);
  for (const nombre of pedidas) assert.ok(existsSync(`src/letras/${nombre}`), nombre);
  assert.deepEqual(readdirSync('src/letras').filter((n) => !pedidas.has(n)), []);
});

test('las letras japonesas traen todos los caracteres que usa la web', () => {
  const caras = HOJA.split('\n').filter((l) => l.includes('-japones.woff2'));
  for (const familia of ['Shippori Mincho B1', 'Zen Kaku Gothic New']) {
    const suyas = caras.filter((l) => l.includes(`'${familia}'`));
    assert.ok(suyas.length > 0, familia);
    for (const cara of suyas) {
      const tiene = new Set(cara.match(/U\+[0-9A-F]+/g));
      const faltan = new Set();
      for (const [, texto] of codigo) for (const c of texto) {
        const n = c.codePointAt(0);
        if (n >= 0x3040 && n < 0xa000 && !tiene.has(`U+${n.toString(16).toUpperCase()}`)) faltan.add(c);
      }
      assert.deepEqual([...faltan], [], `${familia}: repite node scripts/letras.mjs`);
    }
  }
});
