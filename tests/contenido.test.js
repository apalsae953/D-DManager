// Comprueba que los datos del juego encajan entre sí: normas, conjuros y héroes.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { VERSIONES, buscarNormas, caminoDe, extracto, hijosDe, loQueSeVe, marcar, prepararBusqueda } from '../src/dominio/normas.js';
import { montarHeroe, planAlAzar, rasgosOficiales } from '../src/dominio/heroes.js';
import { HEROES } from '../src/datos/heroes.js';
import { HEROES_JJK } from '../src/datos/jujutsu/heroes.js';
import { montarHechicero, planHechiceroAlAzar, sinEnergia } from '../src/jujutsu/motor/heroes.js';
import { normalizarHechicero } from '../src/jujutsu/hooks/useFichaHechicero.js';
import { HECHIZOS } from '../src/datos/hechizos.js';
import { conTildes } from '../src/datos/datosCreacion.js';
import { claveDe } from '../src/motor/claves.js';

const leer = (ruta) => JSON.parse(readFileSync(new URL(`../public/normas/${ruta}.json`, import.meta.url), 'utf8'));
const capitulosDe = (version) => leer(`${version}/indice`).map((c) => ({ ...c, nodos: leer(`${version}/${c.id}`) }));
const libros = Object.fromEntries(VERSIONES.map(({ clave }) => [clave, capitulosDe(clave)]));

test('cada capítulo del índice existe y está completo', () => {
  for (const [version, capitulos] of Object.entries(libros)) {
    for (const { id, nodos, nodos: { length }, ...c } of capitulos) {
      assert.equal(length, leer(`${version}/indice`).find((x) => x.id === id).nodos, `${version}/${id}`);
      assert.equal(nodos[0].n, 1, `${version}/${id} no empieza por su título`);
      assert.equal(new Set(nodos.map((n) => n.i)).size, length, `${version}/${id} repite identificadores`);
      assert.ok(c.t && c.p > 0);
      assert.ok(nodos.every((n) => n.t && n.p > 0 && Array.isArray(n.b)), `${version}/${id} tiene un apartado sin datos`);
    }
  }
});

test('el reglamento cita su procedencia y su licencia', () => {
  for (const v of VERSIONES) {
    assert.match(v.atribucion, /Wizards of the Coast/);
    assert.match(v.atribucion, /creativecommons\.org\/licenses\/by\/4\.0/);
    assert.match(v.pdf, /^https:\/\/media\.dndbeyond\.com\//);
  }
});

test('el buscador encuentra lo que se busca en una partida', () => {
  for (const [version, capitulos] of Object.entries(libros)) {
    const entradas = prepararBusqueda(capitulos);
    const primero = (consulta) => buscarNormas(entradas, consulta)[0]?.titulo.toLowerCase();
    assert.equal(primero('bola de fuego'), 'bola de fuego', version);
    assert.match(primero('concentracion'), /concentración/, version);
    assert.match(primero('ATAQUE DE OPORTUNIDAD'), /oportunidad/, version);
    assert.deepEqual(buscarNormas(entradas, 'zzzz'), []);
    assert.deepEqual(buscarNormas(entradas, ' '), []);
  }
});

test('el árbol de apartados', () => {
  const nodos = [1, 2, 3, 3, 2].map((n, i) => ({ i: String(i), n, t: `T${i}`, b: [] }));
  assert.deepEqual(hijosDe(nodos, 0), [1, 4]);
  assert.deepEqual(hijosDe(nodos, 1), [2, 3]);
  assert.deepEqual(caminoDe(nodos, 3), [0, 1]);
  assert.deepEqual(loQueSeVe(nodos, 0), { desde: 0, hasta: 5, hijos: [] });
  nodos[2].b = [['p', 'x'.repeat(13000)]];
  assert.deepEqual(loQueSeVe(nodos, 0).hijos, [1, 4]);
});

test('marcar respeta las tildes del original', () => {
  assert.deepEqual(marcar('La acción acaba', ['accion']), [{ texto: 'La ', marcado: false }, { texto: 'acción', marcado: true }, { texto: ' acaba', marcado: false }]);
  assert.equal(marcar('Ñandú y pingüino', ['pinguino']).map((t) => t.texto).join(''), 'Ñandú y pingüino');
  assert.match(extracto(`${'palabra '.repeat(40)}concentración final`, ['concentracion']), /^….*concentración final$/);
});

test('los conjuros están completos y no se repiten', () => {
  const vistos = new Set();
  for (const h of HECHIZOS) {
    assert.ok(!vistos.has(claveDe(h.nombre)), `repetido: ${h.nombre}`);
    vistos.add(claveDe(h.nombre));
    assert.ok(Number.isInteger(h.nivel) && h.nivel >= 0 && h.nivel <= 9, `nivel de ${h.nombre}`);
    assert.ok(h.clases?.length && h.descripcion, `faltan datos en ${h.nombre}`);
  }
});

test('la clase vale con tildes o sin ellas', () => {
  assert.equal(claveDe(' Clérigo '), 'clerigo');
  assert.equal(claveDe('Bárbaro'), claveDe('barbaro'));
  assert.equal(claveDe(undefined), '');
  assert.equal(conTildes('Pequeno'), 'Pequeño');
  assert.equal(conTildes('Mediano'), 'Mediano');
});

const contador = () => { let n = 0; return () => `o${(n += 1)}`; };
const comprobarHeroe = (f, { sinEnergia = false } = {}) => {
  for (const [clave, { base }] of Object.entries(f.caracteristicas)) {
    if (clave === 'em' && sinEnergia) assert.equal(base, 0, `${f.nombre} no debería tener energía maldita`);
    else assert.ok(base >= 3 && base <= (sinEnergia ? 25 : 20), `${f.nombre}: ${clave} ${base}`);
  }
  const { competente, pericia } = f.competencias_habilidad;
  assert.equal(new Set(competente).size, competente.length, `${f.nombre} repite habilidades`);
  assert.ok(pericia.every((h) => competente.includes(h)), `${f.nombre}: pericia sin competencia`);
  assert.equal(f.competencias_salvacion.length, 2, `${f.nombre}: salvaciones`);
  assert.ok(f.equipo.every((o) => o.nombre && o.id_instancia), `${f.nombre}: objeto sin nombre`);
};

test('los héroes de D&D: hechos y al azar', () => {
  assert.equal(new Set(HEROES.map((h) => h.clase)).size, 12);
  const planes = [...HEROES, ...Array.from({ length: 600 }, (_, i) => planAlAzar({ tirarDados: i % 2 === 0 }))];
  for (const plan of planes) {
    const f = montarHeroe(plan, contador());
    comprobarHeroe(f);
    for (const c of f.hechizos) assert.ok(c.nivel <= 1 && c.descripcion, `${f.clase}: ${c.nombre}`);
  }
});

test('los rasgos de cada héroe salen del reglamento', async () => {
  for (const heroe of HEROES) {
    const { raciales, clase } = await rasgosOficiales(heroe, async (capitulo) => leer(`2014/${capitulo}`));
    assert.ok(raciales.length && clase.length, heroe.nombre);
    assert.ok([...raciales, ...clase].every((r) => r.titulo && r.descripcion.length > 20), heroe.nombre);
  }
});

test('los hechiceros de Jujutsu: hechos y al azar', () => {
  const planes = [...HEROES_JJK, ...Array.from({ length: 600 }, (_, i) => planHechiceroAlAzar({ tirarDados: i % 2 === 0 }))];
  for (const plan of planes) {
    const f = normalizarHechicero(montarHechicero(plan, contador()));
    assert.equal(f.sistema, 'jujutsu');
    comprobarHeroe({ ...f, equipo: [] }, { sinEnergia: sinEnergia(plan.clase) });
  }
});
