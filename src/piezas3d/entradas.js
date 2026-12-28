// Escenas de entrada que tienen versión en 3D, con el nombre de su receta en `escenas/`.
export const ENTRADAS_3D = { dado: 'dado', ojo: 'ojo', umbral: 'puerta', errante: 'errante', campana: 'campana', sellos: 'sellos' };

// Una foto de cada una, para elegirla sin tener que montarla.
const FOTOS = import.meta.glob('./miniaturas/*.webp', { query: '?url&no-inline', import: 'default', eager: true });
export const miniaturaDe = (escena) => FOTOS[`./miniaturas/${escena}.webp`];
