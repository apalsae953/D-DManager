// Los ocho oficios del manual (páginas 64 a 66): los conoce el Erudito y otras vocaciones
// pueden aprenderlos en lugar de una virtud. Se usan gastando un espacio y mejoran a los
// niveles 5 y 9. Reglas exactas, con redacción propia.
export const OFICIOS = [
  {
    clave: 'bestias', etiqueta: 'Oficio de las bestias', nombre: 'Beast-craft', accion: 'Acción',
    siempre: 'Entiendes a las bestias y hablas con ellas. Como poco, te cuentan de lugares y criaturas cercanos, lo que perciben o han percibido en el último día. Quizá las convenzas de un pequeño favor, como llevar una carta.',
    texto: 'Elige una bestia que veas a 30 pies y que te vea y te oiga. Tu Sabiduría (Trato con animales) contra su Sabiduría (Perspicacia): si ganas, queda hechizada por ti 24 horas o hasta que tú o los tuyos le hagáis daño. Con un éxito mágico y desafío 1/8 o menos, lo queda para siempre, hasta que la dejes ir, le hagas daño o hechices así a otra. Las de Inteligencia 4 o más ganan siempre.',
    mejoras: { 5: 'Afectas a una bestia más.', 9: 'Afectas a dos bestias más.' },
  },
  {
    clave: 'manos', etiqueta: 'Oficio de las manos', nombre: 'Hand-craft', accion: 'Fase de Comunidad', bloquea: 'fase',
    siempre: 'Durante una fase de Comunidad trabajas en un objeto no mágico tuyo con herramientas en las que seas competente. Puede hacer falta un material o un lugar, como una fragua. Si tu competencia con ellas se duplica, eliges dos objetos.',
    texto: 'Una armadura o un escudo gana una recompensa. Un arma gana una recompensa y, si puedes lograr un éxito mágico con las herramientas, puede volverse mágica. Otro objeto da un dado de bendición a una habilidad que le pegue (Sigilo, una capa) o, con éxito mágico, se vuelve un artefacto maravilloso. Solo una vez por objeto, y no recuperas el espacio hasta la próxima fase de Comunidad, retirando entonces la mejora.',
    mejoras: { 5: 'La armadura o el escudo da además +1 a la CA, y el arma, +1 al ataque y al daño.' },
  },
  {
    clave: 'curar', etiqueta: 'Oficio de curar', nombre: 'Leech-craft', accion: 'Acción',
    siempre: 'Conoces las tradiciones antiguas para curar heridas y enfermedades.',
    texto: 'Atiendes a una criatura a 5 pies: prueba de Inteligencia (Medicina), CD 10. Puedes gastar un uso de un botiquín de sanador para contar el d20 como un 10. Si aciertas, recupera el resultado de la prueba menos 10 en puntos de golpe (mínimo 1).',
    mejoras: { 5: 'Con éxito puedes, en vez de eso, curarle una enfermedad o neutralizar un veneno.' },
  },
  {
    clave: 'runas', etiqueta: 'Oficio de las runas', nombre: 'Rune-craft', accion: 'Descanso', bloquea: 'largo',
    siempre: 'Lees y escribes runas, y puedes mandar con ellas mensajes secretos a quien las conozca.',
    texto: 'Al acabar un descanso corto o largo, estudia un objeto mágico de la compañía con Inteligencia (Saber antiguo): CD 10 si es un artefacto maravilloso, 15 si es un objeto maravilloso y 20 si es un arma o armadura famosa. Con éxito sabes todas sus cualidades y si está maldito; si es famoso, eliges además en qué orden despiertan. O bien, al acabar un descanso largo, graba runas de protección en un objeto no mágico con herramientas que domines: quien lo empuñe o lleve suma 1 a todas las salvaciones. Solo una vez por objeto, y el espacio no vuelve hasta que borres esas runas tras un descanso largo.',
    mejoras: { 5: 'Las runas dan también +1 a la CA.' },
  },
  {
    clave: 'canciones', etiqueta: 'Oficio de las canciones', nombre: 'Song-craft', accion: 'Acción',
    siempre: 'Te formaste en el canto de los juglares errantes y conoces el saber de los grandes cantores de antaño.',
    texto: 'Tu Carisma (Interpretación) contra la Sabiduría (Perspicacia) de cada criatura que elijas a 30 pies y te oiga (puede dejarse perder). Con cada una que venzas elige un efecto, hasta el final de tu próximo turno o hasta que deje de oírte: suspendes lo que la tenga hechizada o asustada; o la vuelves indiferente hacia quienes elijas, con desventaja en Percepción para notar a cualquiera que no seas tú, hasta que sufra daño o vea dañar a los suyos; o tira 1d4 en cada ataque y salvación y lo suma si es amiga o lo resta si es hostil.',
    mejoras: { 5: 'Una acción adicional en cada turno alarga estos efectos hasta el final del siguiente, 1 minuto como mucho.' },
  },
  {
    clave: 'palabras', etiqueta: 'Oficio de la palabra', nombre: 'Speech-craft', accion: 'Acción',
    siempre: 'Estudias sindarin y quenya, la Lengua Antigua, y tienes ventaja en las pruebas de Carisma con elfos y dúnedain.',
    texto: 'Elige a alguien a 30 pies que te oiga y que no sea elfo, dúnadan, mago ni un ser de poder parecido. O bien enfrentas tu Carisma (Intimidación) a la suya, con ventaja para él si es Grande o mayor o no te entiende: si ganas, queda asustado de ti 1 minuto, y al final de cada turno suyo puede librarse con otra prueba contra tu Intimidación pasiva. O bien enfrentas tu Carisma (Intimidación o Persuasión) a su Inteligencia (Acertijos), con ventaja para él si es inmune a los hechizos o no te entiende: si ganas, cumple en su turno una orden de una sola palabra («¡Cae!», «¡Huye!», «¡Alto!») que no le dañe directamente, y su turno acaba. Según el caso, puede ser una fechoría.',
    mejoras: { 5: 'Un objetivo más.', 9: 'Dos objetivos más.' },
  },
  {
    clave: 'armas', etiqueta: 'Oficio de las armas', nombre: 'Weapon-craft', accion: 'Al acertar',
    siempre: 'Elige un tipo de arma: ganas competencia con él. Si es sutil o a distancia, puedes atacar y hacer daño con tu Inteligencia, Sabiduría o Carisma, la misma en las dos tiradas.',
    texto: 'Cuando aciertas con esa arma, tiras dos dados de daño del arma más.',
    mejoras: { 5: 'Son tres dados más, en vez de dos.' },
  },
  {
    clave: 'bosques', etiqueta: 'Oficio de los bosques', nombre: 'Wood-craft', accion: '1 hora',
    siempre: 'En una prueba de Sabiduría (Explorar o Cazar) puedes gastar un espacio para cambiar lo que sacas por tu Inteligencia (Naturaleza) pasiva.',
    texto: 'Gasta además 1 hora en una prueba de Naturaleza, Explorar o Cazar, con la CD del terreno que se cruza y desventaja en otoño o invierno. Con éxito, para tantas criaturas como lo que superes la CD (mínimo 1): +5 a Sigilo durante 1 hora, y con éxito mágico no dejan rastro; o +5 a su Percepción pasiva durante 8 horas, y con éxito mágico sienten vibraciones a 60 pies. O consigues esas mismas libras de comida y galones de agua, que duran 24 horas; con éxito mágico, cada libra cura además 1 punto de golpe en un descanso.',
    mejoras: { 5: 'Los +5 pasan a ser +10, y la comida dura 48 horas.' },
  },
];
export const OFICIO_POR_CLAVE = Object.fromEntries(OFICIOS.map((o) => [o.clave, o]));
