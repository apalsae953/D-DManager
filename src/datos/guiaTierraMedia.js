// Guía de uso del modo Tierra Media. La forma de los capítulos se explica en guia.js.

const heroes = { vista: 'heroes', texto: 'Ir a Héroes' };
const campanas = { vista: 'campanas', texto: 'Ir a Campañas' };

const empezar = {
  clave: 'empezar',
  titulo: 'Primeros pasos',
  resumen: 'La cuenta, los tres modos, el buscador y cómo tenerla en el móvil.',
  foto: 'barra',
  ir: heroes,
  partes: [
    {
      titulo: 'Entra con tu cuenta o sin ella',
      textos: ['Con una cuenta, tus héroes y tus campañas se guardan en la nube: lo que hagas en el ordenador lo tienes también en el móvil. Además puedes jugar con más gente.'],
      toma: 'entrada',
      senas: [
        'Escribe tu usuario y tu contraseña. Si ya jugabas en los otros modos, te vale la misma cuenta.',
        '¿Es tu primera vez? Créate la cuenta aquí, sin correo.',
        'O entra directamente con tu cuenta de Google.',
        'También puedes probarla sin cuenta. Todo se queda guardado en ese navegador y no podrás entrar en campañas de otras personas.',
      ],
    },
    {
      titulo: 'Muévete por la web',
      textos: ['Todo cuelga de la barra de arriba. En pantallas pequeñas, las secciones están dentro del menú de la esquina.'],
      toma: 'barra',
      senas: [
        'El anillo abre los modos de juego.',
        'Las secciones: tus héroes, las campañas y todo lo que se puede consultar.',
        'El buscador, para llegar a cualquier cosa sin ir sección por sección.',
        'Tu música y los ambientes, para ponerlos desde cualquier pantalla.',
      ],
    },
    {
      titulo: 'Cambia de modo',
      textos: ['Toca el anillo y elige. Cada modo tiene sus fichas y sus campañas, y no se mezclan.'],
      toma: 'modos',
      senas: ['D&D, Jujutsu y Tierra Media. La marca señala en cuál estás.', 'Star Wars aún está por llegar, pero puedes asomarte. Para salir, pulsa «Volver» o el botón de atrás.'],
    },
    {
      titulo: 'Búscalo todo desde un sitio',
      textos: ['Pulsa la lupa o, con teclado, «Ctrl + K». Encuentra tus héroes, campañas, virtudes, equipo, adversarios y reglas, y te los enseña sin salir de donde estás.'],
      toma: 'buscar',
      ejemplo: 'Un trasgo os dispara desde la muralla y alguien pregunta qué armadura lleva. Escribes «trasgo», lo eliges y lo lees. Tu ficha sigue donde estaba.',
    },
    {
      titulo: 'Tenla como una aplicación en el móvil',
      textos: ['La web se puede poner en la pantalla de inicio y se abre a pantalla completa, sin barra del navegador.'],
      lista: [
        'En Android, con Chrome: abre el menú de los tres puntos y elige «Añadir a pantalla de inicio» o «Instalar aplicación».',
        'En iPhone, con Safari: pulsa el botón de compartir y elige «Añadir a pantalla de inicio».',
      ],
    },
  ],
};

const personaje = {
  clave: 'personaje',
  titulo: 'Crear un héroe',
  resumen: 'Ya hecho, al azar o paso a paso, como prefieras.',
  foto: 'heroes',
  ir: heroes,
  partes: [
    {
      titulo: 'Ponte en camino en un minuto',
      textos: ['En «Héroes», pulsa «Crear héroe». No hace falta saberse las reglas: puedes quedarte con uno ya montado y cambiarlo después.'],
      toma: 'heroes',
      senas: [
        'Doce héroes completos. El manual no trae héroes hechos: estos son de la web, con sus reglas y sus listas de nombres.',
        'Uno distinto cada vez. Puedes dejarlo todo a la suerte o fijar su cultura y su vocación.',
        'Toca uno para ver qué trae antes de elegirlo.',
        'Te lo quedas y ya está en tu lista, listo para jugar.',
        'O créalo tú desde cero, decidiéndolo todo.',
      ],
      ejemplo: 'Tu primo se apunta a última hora. Le das el móvil, elige a Bruni, que tiene un azadón de guerra y poca paciencia, y en un minuto está sentado a la mesa.',
    },
    {
      titulo: 'Paso a paso',
      textos: [
        'El creador va por orden: cultura, vocación, características, saberes, equipo y quién eres. A un lado ves cómo queda y qué te falta por elegir, y puedes volver atrás sin perder nada.',
        'La cultura es de dónde vienes, como los hobbits de la Comarca o los enanos del Pueblo de Durin. La vocación es a qué te dedicas. Si lo que imaginas no está, elige «Una propia».',
      ],
      toma: 'creador',
      pie: 'Eligiendo vocación. Las cifras del héroe se calculan solas.',
    },
    {
      titulo: 'Tráelo de un archivo',
      textos: ['Cada ficha se puede descargar desde «Opciones». Para volver a meterla, tú u otra persona, baja hasta el final de «Héroes» y pulsa «Traer una ficha descargada».'],
    },
  ],
};

const ficha = {
  clave: 'ficha',
  titulo: 'La ficha',
  resumen: 'Vida, ataques, equipo y descansos, con las cuentas hechas.',
  foto: 'ficha',
  ir: heroes,
  partes: [
    {
      titulo: 'Lo que usas al jugar',
      textos: ['Está todo en «En juego». Cualquier número con un signo delante se puede tocar: tira el dado y suma lo que corresponde. Se guarda solo con cada cambio.'],
      toma: 'ficha',
      senas: ['Las secciones de la ficha.', 'Toca una característica para tirarla, o «Salva» para la tirada de salvación.'],
    },
    {
      titulo: 'Ataca, descansa y apunta lo que te pasa',
      toma: 'combate',
      senas: [
        'Tus puntos de golpe. Escribe una cifra y pulsa «Daño», «Curar» o «Temporal».',
        'Algo que dure unos turnos. Se va descontando hasta que se acaba.',
        'El descanso largo solo se hace en un refugio: de camino toca apañarse con el corto.',
        'Marca lo que te esté pasando. Quien dirige lo ve también.',
      ],
      ejemplo: 'Un orco te da un golpe de 7. Escribes «7», pulsas «Daño» y la barra baja.',
    },
    {
      titulo: 'Lo que llevas encima',
      textos: ['En «Equipo». Lo que empuñas o te pones cambia tu armadura y tus ataques. Con «Añadir» tienes el catálogo entero o creas algo tuyo.'],
      toma: 'equipo',
      senas: ['El catálogo entero de armas, armaduras, herramientas y cosas de viaje.', 'Con esto en la mano, aparece entre tus ataques.'],
    },
    {
      titulo: 'Virtudes, recompensas y nivel',
      textos: [
        'En «Rasgos» está todo lo que sabe hacer tu héroe, con un botón para usar lo que se gasta. Ahí eliges también tus virtudes.',
        'En «Nivel» subes cuando toque: antes de hacerlo te enseña qué ganas y qué tienes que elegir, y si te equivocas puedes bajar.',
      ],
    },
    {
      titulo: 'Hazla tuya',
      textos: ['Toca el retrato para poner una foto y encuadrarla. En «Opciones» tienes el resto.'],
      toma: 'opciones',
    },
  ],
};

const sombra = {
  clave: 'sombra',
  titulo: 'La Sombra y la Comunidad',
  resumen: 'Lo que el camino le hace a tu héroe, y lo que os sostiene.',
  foto: 'sombra',
  ir: heroes,
  partes: [
    {
      titulo: 'La Sombra',
      textos: [
        'Cada horror, cada tesoro maldito y cada mala acción deja un poso. Si se acumula demasiado, tu héroe empieza a fallar cuando más falta hace. La luna de la pestaña «Sombra» se va oscureciendo para que lo veas venir.',
      ],
      toma: 'sombra',
      senas: [
        'Cuánta llevas y cuánta aguantas. Pasada la marca, estás abatido.',
        'Qué os ha pasado: temor, codicia, hechicería o una fechoría. La ficha tira la salvación y apunta el resultado.',
        'Cambia toda la que llevas por una cicatriz, que solo se cura en Yule.',
        'Suéltala toda de golpe, a cambio de un defecto.',
      ],
      ejemplo: 'Encontráis una aldea quemada. Quien dirige dice que es una escena macabra: eliges «Temor», tocas esa línea y tiras. Si fallas, la Sombra sube sola.',
    },
    {
      titulo: 'La Comunidad',
      textos: [
        'Es la reserva de toda la compañía. Antes de tirar puedes gastar un punto para tener ventaja, desde «En juego» o desde «Sombra». Vuelve entera cuando descansáis en un refugio al acabar la aventura.',
        'Si estás en una campaña, los puntos son de todos: cuando alguien gasta uno, a los demás les baja también.',
      ],
    },
    {
      titulo: 'El camino que te acecha',
      textos: ['Cada vocación cae a su manera: el capitán acaba mandando por gusto y el buscador de tesoros, contando monedas a solas. Cuando un arrebato te marca, el defecto se queda en tu ficha y quien dirige puede usarlo.'],
    },
  ],
};

const dados = {
  clave: 'dados',
  titulo: 'Tirar dados',
  resumen: 'Con un botón, con la mano en 3D o escribiendo la tirada.',
  foto: 'bandeja',
  partes: [
    {
      titulo: 'La bandeja',
      textos: ['El dado de la esquina está en todas las pantallas. Ábrelo y tira lo que necesites.'],
      toma: 'bandeja',
      senas: [
        'Saca los dados en 3D para lanzarlos tú.',
        'Elige si la próxima tirada de d20 va con ventaja o con desventaja.',
        'Un toque, una tirada.',
        'O escríbela entera, como «2d6+3».',
        'Aquí quedan las últimas, con el detalle de cada dado.',
      ],
    },
    {
      titulo: 'Con la mano',
      textos: ['Pulsa «Lanzar con la mano», añade los dados que quieras y arrástralos para lanzarlos. La web suma el resultado. En este modo son verdes, con los números en oro.'],
      toma: 'dados3d',
    },
    {
      titulo: 'Que las vea la mesa, o que no',
      textos: ['Si estás en una campaña, lo que tiras les sale a todos en su pantalla. Para que no se vea, pulsa en la bandeja «Se ven en…» y pasa a «Tiras en secreto». Viene bien sobre todo a quien dirige.'],
    },
  ],
};

const jugar = {
  clave: 'jugar',
  titulo: 'Entrar en una campaña',
  resumen: 'Únete con un enlace y sigue la partida desde tu pantalla.',
  foto: 'jugador',
  ir: campanas,
  partes: [
    {
      titulo: 'Únete',
      textos: ['Lo más fácil es abrir el enlace que te pase quien dirige. Si solo tienes el código, escríbelo en «Campañas». Hace falta cuenta. Después eliges con qué héroe juegas.'],
    },
    {
      titulo: 'Tu pantalla durante la partida',
      textos: ['Todo lo que comparte quien dirige te llega al momento, sin recargar la página.'],
      toma: 'jugador',
      lista: [
        'La iniciativa en directo. Cuando te toca, se ilumina y te avisa. De los enemigos solo sabes si están heridos.',
        'Cómo va la compañía: la Comunidad que queda, el viaje y lo último que ha pasado.',
        'La escena que os estén leyendo, con votación para decidir qué hacéis.',
        'La próxima sesión, el tablón, las misiones y la charla con la mesa.',
      ],
    },
    {
      titulo: 'Pásale algo a un compañero',
      textos: ['Con «Dar algo a un compañero» eliges un objeto o dinero de tu equipo. Le sale en su pantalla y, al cogerlo, pasa a su ficha.'],
    },
  ],
};

const dirigir = {
  clave: 'dirigir',
  titulo: 'Montar tu campaña',
  resumen: 'Créala con una plantilla, invita a tu grupo y dirígela desde una sola pantalla.',
  foto: 'mesa',
  ir: campanas,
  partes: [
    {
      titulo: 'Créala en cuatro pasos',
      textos: [
        'En «Campañas», pulsa «Crear paso a paso, con plantillas». Eliges un mundo, le pones nombre, dices cuántos sois y marcas las reglas de vuestra casa.',
        'La primera plantilla es la aventura de muestra del manual, escena a escena. Las otras tres las hemos inventado para la web, y lo pone debajo de cada una. Todas se pueden cambiar enteras y, si ya tienes la tuya, elige «Empezar de cero».',
      ],
      toma: 'asistente',
      ejemplo: 'Es viernes, no has preparado nada y vienen a las ocho. Eliges «La estrella de la niebla» y lo tienes todo: veinticuatro escenas, cuatro finales, misiones y personajes con sus secretos.',
    },
    {
      titulo: 'La mesa',
      textos: ['Lo que ven tus jugadores al entrar. Lo que cambies aquí les llega al momento. Con cuenta, tienes además el botón «Invitar», con el enlace para tu grupo.'],
      toma: 'mesa',
      senas: ['Comprueba qué ve tu grupo.', 'Todas las secciones de la campaña.', 'Pon la fecha y cada uno dirá si puede venir.', 'Cuelga mapas, retratos, cartas y pistas.'],
    },
    {
      titulo: 'El escritorio',
      textos: ['Para cuando estáis jugando: el grupo, la historia, el ambiente, las misiones y tus notas en la misma pantalla.'],
      toma: 'escritorio',
      senas: ['Quita o devuelve vida sin salir de aquí. Primero pones los puntos arriba.', 'Mete a todo el grupo en la iniciativa.', 'Empieza la historia y sigue escena a escena.'],
    },
  ],
};

const compania = {
  clave: 'compania',
  titulo: 'Viajes, concilios y tesoros',
  resumen: 'Lo que hace distinta la Tierra Media, con las tiradas y las tablas a mano.',
  foto: 'viaje',
  ir: campanas,
  partes: [
    {
      titulo: 'Salir de viaje',
      textos: ['En «La compañía», «Viaje». Apuntas el destino, la estación, los hexágonos del mapa y quién es guía, explorador, vigía y cazador. A partir de ahí, la web te va diciendo quién tira, contra qué y qué ocurre. La aguja de la brújula salta cuando pasa algo. Con «Marcha forzada» vais el doble de rápido, pero cada día así pide una salvación.', 'Si cruzáis un pantano, un paso de montaña o algo peor, pulsa «Entrar» en «Zona peligrosa»: hay que resolver varios sucesos antes de salir.'],
      toma: 'viaje',
      senas: ['Otoño e invierno castigan más.', 'Cuánto hay de aquí a allí. Cuéntalos en tu mapa.', 'Un papel por persona, si puede ser.'],
      ejemplo: 'De Bree a Fornost, seis hexágonos en primavera. El guía falla por poco: avanzáis dos, el cazador tropieza con un rastro y alguien llega más cansado de la cuenta. Al llegar, cada uno apunta su agotamiento y su parte de los puntos de experiencia, que se reparten entre todos.',
    },
    {
      titulo: 'Pedir audiencia',
      textos: ['En «Concilio» eliges a quién os dirigís, cuánto pedís y cómo os recibe. La web cuenta los éxitos. Un solo fallo lo decide todo, salvo que una buena presentación os deje repetir la tirada: os vais con las manos vacías, lo conseguís pagando un precio o acaba en desastre.'],
      toma: 'concilio',
      senas: ['Cuanto más pedís, más éxitos hacen falta.', 'Y cuanto peor os recibe, más cuesta cada uno.'],
    },
    {
      titulo: 'Abrir un tesoro',
      textos: ['En «Tesoro» eliges lo grande que es y levantas la tapa. Cuanto mayor, más monedas saltan. Salen el oro, las alhajas y los objetos mágicos, con su historia, y si está maldito te avisa de la Sombra. Cada cosa se entrega a un héroe con un toque.'],
      toma: 'tesoro',
    },
    {
      titulo: 'Descansar en un refugio',
      textos: [
        'En «Comunidad» ves la reserva de la compañía: la hoguera se va apagando según la gastáis. Ahí apuntas vuestro refugio y vuestro patrono y, al terminar la aventura, eliges qué hacéis mientras descansáis: curar cicatrices, escribir una canción, estudiar mapas…',
      ],
      toma: 'comunidad',
      senas: ['Lo que queda por gastar.', 'Dónde estáis a salvo.', 'Recupera la Comunidad y reparte lo que toque a cada uno.'],
    },
    {
      titulo: 'Que el Ojo os encuentre',
      textos: ['Una regla opcional. La magia, las pifias y la fama lo van abriendo en «El Ojo». Cuando llega al límite, algo va a por vosotros.'],
      toma: 'ojo',
    },
  ],
};

const historias = {
  clave: 'historias',
  titulo: 'Historias con decisiones',
  resumen: 'Escribe una aventura que cambia según lo que elijan.',
  foto: 'arbol',
  ir: campanas,
  partes: [
    {
      titulo: 'La historia es un árbol',
      textos: ['En «Historia», cada cuadro es una escena y cada línea una decisión. Las ramas se pueden separar, volver a juntar y acabar en finales distintos. Toca un cuadro para cambiarlo. En el móvil sale como una lista, aunque puedes cambiar al árbol.'],
      toma: 'arbol',
      pie: '«La estrella de la niebla», la aventura de muestra del manual: veinticuatro escenas y cuatro finales.',
    },
    {
      titulo: 'Dirígela',
      textos: ['Pulsa «Dirigir» y ve escena a escena. Tus jugadores pueden leerla en su pantalla y votar, pero la última palabra es tuya.'],
      toma: 'contar',
      ejemplo: 'Les llega el rumor de la torre y la luz azul. Alguien quiere saber qué fue aquel sitio y saca un 17 en Saber antiguo, así que tocas «Averiguar qué fue esa torre» y te sale lo que recuerda.',
    },
  ],
};

const mundo = {
  clave: 'mundo',
  titulo: 'Misiones, personajes y recompensas',
  resumen: 'Todo lo que rodea a tu historia, y nombres y botín al momento.',
  foto: 'misiones',
  ir: campanas,
  partes: [
    {
      titulo: 'Tu mundo',
      textos: ['En «Mundo» llevas la cuenta de lo que pasa. Tú decides qué enseñas y qué te guardas.'],
      toma: 'misiones',
      senas: ['Misiones, personajes que no controla nadie, reputación con cada bando y línea temporal.', 'Añade una misión con su recompensa y tus notas.', 'El ojo abierto: tus jugadores la ven. Tachado: solo la ves tú.'],
    },
    {
      titulo: 'Nombres y botín al momento',
      textos: ['En «Generadores», para cuando te preguntan cómo se llama la posadera. Los nombres de persona salen de las listas del manual; los de pueblos, posadas y ruinas los inventa la web.', 'Arriba, «Qué os sale al paso» tiene seis tablas para tirar en el camino, según por dónde vayáis. Si sale algo con ganas de pelea, lo llevas a la iniciativa con un botón.'],
      toma: 'generadores',
      senas: ['Personas, pueblos, posadas, ruinas, reliquias y compañías. Si no te gustan, pide otros ocho.', 'Si te sirve uno, guárdalo como personaje con un toque.', 'Recompensas según el nivel del grupo y lo duro que haya sido el combate.'],
    },
    {
      titulo: 'Entrega las cosas',
      textos: ['En «Entregar algo» escribes el objeto o el dinero y eliges a quién se lo das. Le aparece en la campaña y, al cogerlo, pasa a su equipo.'],
    },
  ],
};

const combate = {
  clave: 'combate',
  titulo: 'Combates y adversarios',
  resumen: 'La iniciativa, la vida y las condiciones de todos, en orden.',
  foto: 'iniciativa',
  ir: campanas,
  partes: [
    {
      titulo: 'Lleva el combate',
      textos: ['En «Iniciativa», pulsa «Añadir» y toca a quien quieras: adversarios, héroes o cualquiera escrito a mano. La lista se ordena sola y marca a quién le toca.'],
      toma: 'iniciativa',
      senas: [
        'Pasa al siguiente. La ronda se cuenta sola.',
        'Mete a alguien más con el combate en marcha.',
        'Escribe cuánto y pulsa «Daño» o «Curar». Si es de tus jugadores, cambia también en su ficha.',
        'Esconde a quien no deba verse todavía.',
        'Envenenado, derribado, aturdido… Toca una condición para ponerla.',
      ],
      leyenda: {
        intro: 'Los iconos de cada fila:',
        filas: [
          { icono: 'enemigo', texto: 'Un adversario o cualquiera que lleves tú.' },
          { icono: 'jugador', texto: 'Un héroe de la compañía.' },
          { icono: 'visible', texto: 'Tus jugadores lo ven en su pantalla.' },
          { icono: 'oculto', texto: 'Solo lo ves tú.' },
          { icono: 'quitar', texto: 'Lo quita de la lista.' },
          { icono: 'vida', texto: 'La barra de vida cambia de color al bajar de la mitad y otra vez cuando queda una cuarta parte.' },
        ],
      },
      ejemplo: 'Hay un trasgo en la muralla. Lo añades oculto con el ojo y sigue en tu lista, pero nadie lo ve. Cuando dispara, vuelves a tocar el ojo.',
    },
    {
      titulo: 'Los adversarios',
      textos: ['Hombres malvados, orcos, trols, no muertos y lobos del yermo, con todas sus cifras, y unos cuantos con nombre propio. En la sección «Adversarios» de la barra puedes crear los tuyos, desde cero o copiando uno.'],
      toma: 'adversarios',
      senas: ['Busca por nombre.', 'O filtra por clase.', 'Toca uno para ver qué hace y tirar sus ataques.'],
      leyenda: {
        intro: 'Lo que pone en cada uno:',
        filas: [
          { nombre: 'Desafío', texto: 'Lo fuerte que es. Cuatro héroes de nivel 3 deberían poder con un adversario de desafío 3 sin perder a nadie.' },
          { nombre: 'CA', texto: 'La clase de armadura: lo que hay que sacar para darle.' },
          { nombre: 'PG', texto: 'Los puntos de golpe, o sea, su vida.' },
        ],
      },
    },
    {
      titulo: '¿Será demasiado duro?',
      textos: ['En «Dificultad» eliges cuántos sois, de qué nivel y contra quién, y te dice cómo pinta. También te propone un combate: elige lo duro que lo quieres y llévalo a la iniciativa con un botón.'],
      toma: 'dificultad',
    },
  ],
};

const ambiente = {
  clave: 'ambiente',
  titulo: 'Música y sonidos',
  resumen: 'Pon ambiente a la escena, con los sonidos de la web o con los tuyos.',
  foto: 'ambiente',
  ir: campanas,
  partes: [
    {
      titulo: 'Mientras diriges',
      textos: ['En el «Escritorio» de tu campaña, elige qué suena. Si jugáis todos en la misma habitación, déjalo solo en tu aparato; si jugáis a distancia, ponlo en toda la mesa.'],
      toma: 'ambiente',
      senas: [
        'Dónde suena: solo aquí o también en el aparato de cada jugador. Puedes cambiarlo sin cortar lo que suena.',
        'Ocho ambientes hechos: posada, camino, bosque, minas, batalla…',
        'El minuto por el que va tu música. Arrástralo o escríbelo, por ejemplo 1:30. Con «Empezar siempre aquí», la próxima vez sale desde ese punto.',
        'Añade tu propia música o tus efectos, desde un archivo.',
      ],
    },
    {
      titulo: 'Tu música, sin entrar en una campaña',
      textos: ['La nota musical de la barra de arriba (en el móvil, dentro del menú) abre tu música desde cualquier pantalla. Suena solo en ese aparato y sigue sonando aunque cambies de sección.'],
      toma: 'musica',
    },
    {
      titulo: 'Lo que conviene saber de los tuyos',
      lista: [
        'Se guardan en ese aparato, te valen para todas tus campañas y no gastan espacio en tu cuenta.',
        'Si quieres que un audio tuyo le suene a otra persona, tiene que añadir el mismo archivo en su aparato.',
        'Si juegas, puedes ponerte tus sonidos cuando quieras: solo los oyes tú.',
      ],
    },
  ],
};

const consultar = {
  clave: 'consultar',
  titulo: 'Culturas, tierras y reglas',
  resumen: 'Todo lo que se puede elegir y cómo funciona, resumido en español.',
  foto: 'culturas',
  ir: { vista: 'reglas', texto: 'Ir a Reglas' },
  partes: [
    {
      titulo: 'Para elegir héroe',
      textos: ['«Culturas», «Vocaciones» y «Virtudes» cuentan qué da cada cosa, nivel a nivel. En «Equipo» están las armas, las armaduras y lo que hace falta para viajar, con su precio.'],
      toma: 'culturas',
    },
    {
      titulo: 'El mundo, tierra a tierra',
      textos: ['En «Tierras» tienes Eriador en el año 2965: qué hay en cada sitio, quién vive allí, qué se cuenta y qué peligros esperan. También los patronos, los años que vienen y una aventura para empezar.'],
      toma: 'tierras',
    },
    {
      titulo: 'Las reglas',
      textos: ['En «Reglas» está lo que cambia respecto a D&D: la Sombra, los viajes, los concilios, los tesoros, la fase de Comunidad y el Ojo. Es un resumen para jugar y no sustituye al manual.'],
      toma: 'reglas',
    },
  ],
};

const ajustes = {
  clave: 'ajustes',
  titulo: 'Ajustes, imágenes y copias',
  resumen: 'La letra, los colores, tus fotos en pantalla y una copia de todo.',
  foto: 'ajustes',
  ir: { ajustes: true, texto: 'Abrir los ajustes' },
  partes: [
    {
      titulo: 'Pon tus fotogramas',
      textos: [
        'En «Inicio», pulsa «Cambiar escena». Ahí eliges qué te recibe al abrir la web y, más abajo, cambias a Gandalf, a Sauron, al orco, a Smaug o el Anillo por la imagen que tú quieras, por ejemplo tu plano favorito de la película. Sale en la entrada y en todas las secciones donde estaba.',
        'Se guarda solo en ese navegador, no la ve nadie más y puedes volver a la de la web cuando quieras.',
      ],
      toma: 'escena',
      pie: 'Pulsa «Usar la mía» debajo de la imagen que quieras cambiar.',
    },
    {
      titulo: 'Ponla a tu gusto',
      textos: ['En «Ajustes», arriba a la derecha o dentro del menú. Lo que cambies es solo para ti y en ese aparato.'],
      toma: 'ajustes',
      lista: [
        '«Aspecto»: letra más grande o más sencilla, más contraste, el color de la web y la pantalla de entrada. Si las animaciones te marean o el móvil va lento, ahí se apagan.',
        '«Dados»: dónde está el botón, los dados en 3D y las tiradas en secreto.',
        '«En la partida»: avisos de turno y de mensajes, vibración y que no se apague la pantalla.',
      ],
    },
    {
      titulo: 'Las escenas que saltan solas',
      textos: [
        'Al empezar un combate chocan dos espadas, al sacar un crítico cae un tajo y al terminar un descanso largo amanece junto a la hoguera. Duran un par de segundos. La del descanso, que tapa la pantalla, se quita con un toque.',
        'Si prefieres no verlas, apaga «Animaciones» o «Ilustraciones» en «Aspecto», dentro de los ajustes.',
      ],
    },
    {
      titulo: 'Guarda una copia',
      textos: ['En «Tus datos» descargas un archivo con todas tus fichas y campañas, de los tres modos. Al recuperarlo se añade lo que haya dentro, sin borrar lo que ya tienes.'],
    },
  ],
};

export const GRUPOS_TIERRA_MEDIA = [
  { titulo: 'Para empezar', capitulos: [empezar, personaje] },
  { titulo: 'Para jugar', capitulos: [ficha, sombra, dados, jugar] },
  { titulo: 'Para dirigir', capitulos: [dirigir, compania, historias, mundo, combate, ambiente] },
  { titulo: 'Consultar y ajustar', capitulos: [consultar, ajustes] },
];
