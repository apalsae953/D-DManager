import test from 'node:test';
import assert from 'node:assert/strict';
import { copiaDeCampana, filasDeReglas, filasIniciales, leerCampana } from '../src/dominio/campanaNueva.js';
import { leerMesa } from '../src/dominio/mesaCampana.js';
import { decidir, mundoDe } from '../src/dominio/mundo.js';
import { empezar } from '../src/dominio/historias.js';
import { mundoDePlantilla, plantillasDe } from '../src/dominio/plantillas.js';

const aFilas = (filas) => filas.map((f) => ({ ...f }));

test('una campaña de plantilla enseña solo la misión principal y sus normas, en orden', () => {
  for (const sistema of ['dnd', 'jujutsu']) {
    for (const plantilla of plantillasDe(sistema)) {
      const mundo = mundoDePlantilla(plantilla);
      const mesa = leerMesa(filasIniciales({ filas: filasDeReglas([{ titulo: 'Una', texto: '' }, { titulo: 'Dos', texto: 'x' }, { titulo: ' ', texto: '' }]), bitacora: mundo }));
      assert.deepEqual(mesa.normas.map((n) => n.titulo), ['Una', 'Dos']);
      assert.ok(mesa.misiones.length >= 1 && mesa.misiones.every((m) => m.tipo === 'principal'), plantilla.clave);
      assert.deepEqual([mesa.historias, mesa.pnj, mesa.facciones, mesa.sucesos], [[], [], [], []]);
    }
  }
});

test('la copia de una campaña no se lleva al grupo ni deja nada en pantalla', () => {
  const mundo = mundoDePlantilla(plantillasDe('dnd')[0]);
  mundo.historias = mundo.historias.map((h) => ({ ...empezar(h), enPantalla: h.inicio }));
  const fila = (clave_regla, valor_regla = {}) => ({ clave_regla, titulo: clave_regla, descripcion: '', valor_regla, creado_en: '2026-01-01T00:00:00Z' });
  const original = { id: 'x', master_id: 'yo', codigo_invitacion: 'ABC', nombre: 'La mía', notas_master: 'secreto', configuracion: { sistema: 'dnd', nivel: 3 }, bitacora: { sesiones: [{ id: 's' }], combates: [], ...mundo } };
  const copia = copiaDeCampana(original, aFilas([fila('mesa:nota:1'), fila('mesa:combate'), fila('mesa:sesion'), fila('mesa:regalo:1'), fila('mesa:tecnica:1'), fila('mesa:historia:1')]));
  assert.deepEqual(copia.filas.map((f) => f.clave_regla), ['mesa:nota:1']);
  assert.ok(!JSON.stringify(copia).includes('ABC') && !('master_id' in copia) && !('id' in copia));
  const mesa = leerMesa(filasIniciales(copia));
  assert.equal(mesa.historias.length, 0);
  // Y sigue siendo una historia que se puede dirigir.
  const [historia] = mundoDe(copia.bitacora).historias;
  const opcion = historia.escenas[historia.actual].opciones.find((o) => o.destino);
  assert.notEqual(decidir(mundoDe(copia.bitacora), historia.id, opcion.id).historias[0].actual, historia.actual);
});

test('de un archivo solo entra lo que tiene la forma esperada', () => {
  assert.equal(leerCampana(null), null);
  assert.equal(leerCampana({ nombre: '  ' }), null);
  const mundo = mundoDePlantilla(plantillasDe('jujutsu')[0]);
  const campana = leerCampana({
    nombre: 'n'.repeat(200),
    descripcion: 7,
    configuracion: { sistema: 'jujutsu', nivel: 99, raro: true },
    bitacora: { sesiones: 'no', historias: [...mundo.historias, { id: 'rota' }, 3], pnj: [null, ...mundo.pnj] },
    filas: [{ clave_regla: 'mesa:norma:1', titulo: 'Vale' }, { clave_regla: 'mesa:combate', titulo: 'No' }, { clave_regla: 'mesa:imagen:1', titulo: 'No', valor_regla: { imagen: 'https://malo' } }, 'x'],
  });
  assert.equal(campana.nombre.length, 80);
  assert.equal(campana.descripcion, '');
  assert.equal(campana.configuracion.sistema, 'jujutsu');
  assert.equal(campana.configuracion.nivel, 20);
  assert.ok(!('raro' in campana.configuracion));
  assert.deepEqual([campana.bitacora.sesiones.length, campana.bitacora.historias.length, campana.bitacora.pnj.length], [0, 1, mundo.pnj.length]);
  assert.deepEqual(campana.filas.map((f) => f.titulo), ['Vale']);
});
