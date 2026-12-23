import { useSyncExternalStore } from 'react';

// Las fichas propias que están ahora en un combate compartido y cuyos turnos se
// cuentan solos. Lo publica `useAvisosMesa` y lo lee el contador de cada ficha.
let fichas = '';
const oyentes = new Set();

export function publicarEnCombate(ids) {
  const nuevas = ids.join(' ');
  if (nuevas === fichas) return;
  fichas = nuevas;
  oyentes.forEach((oir) => oir());
}

const suscribir = (oir) => {
  oyentes.add(oir);
  return () => oyentes.delete(oir);
};

export const useEnCombate = (id) => useSyncExternalStore(suscribir, () => Boolean(id) && fichas.split(' ').includes(id));
