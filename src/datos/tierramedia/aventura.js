// Las reglas de la aventura: Sombra, viaje, concilio, fase de Comunidad, patronos y el
// Ojo. Todo sale del manual: nombres, cifras y efectos exactos, con redacción propia.

// --- La Sombra ------------------------------------------------------------------

// Cada vocación cae a su manera. Cuatro defectos y, después, se pierde al héroe.
//   defectos: [español, original, qué le pasa].
export const CAMINOS_SOMBRA = {
  venganza: { etiqueta: 'La maldición de la venganza', nombre: 'Curse of Vengeance', texto: 'Quien vive por la espada siente la tentación de sacarla cuando le llevan la contraria o cree herido su honor. Cuanto más crece la corrupción, más violenta es la respuesta.', defectos: [
    ['Rencoroso', 'Spiteful', 'Pagas las ofensas, reales o imaginadas, con groserías o insultos.'],
    ['Brutal', 'Brutal', 'Respondes con violencia a las provocaciones y casi nunca te contienes.'],
    ['Cruel', 'Cruel', 'No te importa causar dolor, y te ensañas con tus enemigos sin necesidad.'],
    ['Asesino', 'Murderous', 'Matar te parece una forma natural de lograr lo que quieres.'],
  ] },
  dragon: { etiqueta: 'El mal del dragón', nombre: 'Dragon-sickness', texto: 'Quien sale en busca de riquezas perdidas puede contraer el viejo mal que convierte un montón de oro encantado en cenizas amargas. El mundo se encoge hasta que solo quedan él y sus posesiones.', defectos: [
    ['Codicioso', 'Grasping', 'Acumulas oro y cosas preciosas por encima de todo, solo por tenerlas.'],
    ['Desconfiado', 'Mistrustful', 'Guardas tanto lo tuyo que hasta el buen consejo de un amigo parece esconder algo.'],
    ['Mentiroso', 'Deceitful', 'No te avergüenza engañar a los demás si eso te acerca a lo que quieres.'],
    ['Ladrón', 'Thieving', 'Lo que deseas puede ser tuyo: basta con cogerlo.'],
  ] },
  poder: { etiqueta: 'La tentación del poder', nombre: 'Lure of Power', texto: 'Quien tiene autoridad puede confundir su propio engrandecimiento con el bien de aquellos a quienes debía guiar o proteger. Es la tentación por excelencia.', defectos: [
    ['Resentido', 'Resentful', 'Te amarga arriesgar la vida por gente que no ve la sensatez de tus palabras.'],
    ['Arrogante', 'Arrogant', 'No pierdes ocasión de darte importancia y de rebajar a tus compañeros.'],
    ['Demasiado confiado', 'Overconfident', 'El orgullo te ciega a tus límites y haces lo que te propones, caiga quien caiga.'],
    ['Tiránico', 'Tyrannical', 'Conviertes tus deseos en causa justa. No hay precio demasiado alto, y quien disiente te traiciona.'],
  ] },
  secretos: { etiqueta: 'La tentación de los secretos', nombre: 'Lure of Secrets', texto: 'La curiosidad es una virtud, pero el saber puede usarse para el mal, y quien sabe puede mirar a los demás como a necios. El propio deseo de descubrir secretos corrompe.', defectos: [
    ['Altivo', 'Haughty', 'Te cuesta ver sabiduría en los demás y rechazas consejos y ayuda.'],
    ['Despectivo', 'Scornful', 'Desdeñas lo que otros proponen y aprovechas para burlarte de ellos.'],
    ['Intrigante', 'Scheming', 'Te callas lo que piensas, no das consejo y solo atiendes a tu propio juicio.'],
    ['Traidor', 'Traitorous', 'Tu palabra no vale: traicionarías a amigos y aliados si te conviniera.'],
  ] },
  desesperacion: { etiqueta: 'El camino de la desesperación', nombre: 'Path of Despair', texto: 'La duda es la puerta por la que la Sombra entra en quienes se le oponen. El Enemigo es fuerte y los que proteges, débiles: ¿bastará tu fuerza o arrastrarás a los inocentes en la derrota?', defectos: [
    ['Inquieto', 'Troubled', 'Un desasosiego te impide leer bien las situaciones y aconsejar a otros.'],
    ['Vacilante', 'Wavering', 'No consigues decidirte deprisa: vas y vienes entre las opciones que ves.'],
    ['Lleno de culpa', 'Guilt-ridden', 'El remordimiento por lo que salió mal te hace rechazar todo plan atrevido.'],
    ['Temeroso', 'Fearful', 'Las preocupaciones te impiden arriesgar nada que os ponga en peligro a ti o a los tuyos.'],
  ] },
  errante: { etiqueta: 'La locura del errante', nombre: 'Wandering-madness', texto: 'Viajar lejos puede ser un deber, pero trae el riesgo de no encontrar nunca un lugar por el que luchar. El Camino sigue y sigue, pero ¿hacia dónde?', defectos: [
    ['Ocioso', 'Idle', 'Cuesta mucho ponerte en marcha: te distraes y hay que insistirte para que participes.'],
    ['Olvidadizo', 'Forgetful', 'Vives en las nubes y te cuesta recordar hasta lo importante.'],
    ['Indiferente', 'Uncaring', 'Pierdes el contacto con el mundo y no sientes compasión por lo que no te toca de cerca.'],
    ['Cobarde', 'Cowardly', 'Solo te importa tu seguridad, y harías cualquier cosa por salvarte.'],
  ] },
};

// puntos: [cuántos (o una tirada), por qué, cicatrices]. `libre`: los dice cada hechizo.
export const ORIGENES_SOMBRA = [
  { clave: 'temor', etiqueta: 'Temor', nombre: 'Dread', salvacion: 'car', puntos: [
    [1, 'Una desgracia natural pero inesperada: un accidente grave, una muerte en la familia, una catástrofe'],
    [2, 'Una muerte espantosa, una experiencia terrible, obra de orcos: aldeanos mutilados, la esclavitud'],
    [3, 'Un tormento del cuerpo y del espíritu: que te torturen, que te ronde un tumulario'],
    [4, 'El poder del Enemigo en persona: ver reunirse un ejército de la Sombra o el Ojo en un palantír'],
  ] },
  { clave: 'codicia', etiqueta: 'Codicia', nombre: 'Greed', salvacion: 'sab', nota: 'Al encontrar un tesoro manchado. CD 10 si es menor, 15 si es mayor y 20 si es maravilloso.', puntos: [
    ['1d3', 'Tesoro sin nada mágico (con un 1 en el d6)'],
    ['1d4', 'Con un artefacto maravilloso (con 1 o 2)'],
    ['1d3+1', 'Con un objeto maravilloso (de 1 a 3)'],
    ['1d4+1', 'Con un arma o armadura famosa (de 1 a 3)'],
  ] },
  { clave: 'hechiceria', etiqueta: 'Hechicería', nombre: 'Sorcery', salvacion: 'int', libre: true, nota: 'Los puntos dependen del poder del hechizo: los dice la ficha de cada adversario. Fallar suele traer algo más.', puntos: [] },
  { clave: 'fechoria', etiqueta: 'Fechoría', nombre: 'Misdeeds', salvacion: null, nota: 'Cuenta el intento, salga bien o mal. Quien la hizo sin saberlo y trata de repararla puede salvar con Sabiduría, CD 15.', puntos: [
    [1, 'Amenazas violentas y mentiras malintencionadas; crueldad sin pensar'],
    [2, 'Manipular a otros; abusar de tu autoridad; crueldad a propósito'],
    [3, 'Robo o saqueo; faltar a un juramento o cobardía; traición'],
    [4, 'Atormentar o torturar; matar o lisiar a un enemigo rendido o a gente inofensiva'],
    [4, 'Asesinato; actuar por voluntad propia al servicio del Enemigo. Más 1 cicatriz', 1],
  ] },
];

export const ESTADOS_SOMBRA = {
  entero: { etiqueta: 'Entero', texto: 'La Sombra aún no te pesa.' },
  abatido: { etiqueta: 'Abatido', nombre: 'Miserable', texto: 'Un 1 o un 2 en el d20 es siempre un fallo, y la Comunidad de la compañía baja 1.' },
  angustiado: { etiqueta: 'Angustiado', nombre: 'Anguished', texto: 'Además de abatido, tienes desventaja en pruebas, ataques y salvaciones. Solo te libra un arrebato de locura, que tiene que llegar en esta fase de aventuras.' },
};

export const REGLAS_SOMBRA = [
  ['Resistir', 'El Temor se resiste con Carisma; la Codicia, con Sabiduría; la Hechicería, con Inteligencia. Superar la salvación quita 1 punto a lo que ibas a ganar; por 5 o más, 2. Las fechorías no se resisten.'],
  ['El tope', 'No puedes tener más Sombra que tu puntuación de Sabiduría.'],
  ['Abatido', 'Cuando tu Sombra llega a la mitad de tu Sabiduría, redondeando hacia arriba. Fallas con un 1 o un 2 y la Comunidad baja 1.'],
  ['Angustiado', 'Cuando tu Sombra iguala tu Sabiduría. Estás abatido y tienes desventaja en todo hasta que llegue un arrebato de locura.'],
  ['Arrebato de locura', 'Cuentas cómo pierdes el control un rato y haces algo que lamentarás: traición (no cumples tu palabra o un encargo), miedo (huyes y solo piensas en ti), ansia (intentas quedarte con algo ajeno) o rabia (agredes a alguien). Después borras todos tus puntos de Sombra y das un paso en tu camino.'],
  ['Templar la voluntad', 'Mientras tu Sombra no iguale tu Sabiduría, puedes cambiarla toda por 1 cicatriz. Una cicatriz es un punto que solo se cura en Yule.'],
  ['Los defectos', 'Dan desventaja en las pruebas a las que puedan afectar.'],
  ['Sucumbir', 'Con los cuatro defectos, la próxima vez que tu Sombra iguale tu Sabiduría sales del juego: hombres, hobbits y enanos caen en la locura; los elfos zarpan hacia Valinor.'],
];

// --- El viaje -------------------------------------------------------------------

export const PAPELES_VIAJE = [
  { clave: 'guia', etiqueta: 'Guía', nombre: 'Guide', habilidad: 'viajar', texto: 'Decide la ruta, los descansos y las provisiones. Solo puede haber uno.' },
  { clave: 'explorador', etiqueta: 'Explorador', nombre: 'Scout', habilidad: 'explorar', texto: 'Monta el campamento y abre caminos nuevos.' },
  { clave: 'vigia', etiqueta: 'Vigía', nombre: 'Look-out', habilidad: 'percepcion', texto: 'Hace guardia.' },
  { clave: 'cazador', etiqueta: 'Cazador', nombre: 'Hunter', habilidad: 'cazar', texto: 'Busca comida en las tierras salvajes.' },
];

export const TIERRAS_VIAJE = [
  { clave: 'frontera', etiqueta: 'Tierra fronteriza', nombre: 'Border Land', d20: 'ventaja', texto: 'El suceso se tira con ventaja.' },
  { clave: 'salvaje', etiqueta: 'Tierra salvaje', nombre: 'Wild Land', d20: 'normal', texto: 'El suceso se tira con un solo d20.' },
  { clave: 'oscura', etiqueta: 'Tierra oscura', nombre: 'Dark Land', d20: 'desventaja', texto: 'El suceso se tira con desventaja.' },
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
  { hasta: 2, clave: 'desgracia', etiqueta: 'Desgracia terrible', nombre: 'Terrible Misfortune', fatiga: 3, falla: 'Salvación de Destreza, con la misma CD: si falla, cae a 0 puntos de golpe; si la supera, pierde la mitad de su máximo.', supera: 'Solo sube la fatiga.' },
  { hasta: 4, clave: 'desesperanza', etiqueta: 'Desesperación', nombre: 'Despair', fatiga: 2, falla: 'Toda la compañía gana 1d3 de Sombra por Temor (Carisma para resistir).', supera: 'Solo sube la fatiga.' },
  { hasta: 6, clave: 'malas-decisiones', etiqueta: 'Malas decisiones', nombre: 'Ill Choices', fatiga: 2, falla: 'Quien falló gana 1 de Sombra (Sabiduría para resistir).', supera: 'Solo sube la fatiga.' },
  { hasta: 14, clave: 'contratiempo', etiqueta: 'Contratiempo', nombre: 'Mishap', fatiga: 1, falla: 'La fatiga sube 2 en vez de 1, y el viaje dura un día más.', supera: 'Solo sube la fatiga.', extraFalla: { fatiga: 1, dias: 1 } },
  { hasta: 17, clave: 'atajo', etiqueta: 'Atajo', nombre: 'Short Cut', fatiga: 1, falla: 'Solo sube la fatiga.', supera: 'Un día menos de viaje (mínimo 1).', extraExito: { dias: -1 } },
  { hasta: 19, clave: 'encuentro', etiqueta: 'Encuentro casual', nombre: 'Chance-meeting', fatiga: 1, falla: 'Solo sube la fatiga.', supera: 'La fatiga no sube, y quien dirige improvisa un encuentro que os favorece.', extraExito: { fatiga: -1 } },
  { hasta: 20, clave: 'vista-alegre', etiqueta: 'Una visión gozosa', nombre: 'Joyful Sight', fatiga: 0, falla: 'No pasa nada.', supera: 'Toda la compañía gana inspiración.' },
];
// Los ejemplos del manual (página 106) para contar cada suceso. Si dependen de a quién le
// toca, van por papel.
export const IDEAS_SUCESO = {
  desgracia: { cazador: ['La presa ha resultado demasiado peligrosa y ha herido a quien cazaba.'], explorador: ['El frío extremo ha hecho daño a quien exploraba.'], vigia: ['Quien hacía guardia se ha caído del árbol.'] },
  desesperanza: ['Habéis ido a parar a una zona marchita.', 'Encontráis los restos espantosos de otros viajeros, asesinados por orcos.', 'Sentís la presencia helada de un espíritu maligno.', 'Veis pasar a un siervo poderoso del Enemigo.'],
  'malas-decisiones': { explorador: ['No se decidía por el buen camino y ha perdido horas de sueño buscándolo.'], cazador: ['Le angustian las provisiones, que escasean.'], vigia: ['Teme a todas horas estar poniendo en peligro a la compañía.'] },
  contratiempo: ['No lleváis el equipo de viaje que hacía falta.', 'Faltan provisiones y hay que parar a cazar o a pescar.', 'Hay que tomar un camino más largo y más difícil.'],
  atajo: { vigia: ['Ha localizado un camino más corto.'], explorador: ['Ha abierto paso rápido y bien.'], cazador: ['La caza ha sido tan abundante que no hace falta parar.'] },
  encuentro: ['Os cruzáis con otros viajeros que os dan comida o agua.', 'Gente amable de la región os da indicaciones muy precisas.', 'Aparece alguien importante, quizá un patrono.'],
  'vista-alegre': ['Veis pasar una compañía de Elfos Errantes.', 'Un grupo de Grandes Águilas vuela en lo alto.', 'Sentís la presencia de un espíritu benévolo en un claro o una cascada.', 'Os encontráis por azar con uno de los Sabios y Poderosos.'],
};
export const ideasDeSuceso = (suceso, papel) => { const x = IDEAS_SUCESO[suceso]; return Array.isArray(x) ? x : x[papel]; };

// --- El concilio ----------------------------------------------------------------

export const PETICIONES = [
  { clave: 'razonable', etiqueta: 'Razonable', nombre: 'Reasonable', exitos: 1, texto: 'No pierden nada por ayudaros, o les ofrecéis algo de valor parecido.' },
  { clave: 'atrevida', etiqueta: 'Audaz', nombre: 'Bold', exitos: 2, texto: 'Os beneficia a vosotros más que a ellos.' },
  { clave: 'desmesurada', etiqueta: 'Escandalosa', nombre: 'Outrageous', exitos: 3, texto: 'Pedís algo peligroso, o que apenas les dará nada a cambio.' },
];
export const ACTITUDES = [
  { clave: 'reacia', etiqueta: 'Reacia', nombre: 'Reluctant', cd: 20, texto: 'Tienen motivos para no querer ayudaros, como un prejuicio u otra preocupación.' },
  { clave: 'abierta', etiqueta: 'Abierta', nombre: 'Open', cd: 15, texto: 'La actitud normal: están dispuestos a escuchar.' },
  { clave: 'amistosa', etiqueta: 'Amistosa', nombre: 'Friendly', cd: 10, texto: 'Les interesa mucho lo que tengáis que decir. Quizá os ha presentado alguien de peso o sois del mismo pueblo.' },
];
export const HABILIDADES_CONCILIO = ['persuasion', 'acertijos', 'perspicacia', 'interpretacion', 'intimidacion', 'engano'];
// Para qué sirve cada habilidad: al presentarse y al hablar.
export const USOS_PRESENTACION = {
  intimidacion: 'Impresionar a extraños con pocas palabras, a cambio de revelar mucho de vosotros.',
  persuasion: 'Pedir apoyo, sobre todo si ya os lleváis bien.',
  engano: 'Sacar mucha información dando muy poca. Si sale mal, desconfiarán.',
};
export const USOS_CONCILIO = {
  engano: 'Conseguir favores o información con medias verdades. Puede ser una fechoría.',
  intimidacion: 'Impresionar a una multitud, empujar a gente asustada o levantar a un líder abatido.',
  interpretacion: 'La canción o las palabras adecuadas, para ganarse la aprobación.',
  persuasion: 'Convencer a quien escucha, también con discreción.',
  acertijos: 'Jugar a los acertijos o juntar lo que a otros se les escapa, sin parecer interesado.',
  perspicacia: 'Valorar lo que sienten y descubrir propósitos que no dicen.',
};
export const PX_CONCILIO = {
  amistosa: { razonable: [25, 0], atrevida: [50, 0], desmesurada: [100, 25] },
  abierta: { razonable: [100, 10], atrevida: [200, 25], desmesurada: [450, 100] },
  reacia: { razonable: [200, 50], atrevida: [700, 100], desmesurada: [1800, 450] },
};

// --- La fase de Comunidad ---------------------------------------------------------

export const TAREAS_COMUNIDAD = [
  { clave: 'rumores', etiqueta: 'Recoger rumores', nombre: 'Gather Rumours', texto: 'Quien dirige os cuenta un rumor sobre alguien, un sitio o algo que va a pasar. Hasta la próxima fase de Comunidad tenéis ventaja en las pruebas de Inteligencia relacionadas con él.', gratis: 'un guardián en sus tierras, o quien domine Investigación', libre: { vocacion: 'guardian', habilidad: 'investigacion' } },
  { clave: 'cicatrices', etiqueta: 'Curar las cicatrices', nombre: 'Heal Scars', yule: true, texto: 'Pierdes 1 cicatriz de Sombra, y a cambio este año no ganas la experiencia de Yule. Los enanos lo hacen en la forja, los hobbits con algo que aman, y elfos y hombres con poemas y canciones.' },
  { clave: 'patron', etiqueta: 'Ver al patrono', nombre: 'Meet Patron', texto: 'Os reunís con el patrono, si pasáis la fase donde está y puede veros. Quienes tengan una vocación que él favorece empiezan la próxima fase de aventuras con inspiración.', gratis: 'un mensajero, o quien domine los útiles de calígrafo', libre: { vocacion: 'mensajero', herramienta: 'caligrafo' } },
  { clave: 'mapas', etiqueta: 'Estudiar mapas antiguos', nombre: 'Ponder Storied and Figured Maps', texto: 'Hasta la próxima fase de Comunidad, la compañía tiene ventaja en las pruebas de encontrar el camino.', gratis: 'quien domine Saber antiguo o los útiles de cartógrafo', libre: { habilidad: 'saber_antiguo', herramienta: 'cartografo' } },
  { clave: 'heredero', etiqueta: 'Criar a un heredero', nombre: 'Raise an Heir', yule: true, texto: 'Gastas al menos 50 monedas de plata en formar a un heredero. Cuando tu héroe muera o se retire, el heredero recibe esa cantidad multiplicada por el nivel del héroe en experiencia, hasta la mitad de la que tenía, y hasta tres de sus objetos mágicos.' },
  { clave: 'historia', etiqueta: 'Contar una historia', nombre: 'Recount a Story', yule: true, texto: 'Cuentas algo que viviste y cambias un rasgo distintivo por otro que mostraste entonces. También puedes cambiar una herramienta, una de tus dobles competencias o un estilo de combate.' },
  { clave: 'fortalecer', etiqueta: 'Fortalecer la Comunidad', nombre: 'Strengthen Fellowship', texto: 'La Comunidad sube 1 hasta la próxima fase de Comunidad.', gratis: 'un capitán, o quien domine los útiles de cervecero o un juego', libre: { vocacion: 'capitan', herramienta: ['cervecero', 'juego'] } },
  { clave: 'objetos', etiqueta: 'Estudiar objetos mágicos', nombre: 'Study Magical Items', texto: 'Aprendéis todo lo que se puede saber de las cualidades de todos los objetos mágicos de la compañía.', gratis: 'un buscador de tesoros, o quien domine Saber antiguo', libre: { vocacion: 'buscador', habilidad: 'saber_antiguo' } },
  { clave: 'cancion', etiqueta: 'Escribir una canción', nombre: 'Write a Song', texto: 'Compones una balada, un canto de victoria o una canción de camino, sin tirada, y se apunta en la lista de la compañía. Cada canción se usa una vez por fase de aventuras: como acción adicional, Carisma (Interpretación) CD 15. Salga bien o mal, se tacha.', gratis: 'quien domine Interpretación o un instrumento', libre: { habilidad: 'interpretacion', herramienta: 'instrumento' } },
];
export const CANCIONES = [
  { clave: 'balada', etiqueta: 'Balada', nombre: 'Lay', texto: 'Quienes la oigan en un concilio tienen ventaja en su primera prueba de esa reunión.' },
  { clave: 'victoria', etiqueta: 'Canto de victoria', nombre: 'Song of Victory', texto: 'Quienes lo oigan en combate tienen ventaja en su primer ataque antes de acabar su próximo turno.' },
  { clave: 'camino', etiqueta: 'Canción de camino', nombre: 'Walking-song', texto: 'Quienes la oigan al final de un viaje tienen ventaja en la salvación de fatiga.' },
];
export const RECUPERACION_FASE = [
  [1, 'Habéis estorbado, aunque sea un poco, el regreso de la Sombra'],
  [2, 'Habéis frenado o dañado de verdad al Enemigo'],
  [3, 'Vuestras hazañas llamarían la atención del Señor Oscuro o de uno de sus grandes siervos'],
];

export const PATRONOS = [
  { clave: 'balin', etiqueta: 'Balin, hijo de Fundin', nombre: 'Balin, son of Fundin', comunidad: 1, vocaciones: ['capitan', 'campeon'], ventaja: 'Tras un ataque, antes de saber el resultado, gasta 1 de Comunidad para tirar otro d20 y elige cuál se usa.', busca: 'Recuperar bastiones perdidos y acabar con cabecillas enemigos.' },
  { clave: 'bilbo', etiqueta: 'Bilbo Bolsón', nombre: 'Bilbo Baggins', comunidad: 2, vocaciones: ['erudito', 'buscador'], ventaja: 'Si elegís Ver al patrono para visitarlo, la Comunidad sube además 1 hasta la próxima fase de Comunidad.', busca: 'Recuperar saber y cosas perdidas.' },
  { clave: 'cirdan', etiqueta: 'Círdan, el Carpintero de Barcos', nombre: 'Círdan the Shipwright', comunidad: 1, vocaciones: ['mensajero', 'erudito'], ventaja: 'Tras una prueba de característica, antes de saber el resultado, gasta 1 de Comunidad para tirar otro d20 y elige cuál se usa. Si vais a verlo, recibís además un rumor.', busca: 'Reavivar la esperanza y conservar el saber de las Edades.' },
  { clave: 'gandalf', etiqueta: 'Gandalf el Gris', nombre: 'Gandalf the Grey', comunidad: 2, vocaciones: ['capitan', 'mensajero'], ventaja: 'Tras una salvación, antes de saber el resultado, gasta 1 de Comunidad para tirar otro d20 y elige cuál se usa.', busca: 'Avisar a los Pueblos Libres y moverlos a actuar.' },
  { clave: 'gilraen', etiqueta: 'Gilraen, hija de Dírhael', nombre: 'Gilraen, daughter of Dírhael', comunidad: 0, vocaciones: ['campeon', 'guardian'], ventaja: 'Al empezar un viaje, gasta 1 de Comunidad: mientras estéis en lo que fue el reino de Arnor, tiras un d20 tras cada tirada de sucesos y eliges cuál se usa. Si vais a verla, recibís además un rumor.', busca: 'Combatir al Enemigo y defender a los débiles.' },
  { clave: 'tom-baya', etiqueta: 'La Dama Baya de Oro y Tom Bombadil', nombre: 'Lady Goldberry and Tom Bombadil', comunidad: 2, vocaciones: ['buscador', 'guardian'], ventaja: 'En cualquier lugar de la tierra de Tom, gastad toda la Comunidad que os quede para que intervenga él o Baya de Oro.', busca: 'Proteger la tierra; encontrar y conservar lo que se enterró.' },
];
export const PATRONO_POR_CLAVE = Object.fromEntries(PATRONOS.map((p) => [p.clave, p]));

// --- El Ojo (regla opcional) -------------------------------------------------------

export const OJO = {
  umbrales: { frontera: 18, salvaje: 16, oscura: 14 },
  modificadores: [
    ['mago', 'Os protege la bendición de un mago o de alguien igual de poderoso', 4],
    ['discretos', 'Viajáis con nombres falsos, por sendas poco pisadas o con discreción', 2],
    ['famosos', 'Una hazaña os ha dado gran renombre en la zona', -2],
    ['buscados', 'El Enemigo os busca, o conoce vuestra misión', -4],
  ],
  // Se cuenta solo el más alto de la compañía. Los Altos Elfos valen 3, pero no son una
  // cultura para héroes en este manual.
  culturas: { hobbits: 0, bardidos: 0, bree: 0, enanos: 1, montaraces: 2, elfos: 2 },
  subidas: [['Un 1 en el d20 de una prueba de característica, salga bien o mal', '1'], ['Que un héroe gane Sombra', 'lo mismo'], ['Magia menor: un destello, abrir una cerradura', '1'], ['Magia mayor: encender fuego en plena tormenta', '2'], ['Magia muy poderosa: hacer llover rayos', '3']],
  episodios: [
    ['De la sartén al fuego…', 'Out of the Frying Pan…', 'Todo cuesta más sin explicación: desventaja en todas las pruebas mientras dure la situación que elija quien dirige.'],
    ['Láthspell', 'Láthspell', 'Vuestra llegada se toma por un mal augurio. En el próximo concilio, una petición razonable pasa a ser audaz, y una audaz, escandalosa.'],
    ['¡No me tientes!', 'Do not tempt me!', 'Un héroe gana 3 puntos de Sombra por Codicia, según su camino de la Sombra.'],
    ['Mentiras y amenazas', 'Lies and Threats', 'Un aliado se vuelve enemigo por coacción, traición o hechicería, y actúa a las claras o conspira en la oscuridad.'],
    ['Un cansancio del corazón', 'A Weariness of the Heart', 'Todos los héroes sufren un nivel de agotamiento hasta que quien dirige lo crea conveniente.'],
    ['Una voluntad que da alas', 'A Will That Lends Speed', 'Escapa un enemigo al que perseguíais o teníais preso, o quienes os seguían os alcanzan.'],
    ['Guiados por un propósito siniestro', 'Guided by Sinister Purpose', 'Una amenaza que podíais evitar os está esperando.'],
    ['Odio temerario', 'Reckless Hate', 'Un tipo de enemigo del próximo combate gana el rasgo Odio temerario.'],
    ['Lucha a muerte', 'Deadly Strife', 'Un tipo de enemigo del próximo combate gana el rasgo Agresivo.'],
    ['Venimos a matar', 'We Come to Kill', 'Un tipo de enemigo del próximo combate gana el rasgo Fuerza horrible.'],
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
