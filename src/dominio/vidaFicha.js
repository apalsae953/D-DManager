import { recalcularPersonaje } from '../motor/index.js';
import { recalcularHechicero } from '../jujutsu/motor/hechicero.js';
import { esFichaDe, SISTEMA_JUJUTSU } from './sistemas.js';
import { ponerAlDia } from './ajustesMesa.js';

const esJujutsu = esFichaDe(SISTEMA_JUJUTSU);

// Máximo de vida de una ficha completa, con el motor de su propio modo.
export function vidaMaxima(ficha) {
  return (esJujutsu(ficha) ? recalcularHechicero(ficha) : recalcularPersonaje(ficha)).puntosVida.maximo;
}

// Fichas propias que acaban de llegar de otro dispositivo con la misma cuenta.
const deFuera = new WeakSet();
export const esDeFuera = (ficha) => deFuera.has(ficha);
export function marcarDeFuera(ficha) {
  deFuera.add(ficha);
  return ficha;
}

// Aplica a una ficha los cambios de vida del máster que aún no tenga.
export const conAjustes = (ficha, ajustes) => (ajustes?.length ? ponerAlDia(ficha, ajustes, vidaMaxima(ficha)) : ficha);
