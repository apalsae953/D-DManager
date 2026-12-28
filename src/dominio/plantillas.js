import { PLANTILLAS_DND, PLANTILLAS_JUJUTSU } from '../datos/plantillasCampana.js';
import { PLANTILLAS_TIERRA_MEDIA } from '../datos/tierramedia/plantillas.js';
import { historiaDeGuion } from './historias.js';
import { nuevaFaccion, nuevaMision, nuevoPnj } from './mundo.js';
import { SISTEMA_JUJUTSU, SISTEMA_TIERRA_MEDIA } from './sistemas.js';

const PLANTILLAS = { [SISTEMA_JUJUTSU]: PLANTILLAS_JUJUTSU, [SISTEMA_TIERRA_MEDIA]: PLANTILLAS_TIERRA_MEDIA };
export const plantillasDe = (sistema) => PLANTILLAS[sistema] || PLANTILLAS_DND;

// El mundo con el que empieza una campaña hecha con una plantilla. La misión principal
// ya la conocen los jugadores; el resto lo va enseñando quien dirige.
export function mundoDePlantilla(plantilla) {
  return {
    historias: [historiaDeGuion(plantilla.historia)],
    misiones: plantilla.misiones.map(([titulo, texto, tipo, recompensa]) => nuevaMision({ titulo, texto, tipo, recompensa, publica: tipo === 'principal' })),
    pnj: plantilla.pnj.map((p) => nuevoPnj(p)),
    facciones: plantilla.facciones.map(([nombre, tipo, texto, reputacion]) => nuevaFaccion({ nombre, tipo, texto, reputacion })),
    sucesos: [],
  };
}

// Reglas de la casa habituales. Al crear la campaña, las marcadas pasan a «Normas de la
// casa», donde las leen los jugadores.
export const REGLAS_COMUNES = [
  { clave: 'critico', titulo: 'Los críticos duelen siempre', texto: 'En un crítico, los dados de más hacen el máximo en lugar de tirarse.' },
  { clave: 'pociones', titulo: 'Beber una poción es una acción adicional', texto: 'Dársela a otra persona sigue siendo una acción.' },
  { clave: 'inspiracion', titulo: 'La inspiración se guarda', texto: 'Se puede acumular hasta 3 y gastarla para repetir cualquier tirada propia.' },
  { clave: 'muerte', titulo: 'Las tiradas de muerte son secretas', texto: 'Solo las ven quien las hace y quien dirige.' },
  { clave: 'hitos', titulo: 'Se sube de nivel por hitos', texto: 'Quien dirige avisa cuando toca subir; no se cuentan puntos de experiencia.' },
  { clave: 'respeto', titulo: 'Se puede parar en cualquier momento', texto: 'Si una escena incomoda a alguien, se dice y se cambia sin dar explicaciones.' },
];
