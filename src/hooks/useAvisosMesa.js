import { useEffect, useMemo, useRef } from 'react';
import { useAvisos } from '../contexto/ContextoAvisos.jsx';
import { useAjustes } from '../contexto/ContextoAjustes.jsx';
import { decirCosas, esperandoA } from '../dominio/objetos.js';
import { guardarLocal } from '../servicios/almacen.js';
import { publicarEnCombate } from '../servicios/enCombate.js';

// El último turno contado en este navegador: recargar la página en mitad de él no
// lo cuenta otra vez.
const CLAVE_TURNO = 'turno_contado';
const ultimoTurno = () => {
  try {
    return localStorage.getItem(CLAVE_TURNO);
  } catch {
    return null;
  }
};

// Avisa a quien juega de lo que le toca aunque esté mirando su ficha: que es su
// turno y que hay algo nuevo en el tablón. Con cada turno suyo llama también a
// `contarTurno(ficha, clave)`, para que baje lo que dura unos turnos.
export function useAvisosMesa(mesa, personajes, contarTurno, fichas = []) {
  const { avisar } = useAvisos();
  const { ajustes } = useAjustes();
  const { avisosTurno, turnosSolos, vibracion } = ajustes;
  const { combate, tablon, dirijo, cargada, id } = mesa;

  const enMarcha = !dirijo && combate?.iniciado ? combate : null;
  const mias = (enMarcha?.lista || []).filter((p) => p.personaje && personajes.some((ficha) => ficha.id === p.personaje));
  const turno = mias.find((p) => p.id === enMarcha.turno);
  const mio = turno ? [id, enMarcha.inicio || '', enMarcha.ronda, turno.id].join(':') : null;
  const nombre = turno?.nombre;
  const ficha = turno?.personaje;
  useEffect(() => {
    if (!mio || !avisosTurno) return;
    avisar.info(`Te toca, ${nombre}.`, { titulo: 'Es tu turno', duracion: 8000 });
    if (vibracion) navigator.vibrate?.([120, 60, 120]);
  }, [mio, nombre, avisar, avisosTurno, vibracion]);

  useEffect(() => {
    if (!mio || !turnosSolos || ultimoTurno() === mio) return;
    guardarLocal(CLAVE_TURNO, mio);
    contarTurno(ficha, mio);
  }, [mio, ficha, turnosSolos, contarTurno]);

  const enCombate = turnosSolos ? mias.map((p) => p.personaje).join(' ') : '';
  useEffect(() => publicarEnCombate(enCombate ? enCombate.split(' ') : []), [enCombate]);

  // Lo que ha llegado desde la última vez: notas del tablón, la escena que se enseña y
  // lo que me han dado. Lo que ya estaba al entrar no se avisa.
  const { historias, regalos } = mesa;
  const novedades = useMemo(() => {
    const mios = personajes.filter((p) => p.partida_id === id);
    return [
      ...tablon.map((n) => [n.id, 'Nuevo en el tablón de la campaña', n.titulo]),
      ...historias.map((h) => [`${h.id}:${h.escena}`, 'La historia sigue', h.titulo]),
      ...esperandoA(mios, regalos, fichas).map((r) => [r.id, r.de ? `${r.de} te da algo` : 'Tienes algo esperando', `${decirCosas(r.cosas)}. Cógelo en la campaña.`]),
    ];
  }, [tablon, historias, regalos, fichas, personajes, id]);
  const vistas = useRef({ id: null, claves: null });
  useEffect(() => {
    if (!cargada) return;
    const previas = vistas.current.id === id ? vistas.current.claves : null;
    vistas.current = { id, claves: new Set([...(previas || []), ...novedades.map(([clave]) => clave)]) };
    if (!previas || dirijo) return;
    novedades.filter(([clave]) => !previas.has(clave)).forEach(([, titulo, texto]) => avisar.info(texto, { titulo }));
  }, [cargada, id, novedades, dirijo, avisar]);
}
