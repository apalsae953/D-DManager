import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { aspectoDe } from '../src/dominio/aspecto.js';
import { campanasParaBuscar } from '../src/dominio/busqueda.js';
import { caminoDeClase, clasesDe, CLASES_CON_CAMINO, rasgosDeSubclase, textoDe } from '../src/dominio/caminoClase.js';
import { prepararCopia } from '../src/dominio/copiaFicha.js';
import { conHistorial, porDias } from '../src/dominio/historialFicha.js';
import { hojaDe } from '../src/dominio/hoja.js';
import { gastar, totalEnOro } from '../src/dominio/objetos.js';
import { crearPersonajePorDefecto } from '../src/hooks/useFichaPersonaje.js';
import { crearHechiceroPorDefecto, normalizarHechicero } from '../src/jujutsu/hooks/useFichaHechicero.js';

const MIN = 60 * 1000;
const lineas = (f) => (f.historial || []).map(([, ...resto]) => resto);

test('el historial apunta qué cambia, junta lo seguido y olvida lo deshecho', () => {
  const t = Date.UTC(2026, 0, 5, 18);
  const inicial = { ...crearPersonajePorDefecto(), id: 'a', nombre: 'Lía', nivel: 3, puntos_vida: { actual: 20 }, equipo: [{ nombre: 'Antorcha', cantidad: 2 }] };
  assert.equal(conHistorial(inicial, { ...inicial }, t).historial, undefined);
  let f = conHistorial(inicial, { ...inicial, puntos_vida: { actual: 12 } }, t);
  f = conHistorial(f, { ...f, puntos_vida: { actual: 8 } }, t + MIN);
  assert.deepEqual(lineas(f), [['Puntos de golpe', '20', '8']]);
  f = conHistorial(f, { ...f, puntos_vida: { actual: 15 } }, t + 30 * MIN);
  assert.deepEqual(lineas(f), [['Puntos de golpe', '20', '8'], ['Puntos de golpe', '8', '15']]);
  // La ficha abierta guarda sin historial: manda el que ya había.
  f = conHistorial(f, { ...f, historial: undefined, nivel: 4 }, t + 31 * MIN);
  assert.equal(f.historial.length, 3);
  // Coger algo y soltarlo enseguida no deja rastro.
  const con = conHistorial(f, { ...f, equipo: [...f.equipo, { nombre: 'Cuerda' }] }, t + 32 * MIN);
  assert.deepEqual(lineas(con).at(-1), ['Equipo', null, 'Cuerda']);
  assert.equal(conHistorial(con, { ...con, equipo: f.equipo }, t + 33 * MIN).historial.length, 3);
  // Gastar una de dos antorchas es quitar una.
  assert.deepEqual(lineas(conHistorial(f, { ...f, equipo: [{ nombre: 'Antorcha', cantidad: 1 }] }, t + 40 * MIN)).at(-1), ['Equipo', 'Antorcha', null]);
  assert.equal(porDias(f.historial).flatMap((d) => d.cambios)[0].que, 'Nivel');
});

test('el historial tiene tope y no viaja en las copias', () => {
  let f = { ...crearPersonajePorDefecto(), id: 'a', nivel: 1 };
  for (let i = 2; i < 200; i++) f = conHistorial(f, { ...f, nivel: i }, i * 60 * MIN);
  assert.equal(f.historial.length, 80);
  const copia = prepararCopia({ ...f, ofrece: [{ id: 'o', para: 'b', cosas: { objetos: [{ lista: 'equipo', objeto: { nombre: 'Carta', id: 'c' } }] } }] }).ficha;
  assert.equal(copia.historial, undefined);
  assert.equal(copia.ofrece, undefined);
  assert.ok(copia.equipo.some((o) => o.nombre === 'Carta'));
});

test('gastar da cambio sin crear ni perder dinero', () => {
  assert.deepEqual(gastar({ po: 5 }, 'po', 3), { pt: 0, po: 2, pe: 0, pp: 0, pc: 0 });
  assert.equal(gastar({ po: 1 }, 'po', 2), null);
  const casos = [[{ po: 1 }, 'pp', 3], [{ pt: 1 }, 'pc', 7], [{ pe: 3, pc: 2 }, 'po', 1], [{ pt: 2, po: 3, pe: 1, pp: 4, pc: 9 }, 'pp', 77], [{ pp: 5, pc: 60 }, 'po', 1]];
  const vale = { pt: 10, po: 1, pe: 0.5, pp: 0.1, pc: 0.01 };
  for (const [tengo, moneda, cuantas] of casos) {
    const queda = gastar(tengo, moneda, cuantas);
    assert.ok(Object.values(queda).every((n) => Number.isInteger(n) && n >= 0), JSON.stringify([tengo, queda]));
    assert.ok(Math.abs(totalEnOro(tengo) - totalEnOro(queda) - cuantas * vale[moneda]) < 1e-9, JSON.stringify([tengo, queda]));
  }
});

test('el árbol de cada clase tiene sus 20 niveles, con texto y con su subclase', () => {
  for (const clase of CLASES_CON_CAMINO) {
    const nodos = JSON.parse(readFileSync(`public/normas/2014/${clase}.json`, 'utf8'));
    const camino = caminoDeClase(nodos);
    assert.equal(camino.length, 20, clase);
    assert.ok(camino[0].rasgos.length > 0, clase);
    const sinTexto = camino.flatMap((n) => n.rasgos).filter((r) => !r.deSubclase && r.nodo === null);
    assert.ok(sinTexto.length <= 2, `${clase}: ${sinTexto.map((r) => r.nombre)}`);
    camino.flatMap((n) => n.rasgos).filter((r) => r.nodo !== null).forEach((r) => assert.ok(textoDe(nodos, r.nodo).length));
  }
  const paladin = JSON.parse(readFileSync('public/normas/2014/paladin.json', 'utf8'));
  assert.ok(rasgosDeSubclase(paladin, 'Juramento de Devoción', 3).some((r) => r.nivel === 20));
  assert.deepEqual(rasgosDeSubclase(paladin, 'Juramento de Venganza', 3), []);
  assert.deepEqual(clasesDe({ clase: 'Bárbaro', nivel: '4' }), [{ clase: 'barbaro', subclase: undefined, nivel: 4 }]);
  assert.deepEqual(clasesDe({ clase: 'Cocinero', nivel: 4 }), []);
});

test('la hoja para imprimir sale entera en los dos modos y sin apartados vacíos', () => {
  const nombres = { nombreRaza: (r) => r || '', nombreClase: (c) => c || '' };
  const dnd = hojaDe({ ...crearPersonajePorDefecto(), nombre: 'Lía', clase: 'Mago', nivel: 5, equipo: [{ nombre: 'Daga', tipo: 'Arma', daño: '1d4 Perforante', propiedades: 'Sutil', equipado: true }], hechizos: [{ nombre: 'Escudo', nivel: 1, preparado: true }], monedas: { po: 7 } }, false, nombres);
  assert.equal(dnd.ataques[0].nombre, 'Daga');
  assert.ok(dnd.cifras.every(([n, v]) => n && !/undefined|NaN|\[object/.test(String(v))), JSON.stringify(dnd.cifras));
  assert.ok(dnd.apartados.some((a) => a.titulo === 'Conjuros de nivel 1') && !dnd.apartados.some((a) => a.titulo === 'Trucos'));
  assert.equal(dnd.apartados.find((a) => a.titulo === 'Monedas').cosas[0].nombre, '7 de oro');
  const jjk = hojaDe(normalizarHechicero({ ...crearHechiceroPorDefecto(), nombre: 'Rin', nivel: 7, dinero: 1200, votos_vinculantes: [{ nombre: 'Voto', condicion: 'algo' }] }), true, nombres);
  assert.ok(jjk.cifras.every(([n, v]) => n && !/undefined|NaN|\[object/.test(String(v))), JSON.stringify(jjk.cifras));
  assert.ok(!/undefined|NaN|\[object/.test(JSON.stringify(jjk)));
  assert.ok(jjk.apartados.every((a) => a.cosas.length || a.texto));
});

test('un aspecto desconocido se queda en el de siempre', () => {
  assert.deepEqual(aspectoDe({ aspecto: { color: 'rojo"]', marco: 'oro' } }), { color: '', marco: 'oro', fondo: '' });
  assert.deepEqual(aspectoDe(null), { color: '', marco: '', fondo: '' });
});

test('en el buscador, una campaña dirigida en la que también se juega sale una vez', () => {
  const abiertas = [];
  const lista = campanasParaBuscar([{ id: 1, nombre: 'Uno' }], [{ id: 1, nombre: 'Uno' }, { id: 2, nombre: 'Dos' }], null, (c, como) => abiertas.push([c.id, como.jugando]));
  lista.forEach((e) => e.alElegir());
  assert.deepEqual(abiertas, [[1, false], [2, true]]);
});
