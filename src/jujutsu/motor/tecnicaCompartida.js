import { PREFIJO_TECNICA } from '../../dominio/mesaCampana.js';
import { hacerPropia } from './propias.js';

// Compartir una técnica con la campaña. Quien juega lo dice en su ficha
// (`tecnica_compartida`) y quien dirige contesta en una fila de la mesa. La
// respuesta guarda la huella de lo que vio: si la técnica cambia, se nota.

export const claveDeTecnica = (fichaId) => `${PREFIJO_TECNICA}${fichaId}`;

// Resumen corto del contenido, sin los identificadores, que cambian solos.
export function huellaDe(tecnica) {
  const contenido = JSON.stringify(hacerPropia(tecnica), (campo, valor) => (campo === 'id' || campo === 'clave' ? undefined : valor));
  let suma = 0x811c9dc5;
  for (let i = 0; i < contenido.length; i += 1) suma = Math.imul(suma ^ contenido.charCodeAt(i), 0x01000193) >>> 0;
  return `${contenido.length}-${suma.toString(36)}`;
}

export const ESTADOS_TECNICA = {
  pendiente: 'Esperando a quien dirige',
  aprobada: 'Aprobada',
  cambios: 'Le piden cambios',
  retocada: 'Ha cambiado desde que se aprobó',
  corregida: 'Corregida, por revisar',
};
export const porRevisar = (estado) => ['pendiente', 'retocada', 'corregida'].includes(estado);

// En qué punto está una ficha con técnica propia; null si no tiene o no la comparte.
export function tecnicaDeFicha(ficha, revisiones = {}) {
  const tecnica = ficha?.tecnica_innata;
  if (!tecnica?.propia || !ficha.tecnica_compartida) return null;
  const revision = revisiones[ficha.id];
  const huella = huellaDe(tecnica);
  const igual = revision?.huella === huella;
  const estado = !revision ? 'pendiente' : revision.estado === 'aprobada' ? (igual ? 'aprobada' : 'retocada') : igual ? 'cambios' : 'corregida';
  return { ficha, tecnica, huella, estado, nota: revision?.nota || '' };
}
