// Virtudes y recompensas del manual, contadas con palabras propias.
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
  v('confianza', 'Confianza', 'Confidence', ['int', 'sab', 'car'], 'Ganas competencia en una salvación de Inteligencia, Sabiduría o Carisma.', { salvacion: ['int', 'sab', 'car'] }),
  v('mano-dura', 'Mano dura', 'Dour-handed', ['fue'], '+1 al daño con armas que usen Fuerza.', { danioFuerza: 1 }),
  v('robustez', 'Robustez', 'Hardiness', ['con'], '+1 punto de golpe máximo por nivel.', { vidaPorNivel: 1 }),
  v('maestria', 'Maestría', 'Mastery', TODAS, 'Aprendes una habilidad, herramienta o arma, y duplicas tu competencia en una que ya tengas.', { habilidad: { n: 1, de: null }, pericia: 1 }),
  v('agilidad', 'Agilidad', 'Nimbleness', ['des'], '+1 a la CA mientras no estés incapacitado.', { ca: 1 }),
  { clave: 'proeza', etiqueta: 'Proeza', nombre: 'Prowess', aumento: { n: 2, de: TODAS, repetir: true }, texto: 'Sube 2 una característica, o 1 dos distintas.', repetible: true },
];

export const VIRTUDES_CULTURALES = {
  bardidos: [
    v('matadragones', 'Matadragones', 'Dragon-slayer', ['fue', 'des'], 'Ventaja al atacar a criaturas Grandes o mayores.'),
    v('amigo-enanos', 'Amigo de los enanos', 'Dwarf-friend', ['car'], 'Doble competencia en Persuasión y ventaja con enanos. +1 a la Comunidad. A 5 pies de un enano aliado, gasta 1 de Comunidad para dar desventaja a un ataque contra uno de los dos.', { doble: ['persuasion'], comunidad: 1 }),
    v('tiro-feroz', 'Tiro feroz', 'Fierce Shot', ['fue', 'des'], 'Tus armas a distancia usan Fuerza o Destreza. Si te mueves la mitad o menos y aciertas, una acción adicional suma 1d4 al daño.', { distanciaConFuerza: true }),
    v('gran-destino', 'Un gran destino', 'High Destiny', ['con'], 'Ventaja en las salvaciones de muerte. Al estabilizarte recuperas 1 punto de golpe.'),
    v('corazon-firme', 'Corazón firme', 'Stout-hearted', ['sab', 'car'], 'Ventaja en salvaciones de Carisma. Solo los no muertos pueden asustarte.', { ventajaSalvacion: ['car'] }),
    v('lengua-pajaros', 'La lengua de los pájaros', 'Language of Birds', ['int', 'sab'], 'Hablas con las aves y logras éxitos mágicos al tratar con ellas. Al aire libre, te das ventaja en una prueba, ataque o salvación.', { usos: POR_COMPETENCIA }),
  ],
  enanos: [
    v('baruk-khazad', '¡Baruk Khazâd!', 'Baruk Khazâd!', ['fue', 'car'], 'Como acción adicional, un enemigo a 30 pies que falle queda asustado hasta el final de tu próximo turno y atacarlo tiene ventaja.', { usos: UNA_CORTO, accion: 'Acción adicional' }),
    v('hechizos-rotos', 'Hechizos rotos', 'Broken Spells', TODAS, 'Elige tres habilidades o herramientas que domines: puedes lograr con ellas éxitos mágicos.', { usos: POR_COMPETENCIA }),
    v('oscuro-para-oscuros', 'Lo oscuro para asuntos oscuros', 'Dark for Dark Business', ['sab'], 'La luz tenue no te dificulta la Percepción. A oscuras o bajo tierra, te das ventaja en una prueba, ataque o salvación.', { usos: POR_COMPETENCIA }),
    v('camino-durin', 'El camino de Durin', 'Durin’s Way', ['des', 'con'], 'Con media cobertura o más, +1 a la CA y a las salvaciones de Destreza. Que no los veas no da ventaja a quienes te atacan.'),
    v('duro-piedra', 'Duro como la piedra', 'Stone-hard', ['con'], 'Al caer a 0 puntos de golpe, te quedas en 1.', { usos: UNA_CORTO }),
    v('espiritu-indomito', 'Espíritu indómito', 'Untameable Spirit', ['int', 'sab'], 'No te pueden hechizar y tienes ventaja en salvaciones de Inteligencia.', { ventajaSalvacion: ['int'] }),
  ],
  elfos: [
    v('contra-invisible', 'Contra lo invisible', 'Against the Unseen', ['sab', 'car'], 'Ventaja en salvaciones de Carisma, y los no muertos no te asustan.', { ventajaSalvacion: ['car'] }),
    v('tiro-letal', 'Tiro letal', 'Deadly Archery', ['des'], 'Como acción adicional, si no te has movido, ventaja en tu próximo disparo; ese turno ya no te mueves.', { accion: 'Acción adicional' }),
    v('invocacion-estrella', 'La invocación de la estrella', 'Elbereth Gilthoniel!', ['int', 'sab', 'car'], 'Si no estás abatido, te das ventaja en una prueba, ataque o salvación.', { usos: POR_COMPETENCIA }),
    v('espiritu-elfico', 'Espíritu élfico', 'Elvish Spirit', ['con'], 'Medita 4 horas para recuperar todos los puntos de golpe y un nivel de agotamiento. No a menos de 24 horas de otro descanso largo.', { usos: { de: 1, descanso: 'largo' } }),
    v('fulgor-ira', 'Fulgor de ira', 'Gleam of Wrath', ['fue', 'des'], 'Como acción adicional, tu arma cuerpo a cuerpo brilla como el sol hasta tu próximo turno y hace daño radiante; en un crítico, un dado más.', { accion: 'Acción adicional' }),
    v('memoria-antigua', 'Memoria de días antiguos', 'Memory of Ancient Days', ['int', 'sab'], 'Sumas tu Inteligencia (mínimo 1) a Explorar y a marcar la ruta. En Eriador, los sucesos del viaje cuentan como en una tierra más amable.', { suma: { explorar: 'int' } }),
  ],
  hobbits: [
    v('arte-desaparecer', 'El arte de desaparecer', 'Art of Disappearing', ['des'], 'Doble competencia en Sigilo, y te escondes aunque apenas haya con qué taparse.', { doble: ['sigilo'] }),
    v('valiente-apuros', 'Valiente en los apuros', 'Brave at a Pinch', TODAS, 'Ganas inspiración al sufrir un estado o agotamiento, o al bajar de la mitad de tus puntos de golpe.'),
    v('gente-menuda', 'Gente menuda', 'Small Folk', ['des'], 'Las criaturas Medianas o mayores no pueden tener ventaja contra ti ni hacerte ataques de oportunidad.'),
    v('buena-punteria', 'Buena puntería', 'Sure at the Mark', ['des'], 'Dominas lo que lances, con Fuerza o Destreza. Como acción adicional, ventaja en tu próximo tiro a cambio de quedarte sin reacciones.', { accion: 'Acción adicional', distanciaConFuerza: true }),
    v('tres-compania', 'Tres son compañía', 'Three is Company', ['car'], '+1 a la Comunidad. Cuando gastas Comunidad, hasta el doble de tu competencia en compañeros gana inspiración.', { comunidad: 1 }),
    v('raices-viejas', 'Duro como raíz vieja', 'Tough as Old Tree-roots', ['con'], 'Tus dados de golpe curan siempre el máximo.', { dadosAlMaximo: true }),
  ],
  bree: [
    v('poni-bree', 'Un poni de Bree', 'Bree-pony', ['sab'], 'Tu poni usa y suma tu competencia, tiene tantos dados de golpe como tu nivel y te obedece. Si lo pierdes, tendrás otro en Yule.'),
    v('desafio-bree', 'Aún en pie', 'Defiance', ['con'], 'Como acción adicional, gasta un dado de golpe para curarte.', { accion: 'Acción adicional' }),
    v('valor-desesperado', 'Valor desesperado', 'Desperate Courage', TODAS, 'Ganas inspiración cada vez que recibes Sombra.'),
    v('amable-familiar', 'Cara conocida', 'Friendly and Familiar', ['car'], '+1 a la Comunidad, doble competencia en Perspicacia y ventaja al persuadir a enanos, elfos, hobbits y casi todos los hombres.', { doble: ['perspicacia'], comunidad: 1 }),
    v('noticias-bree', 'Noticias de Bree', 'Strange as News from Bree', ['int', 'sab'], 'Competencia en Investigación, o el doble. En cada fase de Comunidad te enteras de un rumor.', { odoble: ['investigacion'] }),
    v('arte-fumar', 'El arte de fumar', 'Art of Smoking', ['int', 'sab', 'car'], 'Doble competencia con la pipa, y ganas inspiración fumando más de una vez al día.', { usos: POR_COMPETENCIA }),
  ],
  montaraces: [
    v('aguante-montaraz', 'Aguante de montaraz', 'Endurance of the Ranger', ['con'], 'Ventaja en salvaciones de Constitución.', { ventajaSalvacion: ['con'] }),
    v('prevision', 'La previsión de los suyos', 'Foresight of their Kindred', ['sab'], 'Repite un d20 que veas tirar, o tira otro en un suceso del viaje.', { usos: { de: 'sab', descanso: 'largo' } }),
    v('heredero-arnor', 'Heredero de Arnor', 'Heir of Arnor', TODAS, 'Tienes un objeto maravilloso o un arma famosa con una mejora, a la que caben dos recompensas más.'),
    v('realeza-revelada', 'Realeza revelada', 'Royalty Revealed', ['fue', 'car'], 'Como acción adicional, hasta el doble de tu competencia en aliados a 30 pies gana puntos de golpe temporales, ataca con ventaja y no se asusta hasta el final de tu próximo turno.', { usos: UNA_CORTO, accion: 'Acción adicional' }),
    v('fuerza-voluntad', 'Fuerza de voluntad', 'Strength of Will', ['sab', 'car'], 'Ventaja en salvaciones de Carisma, a las que además sumas tu Sabiduría (mínimo 1).', { ventajaSalvacion: ['car'], sumaSalvacion: { car: 'sab' } }),
    v('sendas-salvajes', 'Las sendas salvajes', 'Ways of the Wild', ['sab'], 'Puedes hacer varios papeles en el viaje sin penalización. Competencia (o doble) en Explorar, Cazar o Viajar, y éxitos mágicos en pruebas de Sabiduría que domines.', { habilidad: { n: 1, de: ['explorar', 'cazar', 'viajar'] }, usos: POR_COMPETENCIA }),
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
  { clave: 'ajustada', etiqueta: 'Ajustada', nombre: 'Close-fitting', a: ['armadura'], texto: 'Los críticos contra ti son golpes normales.' },
  { clave: 'obra-astuta', etiqueta: 'Obra maestra', nombre: 'Cunning-make', a: ['armadura', 'escudo'], texto: 'Pesa la mitad y no da desventaja en las salvaciones de fatiga.' },
  { clave: 'terrible', etiqueta: 'Terrible', nombre: 'Fell', a: ['arma'], texto: 'En un crítico, tira dos dados de daño más del arma.', dadosCritico: 2 },
  { clave: 'dolorosa', etiqueta: 'Dolorosa', nombre: 'Grievous', a: ['arma'], texto: '+1 al daño.', danio: 1 },
  { clave: 'afilada', etiqueta: 'Afilada', nombre: 'Keen', a: ['arma'], texto: 'Es crítico con 19 o 20.', critico: 19 },
  { clave: 'reforzada', etiqueta: 'Reforzado', nombre: 'Reinforced', a: ['escudo'], texto: '+1 a la CA.', ca: 1 },
];
export const RECOMPENSA_POR_CLAVE = Object.fromEntries(RECOMPENSAS.map((x) => [x.clave, x]));
