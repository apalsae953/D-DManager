import { PROCEDENCIAS, TRAMOS } from '../dominio/bichopedia.js';
import { SISTEMA_JUJUTSU, SISTEMA_TIERRA_MEDIA } from '../dominio/sistemas.js';
import { GRUPOS_TIERRA_MEDIA } from './guiaTierraMedia.js';

// Guía de uso de la web, para quien juega y para quien dirige.
//
// Lo que va entre «comillas» es el nombre de algo que se ve en pantalla: la guía
// lo pinta en negrita. `toma` es la captura de esa parte (public/guia/…) y `senas`
// explica sus números, en el mismo orden en el que se hicieron las capturas. El
// tamaño y el sitio de cada número están en guiaImagenes.json. `leyenda` dice qué
// significan los iconos, las siglas y los nombres: { intro, filas: [{ icono, nombre, texto }] }.

const comunes = (jj) => {
  const d = (dnd, jujutsu) => (jj ? jujutsu : dnd);
  const personaje = d('personaje', 'hechicero');
  const personajes = d('personajes', 'hechiceros');
  const lista = d('Mis Personajes', 'Hechiceros');
  const irLista = d('listaPersonajes', 'hechiceros');
  const irCampanas = d('master', 'misiones');
  const heroe = d('Fizbin', 'Jin');

  const empezar = {
    clave: 'empezar',
    titulo: 'Primeros pasos',
    resumen: 'La cuenta, los tres modos, el buscador y cómo tenerla en el móvil.',
    foto: 'barra',
    ir: { vista: irLista, texto: `Ir a ${lista}` },
    partes: [
      {
        titulo: 'Entra con tu cuenta o sin ella',
        textos: [
          'Con una cuenta, tus fichas y tus campañas se guardan en la nube: lo que hagas en el ordenador lo tienes también en el móvil. Además puedes jugar con más gente.',
        ],
        toma: 'entrada',
        senas: [
          'Escribe tu usuario y tu contraseña. No hace falta ningún correo.',
          '¿Es tu primera vez? Créate la cuenta aquí, en un momento.',
          'O entra directamente con tu cuenta de Google.',
          'También puedes probarla sin cuenta. Todo se queda guardado en ese navegador y no podrás entrar en campañas de otras personas.',
        ],
      },
      {
        titulo: 'Muévete por la web',
        textos: ['Todo cuelga de la barra de arriba. En el móvil, las secciones están dentro del menú de la esquina.'],
        toma: 'barra',
        senas: [
          'El logotipo abre los modos de juego.',
          d('Las secciones: tus personajes, las campañas, el bestiario y las normas.', 'Las secciones: hechiceros, campañas, maldiciones, técnicas, herramientas y manuales.'),
          'El buscador, para llegar a cualquier cosa sin ir sección por sección.',
          'Tu música y los ambientes, para ponerlos desde cualquier pantalla.',
          `Desde aquí empieza cada ${personaje} nuevo.`,
        ],
      },
      {
        titulo: 'Cambia de modo',
        textos: ['Toca el logotipo y elige. Cada modo tiene sus propias fichas y campañas, y no se mezclan.'],
        toma: 'modos',
        senas: ['D&D, Jujutsu y Tierra Media. La marca señala en cuál estás.', 'Star Wars aún está por llegar, pero puedes asomarte. Para salir, pulsa «Volver» o el botón de atrás.'],
      },
      {
        titulo: 'Búscalo todo desde un sitio',
        textos: [
          `Pulsa la lupa o, con teclado, «Ctrl + K». Encuentra tus ${personajes} y campañas, ${d('conjuros, monstruos, equipo', 'técnicas, maldiciones, herramientas malditas')} y condiciones, y te enseña su ficha sin salir de donde estás.`,
        ],
        toma: 'buscar',
        ejemplo: d(
          'En mitad del combate alguien pregunta qué hace Bola de Fuego. Escribes «bola», la eliges y la lees en voz alta. Tu ficha sigue donde estaba.',
          'En mitad del combate alguien pregunta qué hace una técnica. Escribes «dragón», la eliges y la lees en voz alta. Tu ficha sigue donde estaba.'
        ),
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

  const crear = {
    clave: 'personaje',
    titulo: d('Crear un personaje', 'Crear un hechicero'),
    resumen: 'Ya hecho, al azar o paso a paso, como prefieras.',
    foto: 'heroes',
    ir: { vista: irLista, texto: `Ir a ${lista}` },
    partes: [
      {
        titulo: 'Ponte a jugar en un minuto',
        textos: [`Pulsa «${d('Nuevo Personaje', 'Registrar hechicero')}». No hace falta saberse las reglas: puedes quedarte con uno ya montado y cambiarlo después.`],
        toma: 'heroes',
        senas: [
          `${d('Doce personajes', 'Ocho hechiceros')} completos, con su historia, su equipo y sus números.`,
          'Uno distinto cada vez. Puedes dejarlo todo a la suerte o fijar lo que tú quieras.',
          'Toca uno para ver qué trae antes de elegirlo.',
          'Te lo quedas y ya está en tu lista, listo para jugar.',
          'O créalo tú desde cero, decidiéndolo todo.',
        ],
        ejemplo: d(
          'Tu primo se apunta a última hora. Le das el móvil, elige a Elian, el bardo que canta hazañas ajenas, y en un minuto está sentado a la mesa.',
          'Tu primo se apunta a última hora. Le das el móvil, elige a Mio, que llega antes que nadie y se va sin despedirse, y en un minuto está sentado a la mesa.'
        ),
      },
      {
        titulo: 'Paso a paso',
        textos: [
          d(
            'El creador te lleva por la raza, la clase, las características, el trasfondo y el equipo, y te va explicando qué da cada cosa. Mientras eliges ves cómo va quedando la ficha.',
            'El creador te lleva por la identidad, el origen, las características y la técnica innata, y te va explicando qué da cada cosa. Puedes volver atrás sin perder lo que llevas.'
          ),
        ],
        toma: 'creador',
        pie: d('Eligiendo raza. Las cifras del personaje se calculan solas.', 'Repartiendo las características.'),
      },
      ...(jj
        ? [
            {
              titulo: 'Raza, clase y trasfondo inventados',
              textos: [
                'Si lo que tienes en la cabeza no está en el manual, elige «Crear la mía». Le pones nombre, cuentas cómo es y escribes sus rasgos. Lo mismo con la clase y con el trasfondo.',
              ],
              toma: 'propias',
              ejemplo: 'Quieres jugar con alguien que creció dentro de una cortina. No hay raza para eso: la creas, la llamas «Nacido en cortina» y escribes que ve en la oscuridad.',
            },
          ]
        : []),
      {
        titulo: 'Tráela de un archivo',
        textos: [
          `Cada ficha se puede descargar desde su tarjeta de la lista. Con «Importar» la vuelves a meter, tú u otra persona. Sirve para guardar copias o para pasarle ${d('un personaje', 'un hechicero')} a un amigo.`,
        ],
      },
    ],
  };

  const ficha = {
    clave: 'ficha',
    titulo: d('La ficha', 'El expediente'),
    resumen: 'Vida, ataques, descansos y condiciones, con las cuentas hechas.',
    foto: 'ficha',
    ir: { vista: irLista, texto: `Ir a ${lista}` },
    partes: [
      {
        titulo: 'Tu vida, al día',
        textos: ['Es lo que más vas a tocar durante la partida, así que está arriba del todo. Se guarda solo con cada cambio.'],
        toma: 'ficha',
        senas: [
          'Los puntos de golpe que te quedan y los que tienes como máximo.',
          'Escribe una cifra y pulsa «Daño», «Curar» o «Temporal».',
          'Apunta algo que dure unos turnos, como una bendición o un veneno. Se va descontando hasta que se acaba.',
          `Descansar te devuelve lo que toca según las reglas: vida, dados de golpe${d(' y espacios de conjuro', ', energía maldita y usos de tus rasgos')}.`,
          'Marca lo que te esté pasando. Quien dirige lo ve también.',
        ],
        ejemplo: `Te dan un espadazo de 7. Escribes «7», pulsas «Daño» y la barra baja. Si te estabas concentrando en ${d('un conjuro', 'algo')}, la ficha tira sola para ver si aguantas.`,
      },
      {
        titulo: 'Ataca y tira desde la ficha',
        textos: [
          'Cualquier número con un signo delante se puede tocar: tira el dado y suma lo que corresponde. En los ataques sale además un botón para tirar el daño.',
        ],
        toma: 'ataques',
        pie: `El ataque de ${heroe}: sale el resultado y, con un toque más, el daño.`,
      },
      ...(jj
        ? []
        : [
            {
              titulo: 'Todo lo demás, en sus pestañas',
              textos: [
                '«Atributos» guarda tus características, salvaciones y habilidades. «Inventario» lleva tus cosas y tu dinero. «Conjuros» y «Rasgos», lo que sabes hacer. «Diario» es para tus notas.',
                'Para subir de nivel pulsa el «+» que hay junto al nivel: la vida, la competencia y los espacios de conjuro se recalculan.',
              ],
            },
          ]),
      {
        titulo: 'Hazla tuya',
        textos: ['Toca el retrato para poner una foto y encuadrarla. En «Opciones» tienes el resto.'],
        toma: 'opciones',
        senas: [
          'Un color solo para esta ficha.',
          'El marco del retrato y un fondo con ambiente.',
          'Todo lo que ha ido cambiando en la ficha, por si dudas de qué pasó.',
          'Imprimirla o guardarla en PDF, descargarla y duplicarla.',
        ],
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
        textos: [
          'Pulsa «Lanzar con la mano», añade los dados que quieras y arrástralos para lanzarlos. La web suma el resultado. Si una regla te deja repetir alguno, tócalo y vuelve a lanzar solo ese.',
        ],
        toma: 'dados3d',
        ejemplo: d('Bola de Fuego: ocho d6. Los coges todos a la vez, los sueltas y la suma sale sola.', 'Tu técnica hace ocho d6. Los coges todos a la vez, los sueltas y la suma sale sola.'),
      },
      {
        titulo: 'Que las vea la mesa, o que no',
        textos: [
          'Si estás en una campaña, lo que tiras les sale a todos en su pantalla. Para que no se vea, pulsa en la bandeja «Se ven en…» y pasa a «Tiras en secreto». Viene bien sobre todo a quien dirige.',
        ],
      },
    ],
  };

  const jugar = {
    clave: 'jugar',
    titulo: 'Entrar en una campaña',
    resumen: 'Únete con un enlace y sigue la partida desde tu pantalla.',
    foto: 'sala',
    ir: { vista: irCampanas, texto: 'Ir a Campañas' },
    partes: [
      {
        titulo: 'Únete',
        textos: [`Lo más fácil es abrir el enlace que te pase quien dirige. Si solo tienes el código, ve a «Campañas». Hace falta cuenta.`],
        toma: 'unirse',
        senas: [null, null, 'Escribe aquí el código que te han dado.', 'Y entra. Después eliges con quién juegas.'],
      },
      {
        titulo: 'Tu pantalla durante la partida',
        textos: ['Todo lo que comparte quien dirige te llega al momento, sin recargar la página.'],
        toma: 'sala',
        senas: [
          'La iniciativa en directo. Cuando te toca, se ilumina y te avisa. De los enemigos solo sabes si están heridos.',
          'La charla: con toda la mesa o en privado con quien dirige.',
        ],
      },
      {
        titulo: 'Decidid qué hacéis',
        textos: ['Si quien dirige os enseña la escena, la lees en tu pantalla y puedes votar qué hacer.'],
        toma: 'votar',
        senas: [
          'Toca una opción para votarla. Puedes cambiar de idea hasta que se decida.',
          `Pásale a un compañero un objeto o dinero de tu inventario.`,
          `Tu ${personaje} en esta campaña, con un botón para abrir su ficha.`,
        ],
        ejemplo: d('El párroco dice que en el pueblo sobra una persona. Dos votáis repasar el censo y uno vigilar de noche: quien dirige ve los votos y sigue por ahí.', 'El último tren abre las puertas en una estación que no existe. Dos votáis bajar y uno tirar del freno: quien dirige ve los votos y sigue por ahí.'),
      },
      {
        titulo: 'También en esa pantalla',
        lista: [
          'La próxima sesión, con «Voy» y «No puedo» para que se sepa quién viene.',
          'El tablón, con las cartas, mapas y pistas que se vayan publicando.',
          'Las misiones, la gente que habéis conocido y las normas de la casa.',
          'La vida de tus compañeros y las últimas tiradas de todos.',
          ...(jj ? ['«Compartirla», para enseñar la técnica que te has inventado y que te la aprueben.'] : []),
        ],
      },
    ],
  };

  const dirigir = {
    clave: 'dirigir',
    titulo: 'Montar tu campaña',
    resumen: 'Créala con una plantilla, invita a tu grupo y dirígela desde una sola pantalla.',
    foto: 'escritorio',
    ir: { vista: irCampanas, texto: 'Ir a Campañas' },
    partes: [
      {
        titulo: 'Créala en cuatro pasos',
        textos: [
          'En «Campañas», pulsa «Crear paso a paso, con plantillas». Eliges un mundo, le pones nombre, dices cuántos sois y marcas las reglas de vuestra casa.',
          'Cada plantilla trae una historia completa que puedes cambiar entera. Si ya tienes la tuya, elige «Empezar de cero».',
        ],
        toma: 'asistente',
        ejemplo: d(
          'Es viernes, no has preparado nada y vienen a las ocho. Eliges «Fantasía medieval» y tienes «La corona hueca»: diez escenas, tres finales, misiones y personajes con sus secretos.',
          'Es viernes, no has preparado nada y vienen a las ocho. Eliges «Primer curso» y tienes una historia de nueve escenas y tres finales, con sus misiones y sus personajes.'
        ),
      },
      {
        titulo: 'Invita a tu grupo',
        textos: ['Dentro de la campaña, pulsa «Invitar» y manda el enlace por donde habléis. Quien lo abra entra directamente; si no tiene cuenta, primero se la crea.'],
        toma: 'invitar',
      },
      {
        titulo: 'La mesa',
        textos: ['Lo que ven tus jugadores al entrar. Lo que cambies aquí les llega al momento.'],
        toma: 'mesa',
        senas: [
          'El enlace y el código para que entre más gente.',
          'Todas las secciones de la campaña.',
          'Quién ha entrado, con quién juega y si está conectado.',
          'Pon la fecha y cada uno dirá si puede venir.',
          'Escríbele a la mesa o a una persona en privado.',
        ],
      },
      {
        titulo: 'El escritorio',
        textos: ['Para cuando estáis jugando: el combate, la historia, el ambiente, las misiones y tus notas en la misma pantalla.'],
        toma: 'escritorio',
        senas: [
          'Quita o devuelve vida sin salir de aquí. Primero pones los puntos arriba.',
          'Pasa el turno. A quien le toca le llega un aviso.',
          'Tus notas de la escena. Solo las ves tú.',
          'Enséñales la escena para que la lean en su pantalla.',
          'Elige qué han decidido y la historia sigue por ahí.',
        ],
      },
      {
        titulo: 'Campañas de otras personas',
        textos: [
          'En «Biblioteca de campañas» puedes usar las que ha compartido la gente o compartir la tuya. Nunca se comparte nada de tus jugadores.',
          'Con «Ver como jugador» compruebas qué ve tu grupo, y con el botón de duplicar te haces una copia para repetirla con otra mesa.',
        ],
      },
    ],
  };

  const historias = {
    clave: 'historias',
    titulo: 'Historias con decisiones',
    resumen: 'Escribe una aventura que cambia según lo que elijan.',
    foto: 'arbol',
    ir: { vista: irCampanas, texto: 'Ir a Campañas' },
    partes: [
      {
        titulo: 'La historia es un árbol',
        textos: [
          'En la sección «Historia» de tu campaña, cada cuadro es una escena y cada línea una decisión. Las ramas se pueden separar, volver a juntar y acabar en finales distintos. En el móvil sale como una lista, aunque puedes cambiar al árbol.',
        ],
        toma: 'arbol',
        pie: d('«La corona hueca», una de las plantillas: diez escenas y tres finales.', 'La historia de «Primer curso», una de las plantillas: nueve escenas y tres finales.'),
      },
      {
        titulo: 'Escribe una escena',
        textos: ['Toca un cuadro del árbol para cambiarlo.'],
        toma: 'escena',
        senas: ['Qué clase de escena es: conversación, combate, misterio, final…', 'Lo que lees en voz alta.', 'Lo que solo sabes tú.', 'Cada decisión lleva a una escena, nueva o ya escrita. En «Condición y consecuencias» puedes hacer que cambie la reputación o que cierre una misión.'],
      },
      {
        titulo: 'Dirígela',
        textos: ['Pulsa «Dirigir» y ve escena a escena.'],
        toma: 'contar',
        senas: [
          'Tus notas, aparte del texto que lees.',
          'La escena aparece en las pantallas de tus jugadores.',
          'Deja que voten. Verás cuántos votos lleva cada opción.',
          'La última palabra es tuya: toca la decisión y la historia sigue por esa rama. Si te equivocas, puedes volver atrás.',
        ],
        ejemplo: d(
          'Una mujer de luto les ofrece dinero por recuperar lo que había dentro de la corona. Preguntan quién es, así que tocas «Preguntar quién es ella» y te sale la escena de la senescal, con lo que esconde.',
          'La cortina se cierra y se oye un piano. Deciden no acercarse todavía, así que tocas «Revisar primero las aulas» y te sale la escena del aula 2-B, con lo que esconde.'
        ),
      },
    ],
  };

  const mundo = {
    clave: 'mundo',
    titulo: 'Misiones, personajes y recompensas',
    resumen: 'Todo lo que rodea a tu historia, y nombres y botín al momento.',
    foto: 'misiones',
    ir: { vista: irCampanas, texto: 'Ir a Campañas' },
    partes: [
      {
        titulo: 'Tu mundo',
        textos: ['En «Mundo» llevas la cuenta de lo que pasa. Tú decides qué enseñas y qué te guardas.'],
        toma: 'misiones',
        senas: [
          'Misiones, personajes que no controla nadie, reputación con cada bando y línea temporal.',
          'Añade una misión con su recompensa y tus notas.',
          'El ojo abierto: tus jugadores la ven.',
          'El ojo tachado: solo la ves tú.',
        ],
      },
      {
        titulo: 'Nombres y botín al momento',
        textos: ['En «Generadores», para cuando te preguntan cómo se llama el tabernero.'],
        toma: 'generadores',
        senas: [
          `Nombres de ${d('gente, pueblos, tabernas, reinos, objetos y gremios', 'personas, maldiciones, lugares, locales, herramientas y grupos')}. Si no te gustan, pide otros ocho.`,
          'Si te sirve uno, guárdalo como personaje con un toque.',
          `Recompensas según el nivel del grupo y lo duro que haya sido el combate. ${d('Cuanto más duro, más rebosa el cofre.', 'Rompe los sellos y mira qué había dentro.')}`,
        ],
      },
      {
        titulo: 'Entrega las cosas',
        textos: [
          `En «Entregar algo» escribes el objeto o el dinero y eliges a quién se lo das. Le aparece en la campaña y, al cogerlo, pasa a su inventario.`,
        ],
        toma: 'entregar',
        ejemplo: d('Registran al capitán bandido y encuentran una carta lacrada. Se la das a Pip, le sale «Tienes algo esperando» y nadie más sabe lo que pone.', 'Revisan el aula y encuentran la llave del sótano. Se la das a Yuzuki, le sale «Tienes algo esperando» y nadie más sabe que la tiene.'),
      },
    ],
  };

  const combate = {
    clave: 'combate',
    titulo: 'Combates',
    resumen: 'La iniciativa, la vida y las condiciones de todos, en orden.',
    foto: 'iniciativa',
    ir: { vista: irCampanas, texto: 'Ir a Campañas' },
    partes: [
      {
        titulo: 'Mete a todo el mundo',
        textos: [
          `En «Iniciativa», pulsa «Añadir» y toca las criaturas que quieras. Toca otra vez para meter más de la misma. Tus jugadores están en la pestaña «${d('Personajes', 'Hechiceros')}» y cualquier otra cosa se escribe en «A mano».${d(' Las que hayas fichado en la Bichopedia tienen su propio filtro.', '')}`,
        ],
        toma: 'anadir',
        senas: [
          `Filtra por fuerza. «ND» es el nivel de desafío: cuanto más alto, más dura es ${d('la criatura', 'la maldición')}.`,
          'El escudo es la clase de armadura, lo que hay que sacar para darle. El corazón son los puntos de vida.',
          'Si entran ocultas, tus jugadores no las ven hasta que tú quieras.',
        ],
      },
      {
        titulo: 'Lleva el combate',
        textos: ['La lista se ordena sola y marca a quién le toca.'],
        toma: 'iniciativa',
        senas: [
          'Actívalo y tus jugadores verán el orden y los turnos en su pantalla, nunca la vida de los enemigos.',
          'Pasa al siguiente. La ronda se cuenta sola.',
          'Mete a alguien más con el combate en marcha.',
          'Escribe cuánto y pulsa «Daño» o «Curar». Si es de tus jugadores, cambia también en su ficha.',
          'Esconde a quien no deba verse todavía.',
          'Envenenado, derribado, aturdido… Toca una condición para ponerla.',
        ],
        leyenda: {
          intro: 'Los iconos de cada fila:',
          filas: [
            { icono: 'enemigo', texto: `${d('Un enemigo', 'Una maldición')} o cualquiera que lleves tú.` },
            { icono: 'jugador', texto: 'Alguien de tu grupo.' },
            ...d([{ icono: 'ficha', texto: 'Abre la ficha de la criatura sin salir del combate.' }], []),
            { icono: 'visible', texto: 'Tus jugadores lo ven en su pantalla.' },
            { icono: 'oculto', texto: 'Solo lo ves tú.' },
            { icono: 'quitar', texto: 'Lo quita de la lista.' },
            { icono: 'vida', texto: 'La barra de vida es verde hasta la mitad, naranja por debajo y roja cuando queda una cuarta parte.' },
          ],
        },
        ejemplo: d(
          'Hay un asesino en las vigas. Lo añades oculto con el ojo y sigue en tu lista, pero nadie lo ve. Cuando salta, vuelves a tocar el ojo.',
          'Hay una segunda maldición en el techo. La añades oculta con el ojo y sigue en tu lista, pero nadie la ve. Cuando salta, vuelves a tocar el ojo.'
        ),
      },
      {
        titulo: '¿Será demasiado duro?',
        textos: [
          `En «${d('Encuentros', 'Amenaza')}» eliges cuántos sois, de qué nivel y contra qué, y te dice la dificultad. También te propone un combate: elige lo duro que lo quieres y llévalo a la iniciativa con un botón.`,
        ],
        toma: 'encuentros',
      },
    ],
  };

  const ambiente = {
    clave: 'ambiente',
    titulo: 'Música y sonidos',
    resumen: 'Pon ambiente a la escena, con los sonidos de la web o con los tuyos.',
    foto: 'ambiente',
    ir: { vista: irCampanas, texto: 'Ir a Campañas' },
    partes: [
      {
        titulo: 'Mientras diriges',
        textos: ['En el «Escritorio» de tu campaña, elige qué suena. Si jugáis todos en la misma habitación, déjalo solo en tu aparato; si jugáis a distancia, ponlo en toda la mesa.'],
        toma: 'ambiente',
        senas: [
          'Dónde suena: solo aquí o también en el aparato de cada jugador. Puedes cambiarlo sin cortar lo que suena.',
          'Diez ambientes hechos: taberna, bosque, tormenta, combate, cueva…',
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
        ejemplo: 'Entran en la cueva y pones «Cueva». Empieza la pelea y cambias a «Combate». Al acabar, lo paras.',
      },
    ],
  };

  const ajustes = {
    clave: 'ajustes',
    titulo: 'Ajustes y copias',
    resumen: 'La letra, los colores, los avisos y una copia de todo lo tuyo.',
    foto: 'ajustes',
    ir: { ajustes: true, texto: 'Abrir los ajustes' },
    partes: [
      {
        titulo: 'Ponla a tu gusto',
        textos: ['En el engranaje de la barra de arriba. Lo que cambies es solo para ti y en ese aparato.'],
        toma: 'ajustes',
        lista: [
          '«Aspecto»: letra más grande o más sencilla, más contraste, el color de la web y la pantalla de entrada. Si las animaciones te marean o el móvil va lento, ahí se apagan.',
          '«Dados»: dónde está el botón, los dados en 3D y las tiradas en secreto.',
          '«En la partida»: avisos de turno y de mensajes, vibración y que no se apague la pantalla.',
        ],
      },
      {
        titulo: 'Las escenas en 3D',
        textos: [
          d(
            'Al abrir la web te recibe una escena: un dado que cae sobre el mapa, el ojo de un dragón o cuatro héroes ante una puerta. En la partida saltan otras más cortas: al empezar un combate, al sacar un crítico y al terminar un descanso largo.',
            'Al abrir la web te recibe una escena. Tres son en 3D: el Errante, la Campana y los Mil Sellos. En la partida, la campana suena también al empezar un combate.'
          ),
          'Se van solas, y las que tapan la pantalla se quitan con un toque. Si prefieres no verlas, apaga «Animaciones» o «Ilustraciones» en «Aspecto», dentro de los ajustes.',
        ],
        toma: 'escenas',
        pie: `Para elegir la de la entrada: ${d('en «Mis Personajes», abajo del todo, «Cambiar la escena de entrada»', 'en la portada, «Cambiar escena»')}.`,
      },
      {
        titulo: 'Tus imágenes al abrir la web',
        textos: [
          `Cada modo se abre con una escena, y puede ser una imagen tuya. ${d('En «Mis Personajes», abajo del todo, pulsa «Cambiar la escena de entrada».', 'En la portada, pulsa «Cambiar escena».')} También está en «Aspecto», dentro de los ajustes.`,
        ],
        toma: 'imagenes',
        senas: [
          'La primera se guarda en tu cuenta y te sale en todos tus aparatos. Puedes cambiarla por otra cuando quieras.',
          'Añade todas las que quieras, varias a la vez. Estas se quedan solo en ese navegador.',
          'Que salga una distinta cada vez. O toca una para dejarla fija y elegir qué parte no se puede cortar.',
        ],
      },
      {
        titulo: 'Guarda una copia',
        textos: ['En «Tus datos» descargas un archivo con todas tus fichas y campañas, de los tres modos. Al recuperarlo se añade lo que haya dentro, sin borrar lo que ya tienes.'],
        toma: 'copia',
      },
    ],
  };

  return { empezar, crear, ficha, dados, jugar, dirigir, historias, mundo, combate, ambiente, ajustes };
};

const soloDnd = {
  conjuros: {
    clave: 'conjuros',
    titulo: 'Conjuros e inventario',
    resumen: 'Lo que sabes lanzar, los espacios que te quedan y lo que llevas encima.',
    foto: 'conjuros',
    ir: { vista: 'listaPersonajes', texto: 'Ir a Mis Personajes' },
    partes: [
      {
        titulo: 'Tus conjuros',
        textos: ['En la pestaña «Conjuros» están ordenados por nivel. El grimorio reúne todos los que hay, para añadirlos con un toque.'],
        toma: 'conjuros',
        senas: ['Los espacios que te quedan. Baja uno cada vez que lances.', 'El círculo marca los que llevas preparados.', 'Toca un conjuro para leerlo entero.'],
        ejemplo: 'Fizbin lanza Bola de Fuego: baja un espacio de nivel 3, abre la bandeja y tira «8d6». Al hacer un descanso largo recupera los espacios.',
      },
      {
        titulo: 'Lo que llevas',
        textos: ['En «Inventario» tienes tus objetos, tus monedas y el catálogo entero de equipo. Lo que te equipas cambia tu armadura y tus ataques.'],
        toma: 'inventario',
        senas: ['Suma o resta dinero. Si no te llega con una moneda, cambia de las otras.', 'Filtra por armas, armaduras, consumibles…', 'Crea un objeto que no esté en el catálogo.'],
      },
    ],
  },
  consultar: {
    clave: 'consultar',
    titulo: 'Bestiario y normas',
    resumen: 'La Bichopedia, con más de 600 criaturas para llevarte a tu campaña, y el reglamento oficial en español.',
    foto: 'bichopedia',
    ir: { vista: 'bestiario', texto: 'Ir al Bestiario' },
    partes: [
      {
        titulo: 'La Bichopedia',
        textos: [
          'Un álbum con todos los bichos juntos: los de D&D de siempre, los de sus colaboraciones (Minecraft, Rick y Morty, Stranger Things, World of Warcraft…) y los que ha hecho famosos la comunidad.',
        ],
        toma: 'bichopedia',
        senas: [
          'Busca por nombre, en español o en inglés, o por colaboración.',
          'Ordénalos por colaboración, fuerza, tipo, tamaño o nombre.',
          'Quédate con una colaboración, una fuerza o un tipo.',
          'Saca uno al azar de los que estés viendo.',
        ],
      },
      {
        titulo: 'Cómo se lee un cromo',
        toma: 'cromo',
        senas: [
          '«ND» es el nivel de desafío, o sea, lo fuerte que es. Cuanto más alto, peor para vosotros.',
          'El dibujo da una idea de lo que te vas a encontrar.',
          'De dónde sale. Cada colaboración tiene su color y su icono.',
          'El borde de colores es para los más bestias: ND 20 o más.',
          'El sello «Fichado» marca los que ya has guardado en esa campaña.',
        ],
      },
      {
        titulo: 'Qué quiere decir el ND',
        textos: [
          'Va de 0 a 30, y los bichos más flojos se quedan en ⅛, ¼ o ½. Como referencia, cuatro héroes de nivel 3 deberían poder con uno de ND 3 sin perder a nadie.',
        ],
        leyenda: {
          intro: 'Al ordenar por fuerza o al pulsar «Afinar», los verás agrupados con estos nombres:',
          filas: TRAMOS.map((t) => ({ nombre: t.etiqueta, texto: t.texto })),
        },
      },
      {
        titulo: 'Los números de su ficha',
        textos: ['Toca un cromo y sale la criatura entera. Debajo de estos números tienes sus rasgos y sus ataques.'],
        toma: 'cifras',
        senas: [
          'La clase de armadura: lo que hay que sacar, como mínimo, para darle.',
          'Los puntos de vida. Entre paréntesis van los dados, por si prefieres tirarlos.',
          'Su desafío y los «PX», la experiencia que os lleváis al ganarle.',
          'Lo que se mueve en un turno. Cada 5 pies son una casilla, un metro y medio.',
          'Sus características. El número con signo es lo que suma al tirar.',
        ],
        leyenda: {
          intro: 'Al final de la ficha pone de dónde salen esas cifras:',
          filas: Object.values(PROCEDENCIAS).map((p) => ({ nombre: p.etiqueta, texto: p.texto })),
        },
      },
      {
        titulo: 'De la Bichopedia a tu campaña',
        textos: [
          'Al llevártelo eliges la campaña y cuántos. Puedes meterlos ya en la iniciativa o dejar la criatura fichada: la tendrás a mano en esa campaña. Tus jugadores no ven nada hasta que tú quieras.',
        ],
        toma: 'bicho',
        senas: ['Di cuántos sois y de qué nivel. Cuantas más barras se llenen, más dura será la pelea. Debajo te dice cuántos poner para que sea justa.', 'Mételo en la iniciativa de tu campaña, o fíchalo para luego.'],
        ejemplo: 'Sois cuatro de nivel 5 y quieres un susto en el bosque. Buscas «oso lechuza»: uno es pan comido. Pones dos, pulsas «Llevar a una campaña» y ya están en la iniciativa.',
      },
      {
        titulo: 'Las normas',
        textos: ['El reglamento libre de D&D en español, en sus dos versiones. Busca una palabra y te lleva al sitio exacto.'],
        toma: 'normas',
        senas: ['Las reglas de 2024 o las de 2014.', 'Busca en todo el reglamento a la vez.', 'Toca un resultado para abrirlo.'],
        ejemplo: 'Discutís si se puede agarrar a un ogro. Buscas «agarrado», lo leéis y seguís jugando.',
      },
      {
        titulo: 'Tu propio bestiario',
        textos: [
          'En «Mi bestiario» están tus criaturas. Créalas desde cero o copia una de la Bichopedia con «Copiar a mi bestiario» y cámbiale lo que quieras: el original no se toca. Las de las normas también se copian, con «Añadir a mi bestiario».',
        ],
        toma: 'criaturas',
        senas: ['Crea los tuyos. Solo los ves tú, hasta que decidas enseñarlos.', 'Busca por nombre o por tipo.'],
      },
    ],
  },
};

const soloJujutsu = {
  tecnica: {
    clave: 'tecnica',
    titulo: 'Técnica, dominio y arsenal',
    resumen: 'Gasta energía maldita, abre tu dominio y sube de grado.',
    foto: 'conjuros',
    ir: { vista: 'hechiceros', texto: 'Ir a Hechiceros' },
    partes: [
      {
        titulo: 'Tu técnica innata',
        textos: ['En la pestaña «Técnicas» están los rasgos de tu técnica, por nivel. Los que aún no tienes salen apagados.'],
        toma: 'conjuros',
        senas: ['Cámbiala como quieras. La del manual no se toca: trabajas con una copia.', 'Al usarlo se gasta la energía maldita y, si dura unos turnos, empieza la cuenta.'],
        ejemplo: 'Jin usa Mando sobre las Líneas Ley: pulsas «Usar», gasta 3 de energía maldita y le quedan 4. La barra de arriba baja sola.',
      },
      {
        titulo: 'Expansión de Dominio',
        textos: ['En «Dominio» la desbloqueas, la describes y la activas. Lleva la cuenta de la barrera y del refinamiento.'],
        toma: 'dominio',
      },
      {
        titulo: 'Votos y arsenal',
        textos: ['En «Votos» escribes tus votos vinculantes, con lo que ganas y lo que te cuesta. En «Arsenal» llevas todo lo demás.'],
        toma: 'arsenal',
        senas: ['Herramientas malditas, shikigamis e inventario.', 'El catálogo entero, para añadir con un toque.', 'Al equiparla, aparece entre tus ataques.'],
      },
      {
        titulo: 'Sube de nivel y de grado',
        textos: ['En «Progresión». Antes de subir te enseña qué vas a ganar.'],
        toma: 'progresion',
        senas: ['Sube un nivel. Si te equivocas, puedes bajarlo.', 'Con puntos de experiencia o cuando lo diga quien dirige.', 'Cómo se calculan los puntos de golpe al subir.'],
      },
    ],
  },
  taller: {
    clave: 'taller',
    titulo: 'Inventa tu propia técnica',
    resumen: 'Crea una técnica maldita desde cero, con sus costes, sus dados y su dominio.',
    foto: 'taller',
    ir: { vista: 'hechiceros', texto: 'Ir a Hechiceros' },
    partes: [
      {
        titulo: 'Desde cero o a partir de otra',
        textos: [
          'En la pestaña «Técnicas» puedes crear la tuya, adaptar una del manual, traerla de un archivo o buscarla en la biblioteca, con las que ha compartido la gente.',
          'Va por niveles. En cada uno pulsas «Añadir rasgo» y rellenas lo que haga falta. Solo el nombre es obligatorio.',
        ],
        toma: 'taller',
        pie: 'Un rasgo nuevo. Con el coste y los dados puestos, la ficha hace las cuentas al usarlo.',
      },
      {
        titulo: 'La ficha hace las cuentas',
        lista: [
          'Pon cuánta energía maldita cuesta y se descontará al pulsar «Usar».',
          'Pon los dados y saldrá un botón para tirarlos. Puedes sumar tus características, como en «2d6 + EM».',
          'Pon cuántos turnos dura y se irán contando.',
          'Añade mejoras para que haga más a partir de cierto nivel.',
        ],
        ejemplo: 'Creas «Eco prestado», nivel 3, cuesta 3 de energía maldita, hace «3d8 + EM» y dura 2 turnos. En la partida solo tienes que pulsar «Usar».',
      },
      {
        titulo: 'Que te la aprueben',
        textos: [
          'El «Repaso con el manual» compara tu técnica con las pautas para crear las propias. Solo avisa: no te impide nada.',
          'Dentro de tu campaña, pulsa «Compartirla». Quien dirige la lee, la aprueba o te pide cambios, y si luego la tocas vuelve a revisión.',
        ],
      },
    ],
  },
  consultar: {
    clave: 'consultar',
    titulo: 'Maldiciones, técnicas y manuales',
    resumen: 'Todo lo que traen los tres documentos, en español y con buscador.',
    foto: 'criaturas',
    ir: { vista: 'manuales', texto: 'Ir a Manuales' },
    partes: [
      {
        titulo: 'Maldiciones',
        textos: ['Cada una con sus estadísticas, sus acciones y su entrada de archivo, listas para la iniciativa.'],
        toma: 'criaturas',
        senas: ['Cataloga las tuyas.', 'Busca por nombre o filtra por grado y clasificación.'],
        leyenda: {
          intro: 'Lo que pone en cada una:',
          filas: [
            { nombre: 'Grado', texto: 'Su categoría: del 4, el más bajo, al 1. Por encima solo está el grado especial.' },
            { nombre: 'ND', texto: 'El nivel de desafío, para comparar fuerzas: cuatro hechiceros de nivel 3 deberían poder con una de ND 3.' },
            { nombre: 'Riesgo', texto: 'El peligro que tiene según el archivo, de bajo a extremo.' },
            { nombre: 'PV', texto: 'Sus puntos de vida.' },
            { nombre: 'CA', texto: 'Su clase de armadura: lo que hay que sacar para darle.' },
          ],
        },
      },
      {
        titulo: 'Técnicas y herramientas',
        textos: ['En «Técnicas» están las innatas del manual, con sus rasgos por nivel. En «Herramientas», las armas, armaduras y objetos malditos con su daño y sus propiedades.'],
        toma: 'catalogo',
      },
      {
        titulo: 'Los manuales, resumidos',
        textos: ['Los tres documentos grandes, capítulo a capítulo, con un enlace a la parte de la web que los usa. Para una duda rápida, el «Compendio» reúne las reglas de energía maldita, dominios y votos.'],
        toma: 'manuales',
      },
    ],
  },
};

// Los capítulos de un modo, por grupos y en el orden en el que se leen.
export function gruposDeGuia(sistema) {
  if (sistema === SISTEMA_TIERRA_MEDIA) return GRUPOS_TIERRA_MEDIA;
  const jj = sistema === SISTEMA_JUJUTSU;
  const c = comunes(jj);
  const propios = jj ? soloJujutsu : soloDnd;
  return [
    { titulo: 'Para empezar', capitulos: [c.empezar, c.crear] },
    { titulo: 'Para jugar', capitulos: jj ? [c.ficha, propios.tecnica, propios.taller, c.dados, c.jugar] : [c.ficha, propios.conjuros, c.dados, c.jugar] },
    { titulo: 'Para dirigir', capitulos: [c.dirigir, c.historias, c.mundo, c.combate, c.ambiente] },
    { titulo: 'Consultar y ajustar', capitulos: [propios.consultar, c.ajustes] },
  ];
}
