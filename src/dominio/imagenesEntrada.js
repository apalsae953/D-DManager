// Las imágenes propias que abren cada modo. Cada una es { id, sistema, foco, cuenta,
// bajada }: `cuenta` es de quién es la cuenta que la guarda, y `bajada`, que en
// este navegador está solo porque venía de ella.

// La elección guardada es la clave de una escena, 'azar', 'mias' o 'propia:<id>'.
export const MIAS = 'mias';
export const clavePropia = (id) => `propia:${id}`;
const idDe = (clave) => (clave?.startsWith('propia:') ? clave.slice(7) : null);

export const propiasDe = (imagenes, sistema) => imagenes.filter((i) => i.sistema === sistema);

// La elección que de verdad se puede cumplir: una imagen que ya no está vuelve al azar, y una
// escena retirada también, si se dan las `escenas` que quedan.
export function eleccionValida(guardada, propias, hayAntigua = false, escenas = null) {
  if (!guardada) return 'azar';
  if (guardada === 'imagen') return hayAntigua ? guardada : 'azar';
  if (guardada === MIAS) return propias.length ? guardada : 'azar';
  const id = idDe(guardada);
  if (!id && escenas && !escenas.includes(guardada)) return 'azar';
  return id && !propias.some((p) => p.id === id) ? 'azar' : guardada;
}

export const propiaElegida = (eleccion, propias) => propias.find((p) => p.id === idDe(eleccion)) || null;

// Una distinta de la última vez, si hay más de una.
export function sortear(claves, ultima, azar = Math.random) {
  const candidatas = claves.length > 1 ? claves.filter((c) => c !== ultima) : claves;
  return candidatas[Math.floor(azar() * candidatas.length)] ?? null;
}

// Índice guardado en el navegador: puede venir de otra versión o estar roto.
export function leerIndice(texto) {
  try {
    const lista = JSON.parse(texto);
    return Array.isArray(lista) ? lista.filter((i) => i?.id && i.sistema) : [];
  } catch {
    return [];
  }
}

// Las que solo están aquí por la cuenta de otra persona, o de quien ya ha salido.
export const deOtraCuenta = (imagenes, cuenta) => imagenes.filter((i) => i.bajada && i.cuenta !== cuenta);

// Compara lo de este navegador con lo que dice la cuenta. `remotas` son sus filas, sin la
// imagen: { sistema, imagen_id, foco }.
export function cuadrarConCuenta(imagenes, remotas, cuenta) {
  const enCuenta = new Map(remotas.map((r) => [r.imagen_id, r]));
  const borrar = [];
  const lista = [];
  for (const imagen of imagenes) {
    const remota = enCuenta.get(imagen.id);
    if (remota) lista.push({ ...imagen, cuenta, foco: remota.foco });
    else if (imagen.cuenta !== cuenta) lista.push(imagen);
    // Desde otro aparato se ha cambiado o quitado: la que se añadió aquí se queda.
    else if (imagen.bajada) borrar.push(imagen.id);
    else lista.push({ ...imagen, cuenta: null });
  }
  const aqui = new Set(imagenes.map((i) => i.id));
  return { lista, borrar, bajar: remotas.filter((r) => !aqui.has(r.imagen_id)) };
}

// Al guardar una en la cuenta, la que había en ese modo pasa a estar solo aquí.
export const ponerEnCuenta = (imagenes, id, cuenta) => {
  const { sistema } = imagenes.find((i) => i.id === id);
  return imagenes.map((i) => {
    if (i.id === id) return { ...i, cuenta };
    return i.sistema === sistema && i.cuenta === cuenta ? { ...i, cuenta: null, bajada: false } : i;
  });
};

// Lo que se cuenta después de añadir. `cuenta` es 'si', 'fallo' o nada.
export function resumenDeAnadidas({ nuevas, cuenta, entrada }) {
  const una = nuevas === 1;
  const donde = {
    si: una ? 'Está en tu cuenta: la verás en todos tus aparatos.' : 'La primera está en tu cuenta y las demás, en este navegador.',
    fallo: `En tu cuenta no se ha podido guardar: ${una ? 'se queda' : 'se quedan'} en este navegador.`,
  };
  return [
    una ? 'Imagen añadida.' : `${nuevas} imágenes añadidas.`,
    donde[cuenta] || `${una ? 'Se guarda' : 'Se guardan'} en este navegador.`,
    entrada ? '' : `Para ${una ? 'verla' : 'verlas'} al entrar, activa la pantalla de entrada.`,
  ]
    .filter(Boolean)
    .join(' ');
}
