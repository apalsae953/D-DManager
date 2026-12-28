import { useCallback, useMemo } from 'react';
import { CLAVE_COMPANIA } from '../../dominio/mesaCampana.js';
import { COMPANIA_VACIA } from '../motor/aventura.js';

// Lo de la compañía, visto por quien dirige. Lo que todos ven (fase, patrono, viaje) va
// en una fila de la mesa; el concilio y el Ojo se quedan en su bitácora, que los
// jugadores no reciben.
export function useCompania({ campana, mesa, onGuardarBitacora }) {
  const publica = useMemo(() => ({ ...COMPANIA_VACIA, ...mesa.compania }), [mesa.compania]);
  const privada = campana.bitacora?.camino || {};
  const cambiar = useCallback((cambios) => mesa.guardar(CLAVE_COMPANIA, { titulo: 'La compañía', valor: { ...publica, ...cambios } }), [mesa, publica]);
  const cambiarPrivado = useCallback((cambios) => onGuardarBitacora((previa) => ({ ...previa, camino: { ...previa?.camino, ...cambios } })), [onGuardarBitacora]);
  return { publica, privada, cambiar, cambiarPrivado };
}
