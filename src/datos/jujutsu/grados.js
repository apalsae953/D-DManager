// Sistema de Grados de "Jujutsu Kaisen 5e" (capítulo "Rules of Thumb").
// El grado clasifica por igual a hechiceros, maldiciones, objetos y herramientas
// malditas. Los rangos de CR y los "benchmarks" son los del documento de reglas.

export const GRADOS = [
  {
    clave: 'grado-4',
    nombre: 'Grado 4',
    corto: 'G4',
    kanji: '四級',
    orden: 1,
    descripcion: 'El rango más bajo; hechiceros o espíritus débiles.',
    referencia: 'CR 1/8 – 1/2',
    crMin: 0.125,
    crMax: 0.5,
    referenciaNivel: 'Niveles 1–2',
    nivelMin: 1,
    nivelMax: 2,
    benchmark: 'Basta con un bate de madera.',
    rarezaHerramienta: 'Común',
    color: '#8f8ca3',
  },
  {
    clave: 'grado-3',
    nombre: 'Grado 3',
    corto: 'G3',
    kanji: '三級',
    orden: 2,
    descripcion: 'Hechiceros básicos; competentes frente a maldiciones débiles.',
    referencia: 'CR 1 – 3',
    crMin: 1,
    crMax: 3,
    referenciaNivel: 'Niveles 3–5',
    nivelMin: 3,
    nivelMax: 5,
    benchmark: 'Con una pistola puedes estar tranquilo.',
    rarezaHerramienta: 'Poco común',
    color: '#4a9d8f',
  },
  {
    clave: 'grado-2',
    nombre: 'Grado 2',
    corto: 'G2',
    kanji: '二級',
    orden: 3,
    descripcion: 'Hechiceros hábiles, con buenas técnicas y sentido del combate.',
    referencia: 'CR 4 – 7',
    crMin: 4,
    crMax: 7,
    referenciaNivel: 'Niveles 6–9',
    nivelMin: 6,
    nivelMax: 9,
    benchmark: 'Con una escopeta la cosa está reñida.',
    rarezaHerramienta: 'Raro',
    color: '#3b82f6',
  },
  {
    clave: 'grado-1',
    nombre: 'Grado 1',
    corto: 'G1',
    kanji: '一級',
    orden: 4,
    descripcion: 'Hechiceros veteranos capaces de manejar maldiciones poderosas.',
    referencia: 'CR 8 – 16',
    crMin: 8,
    crMax: 16,
    referenciaNivel: 'Niveles 10–16',
    nivelMin: 10,
    nivelMax: 16,
    benchmark: 'Puede que ni un tanque sea suficiente.',
    rarezaHerramienta: 'Muy raro',
    color: '#a855f7',
  },
  {
    clave: 'grado-especial',
    nombre: 'Grado Especial',
    corto: 'GE',
    kanji: '特級',
    orden: 5,
    descripcion: 'Hechiceros o maldiciones de máximo nivel; poder destructivo masivo.',
    referencia: 'CR 17+',
    crMin: 17,
    crMax: 40,
    referenciaNivel: 'Niveles 17–20',
    nivelMin: 17,
    nivelMax: 20,
    benchmark: 'Quizá funcionen las bombas de racimo.',
    rarezaHerramienta: 'Legendario',
    color: '#e11d2e',
  },
];

// Grados intermedios que el documento menciona para el ascenso ("Semi Primer Grado").
export const GRADOS_SEMI = ['semi-grado-1', 'semi-grado-2'];

export const GRADO_POR_CLAVE = Object.fromEntries(GRADOS.map((g) => [g.clave, g]));

export function obtenerGrado(clave) {
  return GRADO_POR_CLAVE[clave] || GRADOS[0];
}

// El documento no ata el grado al nivel: es una valoración de la institución.
// Aun así, los rangos de CR permiten sugerir un grado orientativo por nivel.
export function gradoSugeridoPorNivel(nivel) {
  const n = Number(nivel) || 1;
  return (GRADOS.find((g) => n >= g.nivelMin && n <= g.nivelMax) || GRADOS[0]).clave;
}

export function gradoPorCR(cr) {
  const valor = Number(cr) || 0;
  if (valor < 0.125) return null; // "Sin graduar" (por debajo de Grado 4)
  return (GRADOS.find((g) => valor >= g.crMin && valor <= g.crMax) || GRADOS[GRADOS.length - 1]).clave;
}

// Requisitos de ascenso descritos en el documento.
export const ASCENSO_DE_GRADO = [
  'Ser recomendado por dos hechiceros de Grado 1 (un profesor no puede recomendar a su alumno).',
  'Se te considera "Semi Primer Grado" según tu desempeño.',
  'Completar 3 misiones acompañado de un hechicero de Grado 1.',
  'Si el desempeño es satisfactorio, asciendes de grado.',
];
