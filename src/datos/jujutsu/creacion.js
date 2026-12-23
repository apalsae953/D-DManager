// Catálogo de creación de hechiceros: razas, clases, trasfondos y mentalidades
// del sistema "Jujutsu Kaisen 5e" (V.6) y la expansión "Creeps and Curses" V.3.
// Los nombres se mantienen en inglés porque son los términos normativos del
// documento; las descripciones se resumen en español.

// ---------------------------------------------------------------------------
// RAZAS
// ---------------------------------------------------------------------------

export const RAZAS_JJK = [
  {
    clave: 'human',
    nombre: 'Human',
    etiqueta: 'Humano',
    kanji: '人間',
    descripcion:
      'La raza más común del mundo. Varían enormemente en forma y tamaño, y cualquier alineamiento puede justificarse.',
    velocidad: 30,
    tamano: 'Mediano',
    rasgos: [
      'Mejora de característica: una a elección +2 y el resto +1.',
      'Alcanzan la adultez en la adolescencia y viven alrededor de un siglo.',
      'Tamaño mediano (1,5–1,8 m habitualmente).',
    ],
    subrazas: [
      {
        clave: 'jujutsu-sorcerer',
        nombre: 'Jujutsu Sorcerer',
        etiqueta: 'Hechicero de Jujutsu',
        descripcion: 'Perteneces a una familia de hechiceros o te involucraste desde muy joven.',
        rasgos: [
          'Mejora de característica: una +2 y otra +1.',
          'Competencia con armas marciales.',
          'Energía maldita entrenada: obtienes un dote de Energía Maldita.',
        ],
      },
      {
        clave: 'superhuman',
        nombre: 'Superhuman',
        etiqueta: 'Superhumano',
        descripcion: 'Excepcionalmente, algunos humanos son muchísimo más fuertes que el resto.',
        rasgos: [
          'Fuerza, Destreza o Constitución +2 y las otras dos +1.',
          'Atleta natural: competencia (o pericia) en Atletismo.',
          'Rompe récords: distancia de salto duplicada.',
          'Aguante asombroso: reacción para tirar 1d12 + mod. CON y reducir daño (1/descanso).',
          'Complexión poderosa: cuentas como una talla mayor para capacidad de carga.',
          'Velocidad 35 pies.',
        ],
      },
    ],
  },
  {
    clave: 'cursed-vessel',
    nombre: 'Cursed Vessel',
    etiqueta: 'Recipiente Maldito',
    kanji: '呪物の器',
    descripcion: 'Hechiceros convertidos en objetos malditos que ahora habitan un cuerpo nuevo.',
    velocidad: null,
    tamano: 'Depende del cuerpo poseído',
    rasgos: [
      'Este cuerpo es mío: ventaja en salvaciones contra efectos que alteren tu forma.',
      'Tamaño, velocidad y esperanza de vida dependen del cuerpo poseído.',
      'Idiomas: Común y otro a elección.',
    ],
    subrazas: [
      {
        clave: 'reincarnated',
        nombre: 'Reincarnated',
        etiqueta: 'Reencarnado',
        descripcion: 'Un hechicero de una era pasada viviendo su segunda vida.',
        rasgos: [
          'Mejora de característica: dos características +2.',
          'Experiencia vital: competencia en dos habilidades, o una habilidad y una herramienta.',
          'Aferrarse a la vida: al caer a 0 PG puedes quedarte en 1 (1/descanso largo).',
        ],
      },
      {
        clave: 'death-painting',
        nombre: 'Death Painting',
        etiqueta: 'Pintura de Muerte',
        descripcion: 'Mezcla desastrosa de maldición y hombre creada por un científico maligno.',
        rasgos: [
          'Mejora de característica: +3 a tu puntuación de Energía Maldita (máximo 20).',
          'Cuerpo resistente: +2 PG máximos y +2 adicionales por cada nivel.',
          'Sangre venenosa: reacción al recibir daño perforante o cortante para infligir daño de veneno.',
        ],
      },
    ],
  },
  {
    clave: 'cursed-corpse',
    nombre: 'Cursed Corpse',
    etiqueta: 'Cadáver Maldito',
    kanji: '呪骸',
    descripcion: 'Seres de energía maldita dentro de un caparazón que, de algún modo, han ganado consciencia.',
    velocidad: 35,
    tamano: 'Pequeño a Grande',
    rasgos: [
      'Mejora de característica: una característica +4.',
      'Unnatural: como constructo, no necesitas respirar, beber, comer ni dormir, pero necesitas materiales para repararte durante un descanso.',
      'Esperanza de vida hipotéticamente infinita si te reparas.',
      'Idiomas: Común.',
    ],
    subrazas: [
      {
        clave: 'softbody',
        nombre: 'Softbody',
        etiqueta: 'Cuerpo Blando',
        descripcion: 'Cadáveres malditos más simples y con apariencia de vida.',
        rasgos: [
          'Tailored Appearance: pericia en Intimidación, Persuasión o Interpretación.',
          'Surprise: al revelarte, fuerzas una salvación de Sabiduría para aturdir (1/descanso largo).',
        ],
      },
      {
        clave: 'hard-shell',
        nombre: 'Hard Shell',
        etiqueta: 'Caparazón Duro',
        descripcion: 'La forma intrincada y compleja de los cadáveres malditos, con gran capacidad de combate.',
        rasgos: [
          'Integrated Armor: +1 a la Clase de Armadura; la armadura se integra en tu cuerpo (1 hora para poner/quitar).',
          'Mientras vivas, tu armadura no puede quitarse contra tu voluntad.',
        ],
      },
    ],
  },
  {
    clave: 'cursed-spirit',
    nombre: 'Cursed Spirit',
    etiqueta: 'Espíritu Maldito',
    kanji: '呪霊',
    descripcion: 'Seres formados por energía negativa que se acumula y fermenta con el tiempo.',
    velocidad: 30,
    tamano: 'Pequeño o Mediano',
    rasgos: [
      'Mejora de característica: una +2 y otra +1. Tipo de criatura: No Muerto.',
      'Naturaleza espiritual: no comes, bebes, respiras ni duermes (4 h inactivo para el descanso largo).',
      'Ventaja contra enfermedad y envenenamiento; resistencia al daño de veneno.',
      'Inmunidad al daño contundente, perforante y cortante no mágico.',
      'Invisible para criaturas sin energía maldita.',
      'Afinidad con la energía maldita: no puedes usar Técnica Maldita Inversa. Desde nivel 5 gastas EM hasta tu mod. EM para recuperar 5 PG por punto (acción, 1/turno).',
    ],
    subrazas: [
      {
        clave: 'vengeful',
        nombre: 'Vengeful',
        etiqueta: 'Vengativo',
        descripcion: 'Fuiste humano, pero tu poderoso rencor al morir te convirtió en maldición.',
        rasgos: [
          'Grudge: al caer a 0 PG puedes quedarte en 1 (1/descanso largo).',
          'Curse: elige una raza que odiaras; +2 al daño contra ella.',
        ],
      },
      {
        clave: 'imaginary',
        nombre: 'Imaginary',
        etiqueta: 'Imaginario',
        descripcion: 'Estás hecho de los miedos de la humanidad, formado a partir de una imagen negativa compartida.',
        rasgos: [
          'Frightful Presence: acción para asustar a todas las criaturas a 30 pies (1/descanso largo).',
          'Fearmonger: competencia en Intimidación y +1 a ataque y daño contra criaturas asustadas.',
        ],
      },
      {
        clave: 'disease',
        nombre: 'Disease',
        etiqueta: 'Enfermedad',
        descripcion: 'La plaga y la enfermedad son conceptos malditos por la humanidad.',
        rasgos: [
          'Born from Plague: inmune a enfermedad, veneno y la condición envenenado. Golpes sin armas 1d4 de veneno.',
          'Walking Sickness: acción para envenenar a todas las criaturas a 30 pies (1/descanso largo).',
        ],
      },
      {
        clave: 'cursed-womb',
        nombre: 'Cursed Womb',
        etiqueta: 'Útero Maldito',
        descripcion: 'Eres un espíritu maldito joven que todavía no se ha desarrollado.',
        rasgos: [
          'Caparazón duro: CA = 14 + mod. CON sin armadura.',
          'Strong Constitution: PG máximos +nivel, y +1 adicional cada vez que subes de nivel.',
        ],
      },
    ],
  },
];

export const RAZA_POR_CLAVE = Object.fromEntries(RAZAS_JJK.map((r) => [r.clave, r]));

// ---------------------------------------------------------------------------
// CLASES
// ---------------------------------------------------------------------------

// Cómo se calcula el máximo de Energía Maldita de cada clase, según su tabla.
export const FORMULAS_EM = {
  'nivel-mod': { corto: 'EM estándar', etiqueta: 'nivel + mod. de EM', maximo: ({ nivel, mod }) => nivel + mod },
  'nivel-doble-mod': { corto: 'EM doble', etiqueta: '2 × nivel + mod. de EM', maximo: ({ nivel, mod }) => 2 * nivel + mod },
  'nivel-mod-comp': { corto: 'EM ampliada', etiqueta: 'nivel + mod. de EM + competencia', maximo: ({ nivel, mod, competencia }) => nivel + mod + competencia },
  ninguna: { corto: 'Sin EM', etiqueta: 'sin energía maldita', maximo: () => 0 },
};

export const CLASES_JJK = [
  {
    clave: 'juggernaut',
    nombre: 'Juggernaut',
    etiqueta: 'Juggernaut',
    kanji: '猛者',
    dadoGolpe: 12,
    formulaEM: 'nivel-mod',
    salvaciones: ['fue', 'con'],
    caracteristicaMulticlase: { clave: 'con', minimo: 13 },
    descripcion:
      'Un combatiente imparable que aplasta a sus enemigos con puños y armas pesadas, entrando en un estado de concentración implacable.',
    armaduras: 'Ligera, media y escudos',
    armas: 'Simples y marciales',
    habilidades: 'Elige dos: Trato con Animales, Atletismo, Intimidación, Naturaleza, Percepción y Supervivencia',
    rasgosClave: [
      'Técnica innata en el nivel 1, con rasgos en el 3, 6, 11 y 18.',
      'Destreza en combate: dado de daño propio (de d6 a d12) con golpes sin armas y armas de Juggernaut.',
      'Defensa sin armadura: CA = 10 + mod. DES + mod. CON.',
      'Concentración (nivel 2): ventaja en pruebas de FUE, resistencia a contundente/perforante/cortante.',
      'Más adelante: golpes brutales, resistencia a maldiciones, concentración sin fin e imparable.',
    ],
  },
  {
    clave: 'scout',
    nombre: 'Scout',
    etiqueta: 'Explorador',
    kanji: '斥候',
    dadoGolpe: 8,
    formulaEM: 'nivel-mod',
    salvaciones: ['des', 'sab'],
    caracteristicaMulticlase: { clave: 'des', minimo: 13 },
    descripcion:
      'Especialista en movilidad, reconocimiento y golpes precisos. Llega antes que nadie y se marcha sin ser visto.',
    armaduras: 'Ligera',
    armas: 'Simples, pistolas, espadas largas, estoques y espadas cortas',
    habilidades: 'Elige dos: Acrobacias, Trato con Animales, Atletismo, Historia, Perspicacia, Intimidación, Percepción y Supervivencia',
    rasgosClave: ['Técnica innata en los niveles 1, 3, 6, 11 y 18.', 'Alta movilidad y detección.', 'Golpes precisos y evasión.'],
  },
  {
    clave: 'strategist',
    nombre: 'Strategist',
    etiqueta: 'Estratega',
    kanji: '軍師',
    dadoGolpe: 6,
    formulaEM: 'nivel-doble-mod',
    salvaciones: ['int', 'sab'],
    caracteristicaMulticlase: { clave: 'int', minimo: 13 },
    descripcion:
      'El cerebro de la unidad. Prepara el terreno, analiza al enemigo y convierte la información en ventaja táctica.',
    armaduras: 'Ninguna',
    armas: 'Dagas, dardos, hondas, bastones y pistolas',
    habilidades: 'Elige dos: Arcanos, Historia, Perspicacia, Investigación, Medicina y Religión',
    rasgosClave: [
      'Técnica innata en los niveles 1, 3, 6, 11 y 18.',
      'La mayor reserva de EM: el doble de tu nivel + mod. EM.',
      'Recuperación rápida: recuperas en total medio nivel en EM (redondeado arriba) entre descansos largos.',
      'Creatividad técnica (nivel 2, y más en 10 y 17): formas de retocar tus técnicas pagando EM extra.',
      'Mejora de característica también en los niveles 6 y 10.',
    ],
  },
  {
    clave: 'shikigami-user',
    nombre: 'Shikigami User',
    etiqueta: 'Usuario de Shikigami',
    kanji: '式神使い',
    dadoGolpe: 8,
    formulaEM: 'nivel-mod',
    salvaciones: ['sab', 'car'],
    caracteristicaMulticlase: { clave: 'car', minimo: 13 },
    descripcion:
      'Invoca familiares de energía maldita que luchan a su lado. Su fuerza está en lo que convoca, no en lo que golpea.',
    armaduras: 'Ligera',
    armas: 'Dagas, dardos, hondas, bastones y pistolas',
    habilidades: 'Elige dos: Arcanos, Historia, Perspicacia, Investigación, Medicina y Religión',
    usaShikigami: true,
    rasgosClave: [
      'Técnica innata en los niveles 1, 3, 6, 11 y 18.',
      'Shikigami compañero y artes marciales (d4, y crece con el nivel).',
      'Técnica compartida (nivel 2).',
    ],
  },
  {
    clave: 'support-specialist',
    nombre: 'Support Specialist',
    etiqueta: 'Especialista de Apoyo',
    kanji: '補助監督',
    dadoGolpe: 6,
    formulaEM: 'nivel-mod-comp',
    salvaciones: ['int', 'sab'],
    caracteristicaMulticlase: { clave: 'sab', minimo: 13 },
    descripcion:
      'Maestro de cortinas y barreras. Sostiene a la unidad y controla el espacio donde se libra el combate.',
    armaduras: 'Ninguna',
    armas: 'Dagas, dardos, hondas, bastones y pistolas',
    habilidades: 'Elige dos: Arcanos, Historia, Perspicacia, Investigación, Medicina y Religión',
    rasgosClave: [
      'Técnica innata y cortina (nivel 1).',
      'Técnicas de barrera (nivel 2).',
      'Reserva de EM ampliada: nivel + mod. EM + bono de competencia.',
    ],
  },
  {
    clave: 'warrior',
    nombre: 'Warrior',
    etiqueta: 'Guerrero',
    kanji: '武人',
    dadoGolpe: 10,
    formulaEM: 'nivel-mod',
    salvaciones: ['fue', 'des'],
    caracteristicaMulticlase: { clave: 'fue', minimo: 13 },
    descripcion:
      'Combatiente completo y disciplinado, tan cómodo con armadura pesada como peleando a mano descubierta.',
    armaduras: 'Todas y escudos',
    armas: 'Simples y marciales',
    habilidades: 'Elige dos: Acrobacias, Trato con Animales, Atletismo, Historia, Perspicacia, Intimidación, Percepción y Supervivencia',
    rasgosClave: [
      'Técnica innata en los niveles 1, 3, 6, 11 y 18.',
      'Defensa sin armadura y destreza en combate.',
      'Impávido (nivel 2).',
    ],
  },
  {
    clave: 'heavenly-restriction',
    nombre: 'Heavenly Restriction',
    etiqueta: 'Restricción Celestial',
    kanji: '天与呪縛',
    dadoGolpe: 12,
    formulaEM: 'ninguna',
    sinEnergiaMaldita: true,
    salvaciones: ['fue', 'con'],
    caracteristicaMulticlase: null,
    descripcion:
      'Un voto vinculante impuesto al cuerpo desde el nacimiento: cero energía maldita a cambio de una fuerza física sobrehumana.',
    armaduras: 'Ninguna',
    armas: 'Todas',
    habilidades: 'Elige dos: Acrobacias, Atletismo, Perspicacia, Intimidación, Percepción, Sigilo, Supervivencia',
    rasgosClave: [
      'Cuerpo restringido: +2 a FUE, DES y CON (y +1 en niveles 5, 9, 13 y 17). Límite de característica 25 (hasta 40).',
      'Resiliencia sobrenatural: CA sin armadura = 10 + mod. CON + mod. DES.',
      'Cuerpo puro: no puedes multiclasear, usar energía maldita, magia, Flash Negro ni Técnica Maldita Inversa.',
      'Movimiento sin armadura (+20 pies) y artes marciales.',
      'Mejoras corporales: puntos de cuerpo iguales a tu nivel.',
    ],
  },
];

export const CLASE_POR_CLAVE = Object.fromEntries(CLASES_JJK.map((c) => [c.clave, c]));

// ---------------------------------------------------------------------------
// TRASFONDOS
// ---------------------------------------------------------------------------

export const TRASFONDOS_JJK = [
  {
    clave: 'clan-sorcerer',
    nombre: 'Clan Sorcerer',
    etiqueta: 'Hechicero de Clan',
    descripcion:
      'Has vivido como hechicero dentro de un clan. Dominas la manipulación de energía maldita y tu técnica innata, aunque no siempre te traten bien.',
    dote: 'Un dote de Técnica Innata',
    competencias: 'Perspicacia, Historia',
    rasgo: 'Family Ties: cuentas con el respeto del mundo de la hechicería y con la ayuda de quienes aprecian a tu familia.',
  },
  {
    clave: 'genius',
    nombre: 'Genius',
    etiqueta: 'Genio',
    descripcion:
      'Creciste en un pedestal por tu inteligencia, habilidad o talento natural. Las expectativas te acompañan siempre.',
    dote: 'Un dote de Habilidad',
    competencias: 'Arcanos, Atletismo',
    rasgo: 'Meeting Expectations: tras un primer intento obtienes una intuición sobre cómo funciona el desafío.',
  },
  {
    clave: 'hard-worker',
    nombre: 'Hard Worker',
    etiqueta: 'Trabajador Incansable',
    descripcion:
      'Nunca tuviste el talento natural de tus compañeros: tuviste una determinación inigualable y el doble de horas de trabajo.',
    dote: 'Un dote Físico',
    competencias: 'Atletismo, Acrobacias',
    rasgo: 'Focus and Grit: conectas rápido con gente igual de tenaz y puedes citar textos y estrategias para captar su atención.',
  },
  {
    clave: 'freelance',
    nombre: 'Freelance',
    etiqueta: 'Autónomo',
    descripcion:
      'Sobrevives sin el respaldo de un clan ni la aprobación de los altos cargos. Confías en pocos y mantienes la cabeza baja.',
    dote: 'Un dote de Energía Maldita',
    competencias: 'Percepción, Engaño',
    rasgo: 'Independent Network: una red informal de contactos que te da información, refugio o suministros.',
  },
  {
    clave: 'window',
    nombre: 'Window',
    etiqueta: 'Ventana',
    descripcion:
      'Los ojos y oídos de la sociedad de jujutsu: vigilas la actividad espiritual y despliegas velos para que otros actúen a tiempo.',
    dote: 'Un dote de Barrera',
    competencias: 'Persuasión, Investigación',
    rasgo: 'In the System: sabes moverte por la burocracia y localizar el punto de contacto o zona segura más cercano.',
  },
];

// ---------------------------------------------------------------------------
// MENTALIDADES (alternativa al sistema de inspiración)
// ---------------------------------------------------------------------------

export const MENTALIDADES_JJK = [
  { clave: 'honored-one', nombre: 'Honored One', etiqueta: 'El Honorable', efecto: 'Al usar tu inspiración puedes infligir daño máximo.' },
  { clave: 'cog', nombre: 'Cog', etiqueta: 'Engranaje', efecto: 'Al usar tu inspiración curas todas las condiciones y heridas leves, y recuperas 1/4 de tus PG.' },
  { clave: 'professional', nombre: 'Professional', etiqueta: 'Profesional', efecto: 'Al usar tu inspiración obtienes los efectos de Prisa (Haste) durante 1 minuto.' },
  { clave: 'vengeful', nombre: 'Vengeful', etiqueta: 'Vengativo', efecto: 'Al usar tu inspiración una criatura se vuelve vulnerable a tus ataques durante 1 turno.' },
  { clave: 'rush', nombre: 'Rush', etiqueta: 'Subidón', efecto: 'Durante 1 minuto, ganas un +1 acumulable a ataque y daño al golpear o ser golpeado.' },
  { clave: 'just', nombre: 'Just', etiqueta: 'Justo', efecto: 'Designas hasta 5 villanos: tú y tus aliados tenéis ventaja contra ellos durante 1 minuto, y aguantas una vez a 1 PG.' },
  { clave: 'exceptional', nombre: 'Exceptional', etiqueta: 'Excepcional', efecto: 'Compartes una reserva de puntos de golpe unificada con un aliado durante 1 hora.' },
  { clave: 'limit-breaker', nombre: 'Limit Breaker', etiqueta: 'Rompelímites', efecto: 'Al usar tu inspiración recuperas la mitad de tu energía maldita.' },
  { clave: 'free', nombre: 'Free', etiqueta: 'Libre', efecto: 'Durante 1 minuto obtienes una acción adicional o reacción extra cada turno.' },
  { clave: 'reliable', nombre: 'Reliable', etiqueta: 'De Fiar', efecto: 'Tú y hasta dos aliados ganáis PG temporales iguales al doble de tu nivel + tu bono de competencia.' },
  { clave: 'balanced', nombre: 'Balanced', etiqueta: 'Equilibrado', efecto: 'Durante 1 minuto no puedes tener desventaja y nadie tiene ventaja contra ti.' },
  { clave: 'earnest', nombre: 'Earnest', etiqueta: 'Sincero', efecto: 'Durante 1 minuto puedes tratar cualquier tirada como un 10.' },
  { clave: 'defiant', nombre: 'Defiant', etiqueta: 'Desafiante', efecto: 'Al caer a 0 PG, caes en su lugar a 1/6 de tus PG máximos y actúas de inmediato.' },
  { clave: 'reserved', nombre: 'Reserved', etiqueta: 'Reservado', efecto: 'Éxito automático en Concentración y +5 a pruebas de comunicación durante 1 minuto.' },
  { clave: 'honor', nombre: 'Honor', etiqueta: 'Honor', efecto: 'Durante 1 minuto puedes interponerte por un aliado a 10 pies y recibir la mitad del daño.' },
  { clave: 'disgraced-one', nombre: 'Disgraced One', etiqueta: 'El Deshonrado', efecto: 'Todas las criaturas a 30 pies quedan asustadas durante 1 minuto.' },
];

// ---------------------------------------------------------------------------
// RESTRICCIONES CELESTIALES ALTERNATIVAS ("Creeps and Curses" V.3)
// ---------------------------------------------------------------------------

export const RESTRICCIONES_CELESTIALES = [
  {
    clave: 'ninguna',
    nombre: 'Ninguna',
    descripcion: 'El hechicero produce y manipula energía maldita con normalidad.',
    sinEnergiaMaldita: false,
  },
  {
    clave: 'toji',
    nombre: 'Restricción Celestial completa (tipo Toji)',
    descripcion:
      'Sin energía maldita en absoluto. No puedes obtenerla ni manipularla, ni usar objetos o rasgos que la requieran. No ves maldiciones sin una herramienta maldita, ni puedes dañarlas sin ella.',
    sinEnergiaMaldita: true,
  },
  {
    clave: 'rce',
    nombre: 'Generación de Energía Maldita Inversa',
    descripcion:
      'Tu cuerpo solo produce energía positiva. Tienes Energía Maldita Inversa igual a tu energía maldita normal, pero no puedes usar dotes de Energía Maldita, Barrera ni Técnica Innata. Obtienes TMI y usas la Reversión de tu técnica. 1 EMI cuenta como 2 EM.',
    sinEnergiaMaldita: false,
    energiaInversa: true,
  },
  {
    clave: 'limitada',
    nombre: 'Energía Maldita Limitada',
    descripcion:
      'Tienes menos energía maldita de lo normal y te cuesta usarla. A cambio, tus atributos físicos aumentan según lo mucho que te limite (de +2 ASI hasta +14 ASI y +2 PG por nivel si no puedes usar EM en absoluto). Con esta restricción no puedes subir una característica por encima de 24 (26 a nivel 6).',
    sinEnergiaMaldita: false,
    limitada: true,
  },
];

export const ESCALA_LIMITACION_EM = [
  { limitacion: 'No sumas tu modificador de EM a tu máximo de EM', compensacion: '+2 ASI' },
  { limitacion: 'Solo ganas +1 EM cada 2 niveles', compensacion: '+2 ASI, +1 PG por nivel' },
  { limitacion: 'No puedes usar Manipulación Básica de EM', compensacion: '+4 ASI' },
  { limitacion: 'No ves espíritus malditos con normalidad', compensacion: '+4 ASI' },
  { limitacion: 'No puedes usar energía maldita de ninguna forma', compensacion: '+14 ASI, +2 PG por nivel' },
];
