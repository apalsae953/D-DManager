// Las seis vocaciones del manual, del nivel 1 al 10, con palabras propias.
//   rasgos: { clave, nivel, etiqueta, nombre, texto, usos?: { de, descanso } }
//   `usos.de`: un número, 'competencia' o una característica (mínimo 1).
//   equipo: lo que se elige al empezar; cada línea es una lista de opciones y cada opción,
//   una lista de claves de `equipo.js` ('sencilla' y 'marcial' se eligen al crear).

const r = (nivel, clave, etiqueta, nombre, texto, mas) => ({ nivel, clave, etiqueta, nombre, texto, ...mas });
const CORTO = 'corto';
const LARGO = 'largo';

export const ESTILOS = {
  defensa: { etiqueta: 'Defensa', nombre: 'Defence', texto: '+1 a la CA mientras lleves armadura.' },
  duelo: { etiqueta: 'Duelo', nombre: 'Duelling', texto: '+2 al daño con un arma cuerpo a cuerpo en una mano y ninguna otra arma.' },
  'armas-grandes': { etiqueta: 'Armas grandes', nombre: 'Great Weapon Fighting', texto: 'Con un arma cuerpo a cuerpo a dos manos, los dados de daño de 4 o menos cuentan como 5.' },
  proteccion: { etiqueta: 'Protección', nombre: 'Protection', texto: 'Con escudo o arma sutil: usa tu reacción para sumar tu competencia a la CA contra un ataque a ti o a alguien a 5 pies.' },
  tiro: { etiqueta: 'Tiro con arco', nombre: 'Archery', texto: '+2 a las tiradas de ataque con armas a distancia.' },
  'dos-armas': { etiqueta: 'Dos armas', nombre: 'Two-Weapon Fighting', texto: 'Suma tu modificador al daño del segundo ataque.' },
};

const ATAQUE_EXTRA = (nivel) => r(nivel, 'ataque-extra', 'Ataque extra', 'Extra Attack', 'Atacas dos veces cuando usas la acción de Atacar.');
const ESQUIVA = r(5, 'esquiva-asombrosa', 'Esquiva asombrosa', 'Uncanny Dodge', 'Usa tu reacción para reducir a la mitad el daño de un ataque de alguien a quien ves.');

export const VOCACIONES = [
  {
    clave: 'capitan',
    etiqueta: 'Capitán',
    nombre: 'Captain',
    lema: 'Los demás avanzan porque tú vas delante',
    resumen: 'Guía y sostiene a la compañía: reparte aguante, anima a golpear más fuerte y ahuyenta el miedo.',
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
      r(1, 'liderazgo', 'Liderazgo', 'Leadership', 'Como acción, hasta el doble de tu competencia en aliados a 30 pies ganan puntos de golpe temporales iguales a tu nivel más tu Carisma.', { usos: { de: 1, descanso: CORTO }, accion: 'Acción' }),
      r(3, 'gallardo', 'Gallardo', 'Valiant', 'Suma la mitad de tu competencia (hacia abajo) a las salvaciones en las que no seas competente.'),
      ATAQUE_EXTRA(5),
      r(6, 'aura-valor', 'Aura de valor', 'Aura of Valour', 'Tú y tus aliados a 10 pies sumáis tu Carisma al daño cuerpo a cuerpo.'),
      r(10, 'aura-coraje', 'Aura de coraje', 'Aura of Courage', 'Tú y tus aliados a 10 pies no podéis quedar asustados mientras estés consciente. La Sombra se gana igual.'),
    ],
    sendas: [
      { clave: 'caudillo', etiqueta: 'Caudillo', nombre: 'Chieftain', resumen: 'Reta al enemigo más fuerte y no lo deja marchar.', rasgos: [
        r(3, 'desafio', 'Desafío', 'Challenge', 'Como acción adicional, retas a alguien a 10 pies: durante 1 minuto tienes ventaja cuerpo a cuerpo contra él y, si falla una prueba de Sabiduría (Perspicacia), él tiene desventaja contra los demás. La CD es 8 + competencia + Carisma.', { usos: { de: 1, descanso: CORTO }, accion: 'Acción adicional', cd: 'car' }),
        r(7, 'perseguidor', 'Perseguidor de enemigos', 'Pursuer of Foes', 'Provocan tu ataque de oportunidad aunque se destraben; si aciertas, su velocidad baja a 0 ese turno.'),
      ] },
      { clave: 'thane', etiqueta: 'Señor de armas', nombre: 'Thane', resumen: 'Su hoja brilla y los suyos golpean detrás.', rasgos: [
        r(3, 'hoja-brillante', 'Hoja brillante', 'Bright Blade', 'Como acción adicional, durante 1 minuto sumas tu Carisma (mínimo 1) a los ataques con un arma cuerpo a cuerpo. Al acertar, el siguiente aliado que ataque a ese enemigo tiene ventaja.', { usos: { de: 1, descanso: CORTO }, accion: 'Acción adicional' }),
        r(7, 'lider-incansable', 'Líder incansable', 'Tireless Leader', 'Tú y tus aliados a 10 pies sufrís el agotamiento como si fuera un nivel menos.'),
      ] },
    ],
  },
  {
    clave: 'campeon',
    etiqueta: 'Campeón',
    nombre: 'Champion',
    lema: 'Alguien tiene que ponerse en la brecha',
    resumen: 'Quien mejor pelea de la compañía, con arco o a golpes. Aguanta, remata y no se asusta.',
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
      r(1, 'arrebato-vigor', 'Arrebato de vigor', 'Surge of Vigour', 'Como acción adicional, usa Atacar, Correr, Destrabarse o Esquivar; o bien recupera 1d8 + tu nivel + tu Constitución.', { usos: { de: 1, descanso: CORTO }, accion: 'Acción adicional', cura: { dados: '1d8', suma: ['nivel', 'con'] } }),
      ATAQUE_EXTRA(5),
      r(9, 'indomable', 'Indomable', 'Indomitable', 'No puedes quedar hechizado ni asustado. La Sombra por Temor o Hechicería se gana igual.'),
      r(10, 'ataque-extra-2', 'Ataque extra (2)', 'Extra Attack (2)', 'Atacas tres veces cuando usas la acción de Atacar.'),
    ],
    sendas: [
      { clave: 'tirador', etiqueta: 'Tirador certero', nombre: 'Sharp-shooter', resumen: 'Un disparo por enemigo, y pensado.', habilidad: 'percepcion', rasgos: [
        r(3, 'buen-ojo', 'Buen ojo', 'Bonus Proficiency', 'Competencia en Percepción, o el doble si ya la tenías.'),
        r(3, 'disparo-poderoso', 'Disparo poderoso', 'Mighty Shot', 'Una vez por turno, antes de disparar, tira un dado de daño del arma y réstalo al ataque: si aciertas, añades dos dados más de daño.'),
        r(7, 'disparo-certero', 'Disparo certero', 'True Shot', 'Renuncia a uno de tus ataques: el siguiente a distancia, si acierta, es crítico.'),
      ] },
      { clave: 'matador', etiqueta: 'Matador', nombre: 'Slayer', resumen: 'Tira el escudo y todo lo demás.', rasgos: [
        r(3, 'mas-duro-acero', 'Más duro que el acero', 'Sterner than Steel', '+3 puntos de golpe al llegar aquí y +1 más por cada nivel que subas.'),
        r(3, 'furia-batalla', 'Furia de batalla', 'Battle-fury', 'En tu primer ataque del turno puedes lanzarte sin defensa: ventaja cuerpo a cuerpo con Fuerza, + la mitad de tu competencia al daño y resistencia al daño cortante, perforante y contundente. Hasta tu próximo turno, atacarte tiene ventaja.'),
        r(7, 'curtido-guerra', 'Curtido en la guerra', 'War-hardened', 'Ventaja en iniciativa y en pruebas y salvaciones de Fuerza. No te pueden sorprender estando consciente.'),
      ] },
    ],
  },
  {
    clave: 'mensajero',
    etiqueta: 'Mensajero',
    nombre: 'Messenger',
    lema: 'Hay noticias que no pueden llegar tarde',
    resumen: 'Corre más, conoce a todo el mundo y sabe qué decir en cada puerta. No le hace falta armadura.',
    dado: 8,
    principales: ['des', 'car'],
    requisitos: { des: 13, car: 13 },
    salvaciones: ['des', 'car'],
    armaduras: ['Ligera'],
    armas: ['sencillas', 'espada-corta', 'espada'],
    eligeHerramienta: { n: 1, de: null },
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
      r(1, 'saber-popular', 'Saber popular', 'Folk-lore', 'Doble competencia en Saber antiguo sobre las costumbres y relatos de los Pueblos Libres.'),
      r(1, 'incansable-veloz', 'Incansable y veloz', 'Tireless and Swift', '+5 pies de velocidad sin armadura pesada (+10 al nivel 6, +15 al 10) y sumas tu nivel a las salvaciones de fatiga del viaje. Al nivel 10, un descanso corto te quita un nivel de agotamiento.'),
      r(1, 'defensa-sin-armadura', 'Defensa sin armadura', 'Unarmoured Defence', 'Sin armadura ni escudo, tu CA es 10 + Destreza + Carisma.'),
      r(2, 'ataque-furtivo', 'Ataque furtivo', 'Sneak Attack', 'Una vez por turno, daño extra con ventaja, o si un aliado está junto al objetivo, usando un arma sutil o a distancia.'),
      r(3, 'recadero', 'Recadero', 'Errand Runner', 'Suma la mitad de tu competencia a toda prueba en la que no la uses.'),
      ESQUIVA,
    ],
    sendas: [
      { clave: 'consejero', etiqueta: 'Consejero', nombre: 'Counsellor', resumen: 'La palabra oportuna al oído oportuno.', eligeHabilidad: { n: 2, de: ['engano', 'perspicacia', 'intimidacion', 'interpretacion', 'persuasion', 'acertijos'] }, rasgos: [
        r(3, 'don-palabra', 'Don de palabra', 'Bonus Proficiencies', 'Competencia en dos habilidades de trato, o el doble en las que ya tengas.'),
        r(3, 'palabras-guardia', 'Palabras de guardia', 'Words of Guard and Guiding', 'Como acción adicional, haz una prueba de Carisma o Ayuda; y puedes ayudar desde 30 pies.', { accion: 'Acción adicional' }),
        r(7, 'don-peligroso', 'Don peligroso', 'Dangerous Gift', 'Ventaja en Perspicacia y Persuasión; si estás abatido, la ventaja pasa a Acertijos y Engaño.'),
      ] },
      { clave: 'heraldo', etiqueta: 'Heraldo', nombre: 'Herald', resumen: 'El recado llega aunque haya que abrirse paso.', armaduras: ['Media', 'Escudo'], armas: ['marciales'], estilos: ['tiro', 'defensa', 'duelo', 'dos-armas'], rasgos: [
        r(3, 'a-la-batalla', 'A la batalla', 'Forth to Battle', 'Sumas tu Carisma a la iniciativa. Competencia con armaduras medias, escudos y armas marciales, y un estilo de combate.'),
        ATAQUE_EXTRA(7),
      ] },
    ],
  },
  {
    clave: 'erudito',
    etiqueta: 'Erudito',
    nombre: 'Scholar',
    lema: 'Lo que otros llaman magia suele ser memoria',
    resumen: 'Cura, recuerda y conoce oficios que parecen encantamientos. Sus versos ayudan justo cuando toca.',
    dado: 8,
    principales: ['int', 'sab'],
    requisitos: { int: 13 },
    salvaciones: ['int', 'sab'],
    armaduras: ['Ligera'],
    armas: ['sencillas'],
    eligeHerramienta: { n: 2, de: ['caligrafo', 'cartografo', 'herboristeria', 'instrumento', 'navegante', 'pipa'] },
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
      r(1, 'oficios', 'Oficios', 'Crafts', 'Conoces oficios antiguos y gastas espacios para usarlos. Vuelven con un descanso corto o largo.'),
      r(1, 'rimas-saber', 'Rimas de saber', 'Rhymes of Lore', 'Como acción adicional, das tu dado de saber a un aliado a 30 pies: durante 10 minutos lo suma a una prueba, ataque o salvación.', { usos: { de: 'int', descanso: LARGO, corto: 5 }, accion: 'Acción adicional' }),
      r(1, 'defensa-sin-armadura', 'Defensa sin armadura', 'Unarmoured Defence', 'Sin armadura ni escudo, tu CA es 10 + Destreza + Sabiduría.'),
      r(2, 'mente-astuta', 'Mente astuta', 'Cunning Mind', 'En combate, usa una acción adicional para una prueba de Inteligencia o Sabiduría, o para Ayudar.', { accion: 'Acción adicional' }),
      r(2, 'manos-sanador', 'Manos de sanador', 'Hands of a Healer', 'En un descanso corto, hasta el doble de tu competencia en criaturas recuperan 1d6 más por cada dado de golpe que gasten (1d8 al nivel 9).'),
      r(5, 'rimas-sin-fin', 'Rimas sin fin', 'Endless Rhymes', 'Tus rimas de saber vuelven también con un descanso corto.'),
      r(10, 'rimas-infalibles', 'Rimas infalibles', 'Unfailing Rhymes', 'Si quien usa tu dado falla igualmente, conserva el dado.'),
    ],
    sendas: [
      { clave: 'curacion', etiqueta: 'Curación', nombre: 'Tradition of Healing', resumen: 'Nadie muere si llegas a tiempo.', habilidad: 'medicina', herramienta: 'herboristeria', rasgos: [
        r(3, 'casa-curacion', 'Casa de curación', 'Bonus Proficiencies', 'Competencia en Medicina y herboristería, o el doble. Sumas tu Sabiduría a Medicina y a lo que curan los dados de golpe, y tienes más rimas de saber solo para Medicina, con el dado al máximo.'),
        r(7, 'cura-cansancio', 'Remedio para el cansancio', 'Cure for Weariness', 'En un descanso corto, quitas un nivel de agotamiento a alguien.', { usos: { de: 'sab', descanso: LARGO } }),
      ] },
      { clave: 'saber', etiqueta: 'Saber', nombre: 'Tradition of Lore', resumen: 'Conoce el nombre verdadero de las cosas.', habilidad: 'saber_antiguo', herramienta: 'caligrafo', rasgos: [
        r(3, 'archivero', 'Archivero', 'Bonus Proficiencies', 'Competencia en Saber antiguo y caligrafía, o el doble. Puedes repetir un dado de saber y quedarte con la segunda tirada.'),
        r(7, 'palabras-mando', 'Palabras de mando', 'Words of Command', 'Cuando tu dado de saber se suma a una prueba que no sea de Medicina, puedes hacer que sea un éxito mágico.', { usos: { de: 'int', descanso: LARGO } }),
      ] },
    ],
  },
  {
    clave: 'buscador',
    etiqueta: 'Buscador de tesoros',
    nombre: 'Treasure Hunter',
    lema: 'Lo que está escondido, está esperando',
    resumen: 'Abre, trepa, escucha y desaparece. Donde otros ven una ruina, ve una puerta trasera.',
    dado: 8,
    principales: ['des', 'int'],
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
      r(1, 'ataque-furtivo', 'Ataque furtivo', 'Sneak Attack', 'Una vez por turno, daño extra con ventaja, o si un aliado está junto al objetivo, usando un arma sutil o a distancia.'),
      r(2, 'accion-astuta', 'Acción astuta', 'Cunning Action', 'Como acción adicional: Correr, Destrabarte o Esconderte.', { accion: 'Acción adicional' }),
      ESQUIVA,
      r(10, 'talento-fiable', 'Talento fiable', 'Reliable Talent', 'En pruebas con tu competencia, un d20 de 9 o menos cuenta como 10.'),
    ],
    sendas: [
      { clave: 'saqueador', etiqueta: 'Saqueador', nombre: 'Burglar', resumen: 'Dedos rápidos y tejados.', rasgos: [
        r(3, 'manos-habiles', 'Manos hábiles', 'Clever-handed', 'Tu acción astuta sirve también para Juego de manos, herramientas de ladrón o usar un objeto.', { accion: 'Acción adicional' }),
        r(3, 'trepador', 'Trepador', 'Tree-climber', 'Trepar no te cuesta más movimiento. Sumas tu Destreza a Atletismo para trepar y saltar, y a los pies que saltas con carrerilla.'),
        r(7, 'pies-quietos', 'Pies quietos', 'Quiet-footed', 'Ventaja en Juego de manos y Sigilo si no te mueves más de la mitad de tu velocidad.'),
      ] },
      { clave: 'espia', etiqueta: 'Espía', nombre: 'Spy', resumen: 'Mira donde nadie mira y golpea ahí.', rasgos: [
        r(3, 'ojo-astuto', 'Ojo astuto', 'Cunning Eye', 'Sumas tu Inteligencia a Perspicacia y Percepción, y puedes Buscar como acción adicional.', { accion: 'Acción adicional' }),
        r(3, 'punto-debil', 'Punto débil', 'Weak Spot', 'Como acción adicional, Investigación o Percepción contra el Sigilo de alguien a 30 pies: si ganas, durante 1 minuto le haces ataque furtivo sin necesitar ventaja.', { accion: 'Acción adicional' }),
        r(7, 'vista-aguda', 'Vista aguda', 'Sharp-eyed', 'Ventaja en Investigación y Percepción si no te mueves más de la mitad de tu velocidad.'),
      ] },
    ],
  },
  {
    clave: 'guardian',
    etiqueta: 'Guardián',
    nombre: 'Warden',
    lema: 'Vigila la linde para que nadie tenga que saber que existe',
    resumen: 'Conoce su tierra piedra a piedra y a sus enemigos por la huella.',
    dado: 10,
    principales: ['fue', 'sab'],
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
      r(1, 'saber-sombra', 'Saber de la Sombra', 'Shadow-lore', 'Contra tus enemigos predilectos sumas tu Sabiduría al daño y a las salvaciones contra sus poderes, y tienes ventaja para rastrearlos y recordar lo que sabes de ellos. Aprendes una de sus lenguas.'),
      r(1, 'tierras-guardadas', 'Tierras guardadas', 'Warded Lands', 'En tus tierras duplicas la competencia en pruebas de Inteligencia y Sabiduría, viajas mejor y Recoger rumores no te ocupa la fase de Comunidad.'),
      r(3, 'rumor-tierra', 'Rumor de la tierra', 'Rumour of the Earth', 'Como acción, notas si hay enemigos predilectos a tantas millas como tu Sabiduría (el doble en tus tierras).', { usos: { de: 1, descanso: CORTO }, accion: 'Acción' }),
      ATAQUE_EXTRA(5),
      r(9, 'zancada-larga', 'Zancada larga', 'Long Stride', 'Corres como acción adicional y el terreno difícil de tus tierras no te frena.', { accion: 'Acción adicional' }),
    ],
    sendas: [
      { clave: 'incursor', etiqueta: 'Incursor', nombre: 'Forayer', resumen: 'El primer golpe, desde el matorral.', habilidad: 'sigilo', furtivo: { 3: 1, 9: 2 }, rasgos: [
        r(3, 'paso-callado', 'Paso callado', 'Bonus Proficiency', 'Competencia en Sigilo, o el doble si ya la tenías.'),
        r(3, 'emboscada', 'Emboscador', 'Ambusher', 'Sumas tu Sabiduría a la iniciativa, tienes ventaja contra quien aún no ha actuado y ganas ataque furtivo (1d6, 2d6 al nivel 9).'),
        r(7, 'hostigador', 'Hostigador', 'Harrier', 'Te escondes como acción adicional.', { accion: 'Acción adicional' }),
      ] },
      { clave: 'cazador', etiqueta: 'Cazador', nombre: 'Hunter', resumen: 'Sabe cómo cae cada enemigo.', habilidad: 'cazar', rasgos: [
        r(3, 'tras-la-pista', 'Tras la pista', 'Bonus Proficiency', 'Competencia en Cazar, o el doble si ya la tenías.'),
        r(3, 'presa-cazador', 'Presa de cazador', 'Hunter’s Prey', 'Elige una forma de caza.', { elige: [
          { clave: 'martillo-enemigos', etiqueta: 'Martillo de enemigos', nombre: 'Foe-hammer', texto: 'Una vez por turno, un dado de daño más contra quien ya esté herido.' },
          { clave: 'hendetrasgos', etiqueta: 'Hiendetrasgos', nombre: 'Goblin-cleaver', texto: 'Una vez por turno, al atacar, haz otro ataque contra alguien a 5 pies del primero.' },
          { clave: 'matatrols', etiqueta: 'Matatrols', nombre: 'Troll-killer', texto: 'Una vez por turno, al atacar a una criatura Grande o mayor, haz otro ataque contra ella.' },
        ] }),
        r(7, 'tactica-defensiva', 'Táctica defensiva', 'Defensive Tactics', 'Elige cómo te defiendes.', { elige: [
          { clave: 'contra-multiataque', etiqueta: 'Contra muchos golpes', nombre: 'Multiattack Defence', texto: 'Tras el primer ataque de una criatura, sumas tu competencia a la CA contra los siguientes de ese turno.' },
          { clave: 'resistencia-firme', etiqueta: 'Resistencia firme', nombre: 'Stout Resistance', texto: 'Ganas competencia en una salvación.', salvacion: true },
          { clave: 'presto-huir', etiqueta: 'Presto a irse', nombre: 'Swift to Fly', texto: 'Te destrabas como acción adicional.' },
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
