// Criaturas de colaboraciones cuya ficha oficial se publicó gratis: cifras de la ficha y
// redacción nuestra. Y las que no salen en el listado oficial, con desafío orientativo.
// Mismo formato que `oficiales.js`; aquí un ataque puede llevar sus cifras:
// 'Nombre|+7|alcance|2d6+4 perforante|texto'. {4d6} escribe la media y los dados.

const PDF_MINECRAFT = 'https://www.minecraft.net/content/dam/games/minecraft/software/Minecraft-Monstrous-Compendium-revised.pdf';
const DEMODRAGON = 'https://www.dndbeyond.com/attachments/12/376/demodragon-stat-block.jpg';
const oficial = (enlace, datos) => ({ ficha: 'oficial', enlace, ...datos });

export const EXACTAS = {
  minecraft: [
    ['Creeper', 'Creeper', 'creeper-propio', '10 11 14 6 8 3', ['*Destrucción|Si acaba su turno a 10 pies o menos de un humanoide al que ve, se para y sisea (se oye a 30 pies). Al empezar su siguiente turno, si ya no queda nadie a 10 pies, deja de sisear y se acerca al más próximo; si queda alguien, explota: 20 pies a su alrededor, también tras las esquinas, Destreza CD 12, {4d6} de daño de fuerza o la mitad. Los objetos sueltos reciben 14. El creeper se destruye.'], [
      'Rarito por dentro|Solo puede Correr, Retirarse, Esconderse o Buscar. No tiene acciones adicionales ni reacciones.',
      'Cargado|El daño de relámpago no le hace nada, pero lo deja cargado 1 minuto, con un brillo azul: su explosión hace {2d6} más (21 a los objetos).',
      'Miedo a los gatos|Si empieza su turno a 60 pies o menos de un felino al que ve, queda asustado de él hasta el siguiente.',
      'Cabeza de recuerdo|Si muere en la explosión de un creeper cargado, su cabeza cae entera. Sirve de máscara.',
    ], 'Tsssss… (Es lo último que se oye en la mayoría de los castillos.)', 'No digas «creeper». Haz el siseo y mira quién suelta el dado.', oficial(PDF_MINECRAFT, { ca: 12, pv: '3d8+6', hab: 'percepcion 3 sigilo 4', inm: 'el', ic: 'cansancio', sent: 'visión en la oscuridad 60 pies, percepción pasiva 13', idi: '—' })],
    ['Wolf of the Overworld', 'Lobo del mundo exterior', 'wolf-head', '12 15 12 3 12 6', ['Mordisco|+4|5 pies|2d4+2 perforante|El objetivo salva con Fuerza CD 11 o cae derribado.'], ['manada', 'olfato', 'Odia los huesos con patas|Ataca a los esqueletos en cuanto los ve.', 'Se deja querer|Con huesos y paciencia se puede domesticar. Después lleva collar.'], 'Un hueso y es tuyo para siempre. Dos huesos y te lo comes de noche.', 'Es una mascota disfrazada de encuentro. Ten huesos a mano.', oficial(PDF_MINECRAFT, { ca: 13, pv: '2d8+2', v: 'caminar 40', hab: 'percepcion 5 sigilo 4', sent: 'percepción pasiva 15', idi: '—', nota: 'Sus puntos de vida son los de un lobo normal: en la ficha que pudimos leer no se veían.' })],
    ['Blaze', 'Blaze', 'fire-silhouette', '16 17 16 6 10 7', ['*Ataque múltiple|Hace tres ataques de Ruina ígnea.', 'Ruina ígnea|+6|5 pies o a distancia 60 pies|1d10+3 fuego|El objetivo arde: {1d6} de daño de fuego al final de cada turno hasta que alguien gaste una acción en apagarlo.'], [
      'Aura de calor|Quien empieza su turno a 5 pies recibe {1d6} de daño de fuego.',
      'Alumbra|Da luz brillante a 20 pies y tenue 20 más.',
      'El agua, ni verla|Recibe 1 de daño de frío por cada 5 pies que se mueva en agua, por cada galón que le echen o por empezar su turno bajo la lluvia.',
      'Vara de blaze|Al morir, la mitad de las veces deja una vara que vale 100 po. Partirla (acción, Fuerza CD 14) suelta fuego en 5 pies: Destreza CD 14, {1d12} o la mitad.',
    ], 'No duerme, no se cansa y no conoce el concepto de «zona sin humo».', 'Ponlo sobre un pozo. Que alguien piense en el cubo.', oficial(PDF_MINECRAFT, { ca: 13, pv: '10d8+30', v: 'caminar 20 volar 20', res: 'con per cor', inm: 'ig', ic: 'cansancio agarrado paralizado petrificado envenenado derribado apresado', sent: 'visión en la oscuridad 60 pies, percepción pasiva 10', idi: '—' })],
    ['Enderman', 'Enderman', 'enderman-propio', '15 18 15 10 18 11', ['*Ataque múltiple|Hace dos ataques de Golpe.', 'Golpe|+7|10 pies|1d8+4 contundente y 2d8 necrótico'], [
      'No está donde le pegas|Cuando recibe daño o lo eligen como blanco de un ataque a distancia, se teletransporta 20 pies sin gastar acción y ese ataque falla. No puede si está incapacitado.',
      'Implosión|Al morir, tira 1d10: con un 10 deja una perla de ender (500 po). Quien la lanza a 60 pies aparece donde cae.',
      'El sol, fatal|A la luz del sol tiene desventaja al atacar.',
      'El agua, ni verla|Recibe 1 de daño de frío por cada 5 pies que se mueva en agua, por cada galón que le echen o por empezar su turno bajo la lluvia.',
    ], 'No lo mires. NO LO MI… vale, ya lo has mirado.', 'Pregunta «¿lo miráis?» con calma. Apunta quién dice que sí.', oficial(PDF_MINECRAFT, { ca: 14, pv: '12d8+24', v: 'caminar 40', salv: 'fue 5 con 5', hab: 'percepcion 7 sigilo 7 supervivencia 7', res: 'ne', sent: 'visión en la oscuridad 60 pies, percepción pasiva 17', idi: 'el del End' })],
    ['Ender Dragon', 'Dragón del End', 'sea-dragon', '27 14 25 10 15 19', [
      '*Ataque múltiple|Un Mordisco y un Batir de alas.',
      'Mordisco|+14|15 pies|3d6+8 perforante y 2d6 necrótico',
      '*Batir de alas|Criaturas a 15 pies: Destreza CD 21 o {1d4+8} de daño contundente, 10 pies hacia atrás y al suelo.',
      '*Aliento dañino (recarga 5-6)|Cono de 60 pies: Constitución CD 21, {15d6} de daño necrótico o la mitad. Queda una nube de 10 pies que hace {3d6} a quien empiece ahí su turno.',
    ], [
      'Resistencia legendaria (4/día)|Si falla una salvación, puede superarla.',
      'Cristales del End|Diez torres de 40 pies, cada una con un cristal (CA 11, 30 puntos de vida). Si el dragón acaba el turno a 60 pies de alguno, se cura 20. Al romperse estallan en 20 pies: Destreza CD 15, {6d6} de daño de fuerza o la mitad.',
      'Siempre se puede repetir|Con cuatro cristales en el portal, vuelve.',
      'Huevo de dragón|Al morir deja un huevo que vale 5.000 po. Nadie sabe para qué sirve.',
    ], 'Primero los cristales. SIEMPRE primero los cristales.', 'Diez torres por la sala y ninguna pista. El que haya jugado lo gritará.', oficial(PDF_MINECRAFT, { ca: 22, pv: '20d20+140', v: 'caminar 30 volar 120', salv: 'con 13 int 6 sab 8', hab: 'percepcion 14 sigilo 8', res: 'ig', inm: 'ne', ic: 'hechizado asustado', sent: 'visión en la oscuridad 240 pies, percepción pasiva 24', idi: 'dracónico', exacta: true })],
  ],

  stranger: [
    ['Demodragon', 'Demodragón', 'spiked-dragon-head', '19 10 15 8 12 10', [
      '*Ataque múltiple|Hace dos ataques de Mordisco.',
      'Mordisco|+7|10 pies|2d6+4 perforante y 1d8 ácido',
      '*Aliento ácido (recarga 5-6)|Línea de 30 pies: Destreza CD 13, {4d10} de daño ácido o la mitad.',
    ], ['Presencia funesta|A 120 pies, la luz brillante que no sea mágica se queda en tenue.', 'Regeneración|Recupera 10 puntos de vida al empezar su turno.'], 'Un Demogorgon, un dragón y ninguna reunión previa para evitarlo.', 'Las luces bajan solas cuando se acerca. Baja también las de tu salón.', oficial(DEMODRAGON, { nd: 5, tipo: 'inf', tam: 'E', al: 'CM', ca: 16, pv: '12d12+24', v: 'caminar 40 volar 60', salv: 'con 5 sab 4', res: 'ac fr el', inm: 've', ic: 'hechizado asustado envenenado', sent: 'visión ciega 120 pies, percepción pasiva 11', idi: '—' })],
  ],

  lego: [
    ['Cinderhowl', 'Cinderhowl', 'dragon-head', '27 10 25 16 13 21', ['Mordisco|fue|per|<10|+ig', 'Coletazo de ladrillos|fue|con|<15|El suelo queda lleno de piezas: es terreno difícil y hace {1d4} a quien vaya descalzo.', '!Aliento de fuego|des|cono de 60 pies|ig|'], ['Presencia temible|Quien elija a 120 pies salva con Sabiduría CD {cd car} o queda asustado 1 minuto.', 'Desmontable|Si recibe un crítico, pierde una pieza grande y su CA baja en 1.'], 'Trae instrucciones, pero alguien perdió la página 40.', 'La aventura entera es gratis en D&D Beyond. Y el dragón, en tu estantería.', { nd: 17, tipo: 'dra', tam: 'E', al: 'CM', v: 'caminar 40 trepar 40 volar 80' }],
    ['Pouncy', 'Pouncy, el gatito contemplador', 'behold', '12 15 14 9 13 15', ['Mordisco cariñoso|des|per', 'Rayo de mirada|car|fz|>60|Tira 1d4: 1 empuja 10 pies, 2 duerme, 3 encoge, 4 pide comida.'], ['flota', 'Antes era un gato|Era una bestia desplazadora de compañía. Ronronea por los once ojos.'], 'Alguien le puso un conjuro a la mascota. Ahora flota y juzga.', 'Que se pueda ganar con un ovillo. De los grandes.', { nd: 3, tipo: 'abe', tam: 'M', al: 'N', v: 'caminar 0 volar 30', orientativo: true }],
  ],

  souls: [
    ['Ornstein', 'Ornstein, el Matadragones', 'spear-feather', '20 22 18 14 15 16', ['Lanza relámpago|des|per|<10|+el', '!Carga con rayo|des|línea de 60 pies|el|'], ['Dúo|Mientras Smough siga en pie, los dos actúan en la misma iniciativa.', 'Segunda fase|Si cae Smough, absorbe su poder: crece un tamaño y recupera la mitad de los puntos de vida.'], 'Uno rápido y otro gordo. El problema es la conjunción «y».', 'Un pasillo largo, columnas y los dos a la vez. Sin piedad.', { nd: 13, tipo: 'hum', tam: 'G', al: 'LN' }],
    ['Smough', 'Smough, el Verdugo', 'thor-hammer', '26 8 22 9 11 10', ['Martillo|fue|con|<10|Derriba si falla Fuerza CD {cd fue}.', '!Culetazo|des|a 15 pies a su alrededor|con|y cae derribado.'], ['Dúo|Mientras Ornstein siga en pie, los dos actúan en la misma iniciativa.', 'Segunda fase|Si cae Ornstein, su martillo hace {d .2} de daño de relámpago más y recupera la mitad de los puntos de vida.'], 'Verdugo jefe. Se jubilará cuando os jubile.', 'Que elijan a quién matan primero. No hay respuesta buena.', { nd: 13, tipo: 'hum', tam: 'G', al: 'LM' }],
    ['Dancer of the Boreal Valley', 'Bailarina del Valle Boreal', 'crossed-swords', '18 24 19 13 16 20', ['Espada de fuego|des|cor|<10|+ig', 'Espada oscura|des|cor|<10|+ne', '!Vals|des|a 15 pies a su alrededor|cor|Gira tres veces. A la tercera ya da igual.'], ['A contratiempo|El primer ataque de cada turno contra quien la haya esquivado tiene ventaja.'], 'Precioso. La música, la danza… y ya estás en la hoguera.', 'Describe el baile despacio. Que alguien aplauda antes de tirar.', { nd: 14, tipo: 'hum', tam: 'G', al: 'NM' }],
    ['Smelter Demon', 'Demonio de la fundición', 'fire-ring', '24 12 23 9 12 14', ['Espadón al rojo|fue|cor|<10|+ig', '!Estallido|con|a 20 pies a su alrededor|ig|'], ['Se calienta|Al bajar de la mitad de los puntos de vida, quien empiece el turno a 10 pies recibe {d .2} de daño de fuego.', 'magia'], 'Armadura con chimenea. Cuanto peor le va, más calienta.', 'La sala, pequeña. La temperatura, en aumento. El agua, en la otra punta.', { nd: 12, tipo: 'inf', tam: 'G', al: 'LM' }],
  ],

  who: [
    ['Dalek', 'Dalek', 'dalek-propio', '14 8 18 18 12 6', ['Rayo exterminador|int|ra|>120', 'Desatascador|fue|con'], ['maquina', 'flota', '¡EX-TER-MI-NAR!|Avisa siempre un segundo antes de disparar. Es una cuestión de principios.', 'Punto débil|Un ataque al ojo (con desventaja) que acierte lo deja cegado 1 minuto. Lo dirá en voz alta.'], 'Genocida galáctico armado con un desatascador.', 'Habla como él. TODO. EL. RATO.', { nd: 7, tipo: 'con', tam: 'M', al: 'LM', v: 'caminar 30 volar 30' }],
    ['Weeping Angel', 'Ángel lloroso', 'angel-wings', '18 20 18 16 17 8', ['Toque|des|ne|El objetivo salva con Carisma CD {cd des} o aparece cien años atrás. Está bien, pero cien años atrás.'], ['Solo si no miras|Mientras alguien lo ve, es una estatua: no se mueve ni recibe daño.', 'Rapidísimo|Si nadie lo mira, se mueve 120 pies por asalto.', 'disfraz|una estatua que llora'], 'No parpadees. (¿Has parpadeado? Has parpadeado.)', 'Juega con las miradas de verdad: si nadie te mira a ti, avanza.', { nd: 9, tipo: 'con', tam: 'M', al: 'NM' }],
    ['Cyberman', 'Cíberman', 'cyborg-face', '18 10 17 14 11 5', ['Puño de acero|fue|con|+el', 'Láser de casco|des|ra|>60'], ['maquina', 'Actualización|Un humanoide que cae a 0 puntos de vida a su lado se convierte en otro en 1d4 horas.', 'Alergia al oro|El oro le hace {d .3} de daño. Sí, tus monedas también.'], 'Quieren actualizarte. No hay botón de «recordármelo mañana».', 'Alguien se dará cuenta de lo del oro. Que duela en la bolsa.', { nd: 4, tipo: 'con', tam: 'M', al: 'LN' }],
  ],
};
