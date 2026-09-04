// Progresión de personaje en "Jujutsu Kaisen 5e".
//
// El documento (capítulo "Making a Character", apartado "1st level and beyond")
// establece dos vías para subir de nivel —puntos de experiencia o hitos— y que
// el ascenso se aplica durante el siguiente descanso largo. El suplemento es un
// sistema 5e, así que los umbrales de experiencia son los estándar de 5e.
//
// El Grado es otra cosa distinta: no depende del nivel. Es una valoración de la
// institución y tiene sus propios requisitos, descritos en "Rules of Thumb".

// Puntos de experiencia necesarios para alcanzar cada nivel (índice = nivel-1).
export const EXPERIENCIA_POR_NIVEL = [
  0, 300, 900, 2700, 6500, 14000, 23000, 34000, 48000, 64000, 85000, 100000, 120000, 140000, 165000, 195000,
  225000, 265000, 305000, 355000,
];

export const NIVEL_MAXIMO = 20;

export function nivelPorExperiencia(px) {
  const valor = Math.max(0, Number(px) || 0);
  let nivel = 1;
  for (let i = 0; i < EXPERIENCIA_POR_NIVEL.length; i++) {
    if (valor >= EXPERIENCIA_POR_NIVEL[i]) nivel = i + 1;
  }
  return nivel;
}

export function experienciaParaNivel(nivel) {
  const n = Math.min(Math.max(1, Number(nivel) || 1), NIVEL_MAXIMO);
  return EXPERIENCIA_POR_NIVEL[n - 1];
}

// Progreso hacia el siguiente nivel, para pintar la barra de experiencia.
export function progresoExperiencia(px, nivel) {
  const actual = Math.max(0, Number(px) || 0);
  const n = Math.min(Math.max(1, Number(nivel) || 1), NIVEL_MAXIMO);
  if (n >= NIVEL_MAXIMO) return { actual, base: experienciaParaNivel(NIVEL_MAXIMO), siguiente: null, porcentaje: 100 };
  const base = experienciaParaNivel(n);
  const siguiente = experienciaParaNivel(n + 1);
  const porcentaje = Math.min(100, Math.max(0, ((actual - base) / (siguiente - base)) * 100));
  return { actual, base, siguiente, porcentaje };
}

export const MODOS_SUBIDA_VIDA = [
  {
    clave: 'fijo',
    etiqueta: 'Valor fijo',
    descripcion: 'Ganas el promedio del dado de golpe (la mitad + 1) más tu modificador de Constitución.',
  },
  {
    clave: 'tirada',
    etiqueta: 'Tirada',
    descripcion: 'Tiras tu dado de golpe y sumas tu modificador de Constitución (mínimo 1 punto de golpe).',
  },
  {
    clave: 'manual',
    etiqueta: 'Manual',
    descripcion:
      'Introduces los puntos de golpe a mano. Sirve para la regla opcional del documento en la que el DM concede el valor máximo del dado.',
  },
];

// El documento propone dos formas de conceder niveles.
export const VIAS_DE_SUBIDA = [
  {
    clave: 'experiencia',
    etiqueta: 'Puntos de experiencia',
    descripcion:
      'Acumulas PX durante las sesiones. Al alcanzar el umbral del siguiente nivel lo anotas en la ficha y aplicas la mejora en tu próximo descanso largo.',
  },
  {
    clave: 'hito',
    etiqueta: 'Hitos',
    descripcion:
      'El DM concede el nivel al llegar a una zona nueva, completar un objetivo importante u obtener un objeto clave. No se llevan PX.',
  },
];

export const NOTA_DESCANSO_LARGO =
  'El documento indica que el nivel se anota en la ficha y las estadísticas se mejoran durante el siguiente descanso largo.';

// ---------------------------------------------------------------------------
// Ascenso de grado
// ---------------------------------------------------------------------------

// Requisitos de ascenso descritos en "Rules of Thumb". El propio documento
// solo detalla el procedimiento para llegar a Segundo y Primer Grado, así que
// esos son los pasos que se registran; el resto queda a criterio del DM.
export const REQUISITOS_ASCENSO = [
  {
    clave: 'recomendacion_1',
    etiqueta: 'Primera recomendación de un Grado 1',
    detalle: 'Un profesor no puede recomendar a su propio alumno.',
  },
  {
    clave: 'recomendacion_2',
    etiqueta: 'Segunda recomendación de un Grado 1',
    detalle: 'Deben ser dos hechiceros de Grado 1 distintos.',
  },
  {
    clave: 'semi',
    etiqueta: 'Reconocimiento como Semi Grado',
    detalle: 'Se te considera "Semi Primer Grado" según tu desempeño.',
  },
  {
    clave: 'mision_1',
    etiqueta: 'Misión 1 con un Grado 1',
    detalle: 'Completada de forma satisfactoria.',
  },
  {
    clave: 'mision_2',
    etiqueta: 'Misión 2 con un Grado 1',
    detalle: 'Completada de forma satisfactoria.',
  },
  {
    clave: 'mision_3',
    etiqueta: 'Misión 3 con un Grado 1',
    detalle: 'Completada de forma satisfactoria.',
  },
];

export const NOTA_ASCENSO_GRADO =
  'Las maldiciones se gradúan por la amenaza que suponen; los hechiceros, por su capacidad de exorcizarlas. Cuanto más alto es tu grado, más duras son las misiones, pero también mayores las recompensas.';
