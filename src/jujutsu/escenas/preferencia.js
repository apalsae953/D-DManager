import { PERSONAJES } from './personajes.js';
import { crearPreferenciaEscena } from '../../servicios/preferenciaEscena.js';

// Escenas que abren Jujutsu Mode y presiden su inicio.
export const ESCENAS = [
  ...PERSONAJES,
  { clave: 'errante', nombre: 'El Errante', texto: 'Un exorcista sin nombre bajo la luna roja.' },
  { clave: 'campana', nombre: 'La Campana', texto: 'Cada golpe limpia el valle.' },
  { clave: 'sellos', nombre: 'Los Mil Sellos', texto: 'Dentro de la barrera, mirando hacia fuera.' },
];

export const entradaJujutsu = crearPreferenciaEscena('jujutsu', PERSONAJES.map((p) => p.clave));
export const usePreferenciaEscena = () => entradaJujutsu.usePreferencia();
