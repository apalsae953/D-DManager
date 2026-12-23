import { guardarLocal } from './almacen.js';

// Fichas cambiadas en este navegador que aún no han llegado a la cuenta, con la
// hora del último cambio. Sobrevive a recargar la página: así, lo escrito sin
// conexión se sube después en vez de pisarse con lo que haya en la cuenta.
const CLAVE = 'dnd_sin_guardar';

function leer() {
  try {
    return JSON.parse(localStorage.getItem(CLAVE)) || {};
  } catch {
    return {};
  }
}

// Devuelve la hora apuntada, para poder quitar luego justo esa marca.
export function marcarSinGuardar(id) {
  const hora = Date.now();
  guardarLocal(CLAVE, { ...leer(), [id]: hora });
  return hora;
}

// Con `hora`, solo si no ha habido otro cambio después de ese.
export function marcarGuardada(id, hora) {
  const { [id]: apuntada, ...resto } = leer();
  if (apuntada && (!hora || hora === apuntada)) guardarLocal(CLAVE, resto);
}

// Manda la copia de aquí solo si se tocó después que la de la cuenta: si alguien
// siguió con la ficha en otro dispositivo, esa es la buena.
export function mandaLaCopiaLocal(id, actualizadoEn) {
  const hora = leer()[id];
  return Boolean(hora) && hora >= Date.parse(actualizadoEn);
}
