// Las reglas de la aventura: Sombra, viaje, concilio, fase de Comunidad, patronos y el
// Ojo. Las cifras son las del manual; el texto es propio.

// --- La Sombra ------------------------------------------------------------------

// Cada vocación cae a su manera. Cuatro defectos y, después, se pierde al héroe.
export const CAMINOS_SOMBRA = {
  venganza: { etiqueta: 'La maldición de la venganza', nombre: 'Curse of Vengeance', defectos: [['Rencoroso', 'Spiteful'], ['Bruto', 'Brutal'], ['Cruel', 'Cruel'], ['Asesino', 'Murderous']], texto: 'La fuerza pasa de medio a respuesta.' },
  dragon: { etiqueta: 'El mal del dragón', nombre: 'Dragon-sickness', defectos: [['Codicioso', 'Grasping'], ['Desconfiado', 'Mistrustful'], ['Mentiroso', 'Deceitful'], ['Ladrón', 'Thieving']], texto: 'Lo que encuentras empieza a ser solo tuyo.' },
  poder: { etiqueta: 'La tentación del poder', nombre: 'Lure of Power', defectos: [['Resentido', 'Resentful'], ['Arrogante', 'Arrogant'], ['Temerario', 'Overconfident'], ['Tirano', 'Tyrannical']], texto: 'Mandar por el bien de todos, y luego mandar.' },
  secretos: { etiqueta: 'La tentación de los secretos', nombre: 'Lure of Secrets', defectos: [['Altivo', 'Haughty'], ['Despectivo', 'Scornful'], ['Intrigante', 'Scheming'], ['Traidor', 'Traitorous']], texto: 'Saber más que nadie y contarlo cada vez menos.' },
  desesperacion: { etiqueta: 'El camino de la desesperación', nombre: 'Path of Despair', defectos: [['Atormentado', 'Troubled'], ['Vacilante', 'Wavering'], ['Culpable', 'Guilt-ridden'], ['Miedoso', 'Fearful']], texto: 'No poder salvar a todos y contar solo a los que faltan.' },
  errante: { etiqueta: 'La locura del errante', nombre: 'Wandering-madness', defectos: [['Ocioso', 'Idle'], ['Olvidadizo', 'Forgetful'], ['Indiferente', 'Uncaring'], ['Cobarde', 'Cowardly']], texto: 'Otro camino, otra puerta, y nadie que te espere en ninguna.' },
};

export const ORIGENES_SOMBRA = [
  { clave: 'temor', etiqueta: 'Temor', nombre: 'Dread', salvacion: 'car', puntos: [[1, 'Un suceso trágico'], [2, 'Una escena macabra'], [3, 'Un tormento'], [4, 'El poder del Enemigo']] },
  { clave: 'codicia', etiqueta: 'Codicia', nombre: 'Greed', salvacion: 'sab', puntos: [[1, 'Un objeto manchado'], [2, 'Un tesoro manchado'], [3, 'Un tesoro muy manchado'], [4, 'Una reliquia maldita']] },
  { clave: 'hechiceria', etiqueta: 'Hechicería', nombre: 'Sorcery', salvacion: 'int', puntos: [[1, 'Un hechizo menor'], [2, 'Un canto o una maldición'], [3, 'Magia negra'], [4, 'La voluntad del Enemigo']] },
  { clave: 'fechoria', etiqueta: 'Fechoría', nombre: 'Misdeeds', salvacion: null, puntos: [[1, 'Amenazar, mentir para hacer daño, crueldad sin pensar'], [2, 'Manipular, abusar del mando, crueldad a propósito'], [3, 'Robar, faltar a la palabra, huir y abandonar'], [4, 'Torturar o matar a quien se rinde']] },
];

export const ESTADOS_SOMBRA = {
  entero: { etiqueta: 'Entero', texto: 'La Sombra aún no te pesa.' },
  abatido: { etiqueta: 'Abatido', nombre: 'Miserable', texto: 'Fallas siempre con un 1 o un 2 en el d20, y la Comunidad de la compañía baja 1.' },
  angustiado: { etiqueta: 'Angustiado', nombre: 'Anguished', texto: 'Además, desventaja en todo. Solo te libra un arrebato de locura, que tiene que llegar en esta fase de aventuras.' },
};

export const REGLAS_SOMBRA = [
  ['Resistir', 'La salvación quita 1 punto a lo que ibas a ganar; por 5 o más, 2. Las fechorías no se resisten.'],
  ['Abatido', 'Con la mitad de tu Sabiduría o más en Sombra. Fallas con 1 o 2 y la Comunidad baja 1.'],
  ['Angustiado', 'Con tanta Sombra como Sabiduría. Desventaja en todo hasta que llega el arrebato de locura.'],
  ['Arrebato de locura', 'Haces algo de lo que te arrepentirás. Borras los puntos de Sombra y ganas el siguiente defecto de tu camino.'],
  ['Templar la voluntad', 'Mientras no estés angustiado, cambias todos tus puntos por 1 cicatriz. Las cicatrices cuentan como Sombra y solo se curan en Yule.'],
  ['Los defectos', 'Dan desventaja cuando la tirada va contra ellos. Con los cuatro, la próxima angustia te aparta del juego.'],
];

// --- El viaje -------------------------------------------------------------------

export const PAPELES_VIAJE = [
  { clave: 'guia', etiqueta: 'Guía', nombre: 'Guide', habilidad: 'viajar', texto: 'Decide la ruta y marca el paso. Solo uno.' },
  { clave: 'explorador', etiqueta: 'Explorador', nombre: 'Scout', habilidad: 'explorar', texto: 'Va delante y busca por dónde pasar.' },
  { clave: 'vigia', etiqueta: 'Vigía', nombre: 'Look-out', habilidad: 'percepcion', texto: 'Mira lo que nadie más mira.' },
  { clave: 'cazador', etiqueta: 'Cazador', nombre: 'Hunter', habilidad: 'cazar', texto: 'Trae la cena y borra el rastro.' },
];

export const TIERRAS_VIAJE = [
  { clave: 'frontera', etiqueta: 'Tierra fronteriza', nombre: 'Border Land', d20: 'ventaja', texto: 'Aldeas y campos: los sucesos se tiran con ventaja.' },
  { clave: 'salvaje', etiqueta: 'Tierra salvaje', nombre: 'Wild Land', d20: 'normal', texto: 'Casi nadie, casi nada.' },
  { clave: 'oscura', etiqueta: 'Tierra oscura', nombre: 'Dark Land', d20: 'desventaja', texto: 'Los sucesos se tiran con desventaja.' },
];
export const TERRENOS = [
  { clave: 'camino', etiqueta: 'Camino', nombre: 'Road', cd: 10, dias: 1 },
  { clave: 'abierto', etiqueta: 'Campo abierto', nombre: 'Open', cd: 15, dias: 1 },
  { clave: 'dificil', etiqueta: 'Terreno difícil', nombre: 'Hard', cd: 20, dias: 2 },
];
export const ESTACIONES = [['primavera', 'Primavera'], ['verano', 'Verano'], ['otono', 'Otoño'], ['invierno', 'Invierno']];
export const PX_VIAJE = { camino: { frontera: 0, salvaje: 10, oscura: 25 }, abierto: { frontera: 10, salvaje: 25, oscura: 50 }, dificil: { frontera: 25, salvaje: 50, oscura: 100 } };

// [hasta, clave, nombre, original, fatiga, si se falla, si se supera]
export const SUCESOS_VIAJE = [
  { hasta: 2, clave: 'desgracia', etiqueta: 'Desgracia terrible', nombre: 'Terrible Misfortune', fatiga: 3, falla: 'Salva con Destreza: si falla, cae a 0 puntos de golpe; si la supera, pierde la mitad de su máximo.', supera: 'Se libra por poco.' },
  { hasta: 4, clave: 'desesperanza', etiqueta: 'Desesperanza', nombre: 'Despair', fatiga: 2, falla: 'Toda la compañía gana 1d3 de Sombra por Temor (Carisma para resistir).', supera: 'Nadie dice nada, pero siguen.' },
  { hasta: 6, clave: 'malas-decisiones', etiqueta: 'Malas decisiones', nombre: 'Ill Choices', fatiga: 2, falla: 'Quien falló gana 1 de Sombra (Sabiduría para resistir).', supera: 'Se corrige a tiempo.' },
  { hasta: 14, clave: 'contratiempo', etiqueta: 'Contratiempo', nombre: 'Mishap', fatiga: 1, falla: 'Un día más de viaje y otro +1 a la fatiga.', supera: 'Un mal rato y nada más.', extraFalla: { fatiga: 1, dias: 1 } },
  { hasta: 17, clave: 'atajo', etiqueta: 'Atajo', nombre: 'Short Cut', fatiga: 1, falla: 'El atajo no lo era.', supera: 'Un día menos de viaje (mínimo 1).', extraExito: { dias: -1 } },
  { hasta: 19, clave: 'encuentro', etiqueta: 'Encuentro casual', nombre: 'Chance-meeting', fatiga: 1, falla: 'Se cruzan y siguen de largo.', supera: 'Un encuentro favorable, y la fatiga no sube.', extraExito: { fatiga: -1 } },
  { hasta: 20, clave: 'vista-alegre', etiqueta: 'Una vista que alegra', nombre: 'Joyful Sight', fatiga: 0, falla: 'Pasa sin que nadie levante la vista.', supera: 'Toda la compañía gana inspiración.' },
];
// Ideas para contar cada suceso. Son de esta web.
export const IDEAS_SUCESO = {
  explorador: {
    malo: ['El vado que marcaste ha desaparecido bajo la crecida.', 'La senda acaba en un cortado que no estaba en el mapa.', 'La niebla os ha hecho dar la vuelta entera.'],
    normal: ['Un árbol caído tapa el paso y detrás hay huellas frescas.', 'Dos sendas iguales; una huele a humo.', 'El puente aguanta a uno, quizá a dos.'],
    bueno: ['Una calzada vieja asoma bajo el brezo, recta y seca.', 'Un pastor os enseña el paso de las cabras.', 'Desde la loma se ve el valle entero, dorado.'],
  },
  vigia: {
    malo: ['Alguien ha estado sentado junto a vuestra hoguera.', 'Una bandada negra da tres vueltas y se va hacia el este.', 'Los ponis no quieren entrar en el bosque.'],
    normal: ['Una luz lejana se apaga en cuanto la miras.', 'Hay una torre en el cerro con la puerta abierta.', 'El viento trae una canción, o algo parecido.'],
    bueno: ['Viajeros con farol: van de boda y llevan pastel.', 'Ciervos blancos cruzan el camino sin prisa.', 'Las nubes se abren y aparece una estrella muy clara.'],
  },
  cazador: {
    malo: ['El jabalí que perseguías ha dejado de huir.', 'La carne está negra por dentro.', 'Alguien ha vaciado tus trampas y ha dejado una suya.'],
    normal: ['Solo hay rastro de conejo, y es de ayer.', 'El arroyo está seco; la fuente queda lejos.', 'Tu presa cae al otro lado de un barranco.'],
    bueno: ['Moras, setas y un panal que no quiere nadie.', 'Una familia comparte su olla y su noticia.', 'Un claro con agua limpia donde apetece quedarse.'],
  },
};

// --- El concilio ----------------------------------------------------------------

export const PETICIONES = [
  { clave: 'razonable', etiqueta: 'Razonable', nombre: 'Reasonable', exitos: 1, texto: 'Pides algo que cuesta poco.' },
  { clave: 'atrevida', etiqueta: 'Atrevida', nombre: 'Bold', exitos: 2, texto: 'Pides algo que cuesta.' },
  { clave: 'desmesurada', etiqueta: 'Desmesurada', nombre: 'Outrageous', exitos: 3, texto: 'Pides algo que nadie pediría.' },
];
export const ACTITUDES = [
  { clave: 'reacia', etiqueta: 'Reacia', nombre: 'Reluctant', cd: 20 },
  { clave: 'abierta', etiqueta: 'Abierta', nombre: 'Open', cd: 15 },
  { clave: 'amistosa', etiqueta: 'Amistosa', nombre: 'Friendly', cd: 10 },
];
export const HABILIDADES_CONCILIO = ['persuasion', 'acertijos', 'perspicacia', 'interpretacion', 'intimidacion', 'engano'];
export const PX_CONCILIO = {
  amistosa: { razonable: [25, 0], atrevida: [50, 0], desmesurada: [100, 25] },
  abierta: { razonable: [100, 10], atrevida: [200, 25], desmesurada: [450, 100] },
  reacia: { razonable: [200, 50], atrevida: [700, 100], desmesurada: [1800, 450] },
};

// --- La fase de Comunidad ---------------------------------------------------------

export const TAREAS_COMUNIDAD = [
  { clave: 'rumores', etiqueta: 'Recoger rumores', nombre: 'Gather Rumours', texto: 'Quien dirige os cuenta algo que está pasando cerca.', gratis: 'un guardián en sus tierras, o quien domine Investigación', libre: { vocacion: 'guardian', habilidad: 'investigacion' } },
  { clave: 'cicatrices', etiqueta: 'Curar las cicatrices', nombre: 'Heal Scars', yule: true, texto: 'Pierdes 1 cicatriz de Sombra.' },
  { clave: 'patron', etiqueta: 'Ver al patrono', nombre: 'Meet Patron', texto: 'Vais a ver a vuestro patrono o buscáis uno.', gratis: 'un mensajero, o quien domine los útiles de calígrafo', libre: { vocacion: 'mensajero', herramienta: 'caligrafo' } },
  { clave: 'mapas', etiqueta: 'Estudiar mapas antiguos', nombre: 'Ponder Storied and Figured Maps', texto: 'En el próximo viaje, ventaja al marcar la ruta.', gratis: 'quien domine Saber antiguo o los útiles de cartógrafo', libre: { habilidad: 'saber_antiguo', herramienta: 'cartografo' } },
  { clave: 'heredero', etiqueta: 'Criar a un heredero', nombre: 'Raise an Heir', yule: true, texto: 'Gastas 50 de plata o más. Si falta tu héroe, el heredero empieza con parte de su experiencia.' },
  { clave: 'historia', etiqueta: 'Contar una historia', nombre: 'Recount a Story', yule: true, texto: 'Cambias un rasgo distintivo, una herramienta, un estilo o una doble competencia.' },
  { clave: 'fortalecer', etiqueta: 'Fortalecer la Comunidad', nombre: 'Strengthen Fellowship', texto: '+1 a la Comunidad hasta la próxima fase.', gratis: 'un capitán, o quien domine los útiles de cervecero o un juego', libre: { vocacion: 'capitan', herramienta: ['cervecero', 'juego'] } },
  { clave: 'objetos', etiqueta: 'Estudiar objetos mágicos', nombre: 'Study Magical Items', texto: 'Descubrís qué hace un objeto, o el orden de sus cualidades.', gratis: 'un buscador de tesoros, o quien domine Saber antiguo', libre: { vocacion: 'buscador', habilidad: 'saber_antiguo' } },
  { clave: 'cancion', etiqueta: 'Escribir una canción', nombre: 'Write a Song', texto: 'Una balada, un canto de victoria o una canción de camino, para cantarla una vez por fase de aventuras.', gratis: 'quien domine Interpretación o un instrumento', libre: { habilidad: 'interpretacion', herramienta: 'instrumento' } },
];
export const CANCIONES = [
  { clave: 'balada', etiqueta: 'Balada', nombre: 'Lay', texto: 'Para antes de hablar ante alguien importante.' },
  { clave: 'victoria', etiqueta: 'Canto de victoria', nombre: 'Song of Victory', texto: 'Para el combate.' },
  { clave: 'camino', etiqueta: 'Canción de camino', nombre: 'Walking-song', texto: 'Para el viaje.' },
];
export const RECUPERACION_FASE = [
  [1, 'Unos días tranquilos'],
  [2, 'Habéis hecho retroceder a la Sombra'],
  [3, 'Una gran victoria contra el Enemigo'],
];

export const PATRONOS = [
  { clave: 'balin', etiqueta: 'Balin, hijo de Fundin', nombre: 'Balin', comunidad: 1, vocaciones: ['capitan', 'campeon'], ventaja: 'Gasta 1 de Comunidad tras atacar para tirar otro d20 y quedarte con el que quieras.' },
  { clave: 'bilbo', etiqueta: 'Bilbo Bolsón', nombre: 'Bilbo Baggins', comunidad: 2, vocaciones: ['erudito', 'buscador'], ventaja: 'Ver al patrono os da +1 de Comunidad hasta la próxima fase.' },
  { clave: 'cirdan', etiqueta: 'Círdan, el Carpintero de barcos', nombre: 'Círdan', comunidad: 1, vocaciones: ['mensajero', 'erudito'], ventaja: 'Gasta 1 de Comunidad para tirar otro d20 en una prueba. Visitarlo os da un rumor.' },
  { clave: 'gandalf', etiqueta: 'Gandalf el Gris', nombre: 'Gandalf', comunidad: 2, vocaciones: ['capitan', 'mensajero'], ventaja: 'Gasta 1 de Comunidad para tirar otro d20 en una salvación.' },
  { clave: 'gilraen', etiqueta: 'Gilraen, hija de Dírhael', nombre: 'Gilraen', comunidad: 0, vocaciones: ['campeon', 'guardian'], ventaja: 'Gasta 1 de Comunidad al salir de viaje por el antiguo Arnor: otro d20 en cada suceso. Visitarla os da un rumor.' },
  { clave: 'tom-baya', etiqueta: 'Tom Bombadil y Baya de Oro', nombre: 'Tom Bombadil & Goldberry', comunidad: 2, vocaciones: ['buscador', 'guardian'], ventaja: 'Cerca de su casa, gastad toda la Comunidad que os quede para llamarlos.' },
];
export const PATRONO_POR_CLAVE = Object.fromEntries(PATRONOS.map((p) => [p.clave, p]));

// --- El Ojo (regla opcional) -------------------------------------------------------

export const OJO = {
  umbrales: { frontera: 18, salvaje: 16, oscura: 14 },
  modificadores: [
    ['mago', 'Os protege un mago', 4],
    ['discretos', 'Viajáis con discreción', 2],
    ['famosos', 'Sois famosos', -2],
    ['buscados', 'El Enemigo os busca', -4],
  ],
  // Se cuenta solo el más alto de la compañía.
  culturas: { hobbits: 0, bardidos: 0, bree: 0, enanos: 1, montaraces: 2, elfos: 2 },
  subidas: [['Un 1 natural en una prueba', 1], ['Ganar Sombra', 'lo mismo'], ['Usar magia', '1 a 3']],
  episodios: [
    'Todo se tuerce: desventaja en las pruebas durante la escena.',
    'Llegan malas lenguas antes que vosotros: el próximo concilio es un paso más difícil.',
    'Algo brilla y uno de vosotros no puede dejar de mirarlo: 3 de Sombra por Codicia.',
    'Quien os ayudaba duda, y esta vez no ayuda.',
    'Una noche sin dormir: toda la compañía gana un nivel de agotamiento.',
    'La presa se escapa, o quienes os siguen os alcanzan.',
    'Lo que ibais a encontrar mañana ya os está esperando.',
    'El enemigo pelea con odio temerario.',
    'El enemigo se vuelve agresivo.',
    'El enemigo pega con una fuerza horrible.',
  ],
};

// --- Reglas que cambian respecto a 5e -----------------------------------------------

export const REGLAS_PROPIAS = [
  ['Éxito mágico', 'Magical success', 'La prueba sale bien sin tirar, cuenta como un 20 y gana a cualquier rival que no tenga otro.'],
  ['Comunidad', 'Fellowship', 'Una reserva de todos: tantos puntos como héroes, más virtudes y patrono. Gasta 1 antes de tirar para tener ventaja. Vuelve al acabar la fase de Comunidad.'],
  ['Descansar', 'Resting', 'Un descanso largo solo se hace en un refugio seguro. De camino, dormir 8 horas vale como descanso corto.'],
  ['Carga', 'Encumbrance', 'Con más de 5 veces tu Fuerza en libras: −10 pies y desventaja en la fatiga. Con más de 10: −20 pies y desventaja en todo lo que use Fuerza, Destreza o Constitución.'],
  ['Nivel máximo', 'Maximum level', 'Se llega al 10. Después, cada 10.000 puntos de experiencia dan un oficio, un estilo, un dado de golpe, una recompensa, 1d6 de ataque furtivo o una virtud.'],
  ['Inspiración', 'Inspiration', 'Se gana sobre todo al actuar según tus rasgos distintivos.'],
];
