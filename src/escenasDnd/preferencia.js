import { crearPreferenciaEscena } from '../servicios/preferenciaEscena.js';

// Escenas que abren el modo D&D. Todas son dibujo propio, hecho en el lienzo.
export const ESCENAS_DND = [
  { clave: 'dado', nombre: 'Veinte natural', texto: 'El dado cae y la mesa se calla.' },
  { clave: 'ojo', nombre: 'El ojo del dragón', texto: 'Algo muy grande acaba de despertarse.' },
  { clave: 'umbral', nombre: 'El umbral', texto: 'Cuatro héroes y una puerta que no debían abrir.' },
];

const preferencia = crearPreferenciaEscena('dnd', ESCENAS_DND.map((e) => e.clave));
export const { leer: leerPreferenciaDnd, resolver: resolverEscenaDnd, guardarEscena: guardarEscenaDnd, guardarEntrada: guardarEntradaDnd } = preferencia;
export const usePreferenciaEscenaDnd = () => preferencia.usePreferencia();
