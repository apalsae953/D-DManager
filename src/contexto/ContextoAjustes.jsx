import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { AJUSTES_BASE, aplicarAjustes, guardarAjustes, leerAjustes } from '../servicios/ajustes.js';

const ContextoAjustes = createContext(null);

export function useAjustes() {
  const contexto = useContext(ContextoAjustes);
  if (!contexto) throw new Error('useAjustes debe usarse dentro de <ProveedorAjustes>');
  return contexto;
}

// Devuelve el retrato si se quieren ver, o null: así cada pantalla enseña su dibujo
// de repuesto, el mismo que para una ficha sin foto.
export function useRetrato() {
  const { retratos } = useAjustes().ajustes;
  return useCallback((avatar) => (retratos ? avatar || null : null), [retratos]);
}

// Mantiene la pantalla encendida durante la partida. El navegador lo suelta al
// cambiar de aplicación, así que se vuelve a pedir al regresar.
function usePantallaEncendida(activa) {
  useEffect(() => {
    if (!activa || !navigator.wakeLock) return undefined;
    let bloqueo = null;
    let vivo = true;
    const pedir = async () => {
      if (document.visibilityState !== 'visible') return;
      try {
        const nuevo = await navigator.wakeLock.request('screen');
        if (vivo) bloqueo = nuevo;
        else nuevo.release();
      } catch {
        /* con poca batería el sistema puede negarse */
      }
    };
    pedir();
    document.addEventListener('visibilitychange', pedir);
    return () => {
      vivo = false;
      document.removeEventListener('visibilitychange', pedir);
      bloqueo?.release();
    };
  }, [activa]);
}

export function ProveedorAjustes({ children }) {
  const [ajustes, setAjustes] = useState(leerAjustes);
  const [abiertos, setAbiertos] = useState(false);

  useEffect(() => {
    aplicarAjustes(ajustes);
    guardarAjustes(ajustes);
  }, [ajustes]);
  usePantallaEncendida(ajustes.pantallaEncendida);

  const cambiar = useCallback((clave, valor) => setAjustes((previos) => ({ ...previos, [clave]: valor })), []);
  const restablecer = useCallback(() => setAjustes(AJUSTES_BASE), []);
  const abrir = useCallback(() => setAbiertos(true), []);
  const cerrar = useCallback(() => setAbiertos(false), []);

  const valor = useMemo(() => ({ ajustes, cambiar, restablecer, abiertos, abrir, cerrar }), [ajustes, cambiar, restablecer, abiertos, abrir, cerrar]);
  return <ContextoAjustes.Provider value={valor}>{children}</ContextoAjustes.Provider>;
}
