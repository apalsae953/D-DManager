// Eriador en 2965, tal como lo cuenta el manual: nombres, cifras y sucesos exactos, con
// redacción propia y la página donde está el texto completo.

// lugares: [etiqueta, nombre, nota, regla, página].
export const TIERRAS = [
  {
    clave: 'comarca', etiqueta: 'La Comarca', nombre: 'The Shire', pagina: 178,
    texto: 'Tierra de hobbits, tranquila porque otros la guardan sin decirlo. Los enanos la cruzan deprisa y casi nadie de dentro sale.',
    gancho: 'Se rumorea que algún trol se cuela por los Páramos del Norte.',
    lugares: [
      ['El río Brandivino', 'Brandywine River', 'Baja del lago Evendim al mar. Solo se cruza bien por dos sitios: el Puente, en el Camino del Este, y el Vado de Sarn, muy al sur.', '', 180],
    ],
  },
  {
    clave: 'crepusculo', etiqueta: 'El lago Evendim', nombre: 'Lake Evendim', pagina: 179,
    texto: 'Un lago grande y quieto al pie de las Colinas de Evendim, de orillas blancas y arenosas. A finales de verano y en invierno lo cubre la niebla, y en los meses fríos se hiela entero.',
    gancho: 'Dicen que en medio del lago hay islotes sin explorar, y que la niebla la invocó una magia antigua para esconder lo que guardan.',
    lugares: [
      ['Annúminas', 'Annúminas', 'La primera capital del norte. El lago subió hace medio siglo y ahora casi todo está sumergido, con lo que guardara dentro.', '', 180],
      ['La Torre del Oeste', 'The Western Tower', 'Lo único que asoma todo el año. Se llega en barca o andando sobre el hielo. En noches con estrellas y sin luna se ven pasar barcos que ya no existen.', 'Quien los ve y está abatido cambia 1 de Sombra por una cicatriz. Los demás ganan inspiración.', 180],
      ['Las Colinas de Evendim', 'The Hills of Evendim', 'Dan al lago su nombre élfico, Nenuial, «el Lago del Crepúsculo». Hoy son un sitio salvaje por el que bajan trols a la caza de viajeros.', '', 181],
      ['Eskerdale', 'Eskerdale', 'Una aldea de hombres escondida en un valle, que caza y pesca en el lago. Desde que la dirige Oswin se ha ido cerrando, y los montaraces temen que haya caído en una maldición.', 'Encontrarla: Sabiduría CD 20 con Explorar, Cazar o Percepción. Que os reciban: Persuasión CD 15, con desventaja si vais con un montaraz. Hablar con su gente da ventaja en la próxima prueba de Explorar, Cazar o Viajar por la zona.', 181],
    ],
    gente: ['arin-beinion'],
  },
  {
    clave: 'bree', etiqueta: 'El País de Bree', nombre: 'Bree-land', pagina: 182, tabla: 'poney',
    texto: 'Cuatro pueblos donde gente grande y hobbits viven puerta con puerta, en un cruce por el que pasa todo el mundo. Es el refugio más natural para empezar.',
    gancho: 'En las noches sin luna, un espectro ronda las ruinas de la Casa Alta de Combe.',
    lugares: [
      ['Bree', 'Bree', 'Un seto alto, un foso y dos puertas que se cierran al anochecer; a partir de ahí, quien llega contesta preguntas. El alcalde es Cole Pickthorn, y casi nunca hace falta llamarlo.', '', 183],
      ['El Poney Pisador', 'The Prancing Pony', 'La posada del cruce, de Barnabás Mantecona: camas de plumas, cuartos en la planta baja para hobbits, cuadra y una cerveza hecha allí, la Mejor de Barnabás. También hay mesa para los montaraces, aunque sea al fondo.', '', 184],
      ['La Hilera del Este', 'East Row', 'La calle más nueva, levantada por refugiados de Tharbad con piedras de su ciudad. Se fían de pocos.', '', 184],
      ['El Prado', 'The Green', 'Mercado, juegos y fiestas. Alrededor están la Casa de Cuentas, la Armería de los guardas y la Casa del Alcalde.', '', 186],
      ['La casa de Helechal', 'Ferny’s House', 'La menos acogedora de la Hilera del Este. John Helechal vende a buen precio caballos muy malos y trata con forasteros.', '', 186],
      ['La ladera baja', 'Lower Hillside', 'La «ciudad vieja»: casas de piedra de artesanos orgullosos de su linaje, con hobbits que viven y trabajan en los sótanos. Al sur está la cantera.', '', 186],
      ['La ladera alta', 'Upper Hillside', 'La «ciudad nueva», más humilde y casi toda de hobbits. Aquí están la escuela, abierta a todos, y la herrería más grande.', '', 187],
      ['El Pozo Viejo', 'Old Town Well', 'Dicen que trae suerte a quien bebe de él antes de salir de viaje.', 'Echa una moneda el mismo día que sales de Bree: ventaja en tu primera prueba para resolver un suceso de ese viaje.', 187],
      ['La Casa de los Enanos', 'The Dwarf-house', 'Alojamiento para mercaderes enanos. El único que vive allí siempre es Luki, el encargado, de barba gris y canciones subidas de tono.', '', 187],
      ['Combe', 'Combe', 'Pastores y labradores de pocas palabras, castigados por las riadas y sin nadie que los defienda. Últimamente les destrozan el ganado y se habla de un trol.', 'No es un trol: son trasgos, y se esconden en un agujero de trol abandonado, en las colinas del norte. Si no se los echa, llegarán más.', 187],
      ['Entibo', 'Staddle', 'El más hobbit de los cuatro, con todos sus agujeros unidos por túneles y una abuela que manda más que nadie. La posada es El Farolero, de Karla Tunnelly.', '', 188],
      ['La fiesta de los anillos de humo', 'Summer Smoke Ring Festival', 'En Entibo, cada víspera del solsticio de verano.', 'Inteligencia, Sabiduría o Carisma con la pipa, CD 20. Al segundo fallo, fuera. El premio es una pipa de 1 moneda de oro que da ventaja al usarla.', 189],
      ['Archet', 'Archet', 'Menos de veinte cabañas bajo los árboles, con vigías en las copas. La posada es El Flechero Verde. Hacen los mejores arcos de la región y no se los venden a cualquiera.', '', 189],
      ['El arco de Archet', 'Archet hunting bow', 'Se gana, no se compra: primero, un favor grande al pueblo; después, tres días de caza a solas.', 'Cazar CD 20, con dos tiradas al día durante tres días. Si lo consigues, eliges el arco como tu próxima recompensa o lo cambias por una que ya tengas: usa Sabiduría en vez de Destreza al atacar y al daño, y un crítico suma un dado más.', 190],
    ],
    gente: ['barnabas', 'juan-helechal', 'oswald', 'adelardo', 'fitch'],
    ademas: 'Un hobbit de Bree se crea como cualquier hobbit, pero con Perspicacia en vez de Sigilo. Sus virtudes culturales salen de esta lista: Poni de Bree, Valiente en un aprieto, Gente pequeña, Extraño como noticias de Bree, El arte de fumar y Duro como raíces de árbol viejo.',
  },
  {
    clave: 'chet', etiqueta: 'El Bosque de Chet', nombre: 'The Chetwood', pagina: 191, tabla: 'chet',
    texto: 'Bonito por el borde y muy viejo por dentro. Desde las colinas bajan orcos, lobos y cosas peores, y ya hay cabañas vacías.',
    gancho: 'Fitch Talltree ha prohibido a los suyos adentrarse solos en el bosque. Ya hay cabañas abandonadas y quemadas.',
    lugares: [
      ['Los Pantanos de Moscagua', 'Midgewater Marshes', 'Al este del bosque el suelo se vuelve agua y mosquitos. No hay senda que dure dos días en el mismo sitio.', '', 192],
    ],
    gente: ['fitch'],
  },
  {
    clave: 'camino-este', etiqueta: 'El Gran Camino del Este', nombre: 'The Great East Road', pagina: 192, tabla: 'camino-este',
    texto: 'De los Puertos Grises a las Colinas de Hierro, obra de enanos y más vieja que cualquier reino. A ratos es calzada y a ratos, barro.',
    gancho: 'En las noches frías y sin luna se ven luces extrañas dentro de los castillos rotos.',
    lugares: [
      ['La Posada Abandonada', 'The Forsaken Inn', 'La última antes de lo salvaje, y se nota: goteras, pulgas y clientes que conviene tener de frente. Una manta con piojos cuesta otra moneda de plata. Al dueño, que no dice su nombre, lo llaman Jack el Abandonado.', '', 195],
      ['El Último Puente', 'The Last Bridge', 'Tres arcos de piedra sobre el Fontegrís, a unas cien millas de la Cima de los Vientos. Resbala con la lluvia y el pretil llega a la rodilla. Al otro lado empieza la tierra de los trols.', '', 205],
      ['Más allá de las montañas', 'Over the Edge of the Wild', 'El Paso Alto lleva a las Tierras Ásperas. Con el dragón muerto y Valle en pie, pasa más gente que nunca.', '', 192],
    ],
  },
  {
    clave: 'camino-verde', etiqueta: 'El Camino Verde', nombre: 'The Greenway', pagina: 195, tabla: 'camino-verde',
    texto: 'El viejo Camino del Norte, que unía dos reinos y hoy es una franja de hierba. Quedan granjas sueltas, muy cerradas, de gente que aún presume de sus reyes.',
    gancho: 'Cada vez que alguien cava unos pies, bajo su casa aparecen edificios antiguos.',
    lugares: [
      ['Tharbad', 'Tharbad', 'Una ciudad a medio abandonar desde que la riada se llevó el puente. La gobierna Gurnow, antes bandido, que ha prometido reparar el puente y guardar el camino. El suplemento Ruins of the Lost Realm cuenta más.', '', 205],
    ],
  },
  {
    clave: 'tumulos', etiqueta: 'Las Quebradas de los Túmulos', nombre: 'The Barrow-downs', pagina: 197,
    texto: 'Lomas verdes coronadas de piedras. De día se cruzan deprisa. De noche baja la niebla y algo llama por el nombre.',
    gancho: 'Quien se pierde en la niebla oye voces frías que lo llaman desde debajo del suelo.',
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
    gancho: 'Talandil, un montaraz veterano, busca aventureros que lo ayuden a echar a los bandidos.',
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
    gancho: 'Entre los lobos corre la voz, y criaturas peores están llegando a las colinas.',
    lugares: [
      ['Las Hoyas Aullantes', 'The Howling Hollows', 'Una red de cuevas con una docena de lobos y, desde hace poco, orcos venidos de la Puerta de los Trasgos. Por ahora esperan, y no dejan testigos.', '', 200],
    ],
    gente: ['burzgul'],
  },
  {
    clave: 'vientos', etiqueta: 'Las Colinas de los Vientos', nombre: 'The Weather Hills', pagina: 202,
    texto: 'Una fila de cerros sin árboles con fortines de la guerra contra Angmar. Desde el camino se ven todos.',
    gancho: 'En la cima suelen aparecer notas en clave y provisiones que dejan los montaraces.',
    lugares: [
      ['La Cima de los Vientos', 'Weathertop', 'Un anillo de piedra donde estuvo la torre más alta del norte. Los montaraces dejan allí avisos en clave y algo de comida.', '', 202],
    ],
  },
  {
    clave: 'angmar', etiqueta: 'Angmar', nombre: 'Angmar', pagina: 202,
    texto: 'El reino del Rey Brujo, vacío desde que lo echaron. Hielo, torres muertas y, últimamente, luces dentro. Orcos, trols y montañeses vuelven a subir.',
    gancho: 'Los Sabios temen que un nuevo siervo de Sauron haya ocupado la fortaleza.',
    lugares: [
      ['Carn Dûm', 'Carn Dûm', 'La fortaleza helada en el laberinto de las montañas. Se habla de fraguas encendidas; nadie ha vuelto con pruebas.', '', 202],
      ['Monte Gram', 'Mount Gram', 'Fue la guarida de Golfimbul, al que mató Bandobras Tuk. Orcos, trasgos y algún trol vuelven a ser tantos como en los días de Angmar, y todavía lo disimulan.', '', 203],
    ],
  },
  {
    clave: 'trols', etiqueta: 'La tierra de los trols', nombre: 'Trollshaws & Ettenmoors', pagina: 203, tabla: 'trols',
    texto: 'Al este del Último Puente, bosque cerrado, castillos en ruinas y cuevas ocupadas. Más al norte, las Landas de Etten: páramo, niebla y más trols todavía.',
    gancho: 'Los trols están tan desatados que han asaltado hasta los túneles de los trasgos del Monte Gram.',
    lugares: [],
  },
  {
    clave: 'lindon', etiqueta: 'Lindon y las Montañas Azules', nombre: 'Lindon & the Blue Mountains', pagina: 205,
    texto: 'La costa de los elfos, lo que queda de una tierra mucho mayor que se tragó el mar. Al lado, montañas con minas enanas que llevan abiertas miles de años.',
    gancho: 'Muy pocos de los Sabios saben si la Piedra de Elendil todavía enseña algo.',
    lugares: [
      ['Los Puertos Grises', 'Mithlond', 'De aquí zarpan los que se van para siempre. Los guarda Círdan.', '', 206],
      ['La torre de Elostirion', 'Elostirion', 'En las Colinas de la Torre, con una de las siete piedras videntes bajo llave. Si todavía enseña algo, lo saben muy pocos.', '', 214],
      ['Las Montañas Azules', 'Ered Luin', 'Aquí estuvieron Nogrod y Belegost. Siguen abiertas muchas minas, sobre todo en el sur, de familias que no siempre son del linaje de Durin. Quien pasa por el camino es la mejor fuente de noticias.', '', 206],
    ],
  },
  {
    clave: 'lejos', etiqueta: 'Más lejos', nombre: 'Other Lands', pagina: 206,
    texto: 'Al sur, el Paso de Rohan y sus jinetes; después, Gondor; y al otro lado de sus montañas, Mordor.',
    gancho: 'En veinte años, los siervos de Sauron han perforado las colinas de la Puerta Negra y llenado los túneles de armas.',
    lugares: [
      ['Mordor', 'Mordor', 'Ceniza y roca rodeadas de montañas. Su señor ha vuelto y reconstruye la Torre Oscura; en el sur, esclavos labran campos para alimentar ejércitos.', '', 206],
    ],
  },
];

// Las que salen en la ficha de una tierra. `adversario`: tiene ficha de combate.
export const GENTE = [
  { clave: 'barnabas', etiqueta: 'Barnabás Mantecona', nombre: 'Barnabas Butterbur', oficio: 'Posadero', rasgos: ['Paciente', 'Rústico'], habilidades: 'Perspicacia +6, Investigación +4, Persuasión +3', texto: 'Tener la posada limpia es para él cuestión de orgullo familiar. Hay quien lo cree despistado, pero es observador, sabe calar a la gente y sabe cuándo callarse.', pagina: 124 },
  { clave: 'juan-helechal', etiqueta: 'John Helechal', nombre: 'John Ferny', oficio: 'Tratante de caballos', rasgos: ['Astuto', 'Reservado'], habilidades: 'Engaño +5, Perspicacia +2, Percepción +2', texto: 'Vende caballos malos a precio de buenos y acepta plata de forasteros a cambio de nada que quiera explicar.', pagina: 186 },
  { clave: 'oswald', etiqueta: 'Oswald Breeker', nombre: 'Oswald Breeker', oficio: 'Terrateniente de Combe', rasgos: ['Adusto', 'Reservado'], habilidades: 'Perspicacia +4, Investigación +4, Saber antiguo +4, Intimidación +1', texto: 'Medio pueblo lo odia por las rentas. En secreto ayuda a los montaraces y tiene una biblioteca que da ventaja en Saber antiguo sobre Bree y Arnor a quien se la gane.', pagina: 188 },
  { clave: 'adelardo', etiqueta: 'Adelardo Tuk', nombre: 'Adelard Took', oficio: 'Campeón de anillos de humo', rasgos: ['Atrevido', 'Honorable'], habilidades: 'Pipa +6', texto: 'Le encanta hacer anillos de humo. Aprendió algún truco de Balin en Bolsón Cerrado, y el que gana premios es una nube en forma de seta que llama «el paraguas».', pagina: 189 },
  { clave: 'fitch', adversario: 'fitch-talltree', etiqueta: 'Fitch Talltree', nombre: 'Fitch Talltree', oficio: 'Guardabosques de Archet', rasgos: ['Fiero', 'Rústico'], texto: 'No ha cumplido treinta y manda en Archet. Un trol de piedra mató a su padre cuando este lo salvaba, y la venganza lo ciega. El trol lo sabe y le ha tendido una trampa en una ruina de las Colinas de los Vientos.', pagina: 190 },
  { clave: 'arin-beinion', adversario: 'arin-beinion', etiqueta: 'Arin y Beinion', nombre: 'Arin and Beinion', oficio: 'Montaraces', rasgos: ['Fieles', 'Bienhablada (Arin)', 'Leal (Beinion)'], texto: 'Matrimonio que guarda las ruinas de Annúminas y devuelve a los viajeros perdidos a tierras seguras. Arin espera un hijo; Beinion querría dejar la guardia y vivir en Bree, y quizá acepten si alguien los releva.', pagina: 182 },
  { clave: 'burzgul', adversario: 'burzgul', etiqueta: 'Búrzgul', nombre: 'Búrzgul', oficio: 'Caudillo orco', rasgos: [], texto: 'Vino de la Puerta de los Trasgos a unirse a los lobos de las Hoyas Aullantes, por consejo de Ash, un jefe lobo negro de ojos amarillos. Manda recaderos a Angmar y a las Montañas Nubladas, y no lo sabe nadie.', pagina: 200 },
  { clave: 'rey-tumulario', adversario: 'rey-tumulario', etiqueta: 'El Rey Tumulario', nombre: 'The Wight-king', oficio: 'Señor del Gran Túmulo', rasgos: [], texto: 'Unos dicen que fue el último rey de Cardolan; otros, un capitán de Angmar. Un guerrero sin carne, de yelmo rajado y hoja mellada en la mano izquierda. Solo sale de noche, cantando en la lengua común y en la negra.', pagina: 197 },
];
export const GENTE_POR_CLAVE = Object.fromEntries(GENTE.map((g) => [g.clave, g]));

// Tablas de d12. filas: [hasta, título, original, qué pasa, adversarios que nombra el manual].
export const TABLAS = [
  {
    clave: 'poney', etiqueta: 'Una noche en el Poney Pisador', nombre: 'An Evening at the Prancing Pony', pagina: 185,
    filas: [
      [1, 'Un sureño al acecho', 'Skulking Southerner', 'De cara cetrina, ronda por las sombras de la sala, hace preguntas groseras y acosa a la gente para sacarle noticias de Bree.'],
      [2, 'Un montaraz de mala fama', 'Ill-Favoured Ranger', 'Un montaraz del norte está tranquilo en un rincón. Algunos lo miran mal o murmuran, y nadie sabe qué hace aquí.'],
      [3, 'Visita de Los Gamos', 'Visitors from Buckland', 'Unos hobbits de Los Gamos han venido a ver a unos primos lejanos y a cambiar algo por hierba para pipa de aquí.'],
      [4, 'Enanos de viaje', 'Dwarf Travellers', 'Van hacia la tierra de los suyos por el Camino, prueban la Mejor de Barnabás y han empezado a cantar a voces.'],
      [5, 'Refugiados del Camino Verde', 'Greenway Refugees', 'Una familia busca refugio. Desconfían, pero a quien pregunte con educación le cuentan que anoche les saquearon y quemaron la granja.'],
      [6, 'Fitch Talltree', 'Fitch Talltree', 'El guardabosques de Archet busca guerreros para dar caza a algo nuevo que ronda el Bosque de Chet. No está teniendo suerte.', ['fitch-talltree']],
      [7, 'Va a haber pelea', 'Impending Brawl', 'John Helechal toma una pinta y varios clientes están muy enfadados con él. Discuten a voces y van a llegar a las manos.'],
      [8, 'Una balada animada', 'Rousing Ballad', 'Toda la sala canta baladas de héroes y de hogares. Quien se una y supere Carisma (Interpretación) CD 15 gana inspiración.'],
      [9, 'Alguien enseña el dinero', 'Showing Some Coin', 'Un mercader rico está de paso y ha invitado a todos. Unos bebedores poco recomendables no le quitan ojo a la bolsa.'],
      [10, '¡Ponis sueltos en el Poney!', 'Ponies Loose at The Pony!', 'El mozo de cuadra entra gritando que los caballos se han escapado del establo. ¿Un descuido o un intento de robo?'],
      [11, 'Cazatesoros fanfarrones', 'Bragging Treasure Hunters', 'Unos saqueadores de tumbas gastan lo que dicen haber sacado de un túmulo. Las monedas son antiguas y tienen una escritura extraña.'],
      [12, 'El Peregrino Gris', 'The Grey Pilgrim', 'Gandalf en persona, y toda la casa está alborotada. Quizá va a un asunto secreto, o quizá os busca para que lo ayudéis contra una amenaza oculta.'],
    ],
  },
  {
    clave: 'chet', etiqueta: 'Por el Bosque de Chet', nombre: 'Travelling in the Chetwood', pagina: 191,
    filas: [
      [1, 'Trol de las Colinas de los Vientos', 'Troll of the Weather Hills', 'Un trol de piedra cruza el bosque a golpes, sin esconderse. Os ve y ataca al momento: quiere carne fresca.', ['trol-piedra']],
      [3, 'Os toman por orcos', 'Mistaken for Orcs', 'Un cazador del bosque os dispara una flecha desde lejos, escondido. Con tan poca luz, le habéis parecido orcos.'],
      [5, 'Una cabaña abandonada', 'Abandoned Homestead', 'Parece saqueada por trasgos, y hay señales de una lucha sangrienta.'],
      [7, 'Os cazan los lobos', 'Hunted by Wolves', 'Una manada pequeña os sigue el rastro. Sabiduría (Cazar) CD 15 para despistarla; si no, es probable que ataque en las próximas horas.', ['lobo-salvaje']],
      [9, 'Un sumidero', 'Sinkhole', 'Os hundís en un barrizal escondido bajo hojas y líquenes. Fuerza (Atletismo) CD 15; si fallas, un nivel de agotamiento y un día de viaje perdido.'],
      [11, 'Exploradores trasgos', 'Goblin Scouts', 'Han bajado de las Colinas de los Vientos a reconocer el bosque. Os han visto e intentarán tenderos una emboscada.'],
      [12, 'Fitch Talltree', 'Fitch Talltree', 'El guardabosques de Archet en persona. Según a qué vayáis, os ayuda o os cuenta qué pasa en el bosque. También puede llevaros a Archet.', ['fitch-talltree']],
    ],
  },
  {
    clave: 'camino-este', etiqueta: 'Encuentros en el Camino del Este', nombre: 'Encounters on the East Road', pagina: 193,
    filas: [
      [1, 'Agujero de trol', 'Troll-hole', 'Os acercáis demasiado a una guarida y despertáis a un trol de piedra, que sale dispuesto a comeros.', ['trol-piedra']],
      [2, 'Piedras lastimeras', 'Mournful Stones', 'Un viento extraño aúlla entre las piedras rotas de una ruina. Es frío como no debería, y su melancolía os cala hasta los huesos.'],
      [3, 'El rey caído', 'Fallen King', 'Entre las zarzas hay una estatua derribada de un rey y, a sus pies, una corona de flores. Inteligencia (Naturaleza) CD 15 para reconocer la hoja de reyes: un ramito sirve como un botiquín con 1d10 usos.'],
      [4, 'Ojos carroñeros', 'Carrion Eyes', 'Una bandada de cuervos os vigila una milla y luego se marcha hacia las montañas del norte. ¿Espías de los trasgos del Monte Gram, o de Angmar?'],
      [5, 'Depredadores junto al fuego', 'Predators in the Firelight', 'Unos lobos salvajes acechan de noche. Carisma (Intimidación) CD 15 los espanta; si no, atacan, aunque huyen si ven que no sois presa fácil.', ['lobo-salvaje']],
      [6, 'Sol sobre la piedra', 'Sun Upon the Stone', 'El sol da en una pared intacta de una torre medio caída y, por un instante, se adivina su grandeza de antaño.'],
      [7, 'Un mercader perdido', 'Lost Merchant', 'Un enano que vuelve a las Montañas Azules, herido y agotado, os pide que lo llevéis a la granja más cercana. Da 10 monedas de plata a cada uno.'],
      [8, 'Salteadores de caminos', 'Highway Robbers', 'Uno se hace pasar por un viajero separado de los suyos e intenta sacaros del camino hacia una emboscada.', ['bandolero']],
      [9, 'Estrellas extrañas en torres altas', 'Strange Stars in High Towers', 'Al caer el sol, una luz fría titila en la ventana de una torre rota. Parece que os sigue de lejos, hasta que desaparece en la noche.'],
      [10, 'Exploradores trasgos', 'Goblin Scouts', 'Un arquero trasgo os sigue el rastro. Sabiduría (Percepción) CD 15 para notarlo; si no, esta noche os emboscan sus aliados.', ['arquero-trasgo']],
      [11, 'Canción de reyes', 'Song of Kings', 'A la orilla del Fontegrís, o de otra agua, una doncella hermosa canta en sindarin una canción triste de los Días Antiguos. Os mira, sonríe con melancolía y se desvanece. La canción sigue un momento.'],
      [12, 'Montaraces', 'Rangers', 'Os seguían montaraces del norte, que se dejan ver y se ofrecen a guiaros un trecho. Ventaja en la próxima prueba de Sabiduría (Viajar) en el Camino del Este.'],
    ],
  },
  {
    clave: 'camino-verde', etiqueta: 'Ruinas del Camino Verde', nombre: 'Ruins along the Greenway', pagina: 196,
    filas: [
      [1, 'Tumba corrompida', 'Corrupted Tomb', 'Guardó a un gran capitán. Hoy es la morada de espectros crueles de la antigua Angmar, que os hostigan y os retrasan.', ['espectro-cruel']],
      [2, 'Un establo abandonado', 'Abandoned Stable', 'Un caballo salvaje pasta entre las ruinas. Sabiduría (Trato con animales) CD 15 lo calma; si aciertas por 5 o más, se deja montar.'],
      [3, 'Acaba la guardia', 'The Watch Ends', 'Una torre maltrecha con una luna creciente labrada en el arco. Si subís una noche de luna creciente, un soldado pregunta si venís a relevarlo. Si decís que sí, se inclina, baja y se le pierde de vista.'],
      [4, 'Corro de pétalos y piedra', 'Ring of Petals and Stone', 'Un círculo de piedras blancas cubierto de flores silvestres. Ningún depredador peligroso lo cruza.'],
      [5, 'Una elfa que compone', 'Elven Minstrel', 'Os pide andar con vosotros: compone canciones para honrar a Menelmacar, que está al llegar. Con paciencia, noche de canciones y cada héroe gana inspiración. Si sois groseros o impacientes, se despide antes de que anochezca.'],
      [6, 'Emboscada sureña', 'Southerner Ambush', 'Un incursor sureño cojea haciéndose pasar por un granjero herido y os pide que lo acompañéis a su casa. Es un granero en ruinas, y allí esperan sus aliados.', ['incursor-sureno']],
      [7, 'Orcos rezagados', 'Orc Stragglers', 'Un puñado de orcos se agacha tras un muro largo para emboscaros. Sabiduría (Percepción) CD 15 para descubrirlos.'],
      [8, 'Un túmulo hundido', 'Collapsed Cairn', 'Hay piedras esparcidas junto al camino. Sabiduría (Percepción) CD 15 descubre un túmulo excavado en la tierra, guarida de un tumulario que ataca a quien entre.', ['tumulario']],
      [9, 'Una granja quemada', 'Burnt Homestead', 'Inteligencia (Investigación) CD 15: sus dueños no escaparon del fuego, y a varios los mataron antes flechas de orco.'],
      [10, 'Un sureño lejos de casa', 'Displaced Southerner', 'Cansado del viaje, pide compartir comida y fuego esta noche. Si lo tratáis bien, cuenta muchas historias de su tierra.'],
      [11, 'Un caminante asesinado', 'Slain Wanderer', 'Lleva muerto pocos días, con cortes y flechas de orco, y un broche en forma de estrella. Inteligencia CD 10 para saber que era un montaraz del norte. Si devolvéis el broche a los suyos, quizá os pidan un pequeño favor.'],
      [12, 'Hospitalidad antigua', 'Ancient Hospitality', 'Un anciano señorial os acoge en su torre. Si aceptáis y lo tratáis bien, Carisma (Persuasión) CD 15: soñáis con la gloria de Annúminas y al alba tenéis 1 de Sombra menos. La torre parece deshabitada desde siempre.'],
    ],
  },
  {
    clave: 'ruinas', etiqueta: 'Ruinas y piedras rotas', nombre: 'Ruins and Broken Stones', pagina: 201,
    filas: [
      [1, 'Espíritus de Angmar', 'Spirits out of Angmar', 'Un grupo de espectros crueles sale de una ruina quemada y ataca a quien pise el campo donde venció su Rey Brujo.', ['espectro-cruel']],
      [2, 'Palabras olvidadas', 'Forgotten Words', 'Una inscripción en adûnaico. Inteligencia (Saber antiguo) CD 15 para traducirla: da pistas de dónde está la Cúpula de la Vista, el salón del trono de Arvedui o el archivo del último rey.'],
      [3, 'Una sombra que persiste', 'A Lingering Shadow', 'Sabiduría (Percepción) CD 15 para notar que alguien os sigue. Desaparece a las pocas horas, o si se le llama.'],
      [4, 'Un hogar en ruinas', 'Home Brought to Ruin', 'Una casa de piedra que aún se puede visitar. Las inscripciones dicen que fue de un noble de Arthedain; los garabatos y símbolos repugnantes, que Angmar pasó por ella.'],
      [5, 'Saqueadores', 'Scavengers', 'Unos salteadores de caminos vacían lo que parece una tumba. Según cómo los tratéis, puede que ataquen. Sus hallazgos suelen valer 1d3 monedas de oro.', ['bandolero']],
      [6, 'Voces del pasado', 'Voices from the Past', 'Oís caballos a la carga, acero contra acero y gritos de vencedores y moribundos. Llega de todas partes y se apaga sin aviso.'],
      [9, 'Cimientos inestables', 'Unstable Foundations', 'La tierra cede bajo vuestros pies y caéis en una sala de un edificio hundido hace mucho.'],
      [10, 'Equipo de guerra maltrecho', 'Battered War-gear', 'Un yelmo abollado y gastado, con el blasón de los reyes de Arnor. Parece fácil de reparar y pulir.'],
      [11, 'Un alma inquieta', 'Restless Soul', 'Todos soñáis que un guerrero de Arthedain os pide una sepultura digna. Sabiduría (Percepción) CD 15 cerca del campamento para dar con una atalaya caída y su esqueleto.'],
      [12, 'Un tesoro secreto', 'A Secret Hoard', 'Un mosaico en espiral en el suelo de un edificio. Inteligencia (Investigación) CD 15 descubre una losa de mármol que se levanta y, debajo, un tesoro mayor.'],
    ],
  },
  {
    clave: 'trols', etiqueta: 'Agujeros de trol', nombre: 'Troll-holes', pagina: 204,
    filas: [
      [1, 'No estáis solos', 'Not Alone', 'La cueva parece poco profunda y abandonada. Al adentraros os dais de cara con un gran trol de las cavernas.', ['gran-trol-cavernas']],
      [3, 'Un nido entre raíces', 'Root Nest', 'Un árbol enorme partido por la base baja a un hoyo embarrado y resbaladizo: la guarida de un jefe de los trols de piedra.', ['trol-piedra-jefe']],
      [5, 'Una torre que se cae', 'Crumbling Tower', 'Una torre magnífica, hoy desplomada, es la casa de un trol de piedra ladrón. Puede hundirse del todo en cualquier momento.', ['trol-piedra']],
      [7, 'Una cueva poco profunda', 'Shallow Cave', 'Unos pies de fondo en la ladera de una colina de piedra. El agujero de trol de toda la vida, fácil de evitar si no estuviera tan cerca del Camino del Este.'],
      [9, 'Detrás de la cascada', 'Behind the Falls', 'Una poza con una cascada baja. Un trol de piedra ladrón se mete en el agua, pasa por debajo y sale al otro lado, en una guarida fácil de pasar por alto.', ['trol-piedra']],
      [11, 'En obras', 'Under Construction', 'Un trol de las cavernas furtivo arranca árboles y rocas para abrir la entrada de una cueva.', ['trol-rastrero']],
      [12, 'Abandonado', 'Abandoned', 'Un trol convertido en piedra por el sol a la vista de su agujero. Inteligencia (Investigación) CD 15 descubre un tesoro menor.'],
    ],
  },
];
export const TABLA_POR_CLAVE = Object.fromEntries(TABLAS.map((t) => [t.clave, t]));

// Quiénes son los patronos, dónde se les encuentra y qué suelen pedir.
export const DE_PATRONO = {
  balin: { ventajaNombre: 'Balin’s Counsel', oficio: 'Aventurero y enviado de Erebor', rasgos: ['Entusiasta', 'Honorable'], donde: 'En el camino entre Erebor y las Montañas Azules, en una posada pequeña o de visita en casa de Bilbo. A veces viaja con Gandalf.', pide: 'Averiguar todo lo posible de las moradas enanas perdidas, sobre todo de Moria, y limpiarlas. Aconseja paciencia y observar antes que atacar.', pagina: 210 },
  bilbo: { ventajaNombre: 'Bilbo’s Hospitality', oficio: 'Saqueador retirado', rasgos: ['Astuto', 'Bienhablado'], donde: 'En Bolsón Cerrado, casi siempre con el té puesto. Fuera de la Comarca, con enanos.', pide: 'Una buena historia y quizá un recuerdo, sobre todo mapas; a cambio, paga expediciones y da alojamiento. Guarda en el bolsillo del chaleco un anillo que lo hace invisible, y lo toca demasiado.', pagina: 211 },
  cirdan: { ventajaNombre: 'The Shipwright’s Foresight', oficio: 'Emisario y maestro del saber', rasgos: ['Señorial', 'Paciente'], donde: 'En los Puertos Grises. Por él habla y viaja Galdor.', pide: 'Que los caminos al mar sigan abiertos y que no se pierda lo que se sabe.', pagina: 213 },
  gandalf: { ventajaNombre: 'The Wisdom of the Grey Pilgrim', oficio: 'Mago y aventurero', rasgos: ['Atrevido', 'Astuto'], donde: 'Donde haga falta, no donde se le llame. En Eriador cita en el Poney Pisador.', pide: 'Que los Pueblos Libres dejen viejas rencillas y trabajen juntos. Mueve a la gente a actuar y pone en marcha lo que luego tendrá grandes consecuencias.', pagina: 215 },
  gilraen: { ventajaNombre: 'Gilraen’s Folk', oficio: 'Consejera y vidente', rasgos: ['Adusta', 'Cauta'], donde: 'En Rivendel, o con los montaraces cerca de las Quebradas del Norte. Nunca muchas semanas fuera.', pide: 'Acabar con las criaturas malvadas que rondan Eriador. A cambio, el respeto de los montaraces, la ayuda de sus exploradores y el camino a sus refugios y víveres escondidos.', pagina: 217 },
  'tom-baya': { ventajaNombre: 'Master of Wood, Water and Hill', oficio: 'El Señor y la Hija del Río', rasgos: ['Distraído', 'Alegre', 'Bella', 'Bienhablada'], donde: 'Entre el Bosque Viejo y los Túmulos. De ahí no salen.', pide: 'Poca cosa: un ternero perdido, un tumulario revuelto.', pagina: 218 },
};

// Lo que se cuenta en 2965, para situar la campaña.
export const ANIOS = [
  ['2941', 'Gandalf, Thorin Escudo de Roble y doce enanos visitan a Bilbo y parten a recuperar el tesoro de Erebor. Smaug muere, la Ciudad del Lago queda destruida, Dáin es rey de Erebor y se reconstruye Valle.'],
  ['2942', 'Bilbo vuelve a la Comarca con el Anillo Único, sin sospechar qué es.'],
  ['2949', 'Gandalf y Balin visitan a Bilbo una tarde de otoño. Balin le propone otra aventura y él acaba diciendo que no.'],
  ['2951', 'Sauron se muestra en Mordor, llama a sus criaturas y empieza a reconstruir la Torre Oscura. Los Nazgûl recuperan Dol Guldur, y aparecen orcos con el símbolo de un ojo sin párpado.'],
  ['2953', 'El Concilio Blanco debate sobre los Anillos de Poder. Saruman asegura que el Anduin llevó el Único al mar, y se queda con Isengard.'],
  ['2955', 'Aventureros de Rivendel avisan de una nueva raza de trols en Eriador, los Olog-hai, que sirven al Señor Oscuro.'],
  ['2956', 'Aragorn, hijo de Arathorn, conoce a Gandalf, y nace su amistad.'],
  ['2957 a 2965', 'Cada vez se oye hablar más de disturbios en las Tierras Ásperas, y más viajeros cruzan el Paso Alto con malas noticias. La partida empieza, oficialmente, en 2965.'],
];

// Hasta dónde llega un éxito mágico: [habilidad, qué permite].
export const EXITO_MAGICO = [
  ['Atletismo', 'Trepar por una pared de roca lisa sin herramientas, o saltar un abismo de 20 pies con todo el equipo.'],
  ['Acrobacias', 'Correr por una cuerda como por un camino, o por nieve recién caída como por arena firme, sin que cuente como terreno difícil.'],
  ['Juego de manos', 'Hacer desaparecer un objeto de unas manos, o de un bolsillo, aunque todos miren.'],
  ['Sigilo', 'Esconderte a plena vista, o andar sin que se oiga un paso.'],
  ['Investigación', 'Adivinar dónde está un objeto muy bien escondido.'],
  ['Medicina', 'Estabilizar a quien se muere, o curar una enfermedad o un veneno, con solo poner las manos.'],
  ['Naturaleza', 'Acertar del todo el tiempo que hará, o saber hacia dónde y a qué distancia está la bestia o planta más cercana de la clase que elijas.'],
  ['Saber antiguo', 'Recordar un hecho del pasado con todo detalle, como si lo hubieras visto.'],
  ['Acertijos', 'Plantear o resolver un acertijo imposible.'],
  ['Trato con animales', 'Entender a una bestia y hablar con ella como en su lengua.'],
  ['Explorar', 'Conocer al instante y con detalle lo que os rodea: terreno, agua cercana y clima.'],
  ['Cazar', 'Rastrear a una criatura adivinando dónde está, o hallar caza en el sitio más inhóspito.'],
  ['Perspicacia', 'Leer los pensamientos superficiales de una criatura, o saber qué es lo que más le ocupa la cabeza.'],
  ['Percepción', 'Ver en la oscuridad y con poca luz como a pleno día, o ver el mundo de los espectros; distinguir detalles lejanísimos.'],
  ['Viajar', 'Ver la ruta en la cabeza como en un mapa detallado y dar con el itinerario perfecto.'],
  ['Engaño', 'Contar de forma convincente una mentira casi imposible de creer.'],
  ['Intimidación', 'Parecer que creces mientras la luz baja y las sombras se alargan.'],
  ['Interpretación', 'Que quien escucha tenga visiones de lo que cuentas.'],
  ['Persuasión', 'Parecer más bello y más sabio, con una voz melodiosa que da gusto oír.'],
  ['Herramientas', 'De artesano, crear algo que parezca mágico: un barco como un ave, un juguete maravilloso, unos fuegos como los de Gandalf. Con un instrumento, como Interpretación. Con las de ladrón, abrir una puerta cerrada con magia.'],
];

// Reglas optativas y poco usadas: [etiqueta, nombre, nota, página].
export const VARIANTES = [
  ['Zonas peligrosas', 'Perilous Areas', 'Un pantano o un paso con grado de peligro os detiene al entrar: hay que resolver tantos sucesos como su grado antes de salir. El viaje de la campaña ya lo lleva.', 103],
  ['Los dados del Anillo Único', 'Using The One Ring’s dice', 'En vez del d20, suma tres Dados de Éxito; con ventaja, cuatro. Con desventaja, los 1, 2 y 3 valen cero. Al atacar, dos símbolos élficos (los del 6) aciertan siempre y son un crítico, tres si hay desventaja; y si solo salen 1, 2 y 3, fallas siempre.', 22],
  ['A escondidas', 'Stealth', 'De viaje se puede ir con sigilo a media velocidad, si no es en campo abierto.', 104],
  ['La vuelta a casa', 'There and Back Again', 'Las reglas del viaje no hacen falta para volver, salvo que el regreso importe.', 101],
  ['¿Y el Anillo Único?', 'Discovering the One Ring', 'Con las tablas de tesoro no se puede crear: es el mayor artefacto que ha existido. Lo más parecido tendría una bendición de Sigilo y, más adelante, otra según lo que ambicione quien lo lleva: Intimidación, Persuasión, Saber antiguo, Perspicacia… De sus maldiciones, mejor no empezar a hablar.', 137],
];

// Para quien dirige.
export const DIRIGIR = [
  { clave: 'papeles', etiqueta: 'Las cualidades del Maestro del Saber', nombre: 'The Qualities of a Loremaster', pagina: 118, puntos: [
    ['Director', 'Elige un lugar, la hora y quién está, con pocos detalles, y añade algo que empuje a actuar: un obstáculo o alguien que se oponga. Sé coherente con lo que ya se ha visto.'],
    ['Árbitro', 'Aplica las reglas de forma justa e imparcial. Una decisión injusta saca a la gente de la historia.'],
    ['Narrador', 'No fuerces una trama escrita. Prepara los planes del enemigo e improvisa con lo que hagan los héroes: son los protagonistas, y lo que eligen debe notarse en el mundo.'],
  ] },
  { clave: 'canon', etiqueta: 'El canon y el Maestro del Saber', nombre: 'Canon and the Loremaster', pagina: 120, puntos: [
    ['Un narrador poco fiable', 'Los libros los cuentan testigos que se equivocan y toman partido, como Bilbo en sus memorias. Una fecha o un hecho se pueden cambiar.'],
    ['Rellenar los huecos', 'Hay muchos lugares y sucesos que apenas se mencionan: ahí caben vuestras historias.'],
    ['Lo que importa son los personajes', 'Lo que hay que respetar es cómo son los personajes conocidos y por qué actúan.'],
    ['Y por último', 'El propio Tolkien reescribía sin parar. No dejes que el original te asuste.'],
  ] },
  { clave: 'preguntas', etiqueta: 'Aventuras en la Tierra Media', nombre: 'Adventuring in Middle-earth', pagina: 121, puntos: [
    ['¿Cuándo?', 'La estación cambia el paisaje y también los peligros. Lleva un calendario y mezcla lo que hacen con lo que pasa cada año.'],
    ['¿Dónde?', 'Un sitio concreto si hace falta; si no, cualquier ruina, claro o río que quede cerca o a un viaje razonable.'],
    ['¿Qué?', 'Un rumor, un robo, alguien que desaparece, o un reto directo nada más empezar. Mejor sencillo: lo épico sale de muchas cosas pequeñas. De vez en cuando, un giro.'],
    ['¿Por qué?', 'Mira sus vocaciones y rasgos distintivos y, más adelante, lo que ya han vivido.'],
    ['¿Quién?', 'Decide si sale alguien conocido o alguien nuevo que pueda volver.'],
  ] },
  { clave: 'hitos', etiqueta: 'Lugares para explorar', nombre: 'Landmarks', pagina: 221, puntos: [
    ['1. Nombre', 'El que le da la superstición o la leyenda.'],
    ['2. Rumor', 'Lo que se oye por ahí, con verdades y mentiras. Quien investigue sabe más y mejor con Inteligencia (Saber antiguo), CD 15 o más.'],
    ['3. Trasfondo', 'Qué fue, por qué interesa o es peligroso, cómo se llega y qué puede pasar al acercarse.'],
    ['4. Mapa', 'Un dibujo con los lugares señalados.'],
    ['5. Lugares', 'Qué hay en cada uno: tesoros, habitantes y personajes.'],
    ['6. Planes y problemas', 'Quién puede entrometerse desde fuera y qué puede pasar durante la exploración.'],
  ] },
  { clave: 'pnj', etiqueta: 'Personajes no jugadores', nombre: 'Nonplayer Characters', pagina: 124, puntos: [
    ['Un oficio y uno o dos rasgos', 'Un nombre, una descripción corta y para qué está en la escena. «Un viejo criado de confianza» o «una mujer sabia que conoce las hierbas» ya es alguien.'],
    ['Cifras, solo si hacen falta', 'Características y habilidades si vais a tirar por él; las de combate, si puede acabar peleando.'],
  ] },
];

// La aventura de muestra del manual, en esquema: qué hay en cada sitio y qué se tira. Para
// jugarla escena a escena está en `plantillas.js`.
export const ESTRELLA = {
  etiqueta: 'La estrella de la niebla', nombre: 'The Star of the Mist', pagina: 222,
  texto: 'Una torre antigua en las faldas del sur de las Montañas Azules, con una luz azul que a veces se ve desde el Vado de Sarn, como una estrella sobre la niebla. Nadie va allí, y últimamente desaparece gente. Con Saber antiguo CD 15: fue una fortaleza de Arnor sobre unas ruinas enanas, y cayó ante el Rey Brujo porque unos enanos traidores le enseñaron los pasadizos.',
  adversarios: ['incursor-sureno', 'salteador', 'jefe-matones', 'bandolero', 'morador-marjal', 'campeon-sureno', 'dama-elwen'],
  pasos: [
    ['El campamento de los bandidos', 'Un incursor sureño por héroe, junto a una cueva al borde del barranco. Con ellos está Sabian, un espía de Umbar (bandolero): si se retira a la cueva, corta las cuerdas de la pasarela.', 223],
    ['El barranco', 'Veinte pies de puente roto. Una rampa pide Destreza con herramientas de carpintero CD 15; bajar y subir con cuerdas, Atletismo CD 15; con un éxito mágico, un elfo salta y tiende una cuerda, y los demás cruzan con Atletismo o Acrobacias CD 10. De 25 a 100 PX por héroe.', 224],
    ['La puerta enana', 'Un puesto de guardia lleno de escombros, bueno para un descanso largo. En la despensa hay 2d6 monedas de oro robadas: quien coja su parte gana 1 de Sombra (Sabiduría CD 10).', 224],
    ['Las cámaras inundadas', 'Estar aquí son 2 de Sombra (Carisma CD 10). Suena una campana y atacan moradores de las ciénagas: la mitad que héroes, redondeando hacia arriba, y van primero a por los montaraces. En el agua, hobbits y enanos atacan con desventaja. En la sala pequeña hay un tesoro menor.', 225],
    ['Los salones malditos', 'Leer las pintadas de los orcos son 2 de Sombra (Inteligencia CD 15); quien lo supera entiende la maldición del Rey Brujo. Aquí ronda la dama Elwen, un espectro cruel, y también Jalin, un enano loco: un campeón sureño angustiado y con la mitad de la vida.', 226],
    ['La maldición de la dama Elwen', 'Vuelve entera cada vez que se la vence, hasta que alguien quite la corona clavada en la cabeza de su esposo.', 229],
    ['La Torre de la Estrella', 'Arriba está el cuerpo del señor Hadirion, con la corona de la gema azul. Al quitarla se rompe la maldición. Debajo de una trampilla espera un tesoro mayor.', 229],
    ['Atrapados', 'Los bandidos han vuelto y esperan fuera: al menos cuatro por héroe. Si antes os descubrieron, os embosca un salteador por héroe con un jefe de rufianes.', 230],
    ['Un concilio bajo tierra', 'Veiko, señora de Narag-Nâla, os recibe con actitud abierta. Pedir que os saquen es razonable si habéis roto la maldición y audaz si no. Con éxito a cambio de algo, piden la gema de la corona.', 231],
  ],
};
