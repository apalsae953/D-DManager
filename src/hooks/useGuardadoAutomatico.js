import { useEffect, useRef, useState } from 'react';

// Guarda `valor` cuando deja de cambiar. Abrir una ficha no la guarda, y si se
// cierra con algo pendiente se guarda en ese momento en vez de perderse. `base` es
// lo que ya tiene quien guarda: si `valor` pasa a ser justo eso, no hay nada que subir.
export function useGuardadoAutomatico(valor, guardar, { espera = 500, activo = true, base } = {}) {
  const [estado, setEstado] = useState('guardado');
  const guardado = useRef(valor);
  const ultimo = useRef({ valor, guardar });
  ultimo.current = { valor, guardar };

  useEffect(() => {
    if (valor === base) guardado.current = valor;
    if (!activo || guardado.current === valor) {
      setEstado('guardado');
      return undefined;
    }
    setEstado('guardando');
    const id = setTimeout(() => {
      guardado.current = valor;
      ultimo.current.guardar?.(valor);
      setEstado('guardado');
    }, espera);
    return () => clearTimeout(id);
  }, [valor, activo, espera, base]);

  useEffect(() => {
    const guardarYa = () => {
      const { valor: pendiente, guardar: escribir } = ultimo.current;
      if (!activo || guardado.current === pendiente) return;
      guardado.current = pendiente;
      escribir?.(pendiente);
      setEstado('guardado');
    };
    // Al ocultar la página (cambiar de aplicación, cerrar) no se espera.
    const alOcultar = () => document.visibilityState === 'hidden' && guardarYa();
    document.addEventListener('visibilitychange', alOcultar);
    return () => {
      document.removeEventListener('visibilitychange', alOcultar);
      guardarYa();
    };
  }, [activo]);

  return estado;
}
