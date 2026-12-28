// Los adversarios, tal como están en el manual (capítulo 8 y los de los sitios de Eriador):
// mismos nombres, cifras y rasgos; la redacción en español es propia. El original en inglés
// va en `nombre`. Nada de lo que hay aquí es inventado: si algo no está en el libro, no va.
//   car: fue, des, con, int, sab, car.  bono: el de competencia.  pagina: la del manual.
//   rasgos: claves de RASGOS_CRIATURA, o [clave, dato] si llevan una cifra.
//   ataques: [nombre, bono, daño, tipo, alcance, texto].  acciones: [nombre, texto, original].
//   multi: cómo reparte sus ataques.  golpes: cuántos son.

const DOS_VECES = 'Dos ataques cuerpo a cuerpo, o uno cuerpo a cuerpo y otro a distancia.';
const SIN_MAGIA = 'cortante, perforante y contundente de armas no mágicas';

export const RASGOS_CRIATURA = {
  'odio-temerario': ['Odio temerario', 'Reckless Hate', () => 'Al empezar su turno puede ganar ventaja en todos sus ataques con armas cuerpo a cuerpo de ese turno; a cambio, atacarle a él tiene ventaja hasta que empiece su siguiente turno.'],
  pandilla: ['Tácticas de banda', 'Gang Tactics', () => 'Ventaja al atacar a una criatura si uno de sus aliados, que no esté incapacitado, está a 5 pies de ella.'],
  emboscador: ['Emboscador', 'Ambusher', () => 'En la primera ronda de combate, ventaja al atacar a cualquier criatura a la que haya sorprendido.'],
  sorpresa: ['Ataque por sorpresa', 'Surprise Attack', () => 'Si sorprende a una criatura y le acierta en la primera ronda, le hace 2d6 más de daño.'],
  agresivo: ['Agresivo', 'Aggressive', () => 'Como acción adicional, se mueve hasta su velocidad hacia una criatura hostil que vea.'],
  'fuerza-horrible': ['Fuerza horrible', 'Horrible Strength', () => 'Sus armas cuerpo a cuerpo hacen un dado más de su daño (ya contado).'],
  sol: ['Sensibilidad a la luz del sol', 'Sunlight Sensitivity', () => 'A la luz del sol tiene desventaja al atacar y en las pruebas de Sabiduría (Percepción) que dependan de la vista.'],
  'sol-debil': ['Debilidad a la luz del sol', 'Sunlight Weakness', () => 'A la luz del sol tiene desventaja en ataques, pruebas de característica y salvaciones.'],
  'sol-piedra': ['Maldición de la luz del sol', 'Sunlight Curse', () => 'Queda petrificado si termina su turno a la luz del sol.'],
  dureza: ['Dureza espantosa', 'Hideous Toughness', (n) => `Una vez por descanso corto o largo: si un daño de ${n} o menos lo dejaría a 0 puntos de golpe, se queda en 1.`],
  huidizo: ['Huida ágil', 'Nimble Escape', () => 'Puede destrabarse o esconderse como acción adicional en cada uno de sus turnos.'],
  furtivo: ['Ataque furtivo', 'Sneak Attack', (d) => `Una vez por turno, +${d} de daño si acierta con un arma y tenía ventaja, o si un aliado suyo no incapacitado está a 5 pies del objetivo y él no tiene desventaja.`],
  olfato: ['Olfato agudo', 'Keen Smell', () => 'Ventaja en las pruebas de Sabiduría (Percepción) que dependan del olfato.'],
  sentidos: ['Oído y olfato agudos', 'Keen Hearing and Smell', () => 'Ventaja en las pruebas de Sabiduría (Percepción) que dependan del oído o del olfato.'],
  manada: ['Tácticas de manada', 'Pack Tactics', () => 'Ventaja al atacar a una criatura si uno de sus aliados, que no esté incapacitado, está a 5 pies de ella.'],
  fuego: ['Miedo al fuego', 'Fear of Fire', () => 'Si recibe daño de fuego o radiante, hace una prueba de Carisma (Intimidación) de CD 10 + el daño recibido; si falla, queda asustado hasta el final de su siguiente turno.'],
  'sin-muerte': ['Inmortal', 'Deathless', () => 'Si un daño lo deja a 0 puntos de golpe, salva con Constitución de CD 5 + ese daño y, si la supera, se queda en 1. No puede si el daño es radiante, viene de un crítico o de un arma con hechizos para la Perdición de los no muertos.'],
  anfibio: ['Anfibio', 'Amphibious', () => 'Respira aire y agua.'],
};

const GRITO = ['Grito de triunfo', 'Una vez por descanso largo: las criaturas que elija a 30 pies y puedan oírle tienen ventaja en ataques y salvaciones hasta que empiece su siguiente turno. Después puede atacar una vez como acción adicional.', 'Yell of Triumph'];
const PARAR = ['Parar', 'Reacción: suma 2 a su CA contra un ataque cuerpo a cuerpo que le fuera a dar. Tiene que ver a quien ataca y empuñar un arma cuerpo a cuerpo.', 'Parry'];
const temor = (cd, puntos, mas, quien = 'él') => ['Infundir miedo', `Cada criatura que elija, no muertos aparte, a 60 pies y que se dé cuenta de su presencia gana ${puntos} de Sombra por Temor (Carisma CD ${cd} para resistir). Si falla, queda asustada 1 minuto; si falla por 5 o más, gana ${mas} de Sombra en vez de ${puntos} y además está aturdida mientras dure el miedo. Repite la salvación al final de cada turno; al superarla, no le afecta durante 24 horas el miedo de ${quien}.`, 'Strike Fear'];
const canto = (cd, puntos) => ['Canto del túmulo', `Una criatura a 30 pies que pueda oírle gana ${puntos} de Sombra por Hechicería (Inteligencia CD ${cd} para resistir). Si falla, cae inconsciente 1 minuto, hasta que reciba daño o alguien gaste una acción en despertarla; si falla por 5 o más, además queda paralizada y no se la puede despertar así. Si la supera, queda aturdida hasta el final del siguiente turno del cantor, salvo que la supere por 5 o más, y el canto no le afecta durante 24 horas.`, 'Wight Song'];
const derriba = (cd) => `si es Mediano o menor, Fuerza CD ${cd} o derribado`;
const agarra = (cd) => `si es Mediano o menor, queda agarrado (CD ${cd} para soltarse) y, si es Pequeño o menor, también apresado. Mientras lo tenga así, le ataca con ventaja y no puede golpear a otro de esta manera`;
const garras = (cd) => `si es Mediano o menor, queda agarrado (CD ${cd} para soltarse) y no puede usar las garras contra otro`;
const dosManos = (d) => `${d} a dos manos`;

const FIJOS = { velocidad: '30 pies', tamano: 'Mediano' };
const a = (clave, etiqueta, nombre, grupo, datos) => ({ clave, etiqueta, nombre, grupo, ...FIJOS, ...datos });

export const GRUPOS_ADVERSARIO = [
  { clave: 'hombres', etiqueta: 'Hombres malvados', nombre: 'Evil Men', texto: 'Bandidos, saqueadores y esclavistas de las Tierras Solitarias. No sirven a Sauron: se cruzan con los héroes por motivos propios.' },
  { clave: 'orcos', etiqueta: 'Orcos', nombre: 'Orcs', texto: 'Los crio el primer Poder Oscuro para sus guerras. Son fuertes, ágiles y odian a todo lo vivo, incluidos los suyos: riñen por nada, pero lo dejan en cuanto ven al enemigo.', regla: ['Odio (a un pueblo)', 'Hatred', 'Opcional, para cualquier orco. Una vez por descanso corto o largo, como acción adicional, gana ventaja al atacar a quien odia hasta que empiece su siguiente turno. Los de la Ciudad de los Trasgos odian a los enanos; los del Monte Gram, a los hobbits.'] },
  { clave: 'trols', etiqueta: 'Trols', nombre: 'Trolls', texto: 'Los hizo el Gran Enemigo en los Días Antiguos para sus guerras: fuertes, deformes, como a medio acabar. Al final de la Tercera Edad quedan varias razas.' },
  { clave: 'no-muertos', etiqueta: 'No muertos', nombre: 'Undead', texto: 'Rondan las tierras vacías de la antigua Arnor, los bosques oscuros y el agua quieta de las ciénagas. Cuesta mucho acabar con ellos y dan horror a quien los encuentra.' },
  { clave: 'lobos', etiqueta: 'Lobos de las Tierras Salvajes', nombre: 'Wolves of the Wild', texto: 'Han cruzado las Montañas Nubladas y ya se los encuentra por todo Eriador. Son tan ágiles que nadie logra mantener la distancia con ellos.' },
  { clave: 'nombrados', etiqueta: 'Con nombre propio', texto: 'Los que el manual pone en un sitio concreto de Eriador. No todos son enemigos.' },
];

const OSCURO = 'visión en la oscuridad 120 pies';
const HOMBRE = { tipo: 'Humanoide (hombre malvado)' };
const ORCO = { tipo: 'Humanoide (orco)', sentidos: OSCURO, idiomas: 'orco, oestron' };
const TROL = { tipo: 'Gigante', tamano: 'Grande', velocidad: '40 pies', armadura: 'armadura natural', sentidos: OSCURO, resistencias: `veneno; ${SIN_MAGIA}`, estados: 'envenenado' };
const LOBO = { tipo: 'Bestia', velocidad: '50 pies', armadura: 'armadura natural', sentidos: 'visión en la oscuridad 60 pies', percepcion: 15, percepcionNota: '20 por el oído o el olfato', idiomas: 'habla de los huargos' };
const SURENOS = 'Sureños hostiles';
const RUFIANES = 'Rufianes';
const GRANDES_ORCOS = 'Grandes orcos';
const DEL_NORTE = 'Orcos del Norte';
const DE_CAVERNA = 'Trols de las cavernas';
const DE_PIEDRA = 'Trols de piedra';

export const ADVERSARIOS = [
  a('incursor-sureno', 'Incursor sureño', 'Southerner Raider', 'hombres', {
    ...HOMBRE, familia: SURENOS, pagina: 149, idiomas: 'dunlendino, oestron',
    ca: 14, armadura: 'armadura de pieles, escudo', vida: 16, dados: '3d8+3', car: [14, 11, 12, 9, 11, 9], desafio: '1/4', px: 50, bono: 2, habilidades: 'Intimidación +1', percepcion: 10,
    rasgos: ['odio-temerario'],
    ataques: [['Hacha', 4, '1d6+2', 'cortante', '5 pies', dosManos('1d8+2')], ['Lanza', 4, '1d6+2', 'perforante', '5 pies o 20/60', dosManos('1d8+2')]],
    texto: 'Tras un invierno muy duro, hombres del Sur se juntan en partidas de guerra, saquean alguna granja apartada y se vuelven a la niebla de donde vinieron.',
  }),
  a('campeon-sureno', 'Campeón sureño', 'Southerner Champion', 'hombres', {
    ...HOMBRE, familia: SURENOS, pagina: 149, idiomas: 'dunlendino, oestron',
    ca: 17, armadura: 'armadura de escamas, escudo', vida: 58, dados: '9d8+18', car: [16, 13, 14, 9, 11, 13], desafio: '2', px: 450, bono: 2, habilidades: 'Intimidación +3', percepcion: 10, golpes: 2, multi: DOS_VECES,
    rasgos: ['odio-temerario'],
    ataques: [['Hacha de batalla', 5, '1d8+3', 'cortante', '5 pies', dosManos('1d10+3')], ['Lanza', 5, '1d6+3', 'perforante', '5 pies o 20/60', dosManos('1d8+3')]],
    texto: 'Puede ser un cabecilla de las Tierras Brunas, un señor de bandidos capaz de juntar un pequeño ejército o, simplemente, un saqueador muy cruel.',
  }),
  a('salteador', 'Salteador', 'Footpad', 'hombres', {
    ...HOMBRE, familia: RUFIANES, pagina: 149, idiomas: 'oestron',
    ca: 11, armadura: 'camisa de cuero', vida: 11, dados: '2d8+2', car: [13, 11, 12, 10, 10, 10], desafio: '1/8', px: 25, bono: 2, percepcion: 10,
    rasgos: ['pandilla'],
    ataques: [['Garrote grande', 3, '1d8+1', 'contundente', '5 pies'], ['Daga', 3, '1d4+1', 'perforante', '5 pies o 20/60']],
    texto: 'Un bandido cobarde. Roba a quien no puede defenderse y, si le ayudan, embosca a quien viaja solo.',
  }),
  a('jefe-matones', 'Jefe de rufianes', 'Ruffian Leader', 'hombres', {
    ...HOMBRE, familia: RUFIANES, pagina: 150, idiomas: 'oestron',
    ca: 11, armadura: 'camisa de cuero', vida: 32, dados: '5d8+10', car: [15, 11, 14, 10, 10, 11], desafio: '1/2', px: 100, bono: 2, habilidades: 'Intimidación +2', percepcion: 10, golpes: 2, multi: 'Dos ataques cuerpo a cuerpo o dos a distancia.',
    rasgos: ['pandilla'],
    ataques: [['Garrote grande', 4, '1d8+2', 'contundente', '5 pies'], ['Daga', 4, '1d4+2', 'perforante', '5 pies o 20/60']],
    acciones: [GRITO],
    texto: 'Más duro o más fiero que los demás: ha llegado arriba por tener más afilada la cabeza, o la hoja.',
  }),
  a('bandolero', 'Bandolero', 'Highway Robber', 'hombres', {
    ...HOMBRE, familia: RUFIANES, pagina: 150, idiomas: 'oestron',
    ca: 14, armadura: 'camisa de cuero', vida: 22, dados: '4d8+4', car: [12, 16, 12, 10, 11, 10], desafio: '1', px: 200, bono: 2, habilidades: 'Percepción +2, Sigilo +5', percepcion: 12, golpes: 2, multi: 'Dos ataques cuerpo a cuerpo o dos a distancia.',
    rasgos: ['emboscador', 'sorpresa'],
    ataques: [['Espada corta', 5, '1d6+3', 'perforante', '5 pies'], ['Arco', 5, '1d6+3', 'perforante', '80/320']],
    texto: 'Más peligroso que un bandido corriente: está hecho a vivir en las Tierras Salvajes y ha aprendido a vérselas con víctimas armadas.',
  }),

  a('gran-caudillo-orco', 'Jefe gran orco', 'Great Orc Chief', 'orcos', {
    ...ORCO, familia: GRANDES_ORCOS, pagina: 151,
    ca: 18, armadura: 'cota orca pesada, escudo', vida: 85, dados: '10d8+40', car: [18, 12, 18, 10, 12, 16], desafio: '4', px: 1100, bono: 2, habilidades: 'Perspicacia +3, Intimidación +5', percepcion: 11, golpes: 2, multi: DOS_VECES,
    rasgos: ['agresivo', 'fuerza-horrible', 'sol'],
    ataques: [['Cimitarra pesada', 6, '2d8+4', 'cortante', '5 pies', dosManos('2d10+4')], ['Lanza', 6, '2d6+4', 'perforante', '5 pies o 20/60', dosManos('2d8+4')], ['Golpe de escudo', 6, '2d4+4', 'contundente', '5 pies', derriba(15)]],
    acciones: [GRITO, PARAR, ['Desviar el ataque', 'Reacción: cuando le acierta una criatura que ve, elige a otro orco a 5 pies. Los dos cambian de sitio y el golpe se lo lleva el otro.', 'Redirect Attack']],
    texto: 'Los grandes orcos suelen ser quienes mandan sobre sus parientes de sangre más débil.',
  }),
  a('guardia-gran-orco', 'Guardaespaldas gran orco', 'Great Orc Bodyguard', 'orcos', {
    ...ORCO, familia: GRANDES_ORCOS, pagina: 152,
    ca: 18, armadura: 'cota orca pesada, escudo', vida: 60, dados: '8d8+24', car: [16, 12, 16, 8, 10, 10], desafio: '3', px: 700, bono: 2, habilidades: 'Intimidación +2, Percepción +2', percepcion: 12, golpes: 2, multi: DOS_VECES,
    rasgos: ['agresivo', ['dureza', 7], 'fuerza-horrible', 'sol'],
    ataques: [['Hacha de batalla', 5, '2d8+3', 'cortante', '5 pies', dosManos('2d10+3')], ['Lanza', 5, '2d6+3', 'perforante', '5 pies o 20/60', dosManos('2d8+3')]],
    texto: 'Menos astutos que quienes los mandan, protegen a sus capitanes aunque les cueste la vida.',
  }),
  a('arquero-trasgo', 'Arquero trasgo', 'Goblin Archer', 'orcos', {
    ...ORCO, familia: DEL_NORTE, pagina: 152,
    tamano: 'Pequeño', ca: 13, armadura: 'cuero orco', vida: 9, dados: '2d6+2', car: [11, 14, 12, 10, 10, 8], desafio: '1/4', px: 50, bono: 2, habilidades: 'Percepción +2, Sigilo +6', percepcion: 12,
    rasgos: ['huidizo', ['furtivo', '1d6'], 'sol'],
    ataques: [['Cuchillo mellado', 4, '1d4+2', 'cortante', '5 pies'], ['Arco de cuerno', 4, '1d6+2', 'perforante', '80/320', 'Constitución CD 13 o envenenado 1 hora; si falla por 5 o más, mientras dure el veneno no recupera puntos de golpe y tiene desventaja en las salvaciones de muerte']],
    texto: 'Un orco elegido por su buena vista. Ve en la oscuridad y tiene el pulso firme: acierta igual de noche que de día.',
  }),
  a('cabecilla-orco', 'Cabecilla orco', 'Orc-chieftain', 'orcos', {
    ...ORCO, familia: DEL_NORTE, pagina: 153,
    ca: 17, armadura: 'cota orca, escudo', vida: 39, dados: '6d8+12', car: [16, 14, 14, 10, 10, 12], desafio: '2', px: 450, bono: 2, habilidades: 'Intimidación +3', percepcion: 10, golpes: 2, multi: DOS_VECES,
    rasgos: [['furtivo', '2d6'], 'sol'],
    ataques: [['Cimitarra', 5, '1d6+3', 'cortante', '5 pies'], ['Golpe de escudo', 5, '1d4+3', 'contundente', '5 pies', derriba(13)], ['Lanza', 5, '1d6+3', 'perforante', '5 pies o 20/60', dosManos('1d8+3')]],
    acciones: [GRITO, PARAR],
    texto: 'Solo los más crueles viven lo bastante para mandar. Se le reconoce por ser el más grande del grupo, con las peores armas, la mejor armadura y cicatrices de muchos años bajo la Sombra.',
  }),
  a('guardia-orco', 'Guardia orco', 'Orc Guard', 'orcos', {
    ...ORCO, familia: DEL_NORTE, pagina: 154,
    ca: 16, armadura: 'cota orca, escudo', vida: 26, dados: '4d8+8', car: [15, 12, 14, 8, 10, 10], desafio: '1', px: 200, bono: 2, habilidades: 'Percepción +2', percepcion: 12, golpes: 2, multi: DOS_VECES,
    rasgos: [['furtivo', '2d6'], 'sol'],
    ataques: [['Cimitarra', 4, '1d6+2', 'cortante', '5 pies'], ['Lanza', 4, '1d6+2', 'perforante', '5 pies o 20/60', dosManos('1d8+2')]],
    texto: 'Los más fuertes y atrevidos llevan la armadura más dura que encuentran o remiendan, y vigilan con espada y un escudo robusto.',
  }),
  a('soldado-orco', 'Soldado orco', 'Orc Soldier', 'orcos', {
    ...ORCO, familia: DEL_NORTE, pagina: 154,
    ca: 15, armadura: 'cuero orco, escudo', vida: 11, dados: '2d8+2', car: [13, 14, 12, 9, 10, 9], desafio: '1/4', px: 50, bono: 2, percepcion: 10,
    rasgos: [['furtivo', '1d6'], 'sol'],
    ataques: [['Cimitarra', 4, '1d6+2', 'cortante', '5 pies'], ['Lanza', 3, '1d6+1', 'perforante', '5 pies o 20/60', dosManos('1d8+1')]],
    texto: 'Llevan espadas curvas y son ruidosos e indisciplinados. Solo los mantiene en fila un cabecilla con un látigo cruel y una hoja afilada.',
  }),

  a('gran-trol-cavernas', 'Gran trol de las cavernas', 'Great Cave-troll', 'trols', {
    ...TROL, familia: DE_CAVERNA, pagina: 155, idiomas: '—',
    ca: 14, vida: 105, dados: '10d10+50', car: [21, 8, 20, 5, 9, 7], desafio: '6', px: 2300, bono: 3, salvaciones: 'Fuerza +8, Constitución +8', habilidades: 'Intimidación +4', percepcion: 9, golpes: 2, multi: 'Dos ataques cuerpo a cuerpo, solo uno de ellos con el mordisco. Puede infundir miedo en vez de morder.',
    rasgos: [['dureza', 14]],
    ataques: [['Mordisco', 8, '2d6+5', 'perforante', '5 pies'], ['Manotazo', 8, '2d4+5', 'contundente', '10 pies', agarra(16)]],
    acciones: [temor(16, 2, 3, 'este trol')],
    texto: 'Lo temen hasta los que lo manejan. Los orcos lo mandan contra los enemigos a los que más miedo tienen, para romperles la defensa y el ánimo.',
  }),
  a('trol-rastrero', 'Trol de las cavernas furtivo', 'Cave-troll Slinker', 'trols', {
    ...TROL, familia: DE_CAVERNA, pagina: 156, idiomas: '—',
    ca: 15, vida: 34, dados: '4d10+12', car: [17, 10, 16, 5, 9, 7], desafio: '3', px: 700, bono: 2, salvaciones: 'Fuerza +5, Constitución +5', habilidades: 'Intimidación +2, Sigilo +2', percepcion: 9, percepcionNota: '14 por el olfato', golpes: 2, multi: 'Dos ataques: uno con el mordisco y otro con el garrote.',
    rasgos: [['dureza', 7], 'olfato'],
    ataques: [['Mordisco', 5, '2d4+3', 'perforante', '5 pies'], ['Garrote grande', 5, '2d8+3', 'contundente', '10 pies', derriba(15)]],
    texto: 'Más pequeño que muchos de los suyos, aunque mayor que casi cualquier orco. Suele cazar solo y a oscuras, guiado por el olfato.',
  }),
  a('trol-piedra', 'Trol de piedra ladrón', 'Stone-troll Robber', 'trols', {
    ...TROL, familia: DE_PIEDRA, pagina: 156, idiomas: 'oestron',
    ca: 14, vida: 57, dados: '6d10+24', car: [19, 8, 18, 7, 7, 7], desafio: '4', px: 1100, bono: 2, salvaciones: 'Fuerza +6, Constitución +6', habilidades: 'Intimidación +2', percepcion: 8, golpes: 2, multi: 'Dos ataques cuerpo a cuerpo. No puede usar el garrote si tiene agarrada a una criatura.',
    rasgos: [['dureza', 7], 'sol-piedra'],
    ataques: [['Garrote grande', 6, '2d8+4', 'contundente', '10 pies', derriba(14)], ['Manotazo', 6, '2d4+4', 'contundente', '5 pies', agarra(14)]],
    texto: 'Da miedo verlo, pero parece menos monstruoso porque lleva ropa sencilla, cocina lo que come y usa jarras y barriles.',
  }),
  a('trol-piedra-jefe', 'Jefe trol de piedra', 'Stone-troll Chief', 'trols', {
    ...TROL, familia: DE_PIEDRA, pagina: 157, idiomas: 'oestron',
    ca: 14, vida: 76, dados: '8d10+32', car: [20, 8, 18, 7, 7, 8], desafio: '5', px: 1800, bono: 3, salvaciones: 'Fuerza +8, Constitución +7', habilidades: 'Intimidación +5', percepcion: 8, golpes: 2, multi: 'Dos ataques cuerpo a cuerpo. No puede usar el garrote si tiene agarrada a una criatura.',
    rasgos: [['dureza', 14], 'sol-piedra'],
    ataques: [['Garrote grande', 8, '2d8+5', 'contundente', '10 pies', derriba(16)], ['Manotazo', 8, '2d4+5', 'contundente', '5 pies', agarra(16)]],
    acciones: [GRITO],
    texto: 'Unos pocos trols de piedra se juntan a veces alrededor del más fuerte para asaltar caravanas de mercaderes o granjas apartadas.',
  }),

  a('tumulario', 'Tumulario', 'Barrow-wight', 'no-muertos', {
    tipo: 'No muerto', familia: 'Tumularios', pagina: 158, idiomas: 'lengua negra, oestron',
    ca: 15, armadura: 'cota de anillas', vida: 45, dados: '6d8+18', car: [15, 10, 16, 10, 14, 16], desafio: '3', px: 700, bono: 2, habilidades: 'Intimidación +5, Sigilo +2', percepcion: 12, sentidos: 'visión verdadera 120 pies', golpes: 2, multi: 'Usa Infundir miedo o Canto del túmulo y después da dos espadazos; puede cambiar uno por el toque helado.',
    resistencias: `frío, necrótico; ${SIN_MAGIA}`, inmunidades: 'veneno', estados: 'agotado, envenenado, hechizado',
    rasgos: ['sin-muerte', 'sol'],
    ataques: [['Espada larga', 4, '1d8+2', 'cortante', '5 pies', dosManos('1d10+2')], ['Toque helado', 4, '1d6+2', 'necrótico', '5 pies', 'Constitución CD 13 o 2d4 más de daño necrótico']],
    acciones: [temor(13, 1, 2, 'este tumulario'), canto(13, 2)],
    texto: 'El Rey Brujo de Angmar los mandó a las colinas de Tyrn Gorthad. Es una figura alta y oscura, de ojos fríos con una luz pálida, anillos en los dedos de hueso, cadenas de oro al cuello y una espada antigua y picada.',
  }),
  a('espectro-cruel', 'Espectro cruel', 'Fell Wraith', 'no-muertos', {
    tipo: 'No muerto', familia: 'Espectros', pagina: 159, idiomas: 'lengua negra, oestron',
    velocidad: 'volar 30 pies (flota)', ca: 13, vida: 26, dados: '4d8+8', car: [1, 16, 14, 10, 12, 14], desafio: '1', px: 200, bono: 2, habilidades: 'Sigilo +7', percepcion: 11, sentidos: 'visión verdadera 120 pies', multi: 'Usa Infundir miedo y después ataca una vez cuerpo a cuerpo.',
    vulnerabilidades: 'radiante', resistencias: 'cortante, perforante y contundente de armas sin hechizos para la Perdición de los no muertos', inmunidades: 'frío, necrótico, veneno', estados: 'agarrado, agotado, apresado, derribado, envenenado, hechizado, paralizado, petrificado',
    rasgos: ['sin-muerte', 'sol-debil'],
    ataques: [['Espada', 5, '1d6+3', 'cortante', '5 pies', dosManos('1d8+3')]],
    acciones: [temor(12, 1, 2, 'este espectro')],
    texto: 'Caminantes encorvados que vagan entre ruinas, envueltos en capas. La carne casi se les transparenta y los ojos les brillan como ascuas. Con poca luz pasan por hombres, porque hablan, aunque con voz silbante y acento raro.',
  }),
  a('morador-marjal', 'Morador de las ciénagas', 'Marsh-dweller', 'no-muertos', {
    tipo: 'No muerto', pagina: 160, idiomas: 'oestron',
    ca: 12, vida: 22, dados: '4d8+4', car: [13, 15, 12, 7, 10, 6], desafio: '1/2', px: 100, bono: 2, habilidades: 'Intimidación +0, Sigilo +4', percepcion: 10, sentidos: OSCURO, golpes: 2, multi: 'Dos ataques: uno con el mordisco y otro con las garras.',
    resistencias: 'necrótico', inmunidades: 'veneno', estados: 'agotado, envenenado, hechizado',
    rasgos: ['sin-muerte', 'sol'],
    ataques: [['Mordisco', 4, '1d6+2', 'perforante', '5 pies'], ['Garras', 4, '1d4+2', 'cortante', '5 pies', garras(11)]],
    texto: 'Andan arrastrando los pies, con la carne pálida y húmeda de un cadáver dejado en el agua. Viven en pequeños grupos bajo las ruinas, junto a charcas oscuras, y se llevan a los viajeros a los sótanos donde guardan su oro robado.',
  }),

  a('lobo-salvaje', 'Lobo salvaje', 'Wild Wolf', 'lobos', {
    ...LOBO, familia: 'Huargos', pagina: 162,
    ca: 13, vida: 16, dados: '3d8+3', car: [14, 14, 12, 5, 12, 7], desafio: '1/4', px: 50, bono: 2, habilidades: 'Intimidación +0, Percepción +5, Sigilo +4',
    rasgos: ['fuego', 'sentidos', 'manada'],
    ataques: [['Mordisco', 4, '1d6+2', 'perforante', '5 pies', 'Fuerza CD 12 o derribado']],
    texto: 'El huargo corriente: algo mayor que un lobo y mucho más fiero. Va en manada o solo, de explorador, y su aullido avisa a otros a millas de distancia. Los orcos aprenden a montarlos.',
  }),
  a('jefe-manada', 'Cabecilla de los lobos', 'Wolf-chieftain', 'lobos', {
    ...LOBO, familia: 'Huargos', pagina: 163,
    tamano: 'Grande', ca: 14, vida: 37, dados: '5d10+10', car: [16, 14, 14, 7, 12, 8], desafio: '1', px: 200, bono: 2, habilidades: 'Intimidación +3, Percepción +5, Sigilo +4',
    rasgos: ['fuego', 'sentidos', 'manada'],
    ataques: [['Mordisco', 5, '2d6+3', 'perforante', '5 pies', 'Fuerza CD 13 o derribado']],
    texto: 'Más grande, más cruel y más astuto que los demás huargos, que lo llaman cuando hay una amenaza seria. Nunca va solo: lo rodea una manada de lobos salvajes.',
  }),
  a('sabueso-sauron', 'Sabueso de Sauron', 'Hound of Sauron', 'lobos', {
    ...LOBO, familia: 'Licántropos', pagina: 164,
    tamano: 'Grande', ca: 15, vida: 52, dados: '7d10+14', car: [18, 15, 15, 8, 12, 10], desafio: '4', px: 1100, bono: 2, habilidades: 'Intimidación +4, Percepción +5, Sigilo +4', golpes: 2, multi: 'Dos ataques: uno con el mordisco y otro con las garras.',
    resistencias: SIN_MAGIA, estados: 'hechizado',
    rasgos: ['sentidos', 'manada'],
    ataques: [['Mordisco', 6, '2d6+4', 'perforante', '5 pies', 'Fuerza CD 14 o derribado'], ['Garras', 6, '2d4+4', 'cortante', '5 pies', garras(14)]],
    texto: 'Un servidor del Señor Oscuro con un encargo preciso: reunir fuerzas, cazar a alguien o espiar una región. Parece un huargo cualquiera y esconde poderes mucho mayores.',
  }),

  // Con nombre propio: los que el manual pone en sitios concretos de Eriador.
  a('rey-tumulario', 'El Rey Tumulario', 'The Wight-king', 'nombrados', {
    tipo: 'No muerto', familia: 'Las Quebradas de los Túmulos', pagina: 197, idiomas: 'lengua negra, oestron',
    ca: 17, armadura: 'cota de malla', vida: 68, dados: '8d8+32', car: [17, 10, 18, 12, 14, 18], desafio: '5', px: 1800, bono: 3, salvaciones: 'Constitución +7', habilidades: 'Intimidación +7, Sigilo +3', percepcion: 12, sentidos: 'visión verdadera 120 pies', golpes: 2, multi: 'Usa Infundir miedo o Canto del túmulo y después da dos espadazos; puede cambiar uno por el toque helado.',
    resistencias: `frío, necrótico; ${SIN_MAGIA}`, inmunidades: 'veneno', estados: 'agotado, envenenado, hechizado',
    rasgos: ['sin-muerte', 'sol'],
    ataques: [['Espada larga', 6, '1d8+3', 'cortante', '5 pies', dosManos('1d10+3')], ['Toque helado', 6, '1d6+3', 'necrótico', '5 pies', 'Constitución CD 15 o 2d4 más de daño necrótico']],
    acciones: [
      ['Más oscuro que la oscuridad', 'Acción adicional; se recarga con un 6. Una oscuridad mágica llena una esfera de 30 pies de radio donde él elija, durante 1 minuto. Dobla las esquinas y la luz que no sea mágica no la ilumina.', 'Darker than Darkness'],
      temor(15, 2, 3, 'el Rey Tumulario'), canto(15, 3),
    ],
    texto: 'Un guerrero descarnado con las ropas ennegrecidas de un noble antiguo, ojos negros y vacíos tras un gran yelmo rajado y una hoja picada en la mano izquierda. Sale del Gran Túmulo solo de noche, y todo lo muerto que vive por hechicería le obedece.',
  }),
  a('burzgul', 'Búrzgul', 'Búrzgul', 'nombrados', {
    ...ORCO, familia: 'Las Hoyas Aullantes', pagina: 200,
    ca: 17, armadura: 'cota orca, escudo', vida: 52, dados: '8d8+16', car: [16, 14, 14, 10, 10, 14], desafio: '3', px: 700, bono: 2, habilidades: 'Intimidación +4', percepcion: 10, golpes: 2, multi: DOS_VECES,
    rasgos: [['furtivo', '3d6'], 'sol'],
    ataques: [['Cimitarra', 5, '1d6+3', 'cortante', '5 pies'], ['Golpe de escudo', 5, '1d4+3', 'contundente', '5 pies', derriba(13)], ['Lanza', 5, '1d6+3', 'perforante', '5 pies o 20/60', dosManos('1d8+3')]],
    acciones: [GRITO, PARAR],
    texto: 'Cabecilla de una banda andrajosa de la Puerta de los Trasgos. Cruzó hasta las Quebradas del Sur para unirse a los lobos, animado por su amigo Ceniza (Ash), un cabecilla de los lobos de pelo negro y ojos amarillos. Manda corredores a Angmar y a las Montañas Nubladas.',
  }),
  a('dama-elwen', 'La dama Elwen', 'Lady Elwen', 'nombrados', {
    tipo: 'No muerto (espectro cruel)', familia: 'La Estrella de la Niebla', pagina: 228, idiomas: 'sindarin, oestron',
    velocidad: 'volar 35 pies (flota)', ca: 13, vida: 26, dados: '4d8+8', car: [2, 16, 15, 10, 13, 15], desafio: '2', px: 450, bono: 2, habilidades: 'Intimidación +4, Sigilo +7', percepcion: 12, sentidos: 'visión verdadera 120 pies', golpes: 2, multi: 'Usa Infundir miedo y después ataca dos veces cuerpo a cuerpo.',
    vulnerabilidades: 'radiante', resistencias: 'cortante, perforante y contundente de armas sin hechizos para la Perdición de los no muertos', inmunidades: 'frío, necrótico, veneno', estados: 'agarrado, agotado, apresado, derribado, envenenado, hechizado, paralizado, petrificado',
    rasgos: ['sin-muerte', 'sol-debil'],
    ataques: [['Espada', 5, '1d6+3', 'cortante', '5 pies', dosManos('1d8+3')]],
    acciones: [temor(12, 1, 2, 'la dama Elwen')],
    texto: 'Fue una noble dúnadan muy valiente. Sobrevivió a la caída de su ciudad y la consumieron la pena y la maldición del jefe de los Espectros del Anillo. Hoy es una vieja encorvada y harapienta de ojos como ascuas, atada a las ruinas de su castillo.',
  }),
  a('arin-beinion', 'Arin y Beinion', 'Arin and Beinion', 'nombrados', {
    tipo: 'Humanoide (dúnadan)', familia: 'El lago Evendim', pagina: 182, idiomas: 'sindarin, oestron',
    ca: 14, armadura: 'coselete de cuero', vida: 52, dados: '8d8+16', velocidad: '35 pies', car: [16, 14, 14, 10, 14, 9], desafio: '2', px: 450, bono: 2, salvaciones: 'Constitución +4, Carisma +3', habilidades: 'Atletismo +5, Explorar +6, Cazar +6, Intimidación +1, Percepción +6, Sigilo +4, Viajar +6', percepcion: 16, golpes: 2, multi: DOS_VECES,
    ataques: [['Espada larga', 5, '1d8+3', 'cortante', '5 pies', dosManos('1d10+3')], ['Lanza', 5, '1d6+3', 'perforante', '5 pies o 20/60', dosManos('1d8+3')]],
    acciones: [['Fuerza de voluntad', 'Ventaja en las salvaciones para no quedar asustados, y les suman su modificador de Sabiduría (ya contado).', 'Strength of Will'], PARAR],
    texto: 'Montaraces del Norte, marido y mujer; la ficha vale para cada uno. Guardan las ruinas de Annúminas y guían a los viajeros perdidos. Los dos son leales; ella, de bellas palabras, y él, sincero.',
  }),
  a('fitch-talltree', 'Fitch Talltree', 'Fitch Talltree', 'nombrados', {
    tipo: 'Humanoide (hombre de Bree)', familia: 'Archet', pagina: 190, idiomas: 'oestron',
    ca: 14, armadura: 'armadura de pieles', vida: 19, dados: '3d8+6', car: [12, 14, 14, 10, 16, 9], desafio: '1/2', px: 100, bono: 2, salvaciones: 'Carisma +1', habilidades: 'Cazar +7, Perspicacia +5, Intimidación +1, Naturaleza +4, Percepción +7', percepcion: 17, golpes: 2, multi: 'Dos ataques cuerpo a cuerpo o dos a distancia.',
    ataques: [['Arco de caza de Archet', 5, '1d6+3', 'perforante', '80/320'], ['Daga', 4, '1d4+2', 'perforante', '5 pies']],
    acciones: [['Desafío', 'Como acción adicional, gasta un dado de golpe para curarse.', 'Defiance']],
    texto: 'El guardabosque de Archet, fiero y rústico. No ha cumplido los treinta y guarda el pueblo como lo guardó su padre, que murió por salvarlo de un trol de piedra. Quiere vengarlo y teme enfrentarse solo al trol.',
  }),
];
export const ADVERSARIO_POR_CLAVE = Object.fromEntries(ADVERSARIOS.map((x) => [x.clave, x]));

// Las Cosas sin Nombre (Nameless Things, p. 164 a 170): se arman tirando en las ocho tablas
// del manual (`motor/criaturas.js`).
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
  { nombres: ['Golpe', 'Coletazo', 'Tentáculo'], dados: ['3d4', '4d4'], tipo: 'contundente', alcance: ['15 pies', '20 pies'], texto: 'agarra y apresa' },
  { nombres: ['Pico', 'Mordisco', 'Cuernos'], dados: ['3d8', '4d8'], tipo: 'perforante', alcance: ['5 pies', '10 pies'], texto: 'Fuerza o derribado' },
  { nombres: ['Garras', 'Espolones', 'Colmillos'], dados: ['3d6', '4d6'], tipo: 'cortante', alcance: ['10 pies', '15 pies'], texto: 'agarra' },
];
// `cdf` va con Fuerza y `cdc` con Constitución: 8 + competencia + el modificador.
export const RASGOS_SIN_NOMBRE = [
  ['Dureza espantosa', 'Hideous Toughness', ({ desafio }) => `Si un daño de ${desafio >= 17 ? 28 : desafio >= 11 ? 21 : 14} o menos la dejaría a 0 puntos de golpe, se queda en 1.`],
  ['Hedor inmundo', 'Foul Reek', ({ cdc }) => `Quien empiece su turno a 5 pies salva con Constitución CD ${cdc} o queda envenenado hasta que empiece su siguiente turno. Si la supera, el hedor no le afecta durante 1 hora.`],
  ['Fuerza horrible', 'Horrible Strength', () => 'Sus ataques hacen un dado más de su daño (ya contado).', { dadoExtra: true }],
  ['Veneno', 'Poison', ({ cdc, gargantuesco }) => `Su ataque principal hace ${gargantuesco ? '4d4' : '3d4'} de daño de veneno, y el objetivo salva con Constitución CD ${cdc} o queda envenenado 1 hora. Si falla por 5 o más, mientras dure no recupera puntos de golpe y tiene desventaja en las salvaciones de muerte.`],
  ['Ataque múltiple', 'Multiattack', () => 'Hace un ataque más, con el arma principal o con la secundaria (ya contado).', { golpes: 1 }],
  ['Velocidad de serpiente', 'Snake-like Speed', () => 'Puede correr o destrabarse como acción adicional en cada uno de sus turnos.'],
  ['Infundir miedo', 'Strike Fear', ({ cdf, bono }) => `Cada criatura que elija, no muertos aparte, a 120 pies y que se dé cuenta de su presencia gana ${Math.floor(bono / 2)} de Sombra por Temor (Carisma CD ${cdf} para resistir). Si falla, queda asustada 1 minuto; si falla por 5 o más, gana ${bono} de Sombra y además está aturdida mientras dure el miedo. Repite la salvación al final de cada turno; al superarla, no le afecta durante 24 horas.`],
  ['Habitante de la oscuridad', 'Denizen of the Dark', () => 'Con luz tenue o a oscuras, ventaja en Destreza (Sigilo), y puede esconderse como acción adicional.'],
  ['Piel gruesa', 'Thick Hide', () => 'Resiste el daño contundente, perforante y cortante de armas no mágicas.'],
  ['Regeneración', 'Regeneration', () => 'Recupera 10 puntos de golpe al empezar su turno si le queda al menos 1.'],
];

// Tablas 1 a 5: quién es y qué se cuenta de ella. En las de dos columnas, la segunda va de
// dos en dos resultados del d12, como en el libro.
export const TABLAS_SIN_NOMBRE = {
  // Tabla 1: d12 tres veces.
  quien: [['La Perdición', 'The Bane'], ['El Azote', 'The Scourge'], ['El Horror', 'The Horror'], ['El Terror', 'The Terror'], ['El Profanador', 'The Defiler'], ['El Devorador', 'The Devourer'], ['El Acechador', 'The Stalker'], ['El Cazador', 'The Hunter'], ['El Guardián', 'The Watcher'], ['El Reptador', 'The Crawler'], ['El Merodeador', 'The Lurker'], ['El Rastrero', 'The Creeper']],
  donde: [['en la Oscuridad', 'in the Dark'], ['del Abismo', 'of the Abyss'], ['en las Sombras', 'in the Shadows'], ['del Pozo', 'of the Pit'], ['en el Agua', 'in the Water'], ['de las Profundidades', 'of the Deep']],
  segun: ['Así la llaman los hombres.', 'Así la llaman los elfos.', 'Así la llaman los enanos.', 'Así la llaman los orcos.', 'Así la llaman los Sabios.', 'Así la llama el saber antiguo.'],
  // Tabla 2: d12 dos veces.
  parecida: ['un murciélago', 'una araña', 'un pez', 'una babosa', 'un gusano', 'un ciempiés', 'un insecto', 'un crustáceo', 'un pulpo', 'un topo', 'un sapo', 'un trol'],
  con: ['con ojos sin piedad', 'con grandes cuernos', 'con la piel luminosa', 'con una cabeza enorme', 'con el cuerpo hinchado', 'pero todavía más grande'],
  // Tabla 3: antes de verla y lo primero que se ve.
  antes: ['notáis un silencio de muerte', 'oís un siseo siniestro', 'oís un gruñido bajo', 'veis los huesos de sus víctimas', 'se os eriza la piel', 'oís un ruido o un grito que ensordece', 'veis sus huellas', 'oís un grito aterrador', 'oléis un hedor espantoso', 'os golpea una ráfaga de aire', 'oís un sonido como de flauta', 'sentís un frío terrible'],
  primero: ['una gran sombra con una forma oscura en medio', 'unas garras enormes', 'unos ojos que brillan en la oscuridad', 'un cuerpo flácido y traslúcido, como de gelatina', 'una boca que se abre y se cierra como si le faltara el aire', 'unas fauces con dientes que recuerdan demasiado a los humanos', 'un enjambre de insectos y otras alimañas que se arrastran delante de ella', 'un tentáculo largo y sinuoso que se desliza hacia vosotros', 'unos colmillos tan grandes que no puede cerrar la boca', 'unos ojos muy abiertos y ciegos', 'muchos cuernos retorcidos de marfil manchado', 'una criatura hermosa: un fantasma de la mente'],
  // Tabla 4: un rumor.
  rumor: [
    'Sauron la encerró en las mazmorras de Dol Guldur por negarse a servirle. Seguía encadenada y moribunda cuando atacó el Concilio Blanco; después se soltó, y es enemiga jurada de todo lo vivo.',
    'Los hombres de Arnor la despertaron en el fondo del lago Evendim cuando Annúminas era joven. Una noche de verano hundió varios barcos con su gente junto al puerto, y desapareció por un tiempo.',
    'Sauron la obligó a luchar en Dagorlad, donde aterró a los elfos hasta que Gil-galad le hizo frente con Aiglos, su lanza. Al caer su amo recobró la voluntad y huyó por la Tierra Media.',
    'Cuando Tharbad decaía tras la Gran Peste, una noche vieron una sombra negra cubrir el puente. Se oyó un rugido y el puente se hizo mil pedazos.',
    'Persiguió largo tiempo a Ohtar, el escudero de Isildur, cuando escapó de los Campos Gladios con la espada de Elendil. Solo se movía de noche y parecía olerle los pasos.',
    'Fornost no cayó por medios normales: el Rey Brujo la soltó contra la ciudad, porque ella le debía un favor. Rompió las defensas y, saldada la deuda, volvió a la oscuridad.',
    'Los enanos echaron de las minas de las Montañas Grises a muchos horrores, pero este no se iba. Dicen que lo venció Thorin I en un largo duelo en lo más hondo.',
    'Vivía en una cueva al norte de las Montañas Nubladas y los montañeses la adoraban como a un dios. La guerra los expulsó, y desde entonces odia a elfos y hombres.',
    'Hace siglos bajó de un valle al este de las Montañas Nubladas a una aldea de los Hombres del Bosque, con los cazadores fuera. Al volver no encontraron a nadie vivo.',
    'Cada cierto número de años vuelve a las Montañas del Bosque Negro, y cientos de arañas huyen enloquecidas hacia el sur o el oeste, arrasando lo que encuentran.',
    'Es codiciosa, pero no de tesoros: de huesos. Los de animales, orcos, hombres y enanos son fáciles de conseguir, y ahora ansía los de los elfos.',
    'Es una de las criaturas que huyeron al romperse Beleriand, muy grande y muy cruel. Desde entonces no ha dejado de moverse hacia el este.',
  ],
  // Tabla 5: dónde se la recuerda.
  memoria: [
    'Los orcos la odian más que nadie, porque suelen acabar siendo su comida. Hablar con uno puede ser muy útil.',
    'Las Grandes Águilas la vieron rondar de noche las orillas del Río Grande y devorar viajeros. Un día desapareció, y la buscaron en vano. No lo cuentan sin un buen motivo.',
    'Una sola canción élfica habla del dolor que causó. Es tan triste que apenas se canta en la Sala del Fuego de Rivendel; dicen que cantarla entera de noche impide que se acerque.',
    'En una cueva del norte, cerca del Desierto Gris, hay una frase tallada: Belegorn, hijo de Bergil, de Dol Amroth, la desterró allí y murió de las heridas; Glorfindel devolvió su cuerpo a la familia.',
    'Una crónica incompleta de Minas Tirith, de cuando se levantó la ciudad, habla de algo malvado, horrible y muy agresivo bajo el monte Mindolluin.',
    'Un túmulo de los Hombres del Norte, cubierto de musgo en el linde sureste del Bosque Negro, recuerda la muerte de Crinna por algo que salía del bosque de noche y solo temía las grandes hogueras.',
    'Los jóvenes hobbits de la Cuaderna del Este se retan a recitar una rima antigua, de noche, a la orilla del Brandivino: habla de algo hecho de oscuridad que devora a quien mira su reflejo a la luz de la luna.',
    'Los montaraces cuentan muchas historias de Eriador, casi todas inventadas. Una no: la de algo que aparece de pronto a tu lado mientras duermes. A los elfos les preocupa menos, porque no duermen.',
    'Saruman guarda muchos textos sobre criaturas oscuras y no lo cuenta. Intentó clasificarlas y lo dejó: eran demasiadas y muy distintas.',
    'La palantir de la torre de Elostirion mira siempre al oeste, más allá del mar. Solo se aparta cuando algo antiguo y malvado se acerca a los Puertos Grises, y lo sigue hasta perderlo de vista.',
    'En la biblioteca de Elrond, en Rivendel, hay un pergamino dedicado entero a ella, con sus costumbres y los sitios donde puede esconderse.',
    'Solo los más sabios de la Tierra Media saben algo de ella, y la temen. Sabrían aconsejar cómo evitarla o huir, no cómo combatirla.',
  ],
};
