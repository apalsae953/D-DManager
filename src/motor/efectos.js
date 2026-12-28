// Lo que dura unos turnos: los efectos en marcha y, en Jujutsu, las partidas
// guardadas. Viven en la ficha (`efectos` y `guardados`) y valen para todos los modos.
// Con `turnos: null` no se cuenta nada: siguen hasta que se quitan.

export const TURNOS_MAXIMOS = 100;

export const plural = (n, uno, varios) => `${n} ${n === 1 ? uno : varios}`;

// Uno nuevo sustituye al que tuviera el mismo identificador: volver a usar un rasgo
// empieza la cuenta otra vez.
export function ponerEfecto(efectos, efecto) {
  const lista = efectos || [];
  return lista.some((e) => e.id === efecto.id) ? lista.map((e) => (e.id === efecto.id ? efecto : e)) : [...lista, efecto];
}

// Empieza tu siguiente turno: todo lo contado baja uno. Devuelve también lo que se
// acaba, para poder avisarlo.
export function pasarTurno(ficha) {
  const avanzar = (lista) => {
    const siguen = [];
    const acaban = [];
    for (const e of lista || []) {
      if (e.turnos === null || e.turnos === undefined) siguen.push(e);
      else if (e.turnos > 1) siguen.push({ ...e, turnos: e.turnos - 1 });
      else acaban.push(e);
    }
    return [siguen, acaban];
  };
  const [efectos, acabados] = avanzar(ficha.efectos);
  const [guardados, perdidos] = avanzar(ficha.guardados);
  return { efectos, guardados, acabados, perdidos };
}

// Lo que hay que contar cuando algo se acaba: [texto, título] de cada aviso.
export const avisosDeFin = ({ acabados, perdidos }) => [
  ...acabados.map((e) => [e.alAcabar || 'Se han acabado sus turnos.', `Termina ${e.nombre}`]),
  ...perdidos.map((g) => ['Se han acabado sus turnos: hay que volver a guardar.', `Se pierde la partida ${g.ranura}`]),
];

export const hayTurnos = (ficha) => [...(ficha.efectos || []), ...(ficha.guardados || [])].some((e) => e.turnos > 0);

// Un descanso acaba con todo lo que iba por turnos; el largo, también con lo demás.
export function efectosTrasDescanso(ficha, largo) {
  if (!ficha.efectos?.length && !ficha.guardados?.length) return {};
  return { efectos: largo ? [] : (ficha.efectos || []).filter((e) => !e.turnos), guardados: [] };
}
