import test from 'node:test';
import assert from 'node:assert/strict';
import { asistenciaDe, combateParaJugadores, cuandoEs, estadoDeVida, leerMesa } from '../src/dominio/mesaCampana.js';
import { filtrarCriaturas, nombresDeGrupo, textoDesafio } from '../src/dominio/participantes.js';
import { FORMATO_TOTAL, leerCopia, leerCopias, prepararCopia } from '../src/dominio/copiaFicha.js';
import { AJUSTES_BASE, guardarAjustes, leerAjustes } from '../src/servicios/ajustes.js';
import { recolocar } from '../src/hooks/useReordenar.js';

test('lo que ven los jugadores de la iniciativa no delata nada', () => {
  const participantes = [
    { id: 'a', nombre_visible: 'Mirna', personaje_id: 'f1', iniciativa: 18, pv_actual: 9, pv_maximo: 20, visible_para_jugadores: true },
    { id: 'b', nombre_visible: 'Asesino oculto', iniciativa: 15, pv_actual: 30, pv_maximo: 30, visible_para_jugadores: false },
    { id: 'c', nombre_visible: 'Ogro', iniciativa: 3, pv_actual: 58, pv_maximo: 59, visible_para_jugadores: true },
  ];
  const visto = combateParaJugadores({ participantes, ronda: 2, turnoActivoId: 'b', combateIniciado: true });
  assert.deepEqual(visto.lista.map((p) => p.nombre), ['Mirna', 'Ogro']);
  assert.equal(visto.turno, null); // le toca a alguien que no ven
  assert.doesNotMatch(JSON.stringify(visto), /oculto|58|59/i);
  assert.equal(combateParaJugadores({ participantes, ronda: 2, turnoActivoId: 'c', combateIniciado: true }).turno, 'c');
});

test('estado de vida de una criatura', () => {
  assert.deepEqual([[20, 20], [19, 20], [10, 20], [0, 20], [5, 0]].map(([a, m]) => estadoDeVida(a, m)), ['ileso', 'herido', 'malherido', 'caido', 'ileso']);
});

test('la mesa se lee de sus filas y solo enseña el combate compartido', () => {
  const fila = (clave_regla, extra) => ({ clave_regla, titulo: 'T', descripcion: 'D', creado_en: '2026-12-01', ...extra });
  const filas = [
    fila('mesa:nota:1', { creado_en: '2026-12-01' }),
    fila('mesa:nota:2', { creado_en: '2026-12-05', valor_regla: { con_imagen: 7 } }),
    fila('mesa:norma:1'),
    fila('mesa:sesion', { valor_regla: { fecha: '2027-01-08T20:00:00Z' } }),
    fila('mesa:combate', { esta_activa: false, valor_regla: { ronda: 1 } }),
    fila('otra-cosa'),
  ];
  const mesa = leerMesa(filas);
  assert.deepEqual(mesa.tablon.map((n) => n.id), ['2', '1']);
  assert.equal(mesa.tablon[0].conImagen, 7);
  assert.equal(mesa.normas.length, 1);
  assert.equal(mesa.sesion.fecha, '2027-01-08T20:00:00Z');
  assert.equal(mesa.combate, null);
});

test('la respuesta a otra fecha no cuenta como asistencia', () => {
  const sesion = { fecha: '2027-01-08' };
  assert.equal(asistenciaDe([{ asistencia: { sesion: '2027-01-08', voy: true } }], sesion), true);
  assert.equal(asistenciaDe([{}, { asistencia: { sesion: '2027-01-08', voy: false } }], sesion), false);
  assert.equal(asistenciaDe([{ asistencia: { sesion: '2026-12-01', voy: true } }], sesion), null);
  assert.equal(asistenciaDe([], null), null);
});

test('cuándo es la próxima sesión', () => {
  const ahora = new Date(2026, 11, 23, 23, 30);
  assert.match(cuandoEs(new Date(2026, 11, 23, 23, 45), ahora), /^hoy a las/);
  assert.match(cuandoEs(new Date(2026, 11, 24, 0, 15), ahora), /^mañana a las/);
  assert.match(cuandoEs(new Date(2026, 11, 20, 18, 0), ahora), /^fue el/);
  assert.match(cuandoEs(new Date(2026, 11, 30, 18, 0), ahora), /faltan 7 días/);
  assert.equal(cuandoEs('nada', ahora), '');
});

test('los grupos de criaturas siguen la cuenta de las que ya están', () => {
  assert.deepEqual(nombresDeGrupo('Goblin', 1, []), ['Goblin']);
  assert.deepEqual(nombresDeGrupo('Goblin', 2, []), ['Goblin 1', 'Goblin 2']);
  assert.deepEqual(nombresDeGrupo('Goblin', 2, ['Goblin', 'Goblin jefe']), ['Goblin 2', 'Goblin 3']);
  assert.deepEqual(nombresDeGrupo('Goblin', 1, ['Goblin 4', 'Ogro 9']), ['Goblin 5']);
});

test('el selector de criaturas filtra por texto, tipo y desafío', () => {
  const lista = [
    { nombre: 'Dragón rojo', original: 'Red Dragon', grupo: 'dragon', desafio: 17 },
    { nombre: 'Águila', grupo: 'bestia', desafio: 0 },
    { nombre: 'Lince', grupo: 'bestia', desafio: 1, propia: true },
    { nombre: 'Sin desafío', grupo: 'bestia', desafio: null },
  ];
  const nombres = (filtro) => filtrarCriaturas(lista, filtro).map((c) => c.nombre);
  assert.deepEqual(nombres({ texto: 'aguila' }), ['Águila']);
  assert.deepEqual(nombres({ texto: 'red' }), ['Dragón rojo']);
  assert.deepEqual(nombres({ tramo: 'faciles' }), ['Águila']);
  assert.deepEqual(nombres({ grupo: 'bestia', propias: true }), ['Lince']);
  assert.deepEqual([0, 0.125, 0.5, 3, null].map(textoDesafio), ['0', '⅛', '½', '3', '—']);
});

test('mover un objeto junto a otro, aunque la lista esté filtrada', () => {
  const lista = ['a', 'b', 'c', 'd'].map((id) => ({ id }));
  const mover = (id, vecino, despues) => recolocar(lista, (o) => o.id, id, vecino, despues);
  assert.deepEqual(mover('a', 'c', true).map((o) => o.id), ['b', 'c', 'a', 'd']);
  assert.deepEqual(mover('d', 'b', false).map((o) => o.id), ['a', 'd', 'b', 'c']);
  assert.equal(mover('a', 'b', false), lista); // ya está ahí
  assert.equal(mover('a', 'zzz', true), lista);
  assert.equal(mover('zzz', 'a', true), lista);
});

test('la copia de todas las fichas se reparte por modos', () => {
  const dnd = { id: '1', usuario_id: 'u', partida_id: 'p', nombre: 'Mirna', nivel: 3 };
  const jjk = { ...dnd, nombre: 'Ren', sistema: 'jujutsu' };
  const archivo = JSON.stringify({ formato: 'dnd-manager-fichas', version: 1, fichas: [dnd, jjk].map(prepararCopia) });
  assert.doesNotMatch(archivo, /usuario_id|partida_id/);
  assert.deepEqual(leerCopias(archivo, 'dnd').map((f) => f.nombre), ['Mirna']);
  assert.deepEqual(leerCopias(archivo, 'jujutsu').map((f) => f.nombre), ['Ren']);
  // Las copias de una sola ficha, las de siempre, siguen valiendo.
  assert.equal(leerCopias(JSON.stringify(prepararCopia(dnd)), 'dnd')[0].nombre, 'Mirna');
  assert.equal(leerCopia(JSON.stringify(prepararCopia(dnd)), 'dnd').nombre, 'Mirna');
  assert.throws(() => leerCopias(JSON.stringify({ formato: FORMATO_TOTAL, version: 1, fichas: [prepararCopia(dnd)] }), 'jujutsu'), /no hay fichas de Jujutsu/);
  assert.throws(() => leerCopias('{', 'dnd'), /dañado/);
});

test('los ajustes ignoran lo que no reconocen y guardan solo lo cambiado', () => {
  const datos = {};
  globalThis.localStorage = { getItem: (k) => datos[k] ?? null, setItem: (k, v) => { datos[k] = v; }, removeItem: (k) => { delete datos[k]; } };
  try {
    assert.deepEqual(leerAjustes(), AJUSTES_BASE);
    datos.ajustes = JSON.stringify({ letra: 'grande', contraste: 'sí', inventado: true });
    assert.deepEqual(leerAjustes(), { ...AJUSTES_BASE, letra: 'grande' });
    datos.ajustes = '{roto';
    assert.deepEqual(leerAjustes(), AJUSTES_BASE);
    guardarAjustes({ ...AJUSTES_BASE, dados3D: false });
    assert.deepEqual(JSON.parse(datos.ajustes), { dados3D: false });
  } finally {
    delete globalThis.localStorage;
  }
});
