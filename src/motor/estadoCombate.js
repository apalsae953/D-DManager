// Vida, salvaciones de muerte y descansos (SRD 5.1). Funciones puras: reciben
// la ficha y devuelven solo los cambios, para que valgan en los dos sistemas.

import { calcularEspaciosConjuro } from './lanzamientoConjuros.js';
import { efectosTrasDescanso } from './efectos.js';

const entero = (v) => Math.max(0, Math.floor(Number(v) || 0));

export const SALVACIONES_MUERTE_VACIAS = { exitos: 0, fallos: 0 };

// El daño se come primero los puntos de golpe temporales.
export function aplicarDanio({ actual, temporales = 0 }, cantidad) {
  const danio = entero(cantidad);
  const absorbido = Math.min(entero(temporales), danio);
  const restante = danio - absorbido;
  return {
    actual: Math.max(0, actual - restante),
    temporales: entero(temporales) - absorbido,
    // Daño sobrante tras llegar a 0: si iguala el máximo, la muerte es inmediata.
    exceso: Math.max(0, restante - actual),
  };
}

export function curar({ actual, maximo }, cantidad) {
  return Math.min(maximo, actual + entero(cantidad));
}

// Los puntos de golpe temporales no se acumulan: se queda la cifra mayor.
export function ganarTemporales(temporales, cantidad) {
  return Math.max(entero(temporales), entero(cantidad));
}

// CD para mantener la concentración: 10 o la mitad del daño, lo que sea mayor.
export function cdConcentracion(danio) {
  return Math.max(10, Math.floor(entero(danio) / 2));
}

export function resolverSalvacionMuerte(estado, natural) {
  const { exitos, fallos } = { ...SALVACIONES_MUERTE_VACIAS, ...estado };
  if (natural === 20) return { exitos: 0, fallos: 0, desenlace: 'recupera' };
  const nuevos =
    natural === 1
      ? { exitos, fallos: Math.min(3, fallos + 2) }
      : natural >= 10
        ? { exitos: Math.min(3, exitos + 1), fallos }
        : { exitos, fallos: Math.min(3, fallos + 1) };
  const desenlace = nuevos.fallos >= 3 ? 'muere' : nuevos.exitos >= 3 ? 'estable' : null;
  return { ...nuevos, desenlace };
}

// Máximo de espacios de un nivel de conjuro (1-9), contando la Magia de Pacto.
export function espaciosMaximos({ espacios = [], espaciosPacto = null }, nivel) {
  const normales = espacios[nivel - 1] || 0;
  if (normales > 0) return normales;
  return espaciosPacto?.nivelEspacio === nivel ? espaciosPacto.espacios : 0;
}

// Descanso corto: gasta dados de golpe para curar y devuelve la Magia de Pacto.
export function descansoCorto(ficha, { dadosGastados = 0, curacion = 0, vida }) {
  const usados = entero(ficha.puntos_vida?.dados_golpe_usados);
  const total = ficha.nivel || 1;
  const cambios = {
    puntos_vida: {
      ...ficha.puntos_vida,
      actual: curar(vida, curacion),
      dados_golpe_usados: Math.min(total, usados + entero(dadosGastados)),
    },
    ...efectosTrasDescanso(ficha, false),
  };

  const conjuros = calcularEspaciosConjuro(ficha);
  if (conjuros.espaciosPacto && Array.isArray(ficha.espacios_actuales)) {
    const indice = conjuros.espaciosPacto.nivelEspacio - 1;
    // Si ese nivel también tiene espacios normales, esos no vuelven aquí.
    if (!conjuros.espacios[indice]) {
      const espacios = [...ficha.espacios_actuales];
      espacios[indice] = conjuros.espaciosPacto.espacios;
      cambios.espacios_actuales = espacios;
    }
  }
  return cambios;
}

// Descanso largo: toda la vida, la mitad de los dados de golpe (mínimo 1),
// todos los espacios de conjuro y un nivel menos de agotamiento.
export function descansoLargo(ficha) {
  const nivel = ficha.nivel || 1;
  const usados = entero(ficha.puntos_vida?.dados_golpe_usados);
  return {
    puntos_vida: {
      ...ficha.puntos_vida,
      actual: null, // null equivale a «al máximo» en las dos fichas
      temporales: 0,
      dados_golpe_usados: Math.max(0, usados - Math.max(1, Math.floor(nivel / 2))),
    },
    espacios_actuales: null,
    salvaciones_muerte: { ...SALVACIONES_MUERTE_VACIAS },
    agotamiento: Math.max(0, entero(ficha.agotamiento) - 1),
    concentracion: '',
    ...efectosTrasDescanso(ficha, true),
  };
}
