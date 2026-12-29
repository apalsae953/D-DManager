// Las cinco imágenes del modo. Son figuras recortadas, así que van sobre un fondo oscuro con
// su propia luz (`Figura.jsx`). Cada una se puede cambiar por otra (`fotosPropias.js`).
const enteras = import.meta.glob(['../fotos/*.webp', '!../fotos/*-mini.webp'], { eager: true, query: '?url', import: 'default' });
const minis = import.meta.glob('../fotos/*-mini.webp', { eager: true, query: '?url', import: 'default' });

export const ESCENAS = [
  { clave: 'gandalf', nombre: 'Gandalf', texto: 'Llega cuando se lo propone, y trae fuegos artificiales.' },
  { clave: 'sauron', nombre: 'Sauron', texto: 'Primero ofreció regalos. Después vino la sombra.' },
  { clave: 'orco', nombre: 'El orco', texto: 'Si ves una antorcha, hay cincuenta.' },
  { clave: 'anillo', nombre: 'El Anillo Único', texto: 'Pesa poco, hasta que lo llevas un rato.' },
  { clave: 'smaug', nombre: 'Smaug', texto: 'Duerme sobre su oro, y sabe si falta una copa.' },
];
export const FOTOS = Object.fromEntries(ESCENAS.map(({ clave, nombre }) => [clave, { clave, nombre, imagen: enteras[`../fotos/${clave}.webp`], mini: minis[`../fotos/${clave}-mini.webp`] }]));

// Cuál preside cada sección. Dos seguidas en la barra nunca llevan la misma.
export const DE_SECCION = { heroes: 'gandalf', creador: 'anillo', campanas: 'sauron', culturas: 'anillo', vocaciones: 'gandalf', virtudes: 'anillo', equipo: 'smaug', adversarios: 'orco', tierras: 'gandalf', reglas: 'anillo' };
