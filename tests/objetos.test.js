import test from 'node:test';
import assert from 'node:assert/strict';
import * as O from '../src/dominio/objetos.js';

const daga = { id_instancia: 'd1', nombre: 'Daga', tipo: 'Arma', cantidad: 3, equipado: false };
const ana = () => ({ id: 'ana', nombre: 'Ana', equipo: [daga], monedas: { pc: 0, pp: 0, pe: 0, po: 10, pt: 0 } });
const bruno = () => ({ id: 'bruno', nombre: 'Bruno', equipo: [] });

test('Un jugador da algo, el otro lo coge una sola vez y la oferta se limpia', () => {
  const cosas = { objetos: [{ lista: 'equipo', objeto: { ...daga, cantidad: 2 } }], monedas: { po: 4 } };
  const da = O.ofrecer(ana(), 'bruno', cosas, 'of1');
  assert.equal(da.equipo[0].cantidad, 1);
  assert.equal(da.monedas.po, 6);
  const [espera] = O.esperandoA([bruno()], [], [da]);
  assert.equal(espera.de, 'Ana');
  assert.equal(O.decirCosas(espera.cosas), 'Daga (2) y 4 po');
  const tiene = O.recoger(bruno(), espera);
  assert.equal(tiene.equipo[0].cantidad, 2);
  assert.notEqual(tiene.equipo[0].id_instancia, 'd1');
  assert.equal(tiene.monedas.po, 4);
  assert.deepEqual(O.esperandoA([tiene], [], [da]), []);
  const limpia = O.limpiarOfertas(da, [tiene]);
  assert.deepEqual(limpia.ofrece, []);
  assert.equal(O.limpiarOfertas(limpia, [tiene]), limpia);
});

test('Si se arrepiente, vuelve a su mochila; y no se puede dar lo que no se tiene', () => {
  const da = O.ofrecer(ana(), 'bruno', { objetos: [{ lista: 'equipo', objeto: { ...daga, cantidad: 3 } }] }, 'of1');
  assert.equal(da.equipo.length, 0);
  assert.equal(O.retirarOferta(da, 'of1').equipo[0].cantidad, 3);
  assert.equal(O.ofrecer(ana(), 'bruno', { objetos: [{ lista: 'equipo', objeto: { ...daga, cantidad: 4 } }] }), null);
  assert.equal(O.ofrecer(ana(), 'bruno', { monedas: { po: 11 } }), null);
});

test('Lo que entrega el máster, también en Jujutsu', () => {
  const mio = { id: 'jin', sistema: 'jujutsu', herramientas: [], equipo: [{ id: 'x', nombre: 'Móvil', tipo: 'Objeto' }] };
  const regalo = { id: 'r1', para: 'jin', texto: 'Lo lleva encima', objetos: [{ lista: 'herramientas', objeto: { clave: 'k', nombre: 'Lanza', equipada: true } }], dinero: 500 };
  const [espera] = O.esperandoA([mio], [regalo], []);
  const con = O.recoger(mio, espera);
  assert.equal(con.dinero, 500);
  assert.equal(con.herramientas[0].equipada, false);
  assert.ok(con.herramientas[0].id);
  assert.deepEqual(O.regalosCogidos([regalo], [con]), ['r1']);
  assert.deepEqual(O.objetosDe(con, 'jujutsu').map((o) => o.nombre), ['Lanza', 'Móvil']);
});
