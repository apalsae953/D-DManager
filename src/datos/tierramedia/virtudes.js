// Virtudes y recompensas del manual: sus reglas exactas, con redacción propia.
// Cada virtud se tiene una sola vez.
//   aprende: true             se elige una habilidad, herramienta o arma nueva.
//   aumento: { n, de }        puntos de característica que se eligen.
//   salvacion: [claves]       gana competencia en una de estas salvaciones.
//   doble: [habilidades]      doble competencia.  odoble: competencia, o el doble si la tenía.
//   ventajaSalvacion          para recordarlo al tirar.
//   usos: { de, descanso }    como en `vocaciones.js`.
//   comunidad: 1              suma a la reserva de Comunidad.

const TODAS = ['fue', 'des', 'con', 'int', 'sab', 'car'];
const v = (clave, etiqueta, nombre, aumento, texto, mas) => ({ clave, etiqueta, nombre, aumento: aumento && { n: 1, de: aumento }, texto, ...mas });
const POR_COMPETENCIA = { de: 'competencia', descanso: 'largo' };
const UNA_CORTO = { de: 1, descanso: 'corto' };

export const VIRTUDES_COMUNES = [
  v('confianza', 'Confianza', 'Confidence', ['int', 'sab', 'car'], 'Superar dificultades te ha reforzado el espíritu. Ganas competencia en las salvaciones de Inteligencia, Sabiduría o Carisma, a tu elección.', { salvacion: ['int', 'sab', 'car'] }),
  v('mano-dura', 'Mano dura', 'Dour-handed', ['fue'], 'Tus golpes son más fuertes y tu puntería, más firme. +1 al daño con armas cuando usas Fuerza.', { danioFuerza: 1 }),
  v('robustez', 'Robustez', 'Hardiness', ['con'], 'Las penalidades te han dado aguante. Tu máximo de puntos de golpe sube tanto como tu nivel, y otro 1 con cada nivel que ganes.', { vidaPorNivel: 1 }),
  v('maestria', 'Maestría', 'Mastery', TODAS, 'Ganas competencia en una habilidad, una herramienta o un arma, a tu elección. Elige además una de tus habilidades o herramientas: tu competencia se duplica en toda prueba que hagas con ella.', { aprende: true, pericia: 1 }),
  v('agilidad', 'Agilidad', 'Nimbleness', ['des'], 'Tu destreza (¿o tu suerte?) en combate ha crecido con la experiencia. +1 a la CA, que pierdes si estás incapacitado.', { ca: 1 }),
  { clave: 'proeza', etiqueta: 'Proeza', nombre: 'Prowess', aumento: { n: 2, de: TODAS, repetir: true }, texto: 'La aventura ha afilado tus talentos. Sube 2 una característica, o 1 dos características, hasta un máximo de 20.' },
];

export const VIRTUDES_CULTURALES = {
  bardidos: [
    v('matadragones', 'Matadragones', 'Dragon-slayer', ['fue', 'des'], 'La leyenda de Bardo el Arquero te inspira a ganar renombre venciendo a grandes monstruos. Tienes ventaja al atacar a criaturas Grandes o mayores.'),
    v('amigo-enanos', 'Amigo de los enanos', 'Dwarf-friend', ['car'], 'Tu competencia se duplica en Carisma (Persuasión), con ventaja si tratas con enanos. La Comunidad de tu compañía sube 1. Y si estás a 5 pies de un enano amigo, al menos uno no está incapacitado y alguien a quien veáis os ataca a uno de los dos, puedes gastar 1 punto de Comunidad para darle desventaja.', { doble: ['persuasion'], comunidad: 1 }),
    v('tiro-feroz', 'Tiro feroz', 'Fierce Shot', ['fue', 'des'], 'Con armas a distancia usas Fuerza o Destreza, la que prefieras, para atacar y para el daño. Si ese turno no te mueves más de la mitad de tu velocidad y aciertas a distancia, una acción adicional añade 1d4 de daño del tipo del arma.', { distanciaConFuerza: true }),
    v('gran-destino', 'Alto destino', 'High Destiny', ['con'], 'Se dice que los de la estirpe de Valle están destinados a la grandeza. Tienes ventaja en las salvaciones de muerte y, cada vez que quedas estable, recuperas 1 punto de golpe.'),
    v('corazon-firme', 'Corazón firme', 'Stout-hearted', ['sab', 'car'], 'Vivir bajo la amenaza de Smaug hizo valiente a tu pueblo. Tienes ventaja en las salvaciones de Carisma y solo los no muertos pueden asustarte.', { ventajaSalvacion: ['car'] }),
    v('lengua-pajaros', 'La lengua de los pájaros', 'The Language of Birds', ['int', 'sab'], 'Entiendes a las aves y hablas con ellas, y puedes lograr un éxito mágico en las pruebas de Inteligencia (Naturaleza) y Sabiduría (Trato con animales) que las atañan. Además, al aire libre, puedes hacer con ventaja una prueba de característica, un ataque o una salvación, tantas veces como tu competencia por descanso largo.', { usos: POR_COMPETENCIA }),
  ],
  enanos: [
    v('baruk-khazad', '¡Baruk Khazâd!', 'Baruk Khazâd!', ['fue', 'car'], 'Como acción adicional lanzas el grito de guerra de los enanos. Cada criatura hostil a 30 pies que te oiga y te vea hace una prueba de Carisma (Intimidación), CD 8 + tu competencia + tu Fuerza o tu Carisma. Si falla, queda asustada de ti hasta el final de tu próximo turno, y los ataques contra ella tienen ventaja.', { usos: UNA_CORTO, accion: 'Acción adicional' }),
    v('hechizos-rotos', 'Hechizos rotos', 'Broken Spells', TODAS, 'Te enseñaron fragmentos de viejos encantamientos. Elige tres habilidades o herramientas en las que seas competente: en las pruebas que las usen puedes lograr un éxito mágico, tantas veces como tu competencia por descanso largo.', { usos: POR_COMPETENCIA }),
    v('oscuro-para-oscuros', 'La oscuridad para los asuntos oscuros', 'Dark for Dark Business', ['sab'], 'La luz tenue no te da desventaja en Sabiduría (Percepción) cuando depende de la vista. Con luz tenue, a oscuras o bajo tierra, puedes hacer con ventaja una prueba de característica, un ataque o una salvación, tantas veces como tu competencia por descanso largo.', { usos: POR_COMPETENCIA }),
    v('camino-durin', 'El camino de Durin', 'Durin’s Way', ['des', 'con'], 'Sabes aprovechar esquinas, oscuridad y obstáculos. Con media cobertura o tres cuartos, ganas otro +1 a la CA y a las salvaciones de Destreza. Y nadie gana ventaja al atacarte por no estar a tu vista.'),
    v('duro-piedra', 'Duro como la piedra', 'Stone-hard', ['con'], 'Cuando bajas a 0 puntos de golpe sin morir en el acto, puedes quedarte en 1.', { usos: UNA_CORTO }),
    v('espiritu-indomito', 'Espíritu indómito', 'Untameable Spirit', ['int', 'sab'], 'Los enanos fueron hechos para resistir todo dominio. Eres inmune a quedar hechizado y tienes ventaja en las salvaciones de Inteligencia.', { ventajaSalvacion: ['int'] }),
  ],
  elfos: [
    v('contra-invisible', 'Contra lo que no se ve', 'Against the Unseen', ['sab', 'car'], 'Los elfos perciben a los seres del mundo de los espectros, y has fortalecido el corazón contra ellos. Tienes ventaja en las salvaciones de Carisma y los no muertos no pueden asustarte.', { ventajaSalvacion: ['car'] }),
    v('tiro-letal', 'Tiro con arco letal', 'Deadly Archery', ['des'], 'Como acción adicional, si aún no te has movido este turno, tienes ventaja en tu próximo ataque a distancia del turno. Después tu velocidad es 0 hasta que acabe.', { accion: 'Acción adicional' }),
    v('invocacion-estrella', '¡Elbereth Gilthoniel!', 'Elbereth Gilthoniel!', ['int', 'sab', 'car'], 'Invocas el nombre de la Reina de las Estrellas. Si no estás abatido, puedes hacer con ventaja una prueba de característica, un ataque o una salvación, tantas veces como tu competencia por descanso largo.', { usos: POR_COMPETENCIA }),
    v('espiritu-elfico', 'Espíritu élfico', 'Elvish Spirit', ['con'], 'Si meditas al menos 4 horas, recuperas todos los puntos de golpe y tu agotamiento baja 1 nivel. No vale si has tenido un descanso largo en las últimas 24 horas o si estás a 0 puntos de golpe.', { usos: { de: 1, descanso: 'largo' } }),
    v('fulgor-ira', 'Fulgor de ira', 'Gleam of Wrath', ['fue', 'des'], 'Como acción adicional, el arma cuerpo a cuerpo que empuñas da luz tenue, que es luz solar, en un radio igual a su alcance hasta tu próximo turno. Mientras brilla, su daño es radiante. Además, en un crítico con un arma tiras uno de sus dados de daño una vez más, como daño radiante extra.', { accion: 'Acción adicional' }),
    v('memoria-antigua', 'Memoria de los días antiguos', 'Memory of Ancient Days', ['int', 'sab'], 'Recuerdas Eriador antes de que quedara desolada. Sumas tu Inteligencia (mínimo +1) a las pruebas de encontrar el camino y a Sabiduría (Explorar). En Eriador, cuando un suceso del viaje va a por ti, se tira como si la Tierra Salvaje fuera Fronteriza, y la Oscura, Salvaje.', { suma: { explorar: 'int' } }),
  ],
  hobbits: [
    v('arte-desaparecer', 'El arte de desaparecer', 'Art of Disappearing', ['des'], 'Tu competencia se duplica en Destreza (Sigilo), y puedes intentar esconderte de quien solo te vea ligeramente tapado.', { doble: ['sigilo'] }),
    v('valiente-apuros', 'Valiente en un aprieto', 'Brave at a Pinch', TODAS, 'Ganas inspiración cuando una criatura hostil o un efecto dañino te impone un estado, cuando sufres uno o más niveles de agotamiento o cuando bajas de la mitad de tus puntos de golpe.'),
    v('gente-menuda', 'Gente pequeña', 'Small Folk', ['des'], 'Las criaturas Medianas o mayores no pueden tener ventaja al atacarte mientras no estés incapacitado, ni les provocas ataques de oportunidad.'),
    v('buena-punteria', 'Certero en el blanco', 'Sure at the Mark', ['des'], 'Eres competente con armas improvisadas y, al atacar a distancia con ellas, usas Fuerza o Destreza, la que prefieras. Como acción adicional, si no has usado reacciones este turno, tienes ventaja en tu próximo ataque a distancia del turno; después no puedes usar reacciones hasta tu próximo turno.', { accion: 'Acción adicional' }),
    v('tres-compania', 'Tres es compañía', 'Three is Company', ['car'], 'La Comunidad de tu compañía sube 1. Cada vez que gastas puntos de Comunidad, elige compañeros (tú también) que te vean u oigan, hasta el doble de tu competencia: cada uno gana inspiración.', { comunidad: 1 }),
    v('raices-viejas', 'Duro como raíces de árbol viejo', 'Tough as Old Tree-roots', ['con'], 'Cuando tiras dados de golpe para recuperar puntos de golpe, cada dado cuenta como su resultado más alto.', { dadosAlMaximo: true }),
  ],
  bree: [
    v('poni-bree', 'Poni de Bree', 'Bree-pony', ['sab'], 'Te sigue a todas partes una bestia de valentía e inteligencia poco comunes. Tu poni usa tu competencia en vez de la suya y la suma a sus características, a su CA y a sus pruebas y salvaciones. Tiene tantos dados de golpe como tu nivel (mínimo 2). Obedece tus órdenes: en combate actúa en tu iniciativa y se mueve como digas, sin gastar tu acción, pero solo puede Correr, Destrabarse o Esquivar, salvo que uses tu acción para mandarle otra, y no hace ataques de oportunidad. Si muere, consigues otro en la próxima fase de Comunidad de Yule.'),
    v('desafio-bree', 'Desafío', 'Defiance', ['con'], 'Como acción adicional, puedes gastar un dado de golpe para curarte.', { accion: 'Acción adicional' }),
    v('valor-desesperado', 'Valor desesperado', 'Desperate Courage', TODAS, 'Cada vez que ganas puntos de Sombra, ganas también inspiración.'),
    v('amable-familiar', 'Amable y familiar', 'Friendly and Familiar', ['car'], 'La Comunidad de tu compañía sube 1. Tu competencia se duplica en Sabiduría (Perspicacia) y tienes ventaja en Carisma (Persuasión) con enanos, elfos, hobbits y hombres que no sean dúnedain.', { doble: ['perspicacia'], comunidad: 1 }),
    v('noticias-bree', 'Extraño como noticias de Bree', 'Strange as News from Bree', ['int', 'sab'], 'Competencia en Investigación, o el doble si ya la tenías. En cada fase de Comunidad puedes recibir un rumor del Maestro del Saber.', { odoble: ['investigacion'] }),
    v('arte-fumar', 'El arte de fumar', 'The Art of Smoking', ['int', 'sab', 'car'], 'Tu competencia se duplica con la pipa. Puedes usarla para ganar inspiración tantas veces como tu competencia, en vez de una, por descanso largo.', { usos: POR_COMPETENCIA }),
  ],
  montaraces: [
    v('aguante-montaraz', 'Aguante del montaraz', 'Endurance of the Ranger', ['con'], 'Dicen que un montaraz con un rastro claro que seguir nunca se cansa. Tienes ventaja en las salvaciones de Constitución.', { ventajaSalvacion: ['con'] }),
    v('prevision', 'La previsión de su linaje', 'Foresight of their Kindred', ['sab'], 'Tienes tantos puntos de previsión como tu Sabiduría (mínimo 1), que vuelven con un descanso largo. Cuando tú o alguien a quien veas hace una prueba, un ataque o una salvación, gasta uno para repetir el d20, después de la tirada pero antes de saber el resultado: vale la nueva. También puedes gastarlo tras una tirada de la tabla de sucesos del viaje: tira otro d20 y elige cuál se usa.', { usos: { de: 'sab', descanso: 'largo' } }),
    v('heredero-arnor', 'Heredero de Arnor', 'Heir of Arnor', TODAS, 'Un objeto de los días de la perdida Arnor ha pasado de generación en generación hasta ti. Con el Maestro del Saber, crea un objeto maravilloso o un arma famosa con una sola recompensa encantada. Al arma se le pueden añadir hasta dos recompensas corrientes, como a cualquier otra.'),
    v('realeza-revelada', 'Realeza revelada', 'Royalty Revealed', ['fue', 'car'], 'Como acción adicional revelas tu linaje. Elige criaturas amigas (tú también) a 30 pies que te vean u oigan, hasta el doble de tu competencia. Hasta el final de tu próximo turno tienen ventaja en los ataques y en Carisma (Intimidación) y no se las puede asustar. Ganan además puntos de golpe temporales iguales a tu Fuerza o tu Carisma (mínimo 1).', { usos: UNA_CORTO, accion: 'Acción adicional' }),
    v('fuerza-voluntad', 'Fuerza de voluntad', 'Strength of Will', ['sab', 'car'], 'Tienes ventaja en las salvaciones de Carisma, a las que además sumas tu Sabiduría (mínimo +1).', { ventajaSalvacion: ['car'], sumaSalvacion: { car: 'sab' } }),
    v('sendas-salvajes', 'Los caminos de las Tierras Salvajes', 'Ways of the Wild', ['sab'], 'En un viaje puedes hacer varios papeles sin penalización. Ganas competencia en Explorar, Cazar o Viajar; si ya la tenías en las tres, el doble en una. Y en las pruebas de Sabiduría con una habilidad en la que seas competente puedes lograr un éxito mágico, tantas veces como tu competencia por descanso largo.', { habilidad: { n: 1, de: ['explorar', 'cazar', 'viajar'] }, usos: POR_COMPETENCIA }),
  ],
};

export const TODAS_LAS_VIRTUDES = [
  ...VIRTUDES_COMUNES.map((x) => ({ ...x, grupo: 'comun' })),
  ...Object.entries(VIRTUDES_CULTURALES).flatMap(([cultura, lista]) => lista.map((x) => ({ ...x, grupo: cultura }))),
];
export const VIRTUD_POR_CLAVE = Object.fromEntries(TODAS_LAS_VIRTUDES.map((x) => [x.clave, x]));

// Recompensas de los niveles 3, 5, 7 y 9. Van en una pieza concreta del equipo.
//   a: a qué se le puede dar ('arma', 'armadura', 'escudo').
export const RECOMPENSAS = [
  { clave: 'ajustada', etiqueta: 'Ajustada', nombre: 'Close-fitting', a: ['armadura'], texto: 'Mientras llevas esta armadura, los críticos contra ti son golpes normales.' },
  { clave: 'obra-astuta', etiqueta: 'Hechura ingeniosa', nombre: 'Cunning-make', a: ['armadura', 'escudo'], texto: 'Pesa la mitad de lo normal y, si daba desventaja en las salvaciones de fatiga, deja de darla.' },
  { clave: 'terrible', etiqueta: 'Terrible', nombre: 'Fell', a: ['arma'], texto: 'En un crítico con esta arma, tira dos dados de daño del arma más y súmalos al daño extra.', dadosCritico: 2 },
  { clave: 'dolorosa', etiqueta: 'Dolorosa', nombre: 'Grievous', a: ['arma'], texto: '+1 a las tiradas de daño con esta arma.', danio: 1 },
  { clave: 'afilada', etiqueta: 'Afilada', nombre: 'Keen', a: ['arma'], texto: 'Los ataques con esta arma son críticos con un 19 o un 20.', critico: 19 },
  { clave: 'reforzada', etiqueta: 'Reforzado', nombre: 'Reinforced', a: ['escudo'], texto: '+1 a la CA mientras lo empuñas, además de lo que ya da el escudo.', ca: 1 },
];
export const RECOMPENSA_POR_CLAVE = Object.fromEntries(RECOMPENSAS.map((x) => [x.clave, x]));
