import { useCallback, useEffect, useState } from 'react';

// Estado del buscador global. Se abre con Ctrl+K (Cmd+K en Mac) desde cualquier
// pantalla, también con el foco en un campo de texto.
export function useAtajoBuscador() {
  const [abierto, setAbierto] = useState(false);
  useEffect(() => {
    const alPulsar = (e) => {
      if ((e.ctrlKey || e.metaKey) && !e.shiftKey && !e.altKey && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setAbierto((v) => !v);
      }
    };
    document.addEventListener('keydown', alPulsar);
    return () => document.removeEventListener('keydown', alPulsar);
  }, []);
  const abrir = useCallback(() => setAbierto(true), []);
  const cerrar = useCallback(() => setAbierto(false), []);
  return { abierto, abrir, cerrar };
}
