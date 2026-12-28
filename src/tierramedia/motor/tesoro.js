import { ARTESANIAS, AZOTES, BENDICIONES, CUALIDADES, FORMAS, MALDICIONES, MATERIALES, NOMBRES_FAMOSOS, TESOROS } from '../../datos/tierramedia/tesoro.js';
import { ARMAS, ARMADURAS } from '../../datos/tierramedia/equipo.js';
import { obtenerCultura } from '../../datos/tierramedia/culturas.js';
import { nombreHabilidad } from '../../datos/tierramedia/habilidades.js';
import { uno, varios } from '../../dominio/heroes.js';
import { d } from './aventura.js';
import { objetoDeCatalogo } from './equipo.js';

// Tesoros al azar con las tablas del manual. Lo que sale se puede entregar tal cual.

export function tirarNotacion(notacion, azar = Math.random) {
  const [, n, caras] = notacion.match(/^(\d+)d(\d+)$/);
  return Array.from({ length: Number(n) }, () => d(Number(caras), azar)).reduce((a, b) => a + b, 0);
}
const mayuscula = (t) => t.charAt(0).toUpperCase() + t.slice(1);
// Una piedra al azar, con las caras repetidas de la tabla.
const material = (azar) => uno(uno(MATERIALES, azar), azar);
const sinArticulo = (t) => t.replace(/^(una|un|unas|unos)\s/, '');

function bendicion(azar) {
  let i = d(20, azar) - 1;
  // Con un 20 se tiran dos y se elige: aquí se queda con una.
  while (i === 19) i = d(20, azar) - 1;
  const [habilidad, objetos] = BENDICIONES[i];
  return { habilidad, objeto: uno(objetos, azar) };
}

export function objetoBendito(maravilloso, azar = Math.random, nuevoId = () => crypto.randomUUID()) {
  const primera = bendicion(azar);
  const segunda = maravilloso ? bendicion(azar) : null;
  const habilidades = [...new Set([primera.habilidad, segunda?.habilidad].filter(Boolean))];
  const [hecho, artesania] = uno(ARTESANIAS, azar);
  const nombre = `${mayuscula(sinArticulo(primera.objeto))} con ${material(azar)}`;
  return {
    id: nuevoId(),
    nombre,
    tipo: 'Equipo',
    cantidad: 1,
    peso: 0,
    equipado: false,
    bendicion: { habilidades, clase: maravilloso ? 'maravilloso' : 'artefacto', artesania },
    notas: `${maravilloso ? 'Objeto maravilloso' : 'Artefacto maravilloso'}, obra ${hecho}. Bendice ${habilidades.map(nombreHabilidad).join(' y ')}.`,
  };
}

// Un arma o armadura famosa con sus cualidades y, si toca, contra quién.
export function objetoFamoso(azar = Math.random, nuevoId = () => crypto.randomUUID()) {
  const artesania = uno(['elfica', 'enana', 'numenorea'], azar);
  const esArma = azar() < 0.7;
  const base = esArma ? uno(ARMAS.filter((a) => a.grupo === 'marciales' || a.clave === 'daga' || a.clave === 'arco'), azar) : uno(ARMADURAS.filter((a) => a.clave !== 'camisa-cuero'), azar);
  const sirve = (c) => (!c.de.length || c.de.includes(artesania)) && c.a.some((x) => (esArma ? x === 'arma' || x === (base.distancia ? 'distancia' : 'cuerpo') : x === (base.subtipo === 'Escudo' ? 'escudo' : 'armadura'))) && (c.clave !== 'mithril' || base.clave === 'camisa-malla') && !(c.azote && !AZOTES[artesania]);
  const hay = CUALIDADES.filter(sirve);
  const cuantas = Math.min(hay.length, d(3, azar));
  // Una armadura de Oesternesse no tiene cualidades propias: se queda en obra de enanos.
  if (!hay.length) return objetoFamoso(azar, nuevoId);
  // Al menos una es encantada: todas las de esta lista lo son. No se repite descriptor.
  const cualidades = varios(hay, cuantas, azar);
  const azotes = AZOTES[artesania] ? varios(AZOTES[artesania].de, AZOTES[artesania].n, azar) : [];
  const pieza = objetoDeCatalogo(base.clave, { nuevoId });
  const enanos = obtenerCultura('enanos').nombres;
  const nombre = artesania === 'enana' ? `${base.etiqueta} de ${uno([...enanos.mujeres, ...enanos.hombres], azar)}` : uno(NOMBRES_FAMOSOS, azar)[0];
  return { ...pieza, nombre, equipado: false, famosa: { nombre, base: base.etiqueta, artesania, azotes, cualidades: cualidades.map((c) => c.clave) }, notas: `${base.etiqueta} famosa.` };
}

// Una tirada del tesoro: nada, artefacto, maravilloso o famoso, y la mancha que traiga.
function hallazgo(azar, nuevoId) {
  const d20 = d(20, azar);
  const mancha = d(6, azar);
  if (d20 <= 14) return { d20, objeto: null, sombra: mancha === 1 ? d(3, azar) : 0 };
  if (d20 <= 17) return { d20, objeto: objetoBendito(false, azar, nuevoId), sombra: mancha <= 2 ? d(4, azar) : 0 };
  if (d20 <= 19) return { d20, objeto: objetoBendito(true, azar, nuevoId), sombra: mancha <= 3 ? d(3, azar) + 1 : 0 };
  return { d20, objeto: objetoFamoso(azar, nuevoId), sombra: mancha <= 3 ? d(4, azar) + 1 : 0 };
}

export function tirarTesoro(clave, azar = Math.random, nuevoId = () => crypto.randomUUID()) {
  const tesoro = TESOROS.find((t) => t.clave === clave);
  const hallazgos = Array.from({ length: tesoro.tiradas }, () => hallazgo(azar, nuevoId));
  return {
    clave,
    oro: tirarNotacion(tesoro.oro, azar),
    codicia: tesoro.codicia,
    preciosos: Array.from({ length: tesoro.tiradas }, () => `${mayuscula(uno(FORMAS, azar))} con ${material(azar)}, obra ${uno(ARTESANIAS, azar)[0]}`),
    hallazgos,
    sombra: hallazgos.reduce((t, x) => t + x.sombra, 0),
  };
}
export const maldicionAlAzar = (azar = Math.random) => uno(MALDICIONES, azar);

// Dado de bendición: crece con la competencia. Y cuántos éxitos mágicos permite al día.
export const dadoDeBendicion = (bono) => (bono >= 4 ? 'd8' : bono === 3 ? 'd6' : 'd4');
export const exitosDeBendicion = (objeto, bono) => (objeto.bendicion?.clase === 'maravilloso' ? bono : Math.floor(bono / 2));
