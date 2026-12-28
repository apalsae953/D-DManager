// Los adversarios del manual: cifras del libro, redacción propia.
//   car: fue, des, con, int, sab, car.  bono: el de competencia.
//   rasgos: claves de RASGOS_CRIATURA, o [clave, dato] si llevan una cifra.
//   ataques: [nombre, bono, daño, tipo, alcance, texto].  acciones: [nombre, texto].

export const RASGOS_CRIATURA = {
  'odio-temerario': ['Odio temerario', 'Reckless Hate', () => 'Al empezar su turno puede atacar cuerpo a cuerpo con ventaja; hasta el siguiente, atacarle también la tiene.'],
  pandilla: ['En pandilla', 'Gang Tactics', () => 'Tiene ventaja contra quien tenga a otro de los suyos a 5 pies.'],
  emboscador: ['Emboscador', 'Ambusher', () => 'En la primera ronda, ventaja contra quien haya sorprendido.'],
  sorpresa: ['Ataque por sorpresa', 'Surprise Attack', () => 'En la primera ronda, +2d6 de daño a quien haya sorprendido.'],
  agresivo: ['Agresivo', 'Aggressive', () => 'Como acción adicional, avanza su velocidad hacia un enemigo que vea.'],
  'fuerza-horrible': ['Fuerza horrible', 'Horrible Strength', () => 'Sus armas cuerpo a cuerpo hacen un dado más de daño (ya contado).'],
  sol: ['Teme al sol', 'Sunlight Sensitivity', () => 'A la luz del sol tiene desventaja al atacar y en la Percepción por la vista.'],
  'sol-debil': ['Se apaga al sol', 'Sunlight Weakness', () => 'A la luz del sol tiene desventaja en ataques, pruebas y salvaciones.'],
  'sol-piedra': ['El sol lo hace piedra', 'Sunlight Curse', () => 'Si termina su turno a la luz del sol, queda petrificado.'],
  dureza: ['Dureza espantosa', 'Hideous Toughness', (n) => `Una vez por descanso corto: si un golpe de ${n} o menos lo dejaría a 0, se queda en 1.`],
  huidizo: ['Huidizo', 'Nimble Escape', () => 'Se destraba o se esconde como acción adicional.'],
  furtivo: ['Ataque furtivo', 'Sneak Attack', (d) => `Una vez por turno, +${d} de daño con ventaja o con un aliado junto al objetivo.`],
  olfato: ['Buen olfato', 'Keen Smell', () => 'Ventaja en la Percepción por el olfato.'],
  sentidos: ['Oído y olfato finos', 'Keen Hearing and Smell', () => 'Ventaja en la Percepción por el oído o el olfato.'],
  manada: ['En manada', 'Pack Tactics', () => 'Tiene ventaja contra quien tenga a otro de los suyos a 5 pies.'],
  fuego: ['Miedo al fuego', 'Fear of Fire', () => 'Si recibe daño de fuego o radiante, salva con Carisma (Intimidación) CD 10 + el daño o queda asustado.'],
  'sin-muerte': ['No muere', 'Deathless', () => 'Al llegar a 0 salva con Constitución CD 5 + el daño para quedarse en 1. No si fue radiante, un crítico o un arma hechizada contra los no muertos.'],
};
const GRITO = ['Grito de triunfo', 'Una vez al día: los suyos a 30 pies que elija tienen ventaja en ataques y salvaciones hasta su próximo turno, y él ataca otra vez como acción adicional.'];
const PARAR = ['Parar', 'Reacción: +2 a la CA contra un ataque cuerpo a cuerpo que vea.'];
const temor = (cd, puntos, mas) => ['Infundir miedo', `Quien elija a 60 pies y lo perciba gana ${puntos} de Sombra por Temor (Carisma CD ${cd}; ${mas} si falla por 5 o más).`];

const FIJOS = { velocidad: '30 pies', tamano: 'Mediano' };
const a = (clave, etiqueta, nombre, grupo, datos) => ({ clave, etiqueta, nombre, grupo, ...FIJOS, ...datos });

export const GRUPOS_ADVERSARIO = [
  { clave: 'hombres', etiqueta: 'Hombres malvados', nombre: 'Evil Men', texto: 'Bandidos, espías y sureños al servicio de quien paga.' },
  { clave: 'orcos', etiqueta: 'Orcos', nombre: 'Orcs', texto: 'Tropa, arqueros y caudillos. Odian la luz del día.' },
  { clave: 'trols', etiqueta: 'Trols', nombre: 'Trolls', texto: 'Grandes, lentos de cabeza y muy difíciles de tumbar.' },
  { clave: 'no-muertos', etiqueta: 'No muertos', nombre: 'Undead', texto: 'Lo que no descansa en túmulos, marjales y torres vacías.' },
  { clave: 'lobos', etiqueta: 'Lobos del yermo', nombre: 'Wolves of the Wild', texto: 'Cazan en manada y temen el fuego.' },
  { clave: 'nombrados', etiqueta: 'Con nombre propio', nombre: 'Named', texto: 'Gente y criaturas de sitios concretos de Eriador. No todos son enemigos.' },
];

const SENTIDO_OSCURO = 'visión en la oscuridad 60 pies';
export const ADVERSARIOS = [
  a('incursor-sureno', 'Incursor sureño', 'Southerner Raider', 'hombres', {
    ca: 14, vida: 16, dados: '3d8+3', car: [14, 11, 12, 9, 11, 9], desafio: '1/4', px: 50, bono: 2, habilidades: 'Intimidación +1', percepcion: 10,
    rasgos: ['odio-temerario'],
    ataques: [['Hacha', 4, '1d6+2', 'cortante', '5 pies', '1d8+2 a dos manos'], ['Lanza', 4, '1d6+2', 'perforante', '5 pies o 20/60', '1d8+2 a dos manos']],
    texto: 'Jinete a sueldo venido de lejos. Cobra por asustar y le gusta su oficio.',
  }),
  a('campeon-sureno', 'Campeón sureño', 'Southerner Champion', 'hombres', {
    ca: 17, vida: 58, dados: '9d8+18', car: [16, 13, 14, 9, 11, 13], desafio: '2', px: 450, bono: 2, habilidades: 'Intimidación +3', percepcion: 10, golpes: 2,
    rasgos: ['odio-temerario'],
    ataques: [['Hacha de batalla', 5, '1d8+3', 'cortante', '5 pies', '1d10+3 a dos manos'], ['Lanza', 5, '1d6+3', 'perforante', '5 pies o 20/60', '1d8+3 a dos manos']],
    texto: 'Veterano con armadura buena y nombre conocido. Los demás pelean mejor cuando los mira.',
  }),
  a('salteador', 'Matón de camino', 'Footpad', 'hombres', {
    ca: 11, vida: 11, dados: '2d8+2', car: [13, 11, 12, 10, 10, 10], desafio: '1/8', px: 25, bono: 2, percepcion: 10,
    rasgos: ['pandilla'],
    ataques: [['Garrote', 3, '1d8+1', 'contundente', '5 pies'], ['Daga', 3, '1d4+1', 'perforante', '5 pies o 20/60']],
    texto: 'Valiente de cinco en cinco. Solo, da los buenos días.',
  }),
  a('jefe-matones', 'Jefe de matones', 'Ruffian Leader', 'hombres', {
    ca: 11, vida: 32, dados: '5d8+10', car: [15, 11, 14, 10, 10, 11], desafio: '1/2', px: 100, bono: 2, percepcion: 10, golpes: 2,
    rasgos: ['pandilla'],
    ataques: [['Garrote', 4, '1d8+2', 'contundente', '5 pies'], ['Daga', 4, '1d4+2', 'perforante', '5 pies o 20/60']],
    acciones: [GRITO],
    texto: 'Manda porque es el más listo o el que pega más fuerte. A veces, las dos cosas.',
  }),
  a('bandolero', 'Bandolero', 'Highway Robber', 'hombres', {
    ca: 14, vida: 22, dados: '4d8+4', car: [12, 16, 12, 10, 11, 10], desafio: '1', px: 200, bono: 2, habilidades: 'Percepción +2, Sigilo +5', percepcion: 12, golpes: 2,
    rasgos: ['emboscador', 'sorpresa'],
    ataques: [['Espada corta', 5, '1d6+3', 'perforante', '5 pies'], ['Arco', 5, '1d6+3', 'perforante', '80/320']],
    texto: 'Vive del camino y conoce cada curva. La primera flecha avisa a los demás, no a ti.',
  }),

  a('gran-caudillo-orco', 'Caudillo gran orco', 'Great Orc Chief', 'orcos', {
    ca: 18, vida: 85, dados: '10d8+40', car: [18, 12, 18, 10, 12, 16], desafio: '4', px: 1100, bono: 2, habilidades: 'Perspicacia +3, Intimidación +5', percepcion: 11, sentidos: 'visión en la oscuridad 120 pies', golpes: 2,
    rasgos: ['agresivo', 'fuerza-horrible', 'sol'],
    ataques: [['Cimitarra pesada', 6, '2d8+4', 'cortante', '5 pies', '2d10+4 a dos manos'], ['Lanza', 6, '2d6+4', 'perforante', '5 pies o 20/60'], ['Golpe de escudo', 6, '2d4+4', 'contundente', '5 pies', 'Fuerza CD 15 o derribado']],
    acciones: [GRITO, PARAR, ['Que lo pague otro', 'Reacción: si le aciertan, cambia su sitio con un orco a 5 pies, que recibe el golpe.']],
    texto: 'Más alto que un hombre y con media tribu detrás. Si cae, el resto se piensa si seguir.',
  }),
  a('guardia-gran-orco', 'Guardia gran orco', 'Great Orc Bodyguard', 'orcos', {
    ca: 18, vida: 60, dados: '8d8+24', car: [16, 12, 16, 8, 10, 10], desafio: '3', px: 700, bono: 2, habilidades: 'Percepción +2', percepcion: 12, sentidos: 'visión en la oscuridad 120 pies', golpes: 2,
    rasgos: ['agresivo', ['dureza', 7], 'fuerza-horrible', 'sol'],
    ataques: [['Hacha de batalla', 5, '2d8+3', 'cortante', '5 pies', '2d10+3 a dos manos'], ['Lanza', 5, '2d6+3', 'perforante', '5 pies o 20/60']],
    texto: 'Elegido por grande y por callado. No se aparta del caudillo ni para dormir.',
  }),
  a('arquero-trasgo', 'Arquero trasgo', 'Goblin Archer', 'orcos', {
    tamano: 'Pequeño', ca: 13, vida: 9, dados: '2d6+2', car: [11, 14, 12, 10, 10, 8], desafio: '1/4', px: 50, bono: 2, habilidades: 'Percepción +2, Sigilo +6', percepcion: 12, sentidos: SENTIDO_OSCURO,
    rasgos: ['huidizo', ['furtivo', '1d6'], 'sol'],
    ataques: [['Cuchillo mellado', 4, '1d4+2', 'perforante', '5 pies'], ['Arco de cuerno', 4, '1d6+2', 'perforante', '80/320', 'Constitución CD 13 o envenenado 1 hora; si falla por 5, no se cura y salva contra la muerte con desventaja']],
    texto: 'Dispara, se ríe y ya está detrás de otra piedra.',
  }),
  a('cabecilla-orco', 'Cabecilla orco', 'Orc-chieftain', 'orcos', {
    ca: 17, vida: 39, dados: '6d8+12', car: [16, 14, 14, 10, 10, 12], desafio: '2', px: 450, bono: 2, habilidades: 'Intimidación +3', percepcion: 10, sentidos: SENTIDO_OSCURO, golpes: 2,
    rasgos: [['furtivo', '2d6'], 'sol'],
    ataques: [['Cimitarra', 5, '1d6+3', 'cortante', '5 pies'], ['Golpe de escudo', 5, '1d4+3', 'contundente', '5 pies', 'Fuerza CD 13 o derribado'], ['Lanza', 5, '1d6+3', 'perforante', '5 pies o 20/60']],
    acciones: [GRITO, PARAR],
    texto: 'Llegó arriba empujando a los que estaban delante, y lo cuenta con las cicatrices.',
  }),
  a('guardia-orco', 'Guardia orco', 'Orc Guard', 'orcos', {
    ca: 16, vida: 26, dados: '4d8+8', car: [15, 12, 14, 8, 10, 10], desafio: '1', px: 200, bono: 2, habilidades: 'Percepción +2', percepcion: 12, sentidos: SENTIDO_OSCURO, golpes: 2,
    rasgos: [['furtivo', '2d6'], 'sol'],
    ataques: [['Cimitarra', 4, '1d6+2', 'cortante', '5 pies'], ['Lanza', 4, '1d6+2', 'perforante', '5 pies o 20/60']],
    texto: 'Escudo grande, mirada aburrida y muy malas pulgas.',
  }),
  a('soldado-orco', 'Soldado orco', 'Orc Soldier', 'orcos', {
    ca: 15, vida: 11, dados: '2d8+2', car: [13, 14, 12, 9, 10, 9], desafio: '1/4', px: 50, bono: 2, percepcion: 10, sentidos: SENTIDO_OSCURO,
    rasgos: [['furtivo', '1d6'], 'sol'],
    ataques: [['Cimitarra', 4, '1d6+2', 'cortante', '5 pies'], ['Lanza', 3, '1d6+1', 'perforante', '5 pies o 20/60', '1d8+1 a dos manos']],
    texto: 'Ruidoso, desobediente y siempre con hambre. Donde hay uno hay veinte.',
  }),

  a('gran-trol-cavernas', 'Gran trol de las cavernas', 'Great Cave-troll', 'trols', {
    tamano: 'Grande', velocidad: '40 pies', ca: 14, vida: 105, dados: '10d10+50', car: [21, 8, 20, 5, 9, 7], desafio: '6', px: 2300, bono: 3, salvaciones: 'Fuerza +8, Constitución +8', habilidades: 'Intimidación +4', percepcion: 9, sentidos: SENTIDO_OSCURO, golpes: 2,
    resistencias: 'veneno; cortante, perforante y contundente de armas no mágicas', estados: 'envenenado',
    rasgos: [['dureza', 14]],
    ataques: [['Mordisco', 8, '2d6+5', 'perforante', '5 pies', 'solo uno por turno'], ['Manotazo', 8, '2d4+5', 'contundente', '10 pies', 'agarra a Medianos o menores (CD 16)']],
    acciones: [['Infundir miedo', 'En vez de morder: quien elija a 60 pies y lo perciba gana 2 de Sombra por Temor (Carisma CD 16; 3 si falla por 5 o más).']],
    texto: 'Escamas negras y dedos sin uñas. El suelo lo anuncia antes que la antorcha.',
  }),
  a('trol-rastrero', 'Trol rastrero', 'Cave-troll Slinker', 'trols', {
    tamano: 'Grande', velocidad: '40 pies', ca: 15, vida: 34, dados: '4d10+12', car: [17, 10, 16, 5, 9, 7], desafio: '3', px: 700, bono: 2, salvaciones: 'Fuerza +5, Constitución +5', habilidades: 'Sigilo +2', percepcion: 9, sentidos: SENTIDO_OSCURO, golpes: 2,
    resistencias: 'veneno; cortante, perforante y contundente de armas no mágicas', estados: 'envenenado',
    rasgos: [['dureza', 7], 'olfato'],
    ataques: [['Mordisco', 5, '2d4+3', 'perforante', '5 pies'], ['Garrote', 5, '2d8+3', 'contundente', '10 pies', 'Fuerza CD 15 o derribado']],
    texto: 'Más flaco y más callado que sus primos. Sigue el olor durante días.',
  }),
  a('trol-piedra', 'Trol de piedra ladrón', 'Stone-troll Robber', 'trols', {
    tamano: 'Grande', velocidad: '40 pies', ca: 14, vida: 57, dados: '6d10+24', car: [19, 8, 18, 7, 7, 7], desafio: '4', px: 1100, bono: 2, salvaciones: 'Fuerza +6, Constitución +6', percepcion: 8, sentidos: SENTIDO_OSCURO, golpes: 2,
    resistencias: 'veneno', estados: 'envenenado',
    rasgos: [['dureza', 7], 'sol-piedra'],
    ataques: [['Garrote', 6, '2d8+4', 'contundente', '10 pies', 'Fuerza CD 14 o derribado'], ['Manotazo', 6, '2d4+4', 'contundente', '5 pies', 'agarra a Medianos o menores (CD 14)']],
    texto: 'Habla, regatea y discute la receta. Mientras discuta, estás vivo.',
  }),
  a('trol-piedra-jefe', 'Trol de piedra jefe', 'Stone-troll Chief', 'trols', {
    tamano: 'Grande', velocidad: '40 pies', ca: 14, vida: 76, dados: '8d10+32', car: [20, 8, 18, 7, 7, 8], desafio: '5', px: 1800, bono: 3, salvaciones: 'Fuerza +8, Constitución +7', habilidades: 'Intimidación +5', percepcion: 8, sentidos: SENTIDO_OSCURO, golpes: 2,
    resistencias: 'veneno', estados: 'envenenado',
    rasgos: [['dureza', 14], 'sol-piedra'],
    ataques: [['Garrote', 8, '2d8+5', 'contundente', '10 pies', 'Fuerza CD 16 o derribado'], ['Manotazo', 8, '2d4+5', 'contundente', '5 pies', 'agarra a Medianos o menores (CD 16)']],
    acciones: [GRITO],
    texto: 'El que decide quién enciende el fuego y quién acaba encima.',
  }),

  a('tumulario', 'Tumulario', 'Barrow-wight', 'no-muertos', {
    ca: 15, vida: 45, dados: '6d8+18', car: [15, 10, 16, 10, 14, 16], desafio: '3', px: 700, bono: 2, habilidades: 'Intimidación +5, Sigilo +2', percepcion: 12, sentidos: 'visión verdadera 120 pies', golpes: 2,
    resistencias: 'frío, necrótico; cortante, perforante y contundente de armas no mágicas', inmunidades: 'veneno', estados: 'agotado, envenenado, hechizado',
    rasgos: ['sin-muerte', 'sol'],
    ataques: [['Espada larga', 4, '1d8+2', 'cortante', '5 pies', '1d10+2 a dos manos'], ['Toque helado', 4, '1d6+2', 'necrótico', '5 pies', 'Constitución CD 13 o 2d4 más']],
    acciones: [temor(13, 1, 2), ['Canto del túmulo', 'Quien elija a 30 pies y lo oiga gana 2 de Sombra por Hechicería (Inteligencia CD 13) y, si falla, duerme 1 minuto.']],
    texto: 'Una voz bajo la hierba, un anillo de luz pálida y mucho frío en las manos.',
  }),
  a('espectro-cruel', 'Espectro cruel', 'Fell Wraith', 'no-muertos', {
    velocidad: '0 pies, volar 30 (flota)', ca: 13, vida: 26, dados: '4d8+8', car: [1, 16, 14, 10, 12, 14], desafio: '1', px: 200, bono: 2, habilidades: 'Sigilo +7', percepcion: 11, sentidos: 'visión verdadera 120 pies',
    resistencias: 'armas que no estén hechizadas contra los no muertos', inmunidades: 'frío, necrótico, veneno', vulnerabilidades: 'radiante', estados: 'agarrado, agotado, apresado, derribado, envenenado, hechizado, paralizado, petrificado',
    rasgos: ['sin-muerte', 'sol-debil'],
    ataques: [['Espada', 5, '1d6+3', 'cortante', '5 pies', '1d8+3 a dos manos']],
    acciones: [temor(12, 1, 2)],
    texto: 'Un hueco con forma de persona. La espada, en cambio, es de verdad.',
  }),
  a('morador-marjal', 'Morador del marjal', 'Marsh-dweller', 'no-muertos', {
    ca: 12, vida: 22, dados: '4d8+4', car: [13, 15, 12, 7, 10, 6], desafio: '1/2', px: 100, bono: 2, habilidades: 'Sigilo +4', percepcion: 10, sentidos: SENTIDO_OSCURO,
    resistencias: 'necrótico', inmunidades: 'veneno', estados: 'agotado, envenenado',
    rasgos: ['sin-muerte', 'sol'],
    ataques: [['Mordisco', 4, '1d6+2', 'perforante', '5 pies'], ['Garras', 4, '1d4+2', 'cortante', '5 pies', 'agarra a Medianos o menores (CD 11)']],
    texto: 'Bajo el agua quieta hay una cara. Luego hay una mano.',
  }),

  a('lobo-salvaje', 'Lobo salvaje', 'Wild Wolf', 'lobos', {
    velocidad: '50 pies', ca: 13, vida: 16, dados: '3d8+3', car: [14, 14, 12, 5, 12, 7], desafio: '1/4', px: 50, bono: 2, habilidades: 'Percepción +5, Sigilo +4', percepcion: 15,
    rasgos: ['fuego', 'sentidos', 'manada'],
    ataques: [['Mordisco', 4, '1d6+2', 'perforante', '5 pies', 'Fuerza CD 12 o derribado']],
    texto: 'Más grande y más listo que un lobo corriente. Da vueltas a la hoguera, justo fuera de la luz.',
  }),
  a('jefe-manada', 'Jefe de la manada', 'Wolf-chieftain', 'lobos', {
    tamano: 'Grande', velocidad: '50 pies', ca: 14, vida: 37, dados: '5d10+10', car: [16, 14, 14, 7, 12, 8], desafio: '1', px: 200, bono: 2, habilidades: 'Intimidación +3, Percepción +5, Sigilo +4', percepcion: 15,
    rasgos: ['fuego', 'sentidos', 'manada'],
    ataques: [['Mordisco', 5, '2d6+3', 'perforante', '5 pies', 'Fuerza CD 13 o derribado']],
    texto: 'Gris, enorme y con mala memoria para el miedo.',
  }),
  a('sabueso-sauron', 'Sabueso de Sauron', 'Hound of Sauron', 'lobos', {
    tamano: 'Grande', velocidad: '50 pies', ca: 15, vida: 52, dados: '7d10+14', car: [18, 15, 15, 8, 12, 10], desafio: '4', px: 1100, bono: 2, habilidades: 'Intimidación +4, Percepción +5, Sigilo +4', percepcion: 15, golpes: 2,
    resistencias: 'cortante, perforante y contundente de armas no mágicas', estados: 'hechizado',
    rasgos: ['sentidos', 'manada'],
    ataques: [['Mordisco', 6, '2d6+4', 'perforante', '5 pies', 'Fuerza CD 14 o derribado'], ['Garras', 6, '2d4+4', 'cortante', '5 pies', 'agarra a Medianos o menores (CD 14)']],
    texto: 'Por la mañana no quedan ni los cuerpos. Alguien lo mandó, y ahora sabe dónde estáis.',
  }),

  // Con nombre propio: los que el manual pone en sitios concretos de Eriador.
  a('rey-tumulario', 'El Rey Tumulario', 'The Wight-king', 'nombrados', {
    ca: 17, vida: 68, dados: '8d8+32', car: [17, 10, 18, 12, 14, 18], desafio: '5', px: 1800, bono: 3, salvaciones: 'Constitución +7', habilidades: 'Intimidación +7, Sigilo +3', percepcion: 12, sentidos: 'visión verdadera 120 pies', golpes: 2,
    resistencias: 'frío, necrótico; cortante, perforante y contundente de armas no mágicas', inmunidades: 'veneno', estados: 'agotado, envenenado, hechizado',
    rasgos: ['sin-muerte', 'sol'],
    ataques: [['Espada larga', 6, '1d8+3', 'cortante', '5 pies', '1d10+3 a dos manos'], ['Toque helado', 6, '1d6+3', 'necrótico', '5 pies', 'en vez de un espadazo; Constitución CD 15 o 2d4 más']],
    acciones: [
      ['Más negro que lo negro', 'Acción adicional; vuelve con un 6 en 1d6. Una oscuridad de 30 pies de radio dura 1 minuto, dobla las esquinas y solo la vence la luz mágica.'],
      ['Infundir miedo', 'Antes de atacar, esto o el canto. Quien elija a 60 pies y lo perciba gana 2 de Sombra por Temor (Carisma CD 15) y, si falla, queda asustado 1 minuto; por 5 o más, 3 de Sombra y además aturdido. Se repite la salvación en cada turno.'],
      ['Canto del túmulo', 'Uno a 30 pies que lo oiga gana 3 de Sombra por Hechicería (Inteligencia CD 15) y, si falla, duerme 1 minuto; por 5 o más, no hay quien lo despierte. Al superarla queda aturdido un turno, salvo que sea por 5 o más.'],
    ],
    texto: 'El dueño del Gran Túmulo. Todo lo muerto que se mueve por las lomas le obedece.',
  }),
  a('burzgul', 'Búrzgul', 'Búrzgul', 'nombrados', {
    ca: 17, vida: 52, dados: '8d8+16', car: [16, 14, 14, 10, 10, 14], desafio: '3', px: 700, bono: 2, habilidades: 'Intimidación +4', percepcion: 10, sentidos: 'visión en la oscuridad 120 pies', golpes: 2,
    rasgos: [['furtivo', '3d6'], 'sol'],
    ataques: [['Cimitarra', 5, '1d6+3', 'cortante', '5 pies'], ['Golpe de escudo', 5, '1d4+3', 'contundente', '5 pies', 'Fuerza CD 13 o derribado'], ['Lanza', 5, '1d6+3', 'perforante', '5 pies o 20/60', '1d8+3 a dos manos']],
    acciones: [GRITO, PARAR],
    texto: 'Caudillo de una banda pequeña con amigos grandes: los lobos de las Hoyas Aullantes.',
  }),
  a('dama-elwen', 'La dama Elwen', 'Lady Elwen', 'nombrados', {
    velocidad: 'volar 35 pies (flota)', ca: 13, vida: 26, dados: '4d8+8', car: [2, 16, 15, 10, 13, 15], desafio: '2', px: 450, bono: 2, habilidades: 'Intimidación +4, Sigilo +7', percepcion: 12, sentidos: 'visión verdadera 120 pies', golpes: 2,
    vulnerabilidades: 'radiante', resistencias: 'cortante, perforante y contundente de armas sin hechizar contra los no muertos', inmunidades: 'frío, necrótico, veneno', estados: 'agotado, agarrado, apresado, derribado, envenenado, hechizado, paralizado, petrificado',
    rasgos: ['sin-muerte', 'sol-debil'],
    ataques: [['Espada', 5, '1d6+3', 'cortante', '5 pies', '1d8+3 a dos manos']],
    acciones: [['Infundir miedo', 'Antes de atacar: quien elija a 60 pies y la perciba gana 1 de Sombra por Temor (Carisma CD 12) y, si falla, queda asustado 1 minuto; por 5 o más, 2 de Sombra y además aturdido.']],
    texto: 'Sigue defendiendo un castillo que cayó hace mil años. Vuelve siempre, hasta que alguien rompe su maldición.',
  }),
  a('arin-beinion', 'Arin y Beinion', 'Arin and Beinion', 'nombrados', {
    ca: 14, vida: 52, dados: '8d8+16', velocidad: '35 pies', car: [16, 14, 14, 10, 14, 9], desafio: '2', px: 450, bono: 2, salvaciones: 'Constitución +4, Carisma +3', habilidades: 'Atletismo +5, Explorar +6, Cazar +6, Intimidación +1, Percepción +6, Sigilo +4, Viajar +6', percepcion: 16, golpes: 2,
    ataques: [['Espada larga', 5, '1d8+3', 'cortante', '5 pies', '1d10+3 a dos manos'], ['Lanza', 5, '1d6+3', 'perforante', '5 pies o 20/60', '1d8+3 a dos manos']],
    acciones: [['Fuerza de voluntad', 'Ventaja al salvar para no quedar asustados, y suman su Sabiduría.'], PARAR],
    texto: 'Dos montaraces, una ficha para cada uno. No son enemigos de nadie que respete las ruinas.',
  }),
  a('fitch-talltree', 'Fitch Talltree', 'Fitch Talltree', 'nombrados', {
    ca: 14, vida: 19, dados: '3d8+6', car: [12, 14, 14, 10, 16, 9], desafio: '1/2', px: 100, bono: 2, salvaciones: 'Carisma +1', habilidades: 'Cazar +7, Perspicacia +5, Intimidación +1, Naturaleza +4, Percepción +7', percepcion: 17, golpes: 2,
    ataques: [['Arco de Archet', 5, '1d6+3', 'perforante', '80/320'], ['Daga', 4, '1d4+2', 'perforante', '5 pies']],
    acciones: [['No se rinde', 'Como acción adicional, gasta un dado de golpe y se cura.']],
    texto: 'Mejor tenerlo al lado que enfrente, salvo que haya un trol: entonces no escucha a nadie.',
  }),
];
export const ADVERSARIO_POR_CLAVE = Object.fromEntries(ADVERSARIOS.map((x) => [x.clave, x]));

// Los Sin Nombre: se arman tirando en tablas (`motor/sinNombre.js`).
//   [desde, tamaño, ca, vida, dados, fue, des, con, desafío, px, competencia]
export const TAMANOS_SIN_NOMBRE = [
  [15, 'Enorme', 13, 105, '10d12+40', 19, 12, 18, 4, 1100, 2],
  [10, 'Enorme', 14, 138, '12d12+60', 21, 10, 20, 5, 1800, 3],
  [6, 'Enorme', 15, 175, '14d12+84', 23, 8, 22, 7, 2900, 3],
  [4, 'Enorme', 16, 216, '16d12+112', 25, 6, 24, 9, 5000, 4],
  [3, 'Gargantuesco', 17, 296, '16d20+128', 27, 4, 26, 13, 10000, 5],
  [2, 'Gargantuesco', 18, 351, '18d20+162', 29, 2, 28, 15, 13000, 5],
  [1, 'Gargantuesco', 19, 410, '20d20+200', 30, 1, 30, 17, 18000, 6],
];
export const ARMAS_SIN_NOMBRE = [
  { nombres: ['Coletazo', 'Tentáculos', 'Aplastamiento'], dados: ['3d4', '4d4'], tipo: 'contundente', alcance: ['15 pies', '20 pies'], texto: 'agarra y apresa' },
  { nombres: ['Pico', 'Mordisco', 'Cuernos'], dados: ['3d8', '4d8'], tipo: 'perforante', alcance: ['5 pies', '10 pies'], texto: 'Fuerza o derribado' },
  { nombres: ['Garras', 'Espolones', 'Colmillos'], dados: ['3d6', '4d6'], tipo: 'cortante', alcance: ['10 pies', '15 pies'], texto: 'agarra' },
];
// `cdf` va con Fuerza y `cdc` con Constitución: 8 + competencia + el modificador.
export const RASGOS_SIN_NOMBRE = [
  ['Dureza espantosa', 'Hideous Toughness', ({ desafio }) => `Una vez por descanso corto: si un golpe de ${desafio >= 17 ? 28 : desafio >= 11 ? 21 : 14} o menos lo dejaría a 0, se queda en 1.`],
  ['Hedor', 'Foul Reek', ({ cdc }) => `Quien empiece su turno a 5 pies salva con Constitución CD ${cdc} o queda envenenado hasta el siguiente. Si la supera, le da igual durante 1 hora.`],
  ['Fuerza horrible', 'Horrible Strength', () => 'Sus ataques hacen un dado más de daño (ya contado).', { dadoExtra: true }],
  ['Veneno', 'Poison', ({ cdc, gargantuesco }) => `Su ataque principal añade ${gargantuesco ? '4d4' : '3d4'} de veneno: Constitución CD ${cdc} o envenenado 1 hora; si falla por 5, no se cura y salva contra la muerte con desventaja.`],
  ['Más ataques', 'Multiattack', () => 'Ataca una vez más por turno (ya contado).', { golpes: 1 }],
  ['Rápido como serpiente', 'Snake-like Speed', () => 'Corre o se destraba como acción adicional.'],
  ['Infundir miedo', 'Strike Fear', ({ cdf, bono }) => `Quien elija a 120 pies y lo perciba gana ${Math.floor(bono / 2)} de Sombra por Temor (Carisma CD ${cdf}). Si falla, asustado 1 minuto; si falla por 5, gana ${bono} y queda además aturdido.`],
  ['Habitante de la oscuridad', 'Denizen of the Dark', () => 'Con poca luz o sin ella, ventaja en Sigilo y se esconde como acción adicional.'],
  ['Pellejo grueso', 'Thick Hide', () => 'Resiste el daño cortante, perforante y contundente de armas no mágicas.'],
  ['Regeneración', 'Regeneration', () => 'Recupera 10 puntos de golpe al empezar su turno, si le queda alguno.'],
];
// Pistas para describirlo. Son de esta web, no del manual.
export const PISTAS_SIN_NOMBRE = {
  nombre: ['Lo que escucha bajo el lago', 'La Hambrienta', 'El que cuenta los escalones', 'La sombra con raíces', 'Lo de debajo del pozo', 'La que no parpadea', 'El huésped del túnel', 'La campana sorda', 'Lo que respira en la veta', 'El vecino del abismo'],
  aspecto: ['Pálido como un pez de cueva, con demasiadas articulaciones.', 'Una masa de escamas húmedas que se pliega para caber por cualquier hueco.', 'Cubierto de limo viejo donde aún hay yelmos pegados.', 'Largo, sin ojos, con bocas que se abren por turnos.', 'Un lomo de piedra que resulta no ser de piedra.', 'Traslúcido: se le ve latir algo dentro.', 'Peludo de raíces, con un pico que castañetea.', 'Negro mate: la antorcha no le arranca ni un brillo.'],
  rastro: ['El agua del lugar sabe a hierro desde hace días.', 'Los murciélagos se marcharon de golpe y a pleno día.', 'Hay huesos ordenados por tamaño.', 'Alguien talló un aviso y no llegó a terminarlo.', 'El eco responde un poco antes de tiempo.', 'Hasta los orcos han tapiado ese pasadizo.', 'Las piedras están pulidas a la altura del pecho.', 'Hace calor donde debería helar.'],
};
