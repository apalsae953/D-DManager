import test from 'node:test';
import assert from 'node:assert/strict';
import { clavePropia, cuadrarConCuenta, deOtraCuenta, eleccionValida, leerIndice, MIAS, ponerEnCuenta, propiaElegida, propiasDe, resumenDeAnadidas, sortear } from '../src/dominio/imagenesEntrada.js';

const img = (id, x = {}) => ({ id, sistema: 'dnd', foco: null, cuenta: null, bajada: false, ...x });

test('una elección que ya no se puede cumplir vuelve al azar', () => {
  const propias = [img('a')];
  assert.equal(eleccionValida(null, propias), 'azar');
  assert.equal(eleccionValida('umbral', propias), 'umbral');
  assert.equal(eleccionValida(clavePropia('a'), propias), 'propia:a');
  assert.equal(eleccionValida(clavePropia('borrada'), propias), 'azar');
  assert.equal(eleccionValida(MIAS, propias), MIAS);
  assert.equal(eleccionValida(MIAS, []), 'azar');
  // La única que cabía antes, mientras no se haya pasado al almacén nuevo.
  assert.equal(eleccionValida('imagen', [], true), 'imagen');
  assert.equal(eleccionValida('imagen', [], false), 'azar');
  // Una escena que ya no existe en ese modo.
  assert.equal(eleccionValida('camino', propias, false, ['bolson']), 'azar');
  assert.equal(eleccionValida('bolson', propias, false, ['bolson']), 'bolson');
  assert.equal(propiaElegida('propia:a', propias), propias[0]);
  assert.equal(propiaElegida('umbral', propias), null);
});

test('el sorteo no repite la de la última vez si hay otra', () => {
  for (let i = 0; i < 30; i++) assert.notEqual(sortear(['a', 'b', 'c'], 'b'), 'b');
  assert.equal(sortear(['a'], 'a'), 'a');
  assert.equal(sortear([], 'a'), null);
});

test('un índice roto no rompe la web', () => {
  for (const raro of [null, '', '{', '7', '{"a":1}', '[null,3,{}]']) assert.deepEqual(leerIndice(raro), []);
  assert.deepEqual(leerIndice(JSON.stringify([img('a')])), [img('a')]);
});

test('en otro aparato baja la de la cuenta y se respetan las de aquí', () => {
  const aqui = [img('mia')];
  const r = cuadrarConCuenta(aqui, [{ sistema: 'dnd', imagen_id: 'nube', foco: null }], 'yo');
  assert.deepEqual(r.lista, aqui);
  assert.deepEqual(r.bajar.map((x) => x.imagen_id), ['nube']);
  assert.deepEqual(r.borrar, []);
});

test('si en la cuenta se cambia, se va la que había bajado y se queda la añadida aquí', () => {
  const nueva = [{ sistema: 'dnd', imagen_id: 'otra', foco: null }];
  const bajada = cuadrarConCuenta([img('vieja', { cuenta: 'yo', bajada: true })], nueva, 'yo');
  assert.deepEqual([bajada.lista, bajada.borrar], [[], ['vieja']]);
  const deAqui = cuadrarConCuenta([img('vieja', { cuenta: 'yo' })], nueva, 'yo');
  assert.deepEqual([deAqui.lista, deAqui.borrar], [[img('vieja')], []]);
});

test('el encuadre de la cuenta manda, y lo de otra persona no se toca', () => {
  const foco = { x: 10, y: 20 };
  const r = cuadrarConCuenta([img('a', { cuenta: 'yo' }), img('b', { cuenta: 'otra' })], [{ sistema: 'dnd', imagen_id: 'a', foco }], 'yo');
  assert.deepEqual(r.lista, [img('a', { cuenta: 'yo', foco }), img('b', { cuenta: 'otra' })]);
  assert.deepEqual([r.bajar, r.borrar], [[], []]);
});

test('al salir de la cuenta solo se va lo que vino de ella', () => {
  const lista = [img('bajada', { cuenta: 'yo', bajada: true }), img('de aquí', { cuenta: 'yo' }), img('suelta')];
  assert.deepEqual(deOtraCuenta(lista, null).map((i) => i.id), ['bajada']);
  assert.deepEqual(deOtraCuenta(lista, 'otra').map((i) => i.id), ['bajada']);
  assert.deepEqual(deOtraCuenta(lista, 'yo'), []);
});

test('en la cuenta cabe una por modo: la anterior se queda aquí', () => {
  const lista = [img('a', { cuenta: 'yo', bajada: true }), img('b'), img('j', { sistema: 'jujutsu', cuenta: 'yo' })];
  assert.deepEqual(ponerEnCuenta(lista, 'b', 'yo'), [img('a'), img('b', { cuenta: 'yo' }), lista[2]]);
  assert.deepEqual(propiasDe(lista, 'jujutsu'), [lista[2]]);
});

test('se cuenta dónde ha quedado cada una', () => {
  assert.match(resumenDeAnadidas({ nuevas: 1, cuenta: 'si', entrada: true }), /^Imagen añadida\. Está en tu cuenta/);
  assert.match(resumenDeAnadidas({ nuevas: 3, cuenta: 'si', entrada: true }), /3 imágenes.*La primera está en tu cuenta y las demás/);
  assert.match(resumenDeAnadidas({ nuevas: 2, cuenta: 'fallo', entrada: true }), /no se ha podido guardar: se quedan/);
  assert.match(resumenDeAnadidas({ nuevas: 1, cuenta: null, entrada: false }), /Se guarda en este navegador\..*activa la pantalla/);
});
