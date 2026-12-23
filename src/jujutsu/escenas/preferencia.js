import { PERSONAJES } from './personajes.js';
import { guardarLocal } from '../../servicios/almacen.js';
import { reducirImagen } from '../../servicios/imagenes.js';
import { crearPreferenciaEscena } from '../../servicios/preferenciaEscena.js';

// Qué escena abre Jujutsu Mode. Se guarda solo en este navegador, igual que la
// imagen propia: nunca se sube a ningún sitio.
const CLAVE_IMAGEN = 'jujutsu_escena_imagen';
const LADO_MAXIMO = 1400;

export const ESCENAS = [
  ...PERSONAJES,
  { clave: 'errante', nombre: 'El Errante', texto: 'Un exorcista sin nombre bajo la luna roja.' },
  { clave: 'campana', nombre: 'La Campana', texto: 'Cada golpe limpia el valle.' },
  { clave: 'sellos', nombre: 'Los Mil Sellos', texto: 'Dentro de la barrera, mirando hacia fuera.' },
];

const preferencia = crearPreferenciaEscena('jujutsu', PERSONAJES.map((p) => p.clave));
export const { guardarEscena, guardarEntrada, resolver: resolverEscena } = preferencia;

export function leerPreferencia() {
  let imagen = null;
  try {
    imagen = localStorage.getItem(CLAVE_IMAGEN);
  } catch {
    /* sin almacenamiento no hay imagen propia */
  }
  const { elegida, entrada } = preferencia.leer();
  return { elegida: elegida === 'imagen' && !imagen ? 'azar' : elegida, imagen, entrada };
}

export const usePreferenciaEscena = () => preferencia.usePreferencia(leerPreferencia);

// La foto se reduce antes de guardarla: localStorage tiene unos 5 MB en total.
export async function guardarImagenPropia(archivo) {
  const imagen = await reducirImagen(archivo, { lado: LADO_MAXIMO });
  if (!guardarLocal(CLAVE_IMAGEN, imagen)) {
    throw new Error('No queda espacio en este navegador para guardarla. Prueba con una más pequeña.');
  }
  guardarEscena('imagen');
}

export function borrarImagenPropia() {
  try {
    localStorage.removeItem(CLAVE_IMAGEN);
  } catch {
    /* nada que borrar */
  }
  guardarEscena('azar');
}
