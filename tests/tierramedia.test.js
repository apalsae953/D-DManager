import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { ADVERSARIOS, ADVERSARIO_POR_CLAVE } from '../src/datos/tierramedia/adversarios.js';
import { CULTURAS, HERRAMIENTAS, RASGOS_DISTINTIVOS } from '../src/datos/tierramedia/culturas.js';
import { ARMAS } from '../src/datos/tierramedia/equipo.js';
import { HABILIDAD_POR_CLAVE } from '../src/datos/tierramedia/habilidades.js';
import { HEROES_TM } from '../src/datos/tierramedia/heroes.js';
import { PATRONOS } from '../src/datos/tierramedia/aventura.js';
import { DE_PATRONO, ESTRELLA, GENTE, GENTE_POR_CLAVE, TABLAS, TABLA_POR_CLAVE, TIERRAS } from '../src/datos/tierramedia/mundo.js';
import { VOCACIONES } from '../src/datos/tierramedia/vocaciones.js';
import { RECOMPENSAS, VIRTUDES_COMUNES, VIRTUDES_CULTURALES, VIRTUD_POR_CLAVE } from '../src/datos/tierramedia/virtudes.js';
import { OFICIOS } from '../src/datos/tierramedia/oficios.js';
import { BENDICIONES, CUALIDADES } from '../src/datos/tierramedia/tesoro.js';
import { crearHeroePorDefecto, montarHeroe, normalizarHeroe, planAlAzar } from '../src/tierramedia/motor/crear.js';
import { alDescansar, cambiarNivel, competenciasDe, cuposDe, gastarUso, ponerVirtud, quitarVirtud, rasgosDeHeroe, recalcularHeroe, repasoDe, usosDe } from '../src/tierramedia/motor/heroe.js';
import { ataquesDe, claseDeArmadura, conMasDados, datosDeArma, estorboDe, objetoDeCatalogo } from '../src/tierramedia/motor/equipo.js';
import { arrebato, caminoDe, estadoSombra, ganarSombra, sombraTrasSalvar, templarVoluntad } from '../src/tierramedia/motor/sombra.js';
import * as av from '../src/tierramedia/motor/aventura.js';
import { filaDeTabla } from '../src/tierramedia/motor/mundo.js';
import { dadoDeBendicion, tirarTesoro } from '../src/tierramedia/motor/tesoro.js';
import { deFilaAAdversario, filaDeAdversario, paraCombate, rasgosDeCriatura, sinNombre } from '../src/tierramedia/motor/criaturas.js';
import { esDeDnd } from '../src/dominio/bestiario.js';
import { esCampanaDe, otrosSistemas, sistemaDeFicha } from '../src/dominio/sistemas.js';
import { leerCopia, prepararCopia } from '../src/dominio/copiaFicha.js';
import { pnjAlAzar, proponerRecompensa } from '../src/dominio/generadores.js';
import { hojaDe } from '../src/dominio/hoja.js';
import { monedasDe, recoger } from '../src/dominio/objetos.js';
import { plantillasDe } from '../src/dominio/plantillas.js';
import { objetosParaRepartir } from '../src/tierramedia/motor/recompensas.js';

const IMAGENES = readdirSync(new URL('../src/tierramedia/fotos/', import.meta.url));

// Azar repetible.
const semilla = (n) => () => {
  n = (n * 1103515245 + 12345) % 2147483648;
  return n / 2147483648;
};
let cuenta = 0;
const id = () => `id-${(cuenta += 1)}`;
const heroe = (cambios = {}) => ({ ...crearHeroePorDefecto(), ...cambios });
const con = (valores, cambios) => heroe({ caracteristicas: Object.fromEntries(['fue', 'des', 'con', 'int', 'sab', 'car'].map((c, i) => [c, { base: valores[i], anulacion: null }])), ...cambios });
const listo = (clave) => montarHeroe(HEROES_TM.find((h) => h.clave === clave), id);

test('Tierra Media es un modo aparte y lo desconocido sigue siendo D&D', () => {
  assert.equal(sistemaDeFicha(crearHeroePorDefecto()), 'tierramedia');
  assert.equal(sistemaDeFicha({}), 'dnd');
  assert.equal(sistemaDeFicha({ sistema: 'constructor' }), 'dnd');
  assert.ok(esCampanaDe('tierramedia')({ configuracion: { sistema: 'tierramedia' } }));
  assert.deepEqual(otrosSistemas('tierramedia').map((s) => s.clave), ['dnd', 'jujutsu']);
});

test('los datos del manual cuadran entre sí', () => {
  assert.equal(CULTURAS.length, 6);
  assert.equal(VOCACIONES.length, 6);
  assert.equal(VIRTUDES_COMUNES.length, 6);
  assert.equal(RECOMPENSAS.length, 6);
  assert.equal(OFICIOS.length, 8);
  assert.equal(ARMAS.length, 19);
  assert.equal(ADVERSARIOS.length, 26);
  assert.equal(BENDICIONES.length, 19);
  assert.equal(CUALIDADES.length, 19);
  const rasgos = RASGOS_DISTINTIVOS.map((r) => r.etiqueta);
  for (const c of CULTURAS) {
    assert.equal(c.trasfondos.length, 6, c.clave);
    assert.equal(VIRTUDES_CULTURALES[c.clave].length, 6, c.clave);
    for (const t of c.trasfondos) {
      assert.equal(t.habilidades.length, 2);
      assert.equal(t.rasgos.length, 2);
      t.habilidades.forEach((h) => assert.ok(HABILIDAD_POR_CLAVE[h], h));
      t.herramientas.forEach((h) => assert.ok(HERRAMIENTAS[h], h));
      t.rasgos.forEach((r) => assert.ok(rasgos.includes(r), r));
    }
  }
  for (const v of VOCACIONES) {
    v.habilidades.de.forEach((h) => assert.ok(HABILIDAD_POR_CLAVE[h], h));
    assert.equal(v.sendas.length, 2);
    assert.ok(caminoDe({ vocacion: v.clave }).defectos.length === 4);
    v.equipo.flat(2).filter((c) => !['sencilla', 'marcial', 'herramientas-ladron'].includes(c)).forEach((c) => assert.ok(objetoDeCatalogo(c, { nuevoId: id }).clave === c, c));
  }
});

test('los doce héroes hechos son legales y están completos', () => {
  assert.equal(HEROES_TM.length, 12);
  for (const plan of HEROES_TM) {
    const h = montarHeroe(plan, id);
    assert.deepEqual(repasoDe(h), [], plan.nombre);
    assert.deepEqual(Object.values(plan.valores).sort((a, b) => b - a), [15, 14, 13, 12, 10, 8], plan.nombre);
    const vocacion = VOCACIONES.find((v) => v.clave === plan.vocacion);
    assert.equal(plan.habilidades.length, vocacion.habilidades.n, plan.nombre);
    plan.habilidades.forEach((x) => assert.ok(vocacion.habilidades.de.includes(x), `${plan.nombre}: ${x}`));
    const cultura = CULTURAS.find((c) => c.clave === plan.cultura);
    assert.equal((plan.habilidadesCultura || []).length, cultura.eligeHabilidad?.n || 0, plan.nombre);
    // Ninguna habilidad repetida: 2 del trasfondo, las de la cultura y las de la vocación.
    const sub = cultura.subculturas?.find((s) => s.clave === plan.subcultura);
    const suma = 2 + (cultura.habilidades?.length || 0) + (sub?.habilidades?.length || 0) + (plan.habilidadesCultura?.length || 0) + plan.habilidades.length;
    assert.equal(h.competencias_habilidad.competente.length, suma, `${plan.nombre}: habilidades repetidas`);
    const utiles = (cultura.eligeHerramienta?.n || 0) + (sub?.eligeHerramienta?.n || 0) + (vocacion.eligeHerramienta?.n || 0) + (cultura.herramientas?.length || 0) + (sub?.herramientas?.length || 0) + 1;
    assert.equal(h.herramientas.length, utiles, `${plan.nombre}: herramientas`);
    assert.ok(ataquesDe(h).length, plan.nombre);
    ataquesDe(h).forEach((a) => assert.ok(a.competente, `${plan.nombre}: ${a.nombre}`));
  }
});

test('un héroe al azar siempre sale completo', () => {
  for (let n = 1; n <= 300; n += 1) {
    const h = montarHeroe(planAlAzar({ azar: semilla(n * 7919) }), id);
    assert.deepEqual(repasoDe(h), [], `${n}: ${h.raza} ${h.clase}`);
    const d = recalcularHeroe(h);
    assert.ok(d.puntosVida.maximo > 0 && d.claseArmadura.valor >= 9, `${n}`);
    assert.equal(new Set(h.herramientas).size, h.herramientas.length);
  }
});

test('la cultura suma lo suyo', () => {
  const bruni = listo('bruni');
  const d = recalcularHeroe(bruni);
  // 15 y 14, con +1 a Fuerza de las Colinas de Hierro y +2 a Constitución de los enanos.
  assert.equal(bruni.caracteristicas.fue.base, 16);
  assert.equal(bruni.caracteristicas.con.base, 16);
  assert.equal(d.puntosVida.maximo, 10 + 3 + 1);
  assert.equal(d.velocidad, 25);
  assert.equal(d.claseArmadura.valor, 15);
  assert.equal(estorboDe(bruni).sigilo, true);
  assert.equal(estorboDe(bruni).fatiga, false, 'a los enanos la armadura no les cansa');
  assert.equal(bruni.monedas.pp, 20);
});

test('las habilidades y salvaciones siguen al nivel, la senda y las virtudes', () => {
  const base = con([10, 14, 12, 16, 14, 12], { vocacion: 'buscador', cultura: 'bree', competencias_habilidad: { competente: ['percepcion', 'sigilo'], pericia: ['sigilo'] }, competencias_salvacion: ['des', 'int'] });
  let d = recalcularHeroe(base);
  assert.equal(d.habilidades.sigilo.valor, 2 + 4);
  assert.equal(d.habilidades.percepcion.valor, 2 + 2);
  assert.equal(d.percepcionPasiva.valor, 14);
  // Ojo astuto suma la Inteligencia desde el nivel 3.
  d = recalcularHeroe({ ...base, nivel: 3, senda: 'espia' });
  assert.equal(d.habilidades.percepcion.valor, 2 + 2 + 3);
  assert.equal(d.furtivo, '2d6');
  assert.equal(recalcularHeroe({ ...base, nivel: 9 }).furtivo, '5d6');
  // El capitán suma media competencia a lo que no domina.
  const capitan = con([14, 10, 12, 10, 12, 14], { vocacion: 'capitan', nivel: 5, competencias_salvacion: ['con', 'car'] });
  assert.equal(recalcularHeroe(capitan).salvaciones.car.valor, 2 + 3);
  assert.equal(recalcularHeroe(capitan).salvaciones.des.valor, 0 + 1);
  // El mensajero, a las pruebas.
  const mensajero = con([10, 14, 12, 10, 12, 14], { vocacion: 'mensajero', nivel: 5 });
  assert.equal(recalcularHeroe(mensajero).habilidades.atletismo.valor, 1);
  assert.equal(recalcularHeroe(mensajero).claseArmadura.valor, 10 + 2 + 2);
  assert.equal(recalcularHeroe(mensajero).velocidad, 25 + 5);
  assert.equal(recalcularHeroe({ ...mensajero, nivel: 10 }).velocidad, 25 + 15);
});

test('la senda da su habilidad, o el doble si ya se tenía', () => {
  const tirador = con([10, 16, 12, 10, 12, 10], { vocacion: 'campeon', nivel: 3, senda: 'tirador' });
  assert.equal(recalcularHeroe(tirador).habilidades.percepcion.veces, 1);
  assert.equal(recalcularHeroe({ ...tirador, competencias_habilidad: { competente: ['percepcion'], pericia: [] } }).habilidades.percepcion.veces, 2);
});

test('el matador gana 3 al nivel 3 y 1 más por nivel', () => {
  const base = con([16, 10, 14, 10, 10, 10], { vocacion: 'campeon', cultura: 'bree' });
  const vida = (nivel, senda) => recalcularHeroe({ ...base, nivel, senda }).puntosVida.maximo;
  assert.equal(vida(3, 'matador') - vida(3, 'tirador'), 3);
  assert.equal(vida(7, 'matador') - vida(7, 'tirador'), 7);
});

test('las virtudes suben la característica una vez y se deshacen', () => {
  const base = con([19, 10, 14, 10, 10, 10], { cultura: 'enanos', vocacion: 'campeon', nivel: 4 });
  const antes = recalcularHeroe(base).puntosVida.maximo;
  const robusto = ponerVirtud(base, 'robustez', { aumento: ['con'] }, 'v1');
  assert.equal(robusto.caracteristicas.con.base, 15);
  assert.equal(recalcularHeroe(robusto).puntosVida.maximo, antes + 4);
  assert.deepEqual(quitarVirtud(robusto, 'v1').caracteristicas, base.caracteristicas);
  // Nadie pasa de 20: el segundo punto se pierde y no se resta al quitarla.
  const proeza = ponerVirtud(base, 'proeza', { aumento: ['fue', 'fue'] }, 'v2');
  assert.equal(proeza.caracteristicas.fue.base, 20);
  assert.equal(quitarVirtud(proeza, 'v2').caracteristicas.fue.base, 19);
  const agil = ponerVirtud(base, 'agilidad', { aumento: ['des'] }, 'v3');
  assert.equal(claseDeArmadura(agil).valor, claseDeArmadura(base).valor + 1);
  const confianza = ponerVirtud(base, 'confianza', { aumento: ['sab'], salvacion: 'sab' }, 'v4');
  assert.equal(recalcularHeroe(confianza).salvaciones.sab.competente, true);
});

test('cada nivel pide lo que toca', () => {
  const h = con([14, 12, 12, 10, 14, 14], { vocacion: 'capitan', cultura: 'enanos', competencias_salvacion: ['con', 'car'] });
  assert.deepEqual(repasoDe(h), []);
  const cupos = (nivel, cambios) => cuposDe({ ...h, nivel, ...cambios });
  assert.equal(cupos(10).virtudes, 5);
  assert.equal(cupos(10).recompensas, 4);
  assert.equal(cupos(2).estilos, 1);
  // Cambiar una virtud por un oficio no suma cosas.
  const conOficio = cupos(6, { oficios: [{ id: 'o', clave: 'curar' }] });
  assert.equal(conOficio.virtudes, 2);
  assert.equal(conOficio.oficios, 1);
  assert.equal(cuposDe({ ...h, cultura: 'bree' }).virtudes, 1, 'los de Bree empiezan con una virtud');
  assert.equal(cuposDe({ ...h, vocacion: 'erudito', nivel: 9 }).oficios, 5);
  assert.equal(cuposDe({ ...h, vocacion: 'erudito', nivel: 10 }).virtudes, 3);
  assert.equal(cuposDe({ ...h, vocacion: 'buscador', nivel: 9 }).pericias, 4);
  assert.equal(cuposDe({ ...h, vocacion: 'guardian', nivel: 10 }).tierras, 6);
  assert.ok(repasoDe({ ...h, nivel: 3 }).some((a) => a.clave === 'senda' && a.falta));
});

test('los ataques suman estilo, recompensas y arma famosa', () => {
  const base = con([16, 14, 12, 10, 10, 10], { vocacion: 'campeon', cultura: 'bardidos', nivel: 5 });
  const espada = { ...objetoDeCatalogo('espada-larga', { nuevoId: id }), equipado: true };
  let a = datosDeArma(espada, { ...base, equipo: [espada] });
  assert.equal(a.ataque, 3 + 3);
  assert.equal(a.danio, '1d8+3');
  assert.equal(a.dosManos, '1d10+3');
  a = datosDeArma(espada, { ...base, equipo: [espada], estilos: ['duelo'] });
  assert.equal(a.danio, '1d8+5');
  assert.equal(a.dosManos, '1d10+3', 'el duelo es solo a una mano');
  const buena = { ...espada, recompensas: [{ clave: 'afilada' }, { clave: 'dolorosa' }, { clave: 'terrible' }] };
  a = datosDeArma(buena, { ...base, equipo: [buena] });
  assert.equal(a.critico, 19);
  assert.equal(a.danio, '1d8+4');
  assert.equal(a.dadosCritico, 2);
  // Un arma famosa despierta con el nivel: a nivel 5, dos cualidades.
  const famosa = { ...espada, famosa: { nombre: 'Rómendil', artesania: 'enana', cualidades: ['runas-arma', 'afilada-superior', 'martilleante'] } };
  a = datosDeArma(famosa, { ...base, equipo: [famosa] });
  assert.equal(a.ataque, 6 + 2);
  assert.equal(a.nombre, 'Rómendil');
  assert.equal(recalcularHeroe({ ...base, equipo: [famosa] }).salvaciones.des.valor, 2 + 1);
  const arco = { ...objetoDeCatalogo('arco', { nuevoId: id }), equipado: true };
  assert.equal(datosDeArma(arco, { ...base, equipo: [arco], estilos: ['tiro'] }).ataque, 2 + 3 + 2);
  assert.equal(conMasDados('2d8+3', 2), '4d8+3');
});

test('la armadura sigue la tabla y el escudo suma', () => {
  const base = con([14, 18, 12, 10, 10, 10], { vocacion: 'capitan', cultura: 'bree' });
  const ca = (...claves) => claseDeArmadura({ ...base, equipo: claves.map((c) => ({ ...objetoDeCatalogo(c, { nuevoId: id }), equipado: true })) }).valor;
  assert.equal(ca(), 14);
  assert.equal(ca('camisa-cuero'), 15);
  assert.equal(ca('camisa-malla'), 15);
  assert.equal(ca('loriga', 'escudo'), 19);
});

test('la carga frena a partir de 5 veces la Fuerza y los enanos llevan el doble', () => {
  const saco = [{ id: 'a', nombre: 'Saco', tipo: 'Equipo', cantidad: 1, peso: 60 }];
  assert.equal(recalcularHeroe(con([10, 10, 10, 10, 10, 10], { cultura: 'bree', equipo: saco })).velocidad, 20);
  assert.equal(recalcularHeroe(con([10, 10, 10, 10, 10, 10], { cultura: 'enanos', equipo: saco })).velocidad, 25);
  const antorchas = objetoDeCatalogo('Antorcha (10)', { nuevoId: id });
  assert.equal(antorchas.cantidad * antorchas.peso, 10);
});

test('los usos salen del nivel y vuelven con su descanso', () => {
  const erudito = con([10, 12, 12, 16, 14, 10], { vocacion: 'erudito', cultura: 'elfos', oficios: [{ id: 'o', clave: 'curar' }] });
  const rimas = (h) => rasgosDeHeroe(h).flatMap((g) => g.rasgos).find((r) => r.clave === 'rimas-saber');
  const usado = gastarUso(erudito, rimas(erudito));
  assert.equal(usosDe(rimas(usado), usado, recalcularHeroe(usado)).quedan, 2);
  assert.equal(usosDe(rimas(usado), alDescansar(usado, false), recalcularHeroe(usado)).quedan, 2, 'antes del nivel 5, con un descanso largo');
  assert.equal(usosDe(rimas(usado), alDescansar({ ...usado, nivel: 5 }, false), recalcularHeroe(usado)).quedan, 3);
  const gastado = { ...erudito, espacios_oficio: { gastados: 1, ocupados: 0 } };
  assert.equal(recalcularHeroe(gastado).oficios.gastados, 1);
  assert.equal(recalcularHeroe(alDescansar(gastado, false)).oficios.gastados, 0);
});

test('se sube hasta el nivel 10 y al bajar se olvida la vida ganada', () => {
  const h = cambiarNivel(con([10, 10, 14, 10, 10, 10], { cultura: 'bree', vocacion: 'capitan' }), 2, { modo: 'tirada', valor_tirada: 10 });
  assert.equal(recalcularHeroe(h).puntosVida.maximo, 12 + 12);
  assert.equal(cambiarNivel(h, 1).puntos_vida.por_nivel.length, 0);
  assert.equal(cambiarNivel({ ...h, nivel: 10 }, 11).nivel, 10);
});

test('la Sombra abate a la mitad de la Sabiduría y angustia al igualarla', () => {
  let h = con([10, 10, 10, 10, 13, 10], { vocacion: 'capitan' });
  assert.equal(estadoSombra(h).mitad, 7);
  h = ganarSombra(h, 6);
  assert.equal(estadoSombra(h).estado, 'entero');
  h = ganarSombra(h, 1);
  assert.equal(estadoSombra(h).estado, 'abatido');
  const templado = templarVoluntad(h);
  assert.deepEqual([templado.sombra.puntos, templado.sombra.cicatrices], [0, 1]);
  h = ganarSombra(templado, 50);
  assert.equal(estadoSombra(h).total, 13);
  assert.equal(estadoSombra(h).estado, 'angustiado');
  assert.equal(templarVoluntad(h), h, 'angustiado ya no se puede templar');
  const tras = arrebato(h);
  assert.equal(tras.sombra.puntos, 0);
  assert.equal(tras.sombra.cicatrices, 1);
  assert.equal(estadoSombra(tras).defectos[0][0], 'Resentido');
  assert.equal(estadoSombra(ganarSombra({ ...tras, sombra: { ...tras.sombra, paso: 4 } }, 50)).perdido, true);
  // Superar la salvación quita 1; por 5 o más, 2.
  assert.deepEqual([sombraTrasSalvar(3, 9, 10), sombraTrasSalvar(3, 10, 10), sombraTrasSalvar(3, 15, 10), sombraTrasSalvar(1, 15, 10), sombraTrasSalvar(2, null, 10)], [3, 2, 1, 0, 2]);
});

test('la Comunidad cuenta héroes, virtudes, patrono y abatidos', () => {
  const uno = heroe({ nombre: 'A' });
  const amable = ponerVirtud(heroe({ cultura: 'bree' }), 'amable-familiar', { aumento: ['car'] }, 'v');
  const compania = { fase: 3, patrono: 'gandalf', extra: 0 };
  assert.equal(av.comunidadDe(compania, [uno, amable]).maximo, 2 + 1 + 2);
  const gasta = av.gastarComunidad(uno, 3);
  assert.equal(av.comunidadDe(compania, [gasta, amable]).quedan, 4);
  assert.equal(av.comunidadDe({ ...compania, fase: 4 }, [gasta, amable]).quedan, 5, 'al empezar otra fase vuelve');
  assert.equal(av.comunidadDe(compania, [ganarSombra(uno, 5), amable]).maximo, 4);
});

test('el viaje avanza, cansa y paga según el manual', () => {
  assert.deepEqual([10, 11, 14, 15, 19, 20].map((n) => av.hexagonosPorRuta(n)), [1, 2, 2, 3, 3, 4]);
  assert.deepEqual([1, 3, 5, 7, 14, 15, 18, 20].map((n) => av.sucesoDe(n).clave), ['desgracia', 'desesperanza', 'malas-decisiones', 'contratiempo', 'contratiempo', 'atajo', 'encuentro', 'vista-alegre']);
  let v = av.avanzar({ ...av.VIAJE_NUEVO, total: 6, terreno: 'dificil', tierra: 'salvaje' }, 16, semilla(3));
  assert.deepEqual([v.hechos, v.dias, v.px, v.pendiente.cd], [3, 6, 150, 20]);
  v = av.resolverSuceso({ ...v, pendiente: { ...v.pendiente, suceso: 'contratiempo' } }, false);
  assert.deepEqual([v.fatiga, v.dias, v.pendiente], [2, 7, null]);
  v = av.resolverSuceso({ ...v, pendiente: { suceso: 'atajo', papel: 'vigia' } }, true);
  assert.deepEqual([v.fatiga, v.dias], [3, 6]);
  v = av.avanzar(v, 25, semilla(3));
  assert.deepEqual([v.hechos, v.estado, v.pendiente], [6, 'llegada', null]);
  assert.equal(av.cdDeFatiga(v), 13);
  assert.deepEqual([13, 12, 8, 3].map((n) => av.agotamientoAlLlegar(n, 13)), [0, 1, 2, 3]);
  assert.deepEqual([av.porCabeza(v.px, 4), av.porCabeza(130, 3), av.porCabeza(50, 0)], [75, 43, 50]);
  // Una zona peligrosa: tantos sucesos como su grado antes de seguir.
  let z = av.entrarEnZona({ ...av.VIAJE_NUEVO, total: 9, terreno: 'dificil', tierra: 'oscura' }, 3, semilla(5));
  assert.deepEqual([z.hechos, z.px, z.zona, Boolean(z.pendiente)], [3, 300, { grado: 3, quedan: 2 }, true]);
  z = av.resolverSuceso(z, true, '', semilla(6));
  z = av.resolverSuceso(z, false, '', semilla(7));
  assert.deepEqual([z.zona.quedan, Boolean(z.pendiente)], [0, true]);
  z = av.resolverSuceso(z, true, '', semilla(8));
  assert.deepEqual([z.zona, z.pendiente, z.estado], [null, null, 'camino']);
  z = av.resolverSuceso(av.entrarEnZona({ ...z, hechos: 8 }, 1, semilla(2)), true);
  assert.equal(z.estado, 'llegada', 'si la zona acaba en el destino, se llega');
  assert.deepEqual([av.diasDeMarcha(4, 'abierto', 30), av.diasDeMarcha(4, 'camino', 60), av.diasDeMarcha(6, 'camino', 70), av.diasDeMarcha(4, 'dificil', 60), av.diasDeMarcha(3, 'abierto', 15)], [4, 2, 2, 4, 6]);
  // En tierra oscura se queda el peor dado y en la fronteriza, el mejor.
  for (let n = 1; n < 60; n += 1) {
    const oscura = av.tirarSuceso('oscura', semilla(n));
    assert.equal(oscura.d20, Math.min(...oscura.dados));
    const borde = av.tirarSuceso('frontera', semilla(n));
    assert.equal(borde.d20, Math.max(...borde.dados));
    assert.equal(av.tirarSuceso('salvaje', semilla(n)).dados.length, 1);
  }
});

test('cada sección lleva una de las cuatro imágenes y no sobra ninguna', () => {
  const codigo = readFileSync(new URL('../src/tierramedia/escenas/fotos.js', import.meta.url), 'utf8');
  const claves = [...codigo.matchAll(/\{ clave: '(\w+)'/g)].map((m) => m[1]);
  assert.deepEqual([...IMAGENES].sort(), claves.flatMap((c) => [`${c}-mini.webp`, `${c}.webp`]).sort());
  const secciones = [...codigo.match(/DE_SECCION = \{([^}]*)\}/)[1].matchAll(/: '(\w+)'/g)].map((m) => m[1]);
  assert.ok(secciones.length > 8 && secciones.every((c) => claves.includes(c)));
});

test('las tierras, su gente y sus tablas encajan', () => {
  for (const t of TIERRAS) {
    if (t.tabla) assert.ok(TABLA_POR_CLAVE[t.tabla], t.tabla);
    (t.gente || []).forEach((g) => assert.ok(GENTE_POR_CLAVE[g], g));
    t.lugares.forEach((l) => assert.equal(l.length, 5, l[0]));
  }
  GENTE.forEach((g) => g.adversario && assert.ok(ADVERSARIO_POR_CLAVE[g.adversario], g.adversario));
  ESTRELLA.adversarios.forEach((c) => assert.ok(ADVERSARIO_POR_CLAVE[c], c));
  assert.deepEqual(Object.keys(DE_PATRONO).sort(), PATRONOS.map((p) => p.clave).sort());
  for (const tabla of TABLAS) {
    assert.equal(tabla.filas.at(-1)[0], 12, tabla.clave);
    tabla.filas.reduce((antes, [hasta]) => (assert.ok(hasta > antes, tabla.clave), hasta), 0);
    tabla.filas.forEach(([, titulo, original, texto, quienes]) => {
      assert.ok(titulo && original && texto, tabla.clave);
      (quienes || []).forEach((c) => assert.ok(ADVERSARIO_POR_CLAVE[c], `${titulo}: ${c}`));
    });
  }
  assert.equal(filaDeTabla(TABLA_POR_CLAVE.chet, 2)[0], 3);
  assert.equal(filaDeTabla(TABLA_POR_CLAVE.chet, 12)[1], 'Fitch Talltree');
});

// Muestras del manual que en algún momento estuvieron mal copiadas.
test('las cifras y los nombres son los del manual', () => {
  const de = (clave) => ADVERSARIO_POR_CLAVE[clave];
  assert.equal(ADVERSARIOS.length, 26);
  assert.deepEqual(['morador-marjal', 'jefe-matones', 'sabueso-sauron', 'trol-rastrero'].map((c) => de(c).nombre), ['Marsh-dweller', 'Ruffian Leader', 'Hound of Sauron', 'Cave-troll Slinker']);
  assert.deepEqual([de('sabueso-sauron').ca, de('sabueso-sauron').vida, de('dama-elwen').ca, de('dama-elwen').vida], [15, 52, 13, 26]);
  assert.deepEqual(TABLA_POR_CLAVE.chet.filas.at(-1).slice(1, 3), ['Fitch Talltree', 'Fitch Talltree']);
  // Los héroes ya hechos y los del azar se llaman como dicen sus listas.
  for (const plan of HEROES_TM) {
    const { mujeres, hombres, apellidos = [] } = CULTURAS.find((c) => c.clave === plan.cultura).nombres;
    const [nombre, apellido] = plan.nombre.split(/, | /);
    assert.ok([...mujeres, ...hombres].includes(nombre), plan.nombre);
    if (apellidos.length) assert.ok(apellidos.includes(apellido), plan.nombre);
  }
  // Las mejoras tras el nivel 10: un d12 y luego d6.
  const alto = heroe({ nivel: 10 });
  const vida = (n) => recalcularHeroe({ ...alto, mejoras: Array.from({ length: n }, (_, i) => ({ id: String(i), tipo: 'dado' })) }).puntosVida.maximo;
  assert.equal(vida(1) - vida(0) - (vida(2) - vida(1)), 3);
  // Maestría: algo nuevo y una competencia que se duplica, sea habilidad o herramienta.
  const maestro = competenciasDe(ponerVirtud(heroe({ herramientas: ['ladron'] }), 'maestria', { aumento: ['des'], arma: 'arco-grande', periciaHerramienta: 'ladron' }));
  assert.ok(maestro.armas.includes('arco-grande'));
  assert.deepEqual(maestro.herramientasDobles, ['ladron']);
  // La marcha forzada dobla el paso.
  assert.equal(av.velocidadDe({ ...av.VIAJE_NUEVO, forzada: true }), 60);
  // Las campañas de muestra dicen de dónde salen.
  const [primera, ...otras] = plantillasDe('tierramedia');
  assert.equal(primera.clave, 'estrella');
  assert.ok(/manual/.test(primera.origen) && otras.every((p) => /Inventada/.test(p.origen)));
});

test('un concilio se gana, se pierde o acaba en desastre', () => {
  let c = { ...av.CONCILIO_NUEVO, peticion: 'atrevida', actitud: 'abierta' };
  assert.equal(av.estadoConcilio(c).cd, 15);
  assert.equal(av.presentarse(c, 20).repeticiones, 2);
  assert.equal(av.presentarse(c, 10).presentacion, 'desastre');
  c = av.hablar(c, { resultado: 15, habilidad: 'persuasion' });
  c = av.hablar(c, { resultado: 6, habilidad: 'persuasion' });
  assert.equal(av.estadoConcilio(c).fin, null);
  // Un solo fallo lo decide todo, salvo que quede una repetición.
  assert.equal(av.estadoConcilio(c).enVilo, true);
  assert.equal(av.estadoConcilio(av.cerrarConcilio(c, 'coste')).gana, 25);
  assert.equal(av.estadoConcilio(av.cerrarConcilio(c, 'nada')).gana, 0);
  c = av.repetirTirada({ ...c, repeticiones: 1 });
  assert.deepEqual([c.repeticiones, c.fallos, av.estadoConcilio(c).enVilo], [0, 0, false]);
  assert.equal(av.estadoConcilio(av.hablar(c, { resultado: 17, habilidad: 'acertijos' })).gana, 200);
  assert.equal(av.estadoConcilio(av.hablar(c, { resultado: 5, habilidad: 'engano' })).fin, 'desastre');
  assert.equal(av.estadoConcilio(av.hablar({ ...c, peticion: 'desmesurada' }, { resultado: 10, habilidad: 'engano' })).fin, 'desastre');
});

test('el Ojo empieza según quién viaja', () => {
  assert.equal(av.ojoInicial([heroe({ cultura: 'hobbits' }), heroe({ cultura: 'elfos', nivel: 9 })]), 3);
  assert.equal(av.umbralDelOjo('salvaje', ['mago', 'buscados']), 16);
});

test('los tesoros salen de sus tablas y se pueden entregar', () => {
  assert.deepEqual([2, 3, 4].map(dadoDeBendicion), ['d4', 'd6', 'd8']);
  let famosos = 0;
  for (let n = 1; n <= 400; n += 1) {
    const t = tirarTesoro('maravilloso', semilla(n * 31), id);
    assert.ok(t.oro >= 8 && t.oro <= 96);
    assert.equal(t.hallazgos.length, 3);
    t.hallazgos.filter((x) => x.objeto).forEach(({ objeto }) => {
      assert.ok(objeto.id && objeto.nombre && !/undefined/.test(JSON.stringify(objeto)));
      if (!objeto.famosa) return;
      famosos += 1;
      assert.ok(objeto.famosa.cualidades.length >= 1 && objeto.famosa.cualidades.length <= 3);
      if (objeto.tipo === 'Arma') assert.ok(datosDeArma(objeto, con([14, 14, 10, 10, 10, 10], { nivel: 10, equipo: [objeto] })));
    });
  }
  assert.ok(famosos > 10);
});

test('los adversarios traen ficha entera y las Cosas sin Nombre también', () => {
  for (const c of [...ADVERSARIOS, ...Array.from({ length: 80 }, (_, n) => sinNombre({ rasgos: n % 4, azar: semilla(n * 17 + 5), nuevoId: id }))]) {
    const m = paraCombate(c);
    assert.ok(m.vida > 0 && m.armadura > 9 && m.px > 0, c.etiqueta);
    assert.ok(c.ataques.length, c.etiqueta);
    c.ataques.forEach(([nombre, bono, danio]) => assert.ok(nombre && bono > 0 && /^\d+d\d+\+\d+$/.test(danio), `${c.etiqueta}: ${danio}`));
    rasgosDeCriatura(c).forEach((r) => assert.ok(r.etiqueta && r.texto && !/undefined|NaN/.test(r.texto), `${c.etiqueta}: ${r.etiqueta}`));
  }
  const fila = filaDeAdversario({ ...ADVERSARIOS[0], id: 'x' }, 'yo');
  assert.equal(esDeDnd(fila), false);
  assert.equal(deFilaAAdversario(fila).etiqueta, ADVERSARIOS[0].etiqueta);
});

test('una ficha rota o antigua se abre igual', () => {
  const h = normalizarHeroe({ nombre: 'X', equipo: null, sombra: { puntos: 2 }, caracteristicas: { sab: 14 }, nivel: 30 });
  assert.equal(h.nivel, 10);
  assert.deepEqual(h.equipo, []);
  assert.equal(h.sombra.paso, 0);
  assert.ok(recalcularHeroe(h).puntosVida.maximo > 0);
  assert.ok(recalcularHeroe(normalizarHeroe({ cultura: 'no-existe', vocacion: 'tampoco' })).puntosVida.maximo > 0);
  assert.ok(Object.keys(VIRTUD_POR_CLAVE).length === 42);
});

test('la hoja de papel, las copias y las entregas entienden este modo', () => {
  HEROES_TM.forEach((_, i) => {
    const h = normalizarHeroe({ ...montarHeroe(planAlAzar({ azar: semilla(i * 31 + 3) }), id), nombre: 'Aldo', nivel: 1 + (i % 10), monedas: { po: 2, pp: 5, pc: 0 } });
    const hoja = hojaDe(h);
    assert.ok(!/undefined|NaN|\[object/.test(JSON.stringify(hoja)), JSON.stringify(hoja).match(/.{60}(undefined|NaN|\[object).{60}/)?.[0]);
    assert.ok(hoja.apartados.every((a) => a.cosas.length || a.texto));
    assert.equal(hoja.apartados.find((a) => a.titulo === 'Monedas').cosas[0].nombre, '2 de oro, 5 de plata');
  });
  const copia = JSON.stringify(prepararCopia(normalizarHeroe({ nombre: 'Aldo' })));
  assert.equal(leerCopia(copia, 'tierramedia').nombre, 'Aldo');
  assert.throws(() => leerCopia(copia, 'dnd'), /es de la Tierra Media/);
  assert.deepEqual(monedasDe('tierramedia').map(([m]) => m), ['po', 'pp', 'pc']);
});

test('quien dirige tiene plantillas, gente y botín de este modo', () => {
  assert.ok(plantillasDe('tierramedia').length >= 3);
  assert.notEqual(plantillasDe('tierramedia')[0].clave, plantillasDe('dnd')[0].clave);
  assert.ok(Object.values(pnjAlAzar('tierramedia', semilla(5))).every(Boolean));
  const objetos = objetosParaRepartir(semilla(9));
  assert.ok(['Corriente', 'Artefacto', 'Maravilloso', 'Famoso'].every((r) => objetos.some((o) => o.rareza === r)));
  for (let i = 0; i < 60; i += 1) {
    const { cantidad, objetos: salidos } = proponerRecompensa({ sistema: 'tierramedia', nivel: 1 + (i % 10), jugadores: 4, dificultad: 'mortal', objetos, azar: semilla(i * 7 + 1) });
    assert.ok(cantidad > 0);
    salidos.forEach((o) => {
      const h = recoger(normalizarHeroe({ nombre: 'Aldo' }), { id: `r${i}`, cosas: { objetos: [o.cosa] } });
      assert.equal(h.equipo.at(-1).nombre, o.cosa.objeto.nombre);
      assert.notEqual(h.equipo.at(-1).id, 'nueva');
      assert.ok(recalcularHeroe(h).puntosVida.maximo > 0);
    });
  }
});
