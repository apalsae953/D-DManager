import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import test from 'node:test';
import { criaturasDnd } from '../src/components/panel-master/criaturasDnd.js';
import { COLABORACION, COLABORACIONES, GRUPOS } from '../src/datos/bichopedia/colaboraciones.js';
import { ORDENES, PROCEDENCIAS, VEREDICTOS, agrupar, cargarCatalogo, comoDeDuro, cromosDeMesa, enPies, fichaDe, filtrarCromos, peleaJusta, tramoDe } from '../src/dominio/bichopedia.js';
import { conFichada, esDeBichopedia, leerFichadas } from '../src/dominio/fichadas.js';
import { mediaDe } from '../src/dominio/fichaCompacta.js';

const TIPOS = ['aberracion', 'bestia', 'celestial', 'cieno', 'constructo', 'dragon', 'elemental', 'gigante', 'hada', 'humanoide', 'infernal', 'monstruosidad', 'no-muerto', 'planta'];
const TAMANOS = ['Diminuto', 'Pequeño', 'Mediano', 'Grande', 'Enorme', 'Gargantuesco'];
const leerCapitulo = async (ruta) => JSON.parse(readFileSync(`public/normas/${ruta}.json`, 'utf8'));
const { cromos, porId } = await cargarCatalogo();
const buscar = (id) => porId.get(id) || assert.fail(`no está ${id}`);

test('cada criatura tiene su cromo completo y su colaboración', () => {
  assert.ok(cromos.length > 550, `${cromos.length} criaturas`);
  assert.equal(porId.size, cromos.length, 'hay ids repetidos');
  for (const c of cromos) {
    assert.ok(COLABORACION[c.colab], c.id);
    assert.ok(esDeBichopedia(c.id), c.id);
    assert.ok(TIPOS.includes(c.tipo), `${c.id}: tipo ${c.tipo}`);
    assert.ok(TAMANOS.includes(c.tamano), `${c.id}: tamaño ${c.tamano}`);
    assert.ok(Number.isFinite(c.nd) && c.nd >= 0 && c.nd <= 30, `${c.id}: desafío ${c.nd}`);
    assert.ok(c.ca >= 5 && c.ca <= 30 && c.pv >= 1 && c.des >= 1, `${c.id}: cifras`);
    assert.ok(c.nombre && c.silueta && c.chiste && c.consejo && PROCEDENCIAS[c.ficha], `${c.id}: textos`);
  }
});

test('todas las colaboraciones tienen criaturas, grupo y explicación', () => {
  const grupos = GRUPOS.map((g) => g.clave);
  for (const c of COLABORACIONES) {
    assert.ok(grupos.includes(c.grupo) && c.texto && c.de && c.libro && /^#[0-9a-f]{6}$/.test(c.color), c.clave);
    if (c.clave !== 'propias') assert.ok(cromos.some((x) => x.colab === c.clave), `${c.clave} no tiene ninguna`);
  }
});

test('las fichas salen enteras, cuadran y no dejan nada a medio escribir', async () => {
  const capitulos = new Map();
  const leer = async (ruta) => capitulos.get(ruta) || capitulos.set(ruta, await leerCapitulo(ruta)).get(ruta);
  for (const cromo of cromos) {
    const f = await fichaDe(cromo, leer);
    assert.equal(f.id, cromo.id);
    assert.equal(f.nivel_desafio, cromo.nd, cromo.id);
    assert.equal(f.puntos_vida.promedio, cromo.pv, cromo.id);
    assert.ok(f.acciones.length + f.reacciones.length, `${cromo.id} no hace nada`);
    assert.equal(Object.keys(f.caracteristicas).length, 6, cromo.id);
    assert.doesNotMatch(JSON.stringify([f, cromo]), /NaN|undefined|\{cd|\{d |\[object|\{\d+d/, cromo.id);
    if (cromo.capitulo) continue;
    if (!['jujutsu', 'tierramedia'].includes(cromo.colab)) assert.equal(mediaDe(f.puntos_vida.formula), f.puntos_vida.promedio, cromo.id);
    for (const x of [...f.acciones, ...f.reacciones, ...f.acciones_legendarias, ...f.habilidades_especiales]) assert.ok(x.nombre && x.descripcion, `${cromo.id}: ${x.nombre}`);
    assert.ok(Object.values(f.velocidad).every(Number.isFinite), `${cromo.id}: velocidad`);
  }
});

test('las cifras oficiales son las publicadas', async () => {
  const creeper = await fichaDe(buscar('minecraft:creeper'));
  assert.deepEqual([creeper.nivel_desafio, creeper.clase_armadura.valor, creeper.puntos_vida.promedio, creeper.px], [0.5, 12, 19, 100]);
  assert.match(creeper.acciones.find((a) => a.nombre === 'Destrucción').descripcion, /14 \(4d6\)/);
  const dragon = await fichaDe(buscar('minecraft:ender-dragon'));
  assert.deepEqual([dragon.nivel_desafio, dragon.clase_armadura.valor, dragon.puntos_vida.promedio, dragon.salvaciones.con], [19, 22, 350, 13]);
  assert.match(dragon.acciones.find((a) => a.nombre === 'Mordisco').descripcion, /\+14 a impactar, alcance 15 pies\. Impacto: 18 \(3d6\+8\) de daño perforante y 7 \(2d6\) de daño necrótico/);
  const demodragon = await fichaDe(buscar('stranger:demodragon'));
  assert.deepEqual([demodragon.nivel_desafio, demodragon.clase_armadura.valor, demodragon.puntos_vida.promedio], [5, 16, 102]);
});

test('se busca, se filtra y se ordena', () => {
  assert.ok(filtrarCromos(cromos, { texto: 'pepinillo' }).length >= 1);
  assert.ok(filtrarCromos(cromos, { texto: 'minecraft' }).every((c) => c.colab === 'minecraft'));
  assert.ok(filtrarCromos(cromos, { grupo: 'comunidad' }).every((c) => COLABORACION[c.colab].grupo === 'comunidad'));
  assert.ok(filtrarCromos(cromos, { tramo: 'fichas' }).every((c) => c.nd >= 20));
  for (const { clave } of ORDENES) {
    const grupos = agrupar(cromos, clave);
    assert.equal(grupos.reduce((n, g) => n + g.cromos.length, 0), cromos.length, clave);
    assert.equal(new Set(grupos.map((g) => g.clave)).size, grupos.length, `${clave}: grupos partidos`);
  }
  const nds = agrupar(cromos, 'fuerza-desc').flatMap((g) => g.cromos.map((c) => c.nd));
  assert.deepEqual(nds, [...nds].sort((a, b) => b - a));
  assert.equal(tramoDe(0.125).clave, 'merienda');
  assert.equal(tramoDe(30).clave, 'fichas');
});

test('una criatura fichada en la campaña vale para la iniciativa', () => {
  const creeper = buscar('minecraft:creeper');
  const lista = conFichada(conFichada([], creeper), creeper);
  assert.equal(lista.length, 1, 'no se ficha dos veces');
  assert.deepEqual(leerFichadas(JSON.parse(JSON.stringify(lista))), lista);
  const [c] = criaturasDnd(lista, 'yo');
  assert.deepEqual([c.nombre, c.vida, c.armadura, c.desafio, c.extra.monstruo_id, c.propia], ['Creeper', 19, 12, 0.5, 'minecraft:creeper', false]);
  assert.deepEqual(leerFichadas('nada'), []);
  assert.deepEqual(leerFichadas([null, 3, { id: 'x' }]), []);
});

test('las de la mesa entran con su procedencia y las del reglamento no se repiten', () => {
  const [mia, ...resto] = cromosDeMesa([{ id: 'u1', propietario_id: 'yo', nombre: 'Bicho', tipo: 'bestia', nivel_desafio: '2' }, { id: 'srd', nombre: 'Goblin', es_srd: true }]);
  assert.equal(resto.length, 0);
  assert.deepEqual([mia.colab, mia.nd, mia.pv], ['propias', 2, 1]);
});

test('cada silueta está en el dibujo y la licencia abierta va incluida', () => {
  const dibujo = readFileSync('public/bichopedia/siluetas.svg', 'utf8');
  const hay = new Set([...dibujo.matchAll(/<symbol id="([^"]+)"/g)].map(([, id]) => id));
  for (const c of cromos) assert.ok(hay.has(c.silueta), `${c.id}: falta ${c.silueta}`);
  for (const c of COLABORACIONES) assert.ok(hay.has(c.icono), `${c.clave}: falta ${c.icono}`);
  assert.ok(existsSync('public/licencias/ogl-1.0a.txt'));
});

test('las del reglamento se encuentran por su nombre en inglés y miden en pies', async () => {
  assert.deepEqual(filtrarCromos(cromos, { texto: 'owlbear' }).map((c) => c.nombre), ['Oso lechuza']);
  assert.ok(cromos.filter((c) => c.colab === 'clasico').every((c) => c.original));
  assert.equal(enPies('alcance 24/96 m, línea de 18 m por 1,5 m'), 'alcance 80/320 pies, línea de 60 pies por 5 pies');
  assert.equal(enPies('a 1,5 km durante 1 minuto'), 'a 1,5 km durante 1 minuto');
  const tarasca = await fichaDe(buscar('clasico:tarasca'), leerCapitulo);
  assert.match(JSON.stringify(tarasca), /alcance 30 pies/);
  assert.doesNotMatch(JSON.stringify(tarasca), /\d m[ .,;)]/);
});

test('el veredicto coincide con la calculadora y propone una pelea justa', () => {
  const grupo = { heroes: 4, nivel: 5 };
  assert.equal(comoDeDuro({ px: 10, ...grupo }), 'trivial');
  assert.equal(comoDeDuro({ px: 25000, ...grupo }), 'mortal');
  // Lo propuesto sale justo, y con uno más deja de serlo.
  const { cuantos } = peleaJusta({ px: 450, ...grupo });
  assert.equal(comoDeDuro({ px: 450, cuantos, ...grupo }), 'medio');
  assert.notEqual(comoDeDuro({ px: 450, cuantos: cuantos + 1, ...grupo }), 'medio');
  // Si uno solo ya es demasiado, dice a qué nivel dejaría de serlo.
  const { nivel } = peleaJusta({ px: 5000, ...grupo });
  assert.ok(nivel > 5 && ['trivial', 'facil', 'medio'].includes(comoDeDuro({ px: 5000, heroes: 4, nivel })));
  assert.equal(peleaJusta({ px: 155000, ...grupo }), null);
  assert.equal(peleaJusta({ px: 0, ...grupo }), null);
  Object.keys(VEREDICTOS).forEach((v) => assert.ok(VEREDICTOS[v].etiqueta && VEREDICTOS[v].texto));
});

test('una campaña importada conserva sus fichadas, y solo con la forma justa', async () => {
  const { leerCampana } = await import('../src/dominio/campanaNueva.js');
  const { porId } = await cargarCatalogo();
  const fichados = conFichada([], { ...porId.get('minecraft:creeper'), iniciativa: 7 });
  const campana = leerCampana({ nombre: 'Cubos', bitacora: { fichados: [...fichados, { id: 'x' }, null] } });
  assert.deepEqual(campana.bitacora.fichados, fichados);
  const [criatura] = criaturasDnd(campana.bitacora.fichados);
  assert.equal(criatura.iniciativa, 7);
  assert.ok(criatura.fichada && criatura.detalle.includes('Minecraft'));
  assert.equal('fichados' in leerCampana({ nombre: 'Sin bichos' }).bitacora, false);
});
