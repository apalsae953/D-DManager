import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { gruposDeGuia } from '../src/datos/guia.js';

const raiz = new URL('../', import.meta.url);
const IMAGENES = JSON.parse(fs.readFileSync(new URL('src/datos/guiaImagenes.json', raiz), 'utf8'));
// Secciones a las que se puede ir desde cada modo.
const VISTAS = { dnd: ['listaPersonajes', 'master', 'bestiario', 'normas'], jujutsu: ['hechiceros', 'misiones', 'maldiciones', 'tecnicas', 'herramientas', 'manuales'] };

for (const modo of ['dnd', 'jujutsu']) {
  const capitulos = gruposDeGuia(modo).flatMap((g) => g.capitulos);

  test(`guía de ${modo}: cada capítulo se puede enlazar y lleva a un sitio que existe`, () => {
    assert.equal(new Set(capitulos.map((c) => c.clave)).size, capitulos.length);
    for (const c of capitulos) {
      assert.match(c.clave, /^[a-z]{1,20}$/);
      assert.ok(c.titulo && c.resumen && c.partes.length, c.clave);
      if (c.ir && !c.ir.ajustes) assert.ok(VISTAS[modo].includes(c.ir.vista), `${c.clave}: ${c.ir.vista}`);
    }
  });

  test(`guía de ${modo}: están todas las capturas, de ordenador y de móvil, con sus números`, () => {
    for (const c of capitulos) {
      for (const parte of [{ toma: c.foto }, ...c.partes]) {
        if (!parte.toma) continue;
        for (const variante of ['e', 'm']) {
          const datos = IMAGENES[modo][parte.toma]?.[variante];
          assert.ok(datos?.w && datos?.h, `falta ${parte.toma}-${variante}`);
          assert.ok(fs.existsSync(new URL(`public/guia/${modo}/${parte.toma}-${variante}.webp`, raiz)), `falta el archivo ${parte.toma}-${variante}`);
          if (parte.senas) assert.equal(datos.pines?.length, parte.senas.length, `${parte.toma}-${variante}: números y explicaciones no cuadran`);
        }
      }
    }
  });
}
