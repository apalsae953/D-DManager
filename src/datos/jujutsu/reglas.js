// Reglas del capítulo "Intricacies of Sorcery" de "Jujutsu Kaisen 5e" (V.6):
// Energía Maldita, Votos Vinculantes, Avances (Breakthroughs), Expansión de
// Dominio y su refinamiento, Máximo Rendimiento, La Zona y daño de miembros.
// Son datos de referencia: la aplicación los muestra y los usa para calcular,
// pero no reinterpreta ni amplía la regla escrita.

// ---------------------------------------------------------------------------
// ENERGÍA MALDITA
// ---------------------------------------------------------------------------

export const ENERGIA_MALDITA = {
  resumen:
    'La energía maldita es energía negativa y el fundamento de las técnicas malditas. Tu máximo depende de tu clase y de tu puntuación de EM (Sabiduría o Carisma). La energía gastada se recupera con un descanso largo.',
  formulaCD: 'CD de EM = 8 + modificador de EM + bono de competencia',
  formulaAtaque: 'Ataque de EM = modificador de EM + bono de competencia',
  manipulacionBasica: [
    {
      nombre: 'Cursed Strike',
      etiqueta: 'Golpe Maldito',
      texto:
        'Al impactar con un golpe sin armas o un ataque cuerpo a cuerpo, puedes gastar EM hasta tu bono de competencia para infligir 1d6 de daño necrótico adicional por cada punto gastado.',
    },
    {
      nombre: 'Cursesight',
      etiqueta: 'Vista Maldita',
      texto:
        'Como acción, haces una prueba de Percepción usando tu modificador de EM para detectar energía maldita o residuos en 30 pies. La CD es la CD de EM del objetivo si intentaba ocultarse.',
    },
  ],
  recuperacion: [
    'Descanso largo: recuperas toda la energía maldita gastada.',
    'Descanso corto: puedes gastar hasta la mitad de tus dados de golpe para recuperar 1 EM por dado.',
    'Recuperación por emoción negativa: recuperas tu bono de competencia en EM si fallas tres pruebas o salvaciones en una ronda, pierdes la mitad de tus PG de golpe, sufres una herida grave o vives un suceso traumático (solo en combate y con peligro real).',
  ],
};

// Niveles de manipulación desbloqueados tras un Avance.
export const MANIPULACION_EM = [
  {
    clave: 'basica',
    nombre: 'Basic Cursed Energy Manipulation',
    etiqueta: 'Manipulación Básica',
    requisito: 'Ninguno (a criterio del GM)',
    efectos: [
      'Cursed Strike: 1d6 necrótico por EM gastada (hasta tu bono de competencia).',
      'Cursesight: detección de energía maldita a 30 pies.',
    ],
  },
  {
    clave: 'habil',
    nombre: 'Skilled Cursed Energy Manipulation',
    etiqueta: 'Manipulación Hábil',
    requisito: 'Puntuación de EM 16+, 1 Avance',
    efectos: [
      'Cursed Strike: 1d10 necrótico por EM (hasta tu bono de competencia).',
      'Cursed Reinforcement: acción; 5 PG temporales por EM (hasta tu mod. de EM).',
    ],
  },
  {
    clave: 'avanzada',
    nombre: 'Advanced Cursed Energy Manipulation',
    etiqueta: 'Manipulación Avanzada',
    requisito: 'Manipulación Hábil, 4 Avances',
    efectos: [
      'Cursed Strike: 2d6 necrótico por EM (hasta mod. de EM + competencia).',
      'Cursed Reinforcement: acción, acción adicional o reacción.',
      'Efficiency: el coste base de las técnicas se reduce en 1 (mínimo 1).',
    ],
  },
  {
    clave: 'maestria',
    nombre: 'Mastered Cursed Energy Manipulation',
    etiqueta: 'Manipulación Maestra',
    requisito: 'Manipulación Avanzada, 8 Avances',
    efectos: [
      'Cursed Strike: 2d8 necrótico por EM (hasta mod. de EM + competencia).',
      'Puedes gastar EM hasta tu competencia para sumarla a la tirada de ataque.',
      'Efficiency: el coste base de las técnicas se reduce en 2 (mínimo 1).',
    ],
  },
];

// ---------------------------------------------------------------------------
// AVANCES (BREAKTHROUGHS)
// ---------------------------------------------------------------------------

export const AVANCES = {
  resumen:
    'Momentos de concentración extrema o cercanos a la muerte en los que vislumbras el núcleo de la energía maldita. Adoptan dos formas: Flash Negro y Técnica Maldita Inversa.',
  flashNegro: {
    nombre: 'Black Flash',
    etiqueta: 'Flash Negro',
    texto:
      'Canalizas energía maldita en un ataque dentro de una ventana de 0,000001 s, provocando una distorsión espacial en la que la energía chispea en negro. Para conseguirlo debes lograr un golpe crítico y, después, tirar un segundo d20: con un 20 natural activas el Flash Negro.',
    efecto:
      'El ataque cuerpo a cuerpo inflige daño crítico triple (3× los dados en lugar de 2×) e ignora las resistencias al daño.',
  },
  tecnicaInversa: {
    nombre: 'Reverse Cursed Technique',
    etiqueta: 'Técnica Maldita Inversa (TMI)',
    obtencion:
      'Tras estar a punto de morir (caer a 0 PG de un golpe estando al máximo, o fallar dos salvaciones de muerte y sacar un 20 natural). Alternativamente, tira 1d100: con 90 o más obtienes la TMI.',
    formulaReserva: 'Reserva de curación = 5 × nivel × modificador de EM',
    texto:
      'Como acción adicional gastas EM hasta tu modificador de EM para recuperar 10 PG por cada punto gastado, restando esa cantidad de la reserva. También puedes usarla como reacción al recibir daño (1/ronda). Cada 10 PG curados pueden sanar además una condición o herida física; regenerar un miembro cuesta 20 PG.',
    agotamiento:
      'Cuando la reserva se agota sufres burnout y no puedes usar TMI. La reserva recupera 10 PG al inicio de cada dos rondas y se rellena por completo al terminar un descanso largo.',
  },
  zona: {
    nombre: 'The Zone',
    etiqueta: 'La Zona',
    texto:
      'Tras lograr un Avance entras en un estado de concentración en el que manipular energía maldita es tan natural como respirar. Dura 1 minuto y los beneficios se acumulan con cada Flash Negro.',
    beneficios: [
      'Ventaja en las tiradas de ataque.',
      '+1 al rango de crítico.',
      '+1 al rango de Flash Negro.',
      'Recuperas el Burnout de técnica.',
      'Recuperas la reserva de Energía Maldita Inversa.',
    ],
  },
};

// ---------------------------------------------------------------------------
// EXPANSIÓN DE DOMINIO
// ---------------------------------------------------------------------------

export const DOMINIO = {
  resumen:
    'La técnica suprema de cualquier usuario de jujutsu: expandes tu dominio innato con energía maldita usando una barrera para construirlo en un espacio separado, e imbuyes tu técnica maldita en la barrera para completar la expansión.',
  costeBase: 20,
  radioPies: 175,
  duracionBase: '1 minuto',
  accionBase: 'Turno completo (acción + acción adicional + movimiento)',
  formulaPuntosGolpe: 'PG del dominio = 10 × modificador de EM (+1 por punto de refinamiento)',
  reglasBase: [
    'Todos los dominios requieren un signo de manos concreto y cuestan 20 EM salvo que se indique lo contrario.',
    'Atrapa a todas las criaturas que elijas en un círculo de 175 pies centrado en ti durante 1 minuto.',
    'Las criaturas que quedan fuera reciben Xd6 de daño contundente (X = tu mod. de EM) y son empujadas al borde de la barrera, más 1d4 por cada objeto con el que colisionen.',
    'La barrera es vulnerable al daño desde fuera y resistente al daño desde dentro.',
    'Desde fuera, el dominio se ve como una esfera negra gigante flotando en el aire.',
  ],
  burnout: {
    nombre: 'Technique Burnout',
    etiqueta: 'Sobrecarga de Técnica',
    texto:
      'Justo después de cerrar tu dominio no puedes usar ningún rasgo de técnica innata y ganas 2 niveles de agotamiento durante 1 minuto o hasta que logres un Flash Negro.',
  },
  letal: {
    nombre: 'Lethal Domain',
    etiqueta: 'Dominio Letal',
    texto:
      'Dentro del radio de tu dominio, todas tus técnicas innatas tienen efecto de acierto garantizado: la tirada de ataque de EM se considera impacto y las criaturas fallan automáticamente las salvaciones. Solo afecta a los objetivos que elijas.',
  },
  noLetal: {
    nombre: 'Non-Lethal Domain',
    etiqueta: 'Dominio No Letal',
    texto:
      'A cambio de renunciar al acierto garantizado, obliga a los objetivos a obedecer las reglas de la técnica imbuida y añade una de estas propiedades:',
    opciones: [
      'Peace Treaty: dentro del dominio no se permite ningún tipo de violencia mientras no se cumpla una condición; al cumplirse, el dominio termina.',
      'Anti-Domain Clash: no puedes abrirlo mientras otro dominio esté activo, pero los dominios letales no pueden abrirse como reacción al tuyo. El de más refinamiento destruye al otro al instante.',
    ],
  },
  puntosDebiles: [
    'Desde dentro: debes superar una prueba de Percepción CD 30 para hallar el punto débil; la barrera resiste el daño desde dentro.',
    'Desde fuera: puedes atacar el dominio normalmente; falla todas las salvaciones y es vulnerable a todo el daño salvo el psíquico.',
    'Formar un punto débil: al reducir el dominio a 1/3 de sus PG máximos, una salvación de FUE, CAR o SAB abre un hueco de 10×10 pies.',
  ],
  simple:
    'Simple Domain: herramienta creada específicamente para luchar contra Expansiones de Dominio. Cualquier criatura dentro no se ve afectada por el acierto garantizado que inflija daño hasta que la barrera se rompa.',
};

// Tabla de beneficios por puntos de refinamiento (1 → 1000).
export const REFINAMIENTO_DOMINIO = [
  {
    puntos: 1,
    nombre: 'Domain Durability',
    etiqueta: 'Durabilidad del Dominio',
    descripcion: 'Los puntos de golpe de tu dominio aumentan en +1 por cada punto de refinamiento que tengas.',
  },
  {
    puntos: 100,
    nombre: 'Barrier Resistance',
    etiqueta: 'Resistencia de la Barrera',
    descripcion:
      'Al expandir el dominio puedes hacer que la barrera sea vulnerable por dentro a cambio de resistente por fuera. Gastando 5 EM adicionales la equilibras por completo.',
  },
  {
    puntos: 200,
    nombre: 'Quicker Expansion',
    etiqueta: 'Expansión Rápida',
    descripcion: 'Tu dominio pasa a costar una acción en lugar de un turno completo.',
  },
  {
    puntos: 300,
    nombre: 'Increased Potency',
    etiqueta: 'Potencia Aumentada',
    descripcion:
      'Dentro de tu dominio, tus técnicas malditas y el daño del dominio suman dados adicionales iguales a tu modificador de EM.',
  },
  {
    puntos: 400,
    nombre: '0.2 Second Expansion',
    etiqueta: 'Expansión de 0,2 Segundos',
    descripcion:
      'Puedes abrir el dominio para que dure solo hasta el final de tu turno: cuesta la mitad y no puede reaccionarse salvo con una puntuación de DES mayor que tu puntuación de EM. Afecta a todas las criaturas.',
  },
  {
    puntos: 500,
    nombre: 'Lasting Domain',
    etiqueta: 'Dominio Duradero',
    descripcion: 'Tu dominio dura 2 minutos en lugar de 1.',
  },
  {
    puntos: 600,
    nombre: 'Domain Amplification',
    etiqueta: 'Amplificación de Dominio',
    descripcion:
      'Como acción, por la mitad de la EM de tu dominio, "vistes" tu dominio para neutralizar técnicas malditas durante 1 minuto. Anulas técnicas defensivas y ofensivas que te afecten y el acierto garantizado de un dominio ajeno, pero no puedes usar tu técnica innata.',
  },
  {
    puntos: 700,
    nombre: 'Efficient Expansions',
    etiqueta: 'Expansiones Eficientes',
    descripcion:
      'Reduces el coste de tu Expansión de Dominio en tu modificador de EM y solo ganas 1 nivel de agotamiento tras cerrarlo.',
  },
  {
    puntos: 800,
    nombre: 'Durable Barrier',
    etiqueta: 'Barrera Resistente',
    descripcion:
      'Tu barrera gana inmunidad al daño no mágico desde ambos lados y los puntos de refinamiento se duplican al calcular sus PG.',
  },
  {
    puntos: 900,
    nombre: 'Compression',
    etiqueta: 'Compresión',
    descripcion:
      'Acción adicional por 5 EM para comprimir el exterior a un círculo de 5 pies (el interior no cambia). Los ataques desde fuera se hacen con desventaja.',
  },
  {
    puntos: 1000,
    nombre: 'Total Mastery',
    etiqueta: 'Maestría Total',
    descripcion:
      'Expandes el dominio como acción adicional y reduces su coste en tu bono de competencia. Dentro, las técnicas de acción pasan a acción adicional y las de acción adicional a acción libre. El dominio dura 3 minutos.',
  },
];

export const REFINAMIENTO_MAXIMO = 1000;

export const METODOS_REFINAMIENTO = [
  {
    nombre: 'Training',
    etiqueta: 'Entrenamiento',
    descripcion:
      'Una vez al día puedes gastar EM hasta tu modificador de EM para sumarla a tu refinamiento. Esa EM solo se recupera al día siguiente.',
    recompensa: 'X puntos (la EM gastada)',
  },
  {
    nombre: 'Domain Casualties',
    etiqueta: 'Bajas en el Dominio',
    descripcion:
      'Reducir a 0 PG a una criatura dentro de tu dominio. Solo cuenta si su CR era al menos la mitad de tu nivel (redondeando hacia arriba).',
    recompensa: '20 puntos por criatura',
  },
  {
    nombre: 'Domain Superiority',
    etiqueta: 'Superioridad de Dominio',
    descripcion: 'Ganar un choque de dominios. Solo una vez al mes y no contra la misma criatura.',
    recompensa: '100 puntos',
  },
];

// Rondas necesarias para destruir el dominio rival según la diferencia de refinamiento.
export const CHOQUE_DOMINIOS = [
  { ventaja: 10, rondas: 9 },
  { ventaja: 20, rondas: 8 },
  { ventaja: 30, rondas: 7 },
  { ventaja: 40, rondas: 6 },
  { ventaja: 50, rondas: 5 },
  { ventaja: 60, rondas: 4 },
  { ventaja: 70, rondas: 3 },
  { ventaja: 80, rondas: 2 },
  { ventaja: 90, rondas: 1 },
  { ventaja: 100, rondas: 0 },
];

// ---------------------------------------------------------------------------
// VOTOS VINCULANTES
// ---------------------------------------------------------------------------

export const VOTOS_VINCULANTES = {
  resumen:
    'Pactos hechos por hechiceros. Tienen un gran poder y consecuencias aún mayores si se rompen. Un voto personal es un acuerdo entre tú y tu GM: tú decides qué estás dispuesto a dar y el GM decide qué te concede.',
  limite: 'Como regla general puedes tener tantos votos vinculantes como tu bono de competencia.',
  regla: 'Todos los hechiceros siguen una regla: "no rompas un voto vinculante".',
  ejemplosSolo: [
    {
      nombre: 'Overtime',
      etiqueta: 'Horas Extra',
      condicion: 'Tu máximo de EM se reduce en tu mod. de EM y tu dado de daño baja un escalón de 9:00 a 17:00.',
      beneficio:
        'Al terminar ese horario ganas EM temporal igual al doble de tu mod. de EM y tu dado de daño sube dos escalones, durante tantas horas como tu bono de competencia.',
      penalizacion: 'No puedes cambiar el voto hasta que pase una semana laboral.',
    },
    {
      nombre: 'Revealing One’s Hand',
      etiqueta: 'Revelar tu Mano',
      condicion: 'Revelas tu técnica maldita a una criatura que pueda entenderte.',
      beneficio: '+3 a ataque y daño con la técnica revelada, más un beneficio adicional decidido por el GM.',
      penalizacion:
        'Termina al acabar el combate y no puedes revelar tu técnica dos veces a la misma criatura ni a quien ya la conozca.',
    },
    {
      nombre: 'Mind Over Matter',
      etiqueta: 'Mente sobre Materia',
      condicion: 'Renuncias al uso de un miembro (sin prótesis).',
      beneficio: '+5 a tu máximo de EM por cada miembro entregado.',
      penalizacion: 'La pérdida del miembro es permanente.',
    },
    {
      nombre: 'Immediate Activation',
      etiqueta: 'Activación Inmediata',
      condicion: 'Usas una técnica que conoces sin cumplir sus requisitos habituales.',
      beneficio: 'La activas como reacción o acción libre ignorando todo requisito salvo el coste de EM.',
      penalizacion:
        'Aumentas permanentemente el coste de acción de la técnica en 1 escalón y añades un requisito adicional permanente.',
    },
    {
      nombre: 'Favorite Enemy',
      etiqueta: 'Enemigo Favorito',
      condicion: 'Entrenas 1 hora preparándote contra una criatura concreta.',
      beneficio: 'Ventaja en ataques contra ella, o reduces sus salvaciones contra tus técnicas en tu bono de competencia.',
      penalizacion:
        'Cualquier otra criatura suma su bono de competencia a las salvaciones contra tus técnicas y tus ataques contra ellas tienen desventaja.',
    },
  ],
  ejemplosMulti: [
    {
      nombre: 'Master and Servant',
      etiqueta: 'Amo y Sirviente',
      requisito: '2 o más hechiceros',
      condicion:
        'El "sirviente" acepta una restricción impuesta por el "amo": reducir su máximo de EM, el alcance de su técnica, sus dados de daño, o no poder usar dominios simples ni barreras.',
      beneficio:
        'Cuando el amo lo libera (como acción), el sirviente duplica el valor original correspondiente durante tantas rondas como el bono de competencia del amo.',
      penalizacion: 'Después solo puede volver a usarse tras un descanso largo.',
    },
    {
      nombre: 'Taming',
      etiqueta: 'Domesticación',
      requisito: 'Un hechicero y un espíritu maldito',
      condicion:
        'El CR del espíritu debe ser igual o menor que tu bono de competencia. Inviertes 8 horas por CR, superando una prueba de Trato con Animales CD 10 + (2 × CR) en cada periodo.',
      beneficio: 'Puedes ordenar al espíritu maldito como acción adicional.',
      penalizacion: 'Si atacas o dañas al espíritu maldito, el voto se rompe.',
    },
  ],
  consecuencias: {
    texto:
      'Al romper un voto vinculante múltiple pierdes todos sus beneficios y, o bien ganas 5 niveles de agotamiento durante 10 días, o bien sufres una gran desgracia (tira en la tabla). El castigo puede evitarse si ambas partes acuerdan terminar el voto.',
    tabla: [
      { tirada: 1, desgracia: 'Muerte.' },
      { tirada: 2, desgracia: 'Pierdes un miembro.' },
      { tirada: 3, desgracia: 'Pierdes un sentido (1d4: 1. Tacto, 2. Gusto, 3. Olfato, 4. Vista).' },
      { tirada: 4, desgracia: 'Tus características se reducen en 2.' },
      { tirada: 5, desgracia: 'No puedes usar energía maldita durante 8d4 días.' },
      { tirada: 6, desgracia: 'Tu técnica innata queda confiscada durante 6d4 días.' },
    ],
  },
  avisos: [
    'Votos conmutables: si puedes activarlo y desactivarlo a voluntad no estás sacrificando nada.',
    'Falsos intercambios: penalizar algo que tu personaje no usa no es un sacrificio real.',
    'CD infladas: subir la CD de EM a cambio de más coste puede acabar con encuentros enteros.',
    'Inmunidad a reacciones: rechazo automático; las reacciones son una mecánica central del suplemento.',
    'Imitar técnicas ajenas: rechazo automático; rara vez tiene sentido y se descontrola enseguida.',
    'Votos de última hora: usar un voto justo antes de morir es una carta de "salir de la cárcel".',
    'Saltarse las reglas de tu técnica: las reglas están ahí por algo; solo si el inconveniente supera con creces el beneficio.',
    'Aumentar el refinamiento del dominio: nunca debe permitirse, ni mecánica ni narrativamente.',
    'Votos que tu personaje no podría conocer: sin dote de barrera ni niveles en Especialista de Apoyo no puedes formular un voto complejo sobre barreras.',
  ],
};

// ---------------------------------------------------------------------------
// MÁXIMO RENDIMIENTO
// ---------------------------------------------------------------------------

export const MAXIMO_RENDIMIENTO = {
  nombre: 'Maximum Output',
  etiqueta: 'Máximo Rendimiento',
  requisito: 'Puntuación de Energía Maldita 20',
  texto:
    'Al gastar la mayor cantidad posible de EM (mínimo 5 antes de reducciones), puedes gastar la mitad del coste una vez más para amplificar la técnica con uno de estos beneficios (redondeando hacia arriba):',
  opciones: [
    'El alcance aumenta en la mitad del original, redondeado a 5 pies (no funciona con técnicas de contacto).',
    'Uno de los dados de daño aumenta en la mitad de los dados originales.',
    'El bono de ataque aumenta en la mitad del original; las CD suben la mitad de tu bono de competencia.',
    'La duración aumenta en la mitad de la original.',
    'Otro valor de la técnica aumenta en la mitad del original.',
  ],
  shikigami: {
    requisito: 'Técnicas de invocación de shikigami (mínimo 3 antes de reducciones)',
    opciones: [
      'Aumenta una categoría de tamaño y el shikigami inflige un dado de daño necrótico adicional.',
      'Los puntos de golpe del shikigami aumentan la mitad de su valor original.',
      'El bono de ataque del shikigami aumenta la mitad de tu bono de competencia (redondeando hacia arriba).',
    ],
  },
};

// ---------------------------------------------------------------------------
// TABLA DE DAÑO DE MIEMBROS
// ---------------------------------------------------------------------------

export const DANO_MIEMBROS = {
  nota: 'Solo los rasgos con efectos de amputación usan esta tabla. Arrancar un miembro exige el doble del daño requerido.',
  tabla: [
    { tirada: 1, parte: 'Pierna derecha', danoRequerido: 'mod. CON × nivel', roto: 'Tu movimiento se reduce a la mitad y no puedes saltar.', perdido: 'Pierdes la pierna derecha.' },
    { tirada: 2, parte: 'Pierna izquierda', danoRequerido: 'mod. CON × nivel', roto: 'Tu movimiento se reduce a la mitad y no puedes saltar.', perdido: 'Pierdes la pierna izquierda.' },
    { tirada: 3, parte: 'Brazo derecho', danoRequerido: 'mod. CON × nivel', roto: 'Pruebas y ataques con ese brazo tienen desventaja.', perdido: 'Las pruebas y ataques con ese brazo son imposibles.' },
    { tirada: 4, parte: 'Brazo izquierdo', danoRequerido: 'mod. CON × nivel', roto: 'Pruebas y ataques con ese brazo tienen desventaja.', perdido: 'Las pruebas y ataques con ese brazo son imposibles.' },
    { tirada: 5, parte: 'Torso', danoRequerido: 'mod. CON × (nivel × 2)', roto: 'Los PG máximos se reducen a la mitad.', perdido: 'El objetivo muere salvo que pueda vivir sin torso.' },
    { tirada: 6, parte: 'Cabeza', danoRequerido: 'mod. CON × (nivel × 2)', roto: 'El objetivo queda inconsciente.', perdido: 'El objetivo muere salvo que pueda vivir sin cabeza.' },
  ],
};

// ---------------------------------------------------------------------------
// NOTAS SOBRE MALDICIONES Y SHIKIGAMI
// ---------------------------------------------------------------------------

export const NOTAS_MALDICIONES = [
  {
    nombre: 'Invisibility',
    etiqueta: 'Invisibilidad',
    texto:
      'El cuerpo de un espíritu maldito es enteramente energía maldita: es imposible percibirlo o tocarlo para quien no tiene energía maldita. Todas las maldiciones tienen el rasgo de Invisibilidad, sea cual sea su grado.',
  },
  {
    nombre: 'Metaphysicality',
    etiqueta: 'Metafisicalidad',
    texto:
      'Todos los espíritus malditos deberían ser inmunes al daño no mágico. Los golpes sin armas de un hechicero con energía maldita normal se consideran mágicos e ignoran esas inmunidades.',
  },
  {
    nombre: 'RCT Weakness',
    etiqueta: 'Debilidad a la TMI',
    texto:
      'Las maldiciones no pueden tener resistencia ni inmunidad al daño radiante ni ser curadas por la TMI. Las de Grado 3 o inferior deberían tener vulnerabilidad al daño radiante.',
  },
  {
    nombre: 'Permeability',
    etiqueta: 'Permeabilidad',
    texto:
      'Las maldiciones de Grado 3 o inferior pueden atravesar criaturas y objetos como si fueran terreno difícil, recibiendo 1d10 de daño de fuerza si terminan su turno dentro de un objeto.',
  },
  {
    nombre: 'Shikigami',
    etiqueta: 'Shikigami',
    texto:
      'No son espíritus malditos: se crean canalizando energía maldita a través de un medio. No tienen la debilidad a la TMI y solo pueden ser comandados una vez por turno, sea cual sea la economía de acciones.',
  },
];
