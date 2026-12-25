import { SISTEMA_DND, SISTEMA_JUJUTSU } from '../dominio/sistemas.js';
import { guardarLocal } from './almacen.js';

// Enlace que abre la guía, también sin cuenta: /?guia o /?guia=combate&modo=jujutsu.
// Se aparta nada más cargar para que no se quede en la barra de direcciones.
const recoger = () => {
  try {
    const url = new URL(window.location.href);
    if (!url.searchParams.has('guia')) return null;
    const capitulo = url.searchParams.get('guia').toLowerCase();
    // Sin modo se abre en el que tenga puesto quien lo recibe.
    const modo = [SISTEMA_DND, SISTEMA_JUJUTSU].find((m) => m === url.searchParams.get('modo')) || null;
    url.searchParams.delete('guia');
    url.searchParams.delete('modo');
    window.history.replaceState(null, '', url.pathname + url.search + url.hash);
    return { capitulo: /^[a-z]{1,20}$/.test(capitulo) ? capitulo : null, modo };
  } catch {
    return null;
  }
};

export const guiaDelEnlace = typeof window === 'undefined' ? null : recoger();

export const enlaceGuia = (modo, capitulo) => `${window.location.origin}/?guia${capitulo ? `=${capitulo}` : ''}&modo=${modo}`;

// Por dónde iba la lectura en cada modo, para volver ahí tras ir a otra sección.
const ultimo = {};
export const capituloAbierto = (modo) => ultimo[modo] || null;
export const recordarCapitulo = (modo, capitulo) => {
  ultimo[modo] = capitulo;
};

// El aviso de que hay una guía sale hasta que se abre o se cierra.
const CLAVE_VISTA = 'guia_vista';
export const guiaVista = () => {
  try {
    return localStorage.getItem(CLAVE_VISTA) === 'si';
  } catch {
    return true;
  }
};
export const marcarGuiaVista = () => guardarLocal(CLAVE_VISTA, 'si');
