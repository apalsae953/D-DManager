// Rasgos de clase por nivel, contador de turnos y partidas guardadas (Save y Load).
import test from 'node:test';
import assert from 'node:assert/strict';
import { ajustesPendientes, aplicarAjuste, crearTurno, ponerAlDia } from '../src/dominio/ajustesMesa.js';
import { avisosDeFin, efectosTrasDescanso, hayTurnos, pasarTurno, ponerEfecto } from '../src/motor/efectos.js';
import { descansoCorto, descansoLargo } from '../src/motor/estadoCombate.js';
import { normalizarHechicero } from '../src/jujutsu/hooks/useFichaHechicero.js';
import { recalcularHechicero } from '../src/jujutsu/motor/hechicero.js';
import { cifraDeFormula, completarRasgo, costeDe, describirEscalon, rasgoEnNivel, rasgoNuevo, rasgoParaGuardar, tecnicaNueva } from '../src/jujutsu/motor/propias.js';
import { cupoDe, novedadesDelNivel, pendientesDe, rasgosDeClase } from '../src/jujutsu/motor/clase.js';
import { usarEnFicha, usosTrasDescanso } from '../src/jujutsu/motor/enJuego.js';
import { RASGOS_CLASE } from '../src/datos/jujutsu/rasgosClase.js';
import { CLASES_JJK } from '../src/datos/jujutsu/creacion.js';
import { huellaDe, tecnicaDeFicha } from '../src/jujutsu/motor/tecnicaCompartida.js';
import { deFilaAMaldicion, filaDeMaldicion } from '../src/jujutsu/motor/maldiciones.js';
import { esDeDnd } from '../src/dominio/bestiario.js';
import { leerMesa } from '../src/dominio/mesaCampana.js';

const hechicero = (cambios = {}, puntuaciones = {}) => {
  const base = normalizarHechicero({ clase_jjk: 'scout', nivel: 1 });
  const caracteristicas = Object.fromEntries(Object.entries(base.caracteristicas).map(([k, v]) => [k, { ...v, base: puntuaciones[k] ?? 10 }]));
  return { ...base, caracteristicas, ...cambios };
};
const rasgo = (cambios) => ({ ...completarRasgo({ ...rasgoNuevo(), ...cambios }), id: cambios.id });

test('cada clase del manual tiene sus rasgos, sin identificadores repetidos y con los cinco aumentos', () => {
  assert.deepEqual(Object.keys(RASGOS_CLASE).sort(), CLASES_JJK.map((c) => c.clave).sort());
  for (const clase of Object.keys(RASGOS_CLASE)) {
    const todos = rasgosDeClase({ clase_jjk: clase });
    assert.equal(new Set(todos.map((r) => r.id)).size, todos.length, clase);
    assert.ok(todos.every((r) => r.nombre && r.texto && r.original && r.nivel >= 1 && r.nivel <= 20), clase);
    assert.ok(todos.filter((r) => r.original === 'Ability Score Improvement').length >= 5, clase);
    // Lo escrito en los datos llega entero: nada se pierde al dejarlo limpio.
    for (const dato of RASGOS_CLASE[clase]) {
      const limpio = completarRasgo(dato);
      for (const campo of ['usos', 'turnos', 'efecto', 'recupera', 'costeCE', 'dados']) if (dato[campo]) assert.equal(String(limpio[campo]), String(dato[campo]), `${dato.clave}: ${campo}`);
      assert.equal(limpio.escalado.length, dato.escalado?.length || 0);
      assert.ok(limpio.escalado.every((e) => describirEscalon(e)), dato.clave);
    }
  }
});

test('al subir de nivel llegan los rasgos de la clase y lo que mejora', () => {
  const { nuevos, mejoras } = novedadesDelNivel(hechicero({ nivel: 4 }), 5);
  assert.deepEqual(nuevos.map((r) => r.nombre), ['Vista de águila', 'Ataque adicional']);
  assert.deepEqual(mejoras.map((m) => m.nombre), ['Golpes rápidos', 'Movimiento sin igual']);
  assert.equal(rasgoEnNivel(rasgosDeClase({ clase_jjk: 'scout' })[0], 11).dados, '1d8');
});

test('lo que se elige en la clase: cupo, puntos y rasgos que dependen de ello', () => {
  const de = (clase, clave) => rasgosDeClase({ clase_jjk: clase }).find((r) => r.id === `clase-${clase}-${clave}`);
  const creatividad = de('strategist', 'creatividad');
  assert.deepEqual([1, 2, 9, 10, 17].map((n) => cupoDe(creatividad, n)), [0, 2, 2, 3, 4]);
  assert.equal(pendientesDe(creatividad, hechicero({ nivel: 10, elecciones_clase: { [creatividad.id]: ['sutil'] } })), 2);
  const corporales = de('heavenly-restriction', 'corporales');
  assert.equal(pendientesDe(corporales, hechicero({ nivel: 6, elecciones_clase: { [corporales.id]: ['tecnica-fuerza', 'salto'] } })), 3);
  const nombres = (ideal) => rasgosDeClase({ clase_jjk: 'heavenly-restriction', elecciones_clase: { 'clase-heavenly-restriction-ideal': [ideal] } }).map((r) => r.nombre);
  assert.ok(nombres('vengativo').includes('Furia vengativa') && !nombres('vengativo').includes('Impulso de luchador'));
  assert.ok(nombres('orgulloso').includes('Impulso de luchador') && !nombres('orgulloso').includes('Furia vengativa'));
});

test('los turnos bajan de uno en uno y avisan al acabar', () => {
  const ficha = { efectos: [{ id: 'a', nombre: 'Resina', turnos: 2 }, { id: 'b', nombre: 'Bendición', turnos: 1 }, { id: 'c', nombre: 'Postura', turnos: null }], guardados: [{ id: 'p', ranura: 'A', turnos: 1 }] };
  const { efectos, guardados, acabados, perdidos } = pasarTurno(ficha);
  assert.deepEqual(efectos.map((e) => [e.nombre, e.turnos]), [['Resina', 1], ['Postura', null]]);
  assert.deepEqual([guardados.length, acabados.map((e) => e.nombre), perdidos.map((g) => g.ranura)], [0, ['Bendición'], ['A']]);
  assert.equal(hayTurnos({ efectos: [{ turnos: null }] }), false);
  assert.equal(ponerEfecto(ficha.efectos, { id: 'a', turnos: 3 }).length, 3);
  assert.deepEqual(efectosTrasDescanso(ficha, false), { efectos: [ficha.efectos[2]], guardados: [] });
  assert.deepEqual(efectosTrasDescanso({}, true), {});
  assert.deepEqual(descansoLargo({ nivel: 1, ...ficha }).efectos, []);
  assert.deepEqual(descansoCorto({ nivel: 1, ...ficha }, { vida: { actual: 5, maximo: 8 } }).guardados, []);
});

test('Save guarda cómo estás y Load lo recupera, con su tope y sin bajar nunca la vida', () => {
  const save = rasgo({ id: 's', nombre: 'Save', costeCE: '1', efecto: 'guardar', turnos: 3 });
  const load = rasgo({ id: 'l', nombre: 'Load', costeCE: '2', efecto: 'cargar', tope: '5 + NIVEL × 2' });
  const inicio = hechicero({ nivel: 6, condiciones: ['Cegado'] }, { con: 14, em: 16 });
  const maximo = recalcularHechicero(inicio).puntosVida.maximo;

  assert.match(usarEnFicha(inicio, load, { em: 2 }).error, /guardar/);
  const { ficha: guardada, mensaje } = usarEnFicha(inicio, save, { em: 1 });
  assert.match(mensaje, /3 turnos/);
  assert.deepEqual([guardada.guardados[0].pv, guardada.guardados[0].turnos, guardada.efectos.length], [maximo, 3, 0]);
  assert.equal(recalcularHechicero(guardada).energiaMaldita.actual, 8);

  const herida = { ...guardada, puntos_vida: { ...guardada.puntos_vida, actual: 4 }, condiciones: ['Cegado', 'Envenenado'] };
  const { ficha: cargada } = usarEnFicha(herida, load, { em: 2 });
  assert.equal(cargada.puntos_vida.actual, 4 + 17);
  assert.deepEqual(cargada.condiciones, ['Cegado']);
  assert.equal(cargada.guardados.length, 1);

  // A 0 puntos de golpe también vale, y borra las salvaciones de muerte.
  const caida = usarEnFicha({ ...herida, puntos_vida: { ...herida.puntos_vida, actual: 0 }, salvaciones_muerte: { exitos: 0, fallos: 2 } }, load, { em: 2 }).ficha;
  assert.deepEqual([caida.puntos_vida.actual, caida.salvaciones_muerte.fallos], [17, 0]);

  // Guardado con poca vida y cargado con mucha: no se pierde nada.
  const sano = { ...guardada, guardados: [{ ...guardada.guardados[0], pv: 1 }] };
  assert.equal(usarEnFicha(sano, load, { em: 2 }).ficha.puntos_vida.actual, maximo);
});

test('un rasgo con turnos queda en marcha; sin usos se repite pagando, y sin energía no pasa nada', () => {
  const fase = rasgo({ id: 'f', nombre: 'Fase 2', usos: '1', repetir: '6', turnos: 3, alAcabar: 'Sufres 1 nivel de agotamiento.' });
  const inicio = hechicero({ nivel: 6 }, { em: 16 });
  const una = usarEnFicha(inicio, fase).ficha;
  assert.deepEqual([una.usos_rasgos.f, una.efectos[0].turnos, una.efectos[0].alAcabar], [1, 3, 'Sufres 1 nivel de agotamiento.']);
  const dos = usarEnFicha(una, fase, { em: 6 }).ficha;
  assert.deepEqual([dos.usos_rasgos.f, dos.efectos.length, recalcularHechicero(dos).energiaMaldita.actual], [1, 1, 3]);
  assert.match(usarEnFicha(dos, fase, { em: 6 }).error, /te quedan 3/);
  assert.match(usarEnFicha(una, { ...fase, repetir: '' }).error, /usos/);
});

test('dos ranuras guardan por separado', () => {
  const save = rasgo({ id: 's', nombre: 'Save', efecto: 'guardar', turnos: 3, escalado: [{ nivel: 6, turnos: 5, ranuras: 2 }] });
  const enSeis = rasgoEnNivel(save, 6);
  assert.deepEqual([enSeis.turnos, enSeis.ranuras, rasgoEnNivel(save, 5).ranuras], [5, 2, '']);
  const a = usarEnFicha(hechicero({ nivel: 6 }), enSeis, { ranura: 'B' }).ficha;
  const dos = usarEnFicha(a, enSeis, { ranura: 'A' }).ficha;
  assert.deepEqual(dos.guardados.map((g) => g.ranura), ['A', 'B']);
});

test('un voto activo abarata el rasgo, y las fórmulas y mejoras se leen bien', () => {
  const r = rasgo({ id: 'p', nombre: 'Parry', costeCE: '2', voto: 'Speedrun', costeVoto: '1' });
  const con = (estado) => costeDe(r, { votos_vinculantes: [{ nombre: 'speedrun ', estado }] });
  assert.deepEqual([con('activo'), con('inactivo'), con('roto')], ['1', '2', '2']);
  const ficha = hechicero({ nivel: 3 }, { des: 8 });
  const d = recalcularHechicero(ficha);
  assert.deepEqual(['5 + NIVEL × 2', '10', '5 + DES', 'COMP x 5', '2d6', 'mucho'].map((f) => cifraDeFormula(f, ficha, d)), [11, 10, 4, 10, null, null]);
  assert.equal(describirEscalon({ dados: '1d8', turnos: 5 }), 'Los dados pasan a 1d8. Dura 5 turnos.');
  const editado = rasgoParaGuardar({ ...r, turnos: '3', escalado: [{ id: 'b', nivel: 11, dados: '2d8', texto: '' }, { id: 'a', nivel: 6, dados: '1d8', texto: '', turnos: '5' }] });
  assert.deepEqual([editado.turnos, editado.escalado.map((e) => [e.id, e.turnos]), editado.id], [3, [['a', 5], ['b', '']], 'p']);
});

test('el descanso corto solo devuelve los usos que vuelven con él', () => {
  const ficha = hechicero({
    clase_jjk: 'warrior',
    tecnica_innata: { ...tecnicaNueva(), rasgos: [{ ...rasgoNuevo(), id: 'corto', nombre: 'A', usos: '1', recupera: 'corto' }, { ...rasgoNuevo(), id: 'largo', nombre: 'B', usos: '1', recupera: 'largo' }] },
    usos_rasgos: { corto: 1, largo: 1, 'clase-warrior-impavido': 1, 'clase-warrior-imparable': 1 },
  });
  assert.deepEqual(usosTrasDescanso(ficha, false), { largo: 1, 'clase-warrior-imparable': 1 });
  assert.deepEqual(usosTrasDescanso(ficha, true), {});
});

test('una técnica compartida se aprueba y se nota si cambia después', () => {
  const tecnica = { ...tecnicaNueva(), nombre: 'Hilos', rasgos: [{ ...rasgoNuevo({ nivel: 1, nombre: 'Tirón' }), id: 'x' }] };
  const ficha = { id: 'f1', tecnica_innata: tecnica, tecnica_compartida: true };
  assert.equal(tecnicaDeFicha({ ...ficha, tecnica_compartida: false }), null);
  assert.equal(tecnicaDeFicha({ ...ficha, tecnica_innata: { ...tecnica, propia: false } }), null);
  const { estado, huella } = tecnicaDeFicha(ficha);
  assert.equal(estado, 'pendiente');
  // La huella no depende de los identificadores, que cambian al copiarla.
  assert.equal(huellaDe({ ...tecnica, clave: 'otra', rasgos: [{ ...tecnica.rasgos[0], id: 'y' }] }), huella);
  const con = (revision, t = tecnica) => tecnicaDeFicha({ ...ficha, tecnica_innata: t }, { f1: { huella, ...revision } }).estado;
  const tocada = { ...tecnica, rasgos: [{ ...tecnica.rasgos[0], costeCE: '3' }] };
  assert.deepEqual([con({ estado: 'aprobada' }), con({ estado: 'aprobada' }, tocada), con({ estado: 'cambios' }), con({ estado: 'cambios' }, tocada)], ['aprobada', 'retocada', 'cambios', 'corregida']);
  const mesa = leerMesa([{ clave_regla: 'mesa:tecnica:f1', titulo: 'Hilos', descripcion: 'Baja el daño', valor_regla: { estado: 'cambios', huella } }]);
  assert.deepEqual(mesa.tecnicas, { f1: { estado: 'cambios', huella, nota: 'Baja el daño' } });
});

test('una maldición propia va y vuelve de la cuenta entera y no sale en el bestiario de D&D', () => {
  const mia = { id: 'a1', clave: 'vieja', nombre: ' Cienpiés ', grado: 'grado-2', puntosGolpe: '45', lore: 'Vive en el metro.', propia: true };
  const fila = filaDeMaldicion(mia, 'yo');
  assert.deepEqual([fila.id, fila.propietario_id, fila.nombre, fila.fuente, fila.es_srd, fila.caracteristicas.fue], ['a1', 'yo', 'Cienpiés', 'jujutsu', false, 10]);
  assert.ok(fila.tamano && fila.tipo);
  const vuelta = deFilaAMaldicion(fila);
  assert.deepEqual([vuelta.id, vuelta.clave, vuelta.puntosGolpe, vuelta.lore, vuelta.propia], ['a1', 'a1', '45', 'Vive en el metro.', true]);
  assert.equal(deFilaAMaldicion({ id: 'x', caracteristicas: { fue: 10 } }), null);
  assert.deepEqual([esDeDnd(fila), esDeDnd({ nombre: 'Ogro', fuente: 'oculto' }), esDeDnd({ nombre: 'Ogro' })], [false, true, true]);
});

test('el turno de la iniciativa baja los contadores una sola vez', () => {
  const ficha = { id: 'p', puntos_vida: { actual: 9 }, efectos: [{ id: '1', nombre: 'Bendición', turnos: 2 }, { id: '2', nombre: 'Postura', turnos: null }] };
  const primero = crearTurno('camp:1:1:mirna');
  const tras = ponerAlDia(ficha, [primero], 20);
  assert.deepEqual(tras.efectos.map((e) => e.turnos), [1, null]);
  assert.equal(tras.puntos_vida.actual, 9);
  // El mismo turno, llegado desde otro dispositivo o al volver atrás la iniciativa.
  assert.deepEqual(ajustesPendientes(tras, [crearTurno('camp:1:1:mirna')]), []);
  const final = ponerAlDia(tras, [primero, crearTurno('camp:1:2:mirna')], 20);
  assert.deepEqual(final.efectos.map((e) => e.nombre), ['Postura']);
  assert.deepEqual(avisosDeFin(pasarTurno(tras)), [['Se han acabado sus turnos.', 'Termina Bendición']]);
});

test('lo que ya se olvidó para hacer sitio no se vuelve a aplicar', () => {
  const golpes = Array.from({ length: 20 }, (_, i) => crearTurno(`c:${i}`));
  const llena = golpes.reduce((f, g) => aplicarAjuste(f, g, 10), { efectos: [{ id: '1', nombre: 'Largo', turnos: 60 }] });
  assert.equal(llena.efectos[0].turnos, 40);
  // Otra copia más atrasada conserva los primeros: no son nuevos.
  assert.deepEqual(ajustesPendientes(llena, golpes.slice(3, 18)), []);
  assert.deepEqual(ajustesPendientes(llena, [...golpes.slice(8), crearTurno('c:nuevo')]).map((a) => a.id), ['turno:c:nuevo']);
});
