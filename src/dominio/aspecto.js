// Cómo se ve una ficha: { color, marco, fondo }. Vive en la propia ficha (`aspecto`),
// así que también la ve así quien dirige. Los colores están en `estilos/acentos.css`.

// '' es el de la web (el de Ajustes o el de siempre).
export const COLORES = [
  ['carmesi', 'Carmesí'],
  ['ambar', 'Ámbar'],
  ['esmeralda', 'Esmeralda'],
  ['mar', 'Mar'],
  ['violeta', 'Violeta'],
  ['rosa', 'Rosa'],
  ['acero', 'Acero'],
];
export const MARCOS = [
  ['', 'Sencillo'],
  ['doble', 'Doble filete'],
  ['oro', 'Dorado'],
  ['sello', 'Sello'],
  ['aura', 'Aura'],
];
export const FONDOS = [
  ['', 'Ninguno'],
  ['niebla', 'Niebla'],
  ['estrellas', 'Cielo estrellado'],
  ['brasas', 'Brasas'],
  ['escamas', 'Escamas'],
  ['retrato', 'Tu retrato'],
];

const de = (lista, clave) => (lista.some(([c]) => c === clave) ? clave : '');
export function aspectoDe(ficha) {
  const { color, marco, fondo } = ficha?.aspecto || {};
  return { color: de(COLORES, color), marco: de(MARCOS, marco), fondo: de(FONDOS, fondo) };
}
// Atributos para el elemento que envuelve la ficha o su tarjeta.
export function atributosDe(ficha) {
  const { color, marco } = aspectoDe(ficha);
  return { 'data-acento': color || undefined, 'data-marco': marco || undefined };
}
