import { useCallback, useMemo, useRef, useState, useEffect } from 'react';
import { aplicarDanio, curar, recalcularPersonaje } from '../motor/index.js';
import { lanzarMomento } from '../piezas3d/momentos.js';
import { participantesDe } from '../dominio/participantes.js';
import { guardarLocal } from '../servicios/almacen.js';
import { nombreClase } from '../components/comunes/EmblemaClase.jsx';

// La clase puede ser una creada por el jugador, que este navegador no conoce: se
// enseña lo que ya trae la ficha en vez de tumbar la mesa entera.
function derivar(personaje) {
  try {
    return recalcularPersonaje(personaje);
  } catch {
    const { actual = 0, maximo = 0 } = personaje.puntos_vida || {};
    return { puntosVida: { actual, maximo }, claseArmadura: { valor: '—' }, percepcionPasiva: { valor: '—' }, modificadorIniciativa: 0 };
  }
}

// Reduce un personaje completo (mismo shape que usa la Ficha) al resumen que
// necesita la pantalla del master: vida actual/maxima, CA, percepcion pasiva
// y condiciones, reutilizando el motor de reglas para respetar cualquier
// anulacion Homebrew que el jugador haya activado en su ficha.
export function resumenPersonaje(personaje) {
  const derivado = derivar(personaje);
  return {
    id: personaje.id,
    nombre: personaje.nombre,
    avatar: personaje.avatar,
    avatar_foco: personaje.avatar_foco,
    clase: nombreClase(personaje.clase),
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

const CAMPOS = ['participantes', 'ronda', 'turno', 'iniciado', 'inicio'];

// El combate de una campaña, tal como quedó en este navegador. Antes había uno solo
// por modo: lo hereda la primera campaña que se abre.
function leerCombate(prefijo, campanaId) {
  const leer = (sufijo) => {
    try {
      const [participantes, ronda, turno, iniciado, inicio] = CAMPOS.map((campo) => localStorage.getItem(`${prefijo}_combate_${campo}${sufijo}`));
      if (participantes === null) return null;
      return { participantes: JSON.parse(participantes) || [], ronda: Number(ronda) || 1, turno: turno || null, iniciado: iniciado === 'true', inicio };
    } catch {
      return null;
    }
  };
  return leer(`_${campanaId}`) || leer('') || { participantes: [], ronda: 1, turno: null, iniciado: false, inicio: null };
}

const nuevoParticipante = (datos) => ({ id: `participante-${Date.now()}-${Math.random()}`, condiciones: [], visible_para_jugadores: true, ...datos });

// Suma criaturas al combate de una campaña que no está abierta: se las encuentra al
// entrar. Con el panel abierto hay que usar `agregarParticipante`.
export function meterEnCombate(campanaId, criatura, cuantos, prefijo = 'dnd') {
  const combate = leerCombate(prefijo, campanaId);
  const nuevos = participantesDe(criatura, cuantos, combate.participantes.map((p) => p.nombre_visible || '')).map(nuevoParticipante);
  combate.participantes = [...combate.participantes, ...nuevos];
  CAMPOS.forEach((campo) => guardarLocal(`${prefijo}_combate_${campo}`, null)); // ya es de esta campaña
  return CAMPOS.every((campo) => guardarLocal(`${prefijo}_combate_${campo}_${campanaId}`, combate[campo]));
}

// Iniciativa de una campaña. Al cambiar de campaña hay que montarlo de nuevo.
export function usePanelMaster(personajes = [], opciones = {}) {
  // `resumir` traduce una ficha al resumen que necesita la mesa del director y
  // `prefijo` separa el combate de cada sistema en el almacenamiento local.
  // `alAjustarVida(personajeId, tipo, cantidad)` escribe en la ficha del jugador.
  const { resumir = resumenPersonaje, prefijo = 'dnd', campanaId, alAjustarVida } = opciones;
  const resumenesPersonajes = useMemo(() => personajes.map(resumir), [personajes, resumir]);

  const inicial = useRef(null);
  inicial.current ??= leerCombate(prefijo, campanaId);
  const [participantes, setParticipantes] = useState(inicial.current.participantes);
  const [ronda, setRonda] = useState(inicial.current.ronda);
  const [turnoActivoId, setTurnoActivoId] = useState(inicial.current.turno);
  const [combateIniciado, setCombateIniciado] = useState(inicial.current.iniciado);
  const [inicio, setInicio] = useState(inicial.current.inicio); // cuándo empezó

  useEffect(() => {
    [participantes, ronda, turnoActivoId || null, combateIniciado, inicio].forEach((valor, i) => {
      guardarLocal(`${prefijo}_combate_${CAMPOS[i]}_${campanaId}`, valor);
      guardarLocal(`${prefijo}_combate_${CAMPOS[i]}`, null);
    });
  }, [prefijo, campanaId, participantes, ronda, turnoActivoId, combateIniciado, inicio]);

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
    setParticipantes((anteriores) => [...anteriores, nuevoParticipante(participante)]);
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
    setInicio(String(Date.now()));
    lanzarMomento('combate');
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
    setInicio(null);
  }, []);

  return {
    resumenesPersonajes,
    participantes: participantesOrdenados,
    ronda,
    turnoActivoId,
    combateIniciado,
    inicio,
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
