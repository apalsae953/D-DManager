// Las habilidades del manual. No hay Arcanos ni Religión; Historia pasa a ser Saber
// antiguo, Supervivencia se reparte entre Explorar y Cazar, y Medicina va con Inteligencia.

export const CARACTERISTICAS_TM = [
  ['fue', 'Fuerza'],
  ['des', 'Destreza'],
  ['con', 'Constitución'],
  ['int', 'Inteligencia'],
  ['sab', 'Sabiduría'],
  ['car', 'Carisma'],
];
export const NOMBRE_CARACTERISTICA_TM = Object.fromEntries(CARACTERISTICAS_TM);
export const SIGLA_CARACTERISTICA = { fue: 'FUE', des: 'DES', con: 'CON', int: 'INT', sab: 'SAB', car: 'CAR' };

// [clave, español, original, característica, para qué sirve]
const LISTA = [
  ['acertijos', 'Acertijos', 'Riddle', 'int', 'Resolver un acertijo, dicho o escrito, y sacar conclusiones de retazos que no parecen tener relación.'],
  ['acrobacias', 'Acrobacias', 'Acrobatics', 'des', 'Equilibrio, saltos difíciles y caídas con gracia.'],
  ['atletismo', 'Atletismo', 'Athletics', 'fue', 'Trepar, nadar, saltar y forcejear.'],
  ['cazar', 'Cazar', 'Hunting', 'sab', 'Cazar, seguir rastros y saber de qué son, pescar y preparar trampas.'],
  ['engano', 'Engaño', 'Deception', 'car', 'Mentir con palabras o con hechos.'],
  ['explorar', 'Explorar', 'Explore', 'sab', 'Saber hacia dónde vais y volver a la ruta, aguantar el mal tiempo, abrir caminos y elegir dónde acampar.'],
  ['interpretacion', 'Interpretación', 'Performance', 'car', 'Cantar, contar historias y tocar para otros.'],
  ['intimidacion', 'Intimidación', 'Intimidation', 'car', 'Imponerse con la voz, la presencia o la amenaza.'],
  ['investigacion', 'Investigación', 'Investigation', 'int', 'Buscar a fondo y atar cabos.'],
  ['juego_de_manos', 'Juego de manos', 'Sleight of Hand', 'des', 'Bolsillos ajenos, trucos y dedos rápidos.'],
  ['medicina', 'Medicina', 'Medicine', 'int', 'Curar heridas, venenos y males.'],
  ['naturaleza', 'Naturaleza', 'Nature', 'int', 'Plantas, bestias, estaciones y tiempo.'],
  ['percepcion', 'Percepción', 'Perception', 'sab', 'Ver, oír y oler lo que se esconde.'],
  ['perspicacia', 'Perspicacia', 'Insight', 'sab', 'Saber qué siente o qué calla alguien.'],
  ['persuasion', 'Persuasión', 'Persuasion', 'car', 'Convencer de buena fe.'],
  ['saber_antiguo', 'Saber antiguo', 'Old Lore', 'int', 'Recordar relatos de los Días Antiguos, anales de reyes, genealogías y hechos y lugares olvidados.'],
  ['sigilo', 'Sigilo', 'Stealth', 'des', 'Pasar sin ser visto ni oído.'],
  ['trato_con_animales', 'Trato con animales', 'Animal Handling', 'sab', 'Calmar, guiar y entender a las bestias.'],
  ['viajar', 'Viajar', 'Travel', 'sab', 'Calcular cuánto durará un viaje, leer un mapa y juzgar si conviene acercarse a unos extraños del camino.'],
];

export const HABILIDADES_TM = LISTA.map(([clave, etiqueta, nombre, caracteristica, texto]) => ({ clave, etiqueta, nombre, caracteristica, texto }));
export const HABILIDAD_POR_CLAVE = Object.fromEntries(HABILIDADES_TM.map((h) => [h.clave, h]));
export const TODAS_LAS_HABILIDADES = HABILIDADES_TM.map((h) => h.clave);
export const nombreHabilidad = (clave) => HABILIDAD_POR_CLAVE[clave]?.etiqueta || clave;
