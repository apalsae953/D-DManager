import { useCallback, useEffect, useRef } from 'react';
import { CLAVE_COMBATE, combateParaJugadores } from '../dominio/mesaCampana.js';

const ESPERA = 500;

// Lleva la iniciativa de quien dirige a los jugadores, si ha elegido compartirla.
// Un cambio que ellos no pueden ver (la vida exacta de un ogro) no se envía.
export function useCompartirCombate(mesa, combate) {
  const { participantes, ronda, turnoActivoId, combateIniciado, inicio } = combate;
  const compartida = Boolean(mesa.combate);
  const enviado = useRef(null);
  const { guardar } = mesa;
  const puede = mesa.dirijo && Boolean(mesa.usuarioId);
  const contenido = puede ? JSON.stringify(combateParaJugadores({ participantes, ronda, turnoActivoId, combateIniciado, inicio })) : '';

  const enviar = useCallback(
    (activa) => {
      enviado.current = contenido;
      return guardar(CLAVE_COMBATE, { titulo: 'Iniciativa', valor: JSON.parse(contenido), activa });
    },
    [guardar, contenido]
  );

  useEffect(() => {
    if (!puede || !compartida || enviado.current === contenido) return undefined;
    const reloj = setTimeout(() => enviar(true), ESPERA);
    return () => clearTimeout(reloj);
  }, [puede, compartida, contenido, enviar]);

  return { puede, compartida, compartir: enviar };
}
