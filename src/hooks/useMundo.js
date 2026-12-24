import { useCallback, useMemo, useRef } from 'react';
import { cambiosPublicos, mundoDe } from '../dominio/mundo.js';

// Entre un envío y el siguiente de la misma fila: mientras se escribe no se manda
// cada letra, pero el primer cambio sale al instante.
const PAUSA = 700;
const esperar = (ms) => new Promise((seguir) => setTimeout(seguir, ms));

// El mundo de la campaña que se dirige. `cambiar(mundo => mundo)` lo guarda y lleva a
// los jugadores solo la parte pública que haya cambiado. Se comparte a raíz de una
// acción y nunca al recibir datos: así dos dispositivos no se corrigen el uno al otro.
export function useMundo({ campana, mesa, onGuardarBitacora }) {
  const mundo = useMemo(() => mundoDe(campana.bitacora), [campana.bitacora]);
  const vivo = useRef({});
  vivo.current = { guardar: mesa.guardar, quitar: mesa.quitar, puede: mesa.dirijo && mesa.id === campana.id, onGuardarBitacora };
  const pendientes = useRef(new Map());

  const enviar = useCallback(async (clave, datos) => {
    const fila = pendientes.current.get(clave) || {};
    fila.datos = datos;
    fila.falta = true;
    pendientes.current.set(clave, fila);
    if (fila.enCurso) return;
    fila.enCurso = true;
    while (fila.falta) {
      fila.falta = false;
      const { guardar, quitar } = vivo.current;
      await (fila.datos ? guardar(clave, fila.datos) : quitar(clave));
      await esperar(PAUSA);
    }
    pendientes.current.delete(clave);
  }, []);

  const cambiar = useCallback(
    (cambio) => {
      let cambios = {};
      vivo.current.onGuardarBitacora((bitacora) => {
        const antes = mundoDe(bitacora);
        const despues = cambio(antes);
        if (despues === antes) return bitacora;
        cambios = cambiosPublicos(antes, despues);
        return { ...bitacora, ...despues };
      });
      if (vivo.current.puede) Object.entries(cambios).forEach(([clave, datos]) => enviar(clave, datos));
    },
    [enviar]
  );

  return { mundo, cambiar };
}
