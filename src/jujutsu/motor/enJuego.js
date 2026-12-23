import { SALVACIONES_MUERTE_VACIAS } from '../../motor/estadoCombate.js';
import { plural, ponerEfecto } from '../../motor/efectos.js';
import { gastarEnergia, recalcularHechicero, recuperarEnergia } from './hechicero.js';
import { cifraDeFormula, usosMaximos } from './propias.js';
import { todosLosRasgos } from './clase.js';

// Lo que pasa en la ficha al usar un rasgo: energía, usos, turnos y las partidas que
// guarda o carga. Funciones puras: devuelven la ficha nueva y lo que hay que contar.

export const RANURAS = ['A', 'B', 'C', 'D'];

// ¿Le quedan usos? Sin ellos, algunos rasgos se repiten pagando energía.
export function usosDe(rasgo, hechicero, derivado) {
  const maximo = usosMaximos(rasgo, derivado, hechicero.nivel);
  const gastados = Math.min(maximo, hechicero.usos_rasgos?.[rasgo.id] || 0);
  const agotado = maximo > 0 && gastados >= maximo;
  return { maximo, gastados, agotado, repetible: agotado && Boolean(rasgo.repetir) };
}

// Volver a una partida guardada. Cura hasta lo que se tenía al guardar, con el tope
// del rasgo, y nunca baja la vida. Se van las condiciones que han llegado después.
function cargar(hechicero, derivado, rasgo, partida) {
  const { actual, maximo } = derivado.puntosVida;
  const tope = rasgo.tope ? cifraDeFormula(rasgo.tope, hechicero, derivado) : null;
  const vida = Math.max(actual, Math.min(partida.pv, maximo, tope === null ? maximo : actual + Math.max(0, tope)));
  const antes = hechicero.condiciones || [];
  const siguen = antes.filter((c) => partida.condiciones.includes(c));
  const quitadas = antes.filter((c) => !siguen.includes(c));
  return {
    cambios: {
      puntos_vida: { ...hechicero.puntos_vida, actual: vida },
      condiciones: siguen,
      ...(actual === 0 && vida > 0 ? { salvaciones_muerte: { ...SALVACIONES_MUERTE_VACIAS } } : {}),
    },
    cuenta: [
      vida > actual ? `Recuperas ${plural(vida - actual, 'punto', 'puntos')} de golpe: ahora tienes ${vida}.` : `Te quedas con tus ${actual} puntos de golpe.`,
      quitadas.length ? `Se te quita: ${quitadas.join(', ')}.` : '',
      partida.lugar ? `Vuelves a: ${partida.lugar}.` : 'Vuelves al sitio donde guardaste.',
    ],
  };
}

// `rasgo` llega ya con lo que tiene en su nivel (`rasgoEnNivel`). `em` es la energía
// que se gasta; `ranura`, dónde se guarda; `partida`, cuál se carga.
export function usarEnFicha(hechicero, rasgo, { em = 0, ranura = RANURAS[0], partida } = {}) {
  const derivado = recalcularHechicero(hechicero);
  const { maximo } = derivado.energiaMaldita;
  const { maximo: usos, gastados, agotado, repetible } = usosDe(rasgo, hechicero, derivado);
  if (agotado && !repetible) return { error: `No te quedan usos de «${rasgo.nombre}».` };

  const guardada = rasgo.efecto === 'cargar' ? (hechicero.guardados || []).find((g) => g.id === partida) || hechicero.guardados?.[0] : null;
  if (rasgo.efecto === 'cargar' && !guardada) return { titulo: 'No hay nada que cargar', error: 'Primero tienes que guardar cómo estás.' };

  let ficha = { ...hechicero };
  const cuenta = [];

  if (em) {
    const actual = hechicero.energia_maldita.actual ?? maximo;
    const gasto = gastarEnergia({ ...hechicero.energia_maldita, actual }, em);
    const quedaba = actual + (Number(hechicero.energia_maldita.temporal) || 0);
    if (!gasto.suficiente) return { titulo: 'No te llega la energía', error: `«${rasgo.nombre}» cuesta ${em} EM y te quedan ${quedaba}.` };
    ficha.energia_maldita = { ...hechicero.energia_maldita, actual: gasto.actual, temporal: gasto.temporal };
    cuenta.push(`Gastas ${em} EM y te quedan ${quedaba - em}.`);
  }
  if (usos && !agotado) {
    ficha.usos_rasgos = { ...hechicero.usos_rasgos, [rasgo.id]: gastados + 1 };
    const quedan = usos - gastados - 1;
    cuenta.push(quedan ? `Le ${quedan === 1 ? 'queda' : 'quedan'} ${plural(quedan, 'uso', 'usos')}.` : 'Era su último uso.');
  }

  if (rasgo.efecto === 'energia') {
    const actual = ficha.energia_maldita.actual ?? maximo;
    ficha.energia_maldita = { ...ficha.energia_maldita, actual: recuperarEnergia({ actual }, 1, maximo) };
    cuenta.unshift(actual >= maximo ? 'Ya tenías la energía al máximo.' : `Recuperas 1 EM: ahora tienes ${actual + 1}.`);
  } else if (rasgo.efecto === 'guardar') {
    const turnos = Number(rasgo.turnos) || null;
    const nueva = { id: `partida-${ranura}`, ranura, pv: derivado.puntosVida.actual, condiciones: [...(hechicero.condiciones || [])], turnos, total: turnos, lugar: '' };
    ficha.guardados = [...(hechicero.guardados || []).filter((g) => g.id !== nueva.id), nueva].sort((a, b) => a.ranura.localeCompare(b.ranura));
    cuenta.push(`Quedan guardados tus ${nueva.pv} puntos de golpe${turnos ? ` durante ${plural(turnos, 'turno', 'turnos')}` : ''}.`);
  } else if (rasgo.efecto === 'cargar') {
    const { cambios, cuenta: contado } = cargar(hechicero, derivado, rasgo, guardada);
    ficha = { ...ficha, ...cambios };
    cuenta.push(...contado);
  }

  if (rasgo.turnos && rasgo.efecto !== 'guardar') {
    const turnos = Number(rasgo.turnos) || null;
    ficha.efectos = ponerEfecto(hechicero.efectos, { id: rasgo.id, nombre: rasgo.nombre, turnos, total: turnos, alAcabar: rasgo.alAcabar, dados: rasgo.dados, tipoDados: rasgo.tipoDados });
    if (turnos) cuenta.push(`Dura ${plural(turnos, 'turno', 'turnos')}.`);
  }
  return { ficha, titulo: rasgo.nombre, mensaje: cuenta.filter(Boolean).join(' ') };
}

// Lo que se guarda tras un descanso: los usos que no han vuelto.
export function usosTrasDescanso(hechicero, largo) {
  if (largo) return {};
  const vuelven = new Set(todosLosRasgos(hechicero).filter((r) => r.recupera === 'corto').map((r) => r.id));
  return Object.fromEntries(Object.entries(hechicero.usos_rasgos || {}).filter(([id]) => !vuelven.has(id)));
}
