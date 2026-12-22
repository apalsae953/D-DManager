import { useEffect, useState } from 'react';
import { PERSONAJES } from './personajes.js';
import { guardarLocal } from '../../servicios/almacen.js';
import { reducirImagen } from '../../servicios/imagenes.js';

// Qué escena abre Jujutsu Mode. Se guarda solo en este navegador, igual que la
// imagen propia: nunca se sube a ningún sitio.
const CLAVE_ESCENA = 'jujutsu_escena';
const CLAVE_IMAGEN = 'jujutsu_escena_imagen';
const CLAVE_ENTRADA = 'jujutsu_entrada';
const AVISO_CAMBIO = 'jujutsu-escena';
const LADO_MAXIMO = 1400;

export const ESCENAS = [
  ...PERSONAJES,
  { clave: 'errante', nombre: 'El Errante', texto: 'Un exorcista sin nombre bajo la luna roja.' },
  { clave: 'campana', nombre: 'La Campana', texto: 'Cada golpe limpia el valle.' },
  { clave: 'sellos', nombre: 'Los Mil Sellos', texto: 'Dentro de la barrera, mirando hacia fuera.' },
];

const leer = (clave) => {
  try {
    return localStorage.getItem(clave);
  } catch {
    return null;
  }
};

export function leerPreferencia() {
  const elegida = leer(CLAVE_ESCENA) || 'azar';
  const imagen = leer(CLAVE_IMAGEN);
  return {
    elegida: elegida === 'imagen' && !imagen ? 'azar' : elegida,
    imagen,
    entrada: leer(CLAVE_ENTRADA) !== 'no',
  };
}

// Con «al azar» sale un personaje distinto del de la última visita, y es el
// mismo en la entrada, el panel de inicio y el acceso mientras dure la pestaña.
const CLAVE_ULTIMO = 'jujutsu_escena_ultima';
const candidatos = PERSONAJES.map((p) => p.clave).filter((clave) => clave !== leer(CLAVE_ULTIMO));
const sorteada = candidatos[Math.floor(Math.random() * candidatos.length)];
try {
  localStorage.setItem(CLAVE_ULTIMO, sorteada);
} catch {
  /* sin almacenamiento puede repetirse */
}
export const resolverEscena = ({ elegida }) => (elegida === 'azar' ? sorteada : elegida);

function avisarCambio() {
  window.dispatchEvent(new Event(AVISO_CAMBIO));
}

export function guardarEscena(clave) {
  try {
    localStorage.setItem(CLAVE_ESCENA, clave);
  } catch {
    /* sin almacenamiento la elección dura lo que la pestaña */
  }
  avisarCambio();
}

export function guardarEntrada(mostrar) {
  try {
    localStorage.setItem(CLAVE_ENTRADA, mostrar ? 'si' : 'no');
  } catch {
    /* sin almacenamiento no se recuerda */
  }
  avisarCambio();
}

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

export function usePreferenciaEscena() {
  const [preferencia, setPreferencia] = useState(leerPreferencia);
  useEffect(() => {
    const alCambiar = () => setPreferencia(leerPreferencia());
    window.addEventListener(AVISO_CAMBIO, alCambiar);
    return () => window.removeEventListener(AVISO_CAMBIO, alCambiar);
  }, []);
  return { ...preferencia, escena: resolverEscena(preferencia) };
}
