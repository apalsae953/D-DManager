import { useCallback, useEffect, useRef, useState } from 'react';
import { menosMovimiento, sinIlustraciones } from '../servicios/ajustes.js';

// Para lo que se abre: manda la orden a la escena y enseña el resultado cuando la tapa ya ha
// cedido. Sin animaciones, al momento.
export function useRevelar(espera) {
  const [orden, setOrden] = useState(null);
  const [abriendo, setAbriendo] = useState(false);
  const reloj = useRef(0);
  useEffect(() => () => clearTimeout(reloj.current), []);
  const abrir = useCallback((datos, alAbrir) => {
    clearTimeout(reloj.current);
    setOrden((o) => ({ que: 'abrir', datos, vez: (o?.vez || 0) + 1 }));
    if (menosMovimiento() || sinIlustraciones()) {
      alAbrir();
      return;
    }
    setAbriendo(true);
    reloj.current = setTimeout(() => {
      setAbriendo(false);
      alAbrir();
    }, espera);
  }, [espera]);
  return { orden, abriendo, abrir };
}
