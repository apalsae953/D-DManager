import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { TIPOS_NOMBRE } from '../src/datos/generadores.js';
import { DIFICULTADES, generarNombres, objetosMagicos, pnjAlAzar, proponerEncuentro, proponerRecompensa } from '../src/dominio/generadores.js';
import { calcularDificultadEncuentro } from '../src/motor/calculadoraEncuentros.js';
import { MONSTRUOS_SRD } from '../src/datos/monstruosSRD.js';
import { HERRAMIENTAS_MALDITAS } from '../src/datos/jujutsu/herramientasMalditas.js';

// Azar repetible.
const azarDe = (semilla) => () => {
  semilla = (semilla * 1103515245 + 12345) % 2147483648;
  return semilla / 2147483648;
};

test('Cada tipo de nombre da ocho distintos, bien escritos', () => {
  Object.entries(TIPOS_NOMBRE).forEach(([sistema, tipos]) =>
    tipos.forEach(([tipo]) => {
      const nombres = generarNombres({ sistema, tipo, azar: azarDe(7) });
      assert.equal(new Set(nombres).size, 8, `${sistema}/${tipo}`);
      nombres.forEach((n) => assert.doesNotMatch(n, /undefined|NaN| {2}/, n));
    })
  );
  assert.match(generarNombres({ sistema: 'dnd', tipo: 'personaje', raza: 'enano', cuantos: 1, azar: azarDe(3) })[0], /\w+ \w+/);
  assert.ok(Object.values(pnjAlAzar('jujutsu', azarDe(5))).every(Boolean));
});

test('El encuentro propuesto tiene la dificultad que se pide', () => {
  const criaturas = MONSTRUOS_SRD.map(({ id, nombre, px }) => ({ id, nombre, px }));
  for (const nivel of [1, 3, 5, 8]) {
    for (const jugadores of [2, 4, 6]) {
      for (const [dificultad] of DIFICULTADES) {
        const niveles = Array(jugadores).fill(nivel);
        for (let s = 1; s <= 8; s += 1) {
          const monstruos = proponerEncuentro({ criaturas, niveles, dificultad, azar: azarDe(s) });
          assert.ok(monstruos, `nivel ${nivel}, ${jugadores} jugadores, ${dificultad}`);
          assert.equal(calcularDificultadEncuentro({ nivelesJugadores: niveles, monstruos }).dificultad, dificultad);
          assert.ok(monstruos.reduce((n, m) => n + m.cantidad, 0) <= 8);
        }
      }
    }
  }
  assert.equal(proponerEncuentro({ criaturas: [], niveles: [1], dificultad: 'medio' }), null);
});

test('Los objetos mágicos salen del reglamento con su rareza', () => {
  const lista = objetosMagicos(JSON.parse(readFileSync(new URL('../public/normas/2024/objetos-magicos.json', import.meta.url), 'utf8')));
  assert.ok(lista.length > 230, `solo ${lista.length}`);
  const cuenta = Object.groupBy(lista, (o) => o.rareza);
  assert.deepEqual(Object.keys(cuenta).sort(), ['Común', 'Infrecuente', 'Legendario', 'Muy raro', 'Raro']);
  lista.forEach((o) => assert.ok(o.nombre && o.texto && o.clase.length < 40, `${o.nombre}: ${o.clase}`));
});

test('El botín crece con el nivel y la dificultad, y da cosas de su altura', () => {
  const dar = (sistema, nivel, dificultad, s) => proponerRecompensa({ sistema, nivel, jugadores: 4, dificultad, objetos: sistema === 'jujutsu' ? HERRAMIENTAS_MALDITAS : [{ rareza: 'Común' }, { rareza: 'Infrecuente' }, { rareza: 'Legendario' }], azar: azarDe(s) });
  assert.ok(dar('dnd', 12, 'medio', 2).cantidad > dar('dnd', 2, 'medio', 2).cantidad);
  assert.ok(dar('dnd', 2, 'mortal', 2).cantidad > dar('dnd', 2, 'facil', 2).cantidad);
  for (let s = 1; s < 30; s += 1) {
    assert.ok(dar('dnd', 2, 'mortal', s).objetos.every((o) => o.rareza !== 'Legendario'));
    assert.ok(dar('jujutsu', 1, 'mortal', s).objetos.every((o) => o.grado === 'grado-4'));
    assert.ok(dar('jujutsu', 4, 'mortal', s).objetos.length >= 1);
  }
});
