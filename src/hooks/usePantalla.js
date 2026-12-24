import { useEffect, useState } from 'react';

// Si se cumple una consulta de CSS, al día si la ventana cambia de tamaño.
export function usePantalla(consulta) {
  const [cumple, setCumple] = useState(() => window.matchMedia(consulta).matches);
  useEffect(() => {
    const lista = window.matchMedia(consulta);
    const mirar = () => setCumple(lista.matches);
    mirar();
    lista.addEventListener('change', mirar);
    return () => lista.removeEventListener('change', mirar);
  }, [consulta]);
  return cumple;
}
