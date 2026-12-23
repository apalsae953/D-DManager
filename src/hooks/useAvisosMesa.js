import { useEffect, useRef } from 'react';
import { useAvisos } from '../contexto/ContextoAvisos.jsx';
import { useAjustes } from '../contexto/ContextoAjustes.jsx';

// Avisa a quien juega de lo que le toca aunque esté mirando su ficha: que es su
// turno y que hay algo nuevo en el tablón.
export function useAvisosMesa(mesa, personajes) {
  const { avisar } = useAvisos();
  const { ajustes } = useAjustes();
  const { avisosTurno, vibracion } = ajustes;
  const { combate, tablon, dirijo, cargada, id } = mesa;

  const turno = combate?.iniciado ? combate.lista.find((p) => p.id === combate.turno) : null;
  const mio = !dirijo && turno?.personaje && personajes.some((p) => p.id === turno.personaje) ? `${id}:${combate.ronda}:${turno.id}` : null;
  const nombre = turno?.nombre;
  useEffect(() => {
    if (!mio || !avisosTurno) return;
    avisar.info(`Te toca, ${nombre}.`, { titulo: 'Es tu turno', duracion: 8000 });
    if (vibracion) navigator.vibrate?.([120, 60, 120]);
  }, [mio, nombre, avisar, avisosTurno, vibracion]);

  const vistas = useRef({ id: null, notas: null });
  useEffect(() => {
    if (!cargada) return;
    const previas = vistas.current.id === id ? vistas.current.notas : null;
    vistas.current = { id, notas: new Set(tablon.map((n) => n.id)) };
    if (!previas || dirijo) return;
    tablon.filter((n) => !previas.has(n.id)).forEach((n) => avisar.info(n.titulo, { titulo: 'Nuevo en el tablón de la campaña' }));
  }, [cargada, id, tablon, dirijo, avisar]);
}
