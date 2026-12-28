// Eriador en 2965: notas propias y breves sobre lo que trae el manual, con las cifras que
// se usan en la mesa y la página donde está el texto completo. No lo sustituyen.

// lugares: [etiqueta, nombre, nota, regla, página].
export const TIERRAS = [
  {
    clave: 'comarca', etiqueta: 'La Comarca', nombre: 'The Shire', pagina: 178,
    texto: 'Tierra de hobbits, tranquila porque otros la guardan sin decirlo. Los enanos la cruzan deprisa y casi nadie de dentro sale.',
    gancho: 'Un cartero jura que alguien ha dormido tres noches en el mismo seto.',
    lugares: [
      ['El río Brandivino', 'Brandywine River', 'Baja del lago del Crepúsculo al mar. Solo se cruza bien por dos sitios: el Puente, en el Camino del Este, y el Vado de Sarn, muy al sur.', '', 180],
    ],
  },
  {
    clave: 'crepusculo', etiqueta: 'El Crepúsculo', nombre: 'Evendim', pagina: 179,
    texto: 'Un lago grande y quieto al pie de unas colinas peladas. En verano hay niebla al alba; en invierno se hiela entero.',
    gancho: 'El hielo ha dejado a la vista una puerta que otros años está bajo el agua.',
    lugares: [
      ['Annúminas', 'Annúminas', 'La primera capital del norte. El lago subió hace medio siglo y ahora casi todo está sumergido, con lo que guardara dentro.', '', 180],
      ['La Torre del Oeste', 'The Western Tower', 'Lo único que asoma todo el año. Se llega en barca o andando sobre el hielo. En noches con estrellas y sin luna se ven pasar barcos que ya no existen.', 'Quien los ve y está abatido cambia 1 de Sombra por una cicatriz. Los demás ganan inspiración.', 180],
      ['Eskerdale', 'Eskerdale', 'Una aldea escondida que no quiere visitas, y cada año menos.', 'Encontrarla: Sabiduría CD 20 con Explorar, Cazar o Percepción. Que os reciban: Persuasión CD 15, con desventaja si vais con un montaraz. Hablar con su gente da ventaja en la próxima prueba de Explorar, Cazar o Viajar por la zona.', 181],
    ],
    gente: ['arin-beinion'],
  },
  {
    clave: 'bree', etiqueta: 'El País de Bree', nombre: 'Bree-land', pagina: 182, tabla: 'poney',
    texto: 'Cuatro pueblos donde gente grande y hobbits viven puerta con puerta, en un cruce por el que pasa todo el mundo. Es el refugio más natural para empezar.',
    gancho: 'Los guardas han abierto la armería. Hacía años que nadie encontraba la llave.',
    lugares: [
      ['Bree', 'Bree', 'Un seto alto, un foso y dos puertas que se cierran al anochecer; a partir de ahí, quien llega contesta preguntas. Manda un alcalde al que casi nunca hace falta llamar.', '', 183],
      ['El Poney Pisador', 'The Prancing Pony', 'La posada del cruce: camas buenas, cuartos bajos para hobbits, cuadra y cerveza de la casa. También hay mesa para los montaraces, aunque sea al fondo.', '', 184],
      ['La Hilera del Este', 'East Row', 'La calle más nueva, levantada por refugiados de Tharbad con piedras de su ciudad. Se fían de pocos.', '', 184],
      ['El Prado', 'The Green', 'Mercado, juegos y fiestas, con el ayuntamiento, la armería y la casa del alcalde alrededor.', '', 186],
      ['El Pozo Viejo', 'Old Town Well', 'Dicen que trae suerte a quien se va de viaje.', 'Echa una moneda el día que sales de Bree: ventaja en la primera prueba de un suceso de ese viaje.', 187],
      ['La Casa de los Enanos', 'The Dwarf-house', 'Alojamiento para mercaderes enanos. Vive fijo Luki, el encargado, que canta más de lo que debe.', '', 187],
      ['Combe', 'Combe', 'Pastores y labradores de pocas palabras, sin nadie que los defienda. Últimamente les destrozan las ovejas y culpan a un trol.', 'No es un trol: son trasgos, y se esconden en un agujero de trol vacío.', 187],
      ['Entibo', 'Staddle', 'El más hobbit de los cuatro, con todos sus agujeros unidos por túneles y una abuela que manda más que nadie. La posada es El Farolero.', '', 188],
      ['La fiesta de los anillos de humo', 'Summer Smoke Ring Festival', 'En Entibo, cada víspera del solsticio de verano.', 'Inteligencia, Sabiduría o Carisma con la pipa, CD 20. Al segundo fallo, fuera. El premio es una pipa de 1 moneda de oro que da ventaja al usarla.', 189],
      ['Archet', 'Archet', 'Menos de veinte cabañas bajo los árboles, con vigías en las copas. Hacen los mejores arcos de la región y no se los venden a cualquiera.', '', 189],
      ['El arco de Archet', 'Archet hunting bow', 'Se gana, no se compra: primero, un favor grande al pueblo; después, tres días de caza a solas.', 'Cazar CD 20, dos tiradas al día. Si lo consigues, eliges el arco como recompensa: usa Sabiduría en vez de Destreza al atacar y al daño, y un crítico suma un dado más.', 190],
    ],
    gente: ['barnabas', 'juan-helechal', 'oswald', 'adelardo', 'fitch'],
    ademas: 'Un hobbit de Bree se crea como cualquier hobbit, pero con Perspicacia en vez de Sigilo. Sus virtudes culturales salen de esta lista: Un poni de Bree, Valor desesperado, Gente menuda, Noticias de Bree, El arte de fumar y Duro como raíz vieja.',
  },
  {
    clave: 'chet', etiqueta: 'El Bosque de Chet', nombre: 'The Chetwood', pagina: 191, tabla: 'chet',
    texto: 'Bonito por el borde y muy viejo por dentro. Desde las colinas bajan orcos, lobos y cosas peores, y ya hay cabañas vacías.',
    gancho: 'La gente de Archet ha dejado de contestar a los silbidos del bosque.',
    lugares: [
      ['Los Pantanos de Moscagua', 'Midgewater Marshes', 'Al este del bosque el suelo se vuelve agua y mosquitos. No hay senda que dure dos días en el mismo sitio.', '', 192],
    ],
    gente: ['fitch'],
  },
  {
    clave: 'camino-este', etiqueta: 'El Gran Camino del Este', nombre: 'The Great East Road', pagina: 192, tabla: 'camino-este',
    texto: 'De los Puertos Grises a las Colinas de Hierro, obra de enanos y más vieja que cualquier reino. A ratos es calzada y a ratos, barro.',
    gancho: 'Tres carros de enanos, enteros y cargados, sin nadie alrededor.',
    lugares: [
      ['La Posada Abandonada', 'The Forsaken Inn', 'La última antes de lo salvaje, y se nota: goteras, pulgas y clientes que conviene tener de frente. Al dueño lo llaman Jack.', '', 195],
      ['El Último Puente', 'The Last Bridge', 'Tres arcos sobre el Fontegrís, resbaladizos con lluvia y casi sin pretil. Al otro lado empiezan los trols.', '', 205],
      ['Más allá de las montañas', 'Over the Edge of the Wild', 'El Paso Alto lleva a las Tierras Ásperas. Con el dragón muerto y Valle en pie, pasa más gente que nunca.', '', 192],
    ],
  },
  {
    clave: 'camino-verde', etiqueta: 'El Camino Verde', nombre: 'The Greenway', pagina: 195, tabla: 'camino-verde',
    texto: 'El viejo Camino del Norte, que unía dos reinos y hoy es una franja de hierba. Quedan granjas sueltas, muy cerradas, de gente que aún presume de sus reyes.',
    gancho: 'Una granja entera ha pintado de blanco las piedras del camino y nadie dice por qué.',
    lugares: [
      ['Tharbad', 'Tharbad', 'Una ciudad a medio abandonar desde que la riada se llevó el puente. La gobierna Gurnow, antes bandido, que promete mucho.', '', 205],
    ],
  },
  {
    clave: 'tumulos', etiqueta: 'Las Quebradas de los Túmulos', nombre: 'The Barrow-downs', pagina: 197,
    texto: 'Lomas verdes coronadas de piedras. De día se cruzan deprisa. De noche baja la niebla y algo llama por el nombre.',
    gancho: 'Alguien ha vendido en Bree un broche que tendría que seguir enterrado.',
    lugares: [
      ['La Piedra Fría', 'The Cold Stone', 'Una losa en pie, sola, en mitad de la loma más ancha. Ni al sol se calienta.', 'Subir a la loma trae un tumulario esa noche. Tocar la losa son 2 de Sombra, que se resisten con Carisma CD 15.', 197],
      ['El Gran Túmulo', 'The Great Barrow', 'Galerías muy hondas con decenas de guerreros enterrados y, al fondo, un trono ocupado.', '', 197],
      ['La casa de Tom Bombadil', 'Tom Bombadil’s house', 'Donde nace el Tornasauce, entre el Bosque Viejo y las lomas. El único sitio de por aquí donde se duerme bien.', '', 218],
    ],
    gente: ['rey-tumulario'],
  },
  {
    clave: 'quebradas-norte', etiqueta: 'Las Quebradas del Norte', nombre: 'The North Downs', pagina: 198, tabla: 'ruinas',
    texto: 'Colinas llenas de torres rotas, buena caza y muy mala fama. Una banda la aprovecha para esconderse, y Talandil, un montaraz veterano, busca quien le ayude a echarla.',
    gancho: 'Los bandidos han empezado a irse solos, de noche y sin sus cosas.',
    lugares: [
      ['Fornost', 'Fornost Erain', 'La última capital del norte, saqueada por Angmar. En Bree la llaman la Fosa de los Muertos y no entra nadie, salvo los montaraces.', '', 199],
      ['La Cúpula de la Vista', 'The Dome of Sight', 'Una bóveda medio hundida con un cielo de mosaico, donde se guardaron las piedras que veían lejos.', '', 199],
      ['El salón del trono de Arvedui', 'The Throne Room of Arvedui', 'Dicen que sigue entero bajo tierra, con el trono intacto entre los cascotes.', '', 199],
      ['El archivo del último rey', 'The Records of the Last King', 'Sus libros y lo que habló con los elfos, en una cámara tapiada.', '', 200],
    ],
  },
  {
    clave: 'quebradas-sur', etiqueta: 'Las Quebradas del Sur', nombre: 'The South Downs', pagina: 200,
    texto: 'Cien millas de lomas vacías. Nadie tiene motivos para cruzarlas, y por eso son un buen escondite.',
    gancho: 'Se oye aullar por turnos, como si alguien pasara lista.',
    lugares: [
      ['Las Hoyas Aullantes', 'The Howling Hollows', 'Una red de cuevas con una docena de lobos y, desde hace poco, orcos venidos de las montañas. No dejan testigos.', '', 200],
    ],
    gente: ['burzgul'],
  },
  {
    clave: 'vientos', etiqueta: 'Las Colinas de los Vientos', nombre: 'The Weather Hills', pagina: 202,
    texto: 'Una fila de cerros sin árboles con fortines de la guerra contra Angmar. Desde el camino se ven todos.',
    gancho: 'En la cima hay leña seca y apilada. No la ha dejado ningún montaraz.',
    lugares: [
      ['La Cima de los Vientos', 'Weathertop', 'Un anillo de piedra donde estuvo la torre más alta del norte. Los montaraces dejan allí avisos en clave y algo de comida.', '', 202],
    ],
  },
  {
    clave: 'angmar', etiqueta: 'Angmar', nombre: 'Angmar', pagina: 202,
    texto: 'El reino del Rey Brujo, vacío desde que lo echaron. Hielo, torres muertas y, últimamente, luces dentro. Orcos, trols y montañeses vuelven a subir.',
    gancho: 'El herrero de Bree ha recibido un encargo de cien puntas de lanza, pagado por adelantado.',
    lugares: [
      ['Carn Dûm', 'Carn Dûm', 'La fortaleza helada en el laberinto de las montañas. Se habla de fraguas encendidas; nadie ha vuelto con pruebas.', '', 202],
      ['Monte Gram', 'Mount Gram', 'Trasgos que han vuelto a ser muchos y todavía lo disimulan.', '', 203],
    ],
  },
  {
    clave: 'trols', etiqueta: 'La tierra de los trols', nombre: 'Trollshaws & Ettenmoors', pagina: 203, tabla: 'trols',
    texto: 'Al este del Último Puente, bosque cerrado, castillos en ruinas y cuevas ocupadas. Más al norte, las Landas de Etten: páramo, niebla y más trols todavía.',
    gancho: 'Hay tres estatuas enormes en un claro. La semana pasada había dos.',
    lugares: [],
  },
  {
    clave: 'lindon', etiqueta: 'Lindon y las Montañas Azules', nombre: 'Lindon & the Blue Mountains', pagina: 205,
    texto: 'La costa de los elfos, lo que queda de una tierra mucho mayor que se tragó el mar. Al lado, montañas con minas enanas que llevan abiertas miles de años.',
    gancho: 'Un barco ha vuelto. Los barcos de los Puertos no vuelven.',
    lugares: [
      ['Los Puertos Grises', 'Mithlond', 'De aquí zarpan los que se van para siempre. Los guarda Círdan.', '', 206],
      ['La torre de Elostirion', 'Elostirion', 'En las Colinas de la Torre, con una de las siete piedras videntes bajo llave. Si todavía enseña algo, lo saben muy pocos.', '', 214],
      ['Las Montañas Azules', 'Ered Luin', 'Muchas familias enanas, no todas del linaje de Durin. Son quienes mejor saben qué se cuenta en el camino.', '', 206],
    ],
  },
  {
    clave: 'lejos', etiqueta: 'Más lejos', nombre: 'Other Lands', pagina: 206,
    texto: 'Al sur, el Paso de Rohan y sus jinetes; después, Gondor; y al otro lado de sus montañas, Mordor.',
    gancho: 'Un mercader del sur paga el doble por un mapa de la Comarca.',
    lugares: [
      ['Mordor', 'Mordor', 'Ceniza y roca rodeadas de montañas. Su señor ha vuelto y reconstruye la Torre Oscura; en el sur, esclavos labran campos para alimentar ejércitos.', '', 206],
    ],
  },
];

// Las que salen en la ficha de una tierra. `adversario`: tiene ficha de combate.
export const GENTE = [
  { clave: 'barnabas', etiqueta: 'Barnabás Mantecona', nombre: 'Barnabas Butterbur', oficio: 'Posadero', rasgos: ['Paciente', 'Rústico'], habilidades: 'Perspicacia +6, Investigación +4, Persuasión +3', texto: 'Parece despistado y no se le escapa nada. Sabe, sobre todo, cuándo callarse.', pagina: 124 },
  { clave: 'juan-helechal', etiqueta: 'Juan Helechal', nombre: 'John Ferny', oficio: 'Tratante de caballos', rasgos: ['Astuto', 'Reservado'], habilidades: 'Engaño +5, Perspicacia +2, Percepción +2', texto: 'Vende caballos malos a precio de buenos y acepta plata de forasteros a cambio de nada que quiera explicar.', pagina: 186 },
  { clave: 'oswald', etiqueta: 'Oswald Breeker', nombre: 'Oswald Breeker', oficio: 'Terrateniente de Combe', rasgos: ['Adusto', 'Reservado'], habilidades: 'Perspicacia +4, Investigación +4, Saber antiguo +4, Intimidación +1', texto: 'Medio pueblo lo odia por las rentas. En secreto ayuda a los montaraces y tiene una biblioteca que da ventaja en Saber antiguo sobre Bree y Arnor a quien se la gane.', pagina: 188 },
  { clave: 'adelardo', etiqueta: 'Adelardo Tuk', nombre: 'Adelard Took', oficio: 'Campeón de anillos de humo', rasgos: ['Atrevido', 'Honorable'], habilidades: 'Pipa +6', texto: 'Aprendió dos trucos de un enano y desde entonces no pierde. Si le ganas, paga con gusto.', pagina: 189 },
  { clave: 'fitch', adversario: 'fitch-talltree', etiqueta: 'Fitch Talltree', nombre: 'Fitch Talltree', oficio: 'Guardabosques de Archet', rasgos: ['Fiero', 'Rústico'], texto: 'No ha cumplido treinta y manda en Archet. Busca al trol que mató a su padre, y no sabe esperar.', pagina: 190 },
  { clave: 'arin-beinion', adversario: 'arin-beinion', etiqueta: 'Arin y Beinion', nombre: 'Arin and Beinion', oficio: 'Montaraces', rasgos: ['Fieles'], texto: 'Matrimonio que guarda las ruinas del lago. Ella espera un hijo; él querría irse a Bree, si alguien los relevara.', pagina: 182 },
  { clave: 'burzgul', adversario: 'burzgul', etiqueta: 'Búrzgul', nombre: 'Búrzgul', oficio: 'Caudillo orco', rasgos: [], texto: 'Se ha aliado con los lobos del sur y manda recaderos a Angmar. En Bree no lo sabe nadie.', pagina: 200 },
  { clave: 'rey-tumulario', adversario: 'rey-tumulario', etiqueta: 'El Rey Tumulario', nombre: 'The Wight-king', oficio: 'Señor del Gran Túmulo', rasgos: [], texto: 'Quizá fue rey, quizá sirvió a Angmar. Sale pocas noches y siempre cantando.', pagina: 197 },
];
export const GENTE_POR_CLAVE = Object.fromEntries(GENTE.map((g) => [g.clave, g]));

// Tablas de d12. filas: [hasta, título, qué pasa, adversarios].
export const TABLAS = [
  {
    clave: 'poney', etiqueta: 'Una noche en el Poney', nombre: 'An Evening at the Prancing Pony', pagina: 185,
    filas: [
      [1, 'Un sureño preguntón', 'Pregunta de más y de malos modos. ¿Quién le paga?', ['incursor-sureno']],
      [2, 'Un montaraz al fondo', 'No molesta a nadie, y aun así molesta a todos.'],
      [3, 'Familia de Los Gamos', 'Hobbits de visita que quieren cambiar noticias por hierba para pipa.'],
      [4, 'Enanos de paso', 'Van al este o al oeste, pero esta noche solo van a cantar.'],
      [5, 'Refugiados', 'Les quemaron la granja anoche. Lo cuentan si se les pregunta con educación.'],
      [6, 'Fitch busca gente', 'Algo ronda el Bosque de Chet y nadie se apunta a buscarlo.', ['fitch-talltree']],
      [7, 'Va a haber pelea', 'Juan Helechal ha engañado a alguien otra vez, y ese alguien ha traído a sus primos.'],
      [8, 'Todos cantan', 'Quien se una y saque Interpretación CD 15 gana inspiración.'],
      [9, 'Paga un mercader', 'Invita a todos con la bolsa muy a la vista. Dos clientes ya la han visto.', ['salteador']],
      [10, 'Ponis sueltos', 'El mozo entra gritando. ¿Se han soltado o los han soltado?'],
      [11, 'Saqueadores contentos', 'Pagan con monedas antiguas de un túmulo. Alguien querrá recuperarlas.', ['tumulario']],
      [12, 'Gandalf', 'Ha venido por un asunto suyo o a buscaros. Con él, viene a ser lo mismo.'],
    ],
  },
  {
    clave: 'chet', etiqueta: 'Por el Bosque de Chet', nombre: 'Travelling in the Chetwood', pagina: 191,
    filas: [
      [1, 'Un trol con hambre', 'Viene partiendo árboles y ya os ha visto.', ['trol-piedra']],
      [3, 'Una flecha amiga', 'Un cazador os ha tomado por orcos. Ha fallado por poco.'],
      [5, 'Cabaña saqueada', 'Hubo lucha y perdieron los de dentro.', ['arquero-trasgo', 'soldado-orco']],
      [7, 'Os siguen lobos', 'Cazar CD 15 para despistarlos. Si no, atacan en unas horas.', ['lobo-salvaje']],
      [9, 'Suelo falso', 'Barro bajo las hojas. Atletismo CD 15 o un nivel de agotamiento y un día perdido.'],
      [11, 'Trasgos de avanzadilla', 'Os han visto antes que vosotros a ellos y preparan una emboscada.', ['arquero-trasgo']],
      [12, 'Fitch Talltree', 'Si vuestro asunto le parece bien, ayuda. Y si no, os lleva a Archet.', ['fitch-talltree']],
    ],
  },
  {
    clave: 'camino-este', etiqueta: 'Por el Camino del Este', nombre: 'Encounters on the East Road', pagina: 193,
    filas: [
      [1, 'Demasiado cerca', 'Habéis acampado junto a una guarida y su dueño acaba de despertarse.', ['trol-piedra']],
      [2, 'Piedras que se quejan', 'El viento suena raro entre las ruinas y deja a todos sin ganas de hablar.'],
      [3, 'El rey caído', 'Una estatua entre zarzas y, a sus pies, hojas de reyes. Naturaleza CD 15 para reconocerlas: sirven como un botiquín con 1d10 usos.'],
      [4, 'Cuervos', 'Os siguen una milla, de árbol en árbol, y luego se van todos al norte.'],
      [5, 'Ojos junto al fuego', 'Lobos. Intimidación CD 15 los espanta; si no, atacan, y huyen al primer susto serio.', ['lobo-salvaje']],
      [6, 'Un destello', 'El sol da en una pared intacta y, un momento, se ve cómo fue la torre.'],
      [7, 'Mercader perdido', 'Un enano herido que solo quiere llegar a una granja. Da 10 monedas de plata por cabeza.'],
      [8, 'El viajero separado', 'Pide que lo acompañéis a buscar a los suyos. Los suyos os están esperando.', ['bandolero']],
      [9, 'Una luz que os sigue', 'Primero en una torre; después, en otra más cerca. Al rato, en ninguna.'],
      [10, 'Trasgos', 'Uno os sigue el rastro. Percepción CD 15 para verlo; si no, esta noche son más.', ['arquero-trasgo']],
      [11, 'La que canta', 'Una elfa junto al agua, una canción muy vieja y nadie cuando os acercáis.'],
      [12, 'Os seguían ellos', 'Montaraces. Os guían un trecho: ventaja en la próxima prueba de Viajar por el camino.'],
    ],
  },
  {
    clave: 'camino-verde', etiqueta: 'Ruinas del Camino Verde', nombre: 'Ruins along the Greenway', pagina: 196,
    filas: [
      [1, 'Tumba profanada', 'Fue de un capitán. Ahora es de quienes lo derrotaron.', ['espectro-cruel']],
      [2, 'Cuadra vacía, o casi', 'Un caballo salvaje. Trato con animales CD 15 lo calma; por 5 más, se deja montar.'],
      [3, 'La guardia de siempre', 'En una torre con una luna labrada, si hay luna creciente, un centinela pregunta si sois el relevo. Decid que sí.'],
      [4, 'Corro de piedras blancas', 'Lleno de flores. Ningún animal peligroso lo cruza.'],
      [5, 'Una elfa que compone', 'Con paciencia, noche de canciones e inspiración para todos. Con prisas, nada.'],
      [6, 'El granjero cojo', 'Ni es granjero ni cojea. En su granero esperan los demás.', ['incursor-sureno']],
      [7, 'Tras el muro', 'Orcos agachados. Percepción CD 15 para verlos a tiempo.', ['soldado-orco']],
      [8, 'Piedras removidas', 'Percepción CD 15 descubre un túmulo debajo, con alguien en casa.', ['tumulario']],
      [9, 'Granja quemada', 'Investigación CD 15: hay flechas de orco, y nadie salió.'],
      [10, 'Un sureño cansado', 'Pide sitio junto al fuego. Si se lo dais, cuenta cosas de su tierra que no sabe nadie más.'],
      [11, 'Un muerto con estrella', 'Inteligencia CD 10: el broche es de montaraz. Devolverlo a los suyos vale un favor.'],
      [12, 'Hospitalidad antigua', 'Un señor muy anciano os abre su torre. Persuasión CD 15 y al alba tenéis 1 de Sombra menos; la torre, en cambio, ya no está.'],
    ],
  },
  {
    clave: 'ruinas', etiqueta: 'Ruinas de las Quebradas del Norte', nombre: 'Ruins and Broken Stones', pagina: 201,
    filas: [
      [1, 'Siguen aquí', 'Espectros de Angmar que salen de un edificio quemado. Para ellos la guerra no ha acabado.', ['espectro-cruel']],
      [2, 'Una inscripción', 'En la lengua de Númenor. Saber antiguo CD 15 da una pista de la cúpula, el trono o el archivo de Fornost.'],
      [3, 'Alguien detrás', 'Percepción CD 15 para notarlo. Se va en cuanto se le llama.'],
      [4, 'La casa de un noble', 'Aún se puede entrar. Los garabatos de las paredes no son suyos.'],
      [5, 'Saqueadores trabajando', 'Según les habléis, venden o atacan. Llevan 1d3 monedas de oro en hallazgos.', ['bandolero']],
      [6, 'Una batalla que no está', 'Cascos y gritos por todas partes, y el campo vacío.'],
      [9, 'El suelo cede', 'Caéis en una sala enterrada. A ver cómo se sale.'],
      [10, 'Un yelmo real', 'Abollado, con las armas de los reyes de Arnor. Se puede arreglar.'],
      [11, 'El mismo sueño', 'Un soldado os pide a todos que lo enterréis. Percepción CD 15 para dar con él.'],
      [12, 'Bajo el mosaico', 'Investigación CD 15 encuentra la losa suelta. Debajo hay un tesoro mayor.'],
    ],
  },
  {
    clave: 'trols', etiqueta: 'Agujeros de trol', nombre: 'Troll-holes', pagina: 204,
    filas: [
      [1, 'No estaba vacía', 'Lo descubrís cuando ya estáis muy dentro.', ['gran-trol-cavernas']],
      [3, 'Entre raíces', 'Un hoyo de barro bajo un árbol partido. Se baja resbalando y se sube fatal.', ['trol-piedra-jefe']],
      [5, 'Torre desplomada', 'Puede acabar de caerse en cualquier momento, con todos dentro.', ['trol-piedra']],
      [7, 'Cueva corriente', 'Cuatro pasos de fondo. Se esquivaría fácil si no estuviera junto al camino.', ['trol-piedra']],
      [9, 'Detrás de la cascada', 'El dueño entra buceando y sale por el otro lado.', ['trol-piedra']],
      [11, 'En obras', 'Está arrancando árboles para abrirse una entrada.', ['trol-rastrero']],
      [12, 'Se le hizo de día', 'Un trol de piedra a dos pasos de su casa. Investigación CD 15 encuentra un tesoro menor.'],
    ],
  },
];
export const TABLA_POR_CLAVE = Object.fromEntries(TABLAS.map((t) => [t.clave, t]));

// Quiénes son los patronos, dónde se les encuentra y qué suelen pedir.
export const DE_PATRONO = {
  balin: { ventajaNombre: 'Balin’s Counsel', oficio: 'Aventurero y enviado de Erebor', rasgos: ['Entusiasta', 'Honorable'], donde: 'En el camino entre Erebor y las Montañas Azules, o de visita en la Comarca.', pide: 'Noticias de moradas enanas perdidas, y sobre todo de Moria. Prefiere mirar antes que atacar.', pagina: 210 },
  bilbo: { ventajaNombre: 'Bilbo’s Hospitality', oficio: 'Saqueador retirado', rasgos: ['Astuto', 'Bienhablado'], donde: 'En Bolsón Cerrado, casi siempre con el té puesto. Fuera de la Comarca, con enanos.', pide: 'Mapas, historias y recuerdos; a cambio, paga expediciones. Guarda un secreto en el bolsillo del chaleco y lo toca demasiado.', pagina: 211 },
  cirdan: { ventajaNombre: 'The Shipwright’s Foresight', oficio: 'Emisario y maestro del saber', rasgos: ['Señorial', 'Paciente'], donde: 'En los Puertos Grises. Por él habla y viaja Galdor.', pide: 'Que los caminos al mar sigan abiertos y que no se pierda lo que se sabe.', pagina: 213 },
  gandalf: { ventajaNombre: 'The Wisdom of the Grey Pilgrim', oficio: 'Mago y aventurero', rasgos: ['Atrevido', 'Astuto'], donde: 'Donde haga falta, no donde se le llame. En Eriador cita en el Poney Pisador.', pide: 'Que os mováis: avisar a unos, convencer a otros y mirar donde nadie quiere.', pagina: 215 },
  gilraen: { ventajaNombre: 'Gilraen’s Folk', oficio: 'Consejera y vidente', rasgos: ['Adusta', 'Cauta'], donde: 'En Rivendel, o con los montaraces cerca de las Quebradas del Norte. Nunca muchas semanas fuera.', pide: 'Acabar con lo que ronda los caminos de Arnor. A cambio, refugios y víveres escondidos.', pagina: 217 },
  'tom-baya': { ventajaNombre: 'Master of Wood, Water and Hill', oficio: 'El Señor y la Hija del Río', rasgos: ['Distraído', 'Alegre', 'Bella', 'Bienhablada'], donde: 'Entre el Bosque Viejo y los Túmulos. De ahí no salen.', pide: 'Poca cosa: un ternero perdido, un tumulario revuelto.', pagina: 218 },
};

// Lo que se cuenta en 2965, para situar la campaña.
export const ANIOS = [
  ['2941', 'Trece enanos y un hobbit van a por un dragón. El dragón muere, Erebor tiene rey y Valle vuelve a levantarse.'],
  ['2942', 'Bilbo vuelve a casa con un anillo del que no sospecha nada.'],
  ['2949', 'Gandalf y Balin lo visitan. Le ofrecen otra aventura y dice que no.'],
  ['2951', 'Sauron se muestra en Mordor y empieza a reconstruir su torre. Los Nazgûl recuperan Dol Guldur.'],
  ['2953', 'El Concilio Blanco habla de los Anillos. Saruman asegura que el Único se perdió en el mar y se queda con Isengard.'],
  ['2955', 'En Eriador se ve una clase nueva de trol, que obedece a Mordor.'],
  ['2956', 'Aragorn y Gandalf se conocen.'],
  ['2957 a 2965', 'Llegan malas noticias del este con cada caravana. Aquí empieza vuestra campaña.'],
];

// Hasta dónde llega un éxito mágico: [habilidad, qué permite].
export const EXITO_MAGICO = [
  ['Atletismo', 'Subir una pared lisa sin cuerda o saltar 20 pies con todo encima.'],
  ['Acrobacias', 'Correr sobre una cuerda o sobre nieve recién caída.'],
  ['Juego de manos', 'Que algo desaparezca delante de todos.'],
  ['Sigilo', 'Esconderte sin tener dónde.'],
  ['Investigación', 'Ir derecho a lo que está escondido.'],
  ['Medicina', 'Curar un veneno o una enfermedad con las manos.'],
  ['Naturaleza', 'Saber el tiempo exacto que hará.'],
  ['Saber antiguo', 'Recordar un hecho como si lo hubieras visto.'],
  ['Acertijos', 'Resolver el que no tiene solución.'],
  ['Trato con animales', 'Hablar con uno y entenderlo.'],
  ['Explorar', 'Conocer de golpe todo lo que os rodea.'],
  ['Cazar', 'Encontrar una presa donde no la hay.'],
  ['Perspicacia', 'Leer lo que alguien piensa en ese instante.'],
  ['Percepción', 'Ver a oscuras, muy lejos o lo que otros no ven.'],
  ['Viajar', 'Tener la ruta en la cabeza como si fuera un mapa.'],
  ['Engaño', 'Que se crean una mentira imposible.'],
  ['Intimidación', 'Parecer más alto mientras la luz baja.'],
  ['Interpretación', 'Que quien escucha vea lo que cantas.'],
  ['Persuasión', 'Que tu voz suene como ninguna otra.'],
  ['Herramientas', 'Hacer algo que parezca mágico, o abrir lo que cerró la magia.'],
];

// Reglas optativas y poco usadas: [etiqueta, nombre, nota, página].
export const VARIANTES = [
  ['Zonas peligrosas', 'Perilous Areas', 'Un pantano o un paso con grado de peligro os detiene al entrar: hay que resolver tantos sucesos como su grado antes de salir. El viaje de la campaña ya lo lleva.', 103],
  ['Los dados del Anillo Único', 'Using The One Ring’s dice', 'En vez del d20, suma 3d6; con ventaja, 4d6. Con desventaja, los 1, 2 y 3 valen cero. Al atacar, dos seises son un crítico (tres con desventaja) y si nada pasa de 3, fallas.', 22],
  ['A escondidas', 'Stealth', 'De viaje se puede ir con sigilo a media velocidad, si no es en campo abierto.', 104],
  ['La vuelta a casa', 'There and Back Again', 'Las reglas del viaje no hacen falta para volver, salvo que el regreso importe.', 101],
  ['¿Y el Anillo Único?', 'Discovering the One Ring', 'Con las tablas de tesoro no sale. Lo más parecido sería un artefacto bendito con Sigilo que, con los años, descubre otra bendición, la que más desea quien lo lleva. Y todas las maldiciones.', 137],
];

// Para quien dirige.
export const DIRIGIR = [
  { clave: 'papeles', etiqueta: 'Tres trabajos a la vez', nombre: 'The Qualities of a Loremaster', pagina: 118, puntos: [
    ['Preparar la escena', 'Dónde, cuándo y quién está. Un detalle o dos bastan, más algo que obligue a hacer algo.'],
    ['Arbitrar', 'Las mismas reglas para todos, también cuando os estropean el plan.'],
    ['Contar', 'No escribáis el final. Pensad qué quiere el Enemigo y dejad que ellos lo estorben.'],
  ] },
  { clave: 'canon', etiqueta: 'Si alguien dice que eso no fue así', nombre: 'Canon and the Loremaster', pagina: 120, puntos: [
    ['Quien lo contó pudo equivocarse', 'Los libros son memorias de alguien. Y hay mil sitios de los que no dicen nada.'],
    ['Lo que importa es la gente', 'Una fecha se puede mover. Que un personaje actúe como nunca actuaría, no.'],
  ] },
  { clave: 'preguntas', etiqueta: 'Cinco preguntas antes de empezar', nombre: 'Adventuring in Middle-earth', pagina: 121, puntos: [
    ['¿Cuándo?', 'La estación cambia el paisaje y también los peligros. Y cada año pasa algo ahí fuera.'],
    ['¿Dónde?', 'Un sitio con nombre si hace falta; si no, cualquier ruina cerca de donde estén.'],
    ['¿Qué pasa?', 'Un rumor, un problema o un susto. Pequeño: lo grande se hace con muchos pequeños.'],
    ['¿Por qué ellos?', 'Mirad su vocación, su trasfondo y lo que ya han vivido.'],
    ['¿Con quién?', 'Un personaje famoso luce más pidiendo ayuda que dándola.'],
  ] },
  { clave: 'hitos', etiqueta: 'Hacer un lugar para explorar', nombre: 'Landmarks', pagina: 221, puntos: [
    ['Nombre y rumor', 'Lo que se dice en la posada, medio verdad.'],
    ['Saber antiguo', 'Lo que averigua quien investiga, con CD 15 o más.'],
    ['Qué fue y qué es', 'Tres líneas para vosotros, y qué puede pasar al acercarse.'],
    ['Plano y salas', 'Quién hay, qué guarda y qué estorba.'],
    ['Planes ajenos', 'Lo que hará el resto del mundo mientras ellos miran la puerta.'],
  ] },
  { clave: 'pnj', etiqueta: 'Un personaje en un minuto', nombre: 'Nonplayer Characters', pagina: 124, puntos: [
    ['Un oficio y dos rasgos', '«Guarda, adusta y cotilla» ya es alguien. Las cifras, solo si va a haber tiradas.'],
  ] },
];

// La aventura del manual, en esquema: qué hay en cada sitio y qué se tira. El texto, en el libro.
export const ESTRELLA = {
  etiqueta: 'La estrella de la niebla', nombre: 'The Star of the Mist', pagina: 222,
  texto: 'La aventura de muestra del manual: una luz azul en las montañas del sur, bandidos en la entrada y una maldición muy vieja dentro. Aquí van solo las cifras; para dirigirla hace falta el libro.',
  adversarios: ['incursor-sureno', 'salteador', 'jefe-matones', 'bandolero', 'morador-marjal', 'dama-elwen'],
  pasos: [
    ['El campamento', 'Un incursor sureño por héroe. Su espía, un bandolero, huye si puede y suelta la pasarela.', 223],
    ['El barranco', 'Veinte pies. Pasarela con herramientas de carpintero CD 15, bajar y subir con Atletismo CD 15, o un éxito mágico. De 25 a 100 PX por cabeza.', 224],
    ['La despensa', '2d6 monedas de oro robadas. Quedárselas es 1 de Sombra (Sabiduría CD 10).', 224],
    ['Las cámaras inundadas', '2 de Sombra al entrar (Carisma CD 10). Moradores del marjal, uno por cada dos héroes; hobbits y enanos pelean en el agua con desventaja. Hay un tesoro menor.', 225],
    ['Las ruinas', 'Leer las pintadas son 2 de Sombra (Inteligencia CD 15). La dama vuelve cada vez que se la vence mientras no se rompa la maldición.', 226],
    ['La torre', 'La maldición se rompe arriba. Debajo espera un tesoro mayor.', 229],
    ['El concilio de abajo', 'Público abierto. Pedir una salida es razonable sin maldición y atrevido con ella.', 231],
  ],
};
