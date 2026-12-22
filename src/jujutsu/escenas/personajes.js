import gojo from '../personajes/gojo.webp';
import higuruma from '../personajes/higuruma.webp';
import nanami from '../personajes/nanami.webp';

// Personajes que abren el archivo y acompañan a las secciones. Las imágenes las
// ha aportado quien lleva la web y son de sus autores (ver CREDITO); el fondo
// animado de cada uno es propio. `foco` es el punto del que nace la luz.
export const PERSONAJES = [
  { clave: 'gojo', nombre: 'Satoru Gojo', texto: 'Azul, rojo y lo que sale al juntarlos.', imagen: gojo, foco: { x: 0.5, y: 0.5 } },
  { clave: 'higuruma', nombre: 'Hiromi Higuruma', texto: 'Se abre la sesión.', imagen: higuruma, foco: { x: 0.5, y: 0.48 } },
  { clave: 'nanami', nombre: 'Kento Nanami', texto: 'Siete a tres, justo en el punto débil.', imagen: nanami, foco: { x: 0.5, y: 0.46 } },
];
export const PERSONAJE_POR_CLAVE = Object.fromEntries(PERSONAJES.map((p) => [p.clave, p]));
export const CREDITO = 'Personajes de Jujutsu Kaisen: © Gege Akutami / Shueisha, comité de producción de Jujutsu Kaisen.';
