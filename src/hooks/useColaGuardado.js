import { useCallback, useEffect, useMemo, useRef } from 'react';

const ESPERA = 1000;
// Si algo no se guarda se vuelve a intentar solo, cada vez con más calma.
const REINTENTOS = [5000, 20000, 60000];

// Cola de escrituras en la cuenta. Cada `clave` (una ficha, las notas de una
// campaña…) guarda solo su última versión, y nunca dos a la vez. Lo pendiente
// sale enseguida al ocultar o cerrar la página y se repite al volver la conexión.
// `alFallar(clave, error)` se llama una vez por racha de fallos.
export function useColaGuardado(alFallar) {
  const cola = useRef(new Map());
  const refFallar = useRef(alFallar);
  refFallar.current = alFallar;

  const lanzar = useCallback(async (clave) => {
    const entrada = cola.current.get(clave);
    if (!entrada) return;
    clearTimeout(entrada.reloj);
    if (entrada.enCurso) {
      entrada.otraVez = true;
      return;
    }
    const { tarea } = entrada;
    entrada.enCurso = true;
    entrada.otraVez = false;
    try {
      await tarea();
      entrada.fallos = 0;
      if (entrada.tarea === tarea) cola.current.delete(clave);
    } catch (error) {
      if (!entrada.fallos) refFallar.current?.(clave, error);
      const espera = REINTENTOS[entrada.fallos];
      entrada.fallos += 1;
      if (espera && entrada.tarea === tarea) entrada.reloj = setTimeout(() => lanzar(clave), espera);
    } finally {
      entrada.enCurso = false;
      if (entrada.otraVez && cola.current.get(clave) === entrada && entrada.tarea !== tarea) lanzar(clave);
    }
  }, []);

  const programar = useCallback(
    (clave, tarea) => {
      const entrada = cola.current.get(clave) || { fallos: 0, enCurso: false };
      clearTimeout(entrada.reloj);
      entrada.tarea = tarea;
      cola.current.set(clave, entrada);
      if (document.visibilityState === 'hidden') lanzar(clave);
      else entrada.reloj = setTimeout(() => lanzar(clave), ESPERA);
    },
    [lanzar]
  );

  const pendiente = useCallback((clave) => cola.current.has(clave), []);
  const olvidar = useCallback((clave) => {
    clearTimeout(cola.current.get(clave)?.reloj);
    cola.current.delete(clave);
  }, []);

  useEffect(() => {
    const lanzarTodo = () => [...cola.current.keys()].forEach(lanzar);
    const alOcultar = () => document.visibilityState === 'hidden' && lanzarTodo();
    // Si algo está fallando, el navegador pregunta antes de cerrar.
    const alCerrar = (e) => {
      const fallando = [...cola.current.values()].some((entrada) => entrada.fallos);
      lanzarTodo();
      if (fallando) e.preventDefault();
    };
    document.addEventListener('visibilitychange', alOcultar);
    window.addEventListener('online', lanzarTodo);
    window.addEventListener('beforeunload', alCerrar);
    return () => {
      document.removeEventListener('visibilitychange', alOcultar);
      window.removeEventListener('online', lanzarTodo);
      window.removeEventListener('beforeunload', alCerrar);
    };
  }, [lanzar]);

  return useMemo(() => ({ programar, pendiente, olvidar }), [programar, pendiente, olvidar]);
}
