import { useCompartirCombate } from '../../hooks/useCompartirCombate.js';

// Interruptor de quien dirige sobre su iniciativa. Se monta con el panel entero, no
// con su pestaña: así se sigue enviando aunque esté mirando otra cosa.
export function CompartirIniciativa({ mesa, combate, visible }) {
  const { puede, compartida, compartir } = useCompartirCombate(mesa, combate);
  if (!puede || !visible) return null;
  return (
    <label className="aj-fila cp-compartir">
      <span>
        <b>Los jugadores ven la iniciativa en directo</b>
        <small>El orden, el turno y si cada criatura está herida, sin su vida. Las que ocultes con el ojo no salen.</small>
      </span>
      <input type="checkbox" role="switch" className="aj-interruptor" checked={compartida} onChange={(e) => compartir(e.target.checked)} />
    </label>
  );
}
