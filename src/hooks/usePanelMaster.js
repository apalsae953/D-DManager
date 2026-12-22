import { useCallback, useMemo, useState, useEffect } from 'react';
import { aplicarDanio, curar, recalcularPersonaje } from '../motor/index.js';

// Reduce un personaje completo (mismo shape que usa la Ficha) al resumen que
// necesita la pantalla del master: vida actual/maxima, CA, percepcion pasiva
// y condiciones, reutilizando el motor de reglas para respetar cualquier
// anulacion Homebrew que el jugador haya activado en su ficha.
function resumenPersonaje(personaje) {
  const derivado = recalcularPersonaje(personaje);
  return {
    id: personaje.id,
    nombre: personaje.nombre,
    clase: personaje.clase,
    nivel: personaje.nivel,
    pvActual: derivado.puntosVida.actual,
    pvMaximo: derivado.puntosVida.maximo,
    pvTemporales: personaje.puntos_vida?.temporales || 0,
    clase_armadura: derivado.claseArmadura.valor,
    percepcionPasiva: derivado.percepcionPasiva.valor,
    modificadorIniciativa: derivado.modificadorIniciativa,
    condiciones: personaje.condiciones ?? [],
  };
}

export function usePanelMaster(personajes = [], opciones = {}) {
  // `resumir` traduce una ficha al resumen que necesita la mesa del director y
  // `prefijo` separa el combate de cada sistema en el almacenamiento local.
  // `alAjustarVida(personajeId, tipo, cantidad)` escribe en la ficha del jugador.
  const { resumir = resumenPersonaje, prefijo = 'dnd', alAjustarVida } = opciones;
  const claves = useMemo(
    () => ({
      participantes: `${prefijo}_combate_participantes`,
      ronda: `${prefijo}_combate_ronda`,
      turno: `${prefijo}_combate_turno`,
      iniciado: `${prefijo}_combate_iniciado`,
    }),
    [prefijo]
  );

  const resumenesPersonajes = useMemo(() => personajes.map(resumir), [personajes, resumir]);

  const [participantes, setParticipantes] = useState(() => {
    try {
      const saved = localStorage.getItem(`${prefijo}_combate_participantes`);
      return saved ? JSON.parse(saved) : [];
    } catch { return []; }
  });
  const [ronda, setRonda] = useState(() => {
    try {
      const saved = localStorage.getItem(`${prefijo}_combate_ronda`);
      return saved ? Number(saved) : 1;
    } catch { return 1; }
  });
  const [turnoActivoId, setTurnoActivoId] = useState(() => {
    try {
      const saved = localStorage.getItem(`${prefijo}_combate_turno`);
      return saved ? saved : null;
    } catch { return null; }
  });
  const [combateIniciado, setCombateIniciado] = useState(() => {
    try {
      const saved = localStorage.getItem(`${prefijo}_combate_iniciado`);
      return saved === 'true';
    } catch { return false; }
  });

  useEffect(() => {
    localStorage.setItem(claves.participantes, JSON.stringify(participantes));
    localStorage.setItem(claves.ronda, ronda.toString());
    if (turnoActivoId) localStorage.setItem(claves.turno, turnoActivoId);
    else localStorage.removeItem(claves.turno);
    localStorage.setItem(claves.iniciado, combateIniciado.toString());
  }, [claves, participantes, ronda, turnoActivoId, combateIniciado]);

  // La vida de un personaje vive en su ficha: la iniciativa solo la enseña. Así
  // no hay dos cifras distintas para la misma persona.
  const participantesOrdenados = useMemo(() => {
    const fichas = new Map(resumenesPersonajes.map((r) => [r.id, r]));
    return participantes
      .map((p) => {
        const ficha = p.personaje_id && fichas.get(p.personaje_id);
        return ficha ? { ...p, pv_actual: ficha.pvActual, pv_maximo: ficha.pvMaximo, pv_temporales: ficha.pvTemporales } : p;
      })
      .sort((a, b) => b.iniciativa - a.iniciativa);
  }, [participantes, resumenesPersonajes]);

  const agregarParticipante = useCallback((participante) => {
    setParticipantes((anteriores) => [
      ...anteriores,
      { id: `participante-${Date.now()}-${Math.random()}`, condiciones: [], visible_para_jugadores: true, ...participante },
    ]);
  }, []);

  // Si se quita a quien tiene el turno, pasa al siguiente de la lista; si era el
  // último, empieza una ronda nueva.
  const quitarParticipante = useCallback(
    (id) => {
      if (id === turnoActivoId) {
        const indice = participantesOrdenados.findIndex((p) => p.id === id);
        const siguiente = participantesOrdenados[indice + 1];
        const primero = participantesOrdenados.find((p) => p.id !== id);
        setTurnoActivoId((siguiente || primero)?.id ?? null);
        if (!siguiente && primero) setRonda((r) => r + 1);
      }
      setParticipantes((anteriores) => anteriores.filter((p) => p.id !== id));
    },
    [participantesOrdenados, turnoActivoId]
  );

  const actualizarParticipante = useCallback((id, cambios) => {
    setParticipantes((anteriores) => anteriores.map((p) => (p.id === id ? { ...p, ...cambios } : p)));
  }, []);

  // Tipos: 'danio', 'cura' y 'fijar'. Si es un personaje de la campaña el cambio
  // va a su ficha; un monstruo solo existe en la iniciativa.
  const ajustarVida = useCallback(
    (id, tipo, cantidad) => {
      const p = participantesOrdenados.find((x) => x.id === id);
      if (!p) return;
      if (alAjustarVida && resumenesPersonajes.some((r) => r.id === p.personaje_id)) {
        alAjustarVida(p.personaje_id, tipo, cantidad);
        return;
      }
      const actual = Number(p.pv_actual) || 0;
      const nuevos = {
        danio: () => aplicarDanio({ actual }, cantidad).actual,
        cura: () => curar({ actual, maximo: p.pv_maximo }, cantidad),
        fijar: () => Math.max(0, cantidad),
      };
      actualizarParticipante(id, { pv_actual: nuevos[tipo]() });
    },
    [participantesOrdenados, resumenesPersonajes, alAjustarVida, actualizarParticipante]
  );

  const iniciarCombate = useCallback(() => {
    if (participantes.length === 0) return;
    const ordenados = [...participantes].sort((a, b) => b.iniciativa - a.iniciativa);
    setRonda(1);
    setTurnoActivoId(ordenados[0].id);
    setCombateIniciado(true);
  }, [participantes]);

  const siguienteTurno = useCallback(() => {
    if (participantesOrdenados.length === 0) return;
    const indiceActual = participantesOrdenados.findIndex((p) => p.id === turnoActivoId);
    const siguienteIndice = indiceActual + 1;
    if (siguienteIndice >= participantesOrdenados.length) {
      setRonda((r) => r + 1);
      setTurnoActivoId(participantesOrdenados[0].id);
    } else {
      setTurnoActivoId(participantesOrdenados[siguienteIndice].id);
    }
  }, [participantesOrdenados, turnoActivoId]);

  const turnoAnterior = useCallback(() => {
    if (participantesOrdenados.length === 0) return;
    const indiceActual = participantesOrdenados.findIndex((p) => p.id === turnoActivoId);
    const indiceAnterior = indiceActual - 1;
    if (indiceAnterior < 0) {
      setRonda((r) => Math.max(1, r - 1));
      setTurnoActivoId(participantesOrdenados[participantesOrdenados.length - 1].id);
    } else {
      setTurnoActivoId(participantesOrdenados[indiceAnterior].id);
    }
  }, [participantesOrdenados, turnoActivoId]);

  const terminarCombate = useCallback(() => {
    setParticipantes([]);
    setRonda(1);
    setTurnoActivoId(null);
    setCombateIniciado(false);
  }, []);

  return {
    resumenesPersonajes,
    participantes: participantesOrdenados,
    ronda,
    turnoActivoId,
    combateIniciado,
    agregarParticipante,
    quitarParticipante,
    actualizarParticipante,
    ajustarVida,
    iniciarCombate,
    siguienteTurno,
    turnoAnterior,
    terminarCombate,
  };
}
