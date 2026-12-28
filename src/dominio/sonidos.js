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

// --- Por qué minuto va -------------------------------------------------------------

const segundos = (valor) => (Number.isFinite(valor) && valor > 0 ? valor : 0);

// Lo que viaja por la mesa para que un audio vaya por el mismo sitio en todos los
// aparatos: en qué segundo estaba, a qué hora, y dónde empieza cada vuelta.
export const salidaDe = (segundo, inicio, ahora = Date.now()) => ({ segundo: segundos(segundo), en: ahora, inicio: segundos(inicio) });

// Por dónde va ahora algo que salió con `salidaDe`. Al acabar vuelve a su comienzo.
export function segundoDe(desde, dura, ahora = Date.now()) {
  const inicio = segundos(desde?.inicio);
  const va = segundos(desde?.segundo) + segundos((ahora - (desde?.en ?? ahora)) / 1000);
  if (!(dura > 0) || !Number.isFinite(dura) || va < dura) return va;
  return inicio < dura ? inicio + ((va - dura) % (dura - inicio)) : va % dura;
}

// «1:05» o, si dura horas, «1:02:05».
export function aReloj(valor) {
  const total = Math.floor(segundos(valor));
  const [h, m, s] = [Math.floor(total / 3600), Math.floor(total / 60) % 60, total % 60];
  const dos = (n) => String(n).padStart(2, '0');
  return h ? `${h}:${dos(m)}:${dos(s)}` : `${m}:${dos(s)}`;
}

// Lo contrario, de lo que escriba alguien: «1:30», «1.30» o solo los minutos, «2».
// Devuelve null si no se entiende.
export function deReloj(escrito) {
  const partes = String(escrito).trim().split(/\s*[:.,'\s]\s*/);
  if (partes.length > 3 || partes.some((p) => !/^\d{1,3}$/.test(p))) return null;
  const n = partes.map(Number);
  if (n.length === 1) return n[0] * 60;
  if (n.slice(1).some((x) => x > 59)) return null;
  return n.reduce((suma, x) => suma * 60 + x, 0);
}
