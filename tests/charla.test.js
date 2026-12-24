import test from 'node:test';
import assert from 'node:assert/strict';
import { conversacionDe, conversaciones, enOrden, sinLeer, TODOS } from '../src/dominio/charla.js';
import { cabe, prepararCampana, prepararHistoria, traerCampana, traerHistoria } from '../src/dominio/biblioteca.js';
import { empezar, seguir } from '../src/dominio/historias.js';
import { leerMundo } from '../src/dominio/mundo.js';
import { mundoDePlantilla, plantillasDe } from '../src/dominio/plantillas.js';

const m = (id, autor, para, minuto, dia = 1) => ({ id, autor, para, texto: id, fecha: new Date(2026, 0, dia, 10, minuto).toISOString() });

test('cada cual ve sus conversaciones: quien dirige con todos y quien juega solo con quien dirige', () => {
  const miembros = [{ usuario_id: 'lia', nombre: 'Lía' }, { usuario_id: 'tomas', nombre: 'Tomás' }];
  const claves = (x) => conversaciones({ masterId: 'dm', master: 'Olga', miembros, ...x }).map((c) => c.clave);
  assert.deepEqual(claves({ dirijo: true, yo: 'dm' }), [TODOS, 'lia', 'tomas']);
  assert.deepEqual(claves({ dirijo: false, yo: 'lia' }), [TODOS, 'dm']);
  assert.equal(conversacionDe(m('a', 'lia', 'dm', 0), 'dm'), 'lia');
  assert.equal(conversacionDe(m('a', 'dm', 'lia', 0), 'dm'), 'lia');
  assert.equal(conversacionDe(m('a', 'dm', null, 0), 'lia'), TODOS);
});

test('sin leer cuenta lo ajeno posterior a la última lectura, por conversación', () => {
  const mensajes = [m('a', 'dm', null, 1), m('b', 'dm', null, 5), m('c', 'dm', 'lia', 6), m('d', 'lia', null, 7)];
  assert.deepEqual(sinLeer(mensajes, 'lia', {}), { [TODOS]: 2, dm: 1 });
  assert.deepEqual(sinLeer(mensajes, 'lia', { [TODOS]: mensajes[0].fecha }), { [TODOS]: 1, dm: 1 });
  // La fecha de la base y la del navegador se escriben distinto y valen lo mismo.
  assert.deepEqual(sinLeer(mensajes, 'lia', { [TODOS]: mensajes[1].fecha.replace('Z', '+00:00'), dm: mensajes[2].fecha }), {});
});

test('los mensajes van por hora y se agrupan los seguidos de una persona', () => {
  const orden = enOrden([m('c', 'lia', null, 3), m('a', 'lia', null, 1), m('d', 'dm', null, 4), m('e', 'dm', null, 30), m('f', 'dm', null, 31, 2)]);
  assert.deepEqual(orden.map((x) => [x.id, x.abreDia, x.seguido]), [['a', true, false], ['c', false, true], ['d', false, false], ['e', false, false], ['f', true, false]]);
});

test('una historia compartida llega sin empezar, sin datos de su campaña y con los mismos caminos', () => {
  const mundo = mundoDePlantilla(plantillasDe('dnd')[0]);
  let h = empezar(mundo.historias[0]);
  const opcion = h.escenas[h.inicio].opciones.find((o) => o.destino);
  opcion.efectos = [{ tipo: 'faccion', ref: mundo.facciones[0].id, cantidad: 2 }, { tipo: 'suceso', texto: 'Arde el molino' }];
  h = { ...seguir(h, opcion.id), enPantalla: h.inicio };
  const traida = traerHistoria(JSON.parse(JSON.stringify(prepararHistoria(h))));
  assert.deepEqual([traida.actual, traida.recorrido, traida.enPantalla], [null, [], null]);
  assert.notEqual(traida.id, h.id);
  assert.equal(Object.keys(traida.escenas).length, Object.keys(h.escenas).length);
  const efectos = Object.values(traida.escenas).flatMap((e) => e.opciones.flatMap((o) => o.efectos));
  assert.deepEqual(efectos, [{ tipo: 'suceso', texto: 'Arde el molino' }]);
  const enlaces = (x) => Object.values(x.escenas).flatMap((e) => e.opciones.map((o) => x.escenas[o.destino]?.titulo || null)).sort();
  assert.deepEqual(enlaces(traida), enlaces(h));
  assert.ok(cabe(traida) && !cabe({ x: 'á'.repeat(200_000) }));
});

test('lo que escribe otra persona se repasa: nada con mala forma llega a la pantalla', () => {
  for (const malo of [null, 7, 'x', [], {}, { escenas: null }, { escenas: { a: 1 } }, { inicio: 'a', escenas: { a: { id: 'b' } } }]) assert.equal(traerHistoria(malo), null);
  const rara = traerHistoria({ titulo: 7, inicio: 'a', votar: 'si', escenas: { a: { id: 'a', titulo: {}, tipo: 'constructor', texto: ['x'], opciones: [{ texto: 9, destino: 'nada', efectos: [{ tipo: 'toString' }, { tipo: 'suceso', texto: 3 }, null] }, 'x'] } } });
  const escena = rara.escenas[rara.inicio];
  assert.deepEqual([rara.titulo, escena.titulo, escena.tipo, escena.texto, escena.opciones.length], ['', '', 'escena', '', 1]);
  assert.deepEqual([escena.opciones[0].texto, escena.opciones[0].destino, escena.opciones[0].efectos], ['', null, []]);
  const mundo = leerMundo({ misiones: [{ id: 'm', titulo: 3, estado: 'rara', publica: 'no' }], pnj: [{ id: 'p', nombre: null, cifras: 'x', relaciones: [null, { con: 'Ana', que: 4 }] }], facciones: [{ id: 'f', reputacion: 999, tipo: 'x' }, { nombre: 'sin id' }] });
  assert.deepEqual([mundo.misiones[0].titulo, mundo.misiones[0].estado, mundo.misiones[0].publica], ['', 'activa', false]);
  assert.deepEqual([mundo.pnj[0].nombre, mundo.pnj[0].cifras.vida, mundo.pnj[0].relaciones], ['', 10, [{ con: '', que: '' }, { con: 'Ana', que: '' }]]);
  assert.deepEqual([mundo.facciones.length, mundo.facciones[0].reputacion, mundo.facciones[0].tipo], [1, 10, 'faccion']);
});

test('una campaña compartida no lleva nada del grupo y se crea en el modo en que se abre', () => {
  const mundo = mundoDePlantilla(plantillasDe('jujutsu')[0]);
  const campana = { id: 'c', master_id: 'dm', codigo_invitacion: 'CLAVE', nombre: 'La mía', notas_master: 'mis notas', configuracion: { sistema: 'jujutsu', nivel: 5 }, bitacora: { ...mundo, sesiones: [{ id: 's', texto: 'resumen de sesión' }], combates: [{ id: 'k' }], sucesos: [{ id: 'x', titulo: 'lo que pasó' }], misiones: mundo.misiones.map((x) => ({ ...x, estado: 'fallida' })) } };
  const enviada = prepararCampana(campana, [{ titulo: 'Críticos', texto: 'Doble' }]);
  for (const nada of ['CLAVE', 'mis notas', 'resumen de sesión', 'lo que pasó', 'fallida', '"dm"']) assert.ok(!JSON.stringify(enviada).includes(nada), nada);
  const traida = traerCampana(JSON.parse(JSON.stringify(enviada)), 'dnd');
  assert.equal(traida.configuracion.sistema, 'dnd');
  assert.equal(traida.configuracion.nivel, 5);
  assert.deepEqual([traida.filas.length, traida.bitacora.historias.length, traida.bitacora.pnj.length], [1, 1, mundo.pnj.length]);
  assert.equal(traerCampana({ nombre: 3 }, 'dnd'), null);
});
