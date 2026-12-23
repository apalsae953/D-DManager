// Lo que da cada clase del manual de Jujutsu en cada nivel. Los rasgos de técnica
// innata (niveles 1, 3, 6, 11 y 18) no están aquí: salen de la propia técnica.
//
// Cada rasgo usa los campos de `RASGO_VACIO` (motor/propias.js), más:
// - `escalado`: lo que cambia más adelante, con su nivel.
// - `elige`: cuántas de sus `opciones` se tienen, como [nivel, cuántas], o 'puntos'
//   si cada opción cuesta puntos y hay tantos como niveles.
// - `si`: solo lo tiene quien ha elegido esa opción en otro rasgo.

const dado = (nivel, dados) => ({ nivel, dados });
const escalaD4 = [dado(5, '1d6'), dado(11, '1d8'), dado(17, '1d10')];
const escalaD6 = [dado(5, '1d8'), dado(11, '1d10'), dado(17, '1d12')];

const MEJORA = {
  clave: 'mejora', nombre: 'Ability Score Improvement', etiqueta: 'Mejora de característica o dote',
  texto: 'Sube una característica 2 puntos o dos características 1 punto cada una. Si lo prefieres, coge un dote en su lugar.',
};
const mejoras = (niveles, cambios) => niveles.map((nivel) => ({ ...MEJORA, ...cambios, clave: `mejora-${nivel}`, nivel }));

const DEFENSA_SIN_ARMADURA = {
  clave: 'defensa', nivel: 1, nombre: 'Unarmored Defense', etiqueta: 'Defensa sin armadura',
  texto: 'Sin armadura y sin escudo, tu CA es 10 + tu modificador de Destreza + tu modificador de Constitución.',
};

const destrezaDeCombate = (clase) => ({
  clave: 'combate', nivel: 1, nombre: 'Combat Prowess', etiqueta: 'Destreza en combate', dados: '1d6', tipoDados: 'de daño', escalado: escalaD6,
  texto: `Dominas los golpes sin armas y las armas de ${clase}: armas cuerpo a cuerpo que no sean a dos manos y armas improvisadas. Al usar una así no puedes aprovechar su propiedad sutil.\nPuedes tirar este dado en lugar del daño normal de tu golpe sin armas o de tu arma de ${clase}.\nSi en tu turno usas la acción de Atacar con un golpe sin armas o con una de esas armas, puedes dar un golpe sin armas o agarrar como acción adicional.`,
});

const ataqueAdicional = (nivel, veces) => ({
  clave: `ataque-${nivel}`, nivel, nombre: 'Extra Attack', etiqueta: 'Ataque adicional',
  texto: `Cuando usas la acción de Atacar en tu turno, atacas ${veces} veces en lugar de una.`,
});

const JUGGERNAUT = [
  destrezaDeCombate('Juggernaut'),
  DEFENSA_SIN_ARMADURA,
  {
    clave: 'concentracion', nivel: 2, nombre: 'Focus', etiqueta: 'Concentración', accion: 'Acción adicional', duracion: '1 minuto', turnos: 10, usos: 'comp',
    texto: 'Mientras dura, y sin armadura pesada:\n• Tienes ventaja en las pruebas y en las salvaciones de Fuerza.\n• Tienes resistencia al daño contundente, perforante y cortante.\n• Sumas tu bono de competencia al daño cuerpo a cuerpo con Fuerza.\nAcaba antes si caes inconsciente. También puedes terminarla tú con una acción adicional.',
    escalado: [{ nivel: 15, duracion: 'Hasta que quieras', turnos: 'siempre' }],
  },
  {
    clave: 'temerarios', nivel: 2, nombre: 'Reckless Blows', etiqueta: 'Golpes temerarios',
    texto: 'Al hacer tu primer ataque del turno puedes lanzarte sin pensar en defenderte: tienes ventaja en los ataques cuerpo a cuerpo con Fuerza de ese turno, y los ataques contra ti tienen ventaja hasta tu siguiente turno.',
  },
  ...mejoras([4, 8, 12, 16, 19]),
  ataqueAdicional(5, 'dos'),
  { clave: 'perseguidor', nivel: 5, nombre: 'Pursuer', etiqueta: 'Perseguidor', texto: 'Al entrar en Concentración, como parte de la misma acción adicional, puedes moverte hasta la mitad de tu velocidad hacia un enemigo.' },
  {
    clave: 'instintos', nivel: 7, nombre: 'Honed Instincts', etiqueta: 'Instintos afinados',
    texto: 'Tienes ventaja en las tiradas de iniciativa.\nSi te sorprenden al empezar el combate y no estás incapacitado, puedes actuar con normalidad en tu primer turno, pero solo si entras en Concentración antes de hacer nada más.',
  },
  {
    clave: 'brutales', nivel: 9, nombre: 'Brutal Blows', etiqueta: 'Golpes brutales',
    texto: 'En los críticos cuerpo a cuerpo tiras un dado de daño del arma más para calcular el daño adicional.',
    escalado: [{ nivel: 13, texto: 'Pasan a ser dos dados más.' }, { nivel: 17, texto: 'Pasan a ser tres dados más.' }],
  },
  {
    clave: 'en-pie', nivel: 10, nombre: 'Lock In', etiqueta: 'Sin rendirse',
    texto: 'Si caes a 0 puntos de golpe mientras estás en Concentración y no mueres del todo, puedes hacer una salvación de Constitución CD 10. Si la superas, te quedas con 1 punto de golpe.\nCada vez que lo usas después de la primera, la CD sube 5. Vuelve a 10 al terminar un descanso corto o largo.',
  },
  { clave: 'maldiciones', nivel: 14, nombre: 'Curse Resistance', etiqueta: 'Resistencia a maldiciones', texto: 'En Concentración también tienes resistencia al daño necrótico.' },
  { clave: 'sin-fin', nivel: 15, nombre: 'Endless Focus', etiqueta: 'Concentración sin fin', texto: 'Tu Concentración solo acaba si caes inconsciente o si decides terminarla.' },
  { clave: 'imparable', nivel: 20, nombre: 'Unstoppable', etiqueta: 'Imparable', texto: 'Tu Fuerza y tu Constitución aumentan 4 puntos. Ahora su máximo es 24.' },
];

const EXPLORADOR = [
  {
    clave: 'golpes', nivel: 1, nombre: 'Quick Strikes', etiqueta: 'Golpes rápidos', dados: '1d4', tipoDados: 'de daño', escalado: escalaD4,
    texto: 'Dominas los golpes sin armas y las armas de explorador: espadas cortas y armas sencillas cuerpo a cuerpo que no sean pesadas ni a dos manos.\n• Puedes usar Destreza en lugar de Fuerza en sus tiradas de ataque y de daño.\n• Puedes tirar este dado en lugar de su daño normal.\n• Si en tu turno usas la acción de Atacar con ellas, puedes dar un golpe sin armas como acción adicional.',
  },
  {
    clave: 'movimiento', nivel: 1, nombre: 'Unparalleled Movement', etiqueta: 'Movimiento sin igual',
    texto: 'Tu velocidad aumenta 10 pies (3 m).',
    escalado: [
      { nivel: 5, texto: 'El aumento pasa a 15 pies (4,5 m).' },
      { nivel: 9, texto: 'El aumento pasa a 20 pies (6 m), y durante tu turno puedes moverte por paredes y sobre líquidos sin caerte.' },
      { nivel: 13, texto: 'El aumento pasa a 25 pies (7,5 m).' },
      { nivel: 17, texto: 'El aumento pasa a 30 pies (9 m).' },
      { nivel: 20, texto: 'El aumento pasa a 35 pies (10,5 m).' },
    ],
  },
  { clave: 'veloz', nivel: 2, nombre: 'Swift Movement', etiqueta: 'Movimiento veloz', accion: 'Acción adicional', texto: 'Puedes Correr, Destrabarte o Esconderte como acción adicional.' },
  {
    clave: 'ojos', nivel: 2, nombre: 'Sharp Eyes', etiqueta: 'Ojos atentos', accion: 'Acción adicional',
    texto: 'Haces una prueba de Perspicacia contra la de Engaño de un rival. Si ganas, tienes ventaja en todas las tiradas contra él durante ese turno.',
  },
  ...mejoras([4, 8, 12, 16, 19]),
  { clave: 'aguila', nivel: 5, nombre: 'Eagle Eyes', etiqueta: 'Vista de águila', texto: 'Distingues detalles finos a una milla (1,6 km) y tienes ventaja en las pruebas de Percepción con la vista.' },
  ataqueAdicional(5, 'dos'),
  {
    clave: 'evasion', nivel: 7, nombre: 'Evasion', etiqueta: 'Evasión',
    texto: 'Cuando un efecto te deja hacer una salvación de Destreza para recibir solo la mitad del daño, no recibes nada si la superas y solo la mitad si la fallas.',
    escalado: [{ nivel: 15, texto: 'Eliges una segunda salvación que funciona igual.' }],
  },
  {
    clave: 'retirada', nivel: 10, nombre: 'Tactical Retreat', etiqueta: 'Retirada táctica', accion: 'Reacción',
    texto: 'Si un rival se mueve hasta quedar a 5 pies (1,5 m) de ti, puedes moverte hasta tu velocidad.',
    escalado: [{ nivel: 15, texto: 'Puedes moverte hasta el doble de tu velocidad.' }],
  },
  { clave: 'escanear', nivel: 13, nombre: 'Scanning Eyes', etiqueta: 'Ojos que escanean', texto: 'Al usar Ojos atentos también sabes los puntos débiles y las vulnerabilidades del rival, y sus ataques principales: el tipo de daño y la acción que más hace.' },
  { clave: 'sexto', nivel: 14, nombre: 'Sixth Sense', etiqueta: 'Sexto sentido', texto: 'Tienes ventaja en las salvaciones de Destreza y visión ciega hasta 30 pies (9 m).' },
  {
    clave: 'esquiva', nivel: 17, nombre: 'Swift Dodge', etiqueta: 'Esquiva veloz', accion: 'Reacción', usos: '3',
    texto: 'Cuando te acierta un ataque de alguien a quien ves, puedes ignorar el daño de ese ataque.\nTienes tantos usos como la mitad de tu bono de competencia, redondeando hacia arriba.',
  },
  { clave: 'inalcanzable', nivel: 20, nombre: 'Unfathomable Speed', etiqueta: 'Velocidad inconcebible', texto: 'Nadie puede seguirte con la mirada: tu movimiento es instantáneo y no provoca ataques de oportunidad.' },
];

const ESTRATEGA = [
  {
    clave: 'recuperacion', nivel: 1, nombre: 'Quick Recovery', etiqueta: 'Recuperación rápida', accion: 'Acción libre', usos: 'medio', efecto: 'energia',
    texto: 'Tienes una reserva de energía latente igual a la mitad de tu nivel, redondeando hacia arriba. Puedes sacar de ella cuando quieras: cada uso te devuelve 1 EM. Se rellena con un descanso largo.',
  },
  {
    clave: 'creatividad', nivel: 2, nombre: 'Technique Creativity', etiqueta: 'Creatividad técnica', elige: [[2, 2], [10, 3], [17, 4]],
    texto: 'Aprendes a retorcer tus técnicas. Eliges dos modificaciones, otra más en el nivel 10 y otra en el 17. Solo puedes usar una por técnica, salvo que diga lo contrario.',
    opciones: [
      { id: 'cuidadosa', nombre: 'Técnica cuidadosa', original: 'Careful Technique', texto: '1 EM. Si tu técnica obliga a hacer una salvación, eliges tantas criaturas como tu modificador de EM (mínimo una): la superan solas.' },
      { id: 'distante', nombre: 'Técnica distante', original: 'Distant Technique', texto: '1 EM. Duplicas el alcance de una técnica de 5 pies o más. Si era de toque, llega a 30 pies.' },
      { id: 'potenciada', nombre: 'Técnica potenciada', original: 'Empowered Technique', texto: '1 EM. Al tirar el daño repites tantos dados como tu modificador de EM (mínimo uno) y te quedas con lo nuevo. Se puede usar junto a otra modificación.' },
      { id: 'prolongada', nombre: 'Técnica prolongada', original: 'Extended Technique', texto: '1 EM. Duplicas la duración de una técnica de 1 minuto o más, hasta 24 horas como máximo.' },
      { id: 'intensificada', nombre: 'Técnica intensificada', original: 'Heightened Technique', texto: '3 EM. Un objetivo tiene desventaja en su primera salvación contra la técnica.' },
      { id: 'acelerada', nombre: 'Técnica acelerada', original: 'Quickened Technique', texto: '2 EM. Una técnica que cuesta 1 acción pasa a costar 1 acción adicional esta vez.' },
      { id: 'certera', nombre: 'Técnica certera', original: 'Seeking Technique', texto: '2 EM. Si fallas la tirada de ataque de una técnica, repites el d20 y te quedas con lo nuevo. Se puede usar junto a otra modificación.' },
      { id: 'sutil', nombre: 'Técnica sutil', original: 'Subtle Technique', texto: '1 EM. La lanzas sin gestos ni palabras.' },
      { id: 'transmutada', nombre: 'Técnica transmutada', original: 'Transmuted Technique', texto: '1 EM. Cambias su tipo de daño por otro de esta lista: ácido, frío, fuego, relámpago, veneno o trueno. El de partida también tiene que estar en ella.' },
      { id: 'gemela', nombre: 'Técnica gemela', original: 'Twinned Technique', texto: 'Tanta EM como cuesta la técnica (1 si es gratis). Una que solo afecta a una criatura, y no a ti, alcanza a una segunda que esté a su alcance.' },
    ],
  },
  ...mejoras([4, 6, 8, 10, 12, 16, 19]),
  { clave: 'restauracion', nivel: 15, nombre: 'Sorcerous Restoration', etiqueta: 'Restauración hechicera', texto: 'Con un descanso corto recuperas 4 EM.' },
  { clave: 'firma', nivel: 20, nombre: 'Signature Move', etiqueta: 'Movimiento insignia', texto: 'Eliges un rasgo que gaste EM y que no sea un dominio, una técnica máxima ni la técnica inversa: a partir de ahora lo usas sin gastar nada. Cuenta como si hubieras puesto la EM mínima.' },
];

const SHIKIGAMI = [
  {
    clave: 'companero', nivel: 1, nombre: 'Shikigami Companion', etiqueta: 'Shikigami compañero', accion: 'Acción', alcance: '30 pies', usos: '1', repetir: '3',
    texto: 'Das forma a tu energía maldita en un ser vivo que controlas, con el aspecto que quieras. Aparece en un espacio libre. Invocarlo es gratis una vez por descanso largo; las demás veces cuesta 3 EM.\nEs amistoso y obedece tus órdenes. Usa las cifras de su ficha, donde BC es tu bono de competencia.\nEn combate comparte tu iniciativa y actúa justo después de ti. Se mueve y usa su reacción por su cuenta, pero solo Esquiva, salvo que gastes una acción adicional en ordenarle otra cosa. Si estás incapacitado, hace lo que quiera.\nSe queda hasta que llega a 0 puntos de golpe, lo invocas otra vez o mueres. Lo que llevara encima se queda donde estaba.',
  },
  {
    clave: 'marciales', nivel: 1, nombre: 'Martial Arts', etiqueta: 'Artes marciales', dados: '1d4', tipoDados: 'de daño', escalado: escalaD4,
    texto: 'Dominas los golpes sin armas, las espadas cortas y las armas sencillas cuerpo a cuerpo que no sean pesadas ni a dos manos.\n• Puedes usar Destreza en lugar de Fuerza en sus tiradas de ataque y de daño.\n• Puedes tirar este dado en lugar de su daño normal.\n• Si en tu turno usas la acción de Atacar con ellas, puedes dar un golpe sin armas como acción adicional.',
  },
  { clave: 'compartida', nivel: 2, nombre: 'Shared Technique', etiqueta: 'Técnica compartida', texto: 'Los efectos y las acciones que te da tu técnica también los tiene tu shikigami compañero, menos las invocaciones. Gasta de tu EM.' },
  ...mejoras([4, 8, 12, 16, 19], { texto: 'Sube una característica 2 puntos o dos características 1 punto cada una, tanto tuyas como de tu shikigami compañero (máximo 20). Si lo prefieres, coge un dote en su lugar.' }),
  { clave: 'coordinado', nivel: 5, nombre: 'Coordinated Blow', etiqueta: 'Golpe coordinado', texto: 'Como parte de la acción de Atacar, puedes ordenar a tu compañero que se mueva y ataque a una criatura a su alcance, o que haga otra acción.' },
  {
    clave: 'mejorado', nivel: 7, nombre: 'Shikigami Improvement', etiqueta: 'Shikigami mejorado',
    texto: 'Tu compañero se hace más fuerte:\n• Puede flotar, con una velocidad igual a la que tiene andando.\n• Sus golpes hacen 1d6 más de daño necrótico.\n• Eliges si pasa a ser Mediano o si puede convertirse en cualquier arma, que hace 1d6 más de daño necrótico al acertar.',
  },
  {
    clave: 'unido', nivel: 10, nombre: 'United Front', etiqueta: 'Frente unido',
    texto: 'Una vez por turno, después de un ataque, tu compañero hace una de estas cosas si está a 5 pies de ti o del enemigo.',
    opciones: [
      { id: 'dano', nombre: 'Golpe de apoyo', dados: '1d8', tipoDados: 'necrótico', texto: 'El objetivo del ataque recibe este daño.' },
      { id: 'empuje', nombre: 'Empujón', salvaciones: ['fue'], texto: 'El objetivo hace la salvación. Si la falla, tu shikigami lo mueve hasta 15 pies en horizontal hacia donde elijas y queda derribado.' },
      { id: 'cobertura', nombre: 'Relevo', texto: 'Tu compañero te mueve 5 pies en horizontal hacia donde elijas y tienes cobertura media hasta el inicio de tu siguiente turno.' },
    ],
  },
  {
    clave: 'avanzado', nivel: 13, nombre: 'Advanced Shikigami', etiqueta: 'Shikigami avanzado',
    texto: 'Tu compañero crece otra vez:\n• Repartes 4 puntos entre sus características (máximo 20).\n• Sus golpes hacen otro 1d6 de daño necrótico, 2d6 en total.\n• Eliges si pasa a ser Grande o si puede convertirse en cualquier arma, que hace 2d6 más de daño necrótico.',
  },
  { clave: 'vinculo', nivel: 15, nombre: 'Close Bond', etiqueta: 'Vínculo estrecho', texto: 'Está en la tabla de la clase, pero el manual no explica qué hace. Habladlo en la mesa.' },
  {
    clave: 'huida', nivel: 17, nombre: 'Swift Escape', etiqueta: 'Huida veloz', accion: 'Reacción', usos: 'comp',
    texto: 'Cuando recibes daño, tu shikigami te rescata: tienes resistencia a ese daño y te lleva a un espacio libre que veas, dentro de su velocidad, donde apareces con él.',
  },
  { clave: 'perfecto', nivel: 20, nombre: 'Perfected Bond', etiqueta: 'Vínculo perfecto', texto: 'Ya no gastas ninguna acción en dar órdenes a tu compañero y podéis compartir los sentidos.' },
];

const APOYO = [
  {
    clave: 'cortina', nivel: 1, nombre: 'Curtain', etiqueta: 'Cortina', accion: 'Acción', costeCE: '5 o más', duracion: '10 minutos',
    texto: '«Surge de la oscuridad, más negra que la oscuridad. Purifica lo impuro».\nCubres 2165 pies a tu alrededor con una cúpula negra que convierte el cielo en noche y hace salir a los espíritus malditos. Por cada EM de más que gastes dura 1 minuto más.\nQuien no tiene energía maldita ni magia no ve nada de lo que pasa dentro: solo la vegetación que había. Las criaturas que ven el plano etéreo o tienen niveles de hechicero sí ven la media esfera negra.\nSus puntos de golpe son tu modificador de EM × tu nivel.',
    escalado: [{ nivel: 7, texto: 'Cortina mejorada: sus puntos de golpe son tu modificador de EM × 25.' }, { nivel: 13, texto: 'Cortina dominada: sus puntos de golpe son tu modificador de EM × 50.' }],
  },
  {
    clave: 'barrera', nivel: 2, nombre: 'Barrier Technique', etiqueta: 'Técnica de barrera', accion: 'Acción', costeCE: 'Hasta tu mod. de EM', duracion: 'Tantos minutos como tu mod. de EM',
    texto: 'Levantas desde ti una cúpula de 5 pies de radio y 10 de alto. Por cada EM gastada crece 10 pies de ancho y 10 de alto.\nTiene 10 puntos de golpe por EM gastada y es inmune al daño de veneno y psíquico.',
    escalado: [{ nivel: 9, texto: 'Barrera mejorada: tiene 20 puntos de golpe por EM gastada.' }, { nivel: 15, texto: 'Barrera dominada: resiste el daño que llega de fuera.' }],
  },
  ...mejoras([4, 8, 12, 14, 16, 19]),
  {
    clave: 'inversa', nivel: 5, nombre: 'Reverse Cursed Technique', etiqueta: 'Técnica Maldita Inversa',
    texto: 'Tienes la Técnica Maldita Inversa, y más fuerte de lo normal: usas 20 puntos de golpe de tu reserva por cada EM gastada en lugar de 10. Márcala como desbloqueada en Técnicas.\nEres competente en Medicina. Si ya lo eras, tienes pericia; si ya tenías pericia, ventaja. Cuando estabilizas a alguien con Medicina, recupera 1 punto de golpe.',
  },
  {
    clave: 'comprension', nivel: 10, nombre: 'Reverse Technique Understanding', etiqueta: 'Comprensión de la técnica inversa',
    texto: '• Puedes dar a una criatura que toques los beneficios de tu técnica inversa.\n• Puedes usarla una vez por turno como acción libre.\n• Tu reserva de curación se multiplica otra vez por tu modificador de EM.\n• Recuperas 30 puntos de golpe por EM en lugar de 20.\nAdemás, cuando dañas a una monstruosidad, a un muerto viviente o a un espíritu maldito con un golpe sin armas o un arma natural, puedes gastar EM para pasar puntos de tu reserva de curación a daño radiante.',
  },
  {
    clave: 'dominio-inversa', nivel: 17, nombre: 'Mastered Reverse Technique', etiqueta: 'Técnica inversa dominada',
    texto: '• Puedes usar tu técnica inversa dos veces por turno como acción libre.\n• Tu reserva de curación se duplica.\n• Recuperas 35 puntos de golpe por EM en lugar de 30.\nEl daño radiante que haces con ella a monstruosidades, muertos vivientes y espíritus malditos cuenta como si fueran vulnerables a él.',
  },
  { clave: 'permanentes', nivel: 20, nombre: 'Permanent Techniques', etiqueta: 'Técnicas permanentes', texto: 'Puedes mantener tus cortinas y barreras, pero no los dominios, hasta que las destruyan.' },
];

const GUERRERO = [
  destrezaDeCombate('Guerrero'),
  DEFENSA_SIN_ARMADURA,
  {
    clave: 'impavido', nivel: 2, nombre: 'Undaunted', etiqueta: 'Impávido', accion: 'Acción adicional', usos: '1', recupera: 'corto', dados: '1d10 + NIVEL', tipoDados: 'de curación',
    texto: 'Sigues en pie como si nada: recuperas estos puntos de golpe.',
    escalado: [{ nivel: 10, usos: '2', texto: 'Tienes un segundo uso.' }],
  },
  ...mejoras([4, 8, 12, 16, 19]),
  ataqueAdicional(5, 'dos'),
  { clave: 'preparado', nivel: 7, nombre: 'Battle Readiness', etiqueta: 'Listo para el combate', texto: 'Siempre estás alerta: tienes ventaja en las pruebas de iniciativa.' },
  {
    clave: 'imparable', nivel: 9, nombre: 'Unstoppable', etiqueta: 'Imparable', accion: 'Acción libre', usos: '1',
    texto: 'Puedes repetir una salvación que hayas fallado. Te quedas con la nueva tirada.',
    escalado: [{ nivel: 13, usos: '2', texto: 'Tienes dos usos entre descansos largos.' }],
  },
  ataqueAdicional(11, 'tres'),
  { clave: 'acero', nivel: 14, nombre: 'Steel Spirit', etiqueta: 'Espíritu de acero', texto: 'Tu dominio de la energía maldita te hace competente en todas las salvaciones.' },
  { clave: 'infalible', nivel: 15, nombre: 'Unerring Blows', etiqueta: 'Golpes certeros', texto: 'Una vez por turno, si fallas un ataque, puedes repetir la tirada.' },
  ataqueAdicional(17, 'cuatro'),
  ataqueAdicional(20, 'cinco'),
];

const FUERZA = 'Mejora de fuerza';
const VELOCIDAD = 'Mejora de velocidad';
const DUREZA = 'Mejora de resistencia';
const MENTE = 'Mejora mental';
const corporal = (id, grupo, puntos, nombre, original, requisito, texto) => ({ id, grupo, puntos, nombre, original, requisito, texto });

const RESTRICCION = [
  {
    clave: 'cuerpo', nivel: 1, nombre: 'Restrained Body', etiqueta: 'Cuerpo restringido',
    texto: '• Cuerpo sobrenatural: +2 en Fuerza, Destreza y Constitución. Tu límite de característica es 25 y sube 1 con cada nivel, hasta 40.\n• Resiliencia sobrenatural: sin armadura, tu CA es 10 + Constitución + Destreza.\n• Salud perfecta: ventaja en las salvaciones contra enfermedades y contra envenenado.\n• Visión sobrenatural: eres competente en Percepción, o tienes pericia si ya lo eras.\n• Cuerpo puro: no te queda ni rastro de energía mística. No puedes multiclasear ni aprender magia o energía maldita, y si tenías algo que las use, lo pierdes. No puedes hacer Flash Negro ni usar la técnica inversa.',
    escalado: [5, 9, 13, 17].map((nivel) => ({ nivel, texto: '+1 en Fuerza, Destreza y Constitución.' })),
  },
  {
    clave: 'movimiento', nivel: 1, nombre: 'Unarmored Movement', etiqueta: 'Movimiento sin armadura',
    texto: 'Sin armadura ni escudo, tu velocidad aumenta 20 pies (6 m). Durante tu turno puedes correr por paredes y sobre líquidos sin caerte.',
    escalado: [[4, 30], [7, 40], [10, 50], [13, 60], [16, 70], [19, 80]].map(([nivel, pies]) => ({ nivel, texto: `El aumento pasa a ${pies} pies.` })),
  },
  {
    clave: 'marciales', nivel: 1, nombre: 'Martial Arts', etiqueta: 'Artes marciales', dados: '1d6', tipoDados: 'de daño', escalado: escalaD6,
    texto: 'Dominas los golpes sin armas y las armas marciales.\n• Puedes usar Destreza en lugar de Fuerza en sus tiradas de ataque y de daño.\n• Puedes tirar este dado en lugar de su daño normal.\n• Si en tu turno usas la acción de Atacar con ellas, puedes dar un golpe sin armas o con arma como acción adicional.',
  },
  {
    clave: 'corporales', nivel: 2, nombre: 'Body Improvements', etiqueta: 'Mejoras corporales', elige: 'puntos',
    texto: 'Tienes tantos puntos de cuerpo como niveles y los gastas en mejoras. Una vez elegida, una mejora no se cambia.\nDe cada grupo puedes tener tantas como tu modificador: Fuerza para las de fuerza, Destreza para las de velocidad, Constitución para las de resistencia y Sabiduría para las mentales.',
    opciones: [
      corporal('poderio', FUERZA, 1, 'Poderío sobrehumano', 'Superhuman Might', 'Fuerza 15', 'Cuentas como de un tamaño más para agarrar, empujar, desarmar y para lo que puedes cargar, arrastrar o levantar.'),
      corporal('monstruoso', FUERZA, 1, 'Poderío monstruoso', 'Monstrous Might', 'Poderío sobrehumano, nivel 9, Fuerza 24', 'Cuentas como de dos tamaños más para lo mismo. Tu dado de artes marciales aumenta 1 dado, después de subirlo por nivel.'),
      corporal('divino', FUERZA, 1, 'Poderío divino', 'Godly Might', 'Poderío monstruoso, nivel 17, Fuerza 30', 'Cuentas como de tres tamaños más para lo mismo y tu dado de artes marciales aumenta otro dado. Haces el doble de daño a estructuras y objetos.'),
      corporal('destructora', FUERZA, 2, 'Fuerza destructora', 'Destructive Force', 'Poderío divino, nivel 20, Fuerza 40', 'Al acertar un ataque con arma usando Fuerza, compara la tirada con la CA de las criaturas que elijas a 20 pies del objetivo. A las que también acertaría les haces la mitad del daño, redondeando hacia abajo.'),
      corporal('salto', FUERZA, 1, 'Salto poderoso', 'Strong Leap', 'Fuerza 15', 'Triplicas la altura o la distancia de tus saltos.'),
      corporal('tecnica-fuerza', FUERZA, 2, 'Técnica de fuerza', 'Strength Technique', 'Fuerza 20, nivel 5', 'Coges 1 dote Físico cuyos requisitos cumplas. Se puede repetir, pero solo en los niveles 2, 5, 11 y 17.'),
      corporal('sonica', VELOCIDAD, 1, 'Velocidad sónica', 'Sonic Speed', 'Destreza 15', 'Tu velocidad se duplica y puedes Correr como acción adicional.'),
      corporal('vista', VELOCIDAD, 1, 'Velocidad de la vista', 'Sight Speed', 'Velocidad sónica, nivel 9, Destreza 24', 'Tu velocidad se duplica otra vez y los ataques de oportunidad contra ti tienen desventaja.'),
      corporal('luz', VELOCIDAD, 1, 'Velocidad de la luz', 'Light Speed', 'Velocidad de la vista, nivel 17, Destreza 30', 'Tu velocidad se duplica de nuevo. Nadie te ve moverte: no pueden reaccionar a tu movimiento salvo con visión ciega.'),
      corporal('supersonicos', VELOCIDAD, 1, 'Reflejos supersónicos', 'Supersonic Reflexes', 'Destreza 15', 'Tienes una reacción más por ronda. Puedes gastar una reacción para tener ventaja en una prueba de Destreza.'),
      corporal('rayo', VELOCIDAD, 2, 'Reflejos de rayo', 'Lightning Reflexes', 'Reflejos supersónicos, nivel 9, Destreza 24', 'Tienes otra reacción más por ronda. También puedes gastarla para tener ventaja en pruebas de Inteligencia, Sabiduría o Carisma: eliges una al coger la mejora y ya no se cambia.'),
      corporal('piel', DUREZA, 1, 'Piel endurecida', 'Hardened Skin', 'Constitución 15', '+2 puntos de golpe máximos por cada nivel que tengas y por cada nivel que ganes.'),
      corporal('hierro', DUREZA, 1, 'Piel de hierro', 'Iron Skin', 'Piel endurecida, nivel 9, Constitución 24', 'Otros +2 puntos de golpe máximos por nivel. Recibes 3 menos de daño contundente, perforante y cortante no mágico.'),
      corporal('adamantina', DUREZA, 2, 'Piel de adamantina', 'Adamantine Skin', 'Piel de hierro, nivel 17, Constitución 30', 'Sumas tu modificador de Constitución una vez más a tus puntos de golpe máximos por nivel, y la reducción de Piel de hierro vale contra todo el daño contundente, perforante y cortante.'),
      corporal('precog-menor', MENTE, 1, 'Precognición menor', 'Minor Precognition', '', '+5 a tu Percepción pasiva, y los ataques que no ves no tienen ventaja contra ti.'),
      corporal('precog', MENTE, 1, 'Precognición', 'Precognition', 'Precognición menor, nivel 9', 'No te pueden sorprender mientras estés consciente y tienes ventaja en las salvaciones de Destreza contra efectos que veas. No vale si estás cegado, ensordecido o incapacitado.'),
      corporal('precog-mayor', MENTE, 1, 'Precognición mayor', 'Major Precognition', 'Precognición, nivel 17', 'Una vez por ronda, cuando te atacan, puedes gastar tu reacción para que los ataques de esa criatura contra ti tengan desventaja hasta el inicio de tu siguiente turno. Además, una vez por ronda te das ventaja en una salvación.'),
      corporal('sentidos-menor', MENTE, 1, 'Sentidos mejorados menores', 'Minor Enhanced Senses', '', 'Tienes visión ciega a 10 pies, o 10 pies más si ya la tenías. Dentro de ella ves todo lo que no esté tras cobertura completa, aunque estés cegado o a oscuras, y también a quien sea invisible si no se esconde de ti.'),
      corporal('sentidos', MENTE, 1, 'Sentidos mejorados medios', 'Medium Enhanced Senses', 'Sentidos mejorados menores, nivel 9', 'Tu visión ciega aumenta 20 pies y tienes sentido de la vibración a 30 pies.'),
      corporal('sentidos-mayor', MENTE, 1, 'Sentidos mejorados mayores', 'Major Enhanced Senses', 'Sentidos mejorados medios, nivel 17', 'Tu visión ciega aumenta otros 60 pies y tu sentido de la vibración llega a 60. Tienes ventaja en Percepción con el oído.'),
    ],
  },
  {
    clave: 'estilo', nivel: 2, nombre: 'Fighting Style', etiqueta: 'Estilo de combate', elige: [[2, 1]],
    texto: 'Eliges una forma de pelear. En el nivel 14 mejora.',
    opciones: [
      { id: 'arqueria', nombre: 'Tiro con arco', original: 'Archery', texto: '+2 a las tiradas de ataque con armas a distancia. Desde el nivel 14, +3.' },
      { id: 'ciego', nombre: 'Combate a ciegas', original: 'Blind Fighting', texto: 'Visión ciega a 10 pies: dentro de ella ves todo lo que no esté tras cobertura completa, aunque estés cegado o a oscuras, y a quien sea invisible si no se esconde de ti. Desde el nivel 14, a 30 pies.' },
      { id: 'duelo', nombre: 'Duelo', original: 'Dueling', texto: 'Con un arma cuerpo a cuerpo en una mano y ninguna otra, +2 al daño. Desde el nivel 14, +3.' },
      { id: 'pesadas', nombre: 'Combate con armas grandes', original: 'Great Weapon Fighting', texto: 'Con un arma a dos manos o versátil cogida con las dos, repites los dados de daño que saquen 1 o 2 y te quedas con lo nuevo. Desde el nivel 14, también los 3.' },
      { id: 'agarre', nombre: 'Luchador', original: 'Grappler', texto: 'Al inicio de cada turno haces 1d4 de daño contundente a una criatura que tengas agarrada. Desde el nivel 14, 1d8.' },
      { id: 'intercepcion', nombre: 'Intercepción', original: 'Interception', texto: 'Reacción. Cuando aciertan a alguien a 5 pies de ti, reduces ese daño en 1d10 + tu bono de competencia. Necesitas un escudo o un arma. Desde el nivel 14, 1d12.' },
      { id: 'proteccion', nombre: 'Protección', original: 'Protection', texto: 'Reacción. Cuando atacan a alguien a 5 pies de ti, ese ataque tiene desventaja. Desde el nivel 14, a 10 pies.' },
      { id: 'dos-armas', nombre: 'Combate con dos armas', original: 'Two-Weapon Fighting', texto: 'Sumas tu modificador de característica al daño del segundo ataque. Desde el nivel 14, el modificador + 1.' },
      { id: 'tunel', nombre: 'Combate en túneles', original: 'Tunnel Fighter', texto: 'Acción adicional. Hasta tu siguiente turno haces ataques de oportunidad sin gastar la reacción, y puedes gastarla para atacar cuerpo a cuerpo a quien se mueva más de 5 pies dentro de tu alcance. Desde el nivel 14, esos ataques tienen +1 a atacar y al daño.' },
    ],
  },
  {
    clave: 'ideal', nivel: 3, nombre: 'Ideal', etiqueta: 'Ideal', elige: [[3, 1]],
    texto: 'Lo que has vivido te ha dado un ideal. Decide lo que ganas ahora y en los niveles 9, 13 y 17.',
    opciones: [
      { id: 'orgulloso', nombre: 'Orgulloso', original: 'Prideful', texto: 'Quieres demostrar que eres superior. Cazador de hechiceros:\n• Cuando una criatura a 5 pies usa una técnica maldita, puedes gastar tu reacción para atacarla cuerpo a cuerpo.\n• Quien esté concentrado en un conjuro o técnica tiene desventaja en la salvación para mantenerla si le haces daño.\n• Tienes ventaja en las salvaciones contra conjuros y técnicas de criaturas a 10 pies de ti.' },
      { id: 'vengativo', nombre: 'Vengativo', original: 'Vengeful', texto: 'Te hicieron daño y no lo olvidas. Ganas la Furia vengativa.' },
    ],
  },
  {
    clave: 'furia', nivel: 3, si: ['ideal', 'vengativo'], nombre: 'Vengeful Fury', etiqueta: 'Furia vengativa', accion: 'Acción adicional', duracion: '1 minuto', turnos: 10, usos: 'comp', recupera: 'corto',
    texto: 'Entras en furia si no llevas armadura pesada:\n• El daño contundente, perforante y cortante que recibes baja tanto como tu bono de competencia.\n• Tiras un dado de daño más en tus críticos cuerpo a cuerpo.\nAcaba antes si caes inconsciente o si terminas tu turno sin haber atacado a nadie hostil ni recibido daño desde el anterior. También puedes terminarla tú con una acción adicional.',
  },
  ...mejoras([4, 6, 8, 12, 16, 19], { texto: 'Sube una característica 3 puntos o tres características 1 punto cada una, sin pasar de tu límite. Si lo prefieres, coge un dote en su lugar.' }),
  ataqueAdicional(5, 'dos'),
  { clave: 'mejorado', nivel: 7, nombre: 'Improved Body', etiqueta: 'Cuerpo mejorado', texto: '+4 en Fuerza, Destreza y Constitución. Eres competente en las salvaciones de Destreza. Eres inmune a las enfermedades y a envenenado, y resistes el daño de veneno.' },
  {
    clave: 'resistente', nivel: 7, nombre: 'Resistant', etiqueta: 'Resistente', elige: [[7, 1], [14, 2], [20, 3]],
    texto: 'Cuando un efecto te deja hacer la salvación elegida para recibir solo la mitad del daño, no recibes nada si la superas y solo la mitad si la fallas. Eliges otra en el nivel 14 y otra en el 20.',
    opciones: [
      { id: 'fue', nombre: 'Músculo: Fuerza', original: 'Brawn' },
      { id: 'des', nombre: 'Evasión: Destreza', original: 'Evasion' },
      { id: 'con', nombre: 'Aguante: Constitución', original: 'Endurance' },
      { id: 'int', nombre: 'Discernimiento: Inteligencia', original: 'Discernment' },
      { id: 'sab', nombre: 'Intuición: Sabiduría', original: 'Intuition' },
      { id: 'car', nombre: 'Ego: Carisma', original: 'Ego' },
    ],
  },
  {
    clave: 'especialista', nivel: 9, nombre: 'Weapon Specialist', etiqueta: 'Especialista en armas',
    texto: 'En los críticos cuerpo a cuerpo tiras un dado de daño del arma más para calcular el daño adicional.',
    escalado: [{ nivel: 13, texto: 'Pasan a ser dos dados más.' }, { nivel: 17, texto: 'Pasan a ser tres dados más.' }],
  },
  {
    clave: 'impulso', nivel: 9, si: ['ideal', 'orgulloso'], nombre: "Fighter's Drive", etiqueta: 'Impulso de luchador', accion: 'Acción libre', usos: '1',
    texto: 'Vas más allá de tus límites: en tu turno haces una acción más.',
    escalado: [{ nivel: 18, usos: '2', texto: 'Dos usos por descanso largo, pero solo uno por turno.' }],
  },
  {
    clave: 'sangre', nivel: 9, si: ['ideal', 'vengativo'], nombre: 'Bloodlust', etiqueta: 'Sed de sangre', duracion: '1 minuto', turnos: 10, usos: 'comp',
    texto: 'Eliges a una criatura que veas y que te haya dañado a ti o a un aliado. Tus ataques con arma contra ella hacen crítico con un número menos, hacen un dado de daño más, y con cada crítico puedes derribarla.',
  },
  {
    clave: 'celestial', nivel: 10, nombre: 'Celestial Body', etiqueta: 'Cuerpo celestial',
    texto: 'El golpe seguro de un dominio no puede elegirte ni detectarte mientras estás dentro. Atraviesas libremente cualquier barrera mágica sin sufrir nada.\nNo vale contra los golpes seguros que afectan a objetos o a criaturas sin energía maldita, como el Santuario Malévolo.',
  },
  ataqueAdicional(11, 'tres'),
  { clave: 'puedo', nivel: 13, si: ['ideal', 'orgulloso'], nombre: 'All Things I can Handle', etiqueta: 'Nada que no pueda manejar', accion: 'Reacción', texto: 'Cuando eres objetivo del ataque o de la salvación de un conjuro o técnica, aprendes cómo funciona y te adaptas. A partir de entonces puedes gastar tu reacción para tener ventaja en la salvación o para que el ataque tenga desventaja.' },
  { clave: 'ira', nivel: 13, si: ['ideal', 'vengativo'], nombre: 'Immense Anger', etiqueta: 'Ira inmensa', texto: 'En furia, la reducción de daño contundente, perforante y cortante es del doble de tu bono de competencia, y tiras dos dados de daño más en los críticos cuerpo a cuerpo.' },
  { clave: 'estilo-mejorado', nivel: 14, nombre: 'Improved Fighting Style', etiqueta: 'Estilo de combate mejorado', texto: 'Tu estilo de combate pasa a su versión del nivel 14.' },
  {
    clave: 'semidios', nivel: 15, nombre: "Demigod's Figure", etiqueta: 'Figura de semidiós',
    texto: 'Aguantas la respiración el doble, tardas el doble en caer por asfixia y pasas el doble de tiempo sin comer ni beber. Necesitas el doble de niveles de agotamiento para sufrir cada penalización.\nTambién percibes el alma de los objetos cuando un rasgo lo pide.',
  },
  { clave: 'mono', nivel: 17, si: ['ideal', 'orgulloso'], nombre: 'You Lost to a Monkey', etiqueta: 'Has perdido contra un mono', texto: 'Una vez por ronda puedes decidir que un golpe que acierta sea crítico.\nCuando dejas a una criatura a 0 puntos de golpe, ganas tantos puntos de golpe temporales como tu nivel.' },
  { clave: 'sigue', nivel: 17, si: ['ideal', 'vengativo'], nombre: 'Follow Your Wrath', etiqueta: 'Sigue tu ira', texto: 'En furia, reduces además la mitad de tu nivel (hacia arriba) de cualquier tipo de daño, y tiras tres dados de daño más en los críticos cuerpo a cuerpo.' },
  ataqueAdicional(18, 'cuatro'),
  {
    clave: 'dios', nivel: 20, nombre: 'God of War', etiqueta: 'Dios de la guerra', usos: '1',
    texto: '+4 en Fuerza, Destreza y Constitución.\n• Triunfo inevitable: una vez por descanso largo, al llegar a 0 puntos de golpe puedes quedarte con 1. Además resistes todo el daño no mágico y eres inmune al contundente, cortante y perforante no mágico.\n• Maestría definitiva: eres competente en todas las salvaciones y tienes ventaja en las pruebas de Fuerza, Destreza y Constitución.\n• Vigor eterno: no te afecta la edad y eres inmune a lo que envejece con magia.',
  },
  ataqueAdicional(20, 'cinco'),
];

export const RASGOS_CLASE = {
  juggernaut: JUGGERNAUT,
  scout: EXPLORADOR,
  strategist: ESTRATEGA,
  'shikigami-user': SHIKIGAMI,
  'support-specialist': APOYO,
  warrior: GUERRERO,
  'heavenly-restriction': RESTRICCION,
};
