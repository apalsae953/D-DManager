// Fichas de combate de las maldiciones, copiadas de «Creeps and Curses» V.3.1.
//
// En el documento original estas fichas son imágenes, no texto: si se vuelve a
// importar de ahí, hay que abrir las imágenes. Los números son los del
// documento; el texto está traducido y cada rasgo conserva en `nombre` su nombre
// en inglés. `car` va en el orden FUE, DES, CON, INT, SAB, CAR.
//
// Única corrección: en «Regurgitar» (Maldición Inventario) el documento cambia
// entre sí el daño de superar y de fallar la salvación.

const CUERPO = 'Ataque de arma cuerpo a cuerpo:';
const DISTANCIA = 'Ataque de arma a distancia:';
const CONJURO = 'Ataque de conjuro a distancia:';

const rasgo = (nombre, etiqueta, texto) => ({ nombre, etiqueta, texto });
const afinidad = (texto) => rasgo('Cursed Energy Affinity', 'Afinidad con la Energía Maldita', texto);
const multiple = (texto) => rasgo('Multiattack', 'Ataque Múltiple', texto);

const LEGENDARIAS =
  'Puede realizar 3 acciones legendarias, a elegir entre las siguientes. Solo puede usar una opción a la vez y únicamente al final del turno de otra criatura. Recupera las acciones legendarias gastadas al comienzo de su turno.';

export const FICHAS_MALDICIONES = {
  'fly-head': {
    tipo: 'Muerto viviente Diminuto (Espíritu Maldito), neutral malvado',
    ca: 12,
    pv: 3,
    formulaPv: '1d4 + 1',
    velocidad: '10 pies, volar 30 pies',
    car: [2, 14, 12, 2, 8, 5],
    habilidades: 'Percepción +1',
    vulnerabilidades: 'radiante',
    sentidos: 'visión en la oscuridad 30 pies, Percepción pasiva 11',
    desafio: '0',
    rasgos: [
      rasgo('Minor Menace', 'Amenaza Menor', 'La Cabeza Mosca no provoca ataques de oportunidad cuando sale del alcance de una criatura.'),
      rasgo('Weak Presence', 'Presencia Débil', 'Se puede contener a una Cabeza Mosca con una simple caja o recipiente envuelto en talismanes con carga mágica. Falla automáticamente las pruebas de Fuerza para escapar de esas ataduras.'),
      rasgo('Swarm Instinct', 'Instinto de Enjambre', 'Si hay al menos 3 Cabezas Mosca a 10 pies o menos unas de otras, su zumbido se vuelve tan fuerte que las criaturas a 10 pies o menos de una de ellas tienen desventaja en las tiradas para mantener la concentración y en las pruebas de Sabiduría (Percepción) para oír.'),
    ],
    acciones: [rasgo('Nip', 'Mordisquito', `${CUERPO} +4 a impactar, alcance 5 pies, un objetivo. Impacto: 1 de daño perforante.`)],
  },

  'bag-eye-curse': {
    tipo: 'Muerto viviente Diminuto (Espíritu Maldito), neutral malvado',
    ca: 11,
    pv: 5,
    formulaPv: '2d4',
    velocidad: '25 pies',
    car: [5, 13, 11, 2, 11, 5],
    habilidades: 'Sigilo +3',
    vulnerabilidades: 'radiante',
    sentidos: 'visión en la oscuridad 60 pies, Percepción pasiva 10',
    desafio: '0',
    rasgos: [
      rasgo('Curse of Restlessness', 'Maldición del Desvelo', 'Cuando maldice a un no hechicero, el objetivo debe superar una salvación de Constitución CD 10 o no obtiene ningún beneficio de un descanso largo. Una criatura solo puede ganar 1 nivel de agotamiento de esta forma, y la maldición solo puede maldecir así a una criatura. Mientras la tenga maldecida, la maldición gana 3 puntos de vida temporales al día (máximo 6).'),
    ],
    acciones: [rasgo('Cut', 'Corte', `${CUERPO} +3 a impactar, alcance 5 pies, un objetivo. Impacto: 1 de daño cortante.`)],
  },

  'viral-flu': {
    tipo: 'Muerto viviente Diminuto (Espíritu Maldito), neutral malvado',
    ca: 11,
    pv: 5,
    formulaPv: '2d4',
    velocidad: '0 pies, volar 20 pies (levitar)',
    car: [4, 12, 11, 3, 12, 4],
    vulnerabilidades: 'radiante',
    sentidos: 'visión en la oscuridad 30 pies, Percepción pasiva 11',
    desafio: '0',
    acciones: [
      rasgo('Cold Infection', 'Contagio de Resfriado', 'Ataque de arma cuerpo a cuerpo o a distancia: +3 a impactar, alcance 5 pies o distancia 15/25 pies, un objetivo. Impacto: 1 de daño de veneno, y el objetivo debe superar una salvación de Constitución CD 9 o queda envenenado hasta el final de su turno.'),
    ],
    reacciones: [
      rasgo('Sudden Sneeze', 'Estornudo Repentino', 'La Gripe Vírica obliga a una criatura a 20 pies o menos que esté haciendo una tirada de ataque a hacer una salvación de Constitución CD 12. Si falla, el objetivo estornuda y tiene desventaja en esa tirada de ataque.'),
    ],
  },

  'fly-head-swarm': {
    tipo: 'Enjambre Pequeño de muertos vivientes Diminutos (Espíritu Maldito), neutral malvado',
    ca: 12,
    pv: 18,
    formulaPv: '4d6 + 4',
    velocidad: '10 pies, volar 40 pies',
    car: [5, 14, 12, 2, 8, 5],
    habilidades: 'Percepción +1',
    vulnerabilidades: 'radiante',
    resistencias: 'contundente, perforante y cortante',
    inmunidadesEstado: 'encantado, agarrado, paralizado, petrificado, derribado y apresado',
    sentidos: 'visión en la oscuridad 30 pies, Percepción pasiva 11',
    desafio: '1/4',
    rasgos: [
      rasgo('Swarm', 'Enjambre', 'El enjambre puede ocupar el espacio de otra criatura, y viceversa. Puede moverse por cualquier abertura por la que quepa una criatura Diminuta. No puede recuperar puntos de vida ni ganar puntos de vida temporales.'),
      rasgo('Overwhelming Buzz', 'Zumbido Abrumador', 'Toda criatura que empiece su turno a 5 pies o menos del enjambre debe superar una salvación de Sabiduría CD 10 o tiene desventaja en su siguiente tirada de ataque antes del final de su turno.'),
    ],
    acciones: [
      rasgo('Swarm Bite', 'Mordisco del Enjambre', `${CUERPO} +4 a impactar, alcance 0 pies, un objetivo. Impacto: 5 (2d4) de daño perforante, o 2 (1d4) si al enjambre le queda la mitad de sus puntos de vida o menos.`),
    ],
  },

  'look-behind': {
    tipo: 'Muerto viviente Grande (Espíritu Maldito), neutral malvado',
    ca: 13,
    pv: 19,
    formulaPv: '3d10 + 3',
    em: 4,
    velocidad: '40 pies',
    car: [14, 16, 12, 3, 13, 6],
    habilidades: 'Acrobacias +7, Sigilo +7',
    vulnerabilidades: 'radiante',
    sentidos: 'visión en la oscuridad 60 pies, Percepción pasiva 11',
    desafio: '1/4',
    rasgos: [
      rasgo('Peripheral Vision', 'Visión Periférica', 'La criatura elegida como objetivo por Mira Atrás solo puede verla por el rabillo del ojo. De otro modo no consigue percibirla bien, porque siempre aparece a su espalda, y no puede elegirla como objetivo de ataques ni de técnicas. Las demás criaturas ven a Mira Atrás con normalidad. Solo puede tener un objetivo a la vez con este rasgo.'),
    ],
    acciones: [rasgo('Hooked Claw', 'Garra Ganchuda', `${CUERPO} +5 a impactar, alcance 10 pies, un objetivo. Impacto: 7 (1d8 + 3) de daño cortante.`)],
    reacciones: [
      rasgo('Disappear', 'Desaparecer', 'Mira Atrás gasta 1 de energía maldita para volverse invisible, moverse hasta su velocidad de caminar y esconderse. Hace falta superar una prueba de Sabiduría (Percepción) CD 17 para notar su rastro. Sigue invisible hasta 1 minuto aunque ataque a una criatura, pero si recibe daño se vuelve visible.'),
    ],
  },

  cruller: {
    tipo: 'Muerto viviente Pequeño (Espíritu Maldito), neutral malvado',
    ca: 15,
    notaCa: 'armadura natural',
    pv: 13,
    formulaPv: '3d6 + 3',
    em: 3,
    velocidad: '25 pies, trepar 25 pies',
    car: [10, 14, 12, 2, 10, 5],
    habilidades: 'Sigilo +4',
    vulnerabilidades: 'radiante',
    sentidos: 'visión en la oscuridad 60 pies, Percepción pasiva 10',
    desafio: '1/4',
    rasgos: [
      rasgo('Spider Climb', 'Trepar como una Araña', 'La Cruller puede trepar por superficies difíciles, incluso boca abajo por los techos, sin tener que hacer una prueba de característica.'),
      rasgo('Drop Ambusher', 'Emboscada desde lo Alto', 'Si la Cruller impacta a una criatura sobre la que se deja caer desde al menos 10 pies de altura, el ataque inflige 7 (2d6) de daño contundente adicional y el objetivo debe superar una salvación de Fuerza CD 11 o queda derribado.'),
    ],
    acciones: [
      rasgo('Bite', 'Mordisco', `${CUERPO} +4 a impactar, alcance 5 pies, un objetivo. Impacto: 5 (1d6 + 2) de daño perforante.`),
      afinidad('La Cruller puede gastar 1 de energía maldita para recuperar 5 puntos de vida.'),
    ],
  },

  mannequin: {
    tipo: 'Constructo Mediano (Cadáver Maldito), neutral malvado',
    ca: 17,
    notaCa: 'armadura natural',
    pv: 32,
    formulaPv: '5d8 + 10',
    em: 3,
    velocidad: '25 pies',
    car: [14, 14, 15, 4, 10, 4],
    habilidades: 'Acrobacias +4, Atletismo +4, Engaño +1, Sigilo +4',
    vulnerabilidades: 'radiante',
    inmunidades: 'veneno',
    inmunidadesEstado: 'asustado, petrificado y envenenado',
    sentidos: 'visión en la oscuridad 60 pies, Percepción pasiva 10',
    desafio: '1/2',
    rasgos: [rasgo('False Appearance', 'Falsa Apariencia', 'Mientras permanece inmóvil, el Maniquí no se distingue de un maniquí corriente.')],
    acciones: [rasgo('Slam', 'Porrazo', `${CUERPO} +4 a impactar, alcance 5 pies, un objetivo. Impacto: 6 (1d8 + 2) de daño contundente.`)],
    reacciones: [
      rasgo('Cursed Reinforcement', 'Refuerzo Maldito', 'El Maniquí puede gastar 1 de energía maldita para reducir en 7 (1d10 + 2) el daño que recibe.\nContra un golpe crítico puede gastar en su lugar 2 de energía maldita para que el crítico pase a ser un golpe normal. Después, el daño total se reduce en 7 (1d10 + 2). No funciona contra los Flashes Negros.'),
    ],
  },

  'forgotten-patient': {
    tipo: 'Muerto viviente Mediano (Espíritu Maldito), neutral malvado',
    ca: 10,
    pv: 22,
    formulaPv: '4d8 + 4',
    em: 2,
    velocidad: '20 pies, volar 20 pies (levitar)',
    car: [10, 10, 12, 6, 12, 8],
    vulnerabilidades: 'radiante',
    sentidos: 'visión en la oscuridad 60 pies, Percepción pasiva 11',
    desafio: '1/8',
    rasgos: [
      rasgo('Lingering Drain', 'Drenaje Persistente', 'Al impactar, el Paciente puede gastar 1 de energía maldita para dar al objetivo un -1 a las tiradas de ataque y a las pruebas de habilidad durante 1 hora.'),
    ],
    acciones: [rasgo('Weak Grasp', 'Agarre Débil', `${CUERPO} +2 a impactar, alcance 15 pies, un objetivo. Impacto: 3 (1d6) de daño necrótico.`)],
  },

  strangler: {
    tipo: 'Muerto viviente Mediano (Espíritu Maldito), neutral malvado',
    ca: 14,
    notaCa: 'armadura natural',
    pv: 26,
    formulaPv: '4d8 + 8',
    em: 2,
    velocidad: '0 pies',
    car: [17, 6, 14, 2, 12, 5],
    salvaciones: 'Fuerza +5',
    habilidades: 'Atletismo +5, Juego de Manos +0',
    vulnerabilidades: 'radiante',
    inmunidadesEstado: 'agarrado y derribado',
    sentidos: 'visión en la oscuridad 60 pies, Percepción pasiva 11',
    desafio: '1/2',
    rasgos: [
      rasgo('Bound to Container', 'Atado a su Recipiente', 'El Estrangulador ocupa su recipiente y no puede salir físicamente de él.'),
      rasgo('With Me', 'Ven Conmigo', 'Si el Estrangulador arrastra a una criatura al interior de su recipiente, esta queda agarrada y apresada y recibe 1d4 de daño necrótico al comienzo de cada uno de sus turnos. Puede intentar una salvación de Fuerza CD 13 como acción para escapar. Cuando una criatura supera esa salvación, el Estrangulador puede gastar 1 de energía maldita para aumentar la CD en 3, lo que puede hacer que falle. Después, la CD vuelve a la normalidad.'),
    ],
    acciones: [
      rasgo('Snaring Grasp', 'Presa Atrapadora', `${CUERPO} +5 a impactar, alcance 20 pies, un objetivo. Impacto: 8 (2d4 + 3) de daño contundente, y el objetivo queda agarrado y debe superar una salvación de Fuerza CD 13 o es arrastrado 10 pies hacia el Estrangulador. El objetivo debe repetir la salvación al comienzo de su turno: si la supera se libera, y si falla es arrastrado otros 10 pies.`),
    ],
  },

  'sleepless-mote': {
    tipo: 'Muerto viviente Pequeño (Espíritu Maldito), caótico malvado',
    ca: 16,
    notaCa: 'armadura natural',
    pv: 11,
    formulaPv: '2d6 + 4',
    em: 2,
    velocidad: '0 pies, volar 25 pies (levitar)',
    car: [8, 10, 14, 1, 11, 4],
    salvaciones: 'Fuerza +1',
    habilidades: 'Medicina +2, Percepción +2',
    vulnerabilidades: 'radiante',
    inmunidadesEstado: 'derribado',
    sentidos: 'visión en la oscuridad 60 pies, Percepción pasiva 12',
    desafio: '1/8',
    rasgos: [
      rasgo('Death Burst', 'Estallido al Morir', 'Cuando la Mota muere, estalla en un radio de 15 pies. Cada criatura a 15 pies o menos debe hacer una salvación de Constitución CD 12. Si falla, recibe 3 (1d6) de daño necrótico y no obtiene ningún beneficio de los descansos largos durante 24 horas. Si la supera, recibe la mitad del daño.'),
    ],
    acciones: [
      rasgo('Exhaust', 'Agotar', `${CONJURO} +4 a impactar, distancia 30 pies, un objetivo. Impacto: 4 (1d4 + 2) de daño necrótico. Al impactar, la Mota puede gastar hasta 2 de energía maldita para infligir 1d4 de daño necrótico adicional por cada punto gastado.`),
    ],
  },

  'coughing-wreck': {
    tipo: 'Muerto viviente Mediano (Espíritu Maldito), caótico malvado',
    ca: 17,
    notaCa: 'armadura natural',
    pv: 26,
    formulaPv: '4d8 + 8',
    em: 2,
    velocidad: '20 pies',
    car: [10, 13, 15, 2, 15, 4],
    salvaciones: 'Constitución +4',
    habilidades: 'Atletismo +2, Perspicacia +4, Medicina +4, Percepción +4',
    vulnerabilidades: 'radiante',
    inmunidadesEstado: 'derribado',
    sentidos: 'visión en la oscuridad 60 pies, Percepción pasiva 14',
    desafio: '1/4',
    rasgos: [rasgo('Infectious Aura', 'Aura Infecciosa', 'Toda criatura que empiece su turno a 5 pies o menos del Despojo Tosedor recibe 2 (1d4) de daño de veneno.')],
    acciones: [
      rasgo('Coughing Wreck', 'Tos Destructora', `${CONJURO} +4 a impactar, distancia 50 pies, un objetivo. Impacto: 6 (1d8 + 2) de daño de veneno, y el objetivo debe hacer una salvación de Constitución CD 12. Si falla, sufre un ataque de tos: su movimiento se reduce a la mitad y tiene desventaja en la siguiente tirada de ataque que haga antes del final de su turno.`),
    ],
    accionesAdicionales: [afinidad('El Despojo puede gastar 1 de energía maldita para recuperar 5 puntos de vida.')],
  },

  'swelling-fever': {
    tipo: 'Muerto viviente Mediano (Espíritu Maldito), caótico malvado',
    ca: 16,
    notaCa: 'armadura natural',
    pv: 26,
    formulaPv: '4d8 + 8',
    em: 4,
    velocidad: '30 pies',
    car: [15, 10, 15, 4, 14, 6],
    salvaciones: 'Constitución +4',
    habilidades: 'Atletismo +4, Perspicacia +4, Medicina +4, Percepción +4',
    vulnerabilidades: 'radiante',
    inmunidadesEstado: 'derribado',
    sentidos: 'visión en la oscuridad 60 pies, Percepción pasiva 14',
    desafio: '1/2',
    acciones: [
      rasgo('Slam', 'Porrazo', `${CUERPO} +4 a impactar, alcance 5 pies, un objetivo. Impacto: 4 (1d4 + 2) de daño contundente y 2 (1d4) de daño de veneno.`),
      rasgo('Hellish Fever Rashes', 'Sarpullido de Fiebre Infernal', 'La Fiebre gasta 2 de energía maldita y obliga a todas las criaturas a 20 pies o menos a hacer una salvación de Constitución CD 12. La CD aumenta en 3 para una criatura que recibiera daño de veneno de la Fiebre en su último turno o a la que la Fiebre tenga agarrada. Si falla, a la criatura le salen dolorosos sarpullidos rojos y forúnculos por el cuerpo durante 1 minuto: al comienzo de su turno recibe 1d4 de daño de fuego por ellos, y tiene desventaja en las tiradas de concentración. Puede repetir la salvación al final de su turno y, si la supera, el efecto termina. Una criatura inmune al estado envenenado es inmune a este efecto.'),
    ],
    accionesAdicionales: [afinidad('La Fiebre puede gastar hasta 2 de energía maldita para recuperar 5 puntos de vida por cada punto gastado.')],
  },

  'inventory-curse': {
    tipo: 'Muerto viviente Diminuto (Espíritu Maldito), legal malvado',
    ca: 10,
    pv: 10,
    formulaPv: '4d4',
    em: 2,
    velocidad: '10 pies',
    car: [4, 10, 11, 4, 8, 6],
    vulnerabilidades: 'radiante',
    sentidos: 'Percepción pasiva 9',
    desafio: '1/8',
    rasgos: [
      rasgo('Storage', 'Almacenamiento', 'La Maldición Inventario puede guardar objetos variados: hasta 1000 libras, sin superar un volumen de 128 pies cúbicos. Pesa 30 libras sea cual sea su contenido. Sacar un objeto requiere una interacción con objetos. También puede guardar criaturas de tamaño Mediano o menor, aunque tienen que aguantar la respiración mientras están dentro o se asfixian.'),
      rasgo('Clinging Body', 'Cuerpo Adherente', 'Mientras está pegada a otra criatura, obtiene un +5 a la CA y no puede ser objetivo de tiradas de salvación.'),
    ],
    acciones: [
      rasgo('Wet Slap', 'Bofetada Húmeda', `${CUERPO} +2 a impactar, alcance 5 pies, un objetivo. Impacto: 2 (1d4) de daño contundente.`),
      rasgo('Shrink', 'Encoger', 'La Maldición Inventario puede comprimirse hasta caber en una mano. Mientras está comprimida, tiene ventaja en las pruebas de Destreza (Sigilo).'),
      rasgo('Regurgitate', 'Regurgitar', 'La Maldición Inventario gasta 1 de energía maldita para regurgitar un objeto contra una criatura a 10 pies o menos. El objetivo debe hacer una salvación de Destreza CD 10: recibe 2d4 de daño contundente si falla, o la mitad si la supera.'),
    ],
  },

  'quadruped-curse': {
    tipo: 'Muerto viviente Mediano (Espíritu Maldito), caótico malvado',
    ca: 14,
    notaCa: 'armadura natural',
    pv: 45,
    formulaPv: '7d8 + 14',
    em: 5,
    velocidad: '40 pies',
    car: [16, 13, 14, 7, 14, 5],
    habilidades: 'Atletismo +5, Percepción +4',
    vulnerabilidades: 'radiante',
    sentidos: 'visión en la oscuridad 30 pies, Percepción pasiva 14',
    desafio: '2',
    acciones: [
      multiple('La Maldición Cuadrúpeda hace un ataque de garra y un ataque de cola.'),
      rasgo('Claw', 'Garra', `${CUERPO} +5 a impactar, alcance 5 pies, un objetivo. Impacto: 6 (1d6 + 3) de daño cortante.`),
      rasgo('Tail', 'Cola', `${CUERPO} +5 a impactar, alcance 10 pies, un objetivo. Impacto: 5 (1d4 + 3) de daño perforante y 5 (2d4) de daño necrótico.`),
    ],
    accionesAdicionales: [afinidad('La Maldición Cuadrúpeda puede gastar 1 de energía maldita para recuperar 5 puntos de vida.')],
  },

  'roppongi-curse': {
    tipo: 'Muerto viviente Mediano (Espíritu Maldito), neutral malvado',
    ca: 12,
    pv: 33,
    formulaPv: '6d8 + 6',
    em: 5,
    velocidad: '30 pies',
    car: [13, 14, 12, 15, 14, 9],
    habilidades: 'Percepción +4',
    vulnerabilidades: 'radiante',
    sentidos: 'visión en la oscuridad 30 pies, Percepción pasiva 14',
    desafio: '1',
    rasgos: [
      rasgo('Surprisingly Intelligent', 'Sorprendentemente Inteligente', 'La Maldición de Roppongi tiene ventaja en las pruebas de Inteligencia (Investigación) y de Sabiduría (Perspicacia).'),
      rasgo('Incorporeal', 'Incorpórea', 'La Maldición de Roppongi puede atravesar otras criaturas y objetos como si fueran terreno difícil. Recibe 5 (1d10) de daño de fuerza si termina su turno dentro de un objeto.'),
    ],
    acciones: [rasgo('Nail', 'Uña', `${CUERPO} +4 a impactar, alcance 5 pies, un objetivo. Impacto: 4 (1d4 + 2) de daño perforante.`)],
    accionesAdicionales: [
      rasgo('Cunning Action', 'Acción Astuta', 'La Maldición de Roppongi puede gastar 1 de energía maldita para Correr, Destrabarse o Esconderse como acción adicional.'),
    ],
  },

  'kuchisake-onna': {
    tipo: 'Muerto viviente Mediano (Espíritu Maldito), legal malvado',
    ca: 14,
    pv: 120,
    formulaPv: '16d8 + 48',
    em: 30,
    velocidad: '40 pies',
    car: [16, 19, 17, 14, 19, 14],
    salvaciones: 'Destreza +7, Sabiduría +7',
    habilidades: 'Acrobacias +7, Engaño +5, Percepción +7, Sigilo +7',
    sentidos: 'visión en la oscuridad 60 pies, Percepción pasiva 17',
    desafio: '6',
    rasgos: [
      rasgo('Frightening Curse', 'Maldición Aterradora', 'Si la Kuchisake Onna saca un golpe crítico contra una criatura, el objetivo queda asustado de ella hasta el comienzo del siguiente turno de la Kuchisake Onna. Tiene ventaja en los ataques contra criaturas asustadas.'),
    ],
    acciones: [
      multiple('La Kuchisake Onna hace tres ataques con sus tijeras.'),
      rasgo('Scissors', 'Tijeras', `${CUERPO} +7 a impactar, alcance 5 pies, un objetivo. Impacto: 11 (2d6 + 4) de daño cortante y 3 (1d6) de daño necrótico.`),
      rasgo('Am I Pretty (Recharge 6)', '¿Soy guapa? (Recarga 6)', 'La Kuchisake Onna gasta 5 de energía maldita y crea una barrera invisible e intangible de 15 pies centrada en ella, parecida a un Dominio Simple pero sin puntos de vida. Todas las criaturas dentro del dominio quedan bajo la No Violencia: no pueden hacer ningún tipo de acción ofensiva, moverse ni salir del área. Cuando sea su turno, hará su pregunta a una criatura dentro del dominio.\nNo. Si la criatura dice que no es guapa o da a entender de algún modo que no es atractiva, usa de inmediato sus Tijeras Malditas contra ella y la ataca.\nSí. Si la criatura le dice que sí es guapa, sonríe, se ofrece a cortarle la boca para que sea guapa como ella y ataca.\nSea cual sea la respuesta, la barrera desaparece y la No Violencia termina.'),
      afinidad('La Kuchisake Onna gasta hasta 3 de energía maldita y recupera 5 puntos de vida por cada punto gastado.'),
    ],
    reacciones: [
      rasgo('Parry', 'Parada', 'La Kuchisake Onna suma +4 a su CA contra un ataque al bloquearlo con sus tijeras, lo que puede hacer que falle.'),
      rasgo('Cursed Shears (Domain Only)', 'Tijeras Malditas (solo en su dominio)', 'Si una criatura responde o da a entender de cualquier modo que no es guapa estando en su dominio, usa su reacción para cerrar las tijeras. La criatura debe hacer una salvación de Destreza CD 15 y recibe 21 (6d6) de daño cortante si falla, o la mitad si la supera. Una criatura reducida a 0 puntos de vida por este daño queda partida por la mitad y muere.'),
    ],
  },

  'ko-guy': {
    tipo: 'Muerto viviente Grande (Espíritu Maldito), caótico malvado',
    ca: 17,
    notaCa: 'armadura natural',
    pv: 153,
    formulaPv: '18d10 + 54',
    em: 16,
    velocidad: '40 pies, volar 20 pies',
    car: [18, 17, 16, 9, 15, 8],
    habilidades: 'Atletismo +7, Percepción +5',
    sentidos: 'visión en la oscuridad 30 pies, Percepción pasiva 15',
    desafio: '7',
    rasgos: [
      rasgo('Grasshopper Curse', 'Maldición del Saltamontes', 'Ko-Guy salta 30 pies de distancia, con o sin carrerilla, y no recibe daño por caídas de 30 pies o menos.'),
    ],
    acciones: [
      multiple('Ko-Guy hace dos ataques, de puñetazo o de mordisco, en el orden que quiera.'),
      rasgo('Punch', 'Puñetazo', `${CUERPO} +7 a impactar, alcance 5 pies, un objetivo. Impacto: 14 (3d6 + 4) de daño contundente.`),
      rasgo('Bite', 'Mordisco', `${CUERPO} +7 a impactar, alcance 5 pies, un objetivo. Impacto: 11 (2d6 + 4) de daño perforante, y el objetivo debe superar una salvación de Fuerza CD 15 o queda derribado o es empujado 5 pies en la dirección que elija Ko-Guy.`),
      rasgo('Black Mucus', 'Mucosidad Negra', 'Ko-Guy gasta 1 de energía maldita para escupir mucosidad negra a una criatura a 15 pies o menos. El objetivo debe superar una salvación de Destreza CD 14 o recibe 21 (6d6) de daño necrótico.'),
      rasgo('Abdomen Strike', 'Golpe de Abdomen', `${CUERPO} +7 a impactar, alcance 10 pies, un objetivo. Impacto: 18 (4d6 + 4) de daño perforante y 7 (2d6) de daño necrótico. Ko-Guy puede gastar 2 de energía maldita para tener ventaja en este ataque.`),
    ],
    accionesAdicionales: [
      rasgo('Flurry Attack', 'Ráfaga de Golpes', 'Ko-Guy puede gastar 1 de energía maldita para hacer dos ataques de puñetazo como acción adicional.'),
      afinidad('Ko-Guy puede gastar hasta 3 de energía maldita para recuperar 5 puntos de vida por cada punto gastado.'),
    ],
  },

  'hell-hound': {
    tipo: 'Muerto viviente Grande (Espíritu Maldito), caótico malvado',
    ca: 15,
    notaCa: 'armadura natural',
    pv: 126,
    formulaPv: '12d10 + 60',
    em: 21,
    velocidad: '50 pies, trepar 50 pies',
    car: [21, 16, 20, 8, 18, 9],
    salvaciones: 'Fuerza +8, Destreza +6',
    habilidades: 'Atletismo +8, Intimidación +2, Percepción +7, Sigilo +6',
    sentidos: 'visión en la oscuridad 120 pies, Percepción pasiva 17',
    desafio: '6',
    rasgos: [
      rasgo('Keen Hearing and Smell', 'Oído y Olfato Agudos', 'El Sabueso Infernal tiene ventaja en las pruebas de Sabiduría (Percepción) que dependan del oído o del olfato.'),
      rasgo('Cursed Energy Scent', 'Olfato para la Energía Maldita', 'El Sabueso Infernal tiene ventaja en las pruebas de Sabiduría (Percepción) para detectar energía maldita a 1 milla o menos.'),
    ],
    acciones: [
      multiple('El Sabueso Infernal hace un ataque de mordisco y un ataque de garra.'),
      rasgo('Bite', 'Mordisco', `${CUERPO} +8 a impactar, alcance 5 pies, un objetivo. Impacto: 9 (1d8 + 5) de daño perforante y 4 (1d8) de daño necrótico. Si el objetivo es una criatura, debe superar una salvación de Fuerza CD 16 o queda derribado.`),
      rasgo('Claw', 'Garra', `${CUERPO} +8 a impactar, alcance 5 pies, un objetivo. Impacto: 10 (2d4 + 5) de daño cortante y 4 (1d8) de daño necrótico. Al impactar, el Sabueso Infernal puede gastar hasta 4 de energía maldita. El objetivo es empujado 5 pies por cada punto gastado y recibe 3 (1d6) de daño contundente si choca contra otra criatura o un objeto sólido.`),
    ],
    accionesAdicionales: [afinidad('El Sabueso Infernal puede gastar hasta 4 de energía maldita para recuperar 5 puntos de vida por cada punto gastado.')],
  },

  'kaoru-zenin': {
    tipo: 'Muerto viviente Grande (Espíritu Maldito), neutral malvado',
    ca: 19,
    notaCa: 'armadura natural',
    pv: 207,
    formulaPv: '18d10 + 108',
    em: 42,
    velocidad: '60 pies, volar 30 pies (levitar)',
    car: [18, 24, 23, 14, 19, 25],
    salvaciones: 'Destreza +11, Constitución +10, Sabiduría +8, Carisma +11',
    habilidades: 'Acrobacias +11, Atletismo +8, Percepción +12, Sigilo +11',
    resistencias: 'ácido, frío y fuego',
    inmunidades: 'contundente, perforante y cortante de ataques no mágicos',
    inmunidadesEstado: 'cegado',
    sentidos: 'visión ciega 60 pies, visión en la oscuridad 120 pies, visión verdadera 10 pies, Percepción pasiva 22',
    desafio: '12',
    rasgos: [
      rasgo('Cursed Energy', 'Energía Maldita', 'Kaoru Zenin tiene 42 de energía maldita. Al impactar con un ataque de arma, puede gastar hasta 7 de energía maldita para infligir 1d6 de daño necrótico adicional por cada punto gastado.'),
      rasgo('Cursed Transmutation (Innate Technique)', 'Transmutación Maldita (Técnica Innata)', 'La Técnica Innata de Kaoru Zenin es la Transmutación Maldita, que le da acceso a varios rasgos de Técnica Innata. Al impactar con un ataque de arma, Kaoru puede gastar 2 de energía maldita para obligar a la criatura a hacer una salvación de Destreza CD 19: recibe 14 (4d6) de daño de fuego si falla, o la mitad si la supera.'),
      afinidad('Kaoru Zenin puede gastar hasta 7 de energía maldita para recuperar 5 puntos de vida por cada punto gastado, como acción libre una vez por turno.'),
    ],
    acciones: [
      multiple('Kaoru Zenin hace dos ataques de Dedo Pistola.'),
      rasgo('Finger Gun', 'Dedo Pistola', `${DISTANCIA} +11 a impactar, distancia 600/1200 pies, un objetivo. Impacto: 21 (4d6 + 7) de daño perforante.`),
      rasgo('Snipe', 'Disparo de Francotirador', `${DISTANCIA} +11 a impactar, distancia 3000 pies, un objetivo. Impacto: 21 (4d6 + 7) de daño perforante.`),
      rasgo('Strike', 'Golpe', `${CUERPO} +8 a impactar, alcance 5 pies, un objetivo. Impacto: 9 (1d10 + 4) de daño contundente.`),
      rasgo('Transmute Explosion', 'Transmutar Explosión', 'Kaoru gasta 3 de energía maldita para transmutar un cubo de aire de 10 pies de radio a 60 pies o menos. Todas las criaturas dentro del cubo deben hacer una salvación de Constitución CD 19 y reciben 35 (10d6) de daño de fuego si fallan, o la mitad si la superan.'),
      rasgo('Transmute Properties', 'Transmutar Propiedades', 'Kaoru gasta 6 de energía maldita para transmutar la forma o las propiedades de un objeto que toque. Puede cambiar la forma de un objeto para desplazarse, crear cobertura o cerrar una zona.\nLos objetos transmutados tienen CA 13 y 10 puntos de vida (madera: +1 CA y +10 PV; tierra: +2 CA y +20 PV; piedra: +3 CA y +30 PV; metal: +4 CA y +40 PV). Fallan automáticamente las tiradas de salvación y son inmunes al daño psíquico y de veneno.\nSi cambia las propiedades, puede volver resbaladizo el suelo en un radio de 30 pies: todas las criaturas salvo Kaoru deben superar una salvación de Destreza CD 19 o quedan derribadas.'),
    ],
    accionesAdicionales: [
      rasgo('Rifling', 'Ánima Rayada', 'Kaoru Zenin puede gastar 2 de energía maldita como acción adicional para tener ventaja en el siguiente ataque a distancia que haga antes del final de su turno.'),
    ],
    reacciones: [
      afinidad('Kaoru Zenin puede gastar hasta 7 de energía maldita para recuperar 5 puntos de vida por cada punto gastado, como reacción.'),
      rasgo('Transmute Self', 'Transmutarse', 'Kaoru gasta hasta 7 de energía maldita para transmutar las propiedades de su propio cuerpo y elige una de estas opciones:\nEndurecer (2 de energía maldita): Kaoru obtiene un +4 a la CA hasta el comienzo de su turno.\nCaparazón (X de energía maldita): Kaoru gasta hasta 7 de energía maldita y gana 5 puntos de vida temporales por cada punto gastado.\nResbaladizo (2 de energía maldita): Kaoru obtiene +20 pies a su velocidad de caminar y no provoca ataques de oportunidad hasta el comienzo de su siguiente turno.'),
    ],
    introLegendarias: LEGENDARIAS,
    accionesLegendarias: [
      rasgo('Stealth', 'Sigilo', 'Kaoru se mueve hasta la mitad de su velocidad y realiza la acción de Esconderse.'),
      rasgo('Finger Gun', 'Dedo Pistola', 'Kaoru hace un ataque de Dedo Pistola contra una criatura dentro de su alcance.'),
      rasgo('Transmute Explosion', 'Transmutar Explosión', 'Kaoru gasta 3 de energía maldita para usar Transmutar Explosión.'),
    ],
  },

  'rainbow-dragon': {
    tipo: 'Muerto viviente Gargantuesco (Espíritu Maldito), neutral malvado',
    ca: 24,
    notaCa: 'armadura natural',
    pv: 328,
    formulaPv: '16d20 + 160',
    em: 80,
    velocidad: '80 pies, volar 120 pies (levitar)',
    car: [27, 16, 30, 8, 12, 18],
    salvaciones: 'Fuerza +14, Destreza +9, Constitución +16, Sabiduría +7',
    habilidades: 'Atletismo +14, Percepción +7, Sigilo +9',
    inmunidades: 'contundente, perforante y cortante de ataques no mágicos',
    sentidos: 'visión ciega 60 pies, visión en la oscuridad 120 pies, Percepción pasiva 17',
    desafio: '17',
    rasgos: [
      afinidad('El Dragón Arcoíris puede gastar energía maldita para recuperar 5 puntos de vida por cada punto gastado, como acción libre una vez por turno.'),
      rasgo('Curse Resistance', 'Resistencia a las Maldiciones', 'El Dragón Arcoíris tiene ventaja en las tiradas de salvación contra técnicas malditas y otros efectos mágicos.'),
      rasgo('Impenetrable Hide', 'Piel Impenetrable', 'El Dragón Arcoíris reduce en 20 todo el daño que recibe y es inmune al daño de las herramientas malditas de Grado 2 o inferior.'),
    ],
    acciones: [
      multiple('El Dragón Arcoíris usa su Presencia Aterradora y hace dos ataques de mordisco.'),
      rasgo('Bite', 'Mordisco', `${CUERPO} +14 a impactar, alcance 10 pies, un objetivo. Impacto: 19 (2d10 + 8) de daño perforante y 11 (2d10) de daño necrótico.`),
      rasgo('Frightful Presence', 'Presencia Aterradora', 'Cada criatura que elija el Dragón Arcoíris, que esté a 120 pies o menos y sea consciente de él, debe superar una salvación de Sabiduría CD 18 o queda asustada durante 1 minuto. Puede repetir la salvación al final de cada uno de sus turnos y, si la supera, el efecto termina. Una criatura que supere la salvación, o para la que termine el efecto, es inmune a la Presencia Aterradora del Dragón Arcoíris durante las siguientes 24 horas.'),
      rasgo('Constrict', 'Constreñir', `${CUERPO} +14 a impactar, alcance 10 pies, un objetivo. Impacto: 24 (3d10 + 8) de daño contundente y 16 (3d10) de daño necrótico, y la criatura queda agarrada y apresada si es de tamaño Enorme o menor. El Dragón Arcoíris solo puede hacer ataques de Constreñir contra una criatura agarrada de esta forma, y esta recibe 2d10 de daño necrótico al comienzo de cada uno de sus turnos.`),
      rasgo('Cursed Breath (Recharge 5-6)', 'Aliento Maldito (Recarga 5-6)', 'El Dragón Arcoíris puede gastar hasta 10 de energía maldita para obligar a las criaturas en una línea de 120 pies a superar una salvación de Constitución CD 18 o recibir 2d10 de daño necrótico por cada punto gastado.'),
    ],
    reacciones: [
      rasgo('Curse Enhanced Body', 'Cuerpo Reforzado por la Maldición', 'Cuando el Dragón Arcoíris hace una salvación de Fuerza, Destreza, Constitución, Inteligencia o Sabiduría, puede gastar hasta 4 de energía maldita y sumar a la salvación la cantidad gastada.'),
      afinidad('El Dragón Arcoíris puede gastar energía maldita para recuperar 5 puntos de vida por cada punto gastado, como reacción.'),
    ],
    introLegendarias: LEGENDARIAS,
    accionesLegendarias: [
      rasgo('Bite', 'Mordisco', 'El Dragón Arcoíris hace un ataque de mordisco.'),
      rasgo('Fly', 'Volar', 'El Dragón Arcoíris se mueve hasta su velocidad de vuelo.'),
      rasgo('Hide Reinforcement', 'Reforzar la Piel', 'El Dragón Arcoíris gasta hasta 5 de energía maldita para aumentar sus puntos de vida temporales en 10 por cada punto gastado.'),
    ],
  },

  'finger-bearer': {
    tipo: 'Muerto viviente Grande (Espíritu Maldito), caótico malvado',
    ca: 18,
    notaCa: 'armadura natural',
    pv: 253,
    formulaPv: '22d10 + 132',
    em: 100,
    velocidad: '50 pies, volar 15 pies',
    car: [25, 22, 23, 15, 18, 14],
    salvaciones: 'Fuerza +13, Destreza +12, Sabiduría +10',
    habilidades: 'Atletismo +13, Intimidación +8, Investigación +8, Percepción +10, Sigilo +12',
    sentidos: 'visión en la oscuridad 120 pies, Percepción pasiva 20',
    desafio: '18',
    rasgos: [rasgo('Siege Monster', 'Monstruo de Asedio', 'El Portador de Dedo inflige el doble de daño a los objetos y las estructuras.')],
    acciones: [
      rasgo('Unarmed Strike', 'Golpe sin Armas', `${CUERPO} +13 a impactar, alcance 5 pies, un objetivo. Impacto: 12 (1d10 + 7) de daño contundente y 6 (1d12) de daño necrótico. El Portador de Dedo puede gastar hasta 4 de energía maldita para infligir 6 (1d12) de daño necrótico adicional por cada punto gastado.\nSi gasta energía maldita en este ataque, la criatura impactada debe superar una salvación de Fuerza CD 21 o sale despedida 30 pies hacia atrás por cada punto gastado y queda derribada. Si la supera, no sale despedida ni queda derribada.\nSi sale despedida contra un objeto o una estructura sólidos, tanto la criatura como la estructura reciben la distancia restante como daño por caída. Si eso reduce el objeto o la estructura a 0 puntos de vida, la criatura lo atraviesa y sigue desplazándose la distancia que quede.`),
      rasgo('Cursed Arrow', 'Flecha Maldita', `${CONJURO} +10 a impactar, distancia 60/120 pies, un objetivo. Impacto: 52 (8d12) de daño necrótico.`),
      rasgo('Incomplete Domain', 'Dominio Incompleto', 'Como acción y por 10 de energía maldita, el Portador de Dedo expande un Dominio Incompleto en un radio de 100 pies centrado en él. Este dominio sin estructura no sigue al Portador de Dedo, tiene refinamiento 0 y carece de barrera. No está imbuido con un acierto garantizado, pero el Portador de Dedo tiene ventaja en las tiradas de ataque de energía maldita y las criaturas dentro de su dominio tienen desventaja en las salvaciones contra él.'),
    ],
    accionesAdicionales: [afinidad('El Portador de Dedo puede gastar hasta 4 de energía maldita para recuperar 10 puntos de vida por cada punto gastado.')],
    reacciones: [afinidad('El Portador de Dedo puede gastar hasta 4 de energía maldita para recuperar 10 puntos de vida por cada punto gastado.')],
  },

  'small-pox-deity': {
    tipo: 'Muerto viviente Mediano (Espíritu Maldito), caótico malvado',
    ca: 15,
    notaCa: 'armadura natural',
    pv: 170,
    formulaPv: '20d8 + 80',
    em: 105,
    velocidad: '15 pies, volar 40 pies (levitar)',
    car: [14, 15, 18, 11, 17, 18],
    salvaciones: 'Constitución +11',
    inmunidades: 'veneno',
    inmunidadesEstado: 'envenenado y derribado',
    sentidos: 'Percepción pasiva 13',
    desafio: '21',
    rasgos: [
      rasgo('Born from Plague', 'Nacida de la Plaga', 'La Deidad de la Viruela tiene ventaja en las tiradas de ataque contra criaturas envenenadas, y las criaturas envenenadas o que sufran un malestar o una enfermedad tienen desventaja en las salvaciones contra la Deidad de la Viruela.'),
      rasgo('Technique Burnout', 'Sobrecarga de Técnica', 'Cuando termina su Expansión de Dominio, la Deidad de la Viruela sufre Sobrecarga de Técnica: no puede usar su técnica y gana 2 niveles de agotamiento durante 1 minuto o hasta que consiga un Flash Negro. Mientras dure, no puede usar Infección, y Enfermedad Purulenta deja de obligar a hacer una salvación de Constitución al impactar.'),
    ],
    acciones: [
      multiple('La Deidad de la Viruela hace dos ataques de Enfermedad Purulenta.'),
      rasgo('Festering Disease', 'Enfermedad Purulenta', `${CUERPO} +9 a impactar, alcance 5 pies, un objetivo. Impacto: 7 (2d4 + 2) de daño contundente y 18 (4d8) de daño de veneno, y el objetivo debe superar una salvación de Constitución CD 19 o queda envenenado durante 1 minuto. Mientras esté envenenado de esta forma, recibe 4 (1d8) de daño de veneno al comienzo de su turno y no puede recuperar puntos de vida.`),
      rasgo('Domain Expansion: New World Cemetery', 'Expansión de Dominio: Cementerio del Nuevo Mundo', 'Como acción de turno completo (acción + acción adicional + movimiento) y por 20 de energía maldita, la Deidad de la Viruela puede expandir su dominio y atrapar a todas las criaturas que elija en un círculo de 175 pies centrado en ella. El dominio toma la forma de un lúgubre cementerio plagado de lápidas. Dentro de él, todos los ataques de energía maldita impactan automáticamente y las criaturas fallan automáticamente las salvaciones contra las capacidades de la Deidad de la Viruela.\nEn iniciativa 20, la Deidad de la Viruela elige a una criatura que pueda ver y la atrapa en un ataúd antiguo. El ataúd tiene CA 15 y 30 puntos de vida, y la criatura cuenta con cobertura completa mientras esté dentro.\nPuede usar su acción para aplastar con una piedra gigante a una criatura atrapada en el ataúd. La criatura recibe 10d12 de daño contundente y queda derribada y apresada. La roca tiene CA 20 y 50 puntos de vida.\nPuede usar su acción para obligar a una criatura apresada por la roca a contraer la viruela y morir. La criatura recibe 20d12 de daño de veneno. Si este daño la reduce a 0 puntos de vida, muere.'),
    ],
    accionesAdicionales: [afinidad('La Deidad de la Viruela puede gastar energía maldita para recuperar 5 puntos de vida por cada punto gastado.')],
    introLegendarias: LEGENDARIAS,
    accionesLegendarias: [
      rasgo('Infection', 'Infección', 'La Deidad de la Viruela obliga a una criatura que pueda ver a hacer una salvación de Constitución CD 19. Si falla, recibe 10d8 de daño de veneno y queda envenenada durante 1 minuto. Si la supera, recibe la mitad del daño y no queda envenenada. La criatura puede repetir la salvación al final de su turno y, si la supera, el efecto termina.'),
      rasgo('Festering Disease', 'Enfermedad Purulenta', 'La Deidad de la Viruela hace un ataque de Enfermedad Purulenta contra una criatura dentro de su alcance.'),
      rasgo('Domain Expansion (3 Legendary Actions)', 'Expansión de Dominio (3 acciones legendarias)', 'La Deidad de la Viruela gasta 20 de energía maldita y expande su dominio.'),
    ],
  },
};
