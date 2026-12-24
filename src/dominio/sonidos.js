import { normalizar } from './busqueda.js';

// Sonidos propios para el ambiente: audios que cada persona añade y que se quedan en su
// aparato. Por la mesa viajan solo el nombre y la huella del archivo, así que a cada
// jugador le suena si tiene ese mismo audio.

export const AMBIENTE_PROPIO = 'propio';
export const LARGO_NOMBRE = 60;

const EXTENSION = /\.(mp3|m4a|m4b|aac|ogg|oga|opus|wav|flac|weba|webm|aiff?|mp4)$/i;

// Algunos móviles entregan el archivo sin decir de qué tipo es.
export const esAudio = ({ type = '', name = '' }) => type.startsWith('audio/') || EXTENSION.test(name);

export const nombreDeSonido = (archivo) =>
  archivo
    .replace(/\.[a-z0-9]{2,4}$/i, '')
    .replace(/[_\s]+/g, ' ')
    .trim()
    .slice(0, LARGO_NOMBRE)
    .trim() || 'Sonido sin nombre';

export const ambienteDe = ({ id, nombre }) => ({ clave: AMBIENTE_PROPIO, huella: id, nombre });

// El audio de este aparato que corresponde a lo que suena en la mesa. Al enviarlo, algunas
// aplicaciones lo vuelven a comprimir y cambia la huella: entonces vale que se llame igual.
export function sonidoDeMesa(ambiente, sonidos) {
  if (ambiente?.clave !== AMBIENTE_PROPIO) return null;
  const nombre = normalizar(ambiente.nombre || '');
  return sonidos.find((s) => s.id === ambiente.huella) || (nombre && sonidos.find((s) => normalizar(s.nombre) === nombre)) || null;
}

export const pesoLegible = (bytes) => {
  const megas = bytes / 1048576;
  return megas < 0.1 ? `${Math.max(1, Math.round(bytes / 1024))} kB` : `${megas.toLocaleString('es-ES', { maximumFractionDigits: megas < 10 ? 1 : 0 })} MB`;
};
