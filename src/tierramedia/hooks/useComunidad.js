import { useMemo } from 'react';
import { COMPANIA_VACIA, comunidadDe, gastarComunidad } from '../motor/aventura.js';

// La Comunidad vista desde la ficha de un héroe. La reserva es de todos, pero cada uno
// apunta en su ficha lo que gasta. `mesa` es { compania, heroes } o null si el héroe no
// está en ninguna campaña.
export function useComunidad({ heroe, cambiar, setApoyo }, mesa) {
  const compania = mesa?.compania;
  const heroes = mesa?.heroes;
  return useMemo(() => {
    if (!heroes) return null;
    const { fase } = { ...COMPANIA_VACIA, ...compania };
    const todos = [heroe, ...heroes.filter((h) => h.id !== heroe.id)];
    const cuenta = comunidadDe(compania, todos);
    return {
      ...cuenta,
      fase,
      mios: heroe.comunidad?.fase === fase ? heroe.comunidad.gastados : 0,
      gastar: () => {
        cambiar((h) => gastarComunidad(h, fase, 1));
        setApoyo('Comunidad');
      },
      devolver: () => cambiar((h) => gastarComunidad(h, fase, -1)),
      nota: 'Se gasta antes de tirar y vuelve entera al terminar la fase de Comunidad.',
    };
  }, [heroe, heroes, compania, cambiar, setApoyo]);
}
