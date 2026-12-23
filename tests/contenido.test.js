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
import { conTildes, HABILIDADES_INFO, TAMANOS_CRIATURA, TIPOS_CRIATURA } from '../src/datos/datosCreacion.js';
import { criaturaDeNorma, esCriatura } from '../src/dominio/criaturaNormas.js';
import { TablasEncuentro } from '../src/motor/index.js';
import { claveDe } from '../src/motor/claves.js';
import { EQUIPO } from '../src/datos/equipo.js';
import { CONTENIDO_PAQUETES } from '../src/datos/paquetes.js';
import { juntarObjetos, objetosIniciales } from '../src/dominio/heroes.js';
import { HERRAMIENTAS_MALDITAS } from '../src/datos/jujutsu/herramientasMalditas.js';
import { ARMADURAS, ARMAS, CIFRAS_HERRAMIENTAS, COMPETENCIA_ARMAS, PAQUETES } from '../src/datos/jujutsu/equipo.js';
import { aumentosDeRaza, competenciasDeClase, conjurosPorElegir, conjurosQueFaltan, cosasDeOpcion, DATOS_INICIALES, fichaDelCreador, rasgosDeNivel1, rasgosDeOrigen, repartirEstandar } from '../src/dominio/creador.js';
import { CLASES, RAZAS } from '../src/datos/datosCreacion.js';
import { EQUIPO_INICIAL } from '../src/datos/equipoInicial.js';
import { recalcularPersonaje } from '../src/motor/index.js';
import { CLASES_HEROE_JJK } from '../src/datos/jujutsu/heroes.js';
import { ataquesDeArmas, cifrasDeHerramienta } from '../src/jujutsu/motor/armas.js';
import { cosasDePaquete, equipoInicial, OBJETOS } from '../src/jujutsu/motor/equipo.js';
import { calcularClaseArmaduraJJK, recalcularHechicero } from '../src/jujutsu/motor/hechicero.js';
import { crearHechiceroPorDefecto } from '../src/jujutsu/hooks/useFichaHechicero.js';
import { TECNICAS_INNATAS } from '../src/datos/jujutsu/tecnicasInnatas.js';
import {
  completarRasgo, dadosConNumeros, habilidadesDeTrasfondo, hacerPropia, leerCoste, leerTecnica, nivelesDeTecnica, prepararTecnica, rasgoNuevo, repasarTecnica, tecnicaNueva, usosMaximos,
} from '../src/jujutsu/motor/propias.js';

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

test('cada paquete se abre en cosas que están en el catálogo', () => {
  const nombres = new Set(EQUIPO.map((e) => e.nombre));
  for (const { nombre } of EQUIPO.filter((e) => e.tipo === 'Paquete')) {
    assert.ok(CONTENIDO_PAQUETES[nombre]?.length, `${nombre} está vacío`);
    for (const [cosa] of CONTENIDO_PAQUETES[nombre]) assert.ok(nombres.has(cosa), `${nombre}: falta ${cosa}`);
  }
  const cosas = objetosIniciales(['Paquete de ladrón'], () => 'x');
  assert.ok(!cosas.some((o) => o.tipo === 'Paquete'));
  assert.deepEqual([cosas.find((o) => o.nombre === 'Piquetas de hierro').cantidad, cosas.find((o) => o.nombre === 'Vela').cantidad], [10, 5]);
  assert.equal(juntarObjetos(cosas, cosas).length, cosas.length);
});

test('toda arma maldita tiene su daño, y su bonificador es el del texto', () => {
  const claves = new Set(HERRAMIENTAS_MALDITAS.map((h) => h.clave));
  assert.equal(claves.size, HERRAMIENTAS_MALDITAS.length);
  for (const clave of Object.keys(CIFRAS_HERRAMIENTAS)) assert.ok(claves.has(clave), `sobra ${clave}`);
  for (const h of HERRAMIENTAS_MALDITAS.filter((x) => x.categoria === 'Weapon')) {
    const c = cifrasDeHerramienta(h);
    assert.ok(c?.arma?.danio || c?.elegir, `${h.etiqueta} no tiene daño`);
    const bono = Number(h.texto.match(/\+(\d) a las tiradas de ataque y daño|Guerra \+(\d)/)?.slice(1).find(Boolean) || 0);
    if (h.clave !== 'chains-of-heaven-grado-especial') assert.equal(c.bono || 0, bono, h.etiqueta);
  }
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
    assert.ok(ataquesDeArmas(f).length > 0 && ataquesDeArmas(f).every((a) => a.competente), `${plan.clase} no sabe usar sus armas`);
    assert.ok(f.equipo.every((o) => !/^paquete/i.test(o.nombre)), 'un paquete se ha quedado cerrado');
  }
});

test('todas las criaturas del reglamento pasan enteras al bestiario', () => {
  const capitulos = ['2024/animales', '2024/monstruos-de-la-a-a-la-z', '2014/monstruos', '2014/apendice-mm-a-criaturas-diversas', '2014/apendice-mm-b-personajes-no-jugadores'];
  const nodos = capitulos.flatMap((c) => leer(c).filter(esCriatura).map((nodo) => [c, nodo]));
  assert.equal(nodos.length, 647);
  const habilidades = new Set(HABILIDADES_INFO.map((h) => h.clave));
  for (const [capitulo, nodo] of nodos) {
    const c = criaturaDeNorma(nodo);
    const donde = `${capitulo}: ${nodo.t}`;
    assert.ok(TIPOS_CRIATURA.includes(c.tipo) && TAMANOS_CRIATURA.includes(c.tamano), `${donde}: ${c.tipo}, ${c.tamano}`);
    assert.deepEqual(Object.keys(c.caracteristicas), ['fue', 'des', 'con', 'int', 'sab', 'car'], donde);
    assert.ok(c.puntos_vida.promedio > 0 && c.clase_armadura.valor > 0 && 'caminar' in c.velocidad, donde);
    assert.ok(Object.values(c.velocidad).every((v) => v % 5 === 0), `${donde}: ${JSON.stringify(c.velocidad)}`);
    assert.ok(Object.keys(c.habilidades).every((h) => habilidades.has(h)), `${donde}: ${Object.keys(c.habilidades)}`);
    // Al Archimago de 2024 el documento le pone 8000 PX en vez de 8400: se respeta.
    if (c.nivel_desafio >= 1 && c.px !== 8000) assert.equal(c.px, TablasEncuentro.PX_POR_NIVEL_DESAFIO[c.nivel_desafio], donde);
    for (const x of [...c.habilidades_especiales, ...c.acciones, ...c.reacciones, ...c.acciones_legendarias]) assert.ok(x.nombre && x.descripcion && !/[<>]/.test(x.nombre + x.descripcion), `${donde}: ${x.nombre}`);
  }
  const liche = criaturaDeNorma(nodos.find(([c, n]) => c.startsWith('2024') && n.t === 'Liche')[1]);
  assert.deepEqual(liche.salvaciones, { des: 10, con: 10, int: 12, sab: 9 });
  assert.deepEqual([liche.nivel_desafio, liche.px, liche.inmunidades_dano, liche.inmunidades_condicion.length], [21, 33000, ['necrótico', 'veneno'], 5]);
  assert.match(liche.acciones.at(-1).descripcion, /A voluntad: .*\n2\/día/);
  const jabali = criaturaDeNorma(nodos.find(([c, n]) => c.startsWith('2014') && n.t === 'Hombre jabalí')[1]);
  assert.deepEqual(jabali.velocidad, { caminar: 30, 'caminar en forma de jabalí': 40 });
});

test('los paquetes y el equipo de partida de Jujutsu existen en el catálogo', () => {
  for (const p of PAQUETES) {
    const { equipo, herramientas } = cosasDePaquete(p);
    assert.equal(equipo.length, p.contenido.length, p.etiqueta);
    assert.equal(herramientas.length, p.herramienta ? 1 : 0, `${p.etiqueta}: falta su herramienta maldita`);
  }
  const conocidos = new Set([...ARMAS, ...ARMADURAS, ...PAQUETES].map((x) => x.etiqueta).concat(OBJETOS.map((o) => o.nombre)));
  assert.deepEqual(Object.keys(COMPETENCIA_ARMAS).sort(), Object.keys(CLASES_HEROE_JJK).sort());
  for (const { equipo } of Object.values(CLASES_HEROE_JJK)) {
    for (const nombre of equipo) assert.ok(conocidos.has(nombre) || conocidos.has(nombre.replace(/ \(\d+\)$/, '')) || nombre === 'Manual de técnicas', nombre);
  }
  assert.equal(equipoInicial(['Jabalina (4)'], contador()).equipo[0].cantidad, 4);
});

test('equipar un arma de Jujutsu da su ataque y su defensa', () => {
  const ficha = (clase_jjk, equipo, herramientas = [], ataques = []) => ({
    clase_jjk, ataques,
    caracteristicas: { fue: { base: 12 }, des: { base: 16 }, con: { base: 10 } },
    equipo: equipo.map((nombre, i) => ({ id: `e${i}`, nombre, tipo: 'Arma', equipado: true })),
    herramientas: herramientas.map((h, i) => ({ id: `h${i}`, equipada: true, ...h })),
  });
  const [katana, rifle, daga] = ataquesDeArmas(ficha('strategist', ['Katana', 'Rifle', 'Daga']));
  assert.deepEqual([katana.caracteristica, katana.competente, katana.danio, katana.dosManos], ['fue', false, '2d4', '1d10']);
  assert.deepEqual([rifle.caracteristica, rifle.alcance], ['des', 'distancia']);
  assert.deepEqual([daga.caracteristica, daga.competente], ['des', true]);
  // El explorador usa Destreza con las armas sencillas; el guerrero, no.
  assert.equal(ataquesDeArmas(ficha('scout', ['Maza']))[0].caracteristica, 'des');
  assert.equal(ataquesDeArmas(ficha('warrior', ['Maza']))[0].caracteristica, 'fue');
  // Un ataque escrito a mano con el mismo nombre manda.
  assert.equal(ataquesDeArmas(ficha('warrior', ['Maza'], [], [{ nombre: 'maza' }])).length, 0);
  const saturada = ataquesDeArmas(ficha('warrior', [], [{ nombre: 'X', clave: 'saturated-weapon-grado-3', arma: 'Longsword' }]))[0];
  assert.deepEqual([saturada.danio, saturada.dosManos], ['1d8 + 1d6', '1d10 + 1d6']);
  assert.equal(ataquesDeArmas(ficha('warrior', [], [{ nombre: 'X', clave: 'saturated-weapon-grado-3' }])).length, 0);

  const ca = (...datos) => calcularClaseArmaduraJJK(ficha(...datos)).valor;
  assert.equal(ca('strategist', []), 13);
  assert.equal(ca('strategist', ['Tonfa', 'Abanico de guerra']), 14, 'la defensiva solo cuenta una vez');
  assert.equal(ca('strategist', [], [{ clave: 'cursed-tattoo-grado-2' }]), 18);
  assert.equal(ca('strategist', [], [{ clave: 'cursewrought-armor-grado-2' }, { clave: 'spiked-shield-grado-3' }]), 16);
});

test('el creador de D&D explica cada raza y cada clase con el reglamento', () => {
  const razas = leer('2014/razas');
  for (const raza of RAZAS) {
    const rasgos = rasgosDeOrigen(razas, raza, raza.subrazas[0] || '');
    assert.ok(rasgos.length >= 2 && rasgos.every((r) => r.titulo && r.descripcion), raza.nombre);
  }
  for (const clase of CLASES) {
    const nodos = leer(`2014/${clase.clave}`);
    const rasgos = rasgosDeNivel1(nodos);
    assert.ok(rasgos.length >= 1 && rasgos.every((r) => r.descripcion), clase.nombre);
    assert.deepEqual(competenciasDeClase(nodos).map(([que]) => que), ['Armadura', 'Armas', 'Herramientas', 'Tiradas de salvación', 'Habilidades'], clase.nombre);
    const { elecciones, fijo } = EQUIPO_INICIAL[clase.clave];
    for (const nombres of [fijo, ...elecciones.flatMap((e) => e.opciones.map((o) => o.objetos))]) for (const cosa of cosasDeOpcion(nombres)) assert.ok(cosa.nombre, clase.nombre);
  }
});

test('la ficha del creador de D&D sale con sus cuentas hechas', () => {
  const de = (clave, lista) => lista.find((x) => x.clave === clave);
  assert.deepEqual(aumentosDeRaza('elfo', 'Alto Elfo'), { des: 2, int: 1 });
  assert.deepEqual(aumentosDeRaza('elfo', 'Drow'), { des: 2 }, 'una subraza que no está en el SRD no inventa su aumento');
  assert.deepEqual(aumentosDeRaza('semielfo', '', ['fue', 'con', 'sab']), { car: 2, fue: 1, con: 1 });
  assert.deepEqual(aumentosDeRaza('raza_propia', ''), {});

  const [raza, clase] = [de('enano', RAZAS), de('guerrero', CLASES)];
  const datos = { ...DATOS_INICIALES, nombre: ' Brom ', raza: raza.nombre, subraza: 'Enano de las Colinas', caracteristicas: repartirEstandar(clase), habilidadesClase: ['percepcion', 'atletismo'] };
  let n = 0;
  const ficha = fichaDelCreador(datos, raza, clase, () => `id-${++n}`);
  assert.equal(ficha.nombre, 'Brom');
  assert.equal(ficha.caracteristicas.con.base, datos.caracteristicas.con + 2);
  assert.equal(new Set(ficha.competencias_habilidad.competente).size, ficha.competencias_habilidad.competente.length);
  assert.equal(new Set(ficha.equipo.map((o) => o.id_instancia)).size, ficha.equipo.length);
  const { puntosVida, claseArmadura } = recalcularPersonaje({ ...ficha, dado_golpe_personalizado: clase.dadoGolpe });
  assert.equal(puntosVida.maximo, 10 + Math.floor((ficha.caracteristicas.con.base - 10) / 2) + 1, 'dureza enana');
  assert.ok(claseArmadura.valor >= 16, 'lleva puesta la armadura de partida');

  const propia = { clave: 'clase_propia', nombre: 'Titiritero', dadoGolpe: 8 };
  assert.deepEqual(fichaDelCreador({ ...datos, clase: 'Titiritero' }, { clave: 'raza_propia' }, propia, () => 'x').equipo, []);
});

test('el creador de D&D da a elegir subclase y conjuros según la clase', () => {
  const de = (nombre, lista) => lista.find((x) => x.nombre === nombre);
  const crear = (nombreRaza, nombreClase, mas = {}) => {
    const [raza, clase] = [de(nombreRaza, RAZAS), de(nombreClase, CLASES)];
    const datos = { ...DATOS_INICIALES, nombre: 'X', raza: raza.nombre, subraza: raza.subrazas[0] || '', clase: clase.nombre, caracteristicas: repartirEstandar(clase), ...mas };
    const ficha = fichaDelCreador(datos, raza, clase, () => 'x');
    const valores = Object.fromEntries(Object.entries(ficha.caracteristicas).map(([c, v]) => [c, v.base]));
    const grupos = conjurosPorElegir(datos, raza, clase, valores);
    return { ficha, grupos: grupos.map((g) => [g.campo, g.cuantos]), faltan: conjurosQueFaltan(grupos, datos), opciones: grupos.map((g) => g.opciones.map((h) => h.nombre)) };
  };
  // Lo de cada clase a nivel 1, según el SRD 5.1. Humano: +1 a todo (15 + 1 = +3).
  const esperado = { Bardo: [2, 4], Brujo: [2, 2], Clérigo: [3, 4], Druida: [2, 4], Hechicero: [4, 2], Mago: [3, 6] };
  for (const clase of CLASES) assert.deepEqual(crear('Humano', clase.nombre).grupos.map(([, n]) => n), esperado[clase.nombre] || [], clase.nombre);

  const vida = crear('Humano', 'Clérigo', { subclase: 'Dominio de la Vida' });
  assert.equal(vida.ficha.subclase, 'dominio de la vida');
  assert.deepEqual(vida.ficha.hechizos.map((h) => [h.nombre, h.preparado]), [['Bendición', true], ['Curar Heridas', true]]);
  assert.ok(!vida.opciones[1].includes('Bendición'), 'los que da el dominio no se eligen');
  assert.deepEqual(crear('Humano', 'Clérigo', { subclase: 'Dominio de la Luz' }).ficha.hechizos, []);
  assert.equal(crear('Humano', 'Guerrero', { subclase: 'Campeón' }).ficha.subclase, '', 'a nivel 1 un guerrero aún no la tiene');
  assert.equal(crear('Humano', 'Hechicero', { subclase: 'Linaje Dracónico' }).ficha.puntos_vida.extra_por_nivel, 1);

  const libro = crear('Humano', 'Mago').opciones[1].slice(0, 6);
  const mago = crear('Humano', 'Mago', { conjuros: libro, trucos: ['Luz', 'No existe'] });
  assert.equal(mago.faltan, 2);
  assert.deepEqual(mago.ficha.hechizos.map((h) => h.preparado), [false, true, true, true, true, false, false]);
  assert.ok(mago.ficha.hechizos.every((h) => h.descripcion));
  assert.deepEqual(crear('Tiefling', 'Guerrero').ficha.hechizos.map((h) => h.nombre), ['Taumaturgia']);
});

test('un alto elfo elige además un truco de mago', () => {
  const [raza, clase] = [RAZAS.find((r) => r.clave === 'elfo'), CLASES.find((c) => c.clave === 'guerrero')];
  const con = (subraza) => conjurosPorElegir({ ...DATOS_INICIALES, raza: raza.nombre, subraza }, raza, clase, { int: 10 }).map((g) => [g.campo, g.cuantos]);
  assert.deepEqual(con('Alto Elfo'), [['trucosRaza', 1]]);
  assert.deepEqual(con('Drow'), []);
});

// --- Lo que se inventa cada mesa de Jujutsu ---------------------------------

const hechicero = (cambios, puntuaciones = {}) => {
  const base = crearHechiceroPorDefecto();
  const puestas = Object.fromEntries(Object.entries(puntuaciones).map(([k, base_]) => [k, { base: base_, anulacion: null }]));
  return normalizarHechicero({ ...base, ...cambios, caracteristicas: { ...base.caracteristicas, ...puestas } });
};

test('la vida y la energía salen de la clase de Jujutsu, no de su tocaya de D&D', () => {
  // «Explorador» es d10 en 5e y d8 aquí.
  const explorador = recalcularHechicero(hechicero({ clase_jjk: 'scout', nivel: 5 }, { con: 14, em: 16 }));
  assert.equal(explorador.puntosVida.maximo, 10 + 4 * 7);
  assert.equal(explorador.energiaMaldita.maximo, 8);
  assert.equal(recalcularHechicero(hechicero({ clase_jjk: 'strategist', nivel: 5 }, { em: 16 })).energiaMaldita.maximo, 13);
});

test('raza, clase y trasfondo propios cuentan en la ficha', () => {
  const propio = hechicero(
    {
      nivel: 3,
      raza_jjk: 'propia', raza_propia: { nombre: 'Muñeco de feria', rasgos: 'Relleno de paja\nNo duerme' },
      // Un nombre que en 5e lleva un d12: manda lo que diga la clase propia.
      clase_jjk: 'propia', clase_propia: { nombre: 'Bárbaro', dadoGolpe: 6, formulaEM: 'nivel-mod-comp', salvaciones: ['fue', 'car'], defensa: 'con', armas: ['sencilla', 'marcial'] },
      trasfondo_jjk: 'propia', trasfondo_propio: { nombre: 'Feriante', habilidades: ['sigilo', 'engano'] },
    },
    { des: 14, con: 16, em: 14 },
  );
  const d = recalcularHechicero(propio);
  assert.equal(propio.raza, 'Muñeco de feria');
  assert.equal(propio.clase, 'Bárbaro');
  assert.equal(d.puntosVida.maximo, 9 + 2 * 7);
  assert.equal(d.energiaMaldita.maximo, 3 + 2 + 2);
  assert.equal(d.claseArmadura.valor, 10 + 2 + 3);
  assert.deepEqual(habilidadesDeTrasfondo(propio), ['sigilo', 'engano']);
});

test('un arma diseñada en la mesa ataca con sus cifras', () => {
  const arma = { id: 'a', nombre: 'Velo Lunar', arma: 'propia', bono: 1, equipada: true, arma_propia: { danio: '1d8', dosManos: '1d10', tipo: 'cortante', caracteristica: 'des', alcance: 'cuerpo', competente: true } };
  const [ataque] = ataquesDeArmas(hechicero({ clase_jjk: 'scout', herramientas: [arma] }, { fue: 18, des: 16 }));
  assert.deepEqual([ataque.nombre, ataque.danio, ataque.dosManos, ataque.caracteristica, ataque.bono, ataque.competente], ['Velo Lunar', '1d8', '1d10', 'des', 1, true]);
  assert.equal(ataquesDeArmas(hechicero({ herramientas: [{ ...arma, arma_propia: { ...arma.arma_propia, danio: '' } }] })).length, 0);
});

test('costes, dados y usos de un rasgo', () => {
  assert.equal(leerCoste('0'), null);
  assert.equal(leerCoste(''), null);
  assert.deepEqual(leerCoste('3'), { fijo: 3 });
  assert.deepEqual(leerCoste('2+'), { variable: true, minimo: 2 });
  assert.deepEqual(leerCoste('X'), { variable: true, minimo: 1 });

  const ficha = hechicero({ clase_jjk: 'scout', nivel: 5 }, { des: 8, em: 16 });
  const d = recalcularHechicero(ficha);
  assert.equal(dadosConNumeros('1d8 + EM', ficha, d), '1d8 + 3');
  assert.equal(dadosConNumeros('1d8 + DES', ficha, d), '1d8 - 1');
  assert.equal(dadosConNumeros('un montón', ficha, d), null);
  assert.deepEqual(['2', 'comp', 'em', ''].map((usos) => usosMaximos({ usos }, d)), [2, 3, 3, 0]);
});

test('todas las técnicas del manual se ven por niveles y se pueden adaptar sin perder nada', () => {
  for (const t of TECNICAS_INNATAS) {
    const niveles = nivelesDeTecnica(t, 1);
    const antes = niveles.flatMap((g) => g.rasgos);
    assert.ok(antes.length, t.nombre);
    assert.ok(antes.every((r) => r.id && r.nombre), `${t.nombre}: rasgo sin nombre`);
    assert.ok(niveles.every((g) => g.bloqueado === g.nivel > 1), t.nombre);

    const propia = hacerPropia(t);
    const despues = nivelesDeTecnica(propia, 1).flatMap((g) => g.rasgos);
    assert.ok(propia.propia && propia.basadaEn && propia.clave !== t.clave, t.nombre);
    assert.deepEqual(despues.map((r) => [r.nivel, r.nombre, r.texto, String(r.costeCE)]), antes.map((r) => [r.nivel, r.nombre, r.texto, String(r.costeCE)]), t.nombre);
    assert.equal(Boolean(propia.dominio), Boolean(t.dominio), t.nombre);
  }
});

test('el catálogo tiene las 79 técnicas del manual, cada una con lo suyo', () => {
  assert.equal(TECNICAS_INNATAS.length, 79);
  assert.equal(new Set(TECNICAS_INNATAS.map((t) => t.clave)).size, 79);
  const de = (nombre) => TECNICAS_INNATAS.find((t) => t.nombre === nombre);
  assert.deepEqual([de('Shrine').dominio.nombre, de('Shadow Killer').dominio.nombre, de('Cursed Speech').dominio.nombre], ['Malevolent Shrine', 'Zero Hour', 'Echo Chamber']);
  for (const t of TECNICAS_INNATAS) {
    // Si el nivel baja a mitad de la lista, lleva otra técnica pegada detrás.
    const niveles = t.rasgos.map((r) => r.nivel).filter(Boolean);
    assert.deepEqual(niveles, [...niveles].sort((a, b) => a - b), t.nombre);
    assert.equal(nivelesDeTecnica(t, 20)[0].nivel, 1, `${t.nombre}: sin nada en el nivel 1`);
  }
});

test('una técnica propia se descarga y se vuelve a traer', () => {
  const mia = { ...tecnicaNueva(), nombre: 'Hilos invisibles', rasgos: [{ ...rasgoNuevo({ nivel: 1, nombre: 'Tirón', costeCE: '1', texto: 'Acercas a una criatura.' }), id: 'x' }] };
  const vuelta = leerTecnica(JSON.stringify(prepararTecnica(mia)));
  assert.equal(vuelta.nombre, 'Hilos invisibles');
  assert.deepEqual(nivelesDeTecnica(vuelta, 1)[0].rasgos.map((r) => [r.nombre, String(r.costeCE), r.texto]), [['Tirón', '1', 'Acercas a una criatura.']]);
  assert.throws(() => leerTecnica('{"formato":"otra-cosa"}'), /técnica/i);
  assert.throws(() => leerTecnica('esto no es json'));
});

test('el repaso con el manual avisa de lo que se sale y calla con lo que cumple', () => {
  const energia = (nivel) => nivel + 3;
  const con = (rasgos, dominio = { nombre: 'D', nivel: 18, estado: 'activo' }) => repasarTecnica({ ...tecnicaNueva(), rasgos: rasgos.map((r, i) => ({ ...rasgoNuevo(r), id: String(i) })), dominio }, energia).map((a) => a.titulo).join(' | ');
  const bien = [{ nivel: 1, nombre: 'a' }, { nivel: 3, nombre: 'b', costeCE: '2' }, { nivel: 6, nombre: 'c', costeCE: '3' }, { nivel: 11, nombre: 'd', costeCE: '8', tipo: 'maximum' }];
  assert.equal(con(bien), '');
  assert.match(con([...bien, { nivel: 5, nombre: 'Boss Rush', costeCE: '6', tipo: 'maximum' }]), /nivel 5.*Boss Rush.*antes de tiempo/);
  assert.match(con([...bien, { nivel: 3, nombre: 'Parry', accion: 'Reacción' }]), /Gratis y sin límite: «Parry»/);
  assert.match(con(bien, null), /Sin Expansión de Dominio/);
});

test('las técnicas y rasgos de las fichas antiguas conservan su texto', () => {
  const vieja = completarRasgo({ id: '1', nombre: 'Cortina', descripcion: 'Oculta la zona.', dano: '2d6', requisitos: 'Nivel 3', extensiones: 'Más radio.', mejoras: '', notas: 'Apunte mío' });
  for (const trozo of ['Oculta la zona.', '2d6', 'Nivel 3', 'Más radio.', 'Apunte mío']) assert.ok(JSON.stringify(vieja).includes(trozo), trozo);
});
