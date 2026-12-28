import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { gruposDeGuia } from '../src/datos/guia.js';

const raiz = new URL('../', import.meta.url);
const IMAGENES = JSON.parse(fs.readFileSync(new URL('src/datos/guiaImagenes.json', raiz), 'utf8'));
// Secciones a las que se puede ir desde cada modo.
const VISTAS = {
  tierramedia: ['heroes', 'campanas', 'culturas', 'vocaciones', 'virtudes', 'equipo', 'adversarios', 'reglas'],
  dnd: ['listaPersonajes', 'master', 'bestiario', 'normas'], jujutsu: ['hechiceros', 'misiones', 'maldiciones', 'tecnicas', 'herramientas', 'manuales'] };

for (const modo of ['dnd', 'jujutsu', 'tierramedia']) {
  const capitulos = gruposDeGuia(modo).flatMap((g) => g.capitulos);

  test(`guía de ${modo}: cada capítulo se puede enlazar y lleva a un sitio que existe`, () => {
    assert.equal(new Set(capitulos.map((c) => c.clave)).size, capitulos.length);
    for (const c of capitulos) {
      assert.match(c.clave, /^[a-z]{1,20}$/);
      assert.ok(c.titulo && c.resumen && c.partes.length, c.clave);
      if (c.ir && !c.ir.ajustes) assert.ok(VISTAS[modo].includes(c.ir.vista), `${c.clave}: ${c.ir.vista}`);
    }
  });

  test(`guía de ${modo}: cada fila de las leyendas tiene texto y su icono existe`, () => {
    const pantalla = fs.readFileSync(new URL('src/components/guia/Guia.jsx', raiz), 'utf8');
    const iconos = /const ICONOS = \{([^}]*)\}/.exec(pantalla)[1];
    const leyendas = capitulos.flatMap((c) => c.partes).flatMap((p) => p.leyenda || []);
    assert.ok(leyendas.length);
    for (const { intro, filas } of leyendas) {
      assert.ok(intro && filas.length);
      for (const f of filas) {
        assert.ok(f.texto && (f.icono || f.nombre), f.texto);
        if (f.icono) assert.match(iconos, new RegExp(`\\b${f.icono}:`), f.icono);
      }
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
