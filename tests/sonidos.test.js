import test from 'node:test';
import assert from 'node:assert/strict';
import { ambienteDe, aReloj, deReloj, esAudio, nombreDeSonido, pesoLegible, salidaDe, segundoDe, sonidoDeMesa } from '../src/dominio/sonidos.js';

const lluvia = { id: 'aa', nombre: 'Lluvia fina' };
const arpa = { id: 'bb', nombre: 'Canción del arpa' };

test('el nombre sale del archivo, limpio y corto', () => {
  assert.equal(nombreDeSonido('Lluvia_en__el bosque.mp3'), 'Lluvia en el bosque');
  assert.equal(nombreDeSonido('Vol. 2 - Taberna.final.ogg'), 'Vol. 2 - Taberna.final');
  assert.equal(nombreDeSonido('.mp3'), 'Sonido sin nombre');
  assert.equal(nombreDeSonido(`${'a'.repeat(200)}.wav`).length, 60);
});

test('solo se admiten audios, aunque el móvil no diga el tipo', () => {
  assert.ok(esAudio({ type: 'audio/mpeg', name: 'x' }));
  assert.ok(esAudio({ type: '', name: 'nota.OPUS' }));
  assert.ok(!esAudio({ type: 'image/png', name: 'mapa.png' }));
  assert.ok(!esAudio({}));
});

test('a cada jugador le suena el mismo audio por huella o, si no, por nombre', () => {
  const mesa = ambienteDe(arpa);
  assert.deepEqual(mesa, { clave: 'propio', huella: 'bb', nombre: 'Canción del arpa' });
  assert.equal(sonidoDeMesa(mesa, [lluvia, { ...arpa, nombre: 'Otro nombre' }]).id, 'bb');
  assert.equal(sonidoDeMesa(mesa, [lluvia, { id: 'cc', nombre: 'cancion del ARPA' }]).id, 'cc');
  assert.equal(sonidoDeMesa(mesa, [lluvia]), null);
});

test('un ambiente de la casa o ninguno no buscan archivo', () => {
  assert.equal(sonidoDeMesa({ clave: 'taberna' }, [lluvia]), null);
  assert.equal(sonidoDeMesa(null, [lluvia]), null);
  assert.equal(sonidoDeMesa({ clave: 'propio' }, [{ id: 'dd', nombre: '' }]), null);
});

test('el peso se lee de un vistazo', () => {
  assert.equal(pesoLegible(300), '1 kB');
  assert.equal(pesoLegible(3.44 * 1048576), '3,4 MB');
  assert.equal(pesoLegible(57.2 * 1048576), '57 MB');
});

test('en todos los aparatos va por el mismo segundo', () => {
  const desde = salidaDe(30, 0, 1000);
  assert.equal(segundoDe(desde, 200, 1000), 30);
  assert.equal(segundoDe(desde, 200, 61000), 90);
  assert.equal(segundoDe(desde, 200, 201000), 30, 'al acabar da la vuelta');
  assert.equal(segundoDe(desde, 200, 0), 30, 'un reloj atrasado no lo manda atrás');
  assert.equal(segundoDe(null, 200), 0);
  assert.equal(segundoDe(desde, NaN, 11000), 40, 'sin saber aún cuánto dura');
});

test('si empieza en otro minuto, cada vuelta empieza ahí', () => {
  const desde = salidaDe(80, 80, 0);
  assert.equal(segundoDe(desde, 100, 10000), 90);
  assert.equal(segundoDe(desde, 100, 25000), 85);
  assert.equal(segundoDe(salidaDe(10, 500, 0), 100, 95000), 5, 'un comienzo más allá del final no cuenta');
});

test('el minuto se escribe como salga', () => {
  assert.equal(aReloj(65.9), '1:05');
  assert.equal(aReloj(3725), '1:02:05');
  assert.equal(aReloj(NaN), '0:00');
  assert.equal(deReloj('1:30'), 90);
  assert.equal(deReloj(' 1.30 '), 90);
  assert.equal(deReloj('2'), 120);
  assert.equal(deReloj('1:02:05'), 3725);
  for (const raro of ['', 'hola', '1:75', '-3', '1:2:3:4']) assert.equal(deReloj(raro), null, raro);
});
