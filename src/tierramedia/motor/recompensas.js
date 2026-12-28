import { ARMADURAS, ARMAS } from '../../datos/tierramedia/equipo.js';
import { objetoBendito, objetoFamoso } from './tesoro.js';
import { objetoDeCatalogo } from './equipo.js';

// Cosas para el reparto del generador: piezas del catálogo y un puñado de objetos
// mágicos sacados con las tablas. `rareza` dice en qué nivel de tesoro pueden salir.
export function objetosParaRepartir(azar = Math.random) {
  const comoItem = (objeto, rareza, clase, original) => ({ nombre: original || objeto.nombre, etiqueta: objeto.nombre, rareza, clase, texto: objeto.notas || '', cosa: { lista: 'equipo', objeto: { ...objeto, id: 'nueva' } } });
  const deTabla = (cuantos, sacar) => {
    const vistos = new Map();
    for (let i = 0; i < cuantos * 6 && vistos.size < cuantos; i += 1) {
      const o = sacar();
      if (!vistos.has(o.nombre)) vistos.set(o.nombre, o);
    }
    return [...vistos.values()];
  };
  return [
    ...[...ARMAS, ...ARMADURAS].map((x) => comoItem(objetoDeCatalogo(x.clave), 'Corriente', x.subtipo || 'Arma', x.nombre)),
    ...deTabla(14, () => objetoBendito(false, azar)).map((o) => comoItem(o, 'Artefacto', 'Artefacto maravilloso')),
    ...deTabla(10, () => objetoBendito(true, azar)).map((o) => comoItem(o, 'Maravilloso', 'Objeto maravilloso')),
    ...deTabla(10, () => objetoFamoso(azar)).map((o) => comoItem(o, 'Famoso', o.famosa.base)),
  ];
}
