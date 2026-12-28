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
  ['acertijos', 'Acertijos', 'Riddle', 'int', 'Leer entre líneas, sacar conclusiones de lo poco que se dice y hablar sin decirlo todo.'],
  ['acrobacias', 'Acrobacias', 'Acrobatics', 'des', 'Equilibrio, saltos difíciles y caídas con gracia.'],
  ['atletismo', 'Atletismo', 'Athletics', 'fue', 'Trepar, nadar, saltar y forcejear.'],
  ['cazar', 'Cazar', 'Hunting', 'sab', 'Seguir rastros, poner trampas y conseguir carne en el camino.'],
  ['engano', 'Engaño', 'Deception', 'car', 'Mentir con palabras o con hechos.'],
  ['explorar', 'Explorar', 'Explore', 'sab', 'Orientarse fuera de los caminos y encontrar paso o refugio.'],
  ['interpretacion', 'Interpretación', 'Performance', 'car', 'Cantar, contar historias y tocar para otros.'],
  ['intimidacion', 'Intimidación', 'Intimidation', 'car', 'Imponerse con la voz, la presencia o la amenaza.'],
  ['investigacion', 'Investigación', 'Investigation', 'int', 'Buscar a fondo y atar cabos.'],
  ['juego_de_manos', 'Juego de manos', 'Sleight of Hand', 'des', 'Bolsillos ajenos, trucos y dedos rápidos.'],
  ['medicina', 'Medicina', 'Medicine', 'int', 'Curar heridas, venenos y males.'],
  ['naturaleza', 'Naturaleza', 'Nature', 'int', 'Plantas, bestias, estaciones y tiempo.'],
  ['percepcion', 'Percepción', 'Perception', 'sab', 'Ver, oír y oler lo que se esconde.'],
  ['perspicacia', 'Perspicacia', 'Insight', 'sab', 'Saber qué siente o qué calla alguien.'],
  ['persuasion', 'Persuasión', 'Persuasion', 'car', 'Convencer de buena fe.'],
  ['saber_antiguo', 'Saber antiguo', 'Old Lore', 'int', 'Reinos perdidos, linajes, lenguas y canciones de otras edades.'],
  ['sigilo', 'Sigilo', 'Stealth', 'des', 'Pasar sin ser visto ni oído.'],
  ['trato_con_animales', 'Trato con animales', 'Animal Handling', 'sab', 'Calmar, guiar y entender a las bestias.'],
  ['viajar', 'Viajar', 'Travel', 'sab', 'Elegir ruta, medir jornadas y entenderse con gentes del camino.'],
];

export const HABILIDADES_TM = LISTA.map(([clave, etiqueta, nombre, caracteristica, texto]) => ({ clave, etiqueta, nombre, caracteristica, texto }));
export const HABILIDAD_POR_CLAVE = Object.fromEntries(HABILIDADES_TM.map((h) => [h.clave, h]));
export const TODAS_LAS_HABILIDADES = HABILIDADES_TM.map((h) => h.clave);
export const nombreHabilidad = (clave) => HABILIDAD_POR_CLAVE[clave]?.etiqueta || clave;
