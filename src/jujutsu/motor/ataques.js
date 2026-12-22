// Reglas de ataque propias de Jujutsu, tal y como las describe el manual.

// Golpe Maldito: dado por punto de EM y cuánta EM admite según la manipulación.
const GOLPE_MALDITO = {
  basica: { cantidad: 1, caras: 6, sumaEM: false },
  habil: { cantidad: 1, caras: 10, sumaEM: false },
  avanzada: { cantidad: 2, caras: 6, sumaEM: true },
  maestria: { cantidad: 2, caras: 8, sumaEM: true },
};

export function golpeMaldito({ manipulacion, bonoCompetencia, modificadorEM, energiaActual }) {
  const { cantidad, caras, sumaEM } = GOLPE_MALDITO[manipulacion] || GOLPE_MALDITO.basica;
  const tope = bonoCompetencia + (sumaEM ? Math.max(0, modificadorEM) : 0);
  return {
    maximo: Math.max(0, Math.min(tope, energiaActual)),
    notacion: (puntos) => (puntos > 0 ? `${cantidad * puntos}d${caras}` : ''),
    porPunto: `${cantidad}d${caras}`,
  };
}

// La Zona da ventaja al atacar y amplía en 1 el rango de crítico y el de Flash
// Negro por cada carga, porque sus beneficios se acumulan con cada flash.
export function efectosZona(avances) {
  const cargas = avances?.zona_activa ? Math.max(1, Number(avances.zona_cargas) || 1) : 0;
  return { cargas, ventaja: cargas > 0, rangoCritico: 20 - cargas, rangoFlash: 20 - cargas };
}

export function registrarFlashNegro(avances) {
  const { cargas } = efectosZona(avances);
  return {
    ...avances,
    total: (Number(avances?.total) || 0) + 1,
    flashes_negros: (Number(avances?.flashes_negros) || 0) + 1,
    zona_activa: true,
    zona_cargas: cargas + 1,
  };
}
