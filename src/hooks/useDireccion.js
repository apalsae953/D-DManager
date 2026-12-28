import { useCallback, useEffect } from 'react';
import { PREFIJO_REGALO } from '../dominio/mesaCampana.js';
import { regalosCogidos } from '../dominio/objetos.js';
import { participantesDe } from '../dominio/participantes.js';
import { useMundo } from './useMundo.js';
import { useAvisos } from '../contexto/ContextoAvisos.jsx';

// Lo que hace quien dirige y es igual en todos los modos: su mundo, retirar lo que ya
// han cogido los jugadores y meter criaturas o personajes en la iniciativa.
export function useDireccion({ campana, mesa, fichas, criaturas, participantes, agregarParticipante, onGuardarBitacora }) {
  const { avisar } = useAvisos();
  const { mundo, cambiar } = useMundo({ campana, mesa, onGuardarBitacora });

  const { regalos, quitar, dirijo } = mesa;
  const cogidos = dirijo ? regalosCogidos(regalos, fichas).join(' ') : '';
  useEffect(() => {
    if (cogidos) quitar(...cogidos.split(' ').map((id) => PREFIJO_REGALO + id));
  }, [cogidos, quitar]);

  // `lista`: [{ id, cantidad }] del bestiario, o de las que se pasen en `entre`.
  const llevarCriaturas = useCallback(
    (lista, entre = criaturas) => {
      const enUso = participantes.map((p) => p.nombre_visible);
      const nuevos = lista.flatMap(({ id, cantidad = 1 }) => {
        const criatura = entre.find((c) => c.id === id);
        if (!criatura) return [];
        const grupo = participantesDe(criatura, cantidad, enUso);
        enUso.push(...grupo.map((p) => p.nombre_visible));
        return grupo;
      });
      nuevos.forEach(agregarParticipante);
      if (nuevos.length) avisar.exito(nuevos.length === 1 ? `${nuevos[0].nombre_visible} está en la iniciativa.` : `${nuevos.length} criaturas en la iniciativa. Los jugadores no las ven hasta que tú quieras.`);
    },
    [participantes, criaturas, agregarParticipante, avisar]
  );
  const llevarPnj = useCallback(
    (pnj) => {
      const { vida = 10, armadura = 10, iniciativa = 0 } = pnj.cifras || {};
      const [uno] = participantesDe({ nombre: pnj.nombre || 'Alguien', vida, armadura, iniciativa }, 1, participantes.map((p) => p.nombre_visible));
      agregarParticipante({ ...uno, visible_para_jugadores: Boolean(pnj.publica) });
      avisar.exito(`${uno.nombre_visible} está en la iniciativa.`);
    },
    [participantes, agregarParticipante, avisar]
  );

  return { mundo, cambiar, llevarCriaturas, llevarPnj };
}
