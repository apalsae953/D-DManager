import { useSyncExternalStore } from 'react';
import { crearCajon, pedirQueSeQuede } from '../../servicios/cajonLocal.js';
import { FOTOS } from './fotos.js';

// Cualquier foto del modo se puede cambiar por una propia, por ejemplo un fotograma. Se
// queda en este navegador, en IndexedDB: no sube a la cuenta ni la ve nadie más.
const LADO = 1920;
const hacer = crearCajon('figuras-tierramedia', 'figuras');
let propias = {}; // clave → dirección de la imagen
const oyentes = new Set();
const publicar = (nuevas) => {
  propias = nuevas;
  oyentes.forEach((f) => f());
};
const escuchar = (f) => {
  oyentes.add(f);
  return () => oyentes.delete(f);
};

if (typeof indexedDB !== 'undefined') {
  hacer('readonly', (cajon) => cajon.getAll())
    .then((guardadas) => guardadas.length && publicar(Object.fromEntries(guardadas.map((g) => [g.id, URL.createObjectURL(g.imagen)]))))
    .catch(() => {}); // sin almacén se quedan las de serie
}

// Devuelve una función que da la foto de una clave: la propia, si la hay, o la de serie.
export function useFotos() {
  const mias = useSyncExternalStore(escuchar, () => propias);
  return (clave) => {
    const foto = FOTOS[clave];
    if (!foto || !mias[clave]) return foto || null;
    return { ...foto, imagen: mias[clave], mini: mias[clave], foco: '50% 35%', propia: true };
  };
}
export const useFoto = (clave) => useFotos()(clave);

export async function ponerFoto(clave, archivo) {
  if (!archivo?.type.startsWith('image/')) throw new Error('Tiene que ser una imagen: JPG, PNG o WebP.');
  const original = await createImageBitmap(archivo).catch(() => {
    throw new Error('No se ha podido leer la imagen. Prueba con un JPG o un PNG.');
  });
  const escala = Math.min(1, LADO / Math.max(original.width, original.height));
  const lienzo = document.createElement('canvas');
  lienzo.width = Math.max(4, Math.round(original.width * escala));
  lienzo.height = Math.max(4, Math.round(original.height * escala));
  lienzo.getContext('2d').drawImage(original, 0, 0, lienzo.width, lienzo.height);
  original.close();
  // Safari no escribe WebP y da un PNG, que vale igual.
  const imagen = await new Promise((listo) => lienzo.toBlob(listo, 'image/webp', 0.88));
  if (!imagen) throw new Error('No se ha podido preparar la imagen. Prueba con una más pequeña.');
  await hacer('readwrite', (cajon) => cajon.put({ id: clave, imagen }));
  pedirQueSeQuede();
  if (propias[clave]) URL.revokeObjectURL(propias[clave]);
  publicar({ ...propias, [clave]: URL.createObjectURL(imagen) });
}

export async function quitarFoto(clave) {
  await hacer('readwrite', (cajon) => cajon.delete(clave));
  const { [clave]: quitada, ...resto } = propias;
  if (quitada) URL.revokeObjectURL(quitada);
  publicar(resto);
}
