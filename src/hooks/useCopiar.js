import { useEffect, useRef, useState } from 'react';
import { useAvisos } from '../contexto/ContextoAvisos.jsx';

// Copia al portapapeles y durante un momento dice que ya está copiado.
export function useCopiar() {
  const { avisar } = useAvisos();
  const [copiado, setCopiado] = useState(false);
  const reloj = useRef(null);
  useEffect(() => () => clearTimeout(reloj.current), []);
  const copiar = async (texto) => {
    try {
      await navigator.clipboard.writeText(texto);
      setCopiado(true);
      clearTimeout(reloj.current);
      reloj.current = setTimeout(() => setCopiado(false), 1800);
    } catch {
      avisar.aviso('Tu navegador no deja copiar. Selecciónalo y cópialo a mano.');
    }
  };
  return [copiado, copiar];
}
