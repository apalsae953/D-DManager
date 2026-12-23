import test from 'node:test';
import assert from 'node:assert/strict';
import { analizarNotacion, combinarModos, notacionDe, sumarDados, tirarD20, tirarNotacion } from '../src/motor/dados.js';
import {
  aplicarDanio, cdConcentracion, curar, descansoCorto, descansoLargo, espaciosMaximos, ganarTemporales, resolverSalvacionMuerte,
} from '../src/motor/estadoCombate.js';
import { guardarLocal } from '../src/servicios/almacen.js';
import { retratoPesado } from '../src/servicios/imagenes.js';
import { MALDICIONES_COMPENDIO } from '../src/datos/jujutsu/maldiciones.js';
import { FICHAS_MALDICIONES } from '../src/datos/jujutsu/fichasMaldiciones.js';
import { bestiarioCompleto } from '../src/dominio/bestiario.js';
import { mandaLaCopiaLocal, marcarGuardada, marcarSinGuardar } from '../src/servicios/sinGuardar.js';
import { combateDeMaldicion, desafioNumerico, pxDeMaldicion } from '../src/jujutsu/motor/maldiciones.js';

// Azar que devuelve en orden las caras pedidas: [cara, carasDelDado].
const trucado = (...pares) => { let i = 0; return () => { const [cara, de] = pares[i++]; return (cara - 1) / de; }; };

test('la notación ignora el tipo de daño y suma los sueltos', () => {
  assert.deepEqual(analizarNotacion('1d8 Cortante'), { grupos: [{ cantidad: 1, caras: 8, signo: 1 }], modificador: 0 });
  assert.deepEqual(analizarNotacion('2d6 + 3'), { grupos: [{ cantidad: 2, caras: 6, signo: 1 }], modificador: 3 });
  assert.equal(analizarNotacion('1d8+1d4-1').grupos.length, 2);
  assert.equal(analizarNotacion('1d8+1d4-1').modificador, -1);
  assert.equal(analizarNotacion('d20').grupos[0].cantidad, 1);
  assert.equal(analizarNotacion('—'), null);
  assert.equal(analizarNotacion(undefined), null);
});

test('el crítico dobla los dados pero no el modificador', () => {
  const r = tirarNotacion('1d8+3', { critico: true, azar: trucado([5, 8], [6, 8]) });
  assert.equal(r.total, 14);
  assert.equal(r.notacion, '2d8 + 3');
  assert.equal(tirarNotacion('2d6', { multiplicadorDados: 3 }).grupos[0].resultados.length, 6);
});

test('ventaja, desventaja y rango de crítico', () => {
  assert.equal(tirarD20({ modo: 'ventaja', azar: trucado([4, 20], [17, 20]) }).natural, 17);
  assert.equal(tirarD20({ modo: 'desventaja', azar: trucado([4, 20], [17, 20]) }).natural, 4);
  assert.equal(tirarD20({ azar: trucado([19, 20]) }).critico, false);
  assert.equal(tirarD20({ rangoCritico: 19, azar: trucado([19, 20]) }).critico, true);
  assert.equal(combinarModos('ventaja', 'desventaja'), 'normal');
  assert.equal(combinarModos('normal', 'ventaja'), 'ventaja');
});

test('los temporales absorben antes y no se acumulan', () => {
  assert.deepEqual(aplicarDanio({ actual: 10, temporales: 5 }, 8), { actual: 7, temporales: 0, exceso: 0 });
  assert.deepEqual(aplicarDanio({ actual: 6, temporales: 0 }, 20), { actual: 0, temporales: 0, exceso: 14 });
  assert.equal(ganarTemporales(8, 5), 8);
  assert.equal(curar({ actual: 9, maximo: 12 }, 50), 12);
  assert.equal(cdConcentracion(7), 10);
  assert.equal(cdConcentracion(31), 15);
});

test('salvaciones de muerte', () => {
  assert.equal(resolverSalvacionMuerte({ exitos: 0, fallos: 1 }, 1).desenlace, 'muere');
  assert.equal(resolverSalvacionMuerte({ exitos: 2, fallos: 2 }, 10).desenlace, 'estable');
  assert.equal(resolverSalvacionMuerte({ exitos: 0, fallos: 2 }, 20).desenlace, 'recupera');
  assert.equal(resolverSalvacionMuerte(undefined, 9).fallos, 1);
});

const mago = { clase: 'mago', nivel: 5, espacios_actuales: [0, 1, 0], puntos_vida: { actual: 3, temporales: 4, dados_golpe_usados: 5 }, agotamiento: 2 };
const brujo = { clase: 'brujo', nivel: 5, espacios_actuales: [null, null, 0], puntos_vida: { actual: 3 } };

test('descanso largo', () => {
  const c = descansoLargo(mago);
  assert.equal(c.puntos_vida.actual, null);
  assert.equal(c.puntos_vida.dados_golpe_usados, 3); // recupera 2 de 5
  assert.equal(c.espacios_actuales, null);
  assert.equal(c.agotamiento, 1);
});

test('descanso corto: solo el brujo recupera espacios', () => {
  const c = descansoCorto(mago, { dadosGastados: 0, curacion: 4, vida: { actual: 3, maximo: 22 } });
  assert.equal(c.puntos_vida.actual, 7);
  assert.equal(c.espacios_actuales, undefined);
  const b = descansoCorto(brujo, { dadosGastados: 2, curacion: 9, vida: { actual: 3, maximo: 30 } });
  assert.equal(b.espacios_actuales[2], 2);
  assert.equal(b.puntos_vida.dados_golpe_usados, 2);
  assert.equal(espaciosMaximos({ espacios: [], espaciosPacto: { nivelEspacio: 3, espacios: 2 } }, 3), 2);
  assert.equal(espaciosMaximos({ espacios: [4, 2] }, 2), 2);
});

import { efectosZona, golpeMaldito, registrarFlashNegro } from '../src/jujutsu/motor/ataques.js';
import { efectoEnTirada } from '../src/datos/condiciones.js';

test('Golpe Maldito según manipulación y EM disponible', () => {
  const base = { bonoCompetencia: 3, modificadorEM: 4, energiaActual: 20 };
  assert.equal(golpeMaldito({ ...base, manipulacion: 'basica' }).maximo, 3);
  assert.equal(golpeMaldito({ ...base, manipulacion: 'maestria' }).maximo, 7);
  assert.equal(golpeMaldito({ ...base, manipulacion: 'avanzada' }).notacion(3), '6d6');
  assert.equal(golpeMaldito({ ...base, energiaActual: 1, manipulacion: 'habil' }).maximo, 1);
});

test('La Zona se acumula con cada Flash Negro', () => {
  let a = registrarFlashNegro({ total: 2, flashes_negros: 0, zona_activa: false });
  assert.deepEqual([a.total, a.flashes_negros, efectosZona(a).rangoFlash], [3, 1, 19]);
  a = registrarFlashNegro(a);
  assert.equal(efectosZona(a).rangoCritico, 18);
  assert.equal(efectosZona({ ...a, zona_activa: false }).ventaja, false);
});

test('las condiciones afectan a la tirada que toca', () => {
  assert.deepEqual(efectoEnTirada({ condiciones: ['Envenenado'] }, 'pruebas').modos, ['desventaja']);
  assert.deepEqual(efectoEnTirada({ condiciones: ['Envenenado'] }, 'salvaciones', 'con').modos, []);
  assert.deepEqual(efectoEnTirada({ condiciones: ['Apresado'] }, 'salvaciones', 'des').modos, ['desventaja']);
  assert.equal(efectoEnTirada({ condiciones: ['Paralizado'] }, 'salvaciones', 'fue').falla, true);
  assert.deepEqual(efectoEnTirada({ agotamiento: 1 }, 'ataque').modos, []);
  assert.deepEqual(efectoEnTirada({ agotamiento: 3 }, 'ataque').modos, ['desventaja']);
});

import { buscar, normalizar } from '../src/dominio/busqueda.js';
import { leerCopia, prepararCopia } from '../src/dominio/copiaFicha.js';

test('el buscador ignora tildes y ordena por parecido', () => {
  const elementos = [
    { id: 1, grupo: 'A', titulo: 'Muro de fuego' },
    { id: 2, grupo: 'A', titulo: 'Fuego feérico' },
    { id: 3, grupo: 'B', titulo: 'Dragón rojo', claves: 'fuego' },
  ];
  assert.equal(normalizar(' Dragón '), 'dragon');
  assert.deepEqual(buscar(elementos, 'FUEGO').map((g) => g.elementos.map((e) => e.id)), [[2, 1], [3]]);
  assert.equal(buscar(elementos, 'dragon')[0].elementos[0].id, 3);
  assert.deepEqual(buscar(elementos, '  '), []);
});

test('una ficha exportada vuelve igual y sin datos de la cuenta', () => {
  const ficha = { id: 'x', usuario_id: 'u', partida_id: 'c', nombre: 'Lía', nivel: 3, avatar: 'https://a.b/c.png', puntos_vida: { actual: 7 } };
  const copia = prepararCopia(ficha);
  assert.equal('id' in copia.ficha || 'usuario_id' in copia.ficha || 'partida_id' in copia.ficha, false);
  assert.deepEqual(leerCopia(JSON.stringify(copia), 'dnd'), { nombre: 'Lía', nivel: 3, avatar: 'https://a.b/c.png', puntos_vida: { actual: 7 } });
  assert.throws(() => leerCopia(JSON.stringify(copia), 'jujutsu'), /es de D&D/);
  assert.throws(() => leerCopia('{"a":1}', 'dnd'), /no es una ficha/);
  assert.throws(() => leerCopia('no', 'dnd'), /dañado/);
  assert.equal(leerCopia(JSON.stringify({ ...copia, ficha: { nombre: 'a', avatar: 'javascript:1', nivel: 99 } }), 'dnd').avatar, null);
});

import { ajustesPendientes, aplicarAjuste, crearAjuste, ponerAlDia } from '../src/dominio/ajustesMesa.js';
import { filaATirada, tiradaAFila } from '../src/dominio/tiradasMesa.js';
import { cruz, dadosPara, formaDe, girar, leerDado, punto, resultadosDe, unitario } from '../src/dados3d/formas.js';
import { MundoDados } from '../src/dados3d/fisica.js';

test('el daño del máster gasta temporales y nunca se aplica dos veces', () => {
  const ficha = { puntos_vida: { actual: null, temporales: 5 } };
  const golpe = crearAjuste('danio', 12);
  const herida = ponerAlDia(ficha, [golpe], 30);
  assert.deepEqual([herida.puntos_vida.actual, herida.puntos_vida.temporales], [23, 0]);
  assert.equal(ponerAlDia(herida, [golpe], 30), herida);
  assert.deepEqual(ajustesPendientes(herida, [golpe]), []);
  assert.deepEqual(ajustesPendientes(herida, undefined), []);
  // El jugador se había curado 3 sin guardar: el golpe se suma a lo suyo.
  assert.equal(ponerAlDia({ puntos_vida: { actual: 10 } }, [golpe], 30).puntos_vida.actual, 0);
});

test('caer, seguir recibiendo y levantarse desde la iniciativa', () => {
  const caida = aplicarAjuste({ puntos_vida: { actual: 8 }, concentracion: 'Bendición' }, crearAjuste('danio', 9), 20);
  assert.deepEqual([caida.puntos_vida.actual, caida.concentracion, caida.salvaciones_muerte], [0, '', { exitos: 0, fallos: 0 }]);
  assert.equal(aplicarAjuste(caida, crearAjuste('danio', 1), 20).salvaciones_muerte.fallos, 1);
  assert.equal(aplicarAjuste({ puntos_vida: { actual: 8 } }, crearAjuste('danio', 28), 20).salvaciones_muerte.fallos, 3);
  const levantada = aplicarAjuste({ ...caida, salvaciones_muerte: { exitos: 1, fallos: 2 } }, crearAjuste('cura', 99), 20);
  assert.deepEqual([levantada.puntos_vida.actual, levantada.salvaciones_muerte.fallos], [20, 0]);
  assert.equal(aplicarAjuste(caida, crearAjuste('fijar', 7), 20).puntos_vida.actual, 7);
  let muchas = { puntos_vida: { actual: 20 } };
  for (let i = 0; i < 40; i += 1) muchas = aplicarAjuste(muchas, crearAjuste('cura', 1), 20);
  assert.equal(muchas.ajustes_mesa.length, 15);
});

test('una tirada compartida llega igual al resto de la mesa', () => {
  const ida = (t) => filaATirada({ ...tiradaAFila({ id: 'a', ...t }, { usuarioId: 'u1', partidaId: 'p' }), creado_en: '2026-12-22T10:00:00Z' });
  const ventaja = ida({ tipo: 'd20', titulo: 'Sigilo', ...tirarD20({ modificador: 4, modo: 'ventaja', azar: trucado([6, 20], [20, 20]) }) });
  assert.deepEqual([ventaja.natural, ventaja.modo, ventaja.critico, ventaja.total], [20, 'ventaja', true, 24]);
  assert.equal(ida({ tipo: 'd20', ...tirarD20({ modo: 'desventaja', azar: trucado([6, 20], [1, 20]) }) }).pifia, true);
  const danio = ida({ tipo: 'dados', titulo: 'Daño', ...tirarNotacion('1d8+1d6+3', { azar: trucado([5, 8], [2, 6]) }) });
  assert.deepEqual([danio.tipo, danio.grupos[0].resultados, danio.total], ['dados', [5, 2], 10]);

  const quien = (fila) => filaATirada({ notacion: '1d6', ...fila }, { usuarioId: 'yo', masterId: 'dm' }).quien;
  assert.equal(quien({ usuario_id: 'yo', personajes: { nombre: 'Lía' } }), 'Tú');
  assert.equal(quien({ usuario_id: 'u1', personajes: { nombre: 'Lía' }, perfiles: { nombre_visible: 'Ana' } }), 'Lía');
  assert.equal(quien({ usuario_id: 'dm', perfiles: { nombre_visible: 'Ana' } }), 'Máster');
  assert.equal(quien({ usuario_id: 'u1', perfiles: { nombre_visible: 'Ana' } }), 'Ana');
});

test('los dados 3D tienen todas sus caras, sin repetir y compensadas', () => {
  for (const caras of [4, 6, 8, 10, 12, 20]) {
    const forma = formaDe(caras);
    const bajo = caras === 10 ? 0 : 1;
    assert.equal(forma.lados.length, caras);
    assert.deepEqual([...forma.valores].sort((a, b) => a - b), Array.from({ length: caras }, (_, i) => i + bajo));
    if (caras === 4) continue;
    // Las caras opuestas suman siempre lo mismo.
    forma.lados.forEach((lado, i) => {
      const opuesta = forma.lados.findIndex((l) => punto(l.normal, lado.normal) < -0.999);
      assert.equal(forma.valores[i] + forma.valores[opuesta], 2 * bajo + caras - 1);
    });
  }
});

test('se lee el número que queda arriba', () => {
  for (const caras of [4, 6, 8, 10, 12, 20]) {
    const forma = formaDe(caras);
    forma.direcciones.forEach((d, i) => {
      // Giro que lleva esa dirección hacia arriba.
      const arriba = [0, 1, 0];
      const eje = cruz(d, arriba);
      const largo = Math.hypot(...eje);
      const angulo = Math.atan2(largo, punto(d, arriba));
      const u = largo < 1e-9 ? [1, 0, 0] : unitario(eje);
      const s = Math.sin(angulo / 2);
      const giro = { x: u[0] * s, y: u[1] * s, z: u[2] * s, w: Math.cos(angulo / 2) };
      assert.ok(Math.abs(girar(d, giro)[1] - 1) < 1e-9);
      assert.equal(leerDado(forma, giro).valor, forma.valores[i]);
    });
  }
});

test('del dado físico al resultado: el d10 y el d100', () => {
  assert.deepEqual(resultadosDe(10, [0, 7]), [10, 7]);
  assert.deepEqual(resultadosDe(100, [0, 0]), [100]);
  assert.deepEqual(resultadosDe(100, [0, 5]), [5]);
  assert.deepEqual(resultadosDe(100, [9, 0]), [90]);
  assert.equal(dadosPara(100).length, 2);
  assert.equal(dadosPara(6, 3).length, 3);
});

test('varios dados lanzados con la mano se suman y se agrupan por tipo', () => {
  assert.equal(notacionDe([20, 6, 6]), '1d20 + 2d6');
  assert.equal(notacionDe([]), '');
  const r = sumarDados([{ caras: 8, valor: 5 }, { caras: 6, valor: 2 }, { caras: 6, valor: 6 }]);
  assert.equal(r.notacion, '1d8 + 2d6');
  assert.equal(r.total, 13);
  assert.deepEqual(r.grupos.map((g) => g.resultados), [[5], [2, 6]]);
  // La mesa la lee como una suma, no como una prueba de d20.
  const fila = tiradaAFila({ id: 'x', tipo: 'dados', titulo: r.notacion, ...sumarDados([{ caras: 20, valor: 20 }, { caras: 4, valor: 3 }]) }, { usuarioId: 'u', partidaId: 'p' });
  const leida = filaATirada(fila, { usuarioId: 'otro' });
  assert.equal(leida.tipo, 'dados');
  assert.equal(leida.total, 23);
});

test('al repetir algunos dados, los demás no se mueven', () => {
  const mundo = new MundoDados();
  mundo.poner([6, 6, 8, 20]);
  const tirar = (cuales) => {
    cuales.forEach((i) => {
      mundo.dados[i].cuerpo.position.set((i - 1.5) * 2.4, 2.7, 2);
      mundo.lanzar(mundo.dados[i], 12, -14);
    });
    for (let t = 0; t < 9 && !mundo.quietos(); t += 0.05) mundo.avanzar(0.05);
    cuales.forEach((i) => mundo.coger(mundo.dados[i]));
  };
  tirar([0, 1, 2, 3]);
  const foto = (i) => [...mundo.dados[i].cuerpo.position.toArray(), ...mundo.dados[i].cuerpo.quaternion.toArray(), mundo.leer()[i].valor];
  for (let vez = 0; vez < 12; vez++) {
    const quietos = [foto(1), foto(3)];
    tirar([0, 2]);
    [foto(1), foto(3)].flat().forEach((x, i) => assert.ok(Math.abs(x - quietos.flat()[i]) < 1e-9));
  }
});

test('quedarse sin espacio en el navegador no lanza ningún error', () => {
  const lleno = () => { throw new DOMException('exceeded the quota', 'QuotaExceededError'); };
  globalThis.localStorage = { setItem: lleno, removeItem: lleno };
  assert.equal(guardarLocal('ficha', { nombre: 'Lía' }), false);
  const guardado = {};
  globalThis.localStorage = { setItem: (c, v) => { guardado[c] = String(v); }, removeItem: (c) => { delete guardado[c]; } };
  assert.equal(guardarLocal('ficha', { nombre: 'Lía' }), true);
  assert.deepEqual(JSON.parse(guardado.ficha), { nombre: 'Lía' });
  assert.equal(guardarLocal('ficha', null), true);
  assert.equal('ficha' in guardado, false);
  delete globalThis.localStorage;
});

test('solo se consideran pesadas las fotos incrustadas enormes', () => {
  assert.equal(retratoPesado(`data:image/png;base64,${'A'.repeat(5_000_000)}`), true);
  assert.equal(retratoPesado(`data:image/webp;base64,${'A'.repeat(90_000)}`), false);
  assert.equal(retratoPesado('https://ejemplo.es/retrato.png'), false);
  assert.equal(retratoPesado(null), false);
});

test('todas las maldiciones tienen ficha y sus cifras cuadran con sus dados', () => {
  assert.equal(MALDICIONES_COMPENDIO.length, Object.keys(FICHAS_MALDICIONES).length);
  // Media de una notación, redondeada hacia abajo como en los bloques de 5e.
  const media = (notacion) => {
    const { grupos, modificador } = analizarNotacion(notacion);
    return Math.floor(grupos.reduce((suma, g) => suma + (g.cantidad * (g.caras + 1)) / 2, modificador));
  };
  for (const m of MALDICIONES_COMPENDIO) {
    const { ficha } = m;
    assert.equal(ficha.pv, media(ficha.formulaPv), `${m.etiqueta}: puntos de vida`);
    assert.equal(ficha.car.length, 6, m.etiqueta);
    assert.ok(pxDeMaldicion(m) > 0, `${m.etiqueta}: desafío`);
    assert.ok(ficha.acciones.length > 0, m.etiqueta);
    const rasgos = [ficha.rasgos, ficha.acciones, ficha.accionesAdicionales, ficha.reacciones, ficha.accionesLegendarias].flat().filter(Boolean);
    for (const r of rasgos) {
      assert.ok(r.nombre && r.etiqueta && r.texto, m.etiqueta);
      // «7 (1d8 + 3)»: la media escrita tiene que salir de sus dados.
      for (const [, escrita, dados] of r.texto.matchAll(/(\d+) \((\d+d\d+(?: \+ \d+)?)\)/g)) {
        assert.equal(Number(escrita), media(dados), `${m.etiqueta}, ${r.etiqueta}: ${dados}`);
      }
    }
  }
});

test('una maldición entra en iniciativa con sus cifras', () => {
  const dragon = MALDICIONES_COMPENDIO.find((m) => m.clave === 'rainbow-dragon');
  assert.deepEqual(combateDeMaldicion(dragon), { vida: 328, armadura: 24, energia: 80, iniciativa: 3 });
  // Las propias son texto libre: se usa lo que haya escrito quien la creó.
  const propia = { puntosGolpe: '45 (6d8 + 18)', claseArmadura: '15', energiaMaldita: '', cr: '1/2' };
  assert.deepEqual(combateDeMaldicion(propia), { vida: 45, armadura: 15, energia: 0, iniciativa: 0 });
  assert.deepEqual(combateDeMaldicion({ cr: '' }), { vida: 8, armadura: 12, energia: 0, iniciativa: 0 });
  assert.equal(desafioNumerico('1/4'), 0.25);
  assert.equal(desafioNumerico('17+'), 17);
  assert.equal(desafioNumerico('—'), null);
});

test('en el bestiario conviven criaturas con el mismo nombre', () => {
  const oficiales = [{ id: 'o1', nombre: 'Ogro' }, { id: 'o2', nombre: 'Lobo' }];
  const creadas = [
    { id: 'a', nombre: 'Lince', propietario_id: 'yo' },
    { id: 'b', nombre: 'Lince', propietario_id: 'otra' },
    { id: 'c', nombre: ' lobo', propietario_id: 'yo' },
    { id: 'd', nombre: 'OGRO', propietario_id: 'otra' },
  ];
  const ids = bestiarioCompleto(oficiales, creadas, 'yo').map((m) => m.id);
  // La versión propia sustituye a la oficial; la de otra persona no la tapa.
  assert.deepEqual(ids.sort(), ['a', 'b', 'c', 'o1']);
});

test('lo escrito sin conexión manda solo si es más nuevo que lo de la cuenta', () => {
  const datos = {};
  globalThis.localStorage = { getItem: (k) => datos[k] ?? null, setItem: (k, v) => { datos[k] = v; }, removeItem: (k) => { delete datos[k]; } };
  try {
    const hora = marcarSinGuardar('f1');
    assert.equal(mandaLaCopiaLocal('f1', new Date(hora - 1000).toISOString()), true);
    assert.equal(mandaLaCopiaLocal('f1', new Date(hora + 1000).toISOString()), false);
    assert.equal(mandaLaCopiaLocal('f2', new Date(0).toISOString()), false);
    marcarGuardada('f1', hora - 1); // un guardado viejo no borra la marca de uno nuevo
    assert.equal(mandaLaCopiaLocal('f1', new Date(0).toISOString()), true);
    marcarGuardada('f1', hora);
    assert.equal(mandaLaCopiaLocal('f1', new Date(0).toISOString()), false);
  } finally {
    delete globalThis.localStorage;
  }
});
