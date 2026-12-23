import { hayTurnos, pasarTurno } from '../motor/efectos.js';
import { aplicarDanio, curar, SALVACIONES_MUERTE_VACIAS } from '../motor/estadoCombate.js';

// Vida que cambia quien dirige desde la iniciativa. Cada golpe viaja como un
// «ajuste» con identificador dentro de la ficha: así el jugador puede aplicarlo
// encima de lo que tenga sin guardar, y nunca se aplica dos veces.

const MAX_AJUSTES = 15;

export function crearAjuste(tipo, cantidad) {
  return { id: crypto.randomUUID(), tipo, cantidad: Math.max(0, Math.floor(Number(cantidad) || 0)) };
}

// Ha llegado el turno de esa ficha: baja lo que dura unos turnos. El identificador
// sale del propio turno, así que dos dispositivos con la misma cuenta lo cuentan
// una sola vez.
export const crearTurno = (clave) => ({ id: `turno:${clave}`, tipo: 'turno', cantidad: 0 });

export function ajustesPendientes(ficha, ajustes) {
  const propios = ficha?.ajustes_mesa || [];
  const aplicados = new Set(propios.map((a) => a.id));
  const lista = Array.isArray(ajustes) ? ajustes : [];
  // Con la lista llena, lo anterior al primero conocido ya se aplicó en su día y
  // se ha olvidado para hacer sitio: no es nuevo.
  const desde = propios.length >= MAX_AJUSTES ? lista.findIndex((a) => aplicados.has(a?.id)) : 0;
  return lista.slice(Math.max(0, desde)).filter((a) => a?.id && !aplicados.has(a.id));
}

// Tipos: 'danio' (gasta antes los temporales), 'cura', 'fijar' (cifra exacta) y 'turno'.
// `actual: null` en la ficha significa «al máximo», por eso hace falta el máximo.
export function aplicarAjuste(ficha, ajuste, maximo) {
  const ajustes_mesa = [...(ficha.ajustes_mesa || []), ajuste].slice(-MAX_AJUSTES);
  if (ajuste.tipo === 'turno') {
    if (!hayTurnos(ficha)) return { ...ficha, ajustes_mesa };
    const { efectos, guardados } = pasarTurno(ficha);
    return { ...ficha, efectos, ...(ficha.guardados && { guardados }), ajustes_mesa };
  }

  const vida = ficha.puntos_vida || {};
  const antes = vida.actual ?? maximo;
  let actual = antes;
  let temporales = vida.temporales || 0;
  let exceso = 0;

  if (ajuste.tipo === 'danio') ({ actual, temporales, exceso } = aplicarDanio({ actual: antes, temporales }, ajuste.cantidad));
  else if (ajuste.tipo === 'cura') actual = curar({ actual: antes, maximo }, ajuste.cantidad);
  else actual = Math.min(maximo, ajuste.cantidad);

  const siguiente = {
    ...ficha,
    puntos_vida: { ...vida, actual, temporales },
    ajustes_mesa,
  };

  if (antes > 0 && actual === 0) {
    // Al caer empiezan las salvaciones de muerte, o ninguna si el daño sobrante
    // iguala el máximo; la concentración se rompe siempre.
    siguiente.salvaciones_muerte = exceso >= maximo ? { exitos: 0, fallos: 3 } : { ...SALVACIONES_MUERTE_VACIAS };
    siguiente.concentracion = '';
  } else if (antes === 0 && actual > 0) {
    siguiente.salvaciones_muerte = { ...SALVACIONES_MUERTE_VACIAS };
  } else if (antes === 0 && ajuste.tipo === 'danio' && ajuste.cantidad > 0 && !vida.temporales) {
    const muerte = { ...SALVACIONES_MUERTE_VACIAS, ...ficha.salvaciones_muerte };
    siguiente.salvaciones_muerte = { ...muerte, fallos: Math.min(3, muerte.fallos + 1) };
  }
  return siguiente;
}

// Aplica en orden los que falten. Devuelve la misma ficha si no hay nada nuevo.
export function ponerAlDia(ficha, ajustes, maximo) {
  return ajustesPendientes(ficha, ajustes).reduce((f, a) => aplicarAjuste(f, a, maximo), ficha);
}
