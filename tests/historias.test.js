import test from 'node:test';
import assert from 'node:assert/strict';
import * as H from '../src/dominio/historias.js';
import * as M from '../src/dominio/mundo.js';

const GUION = {
  titulo: 'El puente',
  escenas: {
    puente: ['El puente', 'Un trol cobra peaje.', 'conversacion', [['Pagar', 'otro'], ['Pelear', 'pelea', 'Si alguien desenfunda'], ['Volver', null]], 'El trol miente'],
    pelea: ['La pelea', 'El trol ruge.', 'combate', [['Ganar', 'otro'], ['Huir', 'puente']]],
    otro: ['Al otro lado', 'Hay un pueblo.', 'final'],
  },
};
const idDe = (h, titulo) => H.escenasDe(h).find((e) => e.titulo === titulo).id;
const opcionDe = (h, titulo, texto) => h.escenas[idDe(h, titulo)].opciones.find((o) => o.texto === texto).id;

test('El guion se convierte en un árbol con ramas que se juntan y ramas por escribir', () => {
  const h = H.historiaDeGuion(GUION);
  const arbol = H.arbolDe(h);
  assert.deepEqual(arbol.hijos.map((n) => n.tipo), ['escena', 'escena', 'pendiente']);
  const pelea = arbol.hijos[1];
  assert.deepEqual(pelea.hijos.map((n) => n.tipo), ['enlace', 'enlace']);
  assert.deepEqual(H.cuentas(h), { escenas: 3, decisiones: 5, finales: 1 });
});

test('El dibujo no encima cajas ni aunque una madre sea más alta que sus hijas', () => {
  let h = H.historiaDeGuion(GUION);
  h = H.cambiarEscena(h, h.inicio, { titulo: 'Un título larguísimo '.repeat(12) });
  for (let i = 0; i < 6; i += 1) h = H.anadirOpcion(h, idDe(h, 'La pelea'), `Rama ${i} con un texto bastante largo que ocupa varios renglones`);
  const { nodos, lineas, ancho, alto } = H.colocarArbol(h);
  assert.equal(lineas.length, nodos.length - 1);
  nodos.forEach((a, i) =>
    nodos.slice(i + 1).forEach((b) => {
      const separadas = a.x + a.ancho <= b.x || b.x + b.ancho <= a.x || a.y + a.alto <= b.y + 1e-6 || b.y + b.alto <= a.y + 1e-6;
      assert.ok(separadas, 'dos cajas encima');
    })
  );
  nodos.forEach((n) => assert.ok(n.y >= -1e-6 && n.y + n.alto <= alto + 1e-6 && n.x + n.ancho <= ancho + 1e-6));
});

test('Añadir una decisión crea su escena y un final deja de serlo', () => {
  const h = H.historiaDeGuion(GUION);
  const fin = idDe(h, 'Al otro lado');
  const nueva = H.anadirOpcion(h, fin, 'Entrar en el pueblo');
  assert.equal(nueva.escenas[fin].tipo, 'escena');
  const { destino } = nueva.escenas[fin].opciones[0];
  assert.equal(H.tituloDe(nueva, destino), 'Tras «Entrar en el pueblo»');
  assert.equal(h.escenas[fin].opciones.length, 0);
  // Quitarla se lleva la escena en blanco…
  assert.equal(H.quitarOpcion(nueva, fin, nueva.escenas[fin].opciones[0].id).escenas[destino], undefined);
  // …pero no una con texto, que queda suelta.
  const escrita = H.cambiarEscena(nueva, destino, { texto: 'Huele a pan.' });
  const suelta = H.quitarOpcion(escrita, fin, escrita.escenas[fin].opciones[0].id);
  assert.deepEqual(H.sueltasDe(suelta).map((e) => e.id), [destino]);
});

test('Borrar una escena se lleva solo lo que colgaba de ella', () => {
  let h = H.historiaDeGuion(GUION);
  const pelea = idDe(h, 'La pelea');
  h = H.anadirOpcion(h, pelea, 'Rendirse');
  const { destino } = h.escenas[pelea].opciones[2];
  assert.deepEqual(H.ramaDe(h, pelea), [destino]);
  const sin = H.borrarEscenas(h, [pelea, destino]);
  assert.equal(H.cuentas(sin).escenas, 2);
  assert.equal(sin.escenas[sin.inicio].opciones[1].destino, null);
  assert.ok(H.borrarEscenas(h, [h.inicio]).escenas[h.inicio], 'el comienzo no se borra');
  assert.ok(H.porCerrar(sin).some((a) => a.texto.includes('Pelear')));
});

test('Una copia no comparte identificadores y conserva la forma', () => {
  const h = H.historiaDeGuion(GUION);
  const copia = H.copiarHistoria(h, { titulo: 'Otra' });
  const ids = new Set(Object.keys(h.escenas));
  assert.ok(Object.keys(copia.escenas).every((id) => !ids.has(id)));
  assert.deepEqual(H.cuentas(copia), H.cuentas(h));
  assert.equal(H.tituloDe(copia, copia.escenas[copia.inicio].opciones[0].destino), 'Al otro lado');
});

test('Dirigir: decidir, provocar cosas en el mundo y volver atrás', () => {
  let h = H.historiaDeGuion(GUION);
  const gremio = M.nuevaFaccion({ nombre: 'Gremio', reputacion: 9 });
  const peaje = M.nuevaMision({ titulo: 'Abrir el puente' });
  h = H.cambiarOpcion(h, h.inicio, opcionDe(h, 'El puente', 'Pelear'), {
    efectos: [{ tipo: 'faccion', ref: gremio.id, cantidad: 3 }, { tipo: 'mision', ref: peaje.id, estado: 'completada' }, { tipo: 'suceso', texto: 'Cayó el trol' }],
  });
  let mundo = { ...M.MUNDO_VACIO, historias: [H.empezar(h)], facciones: [gremio], misiones: [peaje] };
  mundo = M.decidir(mundo, h.id, opcionDe(h, 'El puente', 'Pelear'));
  assert.equal(H.tituloDe(mundo.historias[0], mundo.historias[0].actual), 'La pelea');
  assert.equal(mundo.facciones[0].reputacion, 10);
  assert.equal(mundo.misiones[0].estado, 'completada');
  assert.equal(mundo.sucesos[0].titulo, 'Cayó el trol');
  assert.deepEqual(H.caminoDe(mundo.historias[0]).map((p) => p.decision), ['Pelear']);
  mundo = M.desandar(mundo, h.id);
  assert.equal(mundo.historias[0].actual, h.inicio);
  assert.deepEqual([mundo.facciones[0].reputacion, mundo.misiones[0].estado, mundo.misiones[0].publica, mundo.sucesos.length], [9, 'activa', false, 0]);
  // Una decisión sin destino no lleva a ninguna parte.
  assert.equal(M.decidir(mundo, h.id, opcionDe(h, 'El puente', 'Volver')), mundo);
});

test('Los jugadores ven la escena, pero no las notas, las condiciones ni los destinos', () => {
  let h = H.empezar(H.historiaDeGuion(GUION));
  assert.equal(H.escenaParaJugadores(h), null);
  h = { ...h, enPantalla: h.actual };
  const vista = JSON.stringify(H.escenaParaJugadores(h));
  ['El trol miente', 'Si alguien desenfunda', 'destino'].forEach((secreto) => assert.ok(!vista.includes(secreto)));
  assert.ok(vista.includes('Un trol cobra peaje.'));
  // Con «seguir», la pantalla de los jugadores avanza con la partida.
  assert.equal(H.seguir(h, opcionDe(h, 'El puente', 'Pelear')).enPantalla, idDe(h, 'La pelea'));
  assert.equal(H.seguir({ ...h, seguir: false }, opcionDe(h, 'El puente', 'Pelear')).enPantalla, h.inicio);
});

test('Solo se comparte lo público, y solo lo que ha cambiado', () => {
  const secreta = M.nuevaMision({ titulo: 'Traición', notas: 'Es el rey' });
  const publica = M.nuevaMision({ titulo: 'Rescate', notas: 'Está muerto', publica: true });
  const pnj = M.nuevoPnj({ nombre: 'Ada', secreto: 'Es una espía', publica: true });
  const mundo = { ...M.MUNDO_VACIO, misiones: [secreta, publica], pnj: [pnj] };
  const filas = M.filasPublicas(mundo);
  assert.equal(Object.keys(filas).length, 2);
  assert.ok(!JSON.stringify(filas).match(/rey|muerto\b.*Está|espía/));
  const hecha = M.cambiarEn(mundo, 'misiones', publica.id, { estado: 'completada' });
  assert.deepEqual(Object.keys(M.cambiosPublicos(mundo, hecha)), [M.PREFIJO_MISION + publica.id]);
  assert.deepEqual(M.cambiosPublicos(hecha, M.cambiarEn(hecha, 'misiones', publica.id, { publica: false })), { [M.PREFIJO_MISION + publica.id]: null });
  assert.deepEqual(M.cambiosPublicos(mundo, M.cambiarEn(mundo, 'misiones', secreta.id, { notas: 'x' })), {});
});

test('Los votos se cuentan solo para la escena que se está viendo', () => {
  const fichas = [{ nombre: 'A', voto: { escena: 'x', opcion: '1' } }, { nombre: 'B', voto: { escena: 'x', opcion: '1' } }, { nombre: 'C', voto: { escena: 'y', opcion: '1' } }, { nombre: 'D' }];
  assert.deepEqual(H.votosDe(fichas, 'x'), { 1: ['A', 'B'] });
});

test('El trato según la reputación cubre toda la escala', () => {
  assert.deepEqual([-10, -8, -5, -1, 0, 2, 5, 10, 99].map(M.tratoDe), ['Enemistad a muerte', 'Enemistad a muerte', 'Hostil', 'Recelo', 'Neutral', 'Cordial', 'Alianza', 'Lealtad total', 'Lealtad total']);
});

test('Las plantillas están completas: ni ramas rotas ni callejones ni destinos mal escritos', async () => {
  const { PLANTILLAS_DND, PLANTILLAS_JUJUTSU } = await import('../src/datos/plantillasCampana.js');
  const { PLANTILLAS_TIERRA_MEDIA } = await import('../src/datos/tierramedia/plantillas.js');
  const { mundoDePlantilla } = await import('../src/dominio/plantillas.js');
  const todas = [...PLANTILLAS_DND, ...PLANTILLAS_JUJUTSU, ...PLANTILLAS_TIERRA_MEDIA];
  assert.equal(new Set(todas.map((p) => p.clave)).size, todas.length);
  todas.forEach((p) => {
    const claves = new Set(Object.keys(p.historia.escenas));
    Object.entries(p.historia.escenas).forEach(([clave, [, , , opciones = []]]) => opciones.forEach(([texto, destino]) => assert.ok(claves.has(destino), `${p.clave}/${clave}: «${texto}» lleva a ${destino}`)));
    const mundo = mundoDePlantilla(p);
    assert.deepEqual(H.porCerrar(mundo.historias[0]), [], p.clave);
    assert.ok(H.cuentas(mundo.historias[0]).finales >= 3, p.clave);
    assert.equal(mundo.misiones.filter((m) => m.publica).length, 1, p.clave);
    H.colocarArbol(mundo.historias[0]);
  });
});
