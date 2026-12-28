import { guardarLocal } from './almacen.js';

// Preferencias de cada persona. Viven en este navegador: lo cómodo en un móvil no
// tiene por qué serlo en un ordenador. `public/tema.js` aplica las visuales antes
// de pintar, así que los nombres de `data-*` tienen que coincidir.
const CLAVE = 'ajustes';

export const AJUSTES_BASE = {
  ilustraciones: true,
  retratos: true,
  animaciones: true,
  letra: 'normal', // normal | grande | enorme
  letraSencilla: false,
  contraste: false,
  acento: 'propio', // propio o una clave de dominio/aspecto
  modoInicial: 'ultimo', // ultimo | dnd | jujutsu | tierramedia
  botonDados: 'derecha', // derecha | izquierda | oculto
  dados3D: true,
  resultado: 'normal', // corto | normal | fijo
  tiradasAjenas: true,
  avisosTurno: true,
  avisosCharla: true,
  turnosSolos: true,
  vibracion: true,
  pantallaEncendida: false,
};

export function leerAjustes() {
  try {
    const guardados = JSON.parse(localStorage.getItem(CLAVE)) || {};
    const validos = Object.entries(guardados).filter(([clave, valor]) => typeof valor === typeof AJUSTES_BASE[clave]);
    return { ...AJUSTES_BASE, ...Object.fromEntries(validos) };
  } catch {
    return AJUSTES_BASE;
  }
}

export function guardarAjustes(ajustes) {
  const cambiados = Object.entries(ajustes).filter(([clave, valor]) => valor !== AJUSTES_BASE[clave]);
  guardarLocal(CLAVE, cambiados.length ? Object.fromEntries(cambiados) : null);
}

export function aplicarAjustes({ ilustraciones, animaciones, letra, letraSencilla, contraste, acento, botonDados }) {
  const { dataset } = document.documentElement;
  const poner = (nombre, valor) => {
    if (valor) dataset[nombre] = valor;
    else delete dataset[nombre];
  };
  poner('ilustraciones', !ilustraciones && 'no');
  poner('animaciones', !animaciones && 'no');
  poner('letra', letra !== 'normal' && letra);
  poner('letraSencilla', letraSencilla && 'si');
  poner('contraste', contraste && 'alto');
  poner('acento', acento !== 'propio' && acento);
  poner('botonDados', botonDados !== 'derecha' && botonDados);
}

// Lo pide el sistema operativo o lo ha elegido la persona en Ajustes.
export const menosMovimiento = () =>
  typeof window !== 'undefined' &&
  (document.documentElement.dataset.animaciones === 'no' || Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches));

export const sinIlustraciones = () => typeof document !== 'undefined' && document.documentElement.dataset.ilustraciones === 'no';
