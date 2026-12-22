import { useEffect, useRef, useState } from 'react';

// Guarda `valor` cuando deja de cambiar. Abrir una ficha no la guarda, y si se
// cierra con algo pendiente se guarda en ese momento en vez de perderse.
export function useGuardadoAutomatico(valor, guardar, { espera = 500, activo = true } = {}) {
  const [estado, setEstado] = useState('guardado');
  const guardado = useRef(valor);
  const ultimo = useRef({ valor, guardar });
  ultimo.current = { valor, guardar };

  useEffect(() => {
    if (!activo || guardado.current === valor) return undefined;
    setEstado('guardando');
    const id = setTimeout(() => {
      guardado.current = valor;
      ultimo.current.guardar?.(valor);
      setEstado('guardado');
    }, espera);
    return () => clearTimeout(id);
  }, [valor, activo, espera]);

  useEffect(
    () => () => {
      const { valor: pendiente, guardar: escribir } = ultimo.current;
      if (!activo || guardado.current === pendiente) return;
      guardado.current = pendiente;
      escribir?.(pendiente);
    },
    [activo]
  );

  return estado;
}
