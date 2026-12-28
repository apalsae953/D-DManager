// Las seis vocaciones del manual, del nivel 1 al 10: sus reglas exactas, con redacción propia.
//   rasgos: { clave, nivel, etiqueta, nombre, texto, usos?: { de, descanso } }
//   `usos.de`: un número, 'competencia' o una característica (mínimo 1).
//   equipo: lo que se elige al empezar; cada línea es una lista de opciones y cada opción,
//   una lista de claves de `equipo.js` ('sencilla' y 'marcial' se eligen al crear).

const r = (nivel, clave, etiqueta, nombre, texto, mas) => ({ nivel, clave, etiqueta, nombre, texto, ...mas });
const CORTO = 'corto';
const LARGO = 'largo';

export const ESTILOS = {
  defensa: { etiqueta: 'Defensa', nombre: 'Defence', texto: '+1 a la CA mientras lleves armadura.' },
  duelo: { etiqueta: 'Duelo', nombre: 'Duelling', texto: '+2 al daño con un arma cuerpo a cuerpo empuñada en una mano, si no llevas ninguna otra arma.' },
  'armas-grandes': { etiqueta: 'Armas grandes', nombre: 'Great Weapon Fighting', texto: 'Al tirar el daño de un arma cuerpo a cuerpo empuñada a dos manos, todo resultado de 4 o menos puede contar como 5. El arma ha de ser a dos manos o versátil.' },
  proteccion: { etiqueta: 'Protección', nombre: 'Protection', texto: 'Cuando alguien a quien ves te acierta cuerpo a cuerpo a ti o a otro que esté a 5 pies de ti, usa tu reacción para sumar tu competencia a la CA contra ese ataque, que puede llegar a fallar. Necesitas empuñar un escudo o un arma sutil.' },
  tiro: { etiqueta: 'Tiro con arco', nombre: 'Archery', texto: '+2 a las tiradas de ataque con armas a distancia.' },
  'dos-armas': { etiqueta: 'Combate con dos armas', nombre: 'Two-Weapon Fighting', texto: 'Cuando luchas con dos armas, sumas tu modificador de característica al daño del segundo ataque.' },
};

const ATAQUE_EXTRA = (nivel) => r(nivel, 'ataque-extra', 'Ataque extra', 'Extra Attack', 'Atacas dos veces, en vez de una, cuando usas la acción de Atacar en tu turno.');
const ESQUIVA = r(5, 'esquiva-asombrosa', 'Esquiva asombrosa', 'Uncanny Dodge', 'Cuando te acierta alguien a quien ves, usa tu reacción para reducir a la mitad el daño de ese ataque.');

const FURTIVO = 'Una vez por turno, daño extra contra una criatura a la que aciertes con un arma sutil o a distancia si tenías ventaja. No hace falta la ventaja si otro enemigo suyo, no incapacitado, está a 5 pies de ella y tú no tienes desventaja.';

export const VOCACIONES = [
  {
    clave: 'capitan',
    etiqueta: 'Capitán',
    nombre: 'Captain',
    lema: 'Un luchador valiente que guía a los demás',
    resumen: 'Cuando el mundo está al borde de la ruina, quien vale debe tomar el mando, cueste lo que cueste. Has puesto tu juicio al servicio de otros, y quieres que te sigan porque confían en ti, no por miedo ni obediencia.',
    dado: 10,
    principales: ['fue', 'car'],
    requisitos: { fue: 13, car: 13 },
    salvaciones: ['con', 'car'],
    armaduras: ['Ligera', 'Media', 'Pesada', 'Escudo'],
    armas: ['sencillas', 'marciales'],
    habilidades: { n: 2, de: ['trato_con_animales', 'atletismo', 'perspicacia', 'intimidacion', 'persuasion', 'viajar'] },
    equipo: [
      [['cota-anillos'], ['pieles']],
      [['marcial', 'escudo'], ['marcial', 'sencilla']],
      [['arco', 'flechas'], ['sencilla', 'sencilla']],
    ],
    estilos: ['defensa', 'duelo', 'armas-grandes', 'proteccion'],
    nivelEstilo: 2,
    oficioOVirtud: [2, 6, 10],
    virtud: [4, 8],
    pericias: [],
    senda: { palabra: 'Título', nombre: 'Captain Title' },
    caminoSombra: 'poder',
    rasgos: [
      r(1, 'liderazgo', 'Liderazgo', 'Leadership', 'Como acción en combate, elige criaturas amigas (tú también) a 30 pies que te vean u oigan y te entiendan, hasta el doble de tu competencia. Cada una gana puntos de golpe temporales iguales a tu nivel de Capitán + tu Carisma, hasta que se gasten o termine un descanso corto o largo.', { usos: { de: 1, descanso: CORTO }, accion: 'Acción' }),
      r(3, 'gallardo', 'Gallardo', 'Valiant', 'Suma la mitad de tu competencia, hacia abajo, a las salvaciones que no la incluyan ya.'),
      ATAQUE_EXTRA(5),
      r(6, 'aura-valor', 'Aura de valor', 'Aura of Valour', 'Cuando tú o un aliado a 10 pies de ti acertáis con un arma cuerpo a cuerpo, se puede sumar tu Carisma al daño. No funciona si estás asustado o inconsciente.'),
      r(10, 'aura-coraje', 'Aura de coraje', 'Aura of Courage', 'Mientras estés consciente, ni tú ni tus aliados a 10 pies podéis quedar asustados. Los puntos de Sombra por Temor se ganan igual.'),
    ],
    sendas: [
      { clave: 'caudillo', etiqueta: 'Caudillo', nombre: 'Chieftain', resumen: 'Líder y maestro de armas a la vez, acostumbrado a guiar a los suyos lanzándose el primero al combate.', rasgos: [
        r(3, 'desafio', 'Desafío', 'Challenge', 'Como acción adicional, retas a una criatura que veas a 10 pies: tienes ventaja cuerpo a cuerpo contra ella durante 1 minuto o hasta que caiga a 0 puntos de golpe o quede inconsciente. Además hace una prueba de Sabiduría (Perspicacia), CD 8 + tu competencia + tu Carisma: si falla, tiene desventaja al atacar a cualquiera que no seas tú, hasta que ataques a otra criatura, un aliado la ataque o acabes tu turno a más de 30 pies de ella.', { usos: { de: 1, descanso: CORTO }, accion: 'Acción adicional', cd: 'car' }),
        r(7, 'perseguidor', 'Perseguidor de enemigos', 'Pursuer of Foes', 'Las criaturas provocan tus ataques de oportunidad aunque se destraben. Si aciertas uno, su velocidad baja a 0 el resto del turno.'),
      ] },
      { clave: 'thane', etiqueta: 'Thane', nombre: 'Thane', resumen: 'Has jurado servir a un rey y eres uno de sus luchadores escogidos. Mientras haya guerra, proteges a los inocentes y destruyes a los enemigos de tu señor.', rasgos: [
        r(3, 'hoja-brillante', 'Hoja brillante', 'Bright Blade', 'Como acción adicional, durante 1 minuto sumas tu Carisma (mínimo +1) a los ataques con el arma cuerpo a cuerpo que empuñas. Cuando aciertas, la siguiente tirada de ataque de otra persona contra esa criatura tiene ventaja si llega antes de tu próximo turno. Acaba si sueltas el arma o caes inconsciente.', { usos: { de: 1, descanso: CORTO }, accion: 'Acción adicional' }),
        r(7, 'lider-incansable', 'Líder incansable', 'Tireless Leader', 'Tú y tus aliados a 10 pies sufrís los efectos del agotamiento como si fuera un nivel menos: ninguno en el nivel 1, desventaja en las pruebas de característica en el 2, y así.'),
      ] },
    ],
  },
  {
    clave: 'campeon',
    etiqueta: 'Campeón',
    nombre: 'Champion',
    lema: 'Un guerrero fiero, diestro con armas y armaduras de todo tipo',
    resumen: 'Solo ves una manera de oponerse al regreso de la Sombra: vencerla por la fuerza de las armas. Los tuyos te reconocen como guerrero, y tu camino lleva derecho adonde tus enemigos rondan o se esconden.',
    dado: 10,
    principales: ['fue', 'des'],
    requisitos: { o: ['fue', 'des'], valor: 13 },
    salvaciones: ['fue', 'con'],
    armaduras: ['Ligera', 'Media', 'Pesada', 'Escudo'],
    armas: ['sencillas', 'marciales'],
    habilidades: { n: 2, de: ['acrobacias', 'trato_con_animales', 'atletismo', 'intimidacion', 'percepcion', 'cazar'] },
    equipo: [
      [['cota-anillos'], ['pieles'], ['camisa-cuero', 'arco-grande', 'flechas']],
      [['marcial', 'escudo'], ['marcial', 'sencilla']],
      [['arco', 'flechas'], ['sencilla', 'sencilla']],
    ],
    estilos: ['tiro', 'defensa', 'duelo', 'armas-grandes', 'proteccion', 'dos-armas'],
    nivelEstilo: 1,
    oficioOVirtud: [2, 6],
    virtud: [4, 8],
    pericias: [],
    senda: { palabra: 'Camino', nombre: 'Champion Way' },
    caminoSombra: 'venganza',
    rasgos: [
      r(1, 'arrebato-vigor', 'Arrebato de vigor', 'Surge of Vigour', 'Como acción adicional, usa Atacar, Correr, Destrabarse o Esquivar; o bien recupera 1d8 + tu nivel de Campeón + tu Constitución en puntos de golpe.', { usos: { de: 1, descanso: CORTO }, accion: 'Acción adicional', cura: { dados: '1d8', suma: ['nivel', 'con'] } }),
      ATAQUE_EXTRA(5),
      r(9, 'indomable', 'Indomable', 'Indomitable', 'Eres inmune a quedar hechizado o asustado. Los puntos de Sombra por Temor y Hechicería se ganan igual.'),
      r(10, 'ataque-extra-2', 'Ataque extra (2)', 'Extra Attack (2)', 'Atacas tres veces cuando usas la acción de Atacar.'),
    ],
    sendas: [
      { clave: 'tirador', etiqueta: 'Tirador certero', nombre: 'Sharp-shooter', resumen: 'Como demostró el rey Bardo, unas flechas bien puestas matan dragones y devuelven reinos perdidos. Sigues su camino y dominas las armas a distancia.', habilidad: 'percepcion', rasgos: [
        r(3, 'buen-ojo', 'Competencia adicional', 'Bonus Proficiency', 'Competencia en Percepción, o el doble si ya la tenías.'),
        r(3, 'disparo-poderoso', 'Disparo poderoso', 'Mighty Shot', 'Antes de atacar con un arma a distancia puedes tirar su dado de daño y restar el resultado a la tirada de ataque. Si aciertas, tiras dos dados de daño del arma más. Este daño extra, solo una vez por turno.'),
        r(7, 'disparo-certero', 'Disparo certero', 'True Shot', 'Cuando usas Atacar con un arma a distancia puedes renunciar a uno de tus ataques: el siguiente que aciertes a distancia antes de acabar tu turno es crítico.'),
      ] },
      { clave: 'matador', etiqueta: 'Matador', nombre: 'Slayer', resumen: 'Has elegido un camino brutal, quizá para vengar un mal que sufriste. Para ti, el ruido de la batalla es una llamada alegre.', rasgos: [
        r(3, 'mas-duro-acero', 'Más duro que el acero', 'Sterner than Steel', 'Tu máximo de puntos de golpe sube 3, y otro 1 cada vez que ganes un nivel de Campeón.'),
        r(3, 'furia-batalla', 'Furia de batalla', 'Battle-fury', 'En tu primer ataque del turno puedes atacar temerariamente: ventaja en los ataques cuerpo a cuerpo con Fuerza, un extra al daño igual a la mitad de tu competencia (hacia abajo) y resistencia al daño contundente, perforante y cortante hasta tu próximo turno. A cambio, hasta entonces los ataques contra ti tienen ventaja.'),
        r(7, 'curtido-guerra', 'Curtido en la guerra', 'War-hardened', 'Ventaja en iniciativa y en pruebas y salvaciones de Fuerza, y no te pueden sorprender. Deja de valer si estás cegado, ensordecido o incapacitado.'),
      ] },
    ],
  },
  {
    clave: 'mensajero',
    etiqueta: 'Mensajero',
    nombre: 'Messenger',
    lema: 'Viajero experto y consejero que lleva noticias a tierras lejanas',
    resumen: 'Se acercan días malos, y para conservar la esperanza todos los que luchan contra el Enemigo han de ser uno. Pero muchas millas y siglos separan a los Pueblos Libres, y la distancia cría recelo. Tu deber es viajar lejos, llevar noticias y avisar del peligro.',
    dado: 8,
    principales: ['des', 'car'],
    requisitos: { des: 13, car: 13 },
    salvaciones: ['des', 'car'],
    armaduras: ['Ligera'],
    armas: ['sencillas', 'espada-corta', 'espada'],
    eligeHerramienta: { n: 1, de: null },
    utiles: 1,
    habilidades: { n: 4, de: ['trato_con_animales', 'explorar', 'cazar', 'perspicacia', 'intimidacion', 'saber_antiguo', 'percepcion', 'interpretacion', 'persuasion', 'acertijos', 'sigilo', 'viajar'] },
    equipo: [
      [['sencilla']],
      [['espada-corta'], ['espada']],
      [['camisa-cuero'], ['arco', 'flechas']],
    ],
    oficioOVirtud: [2, 6, 10],
    virtud: [4, 8],
    pericias: [],
    senda: { palabra: 'Senda', nombre: 'Messenger Path' },
    caminoSombra: 'errante',
    sinArmadura: 'car',
    furtivo: { 2: 1, 5: 2, 9: 3 },
    rasgos: [
      r(1, 'saber-popular', 'Saber popular', 'Folk-lore', 'En las pruebas de Inteligencia sobre costumbres, creencias e historias de los Pueblos Libres cuentas como competente en Saber antiguo y sumas el doble de tu competencia. Te ayuda a tratar con extraños: datos útiles sobre su gente o cuatro palabras de su lengua.'),
      r(1, 'incansable-veloz', 'Incansable y veloz', 'Tireless and Swift', 'Tu velocidad sube 5 pies mientras no lleves armadura pesada (10 al nivel 6 y 15 al 10) y sumas tu nivel de Mensajero a las salvaciones de fatiga al final de un viaje. Al nivel 10, cada descanso corto te quita un nivel de agotamiento.'),
      r(1, 'defensa-sin-armadura', 'Defensa sin armadura', 'Unarmoured Defence', 'Es costumbre no atacar a los embajadores. Sin armadura ni escudo, tu CA es 10 + Destreza + Carisma.'),
      r(2, 'ataque-furtivo', 'Ataque furtivo', 'Sneak Attack', FURTIVO),
      r(3, 'recadero', 'Recadero', 'Errand Runner', 'Suma la mitad de tu competencia, hacia abajo, a toda prueba de característica que no la incluya ya.'),
      ESQUIVA,
    ],
    sendas: [
      { clave: 'consejero', etiqueta: 'Consejero', nombre: 'Counsellor', resumen: 'El buen consejo escasea en el crepúsculo de la Tercera Edad, porque los siervos del Enemigo tuercen las palabras. Aun así, te opones a la Sombra dando tu consejo a quien lo necesita.', eligeHabilidad: { n: 2, de: ['engano', 'perspicacia', 'intimidacion', 'interpretacion', 'persuasion', 'acertijos'] }, rasgos: [
        r(3, 'don-palabra', 'Competencias adicionales', 'Bonus Proficiencies', 'Competencia en dos habilidades a elegir entre Engaño, Perspicacia, Intimidación, Interpretación, Persuasión y Acertijos. En la que ya tuvieras, el doble.'),
        r(3, 'palabras-guardia', 'Palabras de guardia y guía', 'Words of Guard and Guiding', 'Como acción adicional, haz una prueba de Carisma o usa Ayudar. Y cuando ayudas a un aliado a atacar, el objetivo puede estar a 30 pies de ti, y no a 5, si el aliado te oye y te entiende.', { accion: 'Acción adicional' }),
        r(7, 'don-peligroso', 'Un don peligroso', 'A Dangerous Gift', 'Ventaja en Sabiduría (Perspicacia) y Carisma (Persuasión) si no estás abatido, y en Inteligencia (Acertijos) y Carisma (Engaño) si lo estás.'),
      ] },
      { clave: 'heraldo', etiqueta: 'Heraldo', nombre: 'Herald', resumen: 'Crees que el consejo solo no puede parar al Enemigo: hacen falta palabras sabias y fuerza que las respalde.', armaduras: ['Media', 'Escudo'], armas: ['marciales'], estilos: ['tiro', 'defensa', 'duelo', 'dos-armas'], rasgos: [
        r(3, 'a-la-batalla', 'A la batalla', 'Forth to Battle', 'Sumas tu Carisma a la iniciativa y ganas competencia con armaduras medias, escudos y armas marciales.'),
        r(3, 'estilo-heraldo', 'Estilo de combate', 'Fighting Style', 'Adoptas un estilo de combate: Tiro con arco, Defensa, Duelo o Combate con dos armas.'),
        ATAQUE_EXTRA(7),
      ] },
    ],
  },
  {
    clave: 'erudito',
    etiqueta: 'Erudito',
    nombre: 'Scholar',
    lema: 'Maestro del saber, conocedor de la tradición antigua y de las artes de curar',
    resumen: 'Para ti, el saber hace menos amenazador el mundo. Los mapas amarillentos de libros perdidos cambian el miedo a lo desconocido por curiosidad, y las canciones de otras edades dan fuerzas al corazón más cansado.',
    dado: 8,
    principales: ['int', 'sab'],
    requisitos: { int: 13 },
    salvaciones: ['int', 'sab'],
    armaduras: ['Ligera'],
    armas: ['sencillas'],
    eligeHerramienta: { n: 2, de: ['caligrafo', 'cartografo', 'herboristeria', 'instrumento', 'navegante', 'pipa'] },
    utiles: 2,
    habilidades: { n: 3, de: ['trato_con_animales', 'perspicacia', 'investigacion', 'medicina', 'naturaleza', 'saber_antiguo', 'interpretacion', 'acertijos', 'viajar'] },
    equipo: [
      [['botiquin', 'sencilla']],
      [['camisa-cuero'], ['arco', 'flechas']],
    ],
    oficioOVirtud: [],
    virtud: [4, 6, 8],
    pericias: [3, 10],
    senda: { palabra: 'Tradición', nombre: 'Scholar Tradition' },
    caminoSombra: 'secretos',
    sinArmadura: 'sab',
    // Espacios de oficio por nivel; cada uno que se gana trae un oficio nuevo.
    espacios: [1, 1, 2, 2, 3, 3, 4, 4, 5, 5],
    dadoSaber: { 1: 'd6', 5: 'd8', 10: 'd10' },
    rasgos: [
      r(1, 'oficios', 'Oficios', 'Crafts', 'Conoces técnicas transmitidas de generación en generación, ramas del saber casi olvidadas que parecen magia a ojos ignorantes. Usar un oficio gasta un espacio; todos vuelven con un descanso corto o largo. Con cada espacio nuevo aprendes otro oficio.'),
      r(1, 'rimas-saber', 'Rimas de saber', 'Rhymes of Lore', 'Como acción adicional, das un dado de saber a una criatura (o a ti) a 30 pies que te oiga y te entienda. Una vez en el siguiente minuto puede sumarlo a una prueba de característica, un ataque o una salvación, incluso después de ver la tirada, pero antes de saber si basta. Solo se tiene uno a la vez. El dado es d6, d8 al nivel 5 y d10 al 10.', { usos: { de: 'int', descanso: LARGO, corto: 5 }, accion: 'Acción adicional' }),
      r(1, 'defensa-sin-armadura', 'Defensa sin armadura', 'Unarmoured Defence', 'Sin armadura ni escudo, tu CA es 10 + Destreza + Sabiduría.'),
      r(2, 'mente-astuta', 'Mente astuta', 'Cunning Mind', 'En cada turno de combate tienes una acción adicional que solo vale para una prueba de Inteligencia o Sabiduría, o para Ayudar.', { accion: 'Acción adicional' }),
      r(2, 'manos-sanador', 'Manos de sanador', 'Hands of a Healer', 'En un descanso corto, elige criaturas amigas (tú también) que hayan gastado dados de golpe, hasta el doble de tu competencia: cada una recupera 1d6 más por cada dado gastado (1d8 al nivel 9).'),
      r(5, 'rimas-sin-fin', 'Rimas sin fin', 'Endless Rhymes', 'Recuperas todos los usos de tus rimas de saber con un descanso corto o largo.'),
      r(10, 'rimas-infalibles', 'Rimas infalibles', 'Unfailing Rhymes', 'Si alguien suma tu dado de saber y la tirada falla igualmente, conserva el dado.'),
    ],
    sendas: [
      { clave: 'curacion', etiqueta: 'Curación', nombre: 'Tradition of Healing', resumen: 'Pocos pueden aspirar a saber tanto de las artes de curar. Tu destreza remienda el cuerpo, y también la mente y el espíritu.', habilidad: 'medicina', herramienta: 'herboristeria', rasgos: [
        r(3, 'competencias-curacion', 'Competencias adicionales', 'Bonus Proficiencies', 'Competencia en Medicina y con útiles de herboristería. En la que ya tuvieras, el doble.'),
        r(3, 'arte-curar', 'Sabio arte de curar', 'Wise Leechcraft', 'Sumas tu Sabiduría (mínimo +1) a tus pruebas de Inteligencia (Medicina), a los puntos de golpe por cada dado de golpe que gaste quien elijas con Manos de sanador, y a los usos de tus rimas de saber. Los dados de esos usos de más solo valen para Medicina. Y un dado de saber tuyo usado en Medicina saca siempre el máximo.'),
        r(7, 'cura-cansancio', 'Una cura para el cansancio', 'A Cure for Weariness', 'Durante un descanso corto, quitas un nivel de agotamiento a una criatura.', { usos: { de: 'sab', descanso: LARGO } }),
      ] },
      { clave: 'saber', etiqueta: 'Saber', nombre: 'Tradition of Lore', resumen: 'Dicen que los maestros del saber acumulan conocimiento a costa de la sabiduría. Estás dispuesto a demostrar que se equivocan.', habilidad: 'saber_antiguo', herramienta: 'caligrafo', rasgos: [
        r(3, 'competencias-saber', 'Competencias adicionales', 'Bonus Proficiencies', 'Competencia en Saber antiguo y con útiles de calígrafo. En la que ya tuvieras, el doble.'),
        r(3, 'maestro-saber', 'Maestro del saber', 'Lore-master', 'Cuando alguien tira un dado de saber que le has dado tú, puede repetirlo y quedarse con cualquiera de los dos resultados.'),
        r(7, 'palabras-mando', 'Palabras de mando', 'Words of Command', 'Cuando tiras un dado de saber y lo sumas a una prueba de característica con una habilidad que no sea Medicina, puedes lograr un éxito mágico.', { usos: { de: 'int', descanso: LARGO } }),
      ] },
    ],
  },
  {
    clave: 'buscador',
    etiqueta: 'Buscador de tesoros',
    nombre: 'Treasure Hunter',
    lema: 'Un aventurero astuto que busca recuperar lo perdido',
    resumen: 'El mundo ha visto pasar la gloria de muchos reyes enanos y señores elfos, y su herencia yace en mazmorras infestadas de orcos. Los tesoros robados, guardados por bestias crueles, llaman a quien se atreva a encontrarlos.',
    dado: 8,
    principales: ['des'],
    requisitos: { des: 13 },
    salvaciones: ['des', 'int'],
    armaduras: ['Ligera'],
    armas: ['sencillas', 'espada-corta', 'espada'],
    eligeHerramienta: { n: 1, de: ['cartografo', 'juego', 'ladron'] },
    habilidades: { n: 4, de: ['acrobacias', 'atletismo', 'engano', 'perspicacia', 'investigacion', 'saber_antiguo', 'percepcion', 'persuasion', 'acertijos', 'juego_de_manos', 'sigilo', 'viajar'] },
    equipo: [
      [['camisa-cuero', 'sencilla', 'herramientas-ladron']],
      [['espada-corta'], ['espada']],
      [['arco', 'flechas'], ['sencilla']],
    ],
    oficioOVirtud: [6],
    virtud: [4, 8],
    pericias: [1, 9],
    senda: { palabra: 'Especialidad', nombre: 'Treasure Hunter Speciality' },
    caminoSombra: 'dragon',
    furtivo: { 1: 1, 3: 2, 5: 3, 7: 4, 9: 5 },
    rasgos: [
      r(1, 'ataque-furtivo', 'Ataque furtivo', 'Sneak Attack', FURTIVO),
      r(2, 'accion-astuta', 'Acción astuta', 'Cunning Action', 'En cada turno de combate tienes una acción adicional que solo vale para Correr, Destrabarte o Esconderte.', { accion: 'Acción adicional' }),
      ESQUIVA,
      r(10, 'talento-fiable', 'Talento fiable', 'Reliable Talent', 'En las pruebas de característica a las que sumas tu competencia, un 9 o menos en el d20 cuenta como 10.'),
    ],
    sendas: [
      { clave: 'saqueador', etiqueta: 'Saqueador', nombre: 'Burglar', resumen: 'Tuyas son las venerables artes de vaciar bolsillos, abrir cerraduras, hacerse con lo ajeno y entrar donde no se puede.', rasgos: [
        r(3, 'manos-habiles', 'Manos hábiles', 'Clever-handed', 'La acción adicional de tu Acción astuta vale también para una prueba de Destreza (Juego de manos) o para Usar un objeto.', { accion: 'Acción adicional' }),
        r(3, 'trepador', 'Trepador', 'Tree-climber', 'Trepar ya no te cuesta movimiento extra. Sumas tu Destreza a las pruebas de Fuerza (Atletismo) para trepar o saltar, y a la distancia en pies que saltas con carrerilla.'),
        r(7, 'pies-quietos', 'Pies quietos', 'Quiet-footed', 'Ventaja en Destreza (Juego de manos) y Destreza (Sigilo) si ese turno no te mueves más de la mitad de tu velocidad.'),
      ] },
      { clave: 'espia', etiqueta: 'Espía', nombre: 'Spy', resumen: 'El Enemigo manda muchos agentes entre los Pueblos Libres, y piensas espiarlos para que no echen a perder la lucha contra la Sombra.', rasgos: [
        r(3, 'ojo-astuto', 'Ojo astuto', 'Cunning Eye', 'Sumas tu Inteligencia a tus pruebas de Sabiduría (Perspicacia) y Sabiduría (Percepción), y la acción adicional de tu Acción astuta vale también para Buscar.', { accion: 'Acción adicional' }),
        r(3, 'punto-debil', 'Punto débil', 'Weak Spot', 'Como acción adicional, enfrenta tu Inteligencia (Investigación) o Sabiduría (Percepción) a la Destreza (Sigilo) de una criatura que veas a 30 pies. Si ganas, puedes hacerle ataque furtivo sin ventaja, pero no con desventaja, durante 1 minuto o hasta que lo consigas contra otra.', { accion: 'Acción adicional' }),
        r(7, 'vista-aguda', 'Vista aguda', 'Sharp-eyed', 'Ventaja en Inteligencia (Investigación) y Sabiduría (Percepción) si ese turno no te mueves más de la mitad de tu velocidad.'),
      ] },
    ],
  },
  {
    clave: 'guardian',
    etiqueta: 'Guardián',
    nombre: 'Warden',
    lema: 'Protector de los débiles, que une destreza marcial y conocimiento de la tierra',
    resumen: 'En esta edad en que las sombras crecen cada año, has jurado defender a quien no puede defenderse. A menudo dejas las tierras habitadas para guardarlas mejor de lo que acecha tras sus cercas, y eso te ha vuelto un extraño para la gente corriente.',
    dado: 10,
    principales: ['des', 'sab'],
    requisitos: { sab: 13 },
    salvaciones: ['fue', 'sab'],
    armaduras: ['Ligera', 'Media', 'Escudo'],
    armas: ['sencillas', 'marciales'],
    habilidades: { n: 3, de: ['trato_con_animales', 'atletismo', 'explorar', 'cazar', 'perspicacia', 'investigacion', 'naturaleza', 'percepcion', 'viajar'] },
    equipo: [
      [['pieles'], ['camisa-cuero']],
      [['marcial', 'escudo'], ['marcial', 'sencilla']],
      [['arco-grande', 'flechas'], ['sencilla', 'sencilla']],
    ],
    estilos: ['tiro', 'duelo', 'proteccion', 'dos-armas'],
    nivelEstilo: 2,
    oficioOVirtud: [2, 6, 10],
    virtud: [4, 8],
    pericias: [],
    senda: { palabra: 'Juramento', nombre: 'Warden Oath' },
    caminoSombra: 'desesperacion',
    enemigos: { 1: 1, 6: 2, 10: 3 },
    tierras: { 1: 2, 6: 4, 10: 6 },
    rasgos: [
      r(1, 'saber-sombra', 'Saber de la Sombra', 'Shadow-lore', 'Elige un enemigo predilecto (otro al nivel 6 y otro al 10). Contra ellos sumas tu Sabiduría al daño de tus aciertos y a las salvaciones contra sus poderes especiales, y tienes ventaja en Sabiduría (Cazar) para rastrearlos y en Inteligencia para recordar lo que sabes de ellos. Aprendes además una lengua que hablen, si hablan alguna.'),
      r(1, 'tierras-guardadas', 'Tierras guardadas', 'Warded Lands', 'Elige dos tierras (dos más al nivel 6 y otras dos al 10). En pruebas de Inteligencia o Sabiduría sobre ellas, con una habilidad en la que seas competente, tu competencia se duplica. Al viajar por ellas: puedes cubrir más de un papel sin penalización; ventaja en las salvaciones de fatiga si el viaje empieza y acaba en ellas; el doble de velocidad para calcular el ritmo; y al rastrear sabes cuántas criaturas eran, su tamaño y cuánto hace que pasaron. Si la compañía pasa allí la fase de Comunidad, puede elegir Recoger rumores como tarea gratuita.'),
      r(3, 'rumor-tierra', 'Rumor de la tierra', 'Rumour of the Earth', 'Como acción, notas si hay enemigos predilectos tuyos, y cuáles, a tantas millas como tu Sabiduría (mínimo 1; el doble en tus tierras guardadas). No dice dónde ni cuántos.', { usos: { de: 1, descanso: CORTO }, accion: 'Acción' }),
      ATAQUE_EXTRA(5),
      r(9, 'zancada-larga', 'Zancada larga', 'Long Stride', 'Puedes Correr como acción adicional y, en tus tierras guardadas, el terreno difícil no te cuesta movimiento extra.', { accion: 'Acción adicional' }),
    ],
    sendas: [
      { clave: 'incursor', etiqueta: 'Incursor', nombre: 'Forayer', resumen: 'Patrullas la tierra sin descanso para emboscar a los siervos del Enemigo, que están en muchos lugares y no solo en Mordor.', habilidad: 'sigilo', furtivo: { 3: 1, 9: 2 }, rasgos: [
        r(3, 'paso-callado', 'Competencia adicional', 'Bonus Proficiency', 'Competencia en Sigilo. Si ya la tenías, o si estás en una de tus tierras guardadas, el doble.'),
        r(3, 'emboscada', 'Emboscador', 'Ambusher', 'Sumas tu Sabiduría a la iniciativa y tienes ventaja al atacar a quien aún no haya tenido turno. Ganas además Ataque furtivo: 1d6, y 2d6 al nivel 9.'),
        r(7, 'hostigador', 'Hostigador', 'Harrier', 'Puedes Esconderte como acción adicional.', { accion: 'Acción adicional' }),
      ] },
      { clave: 'cazador', etiqueta: 'Cazador', nombre: 'Hunter', resumen: 'Persigues a los enemigos de los Pueblos Libres como un cazador que no deja escapar a una presa peligrosa.', habilidad: 'cazar', rasgos: [
        r(3, 'tras-la-pista', 'Competencia adicional', 'Bonus Proficiency', 'Competencia en Cazar. Si ya la tenías, o al rastrear a tus enemigos predilectos, el doble.'),
        r(3, 'presa-cazador', 'Presa de cazador', 'Hunter’s Prey', 'Elige uno de estos tres rasgos.', { elige: [
          { clave: 'martillo-enemigos', etiqueta: 'Martillo de enemigos', nombre: 'Foe-hammer', texto: 'Cuando aciertas con un arma a una criatura que no tiene todos sus puntos de golpe, tiras un dado de daño del arma más. Solo una vez por turno.' },
          { clave: 'hendetrasgos', etiqueta: 'Hiendetrasgos', nombre: 'Goblin-cleaver', texto: 'Una vez en cada turno tuyo, al atacar con un arma, haces otro ataque con ella contra otra criatura que esté a 5 pies de la primera y a tu alcance.' },
          { clave: 'matatrols', etiqueta: 'Matatrols', nombre: 'Troll-killer', texto: 'Una vez en cada turno tuyo, al atacar con un arma a una criatura Grande o mayor, haces otro ataque con ella contra la misma criatura.' },
        ] }),
        r(7, 'tactica-defensiva', 'Tácticas defensivas', 'Defensive Tactics', 'Elige uno de estos tres rasgos.', { elige: [
          { clave: 'contra-multiataque', etiqueta: 'Defensa contra ataque múltiple', nombre: 'Multiattack Defence', texto: 'Cuando una criatura te ataca, acierte o falle, sumas tu competencia a la CA contra sus demás ataques de ese turno.' },
          { clave: 'resistencia-firme', etiqueta: 'Resistencia firme', nombre: 'Stout Resistance', texto: 'Ganas competencia en una salvación a tu elección.', salvacion: true },
          { clave: 'presto-huir', etiqueta: 'Presto a huir', nombre: 'Swift to Fly', texto: 'Puedes Destrabarte como acción adicional.' },
        ] }),
      ] },
    ],
  },
];

export const VOCACION_POR_CLAVE = Object.fromEntries(VOCACIONES.map((v) => [v.clave, v]));
export const obtenerVocacion = (clave) => VOCACION_POR_CLAVE[clave];

export const ENEMIGOS_PREDILECTOS = [['bestias', 'Bestias'], ['malvados', 'Hombres malvados'], ['gigantes', 'Gigantes'], ['monstruosidades', 'Monstruosidades'], ['orcos', 'Orcos'], ['no-muertos', 'No muertos']];
export const TIERRAS_GUARDADAS = [['arthedain', 'Arthedain'], ['cardolan', 'Cardolan'], ['enedwaith', 'Enedwaith'], ['eregion', 'Eregion'], ['lindon', 'Lindon'], ['rhudaur', 'Rhudaur']];
export const NIVELES_RECOMPENSA = [3, 5, 7, 9];
export const NIVEL_MAXIMO = 10;

// Experiencia para cada nivel: la tabla de 5e. Pasado el 10 se gana una mejora cada 10.000.
export const EXPERIENCIA = [0, 300, 900, 2700, 6500, 14000, 23000, 34000, 48000, 64000];
