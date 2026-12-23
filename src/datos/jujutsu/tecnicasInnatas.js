// Catálogo de Técnicas Innatas del sistema "Jujutsu Kaisen 5e" (V.6).
//
// Extraído del documento de reglas que acompaña al proyecto y traducido al
// español conservando íntegro lo que dice cada regla. Cada técnica, rasgo y
// dominio guarda su nombre original en `nombre` (que la interfaz muestra como
// subtítulo) y el nombre en español en `etiqueta`, que es el título principal.
//
// Los metadatos derivados (coste de EM, acción, alcance) se extraen del propio
// texto y pueden ser nulos cuando la regla no los indica de forma explícita.

export const TECNICAS_INNATAS = [
  {
    "clave": "antigravity-system",
    "nombre": "Antigravity System",
    "descripcion": "Puedes crear devastadores campos de antigravedad.",
    "dominio": {
      "nombre": "Zero Gravity",
      "nivel": 18,
      "texto": "A nivel 18 has aprendido a expandir tu dominio. En iniciativa 20, todas las criaturas que elijas se ven afectadas por Antigravedad y fallan automáticamente todas las salvaciones contra ella; puedes liberarlas a voluntad.",
      "costeCE": 20,
      "etiqueta": "Gravedad Cero"
    },
    "rasgos": [
      {
        "nombre": "Antigravity",
        "nivel": 1,
        "costeCE": 3,
        "accion": "Acción",
        "alcance": "10 pies",
        "texto": "A partir del nivel 1 has aprendido a usar tu técnica para manipular la gravedad, lo que te permite crear un pequeño campo gravitatorio a tu alrededor. Como acción por 3 puntos de energía maldita, puedes invertir la gravedad en un cilindro de 10 pies de radio y 30 pies de alto centrado en ti para todas las criaturas salvo tú mismo, hasta el comienzo de tu siguiente turno.\nTodas las criaturas y objetos del área que no estén anclados al suelo caen hacia arriba. Una criatura puede hacer una salvación de Destreza para agarrarse a un objeto fijo a su alcance y evitar así la caída. Si en esa caída encuentran un objeto sólido (como un techo), los objetos y criaturas chocan contra él y reciben la altura restante como daño por caída. Si un objeto o criatura llega a la parte superior del área sin chocar con nada, permanece ahí oscilando ligeramente durante la duración. Al terminar la duración, los objetos y criaturas afectados vuelven a caer y reciben daño por caída.\nLa altura del cilindro aumenta a 50 pies en el nivel 3, a 100 pies en el nivel 11 y a 200 pies en el nivel 18. El daño por caída de esta técnica ignora cualquier tipo de reducción o inmunidad al daño por caída. El dado de daño por caída pasa a d8 en el nivel 3 y a d10 en el nivel 6.",
        "etiqueta": "Antigravedad"
      },
      {
        "nombre": "Gravity Field",
        "nivel": 3,
        "costeCE": 1,
        "accion": "Reacción",
        "alcance": "120 pies",
        "texto": "En el nivel 3 obtienes los siguientes beneficios gracias a la práctica de tu técnica.\nCaída Ligera. Como reacción a una caída por 1 EM, tú y tantas criaturas como tu bonificador de competencia dentro de 120 pies veis reducida vuestra velocidad de descenso a 60 pies por ronda y no recibís daño por caída al aterrizar.\nSistema Focalizado. Cuando usas tu técnica innata, puedes elegir a tantas criaturas como tu modificador de EM + tu bonificador de competencia para que no se vean afectadas por ella.\nGravedad Desorientadora. Cualquier criatura elevada por tu Antigravedad debe hacer una salvación de Constitución. Si falla, hace todos sus ataques con desventaja y no puede mantener la concentración mientras esté dentro de tu campo.",
        "etiqueta": "Campo Gravitatorio"
      },
      {
        "nombre": "Antigravity Shield",
        "nivel": 6,
        "costeCE": 2,
        "accion": "Reacción",
        "alcance": "5 pies",
        "texto": "En el nivel 6 has aprendido a defenderte de los ataques con tu antigravedad. Como reacción por 2 EM, puedes envolverte en un campo de antigravedad que hace que las tiradas de ataque contra ti se hagan con desventaja y que cualquier daño que no sea psíquico se reduzca en tu modificador de EM + tu nivel, hasta el comienzo de tu siguiente turno. Si estás realizando la acción de Esquivar, puedes usar esta reacción sobre otra criatura a 5 pies o menos.",
        "etiqueta": "Escudo Antigravedad"
      },
      {
        "nombre": "Boosted System",
        "nivel": 11,
        "costeCE": null,
        "accion": null,
        "alcance": null,
        "texto": "En el nivel 11 dominas todos los aspectos de tu técnica y obtienes las siguientes mejoras para tu Antigravedad:\nCampo Persistente. Puedes gastar EM adicional hasta tu modificador para aumentar el alcance en 10 pies y la duración en 1 ronda por cada punto gastado.\nGravedad Arrolladora. Las criaturas con una puntuación de Destreza inferior a tu CD de salvación de EM no pueden hacer la salvación de Destreza contra tu técnica.\nGravedad Nauseabunda. Si una criatura falla la salvación contra tu Gravedad Desorientadora, además queda aturdida hasta el final de su siguiente turno.\nCaída Dura. El daño por caída de tu campo pasa a ser d12 contundente.",
        "etiqueta": "Sistema Potenciado"
      }
    ],
    "etiqueta": "Sistema Antigravedad"
  },
  {
    "clave": "auspicious-beast-summon",
    "nombre": "Auspicious Beast Summon",
    "descripcion": "Cubriéndote el rostro puedes convertirte en médium del espíritu de las cuatro bestias auspiciosas. Estas cuatro bestias te otorgan grandes habilidades.",
    "dominio": {
      "nombre": "Auspicious Beasts’ Realm",
      "nivel": 18,
      "texto": "Por fin, en el nivel 18, has afinado tu Técnica Maldita hasta el extremo. Dentro de este dominio, todas tus Bestias Auspiciosas están constantemente activas sin ningún efecto secundario. Los ataques de Kaichi y Ryu siempre impactan.",
      "costeCE": 20,
      "etiqueta": "Reino de las Bestias Auspiciosas"
    },
    "rasgos": [
      {
        "nombre": "Auspicious Beast #1: Kaichi",
        "nivel": 1,
        "costeCE": null,
        "accion": "Acción",
        "alcance": "30 pies",
        "texto": "A partir del nivel 1, como acción usando 1 punto de Energía Maldita, invocas un cuerno taladro amarillo durante 1 minuto. Este cuerno puede usarse para hacer un ataque cuerpo a cuerpo adicional de Energía Maldita contra una criatura a 30 pies o menos como parte de tu turno, infligiendo 1d6 de daño perforante al impactar. El daño aumenta a 1d8 en el nivel 3, 1d10 en el nivel 6, 1d12 en el nivel 11 y 3d6 en el nivel 18. Solo puedes tener un Kaichi a la vez.",
        "etiqueta": "Bestia Auspiciosa n.º 1: Kaichi"
      },
      {
        "nombre": "Auspicious Beast #2: Reiki",
        "nivel": 3,
        "costeCE": 1,
        "accion": "Reacción",
        "alcance": null,
        "texto": "En el nivel 3 invocas agua oscura para ayudarte. Puedes usar una acción adicional para gastar 1 punto de Energía Maldita y duplicar tu movimiento hasta el final de tu siguiente turno. Además, como reacción por 2 puntos de Energía Maldita, obtienes un bonificador de +5 a la CA hasta el comienzo de tu siguiente turno.",
        "etiqueta": "Bestia Auspiciosa n.º 2: Reiki"
      },
      {
        "nombre": "Auspicious Beast #3: Kirin",
        "nivel": 6,
        "costeCE": null,
        "accion": "Acción adicional",
        "alcance": null,
        "texto": "Al alcanzar el nivel 6 obtienes un poder que te ayuda a aguantar más en combate. Como acción adicional, por cada punto de Energía Maldita que gastes obtienes 5 puntos de golpe temporales.\nMientras tengas esos puntos de golpe temporales, ignoras el agotamiento. Sin embargo, tras activarlo tu movimiento es 0 hasta el comienzo de tu siguiente turno.",
        "etiqueta": "Bestia Auspiciosa n.º 3: Kirin"
      },
      {
        "nombre": "Auspicious Beast #4: Ryu",
        "nivel": null,
        "costeCE": 10,
        "accion": "Acción",
        "alcance": null,
        "texto": "Al llegar al nivel 11 obtienes la última y más poderosa Bestia Auspiciosa. Como acción por 10 puntos de Energía Maldita, desatas todo el poder de un dragón. Al usar esta acción invocas a Ryu, y puedes darle órdenes como acción adicional. En caso contrario, Ryu realiza la acción de Esquivar.",
        "etiqueta": "Bestia Auspiciosa n.º 4: Ryu"
      }
    ],
    "etiqueta": "Invocación de las Bestias Auspiciosas"
  },
  {
    "clave": "black-bird-manipulation",
    "nombre": "Black Bird Manipulation",
    "descripcion": "Naciste con una capacidad sencilla que muchos llamaron débil: controlar a los cuervos y ver a través de ellos.",
    "dominio": {
      "nombre": "Black Mahakala",
      "nivel": 18,
      "texto": "Si alcanzas el nivel 18, obtienes tu expansión de dominio. En iniciativa 20 puedes elegir hasta tres objetivos para que sufran todos los efectos de Embestida Aviar sin coste alguno. Los cuervos siguen muriendo después.",
      "costeCE": 20,
      "etiqueta": "Mahakala Negro"
    },
    "rasgos": [
      {
        "nombre": "Cursed Crows",
        "nivel": 1,
        "costeCE": 1,
        "accion": "Acción",
        "alcance": null,
        "texto": "En el nivel 1 has aprendido a imbuir cuervos con energía maldita para usarlos como parte de tu técnica. Como acción por 1 punto de Energía Maldita, puedes imbuir a un cuervo con energía maldita si está apresado, agarrado o incapacitado. Entonces pasa a ser uno de tus cuervos malditos: queda encantado por ti y obedecerá tus órdenes. Como acción, puedes cerrar los ojos —lo que te otorga la condición cegado salvo que tengas visión ciega— mientras ves a través de uno de tus cuervos. Mientras ves a través de tus cuervos puedes usar tu Percepción pasiva en lugar de la del cuervo. Solo puedes ver a través de un cuervo a la vez y puedes cambiar entre ellos como acción o dejar de hacerlo como acción adicional. Empiezas con 3 cuervos malditos.",
        "etiqueta": "Cuervos Malditos"
      },
      {
        "nombre": "Omen of Death",
        "nivel": 3,
        "costeCE": null,
        "accion": "Acción adicional",
        "alcance": "30 pies",
        "texto": "Al llegar al nivel 3, te sigue constantemente un presagio de muerte que te otorga un aura de terror. Como acción adicional, fuerzas a cada criatura que elijas y que puedas ver a 30 pies o menos a hacer una salvación de Sabiduría. Si falla, la criatura queda asustada de ti durante 1 minuto. Una criatura asustada puede repetir la salvación al final de sus turnos, terminando el efecto si tiene éxito.\nTienes ventaja en las tiradas de ataque contra criaturas asustadas.",
        "etiqueta": "Presagio de Muerte"
      },
      {
        "nombre": "Raven’s Eye",
        "nivel": 6,
        "costeCE": null,
        "accion": "Acción adicional",
        "alcance": null,
        "texto": "A partir del nivel 6, tus cuervos han estado potenciando tu vista. Obtienes +1 a tu Percepción pasiva por cada cuervo que tengas en ese momento. Además, puedes cambiar entre cuervos como acción adicional y dejar de ver a través de ellos a voluntad.",
        "etiqueta": "Ojo del Cuervo"
      },
      {
        "nombre": "Bird Strike",
        "nivel": null,
        "costeCE": 8,
        "accion": "Acción",
        "alcance": null,
        "texto": "A partir del nivel 11, tu dominio de la Manipulación de Pájaros Negros te ha llevado a desarrollar su técnica más poderosa. Como acción por 8 puntos de Energía Maldita, puedes ordenar a uno de tus cuervos que se lance contra una criatura dentro del alcance de su velocidad de vuelo. El objetivo debe hacer una salvación de Destreza. Si falla, recibe 10d10 de daño necrótico y sufre daño en uno de sus miembros: tira 1d6 para determinar cuál. Si tiene éxito, recibe la mitad del daño y no sufre daño en ningún miembro. El cuervo muere después.",
        "etiqueta": "Embestida Aviar"
      }
    ],
    "etiqueta": "Manipulación de Pájaros Negros"
  },
  {
    "clave": "black-box",
    "nombre": "Black Box",
    "descripcion": "Puedes crear barreras cúbicas negras increíblemente resistentes.",
    "dominio": {
      "nombre": "Primordial Gap",
      "nivel": 18,
      "texto": "En el nivel 18 has dominado tu técnica, lo que te permite expandir tu dominio. Dentro de él, todos tus Cubos Oscuros cuentan automáticamente como Cubos Perfectos. En iniciativa 20 creas 3 Cubos Perfectos, con lo que puedes atrapar a 3 criaturas de tu dominio dentro de ellos. Se consideran con Refuerzos hasta tu modificador de EM. Estos cubos desaparecen cuando termina tu dominio.",
      "costeCE": 20,
      "etiqueta": "Brecha Primordial"
    },
    "rasgos": [
      {
        "nombre": "Dark Cube",
        "nivel": 1,
        "costeCE": 2,
        "accion": "Acción",
        "alcance": "30 pies",
        "texto": "A partir del nivel 1, puedes gastar 2 puntos de energía maldita como acción para crear un cubo negro, opaco e inamovible de 10 pies a 30 pies o menos de ti durante 1 minuto, o hasta que lo termines como acción libre. Si una criatura de tamaño Grande o menor está dentro del alcance, debe hacer una salvación de Destreza o quedar atrapada dentro del cubo. Una criatura dentro de tu cubo tiene cobertura total contra los ataques del exterior, y las criaturas que no seas tú quedan cegadas si no hay una fuente de luz dentro.\nEl cubo tiene una CA igual a tu CD de salvación de Energía Maldita + 5, puntos de golpe iguales a tu bonificador de competencia por el doble de tu modificador de Energía Maldita, e inmunidad al daño psíquico y de veneno.",
        "etiqueta": "Cubo Oscuro"
      },
      {
        "nombre": "Black Box Reinforcement",
        "nivel": 3,
        "costeCE": null,
        "accion": null,
        "alcance": null,
        "texto": "A partir del nivel 3 puedes reforzar tus barreras con energía maldita. Puedes gastar energía maldita adicional hasta tu modificador de Energía Maldita para dar a tu Cubo Oscuro un refuerzo por cada punto gastado:\nPersistencia. Tu cubo gana 10 puntos de golpe adicionales por cada refuerzo, +1 a la CA por cada 2 refuerzos y dura un minuto más por cada 3 refuerzos.\nDureza. Tu cubo reduce todo el daño recibido en 1 por cada refuerzo.\nTamaño. Por cada 2 refuerzos puedes hacer tu Cubo Oscuro 5 pies más grande, lo que permite meter más criaturas (10 pies < 15 pies < 20 pies).\nEn el nivel 11 puedes gastar hasta el doble de tu modificador de EM en refuerzos.",
        "etiqueta": "Refuerzo de Caja Negra"
      },
      {
        "nombre": "Perfect Cube",
        "nivel": 6,
        "costeCE": null,
        "accion": null,
        "alcance": null,
        "texto": "En el nivel 6 has aprendido a crear un Cubo Oscuro casi indestructible. Por 5 EM adicionales puedes crear un Cubo Perfecto (esa energía maldita cuenta para los Refuerzos del cubo).\nTu Cubo Perfecto tiene resistencia a todo el daño e ignora los rasgos o habilidades que inflijan más daño a objetos y estructuras o que destruyan, vean a través o invadan tu barrera.",
        "etiqueta": "Cubo Perfecto"
      },
      {
        "nombre": "Maximum: Midnight Armor",
        "nivel": 11,
        "costeCE": 6,
        "accion": "Acción",
        "alcance": null,
        "texto": "En el nivel 11 has aprendido a manifestar tu barrera alrededor de ti mismo. Puedes gastar 6 puntos de energía maldita como acción para manifestar partes de tu cubo alrededor de tu cuerpo a modo de armadura durante 1 minuto o hasta que la armadura sea destruida:\nObtienes los puntos de golpe de tu barrera como puntos de golpe temporales.\nTu CA es igual a la CA de tu Cubo Oscuro.\nTus golpes sin armas pueden usar tu modificador de EM para las tiradas de ataque e infligen 3d8 + modificador de EM de daño necrótico al impactar.\nPuedes gastar energía maldita adicional hasta el doble de tu modificador de energía maldita para obtener también los beneficios de cualquier refuerzo que no sea Tamaño.",
        "etiqueta": "Máximo: Armadura de Medianoche"
      }
    ],
    "etiqueta": "Caja Negra"
  },
  {
    "clave": "blazing-courage",
    "nombre": "Blazing Courage",
    "descripcion": "Gracias a tus convicciones, prendes a la vez tu arma y tu corazón con un valor ardiente.",
    "dominio": {
      "nombre": "Fire of the Heart",
      "nivel": 18,
      "texto": "Por fin, en el nivel 18, has aprendido a expandir tu dominio. Cualquier arma cuerpo a cuerpo que sostengas se trata como si tuviera la máxima energía maldita invertida en Ignición y queda imbuida con el acierto garantizado de tu dominio. En iniciativa 20, todas las criaturas que elijas dentro de tu dominio sufren el daño de tu Manto de Coraje.",
      "costeCE": 20,
      "etiqueta": "Fuego del Corazón"
    },
    "rasgos": [
      {
        "nombre": "Ignition",
        "nivel": 1,
        "costeCE": 3,
        "accion": "Acción adicional",
        "alcance": "10 pies",
        "texto": "A partir del nivel 1, tu técnica te permite prender en llamas tu arma, aumentando tu potencia de fuego. Puedes gastar hasta tu modificador de EM (mínimo 1) como acción adicional mientras sostienes un arma cuerpo a cuerpo, prendiéndola en llamas durante 1 minuto. Durante ese tiempo, el arma inflige 1d6 de daño de fuego al impactar por cada punto de EM gastado, y emite luz brillante en 5 pies y luz tenue otros 10 pies.\nEsto aumenta a 1d8 por punto de EM gastado en el nivel 6, a 1d10 en el nivel 11 y a 1d12 en el nivel 18.",
        "etiqueta": "Ignición"
      },
      {
        "nombre": "Mantle of Courage",
        "nivel": 3,
        "costeCE": 3,
        "accion": "Acción libre",
        "alcance": "10 pies",
        "texto": "A partir del nivel 3 puedes fortalecerte a ti mismo y a tu arma. Cuando usas Ignición, ignoras cualquier perjuicio o penalización del arma, o puedes usarla sobre ti mismo para tus golpes sin armas, pudiendo recrear un miembro perdido durante la duración.\nMientras Ignición está activa, puedes gastar 3 EM como acción libre en tu turno. Emites un aura de llamas en 10 pies a tu alrededor durante 1 minuto, lo que te da resistencia al daño de fuego y de frío. Un enemigo que entre en tu manto o comience su turno en él debe hacer una salvación de Constitución, recibiendo el daño de tu Ignición si falla o la mitad si tiene éxito.",
        "etiqueta": "Manto de Coraje"
      },
      {
        "nombre": "Eternal Flames",
        "nivel": 6,
        "costeCE": null,
        "accion": null,
        "alcance": null,
        "texto": "En el nivel 6, cuando gastas al menos 3 EM en Ignición, puedes aumentar el alcance del arma en 10 pies, ignorar la resistencia al daño de fuego y, cuando falles un ataque con arma por 2 o menos, infliges la mitad del daño de tu Ignición.\nEsto aumenta a 3 o menos en el nivel 11 y a 4 o menos en el nivel 18.",
        "etiqueta": "Llamas Eternas"
      },
      {
        "nombre": "Maximum: Conflagration",
        "nivel": 11,
        "costeCE": 10,
        "accion": "Acción",
        "alcance": "30 pies",
        "texto": "En el nivel 11, aunque tu técnica sea sencilla, eso no significa que no sea poderosa. Mientras sostienes un arma cuerpo a cuerpo puedes gastar 10 EM como acción para blandirla, creando un cono de 30 pies de llamas y calor intensos. Todas las criaturas dentro del alcance deben hacer una salvación de Constitución, recibiendo 10d12 de daño de fuego y quedando derribadas si fallan, o la mitad del daño si tienen éxito.\nSi una criatura falla por 5 o más, sufre quemaduras graves y recibe daño de fuego adicional igual a tu bonificador de competencia procedente de cualquier fuente de daño de fuego hasta que termine un descanso largo.",
        "etiqueta": "Máximo: Conflagración"
      }
    ],
    "etiqueta": "Coraje Ardiente"
  },
  {
    "clave": "blood-manipulation",
    "nombre": "Blood Manipulation",
    "descripcion": "Naciste con una habilidad compleja que la familia Kamo conserva y practica: puedes controlar tu sangre.",
    "dominio": {
      "nombre": "Bloodbath",
      "nivel": 18,
      "texto": "Al llegar al nivel 18 obtienes tu expansión de dominio. En iniciativa 20, todas las criaturas reciben 4d12 de daño necrótico mientras su propia sangre las ataca desde dentro. Dentro del dominio, tus técnicas de manipulación de sangre pueden usar los puntos de golpe de otras criaturas que estén en él.",
      "costeCE": 20,
      "etiqueta": "Baño de Sangre"
    },
    "rasgos": [
      {
        "nombre": "Blood Constructs",
        "nivel": 1,
        "costeCE": 1,
        "accion": "Acción",
        "alcance": null,
        "texto": "A partir del nivel 1 has sido bendecido con la Técnica Innata del clan Kamo, así que empiezas con su técnica más básica: los constructos de sangre. Puedes extraer sangre de una fuente disponible para crear un constructo semisólido. Como acción por 1 EM y 1 PG, puedes crear un constructo pequeño que ocupe menos de un espacio de 5×5 pies. Por cada 5 pies adicionales el precio aumenta en 1 EM y 1 PG. Puedes ignorar el coste en PG si dispones de otra fuente de sangre. Estos constructos tienen PG iguales a tu nivel por la EM gastada.\nUna vez por descanso largo, puedes gastar 100 $ y puntos de golpe hasta tu bonificador de competencia para llenar una Bolsa de Sangre con la tuya propia. Esa bolsa cuenta como fuente de puntos de golpe para tus rasgos de Manipulación de Sangre. Una Bolsa de Sangre dura 5 días fuera de refrigeración antes de echarse a perder. Puedes tener tantas bolsas a la vez como tu modificador de Constitución.",
        "etiqueta": "Constructos de Sangre"
      },
      {
        "nombre": "Blood Techniques",
        "nivel": 1,
        "costeCE": 1,
        "accion": "Acción",
        "alcance": "30 pies",
        "texto": "A partir del nivel 1 puedes emplear tu sangre de forma apta para el combate. Cuando uses un rasgo de Manipulación de Sangre puedes ignorar el coste en PG si dispones de otra fuente de sangre. Obtienes tres de las siguientes técnicas y dos más en los niveles 6 y 11:\nAtadura Carmesí: como acción por 1 EM y 1 PG, desatas una red de sangre roja que obliga a un objetivo de tamaño Grande o menor a 30 pies o menos a hacer una salvación de Fuerza o quedar apresado. Puede repetir la salvación al comienzo de su turno.\nExorcismo Cortante: como acción por 1 EM y 1 PG, haces girar un anillo de sangre y lo lanzas como proyectil. Haz un ataque de EM a distancia contra un objetivo a 60 pies o menos; al impactar infliges 1d10 + tu modificador de EM de daño necrótico. Si lo usas con Convergencia, el ataque sigue infligiendo tu modificador de EM aunque falles por 5 o menos.\nFilo de Sangre: puedes gastar EM hasta tu modificador de Energía Maldita para crear un arma cuerpo a cuerpo como acción libre, que cuenta como mágica para superar resistencias. Por cada dos puntos de EM usados el arma sube un escalón de daño (d10 → d12 → 2d8) y dura 1 minuto. Con Convergencia solo obtiene el beneficio del aumento del escalón de daño.\nLluvia Carmesí: como acción por 3 EM y 2 PG, eliges un punto a 60 pies o menos que se convierte en el centro de un radio de 15 pies de lluvia de púas de sangre. Todas las criaturas en ese radio deben hacer una salvación de Destreza y reciben 3d10 de daño perforante si fallan, o la mitad si tienen éxito. Con Convergencia, el objetivo también queda derribado si falla.\nEstallido de Sangre: por 1 EM y 1 PG, al impactar con un ataque de arma una vez por turno cubres tu golpe de sangre y este explota al contacto. La criatura debe hacer una salvación de Destreza y, si falla, recibe 4d6 de daño necrótico.\nMeteorito de Sangre: como acción por 1 EM y 3 PG, creas un cristal sólido de sangre y lo lanzas como un asteroide. Puedes hacer un ataque de EM a distancia contra un objetivo a 30 pies o menos. Al impactar inflige 4d4 + tu modificador de EM de daño contundente.\nGéiser de Sangre: como acción por 3 EM y 3 PG, eliges un espacio de 5 pies a 10 pies o menos de ti y lo saturas de sangre. Cuando una criatura empiece su turno ahí o entre en esa zona, todas las criaturas a 5 pies o menos deben hacer una salvación de Destreza o recibir 5d10 de daño contundente y salir despedidas 30 pies por el aire, o la mitad del daño si tienen éxito.",
        "etiqueta": "Técnicas de Sangre"
      },
      {
        "nombre": "Flowing Red Scale",
        "nivel": 3,
        "costeCE": 3,
        "accion": "Acción adicional",
        "alcance": null,
        "texto": "En el nivel 3, esta técnica puede aumentar la temperatura corporal, el pulso y el número de glóbulos rojos del usuario para concederle una energía y unas capacidades físicas enormemente incrementadas. Puedes gastar 3 puntos de Energía Maldita como acción adicional para obtener los siguientes beneficios durante 1 minuto:\nTu velocidad se duplica.",
        "etiqueta": "Escama Roja Fluyente"
      },
      {
        "nombre": "You gain advantage on Dexterity saving throws and Strength checks",
        "nivel": null,
        "costeCE": null,
        "accion": null,
        "alcance": null,
        "texto": "Obtienes ventaja en las salvaciones de Destreza y en las pruebas de Fuerza.\nObtienes una acción adicional en cada uno de tus turnos. Esa acción solo puede usarse para Atacar (un único ataque con arma), Correr, Destrabarse, Esconderse o Usar un Objeto.",
        "etiqueta": "Escama Roja Fluyente (continuación)"
      },
      {
        "nombre": "Convergence",
        "nivel": 6,
        "costeCE": null,
        "accion": null,
        "alcance": null,
        "texto": "En el nivel 6 comprimes y condensas la sangre hasta su límite absoluto. Antes de usar una técnica de manipulación de sangre cuyo tiempo de lanzamiento sea una acción, puedes gastar tu acción adicional, tu reacción y tu movimiento para potenciar la técnica, obteniendo los siguientes beneficios:\nInfliges dados de daño adicionales iguales a tu bonificador de competencia.\nTu dado de daño sube un escalón (d10 → d12 → 2d8).",
        "etiqueta": "Convergencia"
      },
      {
        "nombre": "The range increases by 30 feet",
        "nivel": null,
        "costeCE": null,
        "accion": null,
        "alcance": null,
        "texto": "El alcance aumenta en 30 pies.\nSi dedicas un turno más gastando tu acción, acción adicional, reacción y movimiento en cargar la Convergencia antes de usar la técnica, obtienes esos beneficios una vez más y además ventaja en la primera tirada de ataque de la técnica, o puedes forzar a las criaturas a hacer su primera salvación contra ella con desventaja.\nAlgunas técnicas tienen bonificaciones adicionales o distintas al usarse con Convergencia, indicadas en cada una.",
        "etiqueta": "Convergencia (continuación)"
      },
      {
        "nombre": "Piercing Blood",
        "nivel": 11,
        "costeCE": 8,
        "accion": "Acción",
        "alcance": "130 pies",
        "texto": "A partir del nivel 11 puedes comprimir tu sangre en un rayo supersónico letal. Como acción por 8 EM y 5 PG, desatas una línea de sangre de 100 pies. Las criaturas dentro del alcance deben hacer una salvación de Destreza y reciben 10d8 de daño perforante si fallan.\nSi lo usas con Convergencia, puedes seguir disparando el rayo una ronda más. Cualquier criatura que entre en la Sangre Perforante persistente debe hacer la salvación. Como acción puedes barrer la línea, convirtiéndola en un cono de 130 pies que fuerza una salvación de Destreza adicional, y la técnica termina.",
        "etiqueta": "Sangre Perforante"
      }
    ],
    "etiqueta": "Manipulación de Sangre"
  },
  {
    "clave": "boogie-woogie",
    "nombre": "Boogie Woogie",
    "descripcion": "Naciste con una capacidad sencilla pero tramposa: intercambiar tu posición con la de tus rivales dando una palmada.",
    "dominio": {
      "nombre": "Standing Ovation",
      "nivel": 18,
      "texto": "Al alcanzar el nivel 18 has dominado el ritmo del Boogie Woogie y obtienes tu expansión de dominio. Dentro de él puedes usar Boogie como acción libre un número ilimitado de veces.",
      "costeCE": 20,
      "etiqueta": "Ovación de Pie"
    },
    "rasgos": [
      {
        "nombre": "Boogie",
        "nivel": 1,
        "costeCE": 1,
        "accion": "Acción",
        "alcance": "30 pies",
        "texto": "En el nivel 1 has creado una técnica única para intercambiar posiciones con otros: extremadamente sencilla y a la vez eficaz. Puedes intercambiar tu posición con una criatura voluntaria o con un objeto mágico a 30 pies o menos dando una palmada, por 1 punto de Energía Maldita. Puedes usar esta técnica como acción o acción adicional, o también intercambiar como reacción por 2 puntos de Energía Maldita adicionales.",
        "etiqueta": "Boogie"
      },
      {
        "nombre": "Woogie",
        "nivel": 3,
        "costeCE": null,
        "accion": null,
        "alcance": null,
        "texto": "A partir del nivel 3 has ampliado el alcance de tu técnica y su versatilidad. Tu Boogie gana las siguientes mejoras:\nPuedes intercambiar criaturas no voluntarias.\nPuedes hacer que dos criaturas distintas de ti intercambien sus posiciones.\nLos enemigos teletransportados quedan desorientados y pierden su reacción.",
        "etiqueta": "Woogie"
      },
      {
        "nombre": "Clap Back",
        "nivel": 6,
        "costeCE": 1,
        "accion": "Acción libre",
        "alcance": null,
        "texto": "A partir del nivel 6, «el acto de aplaudir es una aclamación del alma»: has alcanzado una comprensión más profunda de tu técnica y de cómo usarla. Tu Boogie gana los siguientes beneficios:\nTu alcance aumenta a 45 pies.\nEl coste en Energía Maldita se reduce en 1 punto para todas las técnicas de Boogie Woogie (coste mínimo de 1).\nPuedes usar Boogie una vez por turno como acción libre por 1 punto de energía maldita.",
        "etiqueta": "Devolver el Aplauso"
      },
      {
        "nombre": "Round of Applause",
        "nivel": 11,
        "costeCE": null,
        "accion": null,
        "alcance": null,
        "texto": "Al alcanzar el nivel 11 has comprendido la verdadera profundidad del Boogie Woogie. Tu Boogie gana lo siguiente:",
        "etiqueta": "Ronda de Aplausos"
      },
      {
        "nombre": "Your range increases to 60 feet",
        "nivel": null,
        "costeCE": null,
        "accion": null,
        "alcance": null,
        "texto": "Tu alcance aumenta a 60 pies.\nCuando intercambias tu posición con un aliado que estaba a distancia cuerpo a cuerpo de un enemigo justo antes del intercambio, tu siguiente tirada de ataque tiene ventaja; lo mismo ocurre si teletransportas a un enemigo o a un aliado hasta esa distancia.\nPuedes usar Boogie sobre hasta cuatro criaturas a la vez.",
        "etiqueta": "Ronda de Aplausos (continuación)"
      }
    ],
    "etiqueta": "Boogie Woogie"
  },
  {
    "clave": "body-manipulation",
    "nombre": "Body Manipulation",
    "descripcion": "Naciste con la espeluznante pero útil capacidad de intercambiar cuerpos y quedarte con las habilidades de ese cuerpo.",
    "dominio": null,
    "rasgos": [
      {
        "nombre": "Graverobber",
        "nivel": 1,
        "costeCE": 1,
        "accion": null,
        "alcance": null,
        "texto": "A partir del nivel 1 posees una técnica bastante repugnante, mal vista por la mayoría de los hechiceros. Cuando dispones del cadáver de una criatura humanoide, puedes gastar 1 punto de energía maldita durante un descanso largo para trasladar tu cerebro a esa criatura mediante una técnica de transferencia. Mientras habitas ese cuerpo pierdes los rasgos raciales del tuyo, pero conservas todos los rasgos de clase. Dentro del cuerpo obtienes los siguientes beneficios:\nLos rasgos de técnica innata de la criatura pasan a ser tuyos.\nLos rasgos de energía maldita de la criatura pasan a ser tuyos.\nLos rasgos raciales de la criatura pasan a ser tuyos.\nLas puntuaciones de característica de la criatura sustituyen a las tuyas, pero conservas tus puntuaciones de Carisma, Sabiduría e Inteligencia.\nLas competencias e idiomas de la criatura pasan a ser tuyos.\nAl cambiarte al cuerpo de esa criatura, esta tendrá el mismo aspecto salvo por una cicatriz en la frente, señal de que tu cerebro está dentro. Puedes levantarte la parte superior de la cabeza para mostrar tu cerebro, que es un cerebro normal con una boca humana. Otras criaturas pueden intentar descubrir que no eres ese humanoide con una prueba de Perspicacia CD 30. Quienes conocieran al dueño del cuerpo antes de que se lo robaras pueden hacer la tirada con ventaja.",
        "etiqueta": "Profanador de Tumbas"
      },
      {
        "nombre": "Skill Theft",
        "nivel": null,
        "costeCE": null,
        "accion": null,
        "alcance": null,
        "texto": "A partir del nivel 3 aumenta tu control sobre el cuerpo que ocupas. Puedes quedarte con dos rasgos de Técnica Innata, rasgos de Energía Maldita o competencias de un cuerpo que hayas habitado en el pasado. No puedes usar rasgos de técnicas innatas distintas al mismo tiempo: si lo intentas, uno de ellos se desactiva hasta que solo estés usando una técnica innata. Puedes elegir dos rasgos más en los niveles 6, 11 y 18.",
        "etiqueta": "Robo de Habilidades"
      },
      {
        "nombre": "Immortality",
        "nivel": 18,
        "costeCE": null,
        "accion": null,
        "alcance": null,
        "texto": "En el nivel 18, tu edad es la misma que la del cuerpo que ocupas, lo que te hace inmortal mientras sigas cambiando de cuerpo.",
        "etiqueta": "Inmortalidad"
      }
    ],
    "etiqueta": "Manipulación Corporal"
  },
  {
    "clave": "centipede-shroud",
    "nombre": "Centipede Shroud",
    "descripcion": "Tu técnica invoca un shikigami ciempiés que lucha contigo.",
    "dominio": {
      "nombre": "Oomukade Banzai",
      "nivel": 18,
      "texto": "En el nivel 18 has dominado tu técnica, lo que te permite abrir tu dominio. Dentro de él, los ataques de tus ciempiés malditos son impactos garantizados. En iniciativa 20, todas las criaturas quedan apresadas por ciempiés malditos y pueden hacer una prueba de Fuerza (Atletismo) al comienzo de sus turnos para escapar. Los ciempiés malditos desaparecen en cuanto la criatura deja de estar agarrada.",
      "costeCE": 20,
      "etiqueta": "Oomukade Banzai"
    },
    "rasgos": [
      {
        "nombre": "Cursed Centipede",
        "nivel": 1,
        "costeCE": 3,
        "accion": "Acción adicional",
        "alcance": null,
        "texto": "A partir del nivel 1 puedes invocar a tu shikigami como acción adicional. Puedes darle órdenes en tu turno como acción adicional. Tu ciempiés puede entrar en tu espacio y flotar a tu alrededor como un manto, lo que te proporciona los siguientes beneficios:\nAl impactar con un ataque cuerpo a cuerpo infliges 1d10 de daño adicional mientras tu ciempiés lucha contigo.\nObtienes un bonificador a la CA igual a tu bonificador de competencia.\nPuedes hacer un ataque cuerpo a cuerpo adicional como acción adicional.\nCuando tú o el ciempiés recibís daño, puedes decidir que lo reciba el otro en tu lugar. Si ese daño reduciría al ciempiés a 0 puntos de golpe, tú recibes el daño restante.\nPuedes invocar a tu shikigami gratis una vez por descanso largo y después por 3 EM. Solo puedes tener un Ciempiés Maldito invocado a la vez.",
        "etiqueta": "Ciempiés Maldito"
      },
      {
        "nombre": "Insect Storage",
        "nivel": 3,
        "costeCE": null,
        "accion": null,
        "alcance": null,
        "texto": "A partir del nivel 3 puedes guardar objetos en el estómago de tu ciempiés. Debes tenerlo invocado para meter o sacar objetos, y estos no pueden ser mayores que un escudo o un arma de asta. Tu ciempiés puede almacenar tantas libras como el doble de tu puntuación de Energía Maldita por tu bonificador de competencia, y puedes guardar o sacar un objeto como interacción con un objeto. Si mueres, los objetos que tuvieras almacenados estallan desde su estómago.",
        "etiqueta": "Almacén de Insecto"
      },
      {
        "nombre": "Earthquake",
        "nivel": 6,
        "costeCE": 3,
        "accion": "Acción",
        "alcance": "30 pies",
        "texto": "A partir del nivel 6, como acción puedes gastar 3 EM para forzar a todas las criaturas a 30 pies o menos que estén en el suelo a hacer una salvación de Fuerza. Si fallan, reciben 6d6 de daño contundente y caen derribadas. Si tienen éxito, reciben la mitad del daño. Si tienes invocado tu ciempiés maldito, puedes hacerlo como acción adicional. El daño aumenta a 10d6 en el nivel 11 y a 14d6 en el nivel 18.\nAdemás, obtienes 5 puntos de característica que puedes gastar en aumentar las puntuaciones de tu ciempiés (máximo 22). Ahora puedes sumar tu bonificador de competencia a cualquier salvación o prueba de habilidad que haga.\nObtienes 5 puntos de característica adicionales en el nivel 11.",
        "etiqueta": "Terremoto"
      },
      {
        "nombre": "Vermin of Disaster",
        "nivel": 11,
        "costeCE": 8,
        "accion": "Acción",
        "alcance": "120 pies",
        "texto": "En el nivel 11 tu técnica crece a pasos agigantados. Como acción por 8 puntos de energía maldita, puedes lanzar hasta 3 ciempiés gigantes contra objetivos a 120 pies o menos, haciendo una tirada de ataque de energía maldita a distancia por cada uno. Al impactar infligen 8d10 de daño necrótico y el objetivo debe hacer una salvación de Fuerza. Si falla, es empujado o atraído 30 pies (a tu elección) y cae derribado.\nAdemás, ahora puedes tener dos ciempiés malditos invocados a la vez. Mientras tengas dos actuando como manto, puedes hacer 2 ataques cuerpo a cuerpo como acción adicional.",
        "etiqueta": "Alimaña del Desastre"
      }
    ],
    "etiqueta": "Manto de Ciempiés",
    "descripcionOriginal": "Your technique summons a centipede shikigami to fight with you."
  },
  {
    "clave": "clone",
    "nombre": "Clone",
    "descripcion": "Tu técnica te permite crear clones perfectos de ti mismo.",
    "dominio": {
      "nombre": "Divide and Conquer",
      "nivel": 18,
      "texto": "Por fin, en el nivel 18, has perfeccionado tu técnica y puedes expandir tu dominio. Ahora puedes crear un Clon como acción adicional sin gastar energía maldita una vez por turno (tus Clones no obtienen este beneficio). Dentro de tu dominio puedes tener un número ilimitado de Clones y sus ataques son impactos garantizados.\nEn iniciativa 20 aparece un clon adicional. Todos los Clones creados con tu dominio desaparecen cuando este termina.",
      "costeCE": 20,
      "etiqueta": "Divide y Vencerás"
    },
    "rasgos": [
      {
        "nombre": "One Man Army",
        "nivel": 1,
        "costeCE": 3,
        "accion": "Acción",
        "alcance": "5 pies",
        "texto": "A partir del nivel 1 puedes gastar 3 EM como acción para crear un clon a 5 pies o menos de ti durante 8 horas. Es completamente indistinguible de ti en todos los aspectos. Un clon tiene 1/4 de tus puntos de golpe máximos (redondeando hacia arriba), así como tu CA y acceso a todos tus rasgos de clase y técnicas malditas, pero no a los rasgos de técnica innata. Cualquier energía maldita que gaste se considera gastada por ti. Tus clones actúan en tu turno, pero solo pueden hacer un ataque aunque tengas Ataque Extra o ataques como acción adicional. Puedes sustituir cualquiera de tus ataques del turno por un ataque desde el espacio del clon. Tus clones no tienen ninguno de tus objetos.\nPuedes tener tantos clones a la vez como tu bonificador de competencia y, cuando uno muere, ese número se reduce en 1 durante 1 minuto.",
        "etiqueta": "Ejército de un Solo Hombre"
      },
      {
        "nombre": "Twice the Fun",
        "nivel": 3,
        "costeCE": 3,
        "accion": "Acción",
        "alcance": "5 pies",
        "texto": "En el nivel 3 ya puedes crear varios clones con una sola acción, gastando 3 EM por cada uno. Cuando haces un ataque cuerpo a cuerpo contra una criatura y tienes un clon a 5 pies o menos del objetivo, obtienes ventaja en la tirada de ataque.",
        "etiqueta": "El Doble de Divertido"
      },
      {
        "nombre": "Three is a Crowd",
        "nivel": 6,
        "costeCE": null,
        "accion": null,
        "alcance": null,
        "texto": "En el nivel 6 te has vuelto más hábil y eficiente creando clones. Tus clones pueden hacer tantos ataques como tú y tienen la mitad de tus puntos de golpe totales. Cuando uno de tus clones cae a 0 puntos de golpe, recuperas 1 punto de energía maldita.",
        "etiqueta": "Tres Son Multitud"
      },
      {
        "nombre": "Four is a Party",
        "nivel": 11,
        "costeCE": 1,
        "accion": "Acción adicional",
        "alcance": null,
        "texto": "En el nivel 11 has dominado la capacidad de decidir cuál de tus clones es tu cuerpo real. Tus clones tienen tantos puntos de golpe como tú, y puedes intercambiar cuerpos con uno de ellos como acción adicional por 1 EM, intercambiando puntos de golpe y convirtiendo a ese clon en tu nuevo cuerpo. Cuando caes a 0 puntos de golpe o mueres de golpe teniendo un clon activo, puedes transferirte a uno de ellos y obtener sus puntos de golpe actuales.\nAhora tus clones pueden crear un clon cada uno gastando tu energía maldita, y cada uno cuenta para tu límite.",
        "etiqueta": "Cuatro Son Fiesta"
      }
    ],
    "etiqueta": "Clon",
    "descripcionOriginal": "Your technique allows you to create perfect clones of yourself."
  },
  {
    "clave": "comedian",
    "nombre": "Comedian",
    "descripcion": "¿Para qué necesitas una explicación? ¡Mejor un chiste!",
    "dominio": {
      "nombre": "Stand Up Comedy",
      "nivel": 18,
      "texto": "En el nivel 18 has aprendido por fin a expandir tu dominio. En iniciativa 20 puedes forzar un corte de escena, cambiando por completo el escenario y la situación por otros acordes al chiste que estés contando. Una criatura dentro de tu dominio no puede atacarte a menos que consiga encajarlo en el gag del corte. Si una criatura no actúa conforme a tus chistes y gags, el público la abuchea y recibe 8d8 de daño psíquico. Una criatura solo puede recibir este daño una vez por ronda.\nComo acción de turno completo (acción + acción adicional + movimiento) dentro de tu dominio, puedes contar un chiste y hacer una prueba de Carisma (Persuasión). Todas las criaturas del dominio pueden hacer una prueba de Sabiduría (Perspicacia) para criticarlo o rebatirlo. La criatura que decida no tirar o saque menos que tú recibe 8d8 de daño psíquico.",
      "costeCE": 20,
      "etiqueta": "Monólogo Cómico"
    },
    "rasgos": [
      {
        "nombre": "Comedy",
        "nivel": 1,
        "costeCE": 1,
        "accion": "Acción",
        "alcance": null,
        "texto": "A partir del nivel 1, la realidad se dobla a tu alrededor para adaptarse a tu idea de la comedia. Como acción por 1 punto de energía maldita, activas tu técnica durante 1 minuto manteniendo la concentración. Cuando recibes daño, puedes gastar 1 punto de energía maldita para no recibir ninguno, ya que algún fenómeno cómico te permite evitarlo (por ejemplo, abres un paraguas para bloquear un ataque, resbalas con una piel de plátano y esquivas, etc.). Además obtienes competencia en Interpretación y, en el nivel 11, pericia.\nUna criatura que sepa cómo funciona tu técnica puede hacer, como acción, una prueba enfrentada de Carisma (Persuasión) o Sabiduría (Perspicacia) para desmontar tu humor contra tu Carisma (Interpretación). Si saca más, tu técnica se desactiva porque pierdes confianza en tu comedia y no puedes usarla. Puedes hacer una salvación de Sabiduría CD 15 al final de tu turno para recuperar el control de la técnica y reactivarla con normalidad.",
        "etiqueta": "Comedia"
      },
      {
        "nombre": "Commit to the Bit",
        "nivel": 3,
        "costeCE": 1,
        "accion": "Acción",
        "alcance": "80 pies",
        "texto": "En el nivel 3 has aprendido a usar tu comedia para complementar tus capacidades. Tienes acceso a los siguientes gags mientras tu técnica esté activa:\nSalir Volando. Al impactar con un ataque cuerpo a cuerpo, puedes gastar 1 EM para que el objetivo salga volando hasta 60 pies lejos de ti y caiga derribado. Aumenta a 90 pies en el nivel 6, 120 pies en el nivel 11 y 200 pies en el nivel 18.\nAtrezo. Como acción adicional por 2 EM, creas tantos objetos como tu modificador de EM que quepan en un cubo de 5 pies y que ayuden con tu chiste o gag actual. El cubo aumenta a 10 pies en el nivel 6, 15 pies en el nivel 11 y 20 pies en el nivel 18. El atrezo dura 1 minuto o hasta que se desactive tu técnica.\nRemate Demoledor. Como acción por 3 EM, sueltas un buen remate relacionado con un chiste que cuentas o con un gag en curso. Elige un alcance y una fuente para el remate:\nEsfera de 30 pies de diámetro a 80 pies o menos.\nLínea de 60 pies de largo y 5 pies de ancho.",
        "etiqueta": "Llevar el Gag hasta el Final"
      },
      {
        "nombre": "30 ft cone",
        "nivel": null,
        "costeCE": null,
        "accion": null,
        "alcance": null,
        "texto": "Cono de 30 pies.\nTodas las criaturas dentro del alcance deben hacer una salvación de Fuerza, Destreza o Constitución según la fuente del remate. Si fallan, el objetivo recibe tantos d8 de daño contundente, perforante, cortante o psíquico como tu bonificador de competencia + tu modificador de EM, además de un efecto adicional según el remate (por ejemplo: un autobús atropella a alguien; las criaturas en una línea de 60 pies de largo y 5 de ancho deben hacer una salvación de Destreza o recibir 5d8 de daño contundente, ser empujadas hasta el final de la línea y quedar derribadas si fallan, o la mitad del daño sin empuje ni derribo si tienen éxito). Este daño no puede matar a nadie, porque la comedia no tiene gracia si alguien muere.",
        "etiqueta": "Remate Demoledor (continuación)"
      },
      {
        "nombre": "Comedic Foil",
        "nivel": 6,
        "costeCE": null,
        "accion": null,
        "alcance": "300 pies",
        "texto": "En el nivel 6 puedes incluso secuestrar los pensamientos de los demás para que sigan tus chistes y sketches: se sorprenden a sí mismos diciendo cosas que sirven de pie para tus bromas. Una criatura que empiece su turno a 300 pies o menos de ti mientras tu técnica está activa debe hacer una salvación de Energía Maldita. Si falla, no puede usar ninguna técnica maldita que interfiera con tu chiste actual hasta su siguiente turno.\nAdemás, puedes decidir que otras criaturas no interfieran en tu combate mientras la técnica está activa. Eso impide que tiren iniciativa o afecten a la batalla de ninguna forma, porque algún motivo aleatorio se lo impide. También puedes anular la capacidad de una criatura de percibir energía maldita mientras esté a 300 pies o menos de ti, para que no se distraiga de tus chistes.",
        "etiqueta": "Contrapunto Cómico"
      },
      {
        "nombre": "Maximum: Peak Comedy",
        "nivel": 11,
        "costeCE": 10,
        "accion": "Acción",
        "alcance": "100 pies",
        "texto": "En el nivel 11 puedes activar tu técnica con la máxima eficiencia. Como acción por 10 puntos de energía maldita, activas Comedia durante 1 minuto. Durante ese minuto obtienes las siguientes mejoras:\nUna vez por turno puedes usar tus gags sin gastar energía maldita. Puedes usar la anulación de daño de Comedia gratis tantas veces por ronda como tu modificador de EM.\nEl número de objetos de atrezo que puedes crear pasa a ser el doble de tu modificador de EM, y el triple en el nivel 18.\nEl alcance y el radio de tu Remate Demoledor se duplican, y puedes gastar 2 puntos de energía maldita para infligir tantos dados de daño adicionales como tu bonificador de competencia.\nComo acción cambias por completo la escena y la situación por otras acordes al chiste que cuentas, teletransportando a las criaturas a 100 pies o menos a un corte de escena. Un objetivo dentro del corte debe hacer una salvación de Sabiduría o no podrá atacar salvo que consiga encajarlo en el gag.",
        "etiqueta": "Máximo: Comedia Cumbre"
      }
    ],
    "etiqueta": "Cómico"
  },
  {
    "clave": "construction",
    "nombre": "Construction",
    "descripcion": "Construcción, como su nombre indica, permite a quien la usa crear objetos de la nada.",
    "dominio": {
      "nombre": "Threefold Affliction",
      "nivel": 18,
      "texto": "Por fin, en el nivel 18, has refinado tu técnica hasta el máximo y obtienes tu expansión de dominio. Dentro de él puedes crear cualquiera de tus objetos sin gastar energía maldita. Todos ellos infligen dos dados de daño adicionales y los ataques hechos con ellos no pueden fallar. Eso sí, esas armas solo duran hasta que termina el dominio.",
      "costeCE": 20,
      "etiqueta": "Aflicción Triple"
    },
    "rasgos": [
      {
        "nombre": "Construct",
        "nivel": null,
        "costeCE": 3,
        "accion": "Acción adicional",
        "alcance": "5 pies",
        "texto": "A partir del nivel 1 puedes crear con tu técnica cualquier objeto que comprendas, aunque no con mucha eficiencia. Como acción adicional por 3 EM, creas un arma no mágica O un objeto sencillo que quepa en un cubo de 3 pies, en tu mano o a 5 pies o menos de ti, siempre que tengas una comprensión básica de sus propiedades.\nPuedes gastar EM adicional para crear un objeto con las propiedades de un objeto más, o para aumentar el cubo en 1 pie. (Por ejemplo: creas un espadón mezclado con una lanza que tiene las propiedades Pesada y a dos manos, además de Versátil y Arrojadiza (20/60). Al mezclar un arma ligera con una pesada, elige qué propiedad conserva).",
        "etiqueta": "Construir"
      },
      {
        "nombre": "Cursed Creation",
        "nivel": 3,
        "costeCE": 3,
        "accion": null,
        "alcance": null,
        "texto": "En el nivel 3, tu técnica de construcción ha mejorado muchísimo: ahora puedes incluso crear objetos malditos. Puedes crear una Herramienta Maldita imbuida genérica, o una herramienta maldita con una técnica concreta que hayas visto, por 3 puntos de energía maldita + 2 por cada grado por encima del 4. Estas herramientas duran tantas horas como tu modificador de Energía Maldita antes de desaparecer.\nPuedes crear una Herramienta Maldita de Grado Especial (legendaria). Sin embargo, por el retroceso de tu técnica, morirás después. No puedes ser revivido de ninguna forma tras usar este rasgo.",
        "etiqueta": "Creación Maldita"
      },
      {
        "nombre": "Liquid Metal",
        "nivel": 6,
        "costeCE": null,
        "accion": null,
        "alcance": null,
        "texto": "En el nivel 6 has aprendido a crear metal líquido, una sustancia de forma fluida y volumen variable pero de propiedades físicas estables gracias a una energía maldita semiautónoma. Al crear un arma con tu construcción, puedes gastar hasta 4 puntos de energía maldita adicionales para que se vuelva fluida con volumen durante 1 minuto. Eso te permite extender el alcance de las armas cuerpo a cuerpo 10 pies por cada punto de energía maldita.\nAdemás, siempre que ataques con ellas en esa forma de alcance aumentado, su escalón de dado de daño sube tanto como la energía maldita usada (1d8 > 1d10 > 1d12 > 2d6 > 2d8).",
        "etiqueta": "Metal Líquido"
      },
      {
        "nombre": "Insectoid Armor",
        "nivel": 11,
        "costeCE": 10,
        "accion": "Acción adicional",
        "alcance": null,
        "texto": "En el nivel 11 te das cuenta de que necesitas una forma de usar tu energía maldita con eficiencia, pese a ser una técnica poco eficiente. Has aprendido a crear una armadura que simula la eficiencia del cuerpo de un insecto. Como acción adicional por 10 puntos de energía maldita, puedes rodearte con esta armadura y obtener los siguientes beneficios durante 1 hora:\nTu Fuerza, tu Destreza y tu Clase de Armadura aumentan en +4, gracias a la eficiencia de los constructos.\nObtienes resistencia al daño contundente, perforante y cortante no mágico. En el nivel 18 pasa a ser inmunidad.\nTe brotan alas de la espalda que te otorgan una velocidad de vuelo igual a tu velocidad al caminar. Además, ahora puedes usar una acción libre para Correr en tu turno.\nTus golpes sin armas infligen dos dados de daño adicionales y tiran un dado de daño más en un crítico.",
        "etiqueta": "Armadura Insectoide"
      }
    ],
    "etiqueta": "Construcción"
  },
  {
    "clave": "contractual-recreation",
    "nombre": "Contractual Recreation",
    "descripcion": "Puedes recrear aquello de lo que hable un contrato que encuentres, como un recibo.",
    "dominio": {
      "nombre": "Black Friday",
      "nivel": 18,
      "texto": "En el nivel 18 has aprendido a expandir tu dominio. Dentro de él puedes usar Recreación y Control Contractual sin coste de energía maldita. En iniciativa 20 obtienes un recibo aleatorio: 1d4 (1: objeto, 2: vehículos, 3: reserva, 4: estructura). El DM decide la naturaleza del recibo.",
      "costeCE": 20,
      "etiqueta": "Viernes Negro"
    },
    "rasgos": [
      {
        "nombre": "Recreation",
        "nivel": 1,
        "costeCE": null,
        "accion": "Acción",
        "alcance": "100 pies",
        "texto": "A partir del nivel 1 has aprendido lo básico de tu técnica: materializar cosas a partir de recibos, pagando el coste en energía maldita. Empiezas con 5 recibos a tu elección. Para materializar un recibo gastas la energía maldita requerida como acción. El recibo se convierte entonces en cenizas, y no puedes usar esta técnica si los recibos están mojados. Puedes invocar materializaciones a 100 pies o menos.\nTamaño — Coste en EM\nDiminuto — 2\nPequeño — 4\nMediano — 6\nGrande — 8\nEnorme — 10\nGargantuesco —",
        "etiqueta": "Recreación"
      },
      {
        "nombre": "20",
        "nivel": null,
        "costeCE": 4,
        "accion": null,
        "alcance": null,
        "texto": "20\nObjeto. Invocas un objeto a partir del recibo, gastando energía maldita según su tamaño.\nVehículo. Puedes invocar un vehículo a partir del recibo, gastando energía maldita según su tamaño.\nReserva. Puedes usar un recibo de reserva por 4 puntos de energía maldita, con los mismos efectos que tendría alojarte en ese lugar durante toda la duración. Por ejemplo, una reserva de 2 días en un balneario te daría los beneficios de un descanso largo.\nEstructura. Puedes crear una estructura a partir de un recibo por 20 EM.\nSi creas un objeto sobre una criatura, esta debe hacer una salvación de Destreza. Si falla, recibe 2d12 de daño contundente por cada categoría de tamaño por encima de Diminuto. Si el objeto es Enorme o mayor, la criatura recibe la mitad del daño si tiene éxito, o queda derribada y apresada bajo el objeto además de recibir el daño si falla. Todo lo creado con tu técnica dura indefinidamente.",
        "etiqueta": "Tipos de recibo"
      },
      {
        "nombre": "Quick Spender",
        "nivel": 3,
        "costeCE": null,
        "accion": "Acción",
        "alcance": null,
        "texto": "En el nivel 3 manejas mejor tu técnica y la activas más rápido. Ahora puedes materializar recibos como acción o acción adicional. En el nivel 18 puedes materializarlos como acción, acción adicional o acción libre en tu turno.",
        "etiqueta": "Gasto Rápido"
      },
      {
        "nombre": "Splurge",
        "nivel": 6,
        "costeCE": null,
        "accion": null,
        "alcance": null,
        "texto": "En el nivel 6 mejoras todavía más con tu técnica y puedes usar varios recibos a la vez. Ahora puedes usar tantos recibos simultáneamente como tu bonificador de competencia, siempre que los estés sujetando.",
        "etiqueta": "Derroche"
      },
      {
        "nombre": "Contractual Control",
        "nivel": 11,
        "costeCE": 3,
        "accion": "Acción adicional",
        "alcance": null,
        "texto": "En el nivel 11 has aprendido a manipular tus materializaciones con la mente. Puedes manipular objetos o vehículos como acción adicional gastando 3 puntos de energía maldita por cada uno. Todo aquello sobre lo que lo uses desaparece después.\nObjetos. Puedes manipular telepáticamente varios objetos que hayas invocado. Puedes moverlos por el aire hasta 60 pies y usarlos con normalidad a distancia.\nArma. Una vez por turno, cuando realizas la acción de Atacar, puedes sustituir uno de tus ataques por una tirada de ataque de energía maldita cuerpo a cuerpo con dicho objeto si era un arma. Al impactar inflige 5 de los dados de daño del arma. Aumenta a 7 dados en el nivel 15 y a 10 en el nivel 18.\nVehículos. Puedes ordenar a un vehículo que avance hasta 60 pies. Una criatura en su trayectoria debe hacer una salvación de Destreza o recibir los dados de daño del vehículo (según su tamaño) y quedar derribada.",
        "etiqueta": "Control Contractual"
      }
    ],
    "etiqueta": "Recreación Contractual"
  },
  {
    "clave": "cursed-cannon",
    "nombre": "Cursed Cannon",
    "descripcion": "Cañón Maldito, tal y como suena, te permite desatar descargas de energía maldita. Por simple que sea, su potencia es innegable.",
    "dominio": {
      "nombre": "Il Gran Dolce",
      "nivel": 18,
      "texto": "Por fin, en el nivel 18, has afinado tu técnica al máximo y obtienes tu expansión de dominio. Dentro de ella, en iniciativa 20, puedes elegir hasta tres objetivos para que sufran todos los efectos de Descarga de Granito.\nMientras estés en Sobrecarga de Técnica tras cerrar tu dominio, no puedes usar ningún rasgo de Técnica Innata salvo Descarga de Granito.",
      "costeCE": 20,
      "etiqueta": "Il Gran Dolce"
    },
    "rasgos": [
      {
        "nombre": "Granite Blast",
        "nivel": 1,
        "costeCE": 1,
        "accion": "Acción",
        "alcance": null,
        "texto": "A partir del nivel 1, tu producción de EM se sale de la escala y tu técnica te permite descargarla en un rayo de muerte destructivo. Como acción, puedes gastar 1 punto de energía maldita para lanzar un haz. Haz una tirada de ataque de energía maldita a distancia con un alcance de 150/600 pies. Al impactar inflige 2d6 + tu modificador de EM de daño necrótico. Antes de hacer la tirada de ataque, puedes gastar energía maldita adicional hasta tu modificador de EM para infligir un dado de daño más por cada punto gastado.\nA partir del nivel 3 el daño aumenta a 3d6, a 4d8 en el nivel 6, a 5d10 en el nivel 11 y a 6d12 en el nivel 18.",
        "etiqueta": "Descarga de Granito"
      },
      {
        "nombre": "Grape Choux",
        "nivel": 3,
        "costeCE": null,
        "accion": null,
        "alcance": null,
        "texto": "En el nivel 3 aumenta tu versatilidad con las descargas. Por 1 punto de energía maldita adicional puedes dividir tu Descarga de Granito en varias descargas, repartiendo los dados de daño equitativamente entre ellas. Solo dos de las tiradas de daño pueden sumar tu modificador de Energía Maldita.",
        "etiqueta": "Grape Choux"
      },
      {
        "nombre": "Dessert Deluge",
        "nivel": 6,
        "costeCE": null,
        "accion": null,
        "alcance": null,
        "texto": "A partir del nivel 6 tus disparos son maleables y extremadamente difíciles de esquivar. Una vez por tirada de ataque, puedes gastar hasta 5 puntos de energía maldita para sumarlos a la tirada.",
        "etiqueta": "Diluvio de Postres"
      },
      {
        "nombre": "Maximum: Granita Lusso",
        "nivel": 11,
        "costeCE": 6,
        "accion": "Acción",
        "alcance": null,
        "texto": "En el nivel 11 tu producción alcanza su máximo histórico. Como acción por 6 puntos de energía maldita, todas las criaturas en una línea de 10 pies de ancho y 60 de largo deben hacer una salvación de Destreza. Si fallan, reciben el doble del daño de tu Descarga de Granito, o la mitad si tienen éxito. Puedes gastar energía maldita adicional hasta tu modificador de EM para infligir un dado de daño más por cada punto gastado. Los objetos y estructuras dentro del alcance reciben daño máximo. Tras usarla, quedas bajo los efectos de Sobrecarga de Técnica hasta el final de tu siguiente turno.",
        "etiqueta": "Máximo: Granita Lusso"
      }
    ],
    "etiqueta": "Cañón Maldito"
  },
  {
    "clave": "cursed-circuitry",
    "nombre": "Cursed Circuitry",
    "descripcion": "Puedes aplicar un circuito que permite un uso extremadamente eficiente de la energía maldita.",
    "dominio": {
      "nombre": "Deus ex Machina",
      "nivel": 18,
      "texto": "En el nivel 18 has dominado tu técnica, lo que te permite expandir tu dominio. Dentro de él estás siempre bajo el efecto de tu Circuito. En iniciativa 20, las criaturas que elijas dentro del dominio reciben daño necrótico igual a su energía maldita actual, mientras el dominio drena esa energía hacia el circuito.",
      "costeCE": 20,
      "etiqueta": "Deus ex Machina"
    },
    "rasgos": [
      {
        "nombre": "Circuit",
        "nivel": 1,
        "costeCE": 2,
        "accion": "Acción adicional",
        "alcance": null,
        "texto": "A partir del nivel 1, como acción adicional por 2 puntos de Energía Maldita, puedes aplicar un Circuito sobre ti mismo o sobre un objeto que toques. También puedes aplicarlo sobre otra criatura voluntaria a la que toques por 5 EM. Tu circuito maldito otorga lo siguiente:\nEficiencia. El coste base de un rasgo que requiera energía maldita, distinto de los rasgos de Circuitería Maldita, se reduce en 1 (coste mínimo de 1). Si los efectos de un rasgo dependen de cuánta energía maldita gastas, cada punto gastado cuenta como dos (por ejemplo, gastar 2 EM en Golpe Maldito cuenta como 4 EM). Esto no puede hacer que la energía maldita supere tu límite de producción.\nProducción. Cuando un rasgo te permite gastar energía maldita adicional para reforzar sus efectos, puedes gastar hasta la mitad de tu bonificador de competencia (redondeando hacia arriba).\nMejora. Si aplicas tu circuito sobre un Objeto o una Herramienta Maldita, esta obtiene en su lugar uno de los siguientes beneficios a tu elección:\nEl objeto inflige 2d4 de daño necrótico adicional al impactar.\nEl objeto otorga un bonificador de +2 a la CA.",
        "etiqueta": "Circuito"
      },
      {
        "nombre": "The cursed energy cost of the tool decreases by 1 (min of 1)",
        "nivel": 3,
        "costeCE": null,
        "accion": null,
        "alcance": null,
        "texto": "El coste en energía maldita de la herramienta se reduce en 1 (mínimo 1).\nSolo puedes tener 1 circuito a la vez. Pasan a ser 2 circuitos en el nivel 3, 3 en el nivel 6 y 4 en el nivel 11.",
        "etiqueta": "Circuito (continuación)"
      },
      {
        "nombre": "Pure Energy Efficiency",
        "nivel": 3,
        "costeCE": 10,
        "accion": null,
        "alcance": null,
        "texto": "En el nivel 3, tu técnica gana todavía más eficiencia. Una criatura bajo los efectos de tu Circuito solo pierde 4 puntos de energía maldita por cada 5 que gaste de golpe (por ejemplo, si el objetivo usa Púrpura Hueco por 10 EM, lo lanza pero solo pierde 8 EM).",
        "etiqueta": "Eficiencia Energética Pura"
      },
      {
        "nombre": "High Performance Circuit",
        "nivel": 6,
        "costeCE": 2,
        "accion": "Acción adicional",
        "alcance": null,
        "texto": "A partir del nivel 6 puedes aplicar un Circuito de alto rendimiento sobre ti mismo o sobre un objeto que toques como acción adicional por 2 EM, o sobre una criatura voluntaria a la que toques por 5 EM. Tu circuito ahora dura 1 hora.\nEficiencia Mejorada. El coste base de un rasgo que requiera energía maldita, distinto de tus rasgos de Circuitería Maldita, se reduce en 3 (coste mínimo de 1). Si los efectos de un rasgo dependen de cuánta energía maldita gastas, cada punto gastado cuenta como tres (por ejemplo, gastar 2 EM en Golpe Maldito cuenta como 6 EM). Esto no puede hacer que la energía maldita gastada supere tu límite de producción.\nProducción Aumentada. Cuando un rasgo te permite gastar energía maldita adicional para reforzar sus efectos, puedes gastar hasta tu bonificador de competencia.\nMejora. Si aplicas tu circuito sobre un Objeto o una Herramienta Maldita, esta obtiene en su lugar dos de los siguientes beneficios a tu elección:\nEl objeto inflige 2d6 de daño necrótico adicional al impactar. Aumenta a 2d10 en el nivel 11.\nEl objeto otorga un bonificador de +3 a la CA. Aumenta a +5 en el nivel 11.\nEl coste en energía maldita de la herramienta se reduce en 2 (mínimo 1). En el nivel 11 se reduce en 4.",
        "etiqueta": "Circuito de Alto Rendimiento"
      },
      {
        "nombre": "Circuit Breaker",
        "nivel": 11,
        "costeCE": null,
        "accion": "Acción adicional",
        "alcance": null,
        "texto": "En el nivel 11, tu Circuito dura 8 horas o hasta que lo termines como acción adicional. Una vez por turno, cuando uno de tus circuitos termina, tu siguiente golpe sin armas o ataque con el objeto que llevaba el circuito inflige 5d10 de daño necrótico adicional al impactar.",
        "etiqueta": "Disyuntor"
      }
    ],
    "etiqueta": "Circuitería Maldita"
  },
  {
    "clave": "cursed-corpse-creation",
    "nombre": "Cursed Corpse Creation",
    "descripcion": "Creas cadáveres malditos avanzados capaces de funcionar por su cuenta.",
    "dominio": null,
    "rasgos": [
      {
        "nombre": "Cursed Corpse Creation",
        "nivel": 1,
        "costeCE": null,
        "accion": null,
        "alcance": null,
        "texto": "A partir del nivel 1, tu técnica te permite dominar el proceso de creación de cadáveres malditos. Un cadáver maldito necesita un núcleo maldito para funcionar, energía maldita como combustible y un cuerpo. Empiezas con 2 cadáveres malditos diminutos terminados o con 1 cadáver maldito pequeño.\nNúcleo. Mientras tengas dinero suficiente y acceso a materiales, puedes crear un núcleo de hasta tamaño Pequeño como parte de un descanso largo. En el nivel 3 puedes hacer un núcleo Mediano, en el nivel 6 uno Grande, en el nivel 11 uno Enorme y en el nivel 18 uno Gargantuesco.\nTamaño del núcleo maldito | Coste | Máximo de energía maldita\n-------------------------------------------------------\nNúcleo diminuto | 5.000 $ | 10\nNúcleo pequeño | 30.000 $ | 25\nNúcleo mediano | 100.000 $ | 50\nNúcleo grande | 250.000 $ | 75\nNúcleo enorme | 500.000 $ | 100",
        "etiqueta": "Creación de Cadáveres Malditos"
      },
      {
        "nombre": "Gargantuan Core | $1,000,000 | 150",
        "nivel": 3,
        "costeCE": null,
        "accion": "Acción",
        "alcance": null,
        "texto": "Núcleo gargantuesco | 1.000.000 $ | 150\nImbuición. Mientras tengas un núcleo, puedes imbuirlo con energía maldita para que se anime. Puedes imbuir energía maldita en un núcleo que toques como acción y otorgarle la cantidad de energía maldita que quieras, aunque, como muestra la tabla anterior, tiene un máximo que puede soportar. Si el cadáver usa energía maldita, esta sale de esa reserva y debes recargarla tú. Un cadáver maldito diminuto o pequeño gasta 1 EM por cada día activo; uno mediano o grande consume 5, uno enorme 10 y uno gargantuesco 20.\nCuerpo. Lo tercero que necesitas es un cuerpo. La cantidad de materiales y el tiempo necesarios dependen de su tamaño. Tu cadáver maldito requiere un núcleo de tamaño acorde al cuerpo. Puedes crear hasta un Cadáver Maldito Pequeño. En el nivel 3 puedes hacer uno Mediano, en el nivel 6 uno Grande, en el nivel 11 uno Enorme y en el nivel 18 uno Gargantuesco.",
        "etiqueta": "Núcleo Gargantuesco | 1.000.000 $ | 150"
      },
      {
        "nombre": "Cursed Corpse Size | Cost | Time",
        "nivel": null,
        "costeCE": null,
        "accion": null,
        "alcance": null,
        "texto": "Tamaño del cadáver maldito | Coste | Tiempo\n----------------------------------------------------------------------\nCadáver maldito diminuto | 1.000 $ en materiales | 30 min\nCadáver maldito pequeño | 10.000 $ en materiales | 3 horas\nCadáver maldito mediano | 50.000 $ en materiales | 24 horas\nCadáver maldito grande | 75.000 $ en materiales | 72 horas",
        "etiqueta": "Tamaño del Cadáver Maldito | Coste | Tiempo"
      },
      {
        "nombre": "Gargantuan Cursed Corpse | $150,000 worth of materials | 648 hours",
        "nivel": null,
        "costeCE": null,
        "accion": null,
        "alcance": null,
        "texto": "Cadáver maldito gargantuesco | 150.000 $ en materiales | 648 horas\nCadáver maldito terminado. Tras construirlo, usará lo siguiente según su tamaño. El cadáver maldito hereda tu bonificador de competencia en el momento de su creación. Recuperan su salud con normalidad en un descanso corto o largo y no pueden curarse con la Técnica Maldita Inversa.\nLos cadáveres malditos se crean para un cometido concreto y asignas sus estadísticas durante la creación. Cada puntuación parte de 6 antes de repartir y dispones de 27 puntos para distribuir. Cada incremento cuesta 1 punto, salvo de 14 en adelante, que cuestan 2 puntos cada uno. Las puntuaciones máximas son las siguientes:",
        "etiqueta": "Cadáver Maldito Gargantuesco | 150.000 $ en materiales | 648 horas"
      },
      {
        "nombre": "Ability | Tiny | Small | Medium | Large | Huge | Gargantuan |",
        "nivel": null,
        "costeCE": null,
        "accion": null,
        "alcance": null,
        "texto": "Característica | Diminuto | Pequeño | Mediano | Grande | Enorme | Gargantuesco |\n--------------------------------------------------------------------\nFuerza | 12 | 14 | 16 | 18 | 20 | 24 |\nDestreza | 18 | 16 | 14 | 12 | 10 | 8 |\nConstitución | 12 | 14 | 16 | 18 | 20 | 24 |\nInteligencia | 10 | 9 | 8 | 8 | 8 | 6 |\nSabiduría | 10 | 9 | 8 | 8 | 8 | 6 |",
        "etiqueta": "Característica | Diminuto | Pequeño | Mediano | Grande | Enorme | Gargantuesco |"
      },
      {
        "nombre": "Charisma | 10 | 9 | 8 | 8 | 8 | 6 |",
        "nivel": null,
        "costeCE": null,
        "accion": "Acción",
        "alcance": null,
        "texto": "Carisma | 10 | 9 | 8 | 8 | 8 | 6 |\nPuedes ordenar a tantos cadáveres malditos como tu bonificador de competencia con una acción adicional para que actúen en tu turno. Además, puedes ordenar a ese mismo número de cadáveres con una acción para darles una orden compleja que les permita funcionar durante mucho más tiempo mientras la sigan. Un cadáver maldito con la mutación Autonomía no necesita órdenes para actuar, pero puede recibirlas como acción libre en tu turno.",
        "etiqueta": "Carisma | 10 | 9 | 8 | 8 | 8 | 6 |"
      },
      {
        "nombre": "Corpse Tactics",
        "nivel": 3,
        "costeCE": null,
        "accion": "Acción adicional",
        "alcance": null,
        "texto": "En el nivel 3 has aprendido nuevas formas de dirigir a tus cadáveres malditos en combate. Puedes usar una de estas tácticas como parte de la acción adicional con la que les das órdenes, y dura hasta el comienzo de tu siguiente turno.\nTáctica Cooperativa. Das a uno de tus cadáveres malditos ventaja en un ataque o salvación en su turno.\nTáctica Ofensiva. Haces que uno de tus cadáveres malditos inflija un dado de daño adicional al impactar.\nTáctica Defensiva. Permites que uno de tus cadáveres malditos realice la acción de Esquivar como acción adicional.\nTáctica de Guerrilla. Permites que uno de tus cadáveres malditos realice la acción de Destrabarse como acción adicional.\nTáctica de Movilidad. Permites que uno de tus cadáveres malditos realice la acción de Correr como acción adicional.",
        "etiqueta": "Tácticas del Cadáver"
      },
      {
        "nombre": "Cursed Corpse Mutation",
        "nivel": 6,
        "costeCE": null,
        "accion": null,
        "alcance": null,
        "texto": "A partir del nivel 6, tu poderosa energía maldita provoca la aparición de mutaciones. Cuando termines un cadáver maldito, tira 1d20. Con un resultado de 20, tu cadáver maldito obtiene una mutación aleatoria.",
        "etiqueta": "Mutación del Cadáver Maldito"
      },
      {
        "nombre": "D12 Roll | Mutation | Effect",
        "nivel": null,
        "costeCE": null,
        "accion": null,
        "alcance": null,
        "texto": "Tirada de 1d12 | Mutación | Efecto\n---------------------------------------------------------------\n1 | Movimiento Rápido | Obtiene un bonificador de +20 pies a la velocidad al caminar.\n2 | Movimiento Adaptativo | Obtiene 30 pies de velocidad de trepar o nadar.\n3 | Habilidades | Competencia en 2 habilidades o 1 salvación.\n4 | Estructura Endurecida | Obtiene un bonificador de +3 a la CA.\n5 | Uso de Armas | Puede empuñar armas con competencia.\n6 | Dureza | Sus PG máximos aumentan en 2 × tu nivel.\n7 | Capacidad Energética | Un núcleo puede contener +30 EM adicionales.\n8 | Uso de Energía | Puede usar Manipulación Básica de EM.\n9 | Característica Mejorada | Obtiene +4 a una característica y a su máximo.\n10 | Autonomía | No necesita órdenes (consciente).\n11 | Capacidad de Núcleos | Puede albergar 1d4 núcleos adicionales.\n12 | Autogeneración | Recupera 1 EM por hora.",
        "etiqueta": "Tirada de 1d12 | Mutación | Efecto"
      },
      {
        "nombre": "Maximum: Prized Creation",
        "nivel": 11,
        "costeCE": null,
        "accion": null,
        "alcance": null,
        "texto": "En el nivel 11 puedes dedicar tiempo y cuidado extra a uno de tus cadáveres malditos favoritos para convertirlo en una obra maestra. Puedes elegir uno de tus Cadáveres Malditos existentes, o designar uno nuevo al crearlo, como tu Favorito. Obtiene lo siguiente:\nUn bonificador de +4 a dos de sus puntuaciones de característica y a sus máximos correspondientes.\nEl dado de daño de todos sus ataques sube un escalón (d10 < d12 < 2d8).\nObtiene 3 mutaciones a tu elección. No puedes seleccionar la misma mutación varias veces.",
        "etiqueta": "Máximo: Creación Preciada"
      },
      {
        "nombre": "Perfect Creations",
        "nivel": 18,
        "costeCE": null,
        "accion": "Acción adicional",
        "alcance": null,
        "texto": "En el nivel 18 puedes ordenar a todos los Cadáveres Malditos bajo tu control con una acción adicional en tu turno, sea cual sea su número o distancia. Además, tus Cadáveres Malditos pueden seguir funcionando una semana después de quedarse sin energía maldita.",
        "etiqueta": "Creaciones Perfectas"
      }
    ],
    "etiqueta": "Creación de Cadáveres Malditos"
  },
  {
    "clave": "cursed-speech",
    "nombre": "Cursed Speech",
    "descripcion": "Este poder se considera a la vez una bendición y una maldición: puedes imponer tu voluntad a la realidad con solo hablar.",
    "dominio": {
      "nombre": "Echo Chamber",
      "nivel": 18,
      "texto": "Si alcanzas el nivel 18, has afinado tu técnica hasta el extremo y obtienes tu expansión de dominio. Dentro de ella, en iniciativa 20, puedes hacer que todas las criaturas queden bajo el efecto de una palabra a tu elección sin coste alguno.",
      "costeCE": 20,
      "etiqueta": "Cámara de Ecos"
    },
    "rasgos": [
      {
        "nombre": "Power of Words",
        "nivel": 1,
        "costeCE": 1,
        "accion": "Acción",
        "alcance": "60 pies",
        "texto": "A partir del nivel 1 has nacido con los ojos de serpiente y el sello de colmillos del clan Inumaki, y ya puedes maldecir a otras personas con solo hablar. Sin embargo, eso somete tus cuerdas vocales a una tensión extrema. Tus cuerdas vocales tienen puntos de golpe iguales a 1/3 de tus puntos de golpe máximos (redondeando hacia arriba). No puedes hablar salvo mediante el concepto sin sentido que elijas, como ingredientes de sushi. Por cada punto de Energía Maldita que gastes en una palabra maldita, tus cuerdas vocales pierden un punto de golpe. Los recuperan todos en un descanso corto o largo. Si llegan a 0 puntos de golpe, no podrás recuperarlos salvo que recibas puntos de golpe de la Técnica Maldita Inversa o hagas un descanso largo. Con 0 puntos de golpe no puedes usar tus palabras malditas y estarás siempre bajo un nivel de agotamiento. Tus cuerdas vocales recuperan 1 punto de golpe al comienzo de tus turnos salvo que estén a 0. Cualquier recuperación de puntos de golpe que recibas afecta también a los de tus cuerdas vocales. Dispones de las siguientes Palabras Malditas (X = modificador de Energía Maldita):\nDuerme: sustituye uno de tus ataques por 1 punto de Energía Maldita para lanzar Dormir a nivel 1. Puedes añadir 3d8 por cada punto extra de Energía Maldita en los niveles 3, 6, 11 y 18.\nVuelve: como ataque, por 1 punto de Energía Maldita, obligas a una criatura invocada a 60 pies o menos a hacer una salvación de Carisma contra tu CD o ser desinvocada. En los niveles 3, 6, 11 y 18 puedes gastar +1 punto de Energía Maldita por +1 a la CD.\nHuye: como ataque, por 2 puntos de Energía Maldita, fuerzas a una criatura a 60 pies o menos a alejarse de ti, pero sin ponerla en peligro. En los niveles 3, 6, 11 y 18 puedes gastar +1 EM por +1 a la CD o +1 objetivo por punto de Energía Maldita.\nSal Volando: como ataque por 4 puntos de energía maldita, obligas a un objetivo a hacer una salvación de Carisma. Si falla, sale despedido 60 pies desde donde estaba y recibe 1d8 de daño de fuerza por cada 10 pies recorridos. En el nivel 3 puedes gastar 1 punto de Energía Maldita adicional para añadir +10 pies a la distancia. Puedes gastar otro +1 en los niveles 6, 11 y 18.\nDesplómate: como acción por 6 puntos de Energía Maldita, obligas a un objetivo a hacer una salvación de Carisma. Si falla, recibe Xd10 de daño de fuerza y queda derribado durante 1 minuto mientras un campo de gravedad intensificada lo aplasta. Elimina la condición de derribado si supera una salvación de Fuerza en su turno. En el nivel 3 puedes gastar +1 EM por Xd10 de daño de fuerza adicional. Puedes gastar otro +1 en los niveles 6, 11 y 18. (X = modificador de EM).\nRetuércete: como acción por 8 puntos de Energía Maldita, obligas a un objetivo a hacer una salvación de Carisma. Si falla, una de sus piernas o brazos a tu elección se retuerce y el miembro se rompe. Además, el objetivo pierde puntos de golpe iguales a su puntuación de Constitución por la mitad de tu bonificador de competencia (redondeando hacia abajo). Un brazo retorcido inutiliza ese brazo y reduce la Fuerza de la criatura en 2; retorcer una pierna reduce el movimiento a la mitad y la Destreza en 2. En el nivel 3 puedes gastar 1 punto de Energía Maldita adicional para sumar +1 a la CD. Puedes gastar otro +1 en los niveles 6, 11 y 18.\nRevienta: como acción por 10 puntos de Energía Maldita, obligas a un objetivo a hacer una salvación de Carisma. Si falla, implosiona, lo que le hace perder Xd12 puntos de golpe máximos y quedar paralizado. Seguirá implosionando durante 1 minuto; puede terminarlo antes si supera una salvación de Fuerza, y si falla seguirá perdiendo Xd12 de sus puntos de golpe máximos al comienzo de sus turnos. Los puntos de golpe perdidos se recuperan al terminar un descanso largo. En el nivel 3 puedes gastar 1 punto de Energía Maldita adicional para añadir 1d12 a los puntos de golpe perdidos. Puedes gastar otro +1 en los niveles 6, 11 y 18.\nNo te Muevas: como acción por 12 puntos de Energía Maldita, lanzas Palabra de Poder: Aturdir a nivel 8. Aumentas el límite de PG en 25 por cada punto de Energía Maldita añadido en los niveles 3, 6, 11 y 18.\nExplota: como acción por 14 puntos de Energía Maldita, obligas a un objetivo y a todas las criaturas a 5 pies o menos de él a hacer una salvación de Carisma. Si fallan, explotan de dentro hacia fuera y reciben 3d8 de daño de fuerza + Xd6 de daño de fuego. En el nivel 3 puedes gastar 1 punto de Energía Maldita adicional para añadir 1d8 al daño de fuerza. Puedes gastar otro +1 en los niveles 6, 11 y 18.\nMuere: como acción por 16 puntos de Energía Maldita, obligas a un objetivo con 30 veces tu modificador de Energía Maldita en puntos de golpe o menos a hacer una salvación de Carisma. Si falla, muere al instante. En el nivel 3 puedes gastar 1 punto de Energía Maldita adicional para sumar +1 a la CD y 10 puntos de golpe al requisito. Puedes gastar otro +1 en los niveles 6, 11 y 18.",
        "etiqueta": "El Poder de las Palabras"
      },
      {
        "nombre": "Interjection",
        "nivel": null,
        "costeCE": null,
        "accion": "Acción adicional",
        "alcance": null,
        "texto": "A partir del nivel 3 has aprendido a pronunciar una palabra concreta más rápido que las demás. Puedes elegir una de tus palabras malditas para usarla como acción adicional o reacción. Puedes cambiar la palabra elegida al terminar un descanso largo.",
        "etiqueta": "Interjección"
      },
      {
        "nombre": "Iron Chords",
        "nivel": 6,
        "costeCE": null,
        "accion": null,
        "alcance": null,
        "texto": "Al alcanzar el nivel 6, por el uso constante de tus cuerdas vocales, estas se han fortalecido. Sus puntos de golpe aumentan a la mitad de tus puntos de golpe máximos (redondeando hacia arriba).",
        "etiqueta": "Cuerdas de Hierro"
      },
      {
        "nombre": "Resounding Voice",
        "nivel": 11,
        "costeCE": null,
        "accion": null,
        "alcance": "35 pies",
        "texto": "En el nivel 11 puedes gastar 3 puntos de Energía Maldita adicionales para cambiar el alcance del efecto de tu técnica por un cono de 35 pies.",
        "etiqueta": "Voz Resonante"
      }
    ],
    "etiqueta": "Habla Maldita"
  },
  {
    "clave": "cursed-spirit-manipulation",
    "nombre": "Cursed Spirit Manipulation",
    "descripcion": "Estás bendecido con una técnica asombrosa para controlar Espíritus Malditos.",
    "dominio": {
      "nombre": "Womb Profusion",
      "nivel": 18,
      "texto": "Por fin, en el nivel 18, has aprendido a expandir tu dominio. Un árbol de almas rodeado por cuatro budas sentados en los puntos cardinales emerge a tu espalda mientras tu barrera se abre. El área afectada por este rasgo cuenta como terreno difícil para todas las criaturas. Puedes usar cualquiera de tus espíritus malditos sin coste alguno. Los espíritus malditos que estén dentro de tu dominio deben hacer una salvación de Carisma al comienzo de sus turnos o serán absorbidos por ti al instante.",
      "costeCE": 20,
      "etiqueta": "Profusión del Útero"
    },
    "rasgos": [
      {
        "nombre": "Cursed Spirit Absorption",
        "nivel": 1,
        "costeCE": 1,
        "accion": "Acción",
        "alcance": "120 pies",
        "texto": "A partir del nivel 1 conoces un sabor que nadie más conocerá: el sabor de las maldiciones. Como acción o reacción por 1 punto de Energía Maldita, exorcizas a un espíritu maldito con 0 puntos de golpe, o a uno cuyo CR sea inferior a tu bonificador de competencia, situado a 120 pies o menos y que puedas ver, y transformas su alma en una pequeña esfera que puedes comerte. Después puedes invocarlo como aliado para que luche por ti. Puedes invocar espíritus malditos como acción gastando energía maldita igual a su CR. Puedes invocar tantos espíritus malditos como tu modificador de Energía Maldita a 10 pies o menos. Pierden su libre albedrío y obedecen cada orden que les das. Si caen a 0 puntos de golpe mueren y no pueden ser revividos. No pueden actuar por su cuenta: debes gastar una acción adicional para ordenar a cada espíritu que ataque, use técnicas malditas o haga algo más concreto, como «protege a esa criatura», «coge eso», «mata a aquello», etc. Puedes desinvocar cualquier número de maldiciones como acción adicional, siempre que estén en tu línea de visión.\nSolo puedes consumir esferas sin sufrir daños físicos si la maldición tiene un CR igual o inferior a tu nivel. Si intentas comerte la esfera de una criatura con un CR superior a tu nivel, debes hacer una salvación de Constitución CD 5 + el CR de la criatura. Si tienes éxito, absorbes la maldición y puedes usarla tras un descanso corto o largo. Si fallas, ganas 2 niveles de agotamiento, recibes Xd12 de daño necrótico (X = CR de la maldición) y no puedes absorberla.\nTambién puedes absorber los espíritus malditos de otros hechiceros siempre que mates antes a su amo. Puedes tener cualquier número de espíritus malditos, pero por cada 10 que consumas debes hacer una salvación de Sabiduría CD 10. Si tienes éxito no sufres efectos secundarios. Si fallas, ganas un nivel de agotamiento, o dos si fallas por 5 o más. Son tres niveles si fallas por 10 o más.",
        "etiqueta": "Absorción de Espíritus Malditos"
      },
      {
        "nombre": "Curse Infused Spirits",
        "nivel": 3,
        "costeCE": null,
        "accion": "Reacción",
        "alcance": null,
        "texto": "Al alcanzar el nivel 3, tu Energía Maldita aumenta el poder de tus Espíritus Malditos de las siguientes formas:\nSus puntuaciones de Fuerza, Destreza y Constitución obtienen un bonificador igual a tu modificador de Energía Maldita.\nRecuperan todos sus PG al terminar un descanso corto.\nSe vuelven inmunes a las condiciones asustado y encantado.\nSea cual sea la distancia, sabrás si tus espíritus malditos han sido exorcizados.\nAdemás, como reacción por X puntos de Energía Maldita, puedes sacrificar a un espíritu maldito a cambio de reducir el daño entrante en Xd20, siendo X el CR de la criatura sacrificada.",
        "etiqueta": "Espíritus Imbuidos de Maldición"
      },
      {
        "nombre": "Perfect Control",
        "nivel": 6,
        "costeCE": null,
        "accion": "Acción adicional",
        "alcance": null,
        "texto": "En el nivel 6 has ganado experiencia con tu técnica maldita, lo que te da un control perfecto sobre tus espíritus y los siguientes beneficios:\nEl número de espíritus malditos necesario para obligarte a hacer una salvación de Sabiduría aumenta a 20.\nEl coste de tus espíritus malditos se reduce en tu modificador de Energía Maldita (coste mínimo de 1 EM).\nLa CD para comer espíritus malditos con un CR superior a tu nivel se reduce en tu modificador de Energía Maldita.\nAhora puedes invocar espíritus malditos como acción adicional.",
        "etiqueta": "Control Perfecto"
      },
      {
        "nombre": "Maximum: Uzumaki",
        "nivel": 11,
        "costeCE": null,
        "accion": "Acción",
        "alcance": "30 pies",
        "texto": "Al llegar al nivel 11, como acción puedes disponer cualquier número de tus espíritus malditos en un patrón en espiral (mínimo 2), convirtiéndolos en una espiral oscura que puedes usar como ataque. Todas las criaturas en un cono de 30 pies deben hacer una salvación de Destreza: con éxito reciben la mitad del daño, y si fallan reciben 2d12 de daño necrótico.\nPor cada espíritu maldito por encima de 2, el área de efecto aumenta en 5 pies y el daño en 1d12.\nTodos los espíritus malditos empleados en el Uzumaki mueren. Sin embargo, puedes obtener las acciones que tuvieran (incluidas las legendarias) pagando un coste al extraerlas mediante Uzumaki. Puedes extraer varias acciones de distintas maldiciones en el proceso, pero debes pagar el coste de cada una.\nEl coste de las acciones se indica más abajo y, una vez extraída, la acción solo puede usarse una vez:\nTipo de acción — Coste en Energía Maldita\nAcción adicional — 3\nAcción — 4\nReacciones — 5\nAcciones legendarias — 10",
        "etiqueta": "Máximo: Uzumaki"
      }
    ],
    "etiqueta": "Manipulación de Espíritus Malditos"
  },
  {
    "clave": "cursed-transmutation",
    "nombre": "Cursed Transmutation",
    "descripcion": "Puedes cambiar la forma, la naturaleza y la sustancia de las cosas mediante tu técnica.",
    "dominio": {
      "nombre": "Mandala of Dependant Origination",
      "nivel": 18,
      "texto": "En el nivel 18 has dominado tu técnica, lo que te permite expandir tu dominio. En iniciativa 20, todo tu dominio queda afectado por una Transmutación de Área a tu elección, que surte efecto de inmediato. Además, puedes usar Transmutarse sobre criaturas voluntarias dentro de tu dominio.",
      "costeCE": 20,
      "etiqueta": "Mandala del Origen Dependiente"
    },
    "rasgos": [
      {
        "nombre": "Basic Transmutation",
        "nivel": 1,
        "costeCE": null,
        "accion": "Acción",
        "alcance": "5 pies",
        "texto": "A partir del nivel 1 has aprendido a usar tu técnica para alterar las propiedades de los objetos que tocas. Como acción, puedes gastar energía maldita hasta tu modificador de Energía Maldita para alterar la forma o las propiedades de un objeto inerte que toques.\nPor cada punto de energía maldita gastado puedes afectar hasta un cubo de 5 pies de material (el metal cuesta 1 EM adicional por cubo). Puedes remodelar el material afectado de cualquier forma que quepa en su volumen original, lo que te permite crear cobertura, generar terreno difícil, bloquear pasadizos, formar plataformas o reubicar el material para facilitar el movimiento. En el nivel 6 puedes gastar hasta el doble de tu modificador de Energía Maldita, el triple en el nivel 11 y el cuádruple en el nivel 18.\nUn Objeto Transmutado tiene CA 10 y 5 puntos de golpe por cada cubo de 5 pies afectado. Su resistencia aumenta si transmutas uno de los siguientes materiales:\nMadera: +1 CA y +10 puntos de golpe por cubo.\nTierra: +2 CA y +15 puntos de golpe por cubo.\nPiedra: +3 CA y +20 puntos de golpe por cubo.",
        "etiqueta": "Transmutación Básica"
      },
      {
        "nombre": "Metal: +4 AC and +30 hit points per cube",
        "nivel": null,
        "costeCE": null,
        "accion": null,
        "alcance": null,
        "texto": "Metal: +4 CA y +30 puntos de golpe por cubo.\nLos Objetos Transmutados fallan automáticamente las salvaciones de Fuerza y Destreza y son inmunes al daño de veneno y psíquico.",
        "etiqueta": "Transmutación Básica (continuación)"
      },
      {
        "nombre": "Chemical Formulae",
        "nivel": 3,
        "costeCE": 2,
        "accion": "Reacción",
        "alcance": null,
        "texto": "En el nivel 3 has estudiado la estructura de tu técnica y aprendido formas mejores de aprovecharla:\nExplosión Transmutada. Al impactar con un ataque de arma, puedes gastar 2 puntos de energía maldita para transmutar el ataque y forzar a la criatura a hacer una salvación de Destreza, recibiendo 2d6 de daño de fuego si falla o la mitad si tiene éxito. Aumenta a 3d6 en el nivel 6, 4d6 en el nivel 11 y 6d6 en el nivel 18.\nTransmutarse. Como reacción, puedes gastar energía maldita para transmutarte de una de estas formas (X = modificador de EM):\nEndurecer (2 EM): endureces tu cuerpo y obtienes un bonificador de +4 a la CA hasta el comienzo de tu turno.\nCaparazón (X EM): creas un caparazón sobre tu cuerpo y obtienes 5 puntos de golpe temporales por cada punto de energía maldita gastado.\nResbaladizo (2 EM): cubres partes de tu cuerpo con una solución, obtienes un bonificador de 20 pies a tu velocidad al caminar y no provocas ataques de oportunidad hasta el comienzo de tu turno.",
        "etiqueta": "Fórmulas Químicas"
      },
      {
        "nombre": "Areal Transmute",
        "nivel": 6,
        "costeCE": 6,
        "accion": "Acción",
        "alcance": null,
        "texto": "En el nivel 6 has aprendido a cambiar las propiedades de áreas mayores. Como acción por 6 puntos de energía maldita, puedes transmutar el suelo bajo tus pies en un radio de hasta 30 pies de las siguientes formas:\nResbaladizo. Cubres el área con una solución y fuerzas a todas las criaturas salvo a ti a hacer una salvación de Destreza o caer derribadas.\nExplosivo. Desestabilizas el suelo añadiendo protones. Como acción en tu siguiente turno, liberas una explosión que obliga a todas las criaturas dentro del alcance (tú incluido) a hacer una salvación de Constitución. Si fallan, reciben 4d6 de daño de fuego, o la mitad si tienen éxito. Aumenta a 6d6 en el nivel 11 y 8d6 en el nivel 18.\nCon Púas. Formas púas físicas en el área. Una criatura que recorra 5 pies por ella recibe 2d4 de daño perforante.\nInestable. Formas hoyos y obstáculos aleatorios en el área, convirtiéndola en terreno difícil.",
        "etiqueta": "Transmutación de Área"
      },
      {
        "nombre": "Maximum: Railgun",
        "nivel": 11,
        "costeCE": 8,
        "accion": "Acción",
        "alcance": "120 pies",
        "texto": "A partir del nivel 11 puedes comprimir materia y energía maldita en un proyectil hiperacelerado y lanzarlo a una velocidad ensordecedora.\nComo acción, gastas 8 puntos de energía maldita y transmutas un pequeño trozo de material inerte que toques o que lleves encima en un proyectil de cañón de riel. Elige un punto o una criatura que puedas ver a 120 pies o menos como objetivo y haz una tirada de ataque de energía maldita a distancia contra él.\nAl impactar, el objetivo recibe 8d12 de daño perforante, o la mitad si el ataque falla, y debe superar una salvación de Fuerza contra tu CD de salvación de Energía Maldita o ser empujado hasta 30 pies en línea recta lejos de ti y quedar derribado. Si el objetivo choca contra otro objeto o estructura, recibe 2d12 de daño contundente. Los objetos y estructuras en la trayectoria del proyectil reciben automáticamente el doble de daño y quedan destruidos si caen a 0 puntos de golpe. Una criatura en la trayectoria debe hacer una salvación de Destreza y recibe 4d12 de daño de trueno si falla, o la mitad si tiene éxito.",
        "etiqueta": "Máximo: Cañón de Riel"
      }
    ],
    "etiqueta": "Transmutación Maldita"
  },
  {
    "clave": "dark-claw",
    "nombre": "Dark Claw",
    "descripcion": "Posees unas garras poderosas capaces de hacer cualquier cosa.",
    "dominio": {
      "nombre": "Hall of the Five Clawed Dragon",
      "nivel": 18,
      "texto": "Por fin, en el nivel 18, has aprendido a expandir tu dominio. En iniciativa 20 clavas tus garras a través del espacio contra una criatura de tu dominio con un impacto garantizado, ignorando la distancia e infligiendo daño crítico (no puedes tirar para Flash Negro). Todos tus ataques de Garra son impactos garantizados dentro de tu dominio y puedes cambiar cualquier número de tus opciones de Garra al comienzo de tu turno.",
      "costeCE": 20,
      "etiqueta": "Salón del Dragón de Cinco Garras"
    },
    "rasgos": [
      {
        "nombre": "Claw",
        "nivel": 1,
        "costeCE": 1,
        "accion": "Acción adicional",
        "alcance": null,
        "texto": "A partir del nivel 1 has aprendido a endurecer tu energía maldita formando garras oscuras en tu mano izquierda. Como acción adicional por 1 punto de energía maldita, formas tu garra durante 1 hora. Tus garras son armas naturales que cuentan como un arma cuerpo a cuerpo sencilla con la que eres competente. Infligen 1d6 de daño cortante, tienen las propiedades ligera y sutileza, y pueden usar tu modificador de Energía Maldita para las tiradas de ataque y daño. Aumenta a 1d8 en el nivel 3, 1d10 en el nivel 6, 1d12 en el nivel 11 y 2d8 en el nivel 18.",
        "etiqueta": "Garra"
      },
      {
        "nombre": "Claws Modifications",
        "nivel": 3,
        "costeCE": 1,
        "accion": null,
        "alcance": null,
        "texto": "En el nivel 3 has aprendido nuevos métodos de mejora. Obtienes dos opciones de Garra y una más en los niveles 6, 11 y 18.\nGarras Brutales. Tus garras infligen un dado de daño adicional.\nGarras Elementales. Puedes cambiar el tipo de daño de tus garras a uno de estos: fuego, frío, relámpago, trueno o ácido. Puedes cambiarlo durante un descanso largo.\nGarras Absorbentes. Al impactar, puedes gastar 1 EM para infligir 1d6 de daño necrótico adicional. Recuperas tantos puntos de golpe como el daño necrótico infligido.\nGarras Puras. Tus garras ignoran las resistencias al daño.\nGarras con Púas. Una vez por turno al impactar, puedes gastar 2 EM para forzar al objetivo a hacer una salvación de Constitución. Si falla, empieza a sangrar y recibe 1d6 de daño cortante al comienzo de su turno hasta que una criatura use su acción para taponar la herida o hasta que recupere puntos de golpe.",
        "etiqueta": "Modificaciones de Garra"
      },
      {
        "nombre": "Ultimate Claws",
        "nivel": 6,
        "costeCE": 1,
        "accion": null,
        "alcance": null,
        "texto": "En el nivel 6, elige una de tus opciones de Garra para sustituirla por su versión Mejorada. Obtienes una opción Mejorada adicional en los niveles 11 y 18. Puedes tener dos opciones Mejoradas a la vez y cambiarlas como parte de un descanso corto o largo.\nGarras Brutales. Tus garras infligen un dado de daño adicional al impactar y obtienen un bonificador de +2 a las tiradas de ataque y daño. Aumenta a +3 en el nivel 11.\nGarras Elementales. Puedes cambiar el tipo de daño de tus garras a uno de estos: fuego, frío, relámpago, trueno o ácido. Infliges daño adicional igual a tu bonificador de competencia al impactar. Puedes cambiar el tipo durante un descanso largo.\nGarras Absorbentes. Al impactar, puedes gastar 1 EM para infligir 2d6 de daño necrótico adicional. Recuperas tantos puntos de golpe como el daño necrótico infligido. Aumenta a 3d6 en el nivel 11.\nGarras Puras. Tus garras ignoran resistencias e inmunidades al daño. En el nivel 18 infliges daño cortante máximo contra una criatura sin inmunidades ni resistencias a tu daño.\nGarras con Púas. Una vez por turno al impactar con tus garras, puedes gastar 2 EM para forzar al objetivo a hacer una salvación de Constitución. Si falla, empieza a sangrar y recibe 2d6 de daño cortante al comienzo de su turno. Termina si la criatura usa su acción para taponar la herida o recupera puntos de golpe.",
        "etiqueta": "Garras Definitivas"
      },
      {
        "nombre": "Maximum: Zenith Claw Option",
        "nivel": 11,
        "costeCE": null,
        "accion": "Acción",
        "alcance": null,
        "texto": "En el nivel 11 has descubierto que tus garras aún tienen margen de crecimiento y que puedes destruir herramientas malditas para fortalecerlas. Como acción mientras sostienes una herramienta maldita, debes gastar EM según su grado y luego aplastarla con tus garras para destruirla. Después puedes usar sus habilidades y bonificadores como una opción de Garra Cénit. Solo puedes tener una opción de Garra Cénit activa a la vez y puedes cambiarla como parte de un descanso corto o largo.\nGrado — Coste en Energía Maldita\n4.º Grado — 3\n3.er Grado — 4\n2.º Grado — 6\n1.er Grado — 10",
        "etiqueta": "Máximo: Opción de Garra Cénit"
      }
    ],
    "etiqueta": "Garra Oscura"
  },
  {
    "clave": "deadly-sentencing",
    "nombre": "Deadly Sentencing",
    "descripcion": "La técnica que posees está hecha con un solo propósito: la justicia.",
    "dominio": {
      "nombre": "Deadly Sentencing",
      "nivel": 3,
      "texto": "A partir del nivel 3, tu voluntad te permite expandir tu dominio gratis una vez por descanso largo. Dentro de él, ninguna de las dos partes puede realizar acciones ofensivas. El objetivo debe hacer una prueba enfrentada de Persuasión contra ti para demostrar su inocencia. Tú obtienes una prueba determinada por una tirada de 1d20. Si tienes éxito, sufre el castigo correspondiente a tu prueba durante 1 minuto y el dominio termina.\nTirada — Prueba",
      "costeCE": 20,
      "etiqueta": "Sentencia Mortal"
    },
    "rasgos": [
      {
        "nombre": "Judge’s Gavel",
        "nivel": 1,
        "costeCE": 1,
        "accion": null,
        "alcance": null,
        "texto": "En el nivel 1 puedes invocar gratis un mazo mágico una vez por descanso largo. Fuera de eso, puedes gastar 1 punto de Energía Maldita para volver a invocarlo a tu mano. Esta arma tiene 3 formas: una forma base de martillo ligero, un mazo y un martillo de asta (alcance, d10).",
        "etiqueta": "Mazo del Juez"
      },
      {
        "nombre": "1",
        "nivel": null,
        "costeCE": null,
        "accion": null,
        "alcance": null,
        "texto": "Inocente: la persona es inocente pero está acusada de un crimen atroz fácilmente excusable. Fracasas salvo que el acusado lo admita por algún motivo; en ese caso puede aplicarse un castigo acorde.",
        "etiqueta": "Prueba: 1"
      },
      {
        "nombre": "2-9",
        "nivel": null,
        "costeCE": null,
        "accion": null,
        "alcance": null,
        "texto": "Culpable: la persona es culpable de un delito menor con pruebas mínimas; tu tirada es normal.\nConfiscación.",
        "etiqueta": "Prueba: 2-9"
      },
      {
        "nombre": "10-15",
        "nivel": null,
        "costeCE": null,
        "accion": null,
        "alcance": null,
        "texto": "Muy culpable: la persona es culpable de un delito y tienes buenas pruebas; tu tirada se hace con ventaja.\nConfiscación.",
        "etiqueta": "Prueba: 10-15"
      },
      {
        "nombre": "15-19",
        "nivel": null,
        "costeCE": null,
        "accion": null,
        "alcance": null,
        "texto": "Gravemente culpable: la persona es culpable de un delito grave y tienes pruebas aceptables.\nPena de muerte.",
        "etiqueta": "Prueba: 15-19"
      },
      {
        "nombre": "20",
        "nivel": null,
        "costeCE": null,
        "accion": null,
        "alcance": null,
        "texto": "Culpable sin perdón: la persona es culpable sin lugar a dudas de un pecado imperdonable; tienes éxito automáticamente.",
        "etiqueta": "Prueba: 20"
      },
      {
        "nombre": "Death Penalty, Confiscation",
        "nivel": null,
        "costeCE": null,
        "accion": null,
        "alcance": null,
        "texto": "Pena de muerte, Confiscación.\nConfiscación: el objetivo pierde su técnica innata o todos los objetos mágicos que tenga. Una criatura sin técnica pierde su EM.\nPena de muerte: tu Mazo del Juez se sustituye por la Espada del Verdugo, que mata al instante al acusado si impacta.\nTu DM puede imponer bonificadores o penalizaciones a las tiradas de Prueba si lo considera apropiado.\nTu dominio es No Letal y, en lugar de acierto garantizado, obtiene los beneficios del Tratado de Paz descritos en los Dominios No Letales. Si consigues condenar a un objetivo con Confiscación o Pena de Muerte, no sufres la Sobrecarga de Técnica al cerrar tu dominio.",
        "etiqueta": "Castigos"
      },
      {
        "nombre": "Gavel Improvements",
        "nivel": 6,
        "costeCE": 2,
        "accion": "Acción",
        "alcance": "5 pies",
        "texto": "A partir del nivel 6, tu dominio del Mazo del Juez ha mejorado. Ahora puedes volver a invocarlo como acción libre. También puedes gastar 2 EM para aumentar su tamaño durante 1 minuto: el dado de daño sube un escalón (d8 < d10 < d12 < 2d8). Como acción, puedes descargar el mazo agrandado sobre un cuadrado de 10 pies de diámetro a 5 pies o menos de ti, forzando a las criaturas dentro del alcance a hacer una salvación de Destreza o recibir el doble del daño de tu mazo.",
        "etiqueta": "Mejoras del Mazo"
      },
      {
        "nombre": "Better Evidence",
        "nivel": 11,
        "costeCE": null,
        "accion": null,
        "alcance": null,
        "texto": "En el nivel 11, al tirar para obtener pruebas puedes tirar dos dados y quedarte con el que te resulte más beneficioso. Pasan a ser 3 en el nivel 18.",
        "etiqueta": "Mejores Pruebas"
      },
      {
        "nombre": "Unstopping Justice",
        "nivel": 18,
        "costeCE": null,
        "accion": null,
        "alcance": null,
        "texto": "Por fin, en el nivel 18, has alcanzado la cima de tu técnica y demuestras a los demás que solo con habilidad se puede vencer de verdad. Ahora puedes usar Sentencia Mortal tantas veces como tu modificador de EM sin gastar Energía Maldita en cada descanso largo.",
        "etiqueta": "Justicia Imparable"
      }
    ],
    "etiqueta": "Sentencia Mortal"
  },
  {
    "clave": "disaster-flames",
    "nombre": "Disaster Flames",
    "descripcion": "Naciste con un gran poder de posibilidades casi infinitas, la manipulación del fuego, que te permite calcinar todo lo que se interponga en tu camino.",
    "dominio": {
      "nombre": "Coffin of the Iron Mountain",
      "nivel": 18,
      "texto": "En el nivel 18 has aprendido a expandir tu dominio para crear una dimensión de magma inmensa. Tu dominio es una enorme dimensión volcánica que irradia un calor extremo. En iniciativa 20, todas las criaturas salvo tú dentro del dominio reciben 10d8 de daño de fuego.",
      "costeCE": 20,
      "etiqueta": "Ataúd de la Montaña de Hierro"
    },
    "rasgos": [
      {
        "nombre": "Flames of Disaster",
        "nivel": 1,
        "costeCE": 1,
        "accion": "Acción adicional",
        "alcance": "15 pies",
        "texto": "A partir del nivel 1 has aprendido lo básico de la manipulación del fuego: puedes lanzar una oleada de llamas desde tus manos y también lanzar Controlar Llamas. Como acción adicional por 1 punto de Energía Maldita, desatas un cono de 15 pies que obliga a los afectados a hacer una salvación de Destreza. Si fallan, reciben 2d8 de daño de fuego, o la mitad si tienen éxito. El fuego prende cualquier objeto inflamable del área que no esté siendo llevado o transportado. Tu dado de daño aumenta a 3d8 en el nivel 5, 4d8 en el nivel 11 y 5d8 en el nivel 17.",
        "etiqueta": "Llamas del Desastre"
      },
      {
        "nombre": "Erupting Volcanoes",
        "nivel": null,
        "costeCE": 2,
        "accion": "Acción",
        "alcance": "120 pies",
        "texto": "A partir del nivel 3, con una mejor comprensión de las llamas que posees, ya puedes crear volcanes. Como acción por 2 puntos de Energía Maldita por volcán, puedes crear tantos volcanes como tu modificador de Energía Maldita a 120 pies o menos de ti, ocupando cada uno un círculo de 5 pies de radio. Como acción adicional, puedes forzar a todas las criaturas en una línea de 30 pies de largo y 10 de ancho que parta de cada volcán a hacer una salvación de Destreza mientras estos entran en erupción. Si fallan, reciben 5d10 de daño de fuego y quedan apresadas por el magma durante 1 minuto. Si tienen éxito, reciben la mitad del daño y no quedan apresadas. La criatura puede hacer una salvación de Fuerza al comienzo de sus turnos para terminar la condición antes. Cualquier zona afectada por este rasgo se convierte en terreno difícil.",
        "etiqueta": "Volcanes en Erupción"
      },
      {
        "nombre": "Ember Insects",
        "nivel": 6,
        "costeCE": 5,
        "accion": "Acción",
        "alcance": "5 pies",
        "texto": "En el nivel 6 has aprendido a crear pequeños shikigami insectoides a partir de tu cuerpo. Como acción por 5 puntos de Energía Maldita, puedes crear 1 Enjambre de Insectos de Brasa a 5 pies o menos de ti. Estos shikigami actúan inmediatamente después de tu turno.",
        "etiqueta": "Insectos de Brasa"
      },
      {
        "nombre": "Maximum: Meteor",
        "nivel": 11,
        "costeCE": 10,
        "accion": "Acción",
        "alcance": "120 pies",
        "texto": "Al llegar al nivel 11 has aprendido a extraer el máximo de tus Llamas del Desastre, creando tu técnica máxima. Como acción por 10 puntos de Energía Maldita, puedes elevarte por los aires reuniendo materiales en un único meteorito gigantesco. Al turno siguiente, cuando llegas al suelo, todas las criaturas salvo tú (ya que tú no recibes el daño) en un radio de 120 pies deben intentar una salvación de Destreza. Si fallan, reciben 10d4 de daño contundente + 10d6 de daño de fuego y quedan derribadas. Si tienen éxito, reciben la mitad del daño.",
        "etiqueta": "Máximo: Meteorito"
      }
    ],
    "etiqueta": "Llamas del Desastre"
  },
  {
    "clave": "disaster-storms",
    "nombre": "Disaster Storms",
    "descripcion": "Naciste con un poder asombroso y lleno de posibilidades, la creación de tormentas, para cabalgar la brisa.",
    "dominio": {
      "nombre": "Heavenly Throne of the Raging Tempest",
      "nivel": 18,
      "texto": "Por fin, en el nivel 18, has aprendido a expandir tu dominio. En iniciativa 20, todas las criaturas reciben 6d12 de daño de relámpago. Cualquier técnica de Tormentas del Desastre que uses dentro de tu dominio afecta a todas las criaturas que haya en él.",
      "costeCE": 20,
      "etiqueta": "Trono Celestial de la Tempestad Furiosa"
    },
    "rasgos": [
      {
        "nombre": "Storms of Disaster",
        "nivel": 1,
        "costeCE": 1,
        "accion": "Acción adicional",
        "alcance": "15 pies",
        "texto": "A partir del nivel 1 has aprendido lo básico de la generación de tormentas: puedes lanzar una oleada de vientos cortantes desde tus manos y también lanzar Ráfaga. Como acción adicional por 1 punto de Energía Maldita, desatas un cono de 15 pies que obliga a los objetivos dentro del alcance a hacer una salvación de Destreza. Si fallan, reciben 2d8 de daño cortante o de trueno (a tu elección), o la mitad si tienen éxito. Tu dado de daño aumenta a 3d8 en el nivel 5, 4d8 en el nivel 11 y 5d8 en el nivel 17.",
        "etiqueta": "Tormentas del Desastre"
      },
      {
        "nombre": "Lightning",
        "nivel": 3,
        "costeCE": 2,
        "accion": "Acción",
        "alcance": "60 pies",
        "texto": "En el nivel 3, como acción por 2 puntos de energía maldita, puedes hacer una tirada de ataque de energía maldita a distancia contra una criatura que puedas ver a 60 pies o menos. Al impactar infliges 3d6 de daño de relámpago.\nSi hay otra criatura a 10 pies o menos del objetivo, puedes hacer otro ataque contra ella infligiendo la mitad del daño al impactar. Este daño aumenta a 4d6 en el nivel 6, 6d6 en el nivel 11 y 8d6 en el nivel 18.",
        "etiqueta": "Relámpago"
      },
      {
        "nombre": "Storm Creation",
        "nivel": 6,
        "costeCE": 3,
        "accion": "Acción",
        "alcance": "10 pies",
        "texto": "En el nivel 6 puedes gastar 3 puntos de energía maldita como acción para crear una tormenta localizada centrada en ti con un radio de 10 pies durante 1 minuto. Puedes gastar energía maldita adicional hasta tu bonificador de competencia para aumentar el radio 5 pies por cada punto.\nEsta zona es terreno difícil y las criaturas que empiecen su turno dentro del alcance deben hacer una salvación de Fuerza. Si fallan, caen derribadas. Los ataques a distancia contra una criatura dentro de la tormenta se hacen con desventaja. Cuando infliges daño de relámpago o de trueno a una criatura dentro de la tormenta, sumas tu modificador de Energía Maldita a la tirada de daño.",
        "etiqueta": "Creación de Tormentas"
      },
      {
        "nombre": "Maximum: Divine Storm Sovereign",
        "nivel": 11,
        "costeCE": 10,
        "accion": "Acción",
        "alcance": "300 pies",
        "texto": "En el nivel 11 has aprendido a amplificar enormemente tus tormentas. Como acción por 10 puntos de energía maldita, llenas una esfera de 100 pies situada a 300 pies o menos que puedas ver con una tormenta densa. La esfera se considera terreno difícil y está muy oscurecida para todas las criaturas salvo para ti. Además de los efectos de Creación de Tormentas, todas las criaturas salvo tú que empiecen su turno dentro del alcance reciben 3d10 de daño de relámpago. Cuando realizas la acción de Atacar, puedes gastar 2 puntos de energía maldita para sustituir uno de tus ataques por un uso de Relámpago, apuntando a una criatura dentro de la esfera de tormenta con un ataque de energía maldita a distancia aunque no puedas verla.",
        "etiqueta": "Máximo: Soberano de la Tormenta Divina"
      }
    ],
    "etiqueta": "Tormentas del Desastre"
  },
  {
    "clave": "disaster-tides",
    "nombre": "Disaster Tides",
    "descripcion": "Naciste con un gran poder, con enormes posibilidades y un potencial asombroso: la manipulación del agua.",
    "dominio": {
      "nombre": "Horizon of Captivating Skhanda",
      "nivel": 3,
      "texto": "En el nivel 3, como prodigio que eres, ya has aprendido a expandir tu dominio con la forma de una playa tranquila. Puedes abrirlo gratis dos veces por descanso largo; si no, cuesta 20 puntos de Energía Maldita. Si no atrapas a ninguna criatura hostil en él, dura indefinidamente.\nEnjambre de Muerte. Mientras estés en tu dominio puedes usar Enjambre de Muerte. Como acción por X puntos de Energía Maldita, invocas dentro de tu alcance de visión tantos shikigamis marinos como tu modificador de Energía Maldita, como máximo. Al ser invocados hacen un ataque con acierto garantizado. En el nivel 18, todos los ataques de los shikigamis de Enjambre de Muerte tienen acierto garantizado. Estos shikigamis pueden usar su velocidad de nado como velocidad de vuelo, y puedes tener en tu dominio a la vez tantos como tu puntuación de Energía Maldita.\nShikigami — Coste\nAnguila Marina Gigante — 1 punto de Energía Maldita\nEnjambre de Pirañas — 2 puntos de Energía Maldita\nSerpiente de Río — 4 puntos de Energía Maldita\nOrca — 6 puntos de Energía Maldita\nCachalote — 12 puntos de Energía Maldita",
      "costeCE": 20,
      "etiqueta": "Horizonte del Skandha Cautivador"
    },
    "rasgos": [
      {
        "nombre": "Tides of Disaster",
        "nivel": 1,
        "costeCE": 1,
        "accion": "Acción",
        "alcance": "80 pies",
        "texto": "A partir del nivel 1 tienes la capacidad de la hidroquinesis. Puedes lanzar el truco Moldear el Agua. Puedes gastar 1 punto de Energía Maldita como acción para hacer una tirada de ataque de energía maldita a distancia contra un objetivo a 80 pies o menos, infligiendo 2d8 de daño de frío al impactar. El daño de este rasgo aumenta 1d8 al alcanzar el nivel 5 (3d8), el nivel 11 (4d8) y el nivel 18 (5d8).",
        "etiqueta": "Mareas del Desastre"
      },
      {
        "nombre": "Water Defensive Ring",
        "nivel": 6,
        "costeCE": 6,
        "accion": "Acción",
        "alcance": null,
        "texto": "A partir del nivel 6 puedes crear un anillo de agua que te protege de cualquier ataque entrante. Como acción por 6 puntos de Energía Maldita, puedes crear un anillo de agua a tu alrededor que te otorga puntos de golpe temporales iguales a tu modificador de Energía Maldita por 15. También puede usarse como reacción al daño entrante por 8 puntos de Energía Maldita. Mientras el anillo está activo, obtienes inmunidad al daño de frío y resistencia al daño contundente, cortante y perforante. Solo puedes volver a usar esta técnica maldita cuando termine el anillo actual.",
        "etiqueta": "Anillo Defensivo de Agua"
      },
      {
        "nombre": "Flash Flood",
        "nivel": 11,
        "costeCE": 6,
        "accion": "Acción",
        "alcance": "30 pies",
        "texto": "A partir del nivel 11, con tus estudios has aprendido a condensar el agua que creas y a usarla como una bola de destrucción masiva. Como acción por 6 puntos de Energía Maldita, puedes elegir un objetivo a 30 pies o menos de ti. Haz una tirada de ataque de energía maldita contra él: al impactar recibe 10d8 de daño de frío y es empujado 80 pies lejos de ti.\nComo alternativa, con una acción por 8 puntos de Energía Maldita puedes elegir un punto a 30 pies o menos de ti. Todas las criaturas en un círculo de 10 pies de radio alrededor de ese punto deben hacer una salvación de Destreza. Si fallan, reciben 8d12 de daño de frío, o la mitad si tienen éxito. Si el área está cerrada, se llena con 10 pies de agua.",
        "etiqueta": "Riada Repentina"
      },
      {
        "nombre": "Maximum: Tsunami",
        "nivel": 18,
        "costeCE": 8,
        "accion": "Acción",
        "alcance": null,
        "texto": "En el nivel 18 has alcanzado la cima de la manipulación de tus mareas y creas una ola inmensa que destruye todo a su paso. Como acción por 8 puntos de Energía Maldita, puedes lanzar el conjuro Tsunami como si fuera de nivel 8.",
        "etiqueta": "Máximo: Tsunami"
      }
    ],
    "etiqueta": "Mareas del Desastre"
  },
  {
    "clave": "disaster-verdure",
    "nombre": "Disaster Verdure",
    "descripcion": "Naciste con un poder asombroso y lleno de posibilidades, la manipulación de las plantas, que te permite proteger a quienes te importan.",
    "dominio": {
      "nombre": "Ceremonial Sea of Light",
      "nivel": 18,
      "texto": "En el nivel 18 has refinado tu técnica hasta lo absoluto y has aprendido a expandir tu dominio.\nEn iniciativa 20, las criaturas dentro de tu dominio quedan bajo el efecto de Campo de Flores y reciben 2d4 de daño necrótico. Tú obtienes la mitad de ese daño como Energía Maldita temporal, que desaparece cuando termina el dominio.",
      "costeCE": 20,
      "etiqueta": "Mar Ceremonial de Luz"
    },
    "rasgos": [
      {
        "nombre": "Forests of Disaster",
        "nivel": 1,
        "costeCE": 1,
        "accion": "Acción",
        "alcance": "30 pies",
        "texto": "A partir del nivel 1 has empezado a comprender el poder de la naturaleza. Obtienes la capacidad de manipularla a voluntad. Puedes lanzar Druidismo a voluntad y obtienes las siguientes técnicas malditas:\nPlantas Atadoras. Como acción por 1 punto de Energía Maldita, puedes elegir un objetivo a 30 pies o menos de ti para que quede atrapado por plantas. El objetivo debe hacer una salvación de Fuerza y, si falla, queda apresado. Puede hacer una prueba de Fuerza para liberarse: si tiene éxito se suelta de las ataduras y, si falla, sigue atrapado.\nRaíces Perforantes. Como acción por 1 punto de Energía Maldita, puedes hacer brotar del suelo un manojo de raíces para golpear a un objetivo. Fuerzas a todas las criaturas en una línea de 50 pies a hacer una salvación de Destreza: si fallan reciben 1d12 de daño perforante, y si tienen éxito la mitad. Este daño aumenta a 2d12 en el nivel 5, 3d12 en el nivel 11 y 4d12 en el nivel 18.\nMuro de Raíces. Como reacción por 1 punto de Energía Maldita, alzas raíces profundas del suelo para defenderte a ti o a tus aliados de los ataques. Como reacción a que tú o un aliado seáis objetivo de un ataque, haces brotar un muro de raíces de 10 pies de alto y 5 de ancho. El muro tiene tantos puntos de golpe como tu modificador de Energía Maldita por tu bonificador de competencia.",
        "etiqueta": "Bosques del Desastre"
      },
      {
        "nombre": "Root Bundle",
        "nivel": 3,
        "costeCE": null,
        "accion": "Acción",
        "alcance": "30 pies",
        "texto": "En el nivel 3 has aprendido a crear pequeñas bolas de madera para lanzarlas y atravesar a tus oponentes. Como acción puedes crear dos bolas de madera al precio de dos puntos de energía maldita. Las bolas tienen tantos puntos de golpe como tu modificador de Energía Maldita, una CA de 10 + tu modificador de EM, y se mantienen flotando a tu alrededor. Como acción adicional puedes lanzar una o más bolas contra un objetivo a 30 pies o menos de ti. Haz una tirada de ataque de energía maldita: al impactar, las bolas generan grandes ramas que atraviesan al objetivo infligiendo 2d10 de daño perforante. Justo después de impactar o fallar, las bolas desaparecen. También puedes gastar tu acción adicional para subirte a una de las bolas, obteniendo una velocidad de vuelo igual a la mitad de tu velocidad al caminar mientras estés encima.",
        "etiqueta": "Manojo de Raíces"
      },
      {
        "nombre": "Flower Field",
        "nivel": 6,
        "costeCE": 5,
        "accion": "Acción",
        "alcance": "100 pies",
        "texto": "En el nivel 6 puedes crear un círculo de pétalos de flores que rodea a tus oponentes y les arrebata la voluntad de luchar. Como acción por 5 puntos de Energía Maldita, creas un círculo de 30 pies de diámetro en un punto a 100 pies o menos de ti; todas las criaturas dentro deben hacer una salvación de Sabiduría. Si fallan, quedan encantadas durante 1 minuto mientras su voluntad de luchar se agota por completo y su mente entra en un estado de tranquilidad y felicidad. Mientras estén encantadas así, no pueden realizar ninguna acción que ayude en la batalla. Una criatura puede repetir la salvación al comienzo de su turno o cuando reciba daño. Cualquier ataque contra una criatura encantada se hace con ventaja, y cualquier salvación que haga esa criatura, salvo las contra este rasgo, se hace con desventaja.",
        "etiqueta": "Campo de Flores"
      },
      {
        "nombre": "Cursed Buds",
        "nivel": 11,
        "costeCE": 6,
        "accion": "Acción",
        "alcance": "30 pies",
        "texto": "En el nivel 11 has estudiado la verdadera naturaleza de tu técnica innata y has creado un nuevo tipo de planta que se alimenta de energía maldita. Como acción por 6 puntos de Energía Maldita, puedes crear y lanzar tantos capullos malditos como tu modificador de EM contra uno o más objetivos a 30 pies o menos. Haz una tirada de ataque de energía maldita por cada uno: al impactar se adhieren a la criatura. Al comienzo de los turnos de esa criatura, esta pierde tantos puntos de golpe como tu modificador de EM y tú le robas 1 punto de EM. Si una criatura afectada usa energía maldita mientras está infectada por un capullo maldito, pierde tantos puntos de golpe como tu bonificador de competencia. Una criatura afectada puede intentar una prueba de Fuerza como acción contra tu CD de salvación de EM para arrancarse el capullo.\nComo alternativa, puedes gastar 10 puntos de Energía Maldita para crear un árbol Grande a 10 pies o menos que lanzará un capullo maldito a cada criatura hostil a 30 pies o menos. El árbol tiene una CA igual a tu CD de salvación de Energía Maldita, puntos de golpe iguales a tu bonificador de competencia por tu nivel, y dura 1 minuto lanzando un capullo maldito a las criaturas dentro del alcance al comienzo de tu turno.",
        "etiqueta": "Capullos Malditos"
      }
    ],
    "etiqueta": "Verdor del Desastre"
  },
  {
    "clave": "disaster-vermin",
    "nombre": "Disaster Vermin",
    "descripcion": "Naciste con un poder repugnante, de posibilidades igual de repugnantes.",
    "dominio": {
      "nombre": "Brood Cathedral of the Crawling God",
      "nivel": 18,
      "texto": "Por fin, en el nivel 18, has aprendido a expandir tu dominio. En iniciativa 20, hasta 3 criaturas que elijas dentro de tu dominio reciben 6d10 de daño necrótico mientras unos huevos supuran y revientan bajo su piel.\nUna criatura que muera dentro de tu dominio es devorada y se convierte en un Enjambre de Insectos. Ese enjambre no cuenta para tu máximo de enjambres controlados hasta que termine el dominio.",
      "costeCE": 20,
      "etiqueta": "Catedral de Cría del Dios Reptante"
    },
    "rasgos": [
      {
        "nombre": "Vermin of Disaster",
        "nivel": 1,
        "costeCE": 2,
        "accion": "Acción",
        "alcance": "5 pies",
        "texto": "A partir del nivel 1, como acción por 2 puntos de energía maldita, creas un Enjambre de Insectos en un espacio que puedas ver a 5 pies o menos de ti. Puedes darle órdenes como acción adicional; si no, realiza la acción de Esquivar. Tu Enjambre de Insectos está formado por insectos reales creados a partir de tu energía maldita, no son shikigami, y solo puedes tener un Enjambre de Insectos invocado a la vez.",
        "etiqueta": "Alimañas del Desastre"
      },
      {
        "nombre": "Earthen Insect Trance",
        "nivel": 3,
        "costeCE": 2,
        "accion": "Acción",
        "alcance": "10 pies",
        "texto": "En el nivel 3 ha crecido tu dominio sobre los insectos. Puedes tener tantos Enjambres de Insectos invocados como tu bonificador de competencia y puedes darles órdenes a todos con una sola acción adicional.\nAdemás, obtienes acceso a un shikigami insectoide con una gran bolsa. Como acción puedes invocar hasta 2 shikigami, gastando 2 puntos de energía maldita por cada uno, en un espacio desocupado a 10 pies o menos de ti. Puedes ordenar al shikigami y al Enjambre de Insectos con la misma acción adicional.",
        "etiqueta": "Trance del Insecto Terrestre"
      },
      {
        "nombre": "Almighty Swarm",
        "nivel": 6,
        "costeCE": null,
        "accion": null,
        "alcance": "5 pies",
        "texto": "En el nivel 6 has aprendido el poder del enjambre todopoderoso. Como parte de la acción adicional para ordenar a tus Enjambres de Insectos, puedes hacer que distintos enjambres se acerquen y se fusionen en un único Enjambre de Alimañas si están a 5 pies o menos entre sí, aumentando una categoría de tamaño por cada enjambre adicional. El Enjambre de Alimañas obtiene los puntos de golpe y los dados de daño combinados de todos los enjambres. Los Enjambres de Insectos individuales que lo componen siguen contando para tu número máximo de enjambres controlados.",
        "etiqueta": "Enjambre Todopoderoso"
      },
      {
        "nombre": "Parthenogenesis",
        "nivel": 11,
        "costeCE": 8,
        "accion": "Acción",
        "alcance": null,
        "texto": "En el nivel 11 has comprendido que tu hambre instintiva no es gratuita, sino que existe para estimular el deseo de multiplicarse. Como acción por 8 puntos de energía maldita, creas un huevo de insecto adherido a una pared o al techo. El coste de crearlo se reduce en 1 EM por cada criatura devorada por ti o por un enjambre en las últimas 8 horas (coste mínimo 1).\nEl huevo tiene una CA igual a tu CD de salvación de Energía Maldita y puntos de golpe iguales al doble de tu nivel. Si mueres antes de que pase una hora desde su creación, del huevo nace una copia idéntica a ti con puntos de golpe actuales iguales a la mitad de tus puntos de golpe máximos. Tu energía maldita se transmite tras tu muerte, de modo que tu nuevo cuerpo recibe la que te quedaba al morir. No recuperas el equipo que llevaras antes.",
        "etiqueta": "Partenogénesis"
      }
    ],
    "etiqueta": "Alimañas del Desastre"
  },
  {
    "clave": "dragon-vein",
    "nombre": "Dragon Vein",
    "descripcion": "Tu técnica forma un vínculo irrompible entre tú y la tierra mientras tus pies tocan el suelo.",
    "dominio": {
      "nombre": "Of Primordial World",
      "nivel": 18,
      "texto": "Por fin, en el nivel 18, has aprendido a expandir tu dominio. Las criaturas dentro de él no pueden teletransportarse ni volar a más de 10 pies del suelo; si lo intentan, se ven aplastadas contra el suelo y reciben 5d10 de daño de fuerza.",
      "costeCE": 20,
      "etiqueta": "Del Mundo Primordial"
    },
    "rasgos": [
      {
        "nombre": "Flow of the Dragon",
        "nivel": 1,
        "costeCE": null,
        "accion": null,
        "alcance": null,
        "texto": "En el nivel 1 has formado una poderosa conexión entre tú y la tierra que te mantiene enraizado. Mientras tus pies toquen el suelo, sumas tu bonificador de competencia a las tiradas de daño cuerpo a cuerpo y tienes ventaja en las pruebas de característica y salvaciones contra ser desplazado por la fuerza.",
        "etiqueta": "Flujo del Dragón"
      },
      {
        "nombre": "Ley Line Command",
        "nivel": 3,
        "costeCE": 3,
        "accion": "Acción adicional",
        "alcance": null,
        "texto": "En el nivel 3, como acción adicional por 3 EM y con los pies en el suelo, formas una conexión de Línea Ley durante 1 minuto. Obtienes los siguientes beneficios:\nEres inmune a los efectos mágicos que te desplacen o te teletransporten por la fuerza.\nReduces todo el daño recibido en tu bonificador de competencia.\nComo reacción a recibir daño, puedes gastar 1 EM para reforzar tu cuerpo con energía maldita y obtener resistencia al tipo de daño desencadenante hasta el comienzo de tu siguiente turno.\nPierdes estos beneficios mientras tus pies no toquen el suelo. En el nivel 11 eres inmune a ser agarrado, apresado o derribado mientras tu Línea Ley esté activa.",
        "etiqueta": "Mando sobre las Líneas Ley"
      },
      {
        "nombre": "Earth Dragon Soul",
        "nivel": 6,
        "costeCE": 3,
        "accion": "Reacción",
        "alcance": null,
        "texto": "En el nivel 6 has aprendido a absorber mejor el poder de la tierra. Una vez por turno, al impactar con un ataque cuerpo a cuerpo mientras tu Línea Ley está activa, infliges 1d8 de daño adicional. Aumenta a 2d8 en el nivel 11 y 3d8 en el nivel 18. Si no te has movido desde el inicio de tu último turno, puedes infligir ese daño extra dos veces por turno y tu velocidad se reduce a 0 hasta el comienzo de tu siguiente turno. Además, cuando obtienes resistencia a un tipo de daño con tu Línea Ley como reacción, puedes gastar 3 EM para que esa resistencia dure hasta que termine la Línea Ley.",
        "etiqueta": "Alma del Dragón de Tierra"
      },
      {
        "nombre": "World Anchor",
        "nivel": 11,
        "costeCE": 3,
        "accion": null,
        "alcance": null,
        "texto": "En el nivel 11 obtienes puntos de golpe temporales iguales a tu bonificador de competencia + tu modificador de Energía Maldita al comienzo de tu turno mientras tus pies toquen el suelo. Cuando empiezas tu turno con la mitad o menos de tus puntos de golpe máximos y tu Línea Ley está activa, puedes gastar 3 EM para obtener resistencia a todo el daño hasta el comienzo de tu siguiente turno.",
        "etiqueta": "Ancla del Mundo"
      }
    ],
    "etiqueta": "Vena del Dragón"
  },
  {
    "clave": "divergent-fist",
    "nombre": "Divergent Fist",
    "descripcion": "Una técnica aprendida mediante la manipulación de la energía maldita, creada por accidente a causa de una energía maldita lenta, que resulta ser muy eficaz.",
    "dominio": null,
    "rasgos": [
      {
        "nombre": "Divergent Flow",
        "nivel": 1,
        "costeCE": 1,
        "accion": null,
        "alcance": null,
        "texto": "En el nivel 1, una vez por turno, puedes elegir el daño de uno de tus golpes sin armas o ataques con arma. Por 1 punto de energía maldita, haces que la criatura reciba el daño de ese ataque como daño necrótico al comienzo de su turno. Estos golpes no pueden ser flashes negros. Si se usa con Golpe Maldito, el daño necrótico adicional no se produce hasta el comienzo del turno de la criatura.",
        "etiqueta": "Flujo Divergente"
      },
      {
        "nombre": "Martial Prowess",
        "nivel": 3,
        "costeCE": null,
        "accion": "Acción adicional",
        "alcance": null,
        "texto": "En el nivel 3, tu falta de técnica innata te ha llevado a compensarla con pura destreza marcial. Una vez por ronda puedes usar una de las siguientes habilidades:\nPatada Manji: como parte de un golpe sin armas, dejas caer las rodillas y giras el cuerpo hacia abajo para asestar una patada descomunal en la cara del oponente. Al impactar, este debe hacer una salvación de Constitución (CD 8 + tu bonificador de competencia + tu modificador de Fuerza o Destreza). Si falla, la criatura queda aturdida hasta el comienzo de su siguiente turno y recibe el doble de daño contundente del ataque.\nUno-Dos: como acción adicional, encadenas un combo de uno-dos. Haz dos ataques sin armas. La primera tirada de daño no suma tu modificador de característica, pero si impacta, el segundo ataque obtiene ventaja. El segundo ataque suma el triple de tu modificador de Fuerza o Destreza a la tirada de daño si ambos ataques impactan.\nFinta: adoptas una postura defensiva. Realizas la acción de Esquivar como reacción.",
        "etiqueta": "Destreza Marcial"
      },
      {
        "nombre": "Extreme Divergent Flow",
        "nivel": 6,
        "costeCE": null,
        "accion": null,
        "alcance": null,
        "texto": "Al alcanzar el nivel 6 has ganado una mejor manipulación de tu ataque de puño divergente. Ahora puedes usar Flujo Divergente en dos ataques distintos en tu turno. Cuando una criatura recibe daño de tu Flujo Divergente, debe hacer una salvación de Constitución. Si falla, queda desorientada: su siguiente ataque se hace con desventaja, o las criaturas tienen ventaja en la siguiente salvación que esa criatura les fuerce a hacer.",
        "etiqueta": "Flujo Divergente Extremo"
      },
      {
        "nombre": "Stance of the Sparks",
        "nivel": 11,
        "costeCE": null,
        "accion": "Acción",
        "alcance": null,
        "texto": "A partir del nivel 11, como acción, te agachas colocando el puño sobre la palma. Mientras estés en esta postura tu movimiento es 0 y solo puedes hacer un ataque en tu siguiente turno. Ese ataque te permite tirar para conseguir un flash negro aunque no sea un golpe crítico. Todas las tiradas para el flash negro las haces con ventaja.",
        "etiqueta": "Postura de las Chispas"
      },
      {
        "nombre": "Chosen by the Sparks",
        "nivel": 18,
        "costeCE": null,
        "accion": null,
        "alcance": null,
        "texto": "Por fin, en el nivel 18, ya no necesitas tirar para el flash negro tras un golpe crítico o al usar Postura de las Chispas: siempre consigues un flash negro.",
        "etiqueta": "Elegido por las Chispas"
      }
    ],
    "etiqueta": "Puño Divergente"
  },
  {
    "clave": "earth-manipulation",
    "nombre": "Earth Manipulation",
    "descripcion": "Una técnica sencilla pero poderosa que te permite moldear la roca a tu antojo.",
    "dominio": {
      "nombre": "Trichiliocosm",
      "nivel": 18,
      "texto": "En el nivel 18 has aprendido a expandir tu dominio. En iniciativa 20, todas las criaturas que elijas dentro de él reciben 6d12 de daño contundente y quedan apresadas por la piedra en movimiento hasta el comienzo de su siguiente turno.\nPuedes gastar una acción para cambiar el entorno de tu dominio:\nPuedes crear un abismo de 20 pies de radio y 1d10 × 10 pies de profundidad, haciendo que las criaturas caigan y reciban daño por caída.\nPuedes crear una torre de piedra de 100 pies de altura (como si lanzaras la Torre de Galdur con 10 plantas).\nPuedes crear 100 pies de terreno difícil en un área que puedas ver. Una criatura que se mueva por ella recibe 2d4 de daño perforante por cada 5 pies recorridos.",
      "costeCE": 20,
      "etiqueta": "Trichiliocosmos"
    },
    "rasgos": [
      {
        "nombre": "Excavation",
        "nivel": 1,
        "costeCE": 1,
        "accion": "Acción",
        "alcance": "30 pies",
        "texto": "A partir del nivel 1, tu técnica te permite moldear la piedra con tu energía maldita. Como acción por 1 punto de energía maldita, puedes dar forma a la piedra a tu alrededor para crear cubos de piedra de 5 pies a 30 pies o menos. Puedes crear varios cubos hasta tu modificador de EM (deben estar conectados) con la misma acción, gastando 1 EM por cada uno. Cada cubo tiene una CA igual a tu CD de energía maldita y puntos de golpe iguales a 5 veces tu modificador de EM.\nPuedes mover a una criatura usando estos cubos. Al crearlos en el área de una criatura, puedes intentar desplazarla a un espacio a 5 pies o menos. La criatura debe hacer una salvación de Destreza y es empujada si falla. Si creas varios cubos con la misma acción, una criatura que falle la salvación es empujada hasta el extremo de los cubos conectados.",
        "etiqueta": "Excavación"
      },
      {
        "nombre": "Sculpted Earth",
        "nivel": 3,
        "costeCE": 1,
        "accion": "Acción",
        "alcance": "30 pies",
        "texto": "En el nivel 3 obtienes nuevas formas de manipular la tierra a tu alrededor.\nDescarga de Roca. Como acción, puedes gastar 1 EM para imbuir tu energía maldita en una roca y lanzarla contra un objetivo a 30 pies o menos. Puedes usar tu modificador de EM o de Fuerza para la tirada de ataque y daño. Al impactar infliges 1d12 de daño contundente (puedes gastar 1 EM adicional para que sea necrótico). Si tienes el rasgo Ataque Extra, puedes sustituir uno de tus ataques de esta forma.\nArmadura de Tierra. Como acción adicional, puedes gastar EM hasta tu bonificador de competencia para protegerte con tierra. Durante 1 minuto obtienes un bonificador a tu CA igual a la energía maldita gastada.\nTemblor. Como acción, puedes gastar 3 puntos de energía maldita para golpear el suelo. Las criaturas en un radio de 20 pies a tu alrededor deben hacer una salvación de Destreza. Si fallan, reciben 3d10 de daño contundente y caen derribadas. Si tienen éxito, reciben la mitad y no caen. Las estructuras fallan automáticamente y reciben daño máximo. Aumenta a 4d10 en el nivel 6, 5d10 en el nivel 11 y 6d10 en el nivel 18.",
        "etiqueta": "Tierra Esculpida"
      },
      {
        "nombre": "Wall of Stone",
        "nivel": 6,
        "costeCE": 4,
        "accion": "Acción",
        "alcance": "60 pies",
        "texto": "En el nivel 6 has aprendido a crear constructos a gran escala. Como acción por 4 puntos de energía maldita, creas un muro de piedra formado por diez paneles de 10 × 10 pies y una pulgada de grosor. Cada panel debe tocar al menos otro panel. El muro tiene una CA igual a tu CD de energía maldita y puntos de golpe iguales a 10 veces tu modificador de EM.\nPuedes gastar 1 EM como acción adicional para mover los paneles conectados situados a 60 pies o menos de ti hasta 30 pies en la dirección que elijas, siempre en contacto con el suelo. Si ese movimiento desplazaría a una criatura, esta debe hacer una salvación de Destreza o ser empujada por el muro.",
        "etiqueta": "Muro de Piedra"
      },
      {
        "nombre": "Stone Arms",
        "nivel": 11,
        "costeCE": 5,
        "accion": "Acción",
        "alcance": "60 pies",
        "texto": "En el nivel 11 has aprendido una nueva forma de usar la piedra que manipulas: ahora puedes crear dos grandes brazos capaces de atrapar a un objetivo. Como acción por 5 puntos de energía maldita, puedes forzar a un objetivo a 60 pies o menos a hacer una salvación de Destreza. Si falla, queda encajado entre los brazos, recibe 6d12 de daño contundente y queda apresado entre las manos hasta el comienzo de tu siguiente turno. Si tiene éxito, no queda apresado y recibe la mitad del daño.\nTambién puedes mantener las manos activas gastando 1 EM al comienzo de tus turnos. Cada turno que las tengas activas puedes usar una acción para aplastar a una criatura apresada, forzándola a hacer una salvación de Fuerza. Si falla recibe otros 4d12 de daño contundente, o la mitad si tiene éxito. Una criatura puede usar su acción para hacer una prueba de Atletismo o Acrobacias contra tu CD de Energía Maldita y escapar si tiene éxito. Mientras mantienes los brazos de piedra, estos tienen CA 18 y PG iguales a tus puntos de golpe máximos, y debes mantener la concentración.",
        "etiqueta": "Brazos de Piedra"
      }
    ],
    "etiqueta": "Manipulación de la Tierra"
  },
  {
    "clave": "eight-heads",
    "nombre": "Eight Heads",
    "descripcion": "Uno de tus antepasados devoró a Yamata no Orochi, la serpiente de ocho cabezas, y creó así una técnica hereditaria con su poder.",
    "dominio": {
      "nombre": "Ama ga Fuchi",
      "nivel": 18,
      "texto": "Por fin, en el nivel 18, has construido un dominio impregnado de tu técnica. Adopta la forma de unos humedales cubiertos de hierba. En iniciativa 20, Yamata no Orochi se forma desde la tierra. Ese shikigami no realiza acciones ni tiene turno en la iniciativa: es una encarnación falsa que solo existe dentro de tu dominio y que contiene la mente encadenada del Yamata no Orochi original.\nEn iniciativa 20, después de que Yamata no Orochi se haya formado, tira 1d8. Ese número de criaturas que elijas dentro del dominio sufren su mordisco. El shikigami desaparece cuando termina tu dominio.",
      "costeCE": 20,
      "etiqueta": "Ama ga Fuchi"
    },
    "rasgos": [
      {
        "nombre": "Eight Lives",
        "nivel": 1,
        "costeCE": 1,
        "accion": null,
        "alcance": null,
        "texto": "A partir del nivel 1 tienes la capacidad de volver a la vida tras morir, hasta 8 veces. Cuando caes a 0 puntos de golpe o mueres de golpe, puedes gastar 1 EM para volver a la vida con la mitad de tus puntos de golpe máximos, y se eliminan las condiciones perjudiciales salvo el agotamiento. Tienes 8 vidas y puedes gastar una de esta forma tres veces por descanso largo. Pasan a cuatro en el nivel 3 y a ocho en el nivel 6. Recuperas una vida gastada al cabo de ocho días.",
        "etiqueta": "Ocho Vidas"
      },
      {
        "nombre": "Collective Will",
        "nivel": 3,
        "costeCE": 1,
        "accion": null,
        "alcance": null,
        "texto": "En el nivel 3, cuando hagas una prueba de característica o salvación de Inteligencia, Sabiduría o Carisma, puedes gastar 1 punto de energía maldita para repetir la tirada, y debes usar el nuevo resultado. Puedes usar este rasgo hasta 8 veces por descanso largo.",
        "etiqueta": "Voluntad Colectiva"
      },
      {
        "nombre": "Fangs of Orochi",
        "nivel": 6,
        "costeCE": null,
        "accion": "Acción",
        "alcance": "10 pies",
        "texto": "En el nivel 6, como acción, puedes gastar hasta 8 puntos de energía maldita para invocar el mismo número de colmillos de las fauces de Yamata no Orochi como shikigami. Aparecen en espacios desocupados que elijas a 10 pies o menos de ti.\nPuedes ordenar a cualquier colmillo invocado como acción adicional. Estos colmillos desaparecen si quedas inconsciente. Sus puntos de golpe aumentan a 20 en el nivel 11.",
        "etiqueta": "Colmillos de Orochi"
      },
      {
        "nombre": "Maximum: Sacrifice",
        "nivel": 11,
        "costeCE": 6,
        "accion": "Acción",
        "alcance": null,
        "texto": "En el nivel 11, cuando tengas al menos 3 Colmillos de Orochi invocados, puedes ordenarles como acción por 6 puntos de energía maldita que se muevan hasta 40 pies, rodeen a una criatura y se claven en el suelo en un área desocupada. Se forma una barrera que conecta los colmillos como un cilindro con forma de trigrama, atrapando a quien esté dentro.\nLa barrera mide 20 pies de alto y puede tener un diámetro máximo de 15 pies. Tiene CA 20 y sus puntos de golpe son la suma de los de todos los Colmillos de Orochi usados para crearla. Una criatura atrapada debe hacer una salvación de energía maldita al comienzo de sus turnos, recibiendo 10d4 de daño necrótico si falla o la mitad si tiene éxito.\nSi ese daño reduce a un humanoide a 0 puntos de golpe, la criatura muere y tú recuperas una vida. Tras recuperar una vida así, no puedes volver a hacerlo durante 1 semana.",
        "etiqueta": "Máximo: Sacrificio"
      }
    ],
    "etiqueta": "Ocho Cabezas"
  },
  {
    "clave": "esoteric-art",
    "nombre": "Esoteric Art",
    "descripcion": "Naciste con la capacidad de crear pinturas malditas que conducen a subespacios únicos.",
    "dominio": {
      "nombre": "Magnum Opus",
      "nivel": 18,
      "texto": "En el nivel 18 has aprendido a expandir tu dominio. Su interior cuenta como el subespacio de tu pintura: se expande hasta el mismo tamaño que tu subespacio y sigue las mismas reglas, salvo que tus Shikigamis de Tinta y tus Trampas están imbuidos con tu acierto garantizado. En iniciativa 20 se producen dos efectos distintos de Lienzo de Empaste que elijas (si eliges Shikigami de Tinta, sigue costando Energía Maldita).",
      "costeCE": 20,
      "etiqueta": "Obra Maestra"
    },
    "rasgos": [
      {
        "nombre": "Cursed Painting",
        "nivel": 1,
        "costeCE": 1,
        "accion": "Acción",
        "alcance": "30 pies",
        "texto": "A partir del nivel 1 puedes gastar 1 punto de energía maldita para crear una pintura de tinta maldita bajo una criatura de tamaño Mediano o menor a 30 pies o menos, forzándola a hacer una salvación de Destreza. Si falla, es absorbida hacia la pintura. Esta adopta la forma de un subespacio vacío de 30 pies en escala de grises. Puedes cambiar el color o crear ilustraciones sencillas dentro del subespacio como acción. Puedes entrar, salir, meter o sacar un objeto del subespacio de tus pinturas como acción libre una vez por turno sin gastar energía maldita. Tu subespacio pasa a 120 pies en el nivel 3, 600 pies en el nivel 6 y 1200 pies en el nivel 11.\nAl comienzo de tu turno debes gastar 1 EM para mantener dentro de una pintura a cualquier criatura (incluido tú). Si no, reaparecen en el punto donde desaparecieron.\nPuedes usar un voto vinculante para eliminar ese coste colocando un método de escape. Eso crea una Pintura de Salida en un lugar aleatorio pero accesible del subespacio que permite a una criatura salir de la pintura y reaparecer en el espacio donde desapareció.\nPuedes tener tantos subespacios como tu modificador de EM, pero si tienes criaturas en pinturas distintas debes gastar 1 punto de energía maldita por cada subespacio al comienzo de tu turno. En el nivel 11 pasa a ser el doble de tu modificador de EM en pinturas.\nComo alternativa, puedes pintar una pintura física e imbuirla con hasta 3 puntos de energía maldita durante su creación, empleando 1 hora de pintura por cada punto. Una criatura que se acerque a 5 pies o menos y pueda ver la pintura debe hacer una salvación de Destreza y es absorbida si falla. Una pintura imbuida así mantiene atrapada a la criatura durante 3 rondas. Al subespacio de esa pintura solo se puede acceder a través de la pintura física.\nEn el nivel 3 puedes gastar energía maldita adicional hasta tu modificador de Energía Maldita para imbuir la pintura con más poder y aumentar el tiempo de pintado. Pasa al doble de tu modificador de EM en el nivel 11. Eso permite que la pintura mantenga atrapada a una criatura no voluntaria una ronda más por cada punto de energía maldita gastado. También puedes usar esta pintura para guardar objetos, pero cuenta igualmente para el número de pinturas que puedes tener a la vez.\nEn el nivel 6 puedes hacer que la pintura gaste la energía maldita imbuida para usar Oleada de Tinta contra una criatura que se acerque a 5 pies o menos de ella.",
        "etiqueta": "Pintura Maldita"
      },
      {
        "nombre": "Impasto Canvas",
        "nivel": 3,
        "costeCE": null,
        "accion": "Acción",
        "alcance": "15 pies",
        "texto": "En el nivel 3 obtienes la capacidad de cambiar el contenido de una de tus pinturas de las siguientes formas mientras estés dentro de ella:\nShikigami de Tinta. Como acción, puedes gastar hasta tu modificador de Energía Maldita para crear un Lobo de Tinta por cada punto gastado. Cada lobo aparece en un espacio desocupado que puedas ver dentro de tu pintura y actúa en tu iniciativa. Los lobos obedecen tus órdenes verbales (no requiere acción).\nCambio de Salida. Mueves la Pintura de Salida hasta 80 pies como acción.\nTerreno Difícil. Como acción, creas un área de terreno difícil de 15 pies de radio en cualquier punto de tu pintura. El terreno dura hasta que termine la pintura o hasta que vuelvas a usar este rasgo.\nGeneración de Estructuras. Como acción, creas una estructura de tinta maldita en cualquier punto de tu pintura. Debe caber por completo en un cubo de 30 pies y puede ser cualquier estructura corriente que elijas: muros, plataformas, torres, puentes o edificios.\nLa CA de la estructura es igual a tu CD de salvación de EM y cada sección de 5 × 5 pies tiene puntos de golpe iguales a 5 × tu bonificador de competencia.\nSi cae a 0 puntos de golpe, se disuelve en tinta y desaparece. Las criaturas que estén encima al destruirse caen o se ven afectadas a criterio del DM. Puedes crear, destruir o sustituir una estructura mientras estés dentro de la pintura.\nCreación de Trampas. Como acción, creas una trampa a tu elección en un cuadrado desocupado de 5 pies en cualquier punto de tu pintura. La trampa dura hasta que se dispare o hasta que termine la pintura. Una criatura puede detectarla con una prueba de Inteligencia (Investigación) o Sabiduría (Percepción) contra tu CD de salvación de Energía Maldita. Todas las trampas usan tu CD de salvación de EM:\nTrampa de Foso. Cuando una criatura entra en el espacio con la trampa, debe superar una salvación de Destreza o caer 20 pies al foso, recibiendo 2d6 de daño contundente y quedando derribada.\nTrampa de Púas. Cuando una criatura entra en el espacio con la trampa, debe superar una salvación de Destreza o caer 10 pies al foso, recibiendo 2d10 de daño perforante y quedando derribada.\nTrampa de Lazo. Cuando una criatura entra en el espacio con la trampa, debe superar una salvación de Destreza o quedar apresada. Una criatura puede usar su acción para hacer una prueba de Fuerza (Atletismo) o Destreza (Acrobacias) y liberar al objetivo si tiene éxito.\nTrampa de Roca Rodante. Al activarse, una roca formada de tinta rueda en una línea de 5 pies de ancho y 30 de largo desde el espacio de la trampa en la dirección que elijas. Cada criatura en la línea debe hacer una salvación de Destreza, recibiendo 4d10 de daño contundente y quedando derribada si falla, o la mitad del daño sin derribo si tiene éxito.",
        "etiqueta": "Lienzo de Empaste"
      },
      {
        "nombre": "Sgraffito",
        "nivel": 6,
        "costeCE": null,
        "accion": "Acción adicional",
        "alcance": null,
        "texto": "En el nivel 6 has mejorado tu técnica. Ahora puedes manipular tu pintura como acción adicional y obtienes las siguientes mejoras y opciones:\nShikigami de Tinta. Puedes invocar nuevos tipos de shikigami:\nLobo de Tinta Mayor (2 EM)",
        "etiqueta": "Esgrafiado"
      },
      {
        "nombre": "Ink Crow (3 CE)",
        "nivel": 11,
        "costeCE": 2,
        "accion": "Acción",
        "alcance": "30 pies",
        "texto": "Cuervo de Tinta (3 EM).\nCambio de Salida. Trasladas la Pintura de Salida a una nueva ubicación accesible aleatoria del subespacio.\nTerreno Difícil. Ahora puedes crear un área de terreno difícil de 30 pies de radio en cualquier punto de tu pintura.\nGeneración de Estructuras. Cada sección de 5 × 5 pies de una estructura que crees tiene ahora puntos de golpe iguales a 10 × tu bonificador de competencia.\nCreación de Trampas. Tus trampas infligen ahora 2 dados de daño adicionales. Aumenta a 4 dados adicionales en el nivel 11.\nOleada de Tinta. Como acción por 2 puntos de energía maldita, creas un cono de 30 pies que parte de ti o de un Shikigami de Tinta. Una criatura dentro del cono debe hacer una salvación de Constitución, recibiendo tantos d6 de daño necrótico como tu bonificador de competencia y quedando cegada hasta el final de su siguiente turno si falla. (También puede usarse fuera de tu subespacio).\nMarcos más Grandes. Ahora puedes usar Pintura Maldita sobre criaturas de tamaño Grande o menor. Pasa a Enorme en el nivel 11.",
        "etiqueta": "Cuervo de Tinta (3 EM)"
      },
      {
        "nombre": "Panoramic Composition",
        "nivel": 11,
        "costeCE": null,
        "accion": "Acción",
        "alcance": "60 pies",
        "texto": "En el nivel 11, como acción, puedes gastar energía maldita hasta el doble de tu modificador de EM, forzando a ese número de criaturas a 60 pies o menos a hacer una salvación de Destreza. Si fallan, son absorbidas hacia tus pinturas malditas.",
        "etiqueta": "Composición Panorámica"
      }
    ],
    "etiqueta": "Arte Esotérico"
  },
  {
    "clave": "explosive-flesh",
    "nombre": "Explosive Flesh",
    "descripcion": "Puedes convertir tu cuerpo en una bomba mortal.",
    "dominio": {
      "nombre": "True Art",
      "nivel": 18,
      "texto": "En el nivel 18 has dominado tu técnica, lo que te permite expandir tu dominio. Puedes detonar cualquiera de tus partes del cuerpo sin coste de EM. En iniciativa 20, puedes elegir un miembro (brazo o pierna) de una criatura dentro de tu dominio y detonarlo.",
      "costeCE": 20,
      "etiqueta": "Arte Verdadero"
    },
    "rasgos": [
      {
        "nombre": "Self-Destruction",
        "nivel": 1,
        "costeCE": null,
        "accion": null,
        "alcance": null,
        "texto": "A partir del nivel 1 puedes convertir cualquier parte de ti en una bomba letal. Gastas energía maldita para desprenderte de partes de tu cuerpo y lanzarlas. La parte se desprende según se describe abajo; lanzarla cuesta una acción:\nAtaque — Coste — Acción — Efecto\nDiminuta (diente, dedo, pelo) — 1 EM + mod. CON en PG",
        "etiqueta": "Autodestrucción"
      },
      {
        "nombre": "Free action",
        "nivel": null,
        "costeCE": null,
        "accion": null,
        "alcance": "120 pies",
        "texto": "Acción libre.\nLanzas la parte del cuerpo a un punto a 120 pies o menos. Las criaturas a 5 pies o menos hacen una salvación de Destreza. Si fallan, reciben Xd6 de daño de fuerza; si tienen éxito, la mitad.\nPequeña (orejas, nariz) — 2 EM + mod. CON × la mitad de tu nivel en PG",
        "etiqueta": "Acción libre"
      },
      {
        "nombre": "Bonus action",
        "nivel": null,
        "costeCE": null,
        "accion": null,
        "alcance": "100 pies",
        "texto": "Acción adicional.\nLanzas la parte del cuerpo a un punto a 100 pies o menos. Las criaturas a 10 pies o menos hacen una salvación de Destreza. Si fallan, reciben Xd8 de daño de fuerza y quedan derribadas; si tienen éxito, la mitad.\nMediana (manos, pies) — 4 EM + mod. CON × tu nivel en PG",
        "etiqueta": "Acción adicional"
      },
      {
        "nombre": "Action",
        "nivel": null,
        "costeCE": null,
        "accion": null,
        "alcance": "80 pies",
        "texto": "Acción.\nLanzas la parte del cuerpo a un punto a 80 pies o menos. Las criaturas a 15 pies o menos hacen una salvación de Destreza. Si fallan, reciben Xd10 de daño de fuerza y quedan derribadas; si tienen éxito, la mitad.\nGrande (brazos, piernas) — 6 EM + mod. CON × tu nivel en PG",
        "etiqueta": "Acción"
      },
      {
        "nombre": "Full Turn Action",
        "nivel": null,
        "costeCE": null,
        "accion": null,
        "alcance": "60 pies",
        "texto": "Acción de turno completo.\nLanzas la parte del cuerpo a un punto a 60 pies o menos. Las criaturas a 20 pies o menos hacen una salvación de Destreza. Si fallan, reciben Xd12 de daño de fuerza y quedan derribadas; si tienen éxito, la mitad.\nDespués de usar un miembro o parte del cuerpo en una explosión, se considera desprendido (el modificador de CON se trata como mínimo 1).\nLa X es tu modificador de EM. El daño de esta técnica inflige el doble a objetos y estructuras.",
        "etiqueta": "Acción de turno completo"
      },
      {
        "nombre": "Faster Throws",
        "nivel": 3,
        "costeCE": null,
        "accion": "Acción",
        "alcance": null,
        "texto": "En el nivel 3 has ganado experiencia con tu técnica y ya puedes lanzar tus bombas más rápido. Ahora puedes lanzar una parte del cuerpo como acción o acción adicional.",
        "etiqueta": "Lanzamientos más Rápidos"
      },
      {
        "nombre": "Guerilla Tactics",
        "nivel": 6,
        "costeCE": null,
        "accion": "Reacción",
        "alcance": null,
        "texto": "En el nivel 6, la práctica con tus explosiones te permite provocarlas al instante. Ahora puedes hacer estallar al momento una de tus partes del cuerpo por el coste normal, como reacción a recibir o impactar con un ataque cuerpo a cuerpo, ya que la parte explota sobre tu propio cuerpo. Todas las criaturas hacen la salvación de Destreza con desventaja salvo que su Percepción pasiva sea superior a tu CD de energía maldita.",
        "etiqueta": "Tácticas de Guerrilla"
      },
      {
        "nombre": "Stronger Explosions",
        "nivel": 11,
        "costeCE": null,
        "accion": null,
        "alcance": null,
        "texto": "En el nivel 11, con el uso intensivo de tu técnica, tus explosiones se han vuelto más letales. Cuando una criatura falla la salvación de tus explosiones, queda ensordecida durante 1 minuto. Puede hacer una salvación de Constitución al comienzo de sus turnos para terminar la condición antes. Además, tus explosiones infligen el triple de daño a objetos y estructuras y su radio aumenta 5 pies.\nEn el nivel 18, la criatura también queda cegada.",
        "etiqueta": "Explosiones más Potentes"
      }
    ],
    "etiqueta": "Carne Explosiva"
  },
  {
    "clave": "fa-jin",
    "nombre": "Fa Jin",
    "descripcion": "Puedes almacenar y liberar energía cinética mediante tu técnica maldita.",
    "dominio": {
      "nombre": "Hall of Divine Bagua",
      "nivel": 18,
      "texto": "En el nivel 18 has aprendido tu dominio. Dentro de él tienes cargas Jin ilimitadas y, en iniciativa 20, todas las criaturas de tu dominio ganan una carga Jin negativa permanente que les hace infligir 1d6 menos de daño en su siguiente ataque o técnica por cada carga. Estas cargas desaparecen cuando termina tu dominio.",
      "costeCE": 20,
      "etiqueta": "Salón del Bagua Divino"
    },
    "rasgos": [
      {
        "nombre": "Store and Release",
        "nivel": 1,
        "costeCE": 1,
        "accion": null,
        "alcance": null,
        "etiqueta": "Almacenar y Liberar",
        "texto": "A partir del nivel 1 puedes almacenar y liberar energía. Cuando fallas un ataque cuerpo a cuerpo, obtienes una carga Jin. Puedes tener tantas cargas Jin como tu bonificador de competencia + tu nivel.\nPuedes gastar una carga Jin o 1 punto de Energía Maldita para obtener +2 a una tirada de ataque cuerpo a cuerpo o de energía maldita, o para infligir un dado de daño adicional, por cada carga gastada.\nDebes declarar cuántas cargas Jin usas antes de hacer el ataque o usar la técnica, y puedes usar a la vez tantas como tu bonificador de competencia. Si fallas, desperdicias las cargas. Pierdes todas las cargas Jin sin usar con un descanso largo."
      },
      {
        "nombre": "Instantaneous Movement",
        "nivel": 3,
        "costeCE": 1,
        "accion": null,
        "alcance": null,
        "etiqueta": "Movimiento Instantáneo",
        "texto": "En el nivel 3 usas tu Fa Jin con más flexibilidad. Al comienzo de tu turno puedes renunciar a tu movimiento o gastar 1 punto de energía maldita para obtener una carga Jin. Ahora también puedes usar una carga Jin para aumentar tu velocidad de movimiento 10 pies y triplicar tu distancia de salto hasta el final de tu turno, o para moverte al instante 10 pies por carga en cualquier dirección, como reacción y sin provocar ataques de oportunidad."
      },
      {
        "nombre": "Fist of Explosive Power",
        "nivel": 6,
        "costeCE": 3,
        "accion": "Acción",
        "alcance": null,
        "texto": "En el nivel 6 has aprendido a usar tu energía maldita para amplificar tu Fa Jin. Puedes gastar 3 puntos de energía maldita como acción para lanzar una descarga de aire comprimido usando cargas Jin, con efectos distintos según cómo ataques.\nAtaque — Efecto\nSin armas o contundente — Cono de 15 pies, salvación de Constitución, 2d6 de daño contundente por carga Jin, derribado si falla.\nCortante o perforante — Línea de 30 pies, salvación de Destreza, 2d10 de daño cortante por carga Jin.",
        "etiqueta": "Puño de Poder Explosivo"
      },
      {
        "nombre": "Maximize Potential Energy",
        "nivel": 11,
        "costeCE": null,
        "accion": "Acción",
        "alcance": null,
        "texto": "En el nivel 11 no solo has aprendido a evitar desperdiciar la energía almacenada, sino a usarla con más eficacia, lo que te otorga los siguientes beneficios:\nCuando gastas cargas Jin para potenciar un ataque y fallas, puedes conservar tantas cargas Jin como tu modificador de Energía Maldita en lugar de perderlas.\nCuando gastas al menos 3 cargas Jin en Poder Explosivo, puedes aumentar el alcance de tu descarga de aire comprimido en 30 pies, y esta pasa a infligir daño de trueno.\nCuando gastas EM para obtener una carga Jin, ahora obtienes 2 cargas por cada punto gastado.\nComo acción mientras tocas a una criatura, puedes cederle tantas cargas Jin tuyas como tu modificador de EM.",
        "etiqueta": "Maximizar la Energía Potencial"
      }
    ],
    "etiqueta": "Fa Jin"
  },
  {
    "clave": "faceless-god",
    "nombre": "Faceless God",
    "descripcion": "Basta con una mirada en tu dirección para que la corrupción mental empiece a extenderse.",
    "dominio": {
      "nombre": "Theia Mania",
      "nivel": 18,
      "texto": "Por fin, en el nivel 18, has aprendido a expandir tu dominio. En iniciativa 20, todas las criaturas que elijas dentro de tu dominio ganan un 5 % de Corrupción Mental. Mientras estén en él, las criaturas sufren −1 a todas las tiradas por cada 10 % de Corrupción Mental que tengan.",
      "costeCE": 20,
      "etiqueta": "Theia Mania"
    },
    "rasgos": [
      {
        "nombre": "Madness Inducement",
        "nivel": 1,
        "costeCE": 3,
        "accion": "Acción",
        "alcance": "60 pies",
        "texto": "A partir del nivel 1, con solo mirarte se desencadena poco a poco una corrupción mental. Como acción por 3 puntos de energía maldita, puedes activar tu técnica durante 1 minuto haciendo que la locura se extienda a todo el mundo a tu alrededor. Si una criatura termina su turno a 60 pies o menos de ti y puede verte, su Corrupción Mental aumenta un 5 %. Puedes elegir a varias criaturas para que sean inmunes a este efecto al activar la técnica.\nCorrupción — Efecto\n10 % — −1 a la CA\n20 % — −1 a las salvaciones\n25 % — Tira 1d10\n30 % — −4 a la Percepción pasiva\n40 % — −2 a la CA y a las salvaciones\n50 % — Tira 1d6, no puede mantener la Concentración\n60 % — Desventaja en las pruebas de habilidad\n70 % — Encantada por ti\n75 % — Tira 1d4\n80 % — −4 a la CA y a las salvaciones\n90 % — Dirección aleatoria\n100 % —",
        "etiqueta": "Inducción a la Locura"
      },
      {
        "nombre": "Can’t talk, only scream",
        "nivel": null,
        "costeCE": null,
        "accion": null,
        "alcance": null,
        "texto": "No puede hablar, solo gritar.\nParanoia y Locura. Cuando una criatura alcanza el 25 % de Corrupción Mental, empieza a ver a todas las criaturas como monstruos sin rostro y debe tirar 1d10 al comienzo de su turno. Con un resultado de 1-2, el objetivo emplea su acción en atacar a la criatura más cercana. Una criatura solo puede tener hasta un 25 % de Corrupción Mental a la vez.\nEliminar la Locura. La Corrupción Mental persiste incluso después de desactivar tu técnica. Una criatura sin línea de visión hacia ti puede hacer una salvación de Sabiduría para reducir la Corrupción Mental un 5 %, y repetir la salvación al comienzo de su turno. Si una criatura tiene más de un 25 % de corrupción, no puede bajar del 25 %, porque la locura arraiga más hondo en su mente. Como parte de un descanso largo puede intentar una salvación de Sabiduría para limpiar su mente: si tiene éxito, puede volver a hacer salvaciones para reducir la locura con normalidad hasta el siguiente tramo del 25 %, momento en el que necesitará otro descanso largo para repetir la salvación y continuar el proceso.",
        "etiqueta": "No puede hablar, solo gritar"
      },
      {
        "nombre": "Madness Enhancement",
        "nivel": 3,
        "costeCE": null,
        "accion": null,
        "alcance": null,
        "texto": "En el nivel 3 aprendes a inyectar locura directamente en una criatura. Una vez por turno, cuando impactas a una criatura con un ataque cuerpo a cuerpo mientras tu técnica está activa, su Corrupción Mental aumenta un 5 %. Puedes gastar energía maldita adicional hasta tu bonificador de competencia al impactar para aumentar la Corrupción Mental un 5 % por cada punto gastado.",
        "etiqueta": "Potenciación de la Locura"
      },
      {
        "nombre": "Obsession and Insanity",
        "nivel": 6,
        "costeCE": null,
        "accion": null,
        "alcance": null,
        "texto": "En el nivel 6, el porcentaje de Corrupción Mental que puedes imponer a una criatura aumenta al 50 %, y sube otro 25 % en los niveles 11 y 18. El tamaño del dado de Paranoia y Locura disminuye con cada incremento del 25 % y, al 100 %, sucede automáticamente. Al 90 % caes tú también más hondo en la locura y debes hacer una salvación de Sabiduría al comienzo de tu turno, moviéndote en una dirección aleatoria si fallas.",
        "etiqueta": "Obsesión y Demencia"
      },
      {
        "nombre": "Maximum: Rumination",
        "nivel": 11,
        "costeCE": 6,
        "accion": "Acción",
        "alcance": "30 pies",
        "texto": "En el nivel 11 puedes gastar 6 puntos de energía maldita como acción para elegir como objetivo a una criatura a 30 pies o menos que puedas ver y que esté afectada por tu locura. El objetivo debe hacer una salvación de Inteligencia o recibir 1d10 de daño psíquico por cada 10 % de Corrupción Mental que tenga en ese momento.\nUna criatura con más del 50 % de Corrupción Mental hace esta salvación con desventaja.",
        "etiqueta": "Máximo: Rumiación"
      }
    ],
    "etiqueta": "Dios sin Rostro"
  },
  {
    "clave": "fate",
    "nombre": "Fate",
    "descripcion": "La rueda del destino es tuya y solo tuya para hacerla girar.",
    "dominio": {
      "nombre": "Road of Karma",
      "nivel": 18,
      "texto": "Por fin, en el nivel 18, has aprendido a expandir tu dominio. En iniciativa 20 eliges a una criatura dentro de él como tu Enemigo Predestinado. Mientras esté dentro de tu dominio, todos tus ataques contra ella quedan imbuidos con tu acierto garantizado. Puedes cambiar de Enemigo Predestinado a otra criatura del dominio en iniciativa 20.\nAdemás, tus rasgos de técnica innata consideran todo el dominio como dentro de su alcance y puedes ignorar el requisito de Contacto de los Destinos.",
      "costeCE": 20,
      "etiqueta": "Camino del Karma"
    },
    "rasgos": [
      {
        "nombre": "Fate Manipulation",
        "nivel": 1,
        "costeCE": 2,
        "accion": "Acción",
        "alcance": "30 pies",
        "texto": "A partir del nivel 1 puedes entrelazar hilos del destino. Como acción por 2 puntos de energía maldita, atas a dos criaturas a 30 pies o menos de ti con un hilo rojo invisible durante 1 minuto. Si un Destino requiere Contacto, debes tocar a ambos objetivos, aunque no necesariamente a la vez. Eliges un Destino, +1 Destino por cada EM adicional hasta tu bonificador de competencia, que afecta a ambos mientras estén a 30 pies o menos el uno del otro:\nDestino — Efecto — Requisito\nVínculos — Los objetivos obtienen un bonificador de +2 a la CA. — N/A",
        "etiqueta": "Manipulación del Destino"
      },
      {
        "nombre": "Promised Time?",
        "nivel": null,
        "costeCE": null,
        "accion": null,
        "alcance": null,
        "texto": "¿Hora Prometida?\nAmbas criaturas tienen ventaja o desventaja en los ataques que se hagan entre sí. — N/A",
        "etiqueta": "¿Hora Prometida?"
      },
      {
        "nombre": "Mirrored",
        "nivel": null,
        "costeCE": null,
        "accion": null,
        "alcance": null,
        "texto": "Reflejado.\nSi uno de los objetivos saca un 20 o un 1 en su turno, la siguiente tirada del otro será la contraria. — N/A",
        "etiqueta": "Reflejado"
      },
      {
        "nombre": "Magnetic",
        "nivel": null,
        "costeCE": null,
        "accion": null,
        "alcance": "30 pies",
        "texto": "Magnético.\nSi los objetivos empiezan su turno a 30 pies o menos el uno del otro, son atraídos 10 pies. Si eso los deja a 5 pies o menos, quedan enredados y derribados (salvación de Fuerza para separarse). — Contacto",
        "etiqueta": "Magnético"
      },
      {
        "nombre": "Shared Strengths",
        "nivel": null,
        "costeCE": null,
        "accion": null,
        "alcance": null,
        "texto": "Fortalezas Compartidas.\nElige una resistencia, inmunidad, vulnerabilidad al daño o inmunidad a una condición de un objetivo. Ambos comparten esa fortaleza o debilidad. — Nivel 6",
        "etiqueta": "Fortalezas Compartidas"
      },
      {
        "nombre": "Linked Suffering",
        "nivel": null,
        "costeCE": null,
        "accion": null,
        "alcance": null,
        "texto": "Sufrimiento Vinculado.\nCuando uno de los objetivos vinculados recibe daño, recibe la mitad y la criatura vinculada recibe la otra mitad. — Nivel 6, Contacto",
        "etiqueta": "Sufrimiento Vinculado"
      },
      {
        "nombre": "Destined Death",
        "nivel": null,
        "costeCE": null,
        "accion": null,
        "alcance": null,
        "texto": "Muerte Predestinada.\nAmbos objetivos tienen ventaja o desventaja en las salvaciones que hagan el uno contra el otro. — Nivel 11,",
        "etiqueta": "Muerte Predestinada"
      },
      {
        "nombre": "Touch",
        "nivel": null,
        "costeCE": null,
        "accion": null,
        "alcance": null,
        "texto": "Contacto.\nUn efecto que dañe el alma puede cortar tu hilo y eliminar los efectos de tu técnica. Además, no puedes manipular el destino de una criatura que carezca por completo de energía maldita (por ejemplo, por una Restricción Celestial).",
        "etiqueta": "Contacto"
      },
      {
        "nombre": "Cursed Eyes of Fate",
        "nivel": 3,
        "costeCE": 1,
        "accion": "Acción adicional",
        "alcance": null,
        "texto": "En el nivel 3 aprendes que el destino no es sencillo: es lo que constituye todas las conexiones entre las personas y todo lo demás. Como acción adicional por 1 EM, al mirar a una criatura puedes concentrarte hasta ver los hilos rojos del destino que conectan a todos los seres vivos. Como parte de esa acción adicional puedes saber con quién conectan los hilos, si están a la vista, y el tipo de conexión: desde lazos familiares hasta admiración o sentimientos amorosos.\nComo alternativa, puedes leer el hilo del destino personal del objetivo para averiguar una de estas cosas:\nSus resistencias, inmunidades o vulnerabilidades al daño.\nSu CR o su nivel.\nSus puntos de golpe restantes.\nSu CA o un modificador de característica.\nSus emociones actuales.",
        "etiqueta": "Ojos Malditos del Destino"
      },
      {
        "nombre": "Strong Destiny",
        "nivel": 6,
        "costeCE": null,
        "accion": null,
        "alcance": null,
        "texto": "En el nivel 6 has aprendido a reforzar tus hilos del destino con energía maldita. Cuando aplicas un destino a unas criaturas, puedes aumentar la duración 1 minuto por cada punto de energía maldita adicional gastado. En el nivel 11, tu Manipulación del Destino dura 1 hora y puedes aumentar la duración 1 hora por cada punto adicional gastado.",
        "etiqueta": "Destino Firme"
      },
      {
        "nombre": "Karmic Entanglement",
        "nivel": 11,
        "costeCE": null,
        "accion": null,
        "alcance": null,
        "texto": "En el nivel 11 has aprendido a enredar de forma permanente a las personas en la red del destino. A lo largo de un periodo ininterrumpido de 8 horas, entrelazas de forma permanente los destinos de dos o más criaturas, que quedan predestinadas a encontrarse. Puedes ligarlo a algo profundamente singular de una de ellas, como una Técnica Heredada, los Seis Ojos o una constitución única como los Recipientes de Plasma Estelar, para que se transmita incluso tras la muerte de los objetivos. Solo puedes tener tantas criaturas con el destino entrelazado de forma permanente como tu bonificador de competencia (incluyéndote a ti).\nComo efecto secundario de tu técnica, tu destino ha quedado fijado: no puedes morir de vejez, pero sigues envejeciendo. Cada 500 años debes asimilarte con un humano genéticamente similar para reiniciar tu cuerpo y tu apariencia. De lo contrario, empiezas a evolucionar más allá de la humanidad y te asemejas cada vez más a un Espíritu Maldito.",
        "etiqueta": "Enredo Kármico"
      }
    ],
    "etiqueta": "Destino"
  },
  {
    "clave": "g-warstaff",
    "nombre": "G Warstaff",
    "descripcion": "Puedes conjurar una herramienta maldita con forma de bolígrafo que te permite ver el futuro.",
    "dominio": {
      "nombre": "Storyboard Dominion",
      "nivel": 18,
      "texto": "En el nivel 18 has dominado tu técnica, lo que te permite expandir tu dominio. Todas las criaturas de tu dominio cuentan como si tuvieran marcados 6 segundos y, en iniciativa 20, puedes ver 6 segundos del futuro de todas ellas.",
      "costeCE": 20,
      "etiqueta": "Dominio del Guion Gráfico"
    },
    "rasgos": [
      {
        "nombre": "Warstaff",
        "nivel": 1,
        "costeCE": 2,
        "accion": "Acción adicional",
        "alcance": null,
        "texto": "A partir del nivel 1 puedes invocar una herramienta maldita con forma de bolígrafo que te permite ver el futuro de tus oponentes. Como acción adicional por 2 puntos de energía maldita, creas una herramienta maldita con forma de bolígrafo sobredimensionado. Tiene las propiedades de alcance y a dos manos, y puedes usar tu modificador de EM para sus tiradas de ataque y daño. Al impactar inflige 1d4 + tu modificador de EM de daño perforante, cuenta como herramienta maldita de grado 4 y puede usarse con el dado de artes marciales. Puedes descartar el Bastón de Guerra a voluntad y solo puedes tener uno creado a la vez.\nCuando impactas a una criatura con el Bastón de Guerra G, cumples la condición de la tinta y adhieres una viñeta de manga al objetivo, pudiendo ver 1 segundo de su futuro. Impactar al mismo objetivo más veces añade 1 segundo más al total, con lo que obtienes los beneficios de los segundos anteriores y del actual. Como reacción o acción adicional por 1 punto de energía maldita, puedes volver a ver el futuro de esa criatura y obtener las siguientes previsiones hasta el comienzo de tu siguiente turno, según las marcas de la criatura. No puedes usarlo estando cegado.\nSegundos — Previsión",
        "etiqueta": "Bastón de Guerra"
      },
      {
        "nombre": "1 Second",
        "nivel": null,
        "costeCE": null,
        "accion": null,
        "alcance": null,
        "texto": "1 segundo.\nLas tiradas de ataque de la criatura contra ti se hacen con desventaja.\n2 segundos: tienes ventaja en las salvaciones provocadas por esa criatura.\n3 segundos: tienes ventaja en las tiradas de ataque contra esa criatura.",
        "etiqueta": "1 segundo"
      },
      {
        "nombre": "4 Seconds",
        "nivel": null,
        "costeCE": null,
        "accion": null,
        "alcance": null,
        "texto": "4 segundos.\nConoces las siguientes acciones de la criatura (el DM te lo dice al comienzo de su turno).",
        "etiqueta": "4 segundos"
      },
      {
        "nombre": "5 Seconds",
        "nivel": null,
        "costeCE": null,
        "accion": null,
        "alcance": null,
        "texto": "5 segundos.\nConoces las siguientes acciones de la criatura (el DM te lo dice al final de tu turno).",
        "etiqueta": "5 segundos"
      },
      {
        "nombre": "6 Seconds",
        "nivel": null,
        "costeCE": null,
        "accion": null,
        "alcance": null,
        "texto": "6 segundos.\nConoces las siguientes acciones de la criatura (el DM te lo dice al comienzo de tu turno).\nSolo puedes ver tantos segundos del futuro de una criatura como tu bonificador de competencia. El número de criaturas que pueden verse afectadas por esta técnica es igual a tu modificador de EM, y puedes terminar la técnica a voluntad o esta termina cuando acaba el combate.",
        "etiqueta": "6 segundos"
      },
      {
        "nombre": "Highlighted Panels",
        "nivel": 3,
        "costeCE": null,
        "accion": null,
        "alcance": null,
        "texto": "En el nivel 3, con el poder de leer el futuro, ya nadie te sorprende. Mientras puedas ver 2 segundos del futuro de una criatura, recibes la mitad del daño si fallas y ningún daño si tienes éxito en las salvaciones provocadas por esa criatura.",
        "etiqueta": "Viñetas Destacadas"
      },
      {
        "nombre": "Predictable Strikes",
        "nivel": 6,
        "costeCE": null,
        "accion": null,
        "alcance": null,
        "texto": "En el nivel 6, tus oponentes se vuelven facilísimos de leer tras verse afectados por tu técnica, y has aprendido a explotarlo. Una vez por turno, cuando impactas con el Bastón de Guerra G a una criatura de la que puedas ver 3 segundos de futuro, puedes convertir ese ataque en un crítico. No puedes tirar para conseguir un flash negro con este rasgo.",
        "etiqueta": "Golpes Predecibles"
      },
      {
        "nombre": "Precognition",
        "nivel": 11,
        "costeCE": null,
        "accion": null,
        "alcance": null,
        "texto": "En el nivel 11 puedes vislumbrar tu propio futuro y saber exactamente qué hacer y cuándo. Cuando tiras con ventaja contra una criatura gracias a tu técnica, tu rango de crítico aumenta en la mitad de tu modificador de EM (redondeando hacia abajo).\nSiempre que una criatura tire con desventaja contra ti por tu técnica, el rango de pifia de esa tirada aumenta en la mitad de tu modificador de EM (redondeando hacia abajo). Por ejemplo, si tienes un modificador de EM de +4 y saca un 3 natural, cuenta como pifia.",
        "etiqueta": "Precognición"
      }
    ],
    "etiqueta": "Bastón de Guerra G"
  },
  {
    "clave": "golden-hour",
    "nombre": "Golden Hour",
    "descripcion": "Tienes la capacidad única de manipular el tiempo cuando adoptas una pose.",
    "dominio": {
      "nombre": "The World",
      "nivel": 18,
      "texto": "Por fin, en el nivel 18, has creado un dominio imbuido con tu técnica perfeccionada. En iniciativa 20 puedes detener el tiempo y realizar de inmediato un turno mientras tu dominio te potencia. Siempre que detengas el tiempo dentro de tu dominio con tu técnica, lo detienes un turno más.",
      "costeCE": 20,
      "etiqueta": "El Mundo"
    },
    "rasgos": [
      {
        "nombre": "Golden Hour",
        "nivel": 1,
        "costeCE": 1,
        "accion": "Acción adicional",
        "alcance": null,
        "texto": "En el nivel 1 puedes adoptar una pose y moverte tan rápido que parece que el tiempo se ha detenido. Como acción adicional por 1 punto de energía maldita, puedes detener el tiempo hasta el final de tu turno. Con el tiempo detenido no puedes usar energía maldita y te afecta lo siguiente:\nTienes ventaja en todas las tiradas de ataque contra criaturas atrapadas en el tiempo detenido.\nLos ataques a distancia que hagas quedan afectados por el tiempo detenido y se suspenden en el aire, pero se completan cuando el tiempo se reanuda.\nLas demás criaturas en el tiempo detenido fallan automáticamente las salvaciones de Fuerza y Destreza y no pueden usar reacciones. (Una criatura sí puede usar su reacción contra un ataque a distancia tuyo una vez que el tiempo se reanude).",
        "etiqueta": "Hora Dorada"
      },
      {
        "nombre": "Majestic Pose",
        "nivel": 3,
        "costeCE": null,
        "accion": "Turno completo",
        "alcance": null,
        "texto": "En el nivel 3 puedes, en su lugar, gastar hasta el doble de tu bonificador de competencia en energía maldita como acción de turno completo (acción + acción adicional + movimiento) para adoptar una pose majestuosa y realizar de inmediato un turno por cada tres EM gastados con el tiempo detenido. Hacerlo somete tu cuerpo a un esfuerzo extremo: cuando el tiempo se reanuda, tu velocidad de movimiento se reduce a 0 hasta el final de tu siguiente turno.\nCuando detienes el tiempo, tu velocidad aumenta 10 pies hasta que se reanude. Aumenta 5 pies más en los niveles 6, 11 y 18.",
        "etiqueta": "Pose Majestuosa"
      },
      {
        "nombre": "Golden Week",
        "nivel": 6,
        "costeCE": 4,
        "accion": "Acción",
        "alcance": null,
        "texto": "En el nivel 6 has empezado a dominar tu técnica y a usarla durante más tiempo. Como acción por 4 puntos de energía maldita, en lugar de detener el tiempo puedes potenciarte durante más rato, obteniendo los siguientes beneficios durante 1 minuto:\nTu velocidad se duplica.\nObtienes un bonificador de +3 a la CA.\nTienes ventaja en las salvaciones de Destreza.\nObtienes una acción adicional en cada uno de tus turnos. Esa acción solo puede usarse para Atacar (un único ataque con arma), Correr, Destrabarse, Esconderse o Usar un Objeto.\nNo puedes detener el tiempo hasta que termine este rasgo.",
        "etiqueta": "Semana Dorada"
      },
      {
        "nombre": "Samsara Rewind",
        "nivel": 11,
        "costeCE": 8,
        "accion": "Turno completo",
        "alcance": "100 pies",
        "texto": "En el nivel 11 has obtenido la capacidad limitada de invertir el tiempo. Como acción de turno completo (acción + acción adicional + movimiento) por 8 puntos de energía maldita, puedes adoptar una pose suprema y rebobinar el tiempo 6 segundos, devolviendo a todas las criaturas y objetos a 100 pies o menos una ronda atrás, hasta el comienzo de tu turno anterior.\nCualquier daño recibido o energía maldita gastada (salvo la de esta técnica) durante esa ronda se deshace, y todas las criaturas vuelven a donde estaban 6 segundos antes, siempre que sea dentro del radio de 100 pies del rebobinado.",
        "etiqueta": "Rebobinado del Samsara"
      }
    ],
    "etiqueta": "Hora Dorada"
  },
  {
    "clave": "hair-manipulation",
    "nombre": "Hair Manipulation",
    "descripcion": "Tu técnica te permite dar a tu pelo una gran variedad de formas.",
    "dominio": {
      "nombre": "Silken Strand Execution Ground",
      "nivel": 18,
      "texto": "Por fin, en el nivel 18, has aprendido a expandir tu dominio. Las criaturas que no seas tú reciben 2d10 de daño cortante por cada 5 pies que se muevan dentro de él, ya que unos cabellos infinitesimalmente finos y afilados las cortan con cada movimiento. Tu dominio cuenta como terreno difícil para las criaturas que no seas tú.\nAtrapacorazones. Una técnica sencilla pero eficaz, impulsada por el corazón.",
      "costeCE": 20,
      "etiqueta": "Patíbulo de Hebras de Seda"
    },
    "rasgos": [
      {
        "nombre": "Scorpion Hair",
        "nivel": 1,
        "costeCE": 1,
        "accion": null,
        "alcance": "10 pies",
        "texto": "A partir del nivel 1 has aprendido a mover tu pelo dándole distintas formas con energía maldita. Cuando realizas la acción de Atacar, puedes gastar 1 EM para sustituir un ataque moldeando tu pelo en un aguijón con púas. Haz un ataque de energía maldita cuerpo a cuerpo contra una criatura a 10 pies o menos de ti. Al impactar infliges 1d10 + tu modificador de EM de daño perforante. Obtienes un bonificador de +1 a las tiradas de ataque y daño con este ataque en el nivel 3. Aumenta a +2 en el nivel 6, +3 en el nivel 11 y +4 en el nivel 18.",
        "etiqueta": "Cabello Escorpión"
      },
      {
        "nombre": "Drill Hair",
        "nivel": 3,
        "costeCE": 1,
        "accion": null,
        "alcance": "5 pies",
        "texto": "En el nivel 3 has aprendido a formar brocas con tu pelo y dispararlas como proyectiles. Cuando realizas la acción de Atacar, puedes gastar 1 punto de energía maldita para sustituir un ataque por una tirada de ataque de energía maldita a distancia con un alcance de 30 pies. Este ataque inflige 1d6 + tu modificador de EM de daño perforante. El alcance de esta técnica aumenta a 60 pies en el nivel 6.\nAl atacar con una broca, puedes gastar 2 puntos de energía maldita adicionales para que explote en un radio de 5 pies en el punto de impacto, obligando a las criaturas dentro del alcance a hacer una salvación de Destreza. Si fallan, reciben 3d6 de daño de fuego adicional; si tienen éxito, la mitad. El daño de fuego aumenta a 5d6 en el nivel 6, 8d6 en el nivel 11 y 10d6 en el nivel 18.",
        "etiqueta": "Cabello Taladro"
      },
      {
        "nombre": "Aircraft Hair",
        "nivel": 6,
        "costeCE": 3,
        "accion": "Acción",
        "alcance": null,
        "texto": "En el nivel 6 has aprendido a crear constructos más complejos con tu pelo. Como acción por 3 EM, le das forma de reactor o de helicóptero durante 1 minuto, y puedes gastar 1 EM para mantener la forma activa 1 minuto más:\nCabello Helicóptero. Obtienes una velocidad de vuelo igual a tu velocidad al caminar y puedes realizar la acción de Correr como acción adicional. Cuando realizas la acción de Atacar, puedes gastar 2 puntos de energía maldita para sustituir un ataque extendiendo tus aspas e intentando acuchillar a un enemigo. Haz un ataque de energía maldita cuerpo a cuerpo: al impactar infliges 6d8 + tu modificador de EM de daño cortante. Aumenta a 8d8 en el nivel 11 y 10d8 en el nivel 18.\nUna criatura que te impacte con un ataque de oportunidad recibe daño cortante igual a tu modificador de EM. Pasa al doble en el nivel 11.\nCabello Reactor. Obtienes una velocidad de vuelo igual a tu velocidad al caminar. Cuando realizas la acción de Correr mientras vuelas, no solo no provocas ataques de oportunidad, sino que además puedes moverte en línea recta y arrollar a las criaturas. Todas las que estén en tu trayectoria deben hacer una salvación de Destreza. Si fallan, reciben Xd8 de daño contundente, son empujadas 30 pies lejos de ti y quedan derribadas. Si chocan contra una superficie sólida, reciben 1d4 de daño contundente por cada 10 pies que hayas recorrido en línea recta antes de embestirlas. Si tienen éxito, reciben la mitad del daño y no son empujadas ni derribadas. (X = modificador de EM).\nEn el nivel 11, al realizar la acción de Correr mientras vuelas te mueves hasta el doble de tu velocidad de vuelo. Pasa al triple en el nivel 18.",
        "etiqueta": "Cabello Aeronave"
      },
      {
        "nombre": "Hair Spray",
        "nivel": 11,
        "costeCE": 4,
        "accion": "Acción adicional",
        "alcance": null,
        "texto": "En el nivel 11, tu pelo se ha vuelto casi indestructible, lo que te permite hacerlo crecer más y activar tus técnicas con mayor libertad. El alcance cuerpo a cuerpo de tus técnicas aumenta 5 pies y tu pelo cuenta como una Herramienta Maldita de Grado 1. En el nivel 18 cuenta como Herramienta Maldita de Grado Especial.\nUna vez por turno puedes gastar 2 EM adicionales para activar como acción adicional uno de tus rasgos de técnica que requiera tirada de ataque. Esa tirada se hace con ventaja. Como alternativa, una vez por turno puedes gastar 4 EM para activar como acción adicional uno de tus rasgos que requiera salvación. Esa salvación se hace con desventaja.",
        "etiqueta": "Laca Capilar"
      }
    ],
    "etiqueta": "Manipulación del Cabello"
  },
  {
    "clave": "heart-catch",
    "nombre": "Heart Catch",
    "descripcion": "Una técnica sencilla pero eficaz, alimentada por el corazón.",
    "dominio": {
      "nombre": "Lover’s Grasp",
      "nivel": 18,
      "texto": "En el nivel 18 has aprendido el verdadero significado del amor. En iniciativa 20, todas las criaturas del dominio quedan apresadas y hechizadas hasta el final de su siguiente turno. Además, tus Manos del Amor aciertan automáticamente todas las tiradas de ataque, y las criaturas fallan automáticamente las pruebas contra sus agarres y empujones y las salvaciones que provoquen las manos.",
      "costeCE": 20,
      "etiqueta": "Abrazo del Amante"
    },
    "rasgos": [
      {
        "nombre": "Hands of Love",
        "nivel": 1,
        "costeCE": 1,
        "accion": "Acción adicional",
        "alcance": "15 pies",
        "texto": "A partir del nivel 1 creas un par de manos translúcidas como acción adicional por 1 punto de Energía Maldita. Estas manos permanecen a 15 pies o menos de ti y cuentan cada una como constructos medianos. Puedes sustituir cualquiera de los ataques que hagas en tu turno por un ataque de tus Manos del Amor. Infligen tu daño sin armas y tienen ventaja al agarrar y empujar. Tienen una CA igual a tu CD de salvación de Energía Maldita, PG iguales al doble de tu puntuación de energía maldita, y tú recibes 1/10 del daño que reciban ellas. Pasa al triple de tu puntuación de energía maldita en el nivel 6 y al cuádruple en el nivel 11.",
        "etiqueta": "Manos del Amor"
      },
      {
        "nombre": "Handy",
        "nivel": 3,
        "costeCE": null,
        "accion": null,
        "alcance": null,
        "texto": "En el nivel 3 mejoran tus manos del amor. Obtienen los siguientes beneficios:\nSu CA aumenta en tu bonificador de competencia.\nObtienen un bonificador al daño igual a tu modificador de EM.\nSu alcance aumenta hasta un total de 30 pies.\nLas criaturas agarradas quedan además apresadas.\nPuedes usar dotes y habilidades malditas a través de tus manos.",
        "etiqueta": "Mañoso"
      },
      {
        "nombre": "Hand Shield",
        "nivel": 6,
        "costeCE": null,
        "accion": null,
        "alcance": "5 pies",
        "texto": "A partir del nivel 6 puedes usar tus Manos del Amor para proteger a una criatura situada a 5 pies o menos de ambas manos, otorgándole cobertura de tres cuartos. Como alternativa, puedes hacer que cada mano proteja a un objetivo distinto para darles media cobertura.",
        "etiqueta": "Escudo de Manos"
      },
      {
        "nombre": "Cutie Honey",
        "nivel": 11,
        "costeCE": 5,
        "accion": null,
        "alcance": null,
        "texto": "A partir del nivel 11, al impactar puedes gastar 5 puntos de Energía Maldita para que una criatura a la que golpees con un ataque cuerpo a cuerpo quede encantada. Una criatura encantada así solo puede elegirte a ti como objetivo de ataques y efectos dañinos durante 1 minuto, y debe hacer una salvación de Sabiduría al comienzo de su turno para terminar la condición.",
        "etiqueta": "Cutie Honey"
      }
    ],
    "etiqueta": "Atrapacorazones"
  },
  {
    "clave": "ice-formation",
    "nombre": "Ice Formation",
    "descripcion": "Tu técnica es hermosa por su sencillez: la capacidad de crear y controlar el hielo.",
    "dominio": {
      "nombre": "White Abyss",
      "nivel": 18,
      "texto": "Si alcanzas el nivel 18, afinas tu técnica hasta el extremo y puedes usar tu Expansión de Dominio. Dentro de ella, todas las criaturas salvo tú reciben 10d8 de daño de frío y quedan apresadas al final de su turno. Una criatura puede hacer una prueba de Fuerza (Atletismo) al comienzo de su turno para liberarse.",
      "costeCE": 20,
      "etiqueta": "Abismo Blanco"
    },
    "rasgos": [
      {
        "nombre": "Ice Creation",
        "nivel": 1,
        "costeCE": 1,
        "accion": "Acción",
        "alcance": null,
        "texto": "A partir del nivel 1, tu técnica innata te permite alterar la temperatura a tu alrededor y generar niveles extremos de frío. Como acción por 1 punto de energía maldita, puedes forzar a las criaturas en un cono de 10 pies a hacer una salvación de Destreza. Si fallan, reciben 1d10 de daño de frío y quedan apresadas mientras el hielo les cubre parte del cuerpo. Si tienen éxito, reciben la mitad del daño y no quedan apresadas.\nLa criatura puede hacer una salvación de Fuerza al comienzo de sus turnos para romper el hielo y terminar la condición de apresado.\nTodo el hielo creado por tu técnica dura hasta que lo termines como acción libre, hasta que una criatura lo rompa, o hasta que quedes envenenado, incapacitado o inconsciente.\nEn el nivel 3 el daño de este rasgo aumenta a 2d10, a 3d10 en el nivel 6, a 4d10 en el nivel 10, a 5d10 en el nivel 14 y a 6d10 de daño de frío en el nivel 20.",
        "etiqueta": "Creación de Hielo"
      },
      {
        "nombre": "Extreme Cold",
        "nivel": 3,
        "costeCE": null,
        "accion": null,
        "alcance": "5 pies",
        "texto": "En el nivel 3, quedar atrapado en tu hielo se siente como estar en una montaña helada esperando la muerte. Una criatura dentro de tu hielo sufre un nivel de Agotamiento. Cualquier criatura a 5 pies o menos de tu hielo que no tenga resistencia o inmunidad al daño de frío ve reducida su velocidad de movimiento a la mitad.",
        "etiqueta": "Frío Extremo"
      },
      {
        "nombre": "Frost Calm",
        "nivel": 6,
        "costeCE": 4,
        "accion": "Acción",
        "alcance": "60 pies",
        "texto": "Al alcanzar el nivel 6 has aprendido a desatar gruesas capas de hielo a través de la niebla. Como acción por 4 puntos de energía maldita, puedes enviar una nube de niebla helada a un punto a 60 pies o menos de ti. Todas las criaturas en una esfera de 30 pies de radio en ese punto deben hacer una salvación de Destreza. Si fallan, reciben 6d8 de daño de frío y quedan apresadas por una capa de hielo. Si tienen éxito, reciben la mitad del daño y no quedan apresadas.\nLa criatura puede hacer una salvación de Fuerza al comienzo de sus turnos para romper el hielo y terminar la condición de apresado.",
        "etiqueta": "Calma Helada"
      },
      {
        "nombre": "Ice Fall",
        "nivel": 11,
        "costeCE": 8,
        "accion": "Acción",
        "alcance": "30 pies",
        "texto": "Al alcanzar el nivel 11 aprendes un gran método de ejecución que asegura que tus enemigos no escapen. Como acción por 8 puntos de energía maldita, caes derribado hasta el comienzo de tu siguiente turno para crear hielo en el suelo. Manipulas telepáticamente el hielo creado y lanzas uno contra cada criatura que elijas a 30 pies o menos de ti. Haz una tirada de ataque de energía maldita: al impactar reciben 1d10 de daño de frío y quedan apresadas.\nLa criatura puede hacer una salvación de Fuerza al comienzo de sus turnos para romper el hielo y terminar la condición de apresado.\nImpactes o falles, del cielo caen púas gigantes de hielo sobre las criaturas objetivo, obligándolas a hacer una salvación de Destreza. Si fallan, reciben 6d8 de daño de frío y 6d8 de daño perforante. Si tienen éxito, reciben la mitad del daño.",
        "etiqueta": "Caída de Hielo"
      }
    ],
    "etiqueta": "Formación de Hielo"
  },
  {
    "clave": "idle-transfiguration",
    "nombre": "Idle Transfiguration",
    "descripcion": "El alma es algo fascinante, y tu técnica la manipula.",
    "dominio": {
      "nombre": "Self Embodiment of Perfection",
      "nivel": 18,
      "texto": "Por fin, en el nivel 18, has estudiado tus poderes y has aprendido tu técnica más poderosa. Creas una gran dimensión llena de partes de tu cuerpo que hace imposible escapar de la muerte. En iniciativa 20, las criaturas dentro de tu dominio sufren el doble del daño por contacto de tu Transfiguración.",
      "costeCE": 20,
      "etiqueta": "Autoencarnación de la Perfección"
    },
    "rasgos": [
      {
        "nombre": "Transfiguration",
        "nivel": 1,
        "costeCE": 1,
        "accion": "Acción",
        "alcance": null,
        "texto": "A partir del nivel 1, tu contacto puede alterar el ser mismo de una criatura: su alma. Siempre que impactes a una criatura con un arma natural, un golpe sin armas o la toques, puedes infligir 1d6 de daño necrótico adicional.\nAdemás, como acción por 1 punto de Energía Maldita, puedes forzar a una criatura a tu alcance a hacer una salvación de Constitución. Si falla, recibe 1d10 de daño necrótico, que aumenta a 2d10 en el nivel 3, 3d10 en el nivel 6, 4d10 en el nivel 11 y 5d10 en el nivel 18. Si tiene éxito, recibe la mitad del daño. Este daño reduce los puntos de golpe máximos de la criatura hasta que termine un descanso largo.\nSi el daño necrótico de cualquier rasgo de Transfiguración Ociosa reduce los puntos de golpe totales de una criatura a 0, esta se convierte en una de tus Criaturas Transfiguradas. Esto no funciona con constructos.\nCriaturas Transfiguradas. Puedes tener tantas criaturas transfiguradas como tu nivel × tu modificador de Energía Maldita. Siguen tus órdenes, actúan al final de tu turno y su tipo de criatura es no muerto. En un descanso corto o largo puedes modificar el tamaño de una criatura transfigurada, de diminuto a enorme.\nPuntuaciones de característica. Las puntuaciones mentales de la criatura se reducen a 4. Puedes redistribuir los puntos retirados de sus estadísticas mentales en sus puntuaciones físicas, incluso por encima de 20.\nPrimitivismo. Las criaturas transformadas pierden todas sus habilidades sobrenaturales, como su técnica maldita, así como sus competencias, y su CA pasa a ser 10 + modificador de Destreza. Solo pueden usar armas naturales o ataques sin armas. Tiran 1d6 en lugar del daño normal de su golpe sin armas.\nPuedes darles órdenes sencillas, como atacar a una criatura, con una acción adicional. Las órdenes complejas, como el control de zona, requieren una acción. Puedes almacenar criaturas transfiguradas y extraer cualquier número de ellas como acción.",
        "etiqueta": "Transfiguración"
      },
      {
        "nombre": "Alteration",
        "nivel": 3,
        "costeCE": null,
        "accion": null,
        "alcance": null,
        "texto": "A partir del nivel 3 puedes alterarte a ti mismo o a un aliado de forma segura.\nAlteración de Aliado: puedes usar tu alteración sobre criaturas voluntarias para modificarlas como consideres. Alteras a una criatura voluntaria durante un descanso corto o largo, otorgándole uno o varios de los siguientes beneficios:\nAlteración — Descripción",
        "etiqueta": "Alteración"
      },
      {
        "nombre": "Heightened Smell",
        "nivel": null,
        "costeCE": null,
        "accion": null,
        "alcance": null,
        "texto": "Olfato Agudizado.\nLa criatura obtiene ventaja en las pruebas de percepción relacionadas con el olfato.",
        "etiqueta": "Olfato Agudizado"
      },
      {
        "nombre": "Heightened Hearing",
        "nivel": null,
        "costeCE": null,
        "accion": null,
        "alcance": null,
        "texto": "Oído Agudizado.\nLa criatura obtiene ventaja en las pruebas de percepción relacionadas con el oído.",
        "etiqueta": "Oído Agudizado"
      },
      {
        "nombre": "Heightened Sight",
        "nivel": null,
        "costeCE": null,
        "accion": null,
        "alcance": null,
        "texto": "Vista Agudizada.\nLa criatura obtiene ventaja en las pruebas de percepción relacionadas con la vista.",
        "etiqueta": "Vista Agudizada"
      },
      {
        "nombre": "Darkvision",
        "nivel": null,
        "costeCE": null,
        "accion": null,
        "alcance": null,
        "texto": "Visión en la Oscuridad.\nLa criatura obtiene visión en la oscuridad de hasta 60 pies; si ya la tenía, su alcance aumenta en 30 pies.",
        "etiqueta": "Visión en la Oscuridad"
      },
      {
        "nombre": "Hardened Skin",
        "nivel": null,
        "costeCE": null,
        "accion": null,
        "alcance": null,
        "texto": "Piel Endurecida.\nLa criatura obtiene resistencia al daño contundente, cortante o perforante (a elegir).",
        "etiqueta": "Piel Endurecida"
      },
      {
        "nombre": "Gills",
        "nivel": null,
        "costeCE": null,
        "accion": "Acción adicional",
        "alcance": null,
        "texto": "Branquias.\nLa criatura obtiene una velocidad de nado igual a su velocidad al caminar y puede respirar bajo el agua.\nPuedes otorgar a una misma criatura tantas alteraciones distintas como tu bonificador de competencia.\nAutoalteración: has aprendido a moldear tu propia forma de muchas maneras. Como acción adicional, puedes obtener nuevas partes del cuerpo. Puedes elegir una de las siguientes:\nAlteración — Coste en EM — Descripción — Restricciones\nBrazos Espada",
        "etiqueta": "Branquias"
      },
      {
        "nombre": "2",
        "nivel": null,
        "costeCE": null,
        "accion": null,
        "alcance": null,
        "texto": "2.\nTus golpes sin armas infligen daño cortante y cuentan como armas cuerpo a cuerpo marciales, ligeras y con sutileza.\nIncompatible con Manos con Púas o Alas.\nManos con Púas",
        "etiqueta": "2"
      },
      {
        "nombre": "2",
        "nivel": null,
        "costeCE": null,
        "accion": null,
        "alcance": null,
        "texto": "2.\nTus golpes sin armas infligen daño perforante y aumentan su daño en tu bonificador de competencia.\nIncompatible con Brazos Espada o Alas.\nEscudos de Brazo — 2 — Bonificador de +2 a la CA. Incompatible con Alas.\nBrazos Largos — 2 — Aumenta tu alcance cuerpo a cuerpo en 10 pies. Incompatible con Alas.\nPezuñas de Caballo — 3 — Aumenta tu movimiento en 10 pies y te permite Correr como acción adicional. Sin restricciones.\nPiel con Púas",
        "etiqueta": "2"
      },
      {
        "nombre": "2",
        "nivel": null,
        "costeCE": null,
        "accion": "Reacción",
        "alcance": "5 pies",
        "texto": "2.\nComo reacción a un ataque cuerpo a cuerpo a 5 pies o menos, puedes infligir daño perforante igual a 4 × tu bonificador de competencia.\nSin restricciones.\nAlas",
        "etiqueta": "2"
      },
      {
        "nombre": "4",
        "nivel": 6,
        "costeCE": 2,
        "accion": "Acción adicional",
        "alcance": null,
        "texto": "4.\nObtienes una velocidad de vuelo de 60 pies. Estando a 15 pies o más de distancia, obtienes un bonificador de +2 a la CA.\nIncompatible con Manos con Púas, Brazos Espada, Escudos de Brazo o Brazos Largos.\nEn el nivel 6 obtienes la siguiente opción de Autoalteración:\nCambio de Tamaño. Por 2 EM, aumentas o reduces tu tamaño en 1 categoría durante 1 minuto (no acumulable). Agrandado, tienes ventaja en las pruebas y salvaciones de Fuerza y tus golpes sin armas infligen 1d4 de daño extra. Reducido, tienes ventaja en las pruebas y salvaciones de Destreza y +1 a la CA. Puedes revertirlo como acción adicional.",
        "etiqueta": "4"
      },
      {
        "nombre": "Body Clone",
        "nivel": 6,
        "costeCE": 6,
        "accion": "Acción",
        "alcance": null,
        "texto": "En el nivel 6 has aprendido a crear un clon casi perfecto de ti mismo. Como acción por 6 puntos de Energía Maldita, creas una copia tuya y le das la mitad de tus puntos de golpe actuales y máximos y de tu energía maldita. Es idéntica a ti, la controlas tú, actúa al final de tu turno y puedes ver a través de sus sentidos. Tu clon no puede usar los rasgos de tu Técnica Innata salvo Autoalteración. No puedes crear otro clon hasta que este muera o lo toques para reunirte con él, lo que te devuelve el resto de tus PG máximos y de tu energía maldita.",
        "etiqueta": "Clon Corporal"
      },
      {
        "nombre": "Soul Multiplicity",
        "nivel": 11,
        "costeCE": 5,
        "accion": "Acción",
        "alcance": null,
        "texto": "A partir del nivel 11 puedes usar Autoalteración como acción libre en tu turno. Como acción por 5 puntos de Energía Maldita puedes gastar 2 o más Criaturas Transfiguradas y fusionarlas para lograr uno de estos efectos:\nRepulsión Corporal. Creas una andanada de criaturas transfiguradas lanzadas a gran velocidad. Haces un ataque de Energía Maldita a distancia con un alcance de 60/120 pies que inflige 4d8 de daño necrótico al impactar. Por cada Criatura Transfigurada adicional infliges otro 1d8 de daño necrótico y puedes repartir los dados de daño entre distintos objetivos para hacer varios ataques.\nIsómero Polimórfico del Alma. Creas un Isómero Polimórfico del Alma durante 1 minuto. Al usar esta técnica puedes añadir otra Criatura Transfigurada a la fusión. Cada criatura transfigurada cuenta como un alma.",
        "etiqueta": "Multiplicidad del Alma"
      }
    ],
    "etiqueta": "Transfiguración Ociosa"
  },
  {
    "clave": "illusive-mirage",
    "nombre": "Illusive Mirage",
    "descripcion": "Tu técnica te permite maldecir a la gente y hacer que vea ilusiones.",
    "dominio": {
      "nombre": "House of Mirrors",
      "nivel": 18,
      "texto": "En el nivel 18 has dominado tu técnica, lo que te permite abrir tu dominio. En iniciativa 20 puedes hacer que todas las criaturas caigan en una ilusión que elijas. Además, puedes usar tu reacción para engañar a una criatura que te ataque y que su objetivo pase a ser una criatura al azar dentro del alcance. Debe tirar un dado para ver quién es el objetivo; el dado depende del número de criaturas dentro del alcance. Con un 1, el objetivo sigues siendo tú. Con un resultado mayor, lo es otra criatura. Si no hay más criaturas dentro del alcance, tira 1d2: con un 2, el ataque va en una dirección al azar y falla por completo.",
      "costeCE": 20,
      "etiqueta": "Casa de los Espejos"
    },
    "rasgos": [
      {
        "nombre": "Cursed Illusion",
        "nivel": 1,
        "costeCE": 2,
        "accion": "Acción",
        "alcance": "60 pies",
        "texto": "En el nivel 1, tu técnica te permite maldecir a las criaturas para que vean distorsionados los rostros de los demás. También puedes rastrear a quienes has maldecido. Como acción por 2 puntos de energía maldita, puedes maldecir a una criatura a 60 pies o menos. El objetivo debe hacer una salvación de Carisma. Si falla, la siguiente persona que vea tendrá el rostro distorsionado. Al ver esa distorsión por primera vez, la criatura debe hacer una salvación de Inteligencia. Si falla, queda confundida y sufre desventaja en las tiradas de ataque y en las pruebas de Inteligencia, Sabiduría y Carisma hasta el final de su siguiente turno. Un hechicero puede repetir la salvación de Carisma al final de sus turnos para terminar la maldición.\nCuando una criatura falla su salvación de Carisma, obtienes la capacidad de rastrearla hasta a 400 pies de distancia. Mientras esté maldita, conoces su ubicación general. La criatura maldita sigue viendo el rostro distorsionado hasta que supere la salvación o salga de tu alcance de rastreo.\nEn el nivel 6 puedes elegir como objetivo a tantas criaturas como tu modificador de Energía Maldita con una acción, gastando 2 EM por cada una. Además, una criatura que falle su salvación sufre también desventaja en las salvaciones de Inteligencia, Sabiduría y Carisma y pierde la concentración en cualquier técnica o rasgo que estuviera concentrando.",
        "etiqueta": "Ilusión Maldita"
      },
      {
        "nombre": "Self Distortion",
        "nivel": 3,
        "costeCE": 3,
        "accion": "Acción",
        "alcance": null,
        "texto": "En el nivel 3 has aprendido a distorsionar tu propio cuerpo para confundir a tus oponentes. Aprendes las 3 técnicas de distorsión siguientes:\nPuño Fantasma. Como parte de un ataque cuerpo a cuerpo, puedes gastar 3 puntos de energía maldita para crear un duplicado de tu arma. Haz una tirada de ataque maldito cuerpo a cuerpo con desventaja y, después, tu ataque normal contra el mismo objetivo. Si el ataque fantasma falla, el ataque real inflige el doble de dados de daño al impactar; si el fantasma acierta, el ataque principal se hace con ventaja.\nDesenfoque. Como acción por 3 puntos de energía maldita, tu cuerpo se difumina y ondula ante todo el que pueda verte. Durante tantas rondas como tu modificador de Energía Maldita, una criatura que pueda verte sufre desventaja en las tiradas de ataque contra ti. Un atacante es inmune a este efecto si no depende de la vista, como con visión ciega, o si puede ver a través de ilusiones, como con visión verdadera.\nDisfraz Distorsionador. Por 3 puntos de energía maldita, haces que tú (incluidas tu ropa, armadura, armas y demás pertenencias) tengas un aspecto distinto durante tantas horas como tu modificador de Energía Maldita. Los cambios de este rasgo no resisten una inspección física. Por ejemplo, si usas esta técnica para añadir un sombrero a tu atuendo, los objetos lo atraviesan y quien lo toque no sentiría nada o notaría tu cabeza y tu pelo. Si lo usas para parecer más delgado de lo que eres, la mano de alguien que intente tocarte chocaría contigo cuando aparentemente aún estaba en el aire. Para descubrir que vas disfrazado, una criatura puede usar su acción para inspeccionar tu apariencia y debe superar una prueba de Inteligencia (Investigación) contra tu CD de salvación de energía maldita.",
        "etiqueta": "Autodistorsión"
      },
      {
        "nombre": "Object Distortion",
        "nivel": 6,
        "costeCE": null,
        "accion": "Acción",
        "alcance": null,
        "texto": "En el nivel 6 has aprendido una nueva forma de distorsionar el entorno de aquellos a quienes has maldecido. Como acción, puedes elegir un objeto que puedas ver dentro del alcance de tu ilusión maldita para distorsionar su aspecto, lo que puede incluir cambiar su opacidad, su brillo, su textura visible o su valor aparente. Una criatura puede intentar descubrir la ilusión con una prueba de investigación contra tu CD de salvación de energía maldita. Puedes gastar 3 EM adicionales para volver invisible el objeto. Si una criatura choca contra un objeto invisible mediano o mayor, recibe 1d6 de daño contundente y pierde su reacción.\nEl coste de la técnica depende del tamaño del objeto objetivo:\nTamaño — Coste en EM\nDiminuto — 1\nPequeño — 2\nMediano — 3\nGrande — 4\nEnorme — 6\nGargantuesco — 10",
        "etiqueta": "Distorsión de Objetos"
      },
      {
        "nombre": "Illusive Terrain",
        "nivel": 11,
        "costeCE": 10,
        "accion": "Acción",
        "alcance": "150 pies",
        "texto": "En el nivel 11 has decidido que afectar al terreno que rodea a la gente puede dar la victoria estratégica. Como acción por 10 puntos de energía maldita, puedes manipular el terreno a tu alrededor en un radio de 150 pies de las siguientes formas:\nTerreno Escabroso. Haces que el terreno parezca difícil de recorrer: cuando una criatura intenta caminar por esta zona, debe gastar el doble de movimiento por cada 5 pies recorridos.\nIlusión Obstructora. Como acción, creas una estructura o muro falso dentro del alcance. La criatura se convence de que la estructura es real, lo que significa que no puede elegirte como objetivo con rasgos que requieran línea de visión.\nUna criatura puede intentar ver a través de la ilusión con una prueba de Investigación o Percepción (usando su puntuación de Energía Maldita si es hechicero) contra tu CD de salvación de Energía Maldita. Una criatura tiene éxito automático si posee una capacidad como visión verdadera.",
        "etiqueta": "Terreno Ilusorio"
      }
    ],
    "etiqueta": "Espejismo Ilusorio"
  },
  {
    "clave": "inverse",
    "nombre": "Inverse",
    "descripcion": "Inviertes el daño recibido a partir de un umbral concreto.",
    "dominio": {
      "nombre": "Synesthesia",
      "nivel": 18,
      "texto": "En el nivel 18 has dominado tu técnica, lo que te permite abrir tu dominio. Dentro de él puedes activar Inverso como acción libre un número infinito de veces y sin coste. En iniciativa 20, las criaturas que elijas ven sus sentidos invertidos: cada una tira 1d4 (1: gusto, 2: olfato, 3: tacto, 4: vista) y ese sentido queda invertido e inutilizable. Una criatura puede hacer una prueba de Energía Maldita al final de su turno para recuperar el sentido perdido.",
      "costeCE": 20,
      "etiqueta": "Sinestesia"
    },
    "rasgos": [
      {
        "nombre": "Inversion",
        "nivel": 1,
        "costeCE": 2,
        "accion": "Acción adicional",
        "alcance": null,
        "texto": "A partir del nivel 1 obtienes la capacidad de invertir el daño que recibes. Como acción adicional, puedes gastar 2 puntos de energía maldita para activar Inverso durante 1 minuto. Mientras está activo, el daño que recibes se modifica en función de un límite y un umbral de daño. El límite es igual a tu bonificador de competencia por tu puntuación de Energía Maldita, y el umbral es igual a tu bonificador de competencia por tu modificador de Energía Maldita.\nCuando recibes un daño que supera tu umbral, le restas el umbral y recibes la diferencia restante. En cambio, cuando el daño es inferior al umbral, restas ese daño de tu límite y recibes el número resultante. Por ejemplo, si tu límite es 100 y recibes 90 de daño, al superar el umbral le restas el umbral al daño (90 − 20 = 70) y recibes esos 70. A la inversa, si el daño es inferior al umbral (por ejemplo, 10), restas esa cantidad de tu límite (100 − 10 = 90) y recibes 90 de daño. Si el cálculo da un número negativo, el daño permanece inalterado.\nPuedes prolongar la duración de Inverso gastando 1 punto de energía maldita para mantener el efecto un minuto más.",
        "etiqueta": "Inversión"
      },
      {
        "nombre": "Extreme Opposites",
        "nivel": 3,
        "costeCE": null,
        "accion": null,
        "alcance": null,
        "texto": "En el nivel 3 has aprendido a manipular todavía más el daño que recibes según su intensidad. Si recibes un daño inferior a tu umbral, se te considera vulnerable a ese daño. En cambio, si el daño supera tu umbral, obtienes resistencia a él, aunque normalmente ignorara resistencias o inmunidades.\nPor ejemplo, si tu umbral es 15 y recibes 10 de daño, lo tratas como vulnerabilidad. Pero si recibes 18, lo reduces a la mitad por tu resistencia, aunque ese tipo de daño ignorara normalmente las resistencias.",
        "etiqueta": "Opuestos Extremos"
      },
      {
        "nombre": "Break the Strong",
        "nivel": 6,
        "costeCE": null,
        "accion": null,
        "alcance": null,
        "texto": "En el nivel 6 te has vuelto experto en manipular el daño según su intensidad, incluso al hacer salvaciones. Cuando te ves obligado a hacer una salvación contra un efecto que inflige daño, la dificultad depende de si el daño está por encima o por debajo de tu umbral.\nSi el daño supera tu umbral, tienes ventaja en la salvación, sea cual sea el tipo de daño. Si está por debajo, tienes desventaja, porque los ataques más débiles se vuelven más peligrosos para ti.\nPor ejemplo, si tu umbral es 15 y fueras a recibir 18 de daño de una bola de fuego, obtienes ventaja en la salvación. Pero si recibieras 10 de daño del mismo ataque, tirarías con desventaja.",
        "etiqueta": "Quebrar al Fuerte"
      },
      {
        "nombre": "Quick Inversion",
        "nivel": 11,
        "costeCE": null,
        "accion": "Reacción",
        "alcance": null,
        "texto": "En el nivel 11, mantener tu técnica activa durante mucho tiempo puede ser una desventaja, así que te has entrenado para acceder a ella con más facilidad. Ahora puedes usar tu técnica como reacción al daño y desactivarla también como reacción.\nAdemás, obtienes reacciones adicionales iguales a la mitad de tu bonificador de competencia (redondeando hacia arriba), que solo pueden usarse para la técnica Inverso. En el nivel 18 pasan a ser tantas reacciones como tu bonificador de competencia.",
        "etiqueta": "Inversión Rápida"
      }
    ],
    "etiqueta": "Inverso"
  },
  {
    "clave": "laplaces-demon",
    "nombre": "Laplace’s Demon",
    "descripcion": "Un experimento mental que propone un intelecto tan vasto que conoce la posición y el momento de cada partícula, lo que le permite predecir el futuro y reconstruir el pasado.",
    "dominio": {
      "nombre": "Laplace Threshold",
      "nivel": 18,
      "texto": "En el nivel 18 has dominado tu técnica, lo que te permite expandir tu dominio. En iniciativa 20, todas las criaturas que elijas dentro de él acumulan una penalización de −2 a todas las tiradas contra ti, mientras empiezas a percibir el estado de cada átomo.\nDentro del dominio:\nConoces los puntos de golpe, condiciones, resistencias, inmunidades y vulnerabilidades de todas las criaturas.\nLas criaturas invisibles se consideran visibles para ti.\nLas criaturas no pueden obtener ventaja contra ti por estar ocultas o sin ser vistas.",
      "costeCE": 20,
      "etiqueta": "Umbral de Laplace"
    },
    "rasgos": [
      {
        "nombre": "Demonic Intellect",
        "nivel": 1,
        "costeCE": 1,
        "accion": "Acción adicional",
        "alcance": null,
        "texto": "A partir del nivel 1 tienes un control extremo de tus emociones con una mentalidad lógica que te permite usar Inteligencia como tu modificador de Energía Maldita. Puedes gastar 1 EM como acción adicional para sobrecargar tu cerebro durante 1 minuto, obteniendo los siguientes beneficios:\nPuedes gastar 2 EM para realizar una acción como reacción.\nObtienes ventaja en las pruebas de Inteligencia.\nSumas tu modificador de Inteligencia a la CA y a las salvaciones de Destreza.\nObtienes el dote Habilidad 2000 de CI.",
        "etiqueta": "Intelecto Demoníaco"
      },
      {
        "nombre": "Future and Past",
        "nivel": 3,
        "costeCE": 1,
        "accion": "Reacción",
        "alcance": null,
        "texto": "A partir del nivel 3 puedes acelerar tu cerebro para predecir el futuro y el pasado con una precisión aterradora.\nAl terminar un descanso largo, tira dos d20 y anota los resultados. Puedes gastar 1 EM como reacción para sustituir cualquier tirada de ataque, salvación o prueba de característica que hagas, o una salvación que fuerces a otra criatura, por una de estas tiradas premonitorias. Debes decidirlo antes de tirar.\nCada tirada premonitoria solo puede usarse una vez. Al terminar un descanso largo pierdes las que no hayas usado. Al completar un descanso corto puedes gastar 1 EM para obtener otra tirada premonitoria. Solo puedes tener una tirada premonitoria procedente de un descanso corto a la vez.",
        "etiqueta": "Futuro y Pasado"
      },
      {
        "nombre": "Overload",
        "nivel": 6,
        "costeCE": 4,
        "accion": "Acción",
        "alcance": null,
        "texto": "En el nivel 6 has aprendido a sobrecargar las mentes ajenas en lugar de la tuya. Como acción por 4 puntos de energía maldita, puedes tocar a una criatura y forzarla a hacer una salvación de Inteligencia. Si falla, recibe 5d10 de daño psíquico y queda aturdida hasta el final de su siguiente turno; si tiene éxito, recibe la mitad del daño y no queda aturdida.",
        "etiqueta": "Sobrecarga"
      },
      {
        "nombre": "Laplace’s Demon",
        "nivel": 11,
        "costeCE": 8,
        "accion": "Acción",
        "alcance": "5 pies",
        "texto": "En el nivel 11 has aprendido a llevar los efectos de tu técnica hasta su límite máximo. Como acción, puedes gastar 8 puntos de energía maldita para entrar en un estado de intelecto y previsión elevados durante 1 hora. Todas tus tiradas se hacen con ventaja y todas las tiradas contra ti con desventaja, ya que eres capaz de ver la verdad del mundo en su totalidad. Como reacción, puedes sumar tu modificador de Inteligencia a una tirada de ataque, prueba de habilidad o salvación hecha por ti o por una criatura a 5 pies o menos de ti.",
        "etiqueta": "Demonio de Laplace"
      }
    ],
    "etiqueta": "Demonio de Laplace"
  },
  {
    "clave": "limitless",
    "nombre": "Limitless",
    "descripcion": "Una técnica cuyo poder solo iguala a su complejidad: Ilimitado permite manipular el espacio.",
    "dominio": {
      "nombre": "Unlimited Void",
      "nivel": 18,
      "texto": "Por fin, en el nivel 18, has aprendido a expandir tu propio dominio, mostrando los peligros del Vacío Ilimitado. Puedes crear un vacío en el espacio que hace que las víctimas reciban toda clase de estímulos e información sin fin, restringiendo sus procesos mentales y sus acciones. En iniciativa 20, todas las criaturas dentro de tu dominio que no te estén tocando deben hacer una salvación de Inteligencia. Si fallan, reciben 12d8 de daño psíquico, sus puntuaciones de Inteligencia, Sabiduría y Carisma pasan a ser 1, y quedan incapaces de lanzar conjuros, atacar, usar objetos mágicos, comprender el lenguaje o comunicarse de forma inteligible, además de caer inconscientes durante 1 minuto. Al final de cada minuto la criatura puede repetir la salvación, terminando estos efectos si tiene éxito. También pueden terminarse con Restauración Mayor o Deseo.",
      "costeCE": 20,
      "etiqueta": "Vacío Ilimitado"
    },
    "rasgos": [
      {
        "nombre": "Infinity",
        "nivel": 1,
        "costeCE": 1,
        "accion": "Acción adicional",
        "alcance": null,
        "texto": "A partir del nivel 1 obtienes la capacidad de usar tu manipulación del espacio para protegerte de forma eficaz. Como acción adicional por 1 punto de Energía Maldita, puedes envolverte en un campo de infinito matemático, con un coste de 1 punto de Energía Maldita al comienzo de tu turno. Cuando seas objetivo de un arma, conjuro, tirada de ataque de Energía Maldita o cualquier salvación procedente de fuentes ajenas a tu cuerpo, tira 1d6. Con un 4 o más, cualquier ataque o conjuro contra ti fracasa automáticamente y no llega a tocarte ni a dañarte de ninguna forma física. En el nivel 6 pasa a ser 3 o más, y 2 o más en el nivel 11.\nPuedes gastar 1 punto de Energía Maldita para sacar automáticamente un 6 en una tirada de Infinito. En el nivel 11 puedes gastar 2 puntos de Energía Maldita al comienzo de cada uno de tus turnos para sacar automáticamente un 6 en las tiradas de Infinito, y puedes activar Infinito como reacción a ser objetivo de un ataque o efecto que puedas ver.\nCuando realizas la acción de Esquivar con Infinito activo, obtienes ventaja en la tirada de 1d6 y puedes conceder sus beneficios a cualquier criatura a tu alcance.\nEste rasgo no funciona contra el veneno ni contra ataques que no puedas ver hasta el nivel 6.",
        "etiqueta": "Infinito"
      },
      {
        "nombre": "Lapse Blue",
        "nivel": 3,
        "costeCE": null,
        "accion": "Acción",
        "alcance": "30 pies",
        "texto": "En el nivel 3 puedes crear otro concepto imposible: los números negativos, que se manifiestan como espacio negativo. Como acción por EM hasta tu modificador, eliges un espacio desocupado a 30 pies o menos que puedas ver y creas una esfera de 5 pies hasta el comienzo de tu siguiente turno, mientras el espacio se corrige a sí mismo. Esto atrae a las criaturas en un radio de 5 pies por cada punto de EM gastado, forzando una salvación de Fuerza. Si fallan, reciben 2d8 + 1d8 por cada EM de daño de fuerza y son arrastradas al azul y agarradas. En el nivel 6, si fallan por 5 o más reciben daño máximo y quedan apresadas. Si tienen éxito, reciben la mitad del daño. Una criatura puede repetir la salvación al final de su turno.\nCuando gastas al menos 5 EM en Azul, puedes usar su forma de Máximo Rendimiento para que dure hasta un minuto. Como acción adicional, puedes mover la esfera 30 pies en cualquier dirección. Todas las criaturas atrapadas en ella se mueven también, y cualquier criatura que empiece su turno dentro del alcance debe hacer la salvación. Puedes terminar la técnica a voluntad.",
        "etiqueta": "Azul del Lapso"
      },
      {
        "nombre": "Teleportation",
        "nivel": 6,
        "costeCE": 5,
        "accion": "Acción",
        "alcance": null,
        "texto": "En el nivel 6 ha aumentado tu control sobre el azul y el espacio. Como acción, puedes teletransportarte a ti mismo o a otra criatura voluntaria que toques 10 pies por cada punto de Energía Maldita usado.\nPuedes teletransportar a una criatura adicional duplicando el coste en energía maldita. Además, mediante un voto vinculante puedes teletransportar a una criatura a un círculo de 5 pies que hayas preparado. Puedes teletransportar a una criatura voluntaria que toques a uno de esos círculos como acción por 5 puntos de energía maldita. Solo puedes tener un círculo por voto vinculante.",
        "etiqueta": "Teletransporte"
      },
      {
        "nombre": "Offensive Infinity",
        "nivel": 11,
        "costeCE": null,
        "accion": "Acción",
        "alcance": "10 pies",
        "texto": "En el nivel 11 has aprendido a llevar el infinito a un modo agresivo mediante entrenamiento ofensivo. Como acción, puedes gastar EM hasta tu modificador de Energía Maldita para amplificar Infinito. Todas las criaturas a 10 pies o menos deben hacer una salvación de Fuerza. Si fallan, son empujadas 10 pies en línea recta lejos de ti y reciben 2d8 de daño de fuerza por cada punto de energía maldita gastado. Si tienen éxito, reciben la mitad del daño y no son empujadas.\nSi se usa a Máximo Rendimiento, una criatura a 5 pies o menos hace esta salvación con desventaja.\nComo alternativa, puedes elegir un objetivo a 5 pies o menos de ti y a 10 pies o menos de un muro o estructura sólida, y gastar EM hasta tu modificador de EM como acción para aplastarlo contra él. El objetivo debe hacer una salvación de Fuerza: si falla, es lanzado contra el muro, recibe 3d8 de daño de fuerza por cada punto de Energía Maldita gastado y queda apresado hasta el comienzo de tu siguiente turno. Si tiene éxito, es empujado 5 pies y recibe la mitad del daño. Si te alejas más de 10 pies del objetivo, la técnica termina.\nSi se usa a Máximo Rendimiento, puedes gastar EM hasta tu modificador al comienzo de tu turno para mantener la técnica, forzando a la criatura a repetir la salvación.",
        "etiqueta": "Infinito Ofensivo"
      }
    ],
    "etiqueta": "Ilimitado"
  },
  {
    "clave": "love-rendezvous",
    "nombre": "Love Rendezvous",
    "descripcion": "Cita de Amor es una técnica basada en la Cruz del Sur. Marca criaturas u objetos con energía maldita y obliga a la estrella más baja a pasar por las demás antes de poder moverse.",
    "dominio": {
      "nombre": "Star Crossed Lovers",
      "nivel": 18,
      "texto": "En el nivel 18 has aprendido a expandir tu dominio. En iniciativa 20 puedes marcar a cualquier criatura dentro de él con cualquiera de tus estrellas disponibles. Como acción, puedes hacer que una criatura marcada con una de tus estrellas se mueva hasta 30 pies hacia otro objetivo marcado, recibiendo daño por colisión si impacta y contando como parte de tu acierto garantizado. Cualquier marca creada por tu dominio desaparece cuando este termina.",
      "costeCE": 20,
      "etiqueta": "Amantes Malditos por las Estrellas"
    },
    "rasgos": [
      {
        "nombre": "Love Rendezvous",
        "nivel": 1,
        "costeCE": 1,
        "accion": "Acción libre",
        "alcance": null,
        "texto": "A partir del nivel 1 posees una técnica muy compleja y has aprendido lo básico de su uso. Como acción libre al tocar a una criatura u objeto (puedes hacerlo contigo mismo) con energía maldita, o como parte de impactar con un golpe sin armas, puedes gastar 1 punto de energía maldita para marcar la energía maldita del objetivo con una estrella a tu elección. Solo puede haber una estrella en la energía maldita de una criatura a la vez, aunque la misma estrella puede aplicarse a la energía maldita de distintas personas simultáneamente. Puedes marcar con la misma estrella a tantas criaturas como tu modificador de Energía Maldita. Si marcas a una criatura, todo lo que lleve su energía maldita queda también marcado: shikigami, herramientas malditas, etc. Las estrellas disponibles son: ★Imai, ★Acrux, ★Mimosa, ★Ginan y ★Gacrux.\nAl marcar a una criatura aparece una luz centelleante sobre su cabeza. También puede encontrar el nombre de la estrella marcado en su cuerpo con una prueba de Sabiduría (Percepción).\nQuien esté marcado con una estrella debe seguir un orden secuencial si quiere intentar acercarse a otra estrella. Al moverse, debe ir directamente hacia la siguiente estrella del orden y tocarla, lo que le permite pasar a la siguiente. No hacerlo lo deja apresado hasta el comienzo de su siguiente turno, y todas las criaturas u objetos marcados con la misma estrella son atraídos hacia el punto con mayor energía maldita, siendo lanzados rápidamente contra él. El punto de mayor energía maldita recibe un dado de daño contundente por cada 5 pies recorridos por las otras estrellas y según su tamaño, mientras que los objetos y criaturas que se estrellen contra él reciben la mitad del daño. Consulta la tabla de daño:\nTamaño — Dado de daño\nDiminuto — 1d4\nPequeño — d6\nMediano — d8\nGrande — d10\nEnorme — d12\nGargantuesco —",
        "etiqueta": "Cita de Amor"
      },
      {
        "nombre": "2d12",
        "nivel": null,
        "costeCE": null,
        "accion": null,
        "alcance": null,
        "texto": "2d12.\nEl orden de las estrellas es: ★Imai → ★Acrux → ★Mimosa → ★Ginan → ★Gacrux.\nSi no existe un camino posible para que un objetivo siga el orden, no se ve afectado por la técnica hasta que se cree dicho camino, momento en el que vuelve a verse afectado de inmediato. Por ejemplo, si Gacrux se sitúa delante de Ginan para una criatura marcada con Acrux, la técnica deja de funcionar sobre ella, porque no hay forma de tocar a Ginan sin acercarse a Gacrux. En cuanto la criatura pasa a Gacrux y se abre un camino hacia Ginan, la técnica vuelve a funcionar y deberá tocar a Ginan antes de acercarse a Gacrux.\nLas estrellas duran 10 minutos o hasta que retires una o varias.\nLas criaturas no saben que están afectadas por la técnica hasta que sufren las consecuencias de no seguir el orden. Después pueden hacer una prueba de Percepción para encontrar la estrella. Una vez descubierta, pueden hacer una prueba de Sabiduría (Perspicacia) con desventaja contra tu CD de energía maldita para intentar comprender tu técnica, salvo que tengan el dote Percepción de Energía Maldita o conozcan la constelación de la Cruz del Sur, en cuyo caso ignoran la desventaja.",
        "etiqueta": "2d12"
      },
      {
        "nombre": "Effective Marking",
        "nivel": 3,
        "costeCE": null,
        "accion": "Reacción",
        "alcance": null,
        "texto": "En el nivel 3 has aprendido a marcar criaturas de forma más rápida y eficaz. Ahora puedes marcarlas con estrellas como reacción. Además, obtienes tantas reacciones adicionales como tu modificador de Energía Maldita, que solo pueden usarse para marcar a otras criaturas.",
        "etiqueta": "Marcado Efectivo"
      },
      {
        "nombre": "Gravity",
        "nivel": 6,
        "costeCE": null,
        "accion": null,
        "alcance": null,
        "texto": "En el nivel 6, la atracción de tu técnica se ha vuelto más fuerte. El daño de las criaturas al colisionar ignora ahora la resistencia al daño contundente. En el nivel 11 pasa a ser daño de fuerza y en el nivel 18 ignora también la resistencia al daño de fuerza.",
        "etiqueta": "Gravedad"
      },
      {
        "nombre": "Shining Stars",
        "nivel": 11,
        "costeCE": null,
        "accion": null,
        "alcance": null,
        "texto": "En el nivel 11 has mejorado con tu técnica y ya puedes tener más estrellas. La cantidad de estrellas del mismo tipo que puedes colocar aumenta al doble de tu modificador de Energía Maldita.",
        "etiqueta": "Estrellas Brillantes"
      }
    ],
    "etiqueta": "Cita de Amor"
  },
  {
    "clave": "miracle",
    "nombre": "Miracle",
    "descripcion": "Tu técnica borra tu recuerdo de los pequeños milagros cotidianos para guardarlos y usarlos cuando hagan falta.",
    "dominio": {
      "nombre": "Luck of the Draw",
      "nivel": 18,
      "texto": "Por fin, en el nivel 18, has dominado tu técnica y puedes expandir tu dominio. Expandirlo cuesta 2d20 EM y dura 1d4 minutos. Si no tienes suficiente Energía Maldita, debes reintentarlo en tu siguiente turno y volver a tirar los 2d20. Si expandes tu dominio como reacción a otra Expansión de Dominio, puedes elegir gastar 20 EM o tirar 2d20.\nEn iniciativa 20 obtienes 3 Milagros y dejas de tener límite máximo de Milagros. Dentro de tu dominio puedes gastar un Milagro en ti o en otra criatura cuando haga un ataque o use una técnica para imbuirla con tu acierto garantizado.",
      "costeCE": 20,
      "etiqueta": "Suerte del Sorteo"
    },
    "rasgos": [
      {
        "nombre": "Little Miracles",
        "nivel": 1,
        "costeCE": null,
        "accion": null,
        "alcance": null,
        "texto": "A partir del nivel 1, tu técnica te da fuerza cuando presencias buena fortuna. Cuando lo haces, obtienes un Milagro. Puedes tener hasta seis Milagros a la vez, almacenados como marcas en alguna parte de tu cuerpo. Obtienes 2 Milagros por cada milagro que presencies en el nivel 11 y 3 Milagros en el nivel 18.\nMilagro — Descripción\n¡Suerte!",
        "etiqueta": "Pequeños Milagros"
      },
      {
        "nombre": "Everyone loves a Jackpot!",
        "nivel": null,
        "costeCE": null,
        "accion": null,
        "alcance": null,
        "texto": "¡A todo el mundo le gusta un premio gordo!\nCuando tú o un aliado que puedas ver sacáis el resultado máximo en una tirada, obtienes un Milagro.\n¡Números iguales!",
        "etiqueta": "¡A todo el mundo le gusta un premio gordo!"
      },
      {
        "nombre": "Equal Numbers are supposed to be lucky, right?",
        "nivel": null,
        "costeCE": null,
        "accion": null,
        "alcance": null,
        "texto": "Los números iguales dan suerte, ¿no?\nCuando tú o un aliado que puedas ver sacáis dos números iguales uno detrás de otro, obtienes un Milagro.\n¡Tesoro!",
        "etiqueta": "Los números iguales dan suerte, ¿no?"
      },
      {
        "nombre": "Finding free stuff is always cool!",
        "nivel": null,
        "costeCE": null,
        "accion": null,
        "alcance": null,
        "texto": "¡Encontrar cosas gratis siempre mola!\nCuando tú o un aliado que puedas ver encontráis un objeto que valga 1.000 $ o más, obtienes un Milagro.",
        "etiqueta": "¡Encontrar cosas gratis siempre mola!"
      },
      {
        "nombre": "Overcoming Hardship",
        "nivel": null,
        "costeCE": null,
        "accion": null,
        "alcance": null,
        "texto": "Superar la adversidad es algo poco común en este mundo tan duro, así que cada vez que lo conseguimos es un milagro.\nCuando tú o una criatura que puedas ver superáis una tirada que teníais con desventaja, obtienes un Milagro.",
        "etiqueta": "Superar la Adversidad"
      },
      {
        "nombre": "Blind Luck",
        "nivel": null,
        "costeCE": null,
        "accion": "Reacción",
        "alcance": null,
        "texto": "Una vez por ronda, cuando recibes daño, puedes gastar un Milagro para reducir el daño entrante en Xd4, siendo X tu modificador de EM. Sumas tu bonificador de competencia al resultado y reduces el daño en esa cantidad. También puedes hacerlo como reacción por un Milagro y 1 EM.\nUsado de esa forma, el d4 pasa a d6 y sumas tu bonificador de competencia dos veces.",
        "etiqueta": "Suerte Ciega"
      },
      {
        "nombre": "Miraculous Outcome",
        "nivel": 3,
        "costeCE": null,
        "accion": "Reacción",
        "alcance": null,
        "texto": "En el nivel 3 puedes alterar el destino de forma consciente. Como reacción a fallar una tirada, puedes gastar 1 Milagro y 1 EM para sumarle 1d6 y convertirla potencialmente en un éxito. Aumenta a 1d8 en el nivel 6 y a 1d10 en el nivel 11.",
        "etiqueta": "Desenlace Milagroso"
      },
      {
        "nombre": "Deadly Miracle",
        "nivel": 6,
        "costeCE": null,
        "accion": null,
        "alcance": null,
        "texto": "En el nivel 6 has aprendido que de las dificultades nacen los milagros. Tu técnica te permite ahuyentar la muerte por algún milagro. Cuando te impacta un ataque o fallas una salvación que fuera a reducirte a 0 puntos de golpe o a matarte de golpe, puedes gastar 2 Milagros y 2 EM para superar la salvación o sobrevivir al ataque sin recibir daño ni efectos adicionales, escapando por completo por lo que parece pura chiripa.\nMientras tengas al menos 1 Milagro, haces las salvaciones de muerte con ventaja.\nEn el nivel 11 puedes usar este rasgo contra un ataque o efecto que fuera a reducirte a la mitad o menos de tus puntos de golpe máximos.",
        "etiqueta": "Milagro Mortal"
      },
      {
        "nombre": "Fated for Fortune",
        "nivel": 11,
        "costeCE": null,
        "accion": null,
        "alcance": null,
        "texto": "En el nivel 11 comprendes que para ti no hay futuro malo, ¡solo un camino hacia la fortuna empedrado de milagros! Si sacas 20 o más usando Desenlace Milagroso, se considera un éxito crítico como si hubieras sacado un 20 natural (no puedes tirar para Flash Negro ni obtener un Milagro).",
        "etiqueta": "Predestinado a la Fortuna"
      }
    ],
    "etiqueta": "Milagro"
  },
  {
    "clave": "missile-fist",
    "nombre": "Missile Fist",
    "descripcion": "Puedes lanzar una andanada de puños gigantes contra tus oponentes.",
    "dominio": {
      "nombre": "Unrelenting Ring of Spirit",
      "nivel": 18,
      "texto": "En el nivel 18 has aprendido a expandir tu dominio. En iniciativa 20, unos Puños Misil gigantes hacen 8d8 de daño necrótico a todas las criaturas y las derriban. Como acción, puedes elegir a cualquier criatura de tu dominio como objetivo de un solo Puño Misil sin gastar energía maldita.",
      "costeCE": 20,
      "etiqueta": "Anillo Implacable del Espíritu"
    },
    "rasgos": [
      {
        "nombre": "Missile Impact",
        "nivel": 1,
        "costeCE": 1,
        "accion": "Acción adicional",
        "alcance": "20 pies",
        "texto": "A partir del nivel 1 puedes gastar 1 punto de energía maldita como acción adicional para materializar puños gigantes de energía maldita. Hasta el final de tu turno puedes sustituir cualquiera de tus ataques por un Puño Misil, haciendo un ataque de Energía Maldita a distancia contra una criatura a 20 pies o menos. Un Puño Misil inflige 1d8 + tu modificador de EM de daño necrótico al impactar. Como parte de la acción adicional con la que activas esta técnica, puedes hacer un ataque de Puño Misil adicional. Si usas Puño Misil contra una criatura a 5 pies o menos, puedes hacer en su lugar un ataque de Energía Maldita cuerpo a cuerpo que puede usar tu modificador de Fuerza o Destreza para las tiradas de ataque y daño.\nEl daño de tu Puño Misil aumenta a 2d8 en el nivel 6, 3d8 en el nivel 11 y 4d8 en el nivel 18.",
        "etiqueta": "Impacto de Misil"
      },
      {
        "nombre": "Devastating Barrage",
        "nivel": 3,
        "costeCE": null,
        "accion": null,
        "alcance": null,
        "texto": "En el nivel 3, cuando usas tu Puño Misil, puedes gastar energía maldita adicional hasta tu modificador de Energía Maldita para hacer un ataque de Puño Misil más por cada punto gastado. Además, el alcance de tus Puños Misil aumenta a 30 pies, y otros 20 pies más en los niveles 6, 11 y 18.\nSi impactas con un Puño Misil a una criatura de tamaño Grande o menor, en lugar de infligir daño puedes optar por agarrarla durante 1 minuto. Si impactas con un Puño Misil a una criatura agarrada de tamaño Grande o menor, en lugar de infligir daño puedes optar por apresarla durante 1 minuto. La criatura puede hacer una salvación de Fuerza contra tu CD de salvación de EM al final de su turno para escapar de tu técnica: si tiene éxito, puede retirar uno de los Puños Misil y eliminar la condición de agarrado o apresado. Estas condiciones terminan si quedas incapacitado.",
        "etiqueta": "Andanada Devastadora"
      },
      {
        "nombre": "Unrelenting Fury",
        "nivel": 6,
        "costeCE": 3,
        "accion": "Acción",
        "alcance": "30 pies",
        "texto": "En el nivel 6 has aprendido que lo único que importa es una ofensiva fuerte. Como acción por 3 EM, creas un cono de 30 pies de Puños Misil. Todas las criaturas dentro del cono deben hacer una salvación de Fuerza.\nSi fallan, reciben 2d8 de daño necrótico por cada ataque que puedas hacer con una acción y quedan derribadas. Si tienen éxito, reciben la mitad del daño y no quedan derribadas. Puedes gastar tu acción adicional para aumentar el daño en 2d8. Puedes gastar energía maldita hasta tu modificador de EM para aumentar el daño en 2d8 por cada punto.",
        "etiqueta": "Furia Implacable"
      },
      {
        "nombre": "Maximum: Brutal Bombardment",
        "nivel": 11,
        "costeCE": 6,
        "accion": "Turno completo",
        "alcance": "50 pies",
        "texto": "En el nivel 11 puedes combinar tus Puños Misil en un ataque mayor y más brutal. Como acción de turno completo (acción + acción adicional + movimiento) por 6 EM, creas una oleada de Puños Misil. Una criatura a 50 pies o menos debe hacer una salvación de Fuerza. Si falla, recibe 3d8 + 3d8 de daño necrótico por cada ataque que puedas hacer con una acción (contando como un Puño Misil adicional para el alcance) y queda derribada. Si el objetivo es una criatura, recibe además 4d10 de daño contundente por el aplastamiento. Si tiene éxito, recibe la mitad del daño necrótico y nada de daño contundente. Si el objetivo es un objeto o estructura, recibe daño máximo.\nTodas las criaturas a 5 pies o menos del objetivo (+5 pies por cada Puño Misil) deben hacer una salvación de Fuerza o ser aplastadas igualmente, recibiendo el daño necrótico de la oleada de Puños Misil si fallan o la mitad si tienen éxito. Los objetos y estructuras fallan automáticamente esta salvación. Puedes gastar energía maldita hasta tu modificador de EM para aumentar el daño en 3d8 por cada punto gastado, contando como un Puño Misil adicional.",
        "etiqueta": "Máximo: Bombardeo Brutal"
      }
    ],
    "etiqueta": "Puño Misil"
  },
  {
    "clave": "moon-dregs",
    "nombre": "Moon Dregs",
    "descripcion": "Tu técnica genera un veneno único tuyo y viene acompañada de tu propio shikigami, que ayuda a manifestarlo.",
    "dominio": {
      "nombre": "Liberation Rite of Water and Land",
      "nivel": 18,
      "texto": "Por fin, en el nivel 18, has creado un dominio impregnado de tu técnica. El aire está lleno de toxinas y parece que estés bajo el agua, contando como terreno difícil salvo que tengas velocidad de nado. Las criaturas pueden seguir respirando con normalidad.\nEn iniciativa 20, todas las criaturas de tu dominio reciben 8d6 de daño de veneno o de ácido. Los ataques de Posos de Luna quedan imbuidos con tu acierto garantizado y nadan alrededor tantas medusas shikigami diminutas como tu modificador de energía maldita, también imbuidas con tu acierto garantizado. Puedes darles órdenes como acción. Cuentan como Posos de Luna, solo pueden hacer 1 ataque y tienen 30 puntos de golpe.",
      "costeCE": 20,
      "etiqueta": "Rito de Liberación del Agua y la Tierra"
    },
    "rasgos": [
      {
        "nombre": "Lunar Jellyfish",
        "nivel": 1,
        "costeCE": 5,
        "accion": "Acción",
        "alcance": null,
        "texto": "A partir del nivel 1 puedes usar tu acción para invocar una medusa shikigami que dura 8 horas y usa tu bonificador de competencia. Puedes gastar 1 punto de energía maldita adicional para cambiar su tamaño entre diminuto y grande como acción. Posos de Luna solo realiza la acción de Esquivar salvo que le des órdenes con tu acción adicional cada turno. Puedes invocarla gratis una vez por descanso largo y después por 5 puntos de energía maldita. Cuando Posos de Luna es destruida, no puede volver a invocarse durante 1 minuto.",
        "etiqueta": "Medusa Lunar"
      },
      {
        "nombre": "Poisonous Cursed Energy",
        "nivel": 3,
        "costeCE": 1,
        "accion": null,
        "alcance": null,
        "texto": "En el nivel 3, tu energía maldita adquiere propiedades tóxicas que se filtran en Posos de Luna y la potencian. Una vez por turno, cuando tú o Posos de Luna impactáis a una criatura con un ataque cuerpo a cuerpo en tu turno, puedes gastar 1 punto de energía maldita para que el ataque inflija 2d6 de daño de veneno adicional. Aumenta a 4d6 en el nivel 6, 6d8 en el nivel 11 y 6d10 en el nivel 18. Este daño no se amplifica con un golpe crítico.\nPuedes sustituir cualquiera de tus ataques del turno por un ataque de Posos de Luna.",
        "etiqueta": "Energía Maldita Venenosa"
      },
      {
        "nombre": "Noxious Poison",
        "nivel": 6,
        "costeCE": null,
        "accion": null,
        "alcance": null,
        "texto": "En el nivel 6, tu energía maldita se vuelve más corrosiva y nociva, y se filtra todavía más en Posos de Luna. Cuando usas Energía Maldita Venenosa, la criatura debe hacer una salvación de Constitución o quedar envenenada durante 1 minuto. Puede repetir la salvación al final de sus turnos, terminando el efecto si tiene éxito. Mientras esté envenenada así, sufre un nivel temporal de agotamiento.\nPosos de Luna puede hacer ahora dos ataques al realizar la acción de Atacar y puede conceder a una criatura cobertura de tres cuartos mientras ocupa su espacio, y cobertura total en el nivel 11.",
        "etiqueta": "Veneno Nocivo"
      },
      {
        "nombre": "Cleansing of Purity",
        "nivel": 11,
        "costeCE": null,
        "accion": null,
        "alcance": null,
        "texto": "En el nivel 11 puedes sumar tu modificador de Energía Maldita a la CA de Posos de Luna, así como a sus puntuaciones de Fuerza, Destreza y Constitución. Posos de Luna hace ahora tres ataques al realizar la acción de Atacar.",
        "etiqueta": "Purga de la Pureza"
      }
    ],
    "etiqueta": "Posos de Luna"
  },
  {
    "clave": "mythical-beast-amber",
    "nombre": "Mythical Beast Amber",
    "descripcion": "Posees una técnica que transforma la esencia misma de tu energía en electricidad. Su verdadero poder, sin embargo, ni siquiera tú lo conoces.",
    "dominio": {
      "nombre": "Lightning God’s Realm",
      "nivel": 18,
      "texto": "Por fin, en el nivel 18, has afinado tu control sobre la energía hasta convertirlo en una expansión de dominio. A partir de la iniciativa 20, todas las criaturas de tu dominio reciben 3 cargas positivas sin límite de cargas.",
      "costeCE": 20,
      "etiqueta": "Reino del Dios del Relámpago"
    },
    "rasgos": [
      {
        "nombre": "Electric Energy",
        "nivel": 1,
        "costeCE": 1,
        "accion": null,
        "alcance": null,
        "texto": "A partir del nivel 1, puede que aún no conozcas tu técnica maldita, pero has alcanzado un dominio descomunal de tu energía. Una vez por turno, cuando infliges daño con un ataque cuerpo a cuerpo, puedes gastar 1 punto de energía maldita para sumar 1d10 de daño de relámpago al total. Aumenta a 2d10 en el nivel 3, 3d10 en el nivel 6, 4d10 en el nivel 11, 5d10 en el nivel 14 y 6d10 en el nivel 18.",
        "etiqueta": "Energía Eléctrica"
      },
      {
        "nombre": "Lightning Body",
        "nivel": 3,
        "costeCE": null,
        "accion": null,
        "alcance": null,
        "texto": "En el nivel 3, tu energía maldita electrifica constantemente todo tu cuerpo y hace que tus reacciones sean instantáneas. Alrededor de tus ojos aparecen marcas de relámpago, señal de que tu energía te recarga sin cesar. Puedes sumar tu modificador de Energía Maldita a tus tiradas de iniciativa y ya puedes usar el rasgo Energía Eléctrica dos veces por turno.",
        "etiqueta": "Cuerpo de Relámpago"
      },
      {
        "nombre": "Lightning Discharge",
        "nivel": 6,
        "costeCE": null,
        "accion": "Acción",
        "alcance": "60 pies",
        "texto": "Al alcanzar el nivel 6, tu control sobre la técnica ha mejorado hasta el punto de poder separar las cargas eléctricas. Tras impactar a una criatura con Energía Eléctrica, puedes marcarla con una carga positiva durante 1 minuto. Puedes tener sobre un objetivo tantas cargas como el doble de tu modificador de Energía Maldita. Como acción puedes gastar cargas para liberar un rayo contra una criatura a 60 pies o menos, que se dirige directamente hacia las cargas acumuladas e inflige tantos d12 como cargas.\nA partir del nivel 11, esto adquiere el efecto de amputación de la Tabla de Daño de Miembros.",
        "etiqueta": "Descarga de Relámpago"
      },
      {
        "nombre": "Mythical Beast Amber Release",
        "nivel": 11,
        "costeCE": 8,
        "accion": "Acción",
        "alcance": null,
        "texto": "Al alcanzar el nivel 11 has aprendido por fin tu técnica innata y su terrible precio. Una vez activada, esta técnica reconstruye la carne del usuario para manifestar fenómenos que puede crear la electricidad, convertida a partir de su energía maldita. Sin embargo, como la técnica hace que el cuerpo del usuario supere los límites humanos, solo puede usarse una vez antes de que su cuerpo colapse al concluir. Como acción por 8 puntos de energía maldita, tu cuerpo empieza a llenarse de energía maldita eléctrica y crece constantemente en poder durante un breve periodo. Empiezas en la Fase 1 y cada 5 rondas pasas a la siguiente. Como acción adicional puedes gastar EM para acelerar la transformación 1 ronda por cada 2 EM. Puedes desactivar la forma en cualquier momento como acción adicional, pero según la fase alcanzada la desactivación provoca más retroceso. Tras tu quinta ronda en la Fase 5, esta termina al instante y mueres en el acto:\nFase — Beneficios — Efectos secundarios al desactivar",
        "etiqueta": "Liberación del Ámbar de la Bestia Mítica"
      },
      {
        "nombre": "Stage 1",
        "nivel": null,
        "costeCE": null,
        "accion": null,
        "alcance": null,
        "texto": "Fase 1.\n+2 a FUE, DES y CON ignorando límites. Inmunidad al relámpago. +20 pies de movimiento.\nDebes hacer una salvación de Constitución CD 10: si fallas, ganas 1 nivel de agotamiento; si tienes éxito, no sufres nada.",
        "etiqueta": "Fase 1"
      },
      {
        "nombre": "Stage 2",
        "nivel": null,
        "costeCE": null,
        "accion": null,
        "alcance": null,
        "texto": "Fase 2.\n+3 a FUE, DES y CON ignorando límites. Inmunidad al relámpago. +40 pies de movimiento. +1 ataque.\nDebes hacer una salvación de Constitución CD 15: si fallas, ganas 2 niveles de agotamiento; si tienes éxito, solo 1.",
        "etiqueta": "Fase 2"
      },
      {
        "nombre": "Stage 3",
        "nivel": null,
        "costeCE": null,
        "accion": null,
        "alcance": null,
        "texto": "Fase 3.\n+4 a FUE, DES y CON ignorando límites. Inmunidad al relámpago. +60 pies de movimiento. +1 ataque, +1 acción adicional.\nDebes hacer una salvación de Constitución CD 20: si fallas, ganas 3 niveles de agotamiento; si tienes éxito, solo 2.",
        "etiqueta": "Fase 3"
      },
      {
        "nombre": "Stage 4",
        "nivel": null,
        "costeCE": null,
        "accion": null,
        "alcance": null,
        "texto": "Fase 4.\n+5 a FUE, DES y CON ignorando límites. Inmunidad al relámpago. +80 pies de movimiento. +1 acción, +1 acción adicional.\nDebes hacer una salvación de Constitución CD 25: si fallas, ganas 4 niveles de agotamiento; si tienes éxito, solo 3.",
        "etiqueta": "Fase 4"
      },
      {
        "nombre": "Stage 5",
        "nivel": null,
        "costeCE": 10,
        "accion": "Acción",
        "alcance": "30 pies",
        "texto": "Fase 5.\n+6 a FUE, DES y CON ignorando límites. Inmunidad al relámpago. +100 pies de movimiento. +2 acciones, +1 acción adicional.\nDebes hacer una salvación de Constitución CD 30: si fallas, ganas 6 niveles de agotamiento; si tienes éxito, solo 5.\nTu cuerpo se va alterando poco a poco mientras estás en esta forma, obteniendo lo siguiente según avanza.\nGarra Maldita (Fase 1). Al activar esta forma, tu energía maldita rodea tus manos y aumenta tu potencia de ataque general. Tus golpes sin armas infligen ahora uno de estos tipos de daño: trueno, relámpago, fuego, fuerza o frío, y añaden un dado de daño adicional + 1d10 de daño de relámpago.\nEstruendo (Fase 2). Al llegar a la Fase 2, tu boca empieza a cubrirse de energía maldita y te permite emitir potentes descargas sonoras. Como acción, haz una tirada de ataque de energía maldita contra una criatura a 30 pies o menos. Al impactar inflige 6d10 de daño de relámpago. Impactes o falles, todas las criaturas a 15 pies o menos del objetivo deben hacer una salvación de Constitución: si fallan, reciben 6d6 de daño de trueno y quedan ensordecidas hasta el comienzo de tu siguiente turno; si tienen éxito, reciben la mitad.\nArmadura de Relámpago (Fase 3). Al llegar a la Fase 3, tu torso y tus piernas empiezan a llenarse de energía maldita. Obtienes una reducción de daño igual a tu modificador de Energía Maldita.\nVisión de Rayos X (Fase 4). Al llegar a la Fase 4, tu cabeza queda completamente llena de energía maldita, que incluso te concede ojos nuevos. Obtienes visión verdadera de 120 pies y además puedes ver todos los rasgos de una criatura a tu elección como acción adicional.\nHaz Maldito (Fase 5). Al llegar a la Fase 5, tu propia energía maldita ha mejorado. Como acción por 10 puntos de energía maldita, lanzas un enorme haz de energía maldita en una línea de 30 pies que obliga a todas las criaturas de esa línea a hacer una salvación de Destreza. Si fallan, reciben 10d10 de daño de fuerza y quedan cegadas hasta el comienzo de tu siguiente turno; si tienen éxito, reciben la mitad del daño y no quedan cegadas. Puedes invertir energía maldita adicional en esta técnica: cada punto añade 1d10 de daño de fuerza y +1 a su CD.",
        "etiqueta": "Fase 5"
      }
    ],
    "etiqueta": "Ámbar de la Bestia Mítica"
  },
  {
    "clave": "new-shadow-style",
    "nombre": "New Shadow Style",
    "descripcion": "Naciste sin técnica innata, pero para compensarlo aprendes un secreto especial. Un dominio para los débiles.",
    "dominio": null,
    "rasgos": [
      {
        "nombre": "New Shadow Style: Simple Domain",
        "nivel": 1,
        "costeCE": null,
        "accion": "Acción adicional",
        "alcance": null,
        "texto": "A partir del nivel 1 obtienes el dote Dominio Simple con los siguientes beneficios:\nPuedes activar Dominio Simple gratis tantas veces por descanso largo como tu bonificador de competencia.\nPuedes activar Dominio Simple como acción adicional.\nEl área del Dominio Simple puede ser de hasta 15 pies en lugar de 10.",
        "etiqueta": "Nuevo Estilo de la Sombra: Dominio Simple"
      },
      {
        "nombre": "Batto Sword Draw",
        "nivel": 3,
        "costeCE": 3,
        "accion": "Acción",
        "alcance": null,
        "texto": "En el nivel 3 has aprendido la técnica más rápida del Nuevo Estilo de la Sombra. Como acción por 3 EM mientras empuñas un arma cuerpo a cuerpo, puedes hacer una tirada de ataque con ventaja contra tantos objetivos como tu bonificador de competencia que estén dentro de la mitad de tu velocidad de movimiento y de tu alcance. Terminas tu turno detrás del objetivo más lejano sin provocar ataques de oportunidad.",
        "etiqueta": "Desenvaine Batto"
      },
      {
        "nombre": "Evening Moon Sword Drawing",
        "nivel": 6,
        "costeCE": null,
        "accion": null,
        "alcance": null,
        "texto": "Al alcanzar el nivel 6 adoptas una postura agachada. Cuando una criatura entra o sale voluntariamente de tu Dominio Simple, puedes hacer un ataque con arma contra ella. Al impactar, puedes elegir entre gastar EM hasta tu modificador de energía maldita para infligir un dado de daño adicional por cada punto gastado, u obtener un bonificador a tu CA y a tus salvaciones igual a la EM gastada hasta el comienzo de tu siguiente turno. Solo puedes hacer este ataque una vez por ronda y por criatura, es decir, una vez contra cada una.",
        "etiqueta": "Desenvaine de la Luna Vespertina"
      },
      {
        "nombre": "Moonlight Veil",
        "nivel": 11,
        "costeCE": 1,
        "accion": "Acción adicional",
        "alcance": null,
        "texto": "A partir del nivel 11 puedes gastar 1 punto de energía maldita como acción adicional para imbuir tu arma con tu dominio simple durante 1 minuto. Puedes sumar tu modificador de Energía Maldita a las tiradas de ataque y daño de los ataques con armas cuerpo a cuerpo o golpes sin armas. Cuando usas esta técnica ignoras cualquier penalización por usar un arma rota.",
        "etiqueta": "Velo de Luz de Luna"
      },
      {
        "nombre": "Perfect Shadow Style",
        "nivel": 18,
        "costeCE": null,
        "accion": "Acción adicional",
        "alcance": null,
        "texto": "Por fin, en el nivel 18, alcanzas la cima del Nuevo Estilo de la Sombra. Tu Dominio Simple obtiene los siguientes beneficios:\nEl Dominio Simple no cuesta energía maldita.\nPuedes moverte libremente y mantener el Dominio Simple.\nEl alcance de cualquier técnica del Nuevo Estilo de la Sombra puede ampliarse hasta 60 pies como acción adicional hasta el final de tu turno.\nCuando extiendes el alcance de tu Dominio Simple sobre una criatura, puedes hacer dos ataques con arma contra una sola criatura como acción libre (sea cual sea la distancia). Puedes hacerlo tantas veces por descanso largo como tu bonificador de competencia.",
        "etiqueta": "Estilo de la Sombra Perfecto"
      }
    ],
    "etiqueta": "Nuevo Estilo de la Sombra"
  },
  {
    "clave": "pachinko-fever",
    "nombre": "Pachinko Fever",
    "descripcion": "¿Sabías que la mayoría de los jugadores lo dejan justo antes de su gran premio? Esperemos que tú no, porque fallar puede significar la muerte, pero la suerte te acompaña.",
    "dominio": {
      "nombre": "Idle Death Gamble",
      "nivel": 3,
      "texto": "En el nivel 3 obtienes acceso a tu expansión de dominio. Una vez por descanso largo puedes expandirlo gratis, llevándote a ti y a todas las criaturas que elijas dentro de 175 pies a un semiplano que recuerda a una estación de metro mientras empieza a sonar música. Este dominio es No Letal con Choque Antidominio, tal y como se indica en los Dominios No Letales, y no puede reaccionarse a él salvo que el usuario contrario tenga un dominio con al menos 400 puntos de refinamiento y más refinamiento que tú.\nObtienes tres tipos de ataques de pachinko que pueden usarse como acción adicional; cada uno aumenta la «expectativa» en un porcentaje.\nBolas Verdes. Como acción adicional por 1 punto de energía maldita, haz una tirada de ataque de energía maldita a distancia contra un objetivo a 30 pies o menos. Inflige 1d4 de daño contundente al impactar y sube la expectativa un 10 %.\nBarra Roja. Como acción adicional por 3 puntos de energía maldita, haz una tirada de ataque de energía maldita cuerpo a cuerpo contra un objetivo. Inflige 1d8 de daño contundente al impactar y sube la expectativa un 25 %.\nAtaque de la Puerta Dorada del Tren. Como acción adicional por 4 puntos de energía maldita, haz una tirada de ataque de energía maldita cuerpo a cuerpo o a distancia contra un objetivo a 30 pies o menos. Al impactar, el objetivo recibe 1d12 de daño contundente y debe hacer una salvación de Fuerza o quedar apresado hasta el final de tu turno. Este ataque sube la expectativa un 50 %.\nPuedes consumir la expectativa en cualquier momento usando tu acción adicional para hacer tu apuesta y desencadenar un evento.\nHay 4 tipos de eventos posibles. Para saber cuál ocurre, tira 1d20 + tu bonificador de expectativa. Obtienes +1 por cada 10 % de expectativa, hasta un máximo de +19 al 190 %.\nNúmero — Tipo de evento — Descripción — Dado de premio\n1-9 — Puerta de Transporte — ¿Conseguirán entrar? — d12\n10-14 — Discusión por el Asiento — ¿Logrará sentarse? — d10\n15-18 — Apretujón — ¿Llegarán al baño? — d8\n19-20 — Último Tren — ¿Cogerán el tren?",
      "costeCE": 1,
      "etiqueta": "Apuesta Mortal Ociosa"
    },
    "rasgos": [
      {
        "nombre": "Great Luck",
        "nivel": 1,
        "costeCE": null,
        "accion": null,
        "alcance": null,
        "texto": "A partir del nivel 1, la suerte se ha puesto de tu lado y puedes usarla contra tus enemigos. Una vez por descanso largo puedes forzar que una de tus tiradas sea crítica (no puedes tirar para flash negro).",
        "etiqueta": "Gran Suerte"
      },
      {
        "nombre": "d6",
        "nivel": null,
        "costeCE": null,
        "accion": null,
        "alcance": null,
        "texto": "d6.\nUna vez comenzado un evento, tira 1d10 para ver cuántas rondas dura. Si tu dominio termina, tiras de inmediato.\nNúmero sacado — Multiplicador\n1-12 — 3\n13-15 — 4\n16-17 — 5\n18-19 — 10\n20 —",
        "etiqueta": "d6"
      },
      {
        "nombre": "Rainbow",
        "nivel": null,
        "costeCE": 20,
        "accion": null,
        "alcance": null,
        "texto": "Arcoíris.\nAl final del evento debes tirar 1d20 (sumando también la expectativa a esta tirada, +1 por cada 10 %) para averiguar si ganas el bono multiplicador o el raro bono «Arcoíris». Puedes repetir todos los dados de premio tantas veces como tu multiplicador; si sale «Arcoíris», tienes premio gordo automático en ese evento. Al final del evento tirarás 3dX, con el valor de los dados definido por el evento. Si salen 3 números iguales, ganas el premio gordo. Al conseguirlo, la expansión de dominio se deshace sin los efectos de la Sobrecarga de Técnica, tu energía maldita se vuelve infinita y te vuelves inmortal.\nObtienes los siguientes beneficios durante 4 rondas:\nTu energía maldita se recarga por completo al comienzo de tu turno.\nRecibes los efectos de la Técnica Maldita Inversa como si hubieras gastado energía maldita hasta tu modificador de Energía Maldita al comienzo de tus turnos. Además, no puedes bajar de 1 punto de golpe y curas todas tus heridas.\nRecuperas un uso gratuito de Apuesta Mortal Ociosa.\nTras gastar todos tus usos, puedes volver a usar tu dominio por 20 puntos de Energía Maldita.",
        "etiqueta": "Arcoíris"
      },
      {
        "nombre": "On a Roll",
        "nivel": 6,
        "costeCE": null,
        "accion": null,
        "alcance": null,
        "texto": "Al alcanzar el nivel 6, tras activar Apuesta Mortal Ociosa y conseguir un premio gordo, obtienes ventaja al hacer la tirada de Evento o la de Multiplicador dentro de tu siguiente dominio.",
        "etiqueta": "En Racha"
      },
      {
        "nombre": "The Fever",
        "nivel": null,
        "costeCE": null,
        "accion": null,
        "alcance": null,
        "texto": "Al alcanzar el nivel 11, después de entrar en tu premio gordo, empiezas a acumular puntos de fiebre. Una vez por ronda, cuando bajas a un punto de golpe, ganas un punto de fiebre. Puedes tener tantos como tu bonificador de competencia, y los no usados desaparecen al terminar el combate. Puedes gastar un punto de fiebre para obtener uno de estos efectos:\nPuedes elegir asestar un golpe crítico (sin flash negro).\nObtienes una acción adicional.\nSumas +10 a una salvación o prueba de característica.",
        "etiqueta": "La Fiebre"
      },
      {
        "nombre": "Luckiest Sorcerer Alive",
        "nivel": 18,
        "costeCE": null,
        "accion": "Acción libre",
        "alcance": null,
        "texto": "En el nivel 18 tiras 3d20 al decidir tu multiplicador y puedes elegir qué resultado usar. Tu técnica maldita inversa te hace recuperar puntos de golpe como si hubieras gastado energía maldita igual al doble de tu modificador de Energía Maldita, y puedes usar la Técnica Maldita Inversa como acción libre mientras tengas el bono de premio gordo.\nAdemás, la duración de tu premio gordo pasa a ser de tantos minutos como tu modificador de Energía Maldita (mínimo 1).",
        "etiqueta": "El Hechicero con más Suerte del Mundo"
      }
    ],
    "etiqueta": "Fiebre del Pachinko"
  },
  {
    "clave": "pain-killer",
    "nombre": "Pain Killer",
    "descripcion": "Aunque no puedes curar, sí puedes evitar que las heridas vayan a peor.",
    "dominio": {
      "nombre": "Medical Clinic",
      "nivel": 18,
      "texto": "Por fin, en el nivel 18, has aprendido a expandir tu dominio. En iniciativa 20, tú y todas las criaturas que elijas quedáis bajo los efectos de Analgésico. Puedes usar Calmante como acción libre sin coste de energía maldita y sin gastar reacción, pero solo una vez por instancia de daño.",
      "costeCE": 20,
      "etiqueta": "Clínica Médica"
    },
    "rasgos": [
      {
        "nombre": "Pain Killer",
        "nivel": 1,
        "costeCE": 1,
        "accion": "Acción adicional",
        "alcance": "5 pies",
        "texto": "A partir del nivel 1 puedes usar tu técnica para impedir que las heridas empeoren. Como acción adicional por 1 EM, puedes hacer un símbolo con la mano y tocar a una criatura a 5 pies o menos. Si esa criatura está recibiendo daño continuado, haces que ese daño se detenga y la criatura obtiene puntos de golpe temporales iguales a tu modificador de EM + tu nivel durante 1 hora. Esto no impide que nuevos efectos la afecten. Además obtienes competencia en Medicina.",
        "etiqueta": "Analgésico"
      },
      {
        "nombre": "Practiced Hands",
        "nivel": 3,
        "costeCE": 1,
        "accion": "Acción libre",
        "alcance": "5 pies",
        "texto": "En el nivel 3 puedes usar Analgésico sobre todas las criaturas voluntarias a 5 pies o menos como acción libre en tu turno, gastando 1 EM por cada criatura. Aumenta a 10 pies en el nivel 6 y a 15 pies en el nivel 11.",
        "etiqueta": "Manos Expertas"
      },
      {
        "nombre": "Pain Breaker",
        "nivel": 6,
        "costeCE": null,
        "accion": null,
        "alcance": null,
        "texto": "En el nivel 6, cuando usas Analgésico sobre una criatura, esta pierde además una condición a tu elección y, si estaba haciendo salvaciones de muerte, queda estabilizada de inmediato. Ahora obtienes pericia en Medicina.",
        "etiqueta": "Rompedolor"
      },
      {
        "nombre": "Analgesic",
        "nivel": 11,
        "costeCE": 4,
        "accion": "Reacción",
        "alcance": "10 pies",
        "texto": "En el nivel 11, cuando una criatura que puedas ver a 10 pies o menos fuera a recibir daño, puedes reducirlo a la mitad como reacción por 4 EM.",
        "etiqueta": "Calmante"
      }
    ],
    "etiqueta": "Analgésico"
  },
  {
    "clave": "paralyzing-gaze",
    "nombre": "Paralyzing Gaze",
    "descripcion": "Tu técnica te permite paralizar a los demás con una simple mirada.",
    "dominio": {
      "nombre": "Chamber of Fractured Reflections",
      "nivel": 18,
      "texto": "En el nivel 18 has aprendido a expandir tu dominio. En iniciativa 20, tres criaturas que elijas dentro de él sufren los efectos de Ojos Inmovilizadores. En cada iniciativa 20 puedes cambiar el objetivo del acierto garantizado de tu dominio. El dominio adopta el aspecto de varios espejos que reflejan tu mirada desde todos los ángulos, lo que hace imposible romper la línea de visión dentro de él.",
      "costeCE": 20,
      "etiqueta": "Cámara de Reflejos Fracturados"
    },
    "rasgos": [
      {
        "nombre": "Immobilizing Eyes",
        "nivel": 1,
        "costeCE": 2,
        "accion": "Acción",
        "alcance": "60 pies",
        "texto": "A partir del nivel 1 obtienes la capacidad de ralentizar a cualquiera que tengas en tu línea de visión. Como acción por 2 EM, fuerzas a una criatura a 60 pies o menos a hacer una salvación de Destreza. Si falla, su velocidad de movimiento se reduce a la mitad y sus tiradas de ataque y su CA se reducen en tu modificador de Energía Maldita hasta el comienzo de tu siguiente turno. Al comienzo de tu siguiente turno puedes gastar 1 EM como acción adicional para mantener la técnica. Si pierdes la línea de visión, la técnica termina automáticamente.\nUsar tu técnica somete a tus ojos a una tensión extrema. Tus ojos tienen puntos de golpe iguales a 1/3 de tus puntos de golpe máximos (redondeando hacia arriba). Reciben 1 punto de daño por cada 1 que una criatura saque por encima de tu CD de salvación al resistir tu técnica. Tus ojos recuperan 1 punto de golpe al comienzo de tu turno, salvo que estén a 0. Cualquier PG que recuperes afecta también a tus ojos. Si tus ojos llegan a 0 puntos de golpe, quedas cegado y no pueden recuperar puntos de golpe salvo con Técnica Maldita Inversa o un descanso largo.",
        "etiqueta": "Ojos Inmovilizadores"
      },
      {
        "nombre": "Peripheral Vision",
        "nivel": 3,
        "costeCE": 1,
        "accion": "Turno completo",
        "alcance": null,
        "texto": "En el nivel 3 has entrenado tu visión periférica para bloquear varios objetivos a la vez. Cuando uses Ojos Inmovilizadores, puedes emplear en su lugar una acción de turno completo (acción + acción adicional + movimiento) para afectar a tantas criaturas como tu modificador de Energía Maldita, gastando 1 EM por cada criatura después de la primera. Debes gastar 1 EM por cada criatura objetivo para mantener la técnica sobre ella.",
        "etiqueta": "Visión Periférica"
      },
      {
        "nombre": "Reactive Eye Movement",
        "nivel": 6,
        "costeCE": 2,
        "accion": null,
        "alcance": "60 pies",
        "texto": "En el nivel 6, siempre que un objetivo que puedas ver haga una tirada de ataque estando a 60 pies o menos, o el ataque sea contra ti, puedes gastar 2 EM para forzar a esa criatura a hacer una salvación de Destreza. Si falla, hace la tirada de ataque con desventaja. Una criatura bajo los efectos de Ojos Inmovilizadores falla automáticamente esta salvación.",
        "etiqueta": "Movimiento Ocular Reactivo"
      },
      {
        "nombre": "Maximum: Paralyzing Gaze",
        "nivel": 11,
        "costeCE": 6,
        "accion": "Acción",
        "alcance": "120 pies",
        "texto": "En el nivel 11 has aprendido a paralizar por completo a tus objetivos con tu técnica. Los puntos de golpe de tus ojos aumentan a 1/2 de tus puntos de golpe máximos (redondeando hacia arriba). Como acción por 6 puntos de energía maldita, fuerzas a una criatura que puedas ver a 120 pies o menos a hacer una salvación de Destreza. Si falla, queda paralizada y su CA se reduce en tu modificador de Energía Maldita. Debes mantener la concentración en la técnica como si concentraras un conjuro, y además gastar 2 EM como acción adicional al comienzo de tu turno. Sin embargo, concentrar tu poder hasta ese punto te deja vulnerable: el objetivo puede hacer una prueba de Fuerza (Atletismo) al final de su turno y, si tiene éxito, tus ojos reciben 2 puntos de daño por cada 1 que sacara por encima de tu CD de salvación de Energía Maldita (el daño a tus ojos no obliga a hacer prueba de concentración). Una criatura paralizada por esta técnica no puede ser desplazada físicamente, e incluso queda suspendida en el aire.",
        "etiqueta": "Máximo: Mirada Paralizante"
      }
    ],
    "etiqueta": "Mirada Paralizante"
  },
  {
    "clave": "prayer-song",
    "nombre": "Prayer Song",
    "descripcion": "Mediante la danza y el ritmo grabado en tu cuerpo, obtienes la capacidad de potenciarte a ti mismo y debilitar a tu oponente incluso sin un dominio.",
    "dominio": {
      "nombre": "Dance Dance Revolution",
      "nivel": 18,
      "texto": "En el nivel 18 alcanzas la cima de tu técnica. Dentro de tu dominio siempre cuentas como si hubieran pasado diez turnos con Plegaria activada.",
      "costeCE": 20,
      "etiqueta": "Revolución de la Danza"
    },
    "rasgos": [
      {
        "nombre": "Prayer",
        "nivel": 1,
        "costeCE": 1,
        "accion": "Acción adicional",
        "alcance": null,
        "texto": "A partir del nivel 1, como acción adicional por 1 punto de Energía Maldita, puedes empezar a captar el ritmo de un combate. Los efectos dependen de cuánto tiempo lleve activo y terminan si quedas aturdido, paralizado, agarrado, apresado o derribado.\nTurnos activo — Efecto\n1 — Tu CA y tus salvaciones de Destreza aumentan +2\n2 — La CA de tus enemigos disminuye −2\n3 — Puedes sumar tu modificador de Energía Maldita a tus tiradas de ataque",
        "etiqueta": "Plegaria"
      },
      {
        "nombre": "4",
        "nivel": null,
        "costeCE": null,
        "accion": null,
        "alcance": null,
        "texto": "4.\nTu oponente tiene desventaja en los ataques y tú tienes ventaja en las salvaciones.",
        "etiqueta": "4"
      },
      {
        "nombre": "5",
        "nivel": null,
        "costeCE": null,
        "accion": null,
        "alcance": null,
        "texto": "5.\nTus ataques infligen daño adicional igual a tu bonificador de competencia.",
        "etiqueta": "5"
      },
      {
        "nombre": "Marcado",
        "nivel": 3,
        "costeCE": 1,
        "accion": null,
        "alcance": null,
        "texto": "En el nivel 3 das más fuerza a ciertos golpes. Una vez por turno por 1 EM, infliges 2 dados de daño adicionales en un ataque.",
        "etiqueta": "Marcado"
      },
      {
        "nombre": "Caesura",
        "nivel": 6,
        "costeCE": null,
        "accion": "Reacción",
        "alcance": null,
        "texto": "A partir del nivel 6 aprendes a crear aperturas y a cortar el tempo de tu enemigo. Como reacción mientras bailas, fuerzas a una criatura que veas a repetir una tirada de ataque, de daño o una salvación.",
        "etiqueta": "Cesura"
      },
      {
        "nombre": "Crescendo",
        "nivel": 11,
        "costeCE": null,
        "accion": null,
        "alcance": null,
        "texto": "A partir del nivel 11, tus capacidades mejoran y alcanzan nuevas cotas. Solo tú obtienes estos beneficios contra una criatura con la que estés luchando.\nTurnos activo — Efecto\n1 — Tu CA y tus salvaciones de Destreza aumentan +3\n2 — La CA de tus enemigos disminuye −3",
        "etiqueta": "Crescendo"
      },
      {
        "nombre": "3",
        "nivel": null,
        "costeCE": null,
        "accion": null,
        "alcance": null,
        "texto": "3.\nPuedes sumar tu modificador de Energía Maldita a tus tiradas de ataque y de daño.",
        "etiqueta": "3"
      },
      {
        "nombre": "4",
        "nivel": null,
        "costeCE": null,
        "accion": null,
        "alcance": null,
        "texto": "4.\nTu oponente tiene desventaja en los ataques y tú tienes ventaja en las salvaciones.",
        "etiqueta": "4"
      },
      {
        "nombre": "5",
        "nivel": null,
        "costeCE": null,
        "accion": null,
        "alcance": null,
        "texto": "5.\nTus ataques infligen daño adicional igual a tu bonificador de competencia.\n6 — El daño de tu oponente se reduce en tu bonificador de competencia.\n7 — Obtienes un ataque extra al realizar la acción de Atacar.",
        "etiqueta": "5"
      },
      {
        "nombre": "8",
        "nivel": null,
        "costeCE": null,
        "accion": null,
        "alcance": null,
        "texto": "8.\nLa CA de tu oponente baja un total de 5 y sufre −5 a las salvaciones.\n9 — Tu rango de crítico aumenta en 2.",
        "etiqueta": "8"
      },
      {
        "nombre": "10",
        "nivel": null,
        "costeCE": null,
        "accion": null,
        "alcance": null,
        "texto": "10.\nTu oponente solo puede realizar una acción, una acción adicional o su movimiento en su turno.",
        "etiqueta": "10"
      }
    ],
    "etiqueta": "Canto de Plegaria"
  },
  {
    "clave": "projection-sorcery",
    "nombre": "Projection Sorcery",
    "descripcion": "Naciste con una de las técnicas más alabadas del clan Zenin, la que convierte la animación en realidad.",
    "dominio": {
      "nombre": "Lunar Palace Womb of Time",
      "nivel": 18,
      "texto": "Por fin, en el nivel 18, alcanzas la cima de la Hechicería de Proyección. Todas las criaturas de tu dominio reciben 8d10 de daño necrótico cuando se mueven o realizan cualquier tipo de acción, porque sus células no siguen la regla de los 24 fps.",
      "costeCE": 20,
      "etiqueta": "Palacio Lunar del Útero del Tiempo"
    },
    "rasgos": [
      {
        "nombre": "Projection",
        "nivel": 1,
        "costeCE": 1,
        "accion": "Acción adicional",
        "alcance": null,
        "texto": "A partir del nivel 1 aprendes la técnica de proyección, que te da la posibilidad de dividir 1 segundo en 24 fotogramas y moverte más rápido. Como acción adicional por 1 punto de Energía Maldita, tu velocidad al caminar aumenta 10 pies y obtienes un ataque adicional en tu acción de Atacar. Sin embargo, esta técnica maldita no es perfecta: no puedes cambiar tu trayectoria una vez iniciada, así que al terminar tu turno eliges el punto al que quieres moverte y, por tu velocidad, será imposible desviarte. Si no terminas tu turno en ese espacio, tu velocidad pasa a 0 hasta el final de tu siguiente turno. Debes gastar 1 punto de Energía Maldita al comienzo de tus turnos para mantener activa esta técnica maldita.",
        "etiqueta": "Proyección"
      },
      {
        "nombre": "Acceleration",
        "nivel": null,
        "costeCE": null,
        "accion": null,
        "alcance": null,
        "texto": "Al llegar al nivel 3, por cada turno consecutivo con Proyección activa tu velocidad de movimiento aumenta 10 pies. Si cargas en línea recta acumulando impulso, puedes infligir 1d6 adicional por cada 10 pies en tu siguiente ataque.",
        "etiqueta": "Aceleración"
      },
      {
        "nombre": "24 Frame Rule",
        "nivel": 6,
        "costeCE": 2,
        "accion": null,
        "alcance": null,
        "texto": "Al alcanzar el nivel 6 has aprendido a aplicar a las criaturas la regla de los 24 FPS, dejándolas atrapadas en un solo fotograma de animación. Mientras tu técnica maldita esté activa, cuando impactes a una criatura con un golpe sin armas puedes optar por no infligir daño gastando 2 puntos de Energía Maldita y forzándola a hacer una salvación de Inteligencia. Si falla, queda atrapada en un fotograma de animación y por tanto aturdida hasta el comienzo de tu siguiente turno. La criatura pierde antes la condición de aturdida si la impacta un ataque, que contará automáticamente como crítico. Ese crítico ignora la resistencia al daño y trata la inmunidad al daño como resistencia.",
        "etiqueta": "Regla de los 24 Fotogramas"
      },
      {
        "nombre": "Fastest Sorcerer Alive",
        "nivel": 11,
        "costeCE": null,
        "accion": null,
        "alcance": null,
        "texto": "En el nivel 11, gracias a tus estudios avanzados, puedes alcanzar un nivel de velocidad superior al de cualquier hechicero. Mientras tu técnica maldita esté activa obtienes los siguientes beneficios:\nObtienes +30 pies a tu velocidad al caminar.\nObtienes +20 pies a tu velocidad al caminar al comienzo de tus turnos.\nTienes ventaja en las salvaciones de Destreza.\nTu puntuación de Destreza aumenta +2 ignorando tu máximo.",
        "etiqueta": "El Hechicero más Rápido del Mundo"
      }
    ],
    "etiqueta": "Hechicería de Proyección"
  },
  {
    "clave": "puppet-manipulation",
    "nombre": "Puppet Manipulation",
    "descripcion": "Obtienes la capacidad de controlar marionetas con tu energía maldita.",
    "dominio": {
      "nombre": "Puppet Show",
      "nivel": 18,
      "texto": "Por fin, en el nivel 18, alcanzas la cima de tu técnica. Tu manipulación ya no se limita a las marionetas: ahora puedes manipular a las criaturas de tu dominio como marionetas en una función.\nEn iniciativa 20, todas las criaturas realizan una acción a tu elección que no cueste energía maldita.",
      "costeCE": 20,
      "etiqueta": "Función de Marionetas"
    },
    "rasgos": [
      {
        "nombre": "Ultimate Mechamaru",
        "nivel": 1,
        "costeCE": 1,
        "accion": "Acción",
        "alcance": null,
        "texto": "A partir del nivel 1 dominas las marionetas. Obtienes competencia con Herramientas de Manitas y, durante un descanso largo, puedes crear una marioneta. Como acción por 1 punto de Energía Maldita puedes imbuir una marioneta, que solo puede tener 2 Rasgos Menores. Puedes invocar tantas marionetas como quieras. Cualquier marioneta solo puede realizar una acción si usas tu acción adicional para ordenárselo. No puede usar su reacción salvo que uses la tuya para ordenárselo. La marioneta sí puede usar acciones adicionales por su cuenta. Puedes hablar, oír y ver a través de cualquiera de tus marionetas. Si tienes más de una a la vez, debes controlarlas simultáneamente. Cada vez que obtengas una marioneta, usa lo siguiente para su ficha:\nLas puntuaciones iniciales de Fuerza, Constitución y Destreza de tu marioneta son 15, 14 y 13, más puntos adicionales a repartir entre ellas iguales a tu modificador de Energía Maldita. Sus puntuaciones mentales son iguales a las tuyas.\nTu marioneta es un Constructo Mediano.\nSu dado de golpe depende del material del que esté hecha: madera d4, piedra d6, hierro d8 y metal moderno d10. Tiene tantos dados de golpe como tú.\nTiene una velocidad al caminar de 30 pies.\nControlas tu marioneta a distancia, vigilando cada movimiento y esquivando ataques con ella. Su CA es 10 + su modificador de Destreza.\nUsa tu bonificador de competencia y es inmune a las condiciones encantado y envenenado.\nObtiene competencia en salvaciones de Fuerza, Constitución y Destreza.\nInflige 1d6 + modificador de Fuerza de daño contundente con golpes sin armas.\nNivel de rasgo — Rasgos",
        "etiqueta": "Mechamaru Definitivo"
      },
      {
        "nombre": "Minor",
        "nivel": null,
        "costeCE": null,
        "accion": null,
        "alcance": null,
        "texto": "Menores.\nDefensa Mejorada. Se han reforzado las defensas de tu marioneta para que aguante mejor los ataques. Su clase de armadura pasa a ser 10 + su modificador de Destreza + tu modificador de Energía Maldita.\nEntrenamiento Básico con Armas. Tu marioneta obtiene competencia con armas sencillas y escudos.\nMovimiento más Rápido. Tu marioneta es veloz y no se la atrapa fácilmente. Obtiene un bonificador de +10 pies a su velocidad al caminar.\nGolpes más Fuertes. Tu marioneta obtiene mejores armas naturales: sus golpes sin armas pasan a infligir 1d8 de daño perforante, cortante o contundente según las nuevas armas, y superan las resistencias. Puede usar Destreza o Fuerza para estos ataques.\nSentidos Agudizados. Tu marioneta está siempre alerta y es una máquina de detección perfecta. Obtiene 60 pies de visión en la oscuridad y ventaja en las pruebas de percepción contra seres vivos.",
        "etiqueta": "Menor"
      },
      {
        "nombre": "Lesser",
        "nivel": null,
        "costeCE": null,
        "accion": null,
        "alcance": null,
        "texto": "Inferiores.\nAlcance Mejorado. Los brazos de tu marioneta se alargan, su agilidad aumenta o le crecen tentáculos, y su alcance cuerpo a cuerpo aumenta 5 pies.\nEntrenamiento Avanzado con Armas. Tu marioneta obtiene competencia con armas marciales.\nCaparazón Endurecido. Su caparazón es más grueso, escamoso o duro de lo normal. Obtiene resistencia al daño contundente, cortante o perforante no mágico.\nDesviar Proyectiles. Tu marioneta ha desarrollado reflejos rápidos y puede defenderse de proyectiles a distancia a gran velocidad. Usando su reacción, puede reducir el daño de un proyectil entrante en 1d12 + tu nivel.\nMagia Menor. Tu marioneta aprende a lanzar un truco y un conjuro de nivel 1, ambos de la lista de mago (sin curación). Usa su modificador de Energía Maldita como característica de lanzamiento y debe hacer un descanso largo antes de volver a lanzar el conjuro de nivel 1.",
        "etiqueta": "Inferior"
      },
      {
        "nombre": "Advanced",
        "nivel": 3,
        "costeCE": null,
        "accion": null,
        "alcance": null,
        "texto": "Avanzados.\nColoso. El cuerpo de tu marioneta crece en todas sus dimensiones y pasa a tamaño Grande. Funciona como el conjuro Agrandar/Reducir.\nBehemot Volador. Tu marioneta obtiene alas, propulsores u otro medio de vuelo, con una velocidad de vuelo igual a su velocidad de movimiento.\nMagia Mayor. Tu marioneta aprende a lanzar un truco, un conjuro de nivel 1, uno de nivel 2 y uno de nivel 3, todos de la lista de mago (sin curación). Usa su modificador de Energía Maldita como característica de lanzamiento, lanza los tres conjuros a nivel 3 y solo puede usar cada uno una vez antes de necesitar un descanso largo.\nEntrenamiento con Armaduras. Tu marioneta obtiene competencia con todas las armaduras.\nGolpeador de Alto Calibre. Las armas naturales de tu marioneta mejoran todavía más, volviéndose más fuertes, duras o afiladas. Sus golpes sin armas pasan a infligir 2d8 de daño perforante, cortante o contundente. Puede usar Destreza o Fuerza para estos ataques.",
        "etiqueta": "Avanzada"
      },
      {
        "nombre": "Absolute",
        "nivel": null,
        "costeCE": 6,
        "accion": "Acción",
        "alcance": null,
        "texto": "Absolutos.\nMecha. El cuerpo de tu marioneta crece en todas sus dimensiones y pasa a tamaño Gargantuesco. Sin embargo, para controlarla debes estar dentro de ella, aunque quedas con cobertura total, y su dado de golpe es un d12.\nCañón de Energía. Como acción, generas una gran cantidad de energía maldita en la palma de una mano y la disparas contra un objetivo por 6 EM. Haz un ataque a distancia con Destreza + competencia + 3. Este ataque inflige 20d6 de daño necrótico y se recarga con 5-6 en 1d6.\nAndanada de Energía. Como acción, creas 5 orbes de energía maldita y los disparas. Elige objetivos para cada orbe y haz un ataque de Energía Maldita a distancia con +3 por 4 EM. Al impactar inflige 6d6 de daño necrótico. Se recarga con 5-6 en 1d6.",
        "etiqueta": "Absoluta"
      },
      {
        "nombre": "Lesser Puppet",
        "nivel": 3,
        "costeCE": 3,
        "accion": "Acción",
        "alcance": null,
        "texto": "En el nivel 3 has empezado a mejorar poco a poco tu marioneta. Obtienes una Marioneta Inferior que puedes invocar como acción por 3 puntos de Energía Maldita, aunque solo puede tener 2 Rasgos Menores y 2 Rasgos Inferiores.",
        "etiqueta": "Marioneta Inferior"
      },
      {
        "nombre": "Advanced Puppet",
        "nivel": 6,
        "costeCE": 6,
        "accion": "Acción",
        "alcance": null,
        "texto": "Al alcanzar el nivel 6, con el uso constante de tu marioneta, has empezado a corregir algunas de sus carencias. Obtienes una Marioneta Avanzada que puedes invocar como acción por 6 puntos de Energía Maldita, aunque solo puede tener 2 Rasgos Menores, 2 Inferiores y 2 Avanzados.",
        "etiqueta": "Marioneta Avanzada"
      },
      {
        "nombre": "Absolute Puppet",
        "nivel": 11,
        "costeCE": 10,
        "accion": "Acción",
        "alcance": null,
        "texto": "Al alcanzar el nivel 11 has perfeccionado tu marioneta para el uso que deseas. Obtienes una Marioneta Maestra que puedes invocar como acción por 10 puntos de Energía Maldita, aunque solo puede tener 2 Rasgos Menores, 2 Inferiores, 2 Avanzados y 2 Absolutos.",
        "etiqueta": "Marioneta Absoluta"
      }
    ],
    "etiqueta": "Manipulación de Marionetas"
  },
  {
    "clave": "ratio",
    "nombre": "Ratio",
    "descripcion": "Naciste con una técnica poderosa que crea un punto débil siguiendo una proporción de 7:3.",
    "dominio": {
      "nombre": "Golden Ratio",
      "nivel": 18,
      "texto": "Por fin, en el nivel 18, has afinado tu habilidad con la técnica hasta el extremo. Dentro de tu dominio, todos tus ataques cuentan como golpes críticos e infliges 5 dados de daño adicionales en un crítico.",
      "costeCE": 20,
      "etiqueta": "Proporción Áurea"
    },
    "rasgos": [
      {
        "nombre": "Critical Focus",
        "nivel": 1,
        "costeCE": null,
        "accion": null,
        "alcance": null,
        "texto": "A partir del nivel 1 obtienes +1 a tu rango de crítico. Además, tiras un dado de daño adicional en un golpe crítico.",
        "etiqueta": "Foco Crítico"
      },
      {
        "nombre": "Ratio",
        "nivel": 3,
        "costeCE": 1,
        "accion": null,
        "alcance": null,
        "texto": "Al alcanzar el nivel 3 has aprendido tu técnica, que crea puntos débiles en los enemigos. Siempre que impactes con un ataque, puedes gastar 1 punto de energía maldita para tirar 1d10. Si sacas un 3 o un 7, el ataque se convierte en golpe crítico.\nAhora tiras 2 dados de daño adicionales en un golpe crítico.",
        "etiqueta": "Ratio"
      },
      {
        "nombre": "Collapse",
        "nivel": 6,
        "costeCE": 4,
        "accion": "Acción",
        "alcance": null,
        "texto": "Al alcanzar el nivel 6, como acción por 4 puntos de Energía Maldita, haces un ataque para destruir el suelo a tu alrededor en un círculo de 30 pies, aplicando tu golpe crítico a los escombros. La zona se convierte en terreno difícil y todas las criaturas en ella deben hacer una salvación de Destreza. Si fallan, reciben el daño de tu ataque + 3d10 de daño contundente. Si tienen éxito, reciben la mitad.\nAhora tiras 3 dados de daño adicionales en un golpe crítico.",
        "etiqueta": "Colapso"
      },
      {
        "nombre": "Improved Ratio",
        "nivel": 11,
        "costeCE": null,
        "accion": null,
        "alcance": null,
        "texto": "En el nivel 11 te has vuelto más letal y preciso con tu Ratio. Cuando lo usas, ahora tiras 2d10 en lugar de uno y puedes gastar EM adicional hasta tu modificador de Energía Maldita para tirar un d10 más por cada punto gastado. Tiras 4 dados de daño adicionales en un golpe crítico.",
        "etiqueta": "Ratio Mejorado"
      }
    ],
    "etiqueta": "Ratio"
  },
  {
    "clave": "regalia",
    "nombre": "Regalia",
    "descripcion": "Tu propia alma se ha convertido en una herramienta maldita sellada en tu interior. Puedes manifestarla usando energía maldita.",
    "dominio": {
      "nombre": "Cursed Soul Armory",
      "nivel": 18,
      "texto": "En el nivel 18, el sello se retira por completo, pues has perfeccionado una expansión de dominio en la que has depositado tu alma. El dominio está lleno de numerosos tipos de Regalia Menor. En iniciativa 20, las Regalia Menores atacan a cualquier enemigo dentro del dominio infligiendo 8d10 de daño necrótico. Además, puedes usar Tesoro Ligado al Alma como acción sin gastar energía maldita. Dentro de tu dominio tiene inmunidad a todo el daño y puedes usar una de sus acciones una vez por turno como acción libre.",
      "costeCE": 20,
      "etiqueta": "Armería del Alma Maldita"
    },
    "rasgos": [
      {
        "nombre": "Regalia",
        "nivel": 1,
        "costeCE": 2,
        "accion": "Acción",
        "alcance": null,
        "texto": "A partir del nivel 1 puedes manifestar tu Regalia como acción por 2 EM durante tantas horas como tu modificador de Energía Maldita. Tu Regalia adopta la forma de un arma cuerpo a cuerpo sencilla o marcial a tu elección, como una daga o una espada corta. Obtienes un bonificador de +1 a las tiradas de ataque y daño con ella. Una vez por turno, al impactar, puedes gastar 1 EM para infligir 1d8 de daño necrótico adicional. Pasa a 2d8 en el nivel 3, 3d8 en el nivel 6, 4d8 en el nivel 11 y 6d8 en el nivel 18.\nTu Regalia desaparece si se aleja más de 30 pies de ti y no puede ser empuñada por otras criaturas.",
        "etiqueta": "Regalia"
      },
      {
        "nombre": "Cursed Wave",
        "nivel": 3,
        "costeCE": 1,
        "accion": null,
        "alcance": null,
        "texto": "En el nivel 3 has aprendido a controlar mejor tu Regalia. Por 1 EM, puedes convertir uno de tus ataques con ella en una onda cortante de energía maldita, creando una línea de 5 pies de ancho y 30 de largo. Las criaturas dentro del alcance deben hacer una salvación de Destreza y reciben el daño de tu regalia como daño necrótico si fallan.",
        "etiqueta": "Onda Maldita"
      },
      {
        "nombre": "Divine Protection",
        "nivel": 6,
        "costeCE": 1,
        "accion": "Reacción",
        "alcance": null,
        "texto": "En el nivel 6, el sello se afloja aún más y te concede más capacidades.\nTu Regalia obtiene ahora un bonificador de +2 a las tiradas de ataque y daño. Aumenta a +3 en el nivel 11 y +4 en el nivel 18.\nTu Regalia dispone ahora de una reserva de puntos de golpe igual a 5 veces tu nivel. Cuando recibes daño, puedes gastar 1 punto de energía maldita como reacción para que ese daño lo reciba en su lugar la reserva de la regalia.\nSi esa reserva llega a 0 puntos de golpe, recibes el daño restante y tu regalia se rompe y debe volver a invocarse. Una vez rota, puede volver a invocarse tantas veces como tu modificador de Energía Maldita. Después no podrás invocarla hasta completar un descanso largo.",
        "etiqueta": "Protección Divina"
      },
      {
        "nombre": "Soul Bound Treasure",
        "nivel": 11,
        "costeCE": 10,
        "accion": "Acción",
        "alcance": "100 pies",
        "texto": "En el nivel 11, tu control sobre tu Regalia del Alma ha aflojado casi todo el sello. Tu regalia es ahora una herramienta maldita de grado especial. Decide con tu GM cuál es su técnica.\nComo acción, puedes gastar 10 puntos de energía maldita para que tu regalia levite durante 1 minuto. Mientras levita tiene una CA igual a 12 + tu modificador de energía maldita + tu bonificador de competencia, y puntos de golpe iguales a los de su reserva. La regalia queda destruida si cae a 0 puntos de golpe. Obtienes las siguientes acciones:\nComo acción, puedes ordenar al arma que se mueva hasta 100 pies y hacer que cualquier ataque de tu turno se origine desde la Regalia como si la estuvieras empuñando. Puedes usar tu modificador de energía maldita para las tiradas de ataque y daño de esos ataques.\nComo acción, puedes hacer que tu regalia se mueva en un ataque en línea de 100 pies, apareciendo al final de la línea si es un arma cuerpo a cuerpo. Todas las criaturas dentro del alcance deben hacer una salvación de Destreza y reciben el daño de tu regalia si impacta.\nPasado el minuto, la Regalia del Alma se desplaza 100 pies hacia ti intentando volver. Si no puede, cae al suelo.",
        "etiqueta": "Tesoro Ligado al Alma"
      }
    ],
    "etiqueta": "Regalia"
  },
  {
    "clave": "retrograde",
    "nombre": "Retrograde",
    "descripcion": "El acto de la regresión es la base de tu técnica.",
    "dominio": {
      "nombre": "Requiem of Retrograde",
      "nivel": 18,
      "texto": "Por fin, en el nivel 18, has aprendido a expandir tu dominio. En iniciativa 20, elige a una criatura dentro de él: lo primero que haga en su turno (usar movimiento, realizar una acción, etc.) se revierte automáticamente a su punto original y ese movimiento o acción se desperdicia. En cada iniciativa 20 puedes cambiar de objetivo trasladando los efectos de tu dominio a otra criatura.\nAdemás, todas las criaturas que elijas quedan bajo los efectos básicos de Reversión. Cuando usas Reversión en tus propias tiradas de ataque, estas impactan de forma garantizada.",
      "costeCE": 20,
      "etiqueta": "Réquiem del Retrógrado"
    },
    "rasgos": [
      {
        "nombre": "Reversion",
        "nivel": 1,
        "costeCE": 1,
        "accion": "Reacción",
        "alcance": "30 pies",
        "texto": "A partir del nivel 1, cuando hagas una tirada de ataque o una salvación contra un efecto que puedas ver, o cuando seas objetivo de una tirada de ataque, puedes gastar 1 punto de energía maldita como reacción para retroceder el tiempo unos segundos, lo que te permite repetir una tirada fallida o hacer que se repita el ataque.\nEn el nivel 3, este rasgo te otorga además un bonificador de +2 al segundo intento. Aumenta a +3 en el nivel 6, +4 en el nivel 11 y +5 en el nivel 18. También a partir del nivel 3 puedes usar este rasgo sobre una criatura que puedas ver a 30 pies o menos por 2 EM adicionales; las demás criaturas no obtienen el bonificador a las tiradas.",
        "etiqueta": "Reversión"
      },
      {
        "nombre": "Regression",
        "nivel": 3,
        "costeCE": 3,
        "accion": "Acción adicional",
        "alcance": null,
        "texto": "En el nivel 3 puedes gastar 3 puntos de energía maldita como acción adicional. Retrocedes físicamente hasta el punto en el que estabas al comienzo de tu turno, recorriendo el camino que hiciste. Esto invierte por completo tu movimiento y tus acciones, incluso desafiando las leyes de la física, como saltar hacia arriba de espaldas o correr sobre el vacío si el suelo o la plataforma han desaparecido. Los ataques de oportunidad provocados por este movimiento invertido se hacen con desventaja.\nEn el nivel 6 puedes gastar 3 puntos de energía maldita adicionales para continuar la regresión hasta el punto en el que empezaste tu turno anterior.\nSi tu movimiento está bloqueado, puedes abrirte paso a la fuerza. Si te bloquea una criatura, esta debe hacer una salvación de Destreza o recibir tantos d8 de daño contundente como tu bonificador de competencia y ser empujada a otro espacio fuera de tu trayectoria si es de tamaño Grande o menor (a tu elección). Si te bloquea una estructura u objeto que no esté fijado, puedes hacer una prueba de Energía Maldita para apartarlo (CD 10 + 3 por cada categoría de tamaño por encima de Mediano). Si tienes éxito, lo apartas. Si no, recibes 5 de daño contundente y la estructura u objeto recibe 10 veces tu bonificador de competencia en daño contundente. Si eso lo destruye, sigues moviéndote; si no, te detienes.",
        "etiqueta": "Regresión"
      },
      {
        "nombre": "Enhanced Reversion",
        "nivel": 6,
        "costeCE": null,
        "accion": null,
        "alcance": null,
        "texto": "En el nivel 6 puedes usar Reversión sin gastar tu reacción tantas veces por ronda como tu bonificador de competencia. Además, al usar Reversión puedes gastar 3 EM adicionales para tirar con ventaja en su lugar.",
        "etiqueta": "Reversión Mejorada"
      },
      {
        "nombre": "Invert Causality",
        "nivel": 11,
        "costeCE": 8,
        "accion": "Reacción",
        "alcance": "30 pies",
        "texto": "En el nivel 11, en lugar de revertir los sucesos, has aprendido a usar una maldición conceptual que invierte la causalidad para reescribir el flujo de los acontecimientos de modo que tu ataque siempre impacte primero. Después de que un ataque o efecto dañino de una criatura a 30 pies o menos te haga daño, puedes gastar 8 EM como reacción. El tiempo retrocede entonces hasta antes de que se hiciera el ataque o sucediera el efecto.\nPuedes hacer de inmediato un ataque contra esa criatura que ignora el alcance e impacta de forma garantizada al invertir la causalidad, con lo que la acción desencadenante se desperdicia.",
        "etiqueta": "Invertir la Causalidad"
      }
    ],
    "etiqueta": "Retrógrado"
  },
  {
    "clave": "rockstar",
    "nombre": "Rockstar",
    "descripcion": "Puedes amplificar el sonido y lanzarlo como una descarga de energía.",
    "dominio": {
      "nombre": "Hall of Fame",
      "nivel": 18,
      "texto": "En el nivel 18 has dominado tu técnica, lo que te permite expandir tu dominio. En iniciativa 20, todas las criaturas que elijas dentro de él reciben el daño de tu Amplificación del Sonido y quedan ensordecidas durante 1 minuto.",
      "costeCE": 20,
      "etiqueta": "Salón de la Fama"
    },
    "rasgos": [
      {
        "nombre": "Sound Amplification",
        "nivel": 1,
        "costeCE": 1,
        "accion": "Acción",
        "alcance": "30 pies",
        "texto": "A partir del nivel 1 obtienes competencia en Interpretación y con un instrumento a tu elección. Mientras sostienes un instrumento con el que seas competente, puedes gastar 1 EM como acción para tocarlo y lanzar una Descarga Sónica contra un objetivo a 30 pies o menos. Haz una tirada de ataque de Energía Maldita a distancia: al impactar infliges 2d10 de daño de trueno y, si el objetivo es una criatura, debe superar una salvación de Fuerza o ser empujada 10 pies hacia atrás. El daño de esta técnica aumenta a 3d10 en el nivel 6, 4d10 en el nivel 11 y 6d10 en el nivel 18.",
        "etiqueta": "Amplificación del Sonido"
      },
      {
        "nombre": "Jacked Audio",
        "nivel": 3,
        "costeCE": 1,
        "accion": "Acción",
        "alcance": "15 pies",
        "texto": "En el nivel 3, cuando usas tu acción para lanzar una Descarga Sónica, puedes lanzar hasta dos, gastando 1 punto de Energía Maldita por cada una. En el nivel 11 puedes hacer hasta tres Descargas Sónicas como parte de tu acción.",
        "etiqueta": "Audio a Tope"
      },
      {
        "nombre": "Resonating Music",
        "nivel": 6,
        "costeCE": 5,
        "accion": "Acción",
        "alcance": null,
        "texto": "En el nivel 6 has aprendido a aplicar tu Descarga Sónica a un área. Como acción por 5 puntos de energía maldita, puedes lanzar una Onda Sónica en un cono de 15 pies. Todas las criaturas dentro del alcance deben hacer una salvación de Constitución o recibir el daño de tu Descarga Sónica + tantos d10 adicionales como tu bonificador de competencia, ser empujadas 20 pies hacia atrás y quedar ensordecidas hasta el final de su siguiente turno si fallan, o la mitad del daño si tienen éxito.\nEl alcance de tu Descarga Sónica aumenta ahora a 60 pies. El de tu Onda Sónica aumenta a 30 pies en el nivel 11.",
        "etiqueta": "Música Resonante"
      },
      {
        "nombre": "Maximum: Epic Solo",
        "nivel": 11,
        "costeCE": 8,
        "accion": null,
        "alcance": "15 pies",
        "texto": "En el nivel 11 puedes gastar 8 puntos de energía maldita para arrancarte con un solo. Durante el minuto siguiente, tus ataques infligen 2d10 de daño de trueno adicional y, si una criatura falla su salvación contra tu técnica, sufre desventaja en su siguiente tirada de ataque o prueba de característica.\nTambién puedes gastar energía maldita adicional hasta la mitad de tu bonificador de competencia para infligir 2d10 de daño de trueno más por cada punto gastado. Una criatura hostil que termine su turno a 15 pies o menos de ti durante tu solo recibe daño de trueno igual a tu modificador de EM + tu bonificador de competencia.",
        "etiqueta": "Máximo: Solo Épico"
      }
    ],
    "etiqueta": "Estrella del Rock"
  },
  {
    "clave": "rot",
    "nombre": "Rot",
    "descripcion": "Aprovecha tu sangre oscura y tóxica con una eficacia devastadora.",
    "dominio": {
      "nombre": "Mind Palace of Corrupted Ego",
      "nivel": 18,
      "texto": "En el nivel 18 has dominado tu técnica, lo que te permite expandir tu dominio. Todas las criaturas dentro de él quedan bajo los efectos de Descomposición y reciben daño adicional de Descomposición en iniciativa 20. Además, tus Técnicas de Putrefacción usan los puntos de golpe de otras criaturas que estén dentro de tu dominio.",
      "costeCE": 20,
      "etiqueta": "Palacio Mental del Ego Corrompido"
    },
    "rasgos": [
      {
        "nombre": "Rotten Blood",
        "nivel": 1,
        "costeCE": null,
        "accion": null,
        "alcance": null,
        "texto": "A partir del nivel 1 posees sangre tóxica. Obtienes resistencia al daño de veneno y de ácido, y ventaja en las salvaciones contra la condición envenenado. Cuando tienes menos de tus puntos de golpe máximos, puedes hacer que tus golpes sin armas o ataques con armas cuerpo a cuerpo inflijan 1d8 de daño de ácido adicional una vez por turno. Aumenta a 2d8 en el nivel 3, 3d8 en el nivel 6 y 4d8 en el nivel 11.\nUna vez por descanso largo puedes gastar 100 $ y puntos de golpe hasta tu bonificador de competencia para llenar una Bolsa de Sangre con la tuya propia. Esa bolsa cuenta como fuente de puntos de golpe para tus rasgos de Putrefacción. Una Bolsa de Sangre dura 5 días fuera de refrigeración antes de echarse a perder. Puedes tener tantas bolsas a la vez como tu modificador de Constitución.",
        "etiqueta": "Sangre Putrefacta"
      },
      {
        "nombre": "Rot Techniques",
        "nivel": 1,
        "costeCE": 1,
        "accion": "Acción",
        "alcance": "15 pies",
        "texto": "A partir del nivel 1 puedes emplear tu sangre de forma apta para el combate. Cuando uses una técnica o rasgo de Putrefacción, puedes ignorar el coste en PG si dispones de otra fuente de sangre. Obtienes cuatro técnicas, y dos técnicas adicionales en los niveles 6 y 11:\nEscupitajo de Sangre. Como acción por 1 EM y 2 PG, fuerzas a una criatura a 15 pies o menos a hacer una salvación de Constitución o recibir 2d6 de daño de ácido y quedar cegada hasta el final de su turno si falla.\nEstallido Pútrido. Una vez por turno al impactar con un ataque cuerpo a cuerpo, puedes gastar 1 EM y 1 PG para infligir 2d8 de daño de ácido adicional.\nHaz de Sangre Putrefacta. Como acción por 3 EM y 4 PG, puedes hacer un ataque de energía maldita a distancia contra un objetivo a 30 pies o menos. Al impactar, el objetivo recibe 2d8 de daño perforante y 2d10 de daño de ácido, y debe hacer una salvación de Constitución o ver reducido su movimiento en 10 pies hasta el final de su siguiente turno.\nOnda Corrosiva. Como acción por 3 EM y 5 PG, lanzas oleadas de tu sangre putrefacta en un cono de 15 pies. Las criaturas dentro del alcance deben hacer una salvación de Constitución o recibir 5d8 de daño de ácido, o la mitad si tienen éxito.\nEscudo de Sangre. Como reacción, gastas EM hasta tu modificador y el doble de esa cantidad en PG. Por cada punto de EM gastado, el Escudo de Sangre gana 10 puntos de golpe que absorben el daño, y tú recibes el restante. Si eso reduce a 0 un ataque cuerpo a cuerpo, el atacante debe hacer una salvación de Constitución o recibir 2d8 de daño de ácido.\nMisil de Sangre Teledirigido. Como acción por 4 EM y 5 PG puedes disparar un misil de sangre rastreador contra un objetivo a 60 pies o menos. Al impactar, el objetivo recibe 5d10 + tu modificador de EM de daño de ácido. Puedes repetir la tirada de ataque usando tu acción adicional o tu reacción.\nBaño de Sangre. Como acción adicional por 3 EM y 3 PG, puedes recubrir tus miembros con tu sangre. Durante el minuto siguiente, tu velocidad al caminar aumenta 10 pies y tus golpes sin armas infligen 2d6 + modificador de EM de daño de ácido al impactar.\nLanza Carmesí. Como acción por 2 EM y 3 PG, moldeas tu sangre en forma de lanza. Haz una tirada de ataque de energía maldita a distancia con un alcance de 30/90 pies. Al impactar, el objetivo recibe 1d6 de daño perforante y 2d10 + modificador de EM de daño de ácido.\nLluvia Carmesí. Como acción por 2 EM y 3 PG, eliges un punto a 60 pies o menos. Las criaturas a 15 pies o menos deben hacer una salvación de Destreza y reciben 1d10 de daño perforante y 2d10 de daño de ácido si fallan, o la mitad si tienen éxito.",
        "etiqueta": "Técnicas de Putrefacción"
      },
      {
        "nombre": "Decay",
        "nivel": 3,
        "costeCE": 3,
        "accion": "Acción adicional",
        "alcance": null,
        "texto": "En el nivel 3 has aprendido a usar tu sangre de forma infecciosa. Como acción adicional por 3 puntos de Energía Maldita, puedes hacer que todas las criaturas que hayan recibido daño de tu técnica en el último minuto desarrollen patrones florales negros en el cuerpo, señal de que están infectadas con tu sangre.\nAl comienzo de tu turno reciben el daño de tu Sangre Putrefacta. Dura 1 minuto salvo que gastes 3 puntos de energía maldita para prolongar el efecto o lo termines como acción libre.\nEn el nivel 6, las criaturas ganan además la condición envenenado durante la duración y Descomposición reduce también sus puntos de golpe máximos. Estos vuelven a la normalidad tras un descanso largo.",
        "etiqueta": "Descomposición"
      },
      {
        "nombre": "Scarlet Rot",
        "nivel": 6,
        "costeCE": null,
        "accion": null,
        "alcance": null,
        "texto": "En el nivel 6 has demostrado tu dominio sobre la técnica. Esta ignora ahora la resistencia al daño de ácido, y una criatura que falle una salvación contra ella queda envenenada durante 1 minuto, pudiendo hacer una salvación de Constitución al final de su turno para terminar el efecto sobre sí misma.\nObtienes inmunidad al daño de veneno y de ácido, así como a la condición envenenado. En el nivel 18, tu técnica trata la inmunidad al daño de ácido como resistencia.",
        "etiqueta": "Putrefacción Escarlata"
      },
      {
        "nombre": "Maximum: Wing King",
        "nivel": 11,
        "costeCE": 8,
        "accion": "Acción adicional",
        "alcance": null,
        "texto": "En el nivel 11 aprendes a condensar tu sangre en unas alas que recuerdan a venas, como acción adicional por 8 EM, obteniendo los siguientes beneficios durante 1 minuto:\nTu movimiento se cuadruplica.\nObtienes una velocidad de vuelo igual a la mitad de tu movimiento.",
        "etiqueta": "Máximo: Rey Alado"
      },
      {
        "nombre": "You gain advantage on Dexterity saving throws",
        "nivel": null,
        "costeCE": null,
        "accion": "Acción libre",
        "alcance": "60 pies",
        "texto": "Obtienes ventaja en las salvaciones de Destreza.\nPuedes sustituir un ataque de tu turno por una Técnica de Putrefacción o por un ataque de línea de sangre.\nComo acción libre en tu turno, puedes desatar líneas de sangre.\nEstas líneas adoptan la forma de tres ataques de Energía Maldita a distancia contra un objetivo a 60 pies o menos. Cada ataque inflige 4d10 + tu modificador de EM de daño de ácido o necrótico. También puedes sustituir un ataque de tu turno por un ataque de línea de sangre. Mientras usas Rey Alado no puedes usar Descomposición.",
        "etiqueta": "Ventaja en salvaciones de Destreza"
      }
    ],
    "etiqueta": "Putrefacción"
  },
  {
    "clave": "schrift-x",
    "nombre": "Schrift X",
    "descripcion": "Puedes crear sellos malditos que permiten la permeación y, por culpa de esta técnica, tus ojos también están malditos con un sello.",
    "dominio": {
      "nombre": "Divine Sight",
      "nivel": 18,
      "texto": "En el nivel 18 has alcanzado la cima de tu técnica innata. Dentro de tu dominio, todos tus ataques se benefician de Schrift Perforante y son impactos garantizados. En iniciativa 20, todas las criaturas dentro de tu dominio reciben una Marca Maldita a tu elección.",
      "costeCE": 20,
      "etiqueta": "Visión Divina"
    },
    "rasgos": [
      {
        "nombre": "Piercing Schrift",
        "nivel": 1,
        "costeCE": 1,
        "accion": "Acción",
        "alcance": null,
        "texto": "A partir del nivel 1 tienes una marca maldita en alguna parte de tu cuerpo que moldea tu energía maldita de forma automática. Cuando hagas un ataque a distancia con arma, puedes optar por usar tu modificador de Energía Maldita para las tiradas de ataque o de daño. Al hacer un ataque a distancia, puedes gastar 1 EM para ignorar la cobertura atravesando un objeto sólido. Solo puedes perforar 5 pies de un objeto. Pasa a dos objetos en el nivel 3, tres en el nivel 6 y cuatro en el nivel 11.",
        "etiqueta": "Schrift Perforante"
      },
      {
        "nombre": "X-Axis Shot",
        "nivel": 3,
        "costeCE": 3,
        "accion": "Acción",
        "alcance": null,
        "texto": "En el nivel 3, tu técnica ha evolucionado y se forma un sello maldito en tu ojo que te da una precisión casi perfecta. Como acción por 3 puntos de energía maldita, impactas automáticamente a una criatura dentro del alcance con un ataque a distancia con arma sin tirar, e infliges 2d6 de daño necrótico adicional. Aumenta a 3d6 en el nivel 6, 5d6 en el nivel 11 y 7d6 en el nivel 18.\nSolo puedes usar esta técnica si no te has movido en el turno y, tras usarla, tu velocidad es 0 hasta el final del turno actual.",
        "etiqueta": "Disparo del Eje X"
      },
      {
        "nombre": "Cursed Mark",
        "nivel": 6,
        "costeCE": 3,
        "accion": "Acción",
        "alcance": "30 pies",
        "texto": "En el nivel 6 has aprendido a aplicar tus sellos malditos sobre otros, lo que permite disparos aún más precisos y letales. Cuando usas una marca, cualquier marca anterior que tuvieras activa termina.\nMarca Crítica. Como acción adicional por 3 EM, puedes marcar a un objetivo a tu elección a 30 pies o menos durante 1 minuto. Si impactas al objetivo marcado con un ataque, tu siguiente ataque contra él se hace con ventaja. Al impactar, ese ataque inflige daño crítico y la marca termina.\nMultimarca. Como acción adicional por 3 EM, puedes marcar a tantos objetivos como tu modificador de EM a 30 pies o menos durante 1 minuto. Como acción, puedes hacer un ataque a distancia y activar las marcas, haciendo que el ataque se divida y golpee a cada objetivo marcado dentro del alcance. Haces una tirada de ataque con arma o de energía maldita a distancia contra cada criatura, infligiendo tu daño normal al impactar, y la marca termina.",
        "etiqueta": "Marca Maldita"
      },
      {
        "nombre": "Intangibility",
        "nivel": 11,
        "costeCE": 6,
        "accion": "Acción adicional",
        "alcance": null,
        "texto": "En el nivel 11 has aprendido a usar tu sello maldito para desmaterializarte tú en lugar de tus ataques. Como acción adicional por 6 puntos de energía maldita, liberas el sello maldito sobre tu ojo para activar la técnica. Obtienes inmunidad al daño contundente, perforante y cortante, y resistencia a todo el resto de daño salvo el psíquico, durante 1 minuto, manteniendo la concentración.\nMientras Intangibilidad está activa no puedes usar rasgos de tu técnica innata: solo acciones de ataque normales. Puedes terminar la técnica en cualquier momento como acción libre cerrando el ojo izquierdo.",
        "etiqueta": "Intangibilidad"
      }
    ],
    "etiqueta": "Schrift X"
  },
  {
    "clave": "seance",
    "nombre": "Seance",
    "descripcion": "Invocas a los muertos dentro de ti o de un recipiente voluntario.",
    "dominio": {
      "nombre": "Seance Parlor",
      "nivel": 18,
      "texto": "En el nivel 18 has dominado tu técnica, lo que te permite expandir tu dominio. En iniciativa 20 puedes elegir a una criatura voluntaria para que obtenga los beneficios de la Sesión de Espiritismo.\nAunque necesitas la parte del cuerpo del humanoide muerto al que invocas, no hace falta que la consumas mientras la sostengas. Dentro de tu dominio ya no tienes que gastar energía maldita para mantener la sesión y superas automáticamente la información del alma de una criatura. Todos los rasgos de técnica innata obtenidos mediante Sesión de Espiritismo dentro de tu dominio quedan imbuidos con su acierto garantizado. Las sesiones provocadas por tu dominio terminan cuando este desaparece.",
      "costeCE": 20,
      "etiqueta": "Salón de Espiritismo"
    },
    "rasgos": [
      {
        "nombre": "Seance",
        "nivel": 1,
        "costeCE": 2,
        "accion": "Turno completo",
        "alcance": "15 pies",
        "texto": "A partir del nivel 1 posees una técnica muy poderosa y peligrosa, y empiezas a aprender sus fundamentos. Como acción de turno completo puedes gastar 2 EM por cada información que invoques. Puedes elegirte a ti mismo o a otra criatura voluntaria a 15 pies o menos para la sesión de un humanoide muerto con un CR o nivel no superior en más de 1 a tu nivel. Debes disponer de una pequeña parte del cuerpo, como un dedo, del humanoide fallecido, que tú o el participante voluntario debéis consumir.\nTú o el objetivo de la sesión debéis gastar 1 punto de energía maldita al comienzo de sus turnos mientras la técnica esté activa para mantener su forma; la técnica termina cuando se agota la energía maldita. No puedes usar una fuente alternativa de energía maldita, ni siquiera con un voto vinculante. Pierdes el acceso a los rasgos de tu Técnica Innata mientras estés afectado por esta técnica.\nInformación Física. El objetivo de la sesión adquiere la apariencia, los rasgos raciales, los rasgos, las competencias y las puntuaciones de Fuerza, Destreza y Constitución del humanoide fallecido, además de puntos de golpe temporales iguales a tu bonificador de competencia.\nInformación del Alma. El objetivo obtiene acceso a toda la información del cuerpo, incluidos todos sus recuerdos y uno de sus rasgos de Técnica Maldita o Técnica Innata. Aunque es útil, también es un método peligroso de usar esta técnica. Al comienzo de sus turnos, el objetivo debe hacer una salvación de Carisma contra la persona fallecida (CD 8 + su bonificador de competencia + su modificador de Carisma). Si falla, el humanoide muerto toma el control hasta que se agote la energía maldita del objetivo.",
        "etiqueta": "Sesión de Espiritismo"
      },
      {
        "nombre": "Blessing of the Grateful Dead",
        "nivel": 3,
        "costeCE": null,
        "accion": null,
        "alcance": null,
        "texto": "En el nivel 3 has aumentado la potencia de tu sesión.\nAl canalizar Información Física, el objetivo obtiene puntos de golpe temporales iguales a tu nivel + tu bonificador de competencia.\nAl canalizar Información del Alma, el objetivo obtiene acceso a dos rasgos de Técnica Maldita o Técnica Innata a tu elección y no pierde el acceso a los rasgos de su propia Técnica Innata. El objetivo no puede usar rasgos de técnicas innatas distintas al mismo tiempo.",
        "etiqueta": "Bendición de los Muertos Agradecidos"
      },
      {
        "nombre": "Ritual of Resurrection",
        "nivel": 6,
        "costeCE": null,
        "accion": "Acción de turno completo",
        "alcance": "30 pies",
        "texto": "En el nivel 6 has aprendido a crear un ritual prolongado que hace más poderosa tu técnica. Cuando uses tu técnica, puedes iniciar un ritual en lugar de transformarte de inmediato. Debes emplear una acción de turno completo (acción + acción adicional + movimiento) cada turno durante 1 minuto para realizar el ritual, manteniendo la concentración. Si la pierdes, el ritual se detiene y debes empezar de nuevo. Al terminarlo, tú o una criatura voluntaria a 30 pies o menos podéis transformaros en el humanoide muerto si su CR o nivel es igual o inferior a tu nivel + tu bonificador de competencia.",
        "etiqueta": "Ritual de Resurrección"
      },
      {
        "nombre": "Maximum: Black Seance",
        "nivel": 11,
        "costeCE": null,
        "accion": null,
        "alcance": null,
        "texto": "En el nivel 11, al completar el Ritual de Resurrección puedes gastar 5 puntos de energía maldita adicionales para que el objetivo de la Sesión obtenga uno de los siguientes beneficios:\nSobrecarga de Información Física. El objetivo obtiene los puntos de golpe del humanoide muerto como puntos de golpe temporales si canaliza Información Física.\nSobrecarga de Información del Alma. El objetivo obtiene acceso a todos los rasgos de Técnica Maldita y Técnica Innata del humanoide muerto si canaliza Información del Alma. No puedes usar la Expansión de Dominio de esta forma y solo puedes gastar la energía maldita mínima requerida por los rasgos de técnica innata. El objetivo tampoco puede usar a la vez la técnica innata del humanoide muerto y la suya propia.",
        "etiqueta": "Máximo: Sesión Negra"
      }
    ],
    "etiqueta": "Sesión de Espiritismo"
  },
  {
    "clave": "shadow-killer",
    "nombre": "Shadow Killer",
    "descripcion": "Posees la inquietante capacidad de matar sin llegar a tocar.",
    "dominio": {
      "nombre": "Zero Hour",
      "nivel": 18,
      "texto": "En el nivel 18 has dominado tu técnica, lo que te permite expandir tu dominio. Dentro de él, las sombras de todas las criaturas son siempre visibles para ti y se estiran hacia ti, de modo que siempre están a tus pies y puedes tomarlas como objetivo. En iniciativa 20, tres criaturas que elijas sufren todos los efectos de Golpe Sombrío.",
      "costeCE": 20,
      "etiqueta": "Hora Cero"
    },
    "rasgos": [
      {
        "nombre": "Shadow Strike",
        "nivel": 1,
        "costeCE": 1,
        "accion": null,
        "alcance": null,
        "texto": "A partir del nivel 1 puedes controlar tu sombra y lanzar Ilusión Menor a través de ella en un radio de 5 pies a tu alrededor.\nTambién puedes golpear a una criatura a través de su sombra. Cuando hagas una tirada de ataque, puedes gastar 1 punto de energía maldita para tomar como objetivo la sombra de una criatura que exista dentro de su espacio. Si la criatura desconoce tu técnica, impactas automáticamente, porque no protege su sombra. El objetivo recibe el daño de tu ataque como daño necrótico y además daño adicional igual a tu modificador de Energía Maldita. Aumenta al doble de tu modificador de Energía Maldita en el nivel 3, al triple en el nivel 6 y al cuádruple en el nivel 11.\nSi tu tirada de ataque supera la Percepción pasiva de la criatura, esta no sabe cómo la han dañado. Si es inferior, te ve atacar a su sombra y descubre tu técnica. Una criatura que conozca tu técnica puede hacer una salvación de Destreza para intentar evitar tu asalto a su sombra: si falla, impactas automáticamente; si tiene éxito, tiras contra su CA. No puedes usar esta técnica si no puedes ver la sombra del objetivo.",
        "etiqueta": "Golpe Sombrío"
      },
      {
        "nombre": "Dark Binding",
        "nivel": 3,
        "costeCE": 3,
        "accion": null,
        "alcance": null,
        "texto": "En el nivel 3 mejora tu capacidad de afectar a las criaturas a través de sus sombras. Cuando hagas un ataque con arma, puedes gastar 3 puntos de energía maldita para tomar como objetivo la sombra de una criatura. Al impactar, en lugar de infligir daño sueltas el arma usada en el ataque y la dejas clavando la sombra del objetivo en el sitio. La criatura queda agarrada y apresada, y no puede moverse ni ser movida hasta que se retire el arma. El arma puede retirarse como un ataque.",
        "etiqueta": "Atadura Oscura"
      },
      {
        "nombre": "Void Steps",
        "nivel": 6,
        "costeCE": 2,
        "accion": null,
        "alcance": null,
        "texto": "En el nivel 6 has aprendido a fundirte con las sombras: obtienes visión en la oscuridad de hasta 200 pies y puedes ver a través de la oscuridad mágica dentro de ese alcance. Puedes gastar 2 EM para lanzar Pasar sin Rastro. Cuando realizas la acción de Esconderte con luz tenue u oscuridad, te vuelves invisible hasta que ataques, uses una técnica o entres en una zona de luz brillante.",
        "etiqueta": "Pasos del Vacío"
      },
      {
        "nombre": "Shadows of Mortality",
        "nivel": 11,
        "costeCE": 1,
        "accion": "Acción libre",
        "alcance": null,
        "texto": "En el nivel 11 has dominado el arte de la eliminación sin ser visto. Puedes usar Golpe Sombrío como acción libre una vez por turno por 1 EM. Este ataque especial inflige daño crítico al impactar si el objetivo aún no ha tenido su turno en combate o está sorprendido. No puedes tirar para conseguir un flash negro de esta forma.",
        "etiqueta": "Sombras de la Mortalidad"
      }
    ],
    "etiqueta": "Asesino de Sombras"
  },
  {
    "clave": "shrine",
    "nombre": "Shrine",
    "descripcion": "Diseccionar y filetear, preparando tu horno. Cosas simples como esas son tu técnica maldita.",
    "dominio": {
      "nombre": "Malevolent Shrine",
      "nivel": 18,
      "texto": "Por fin, en el nivel 18, has alcanzado la cima de tu técnica innata, lo que te permite expandir tu dominio.\nEn iniciativa 20, el dominio lo corta todo y hace que los objetivos sufran los efectos de Hendidura y Desmantelar. Hendidura afecta a las criaturas con energía maldita y Desmantelar a todo lo que haya en el dominio, objetos incluidos. Las dos se tratan como si se hubiera usado la cantidad máxima de Energía Maldita.",
      "costeCE": 20,
      "etiqueta": "Santuario Malévolo"
    },
    "rasgos": [
      {
        "nombre": "Dismantle",
        "nivel": 1,
        "costeCE": null,
        "accion": null,
        "alcance": "5 pies",
        "texto": "A partir del nivel 1 aprendes lo básico de tu técnica, que es cortar. Cuando realizas la acción de Atacar, puedes gastar Energía Maldita hasta tu bonificador de competencia para sustituir tu ataque por Desmantelar. Haz un ataque de EM cuerpo a cuerpo o a distancia con un alcance de 150/300 pies. Al impactar infliges 1d8 de daño cortante por cada punto de EM gastado. Pasa a 1d10 en el nivel 6 y a d12 en el nivel 11.\nSi obtienes el rasgo Ataque Extra, puedes sustituir varios ataques por Desmantelar, pero debes gastar Energía Maldita por cada uno. Si tu objetivo no puede ver este ataque, estar a 5 pies o menos de una criatura hostil no impone desventaja en la tirada (las criaturas con Percepción pasiva inferior a tu CD de salvación de EM no pueden ver tus ataques).",
        "etiqueta": "Desmantelar"
      },
      {
        "nombre": "Cleave",
        "nivel": 3,
        "costeCE": null,
        "accion": "Acción",
        "alcance": "80 pies",
        "texto": "En el nivel 3 aprendes a hender objetivos vivos de un solo tajo. Como acción por hasta 10 puntos de Energía Maldita, eliges un objetivo a 80 pies o menos. Haz un ataque de Energía Maldita a distancia. Al impactar, el objetivo recibe tantos d10 de daño cortante como tu bonificador de competencia + la Energía Maldita gastada, y debe hacer una salvación de Constitución.\nSi falla, los usos posteriores contra esa misma criatura ignoran resistencias, porque Hendidura se adapta a su dureza. Estar a distancia cuerpo a cuerpo de una criatura que no pueda ver tu técnica no impone desventaja en este ataque.",
        "etiqueta": "Hendidura"
      },
      {
        "nombre": "Divine Flame Open",
        "nivel": 6,
        "costeCE": null,
        "accion": "Acción",
        "alcance": "15 pies",
        "texto": "En el nivel 6 puedes pronunciar un encantamiento para crear una flecha de fuego. Como acción, puedes gastar Energía Maldita hasta el doble de tu bonificador de competencia eligiendo un punto a 150/600 pies de ti. Cada criatura a 15 pies o menos de ese punto debe hacer una salvación de Destreza, que se hace con ventaja si la criatura está a más de 150 pies. Si falla, recibe 1d12 de daño de fuego por cada punto de energía maldita gastado. Si tiene éxito, recibe la mitad.",
        "etiqueta": "Apertura de la Llama Divina"
      },
      {
        "nombre": "Slicing and Severing",
        "nivel": 11,
        "costeCE": null,
        "accion": "Acción adicional",
        "alcance": null,
        "texto": "A partir del nivel 11, tu cuerpo se ha adaptado para manejar mejor tu técnica maldita. Ahora puedes usar Desmantelar como acción adicional o reacción (un ataque cada una). Además, al usar Hendidura contra una criatura que haya fallado su salvación, esta trata la inmunidad como resistencia. Si gastas el máximo de 10 puntos de energía maldita en Hendidura, puedes apuntar a un miembro de la tabla de daño de miembros.",
        "etiqueta": "Cortar y Seccionar"
      }
    ],
    "etiqueta": "Santuario"
  },
  {
    "clave": "sky-manipulation",
    "nombre": "Sky Manipulation",
    "descripcion": "Una gran técnica que te permite agarrar el espacio y someterlo a tu voluntad.",
    "dominio": {
      "nombre": "Heaven’s Gate",
      "nivel": 18,
      "texto": "Por fin, en el nivel 18, has aprendido la técnica más poderosa de tu arsenal. Tu dominio es un precioso cielo azul lleno de nubes, con un sol radiante que lo ilumina todo. Todas las criaturas hostiles dentro del dominio se consideran en caída libre salvo que tengan velocidad de vuelo. Cuando el dominio termina, reciben la cantidad máxima de daño por caída.\nZona Prohibida en solitario.",
      "costeCE": 20,
      "etiqueta": "Puerta del Cielo"
    },
    "rasgos": [
      {
        "nombre": "Sky Shape",
        "nivel": 1,
        "costeCE": 1,
        "accion": "Reacción",
        "alcance": "5 pies",
        "texto": "A partir del nivel 1 se manifiesta tu técnica innata y puedes manipular el cielo a tu alrededor. Como reacción a una tirada de ataque, puedes gastar 1 punto de Energía Maldita para sumar +4 a tu CA distorsionando el cielo hasta el comienzo de tu siguiente turno. Si eso hace fallar un ataque a distancia, puedes hacer una tirada de ataque de energía maldita contra el atacante, redirigiendo el ataque e infligiendo su daño y efectos al impactar. Si hace fallar un ataque cuerpo a cuerpo con arma, el miembro usado en el ataque queda atrapado e inutilizable hasta el comienzo del siguiente turno de la criatura. Si has realizado la acción de Esquivar, puedes usar esta reacción sobre aliados a 5 pies o menos.",
        "etiqueta": "Forma del Cielo"
      },
      {
        "nombre": "Sky Armor",
        "nivel": 3,
        "costeCE": 1,
        "accion": "Acción adicional",
        "alcance": null,
        "texto": "Al alcanzar el nivel 3 has mejorado en la manipulación del espacio que te rodea. Como acción adicional por 1 punto de Energía Maldita, puedes cubrir parte de tu cuerpo con un trozo de cielo, volviendo invisibles esas partes durante 1 hora. Mientras llevas esta armadura, tu CA es 11 + tu modificador de Energía Maldita + tu bonificador de competencia. También obtienes una velocidad de vuelo igual a tu velocidad al caminar mientras estés bajo los efectos de Armadura del Cielo.",
        "etiqueta": "Armadura del Cielo"
      },
      {
        "nombre": "Sky Shape Improvement",
        "nivel": 6,
        "costeCE": 3,
        "accion": null,
        "alcance": null,
        "texto": "Al alcanzar el nivel 6, tu manipulación se ha refinado tanto que incluso las técnicas te atraviesan. Ahora puedes usar tu reacción contra tiradas de ataque de energía maldita, y puedes usarla por 3 puntos de Energía Maldita para redirigir una salvación de cono o línea, desviando el ataque si superas la salvación, de modo que no os afecte ni a ti ni a otras criaturas del área.",
        "etiqueta": "Mejora de Forma del Cielo"
      },
      {
        "nombre": "Thin Ice Breaker",
        "nivel": 11,
        "costeCE": 5,
        "accion": "Acción",
        "alcance": "30 pies",
        "texto": "En el nivel 11 has creado una técnica derivada de tu manipulación del cielo: romperlo literalmente como si fuera hielo. Como acción por 5 puntos de Energía Maldita, puedes forzar a todas las criaturas en una línea de 30 pies a hacer una salvación de Destreza. Si fallan, reciben tantos d10 de daño de fuerza como el doble de tu modificador de Energía Maldita y quedan derribadas; si tienen éxito, reciben la mitad del daño y no caen. Mientras vuelas, todas las criaturas hacen la salvación con desventaja.",
        "etiqueta": "Rompehielos Fino"
      }
    ],
    "etiqueta": "Manipulación del Cielo"
  },
  {
    "clave": "solo-forbidden-zone",
    "nombre": "Solo Forbidden Zone",
    "descripcion": "Mediante cánticos y danza sacas el máximo potencial de quienes te rodean.",
    "dominio": {
      "nombre": "Hallowed Zone",
      "nivel": 18,
      "texto": "En el nivel 18 alcanzas la cima de tu técnica, lo que te permite abrir tu dominio. Todos los aliados que estén en él se encuentran bajo tu Zona Ritual, y sus técnicas aciertan siempre, como si el dominio lo hubieran lanzado ellos.",
      "costeCE": 20,
      "etiqueta": "Zona Sagrada"
    },
    "rasgos": [
      {
        "nombre": "Forbidden Zone",
        "nivel": 1,
        "costeCE": 1,
        "accion": "Acción",
        "alcance": "30 pies",
        "texto": "A partir del nivel 1, mediante cánticos y danza, sacas el máximo potencial de quienes te rodean. Como acción por 1 EM, creas una esfera de 30 pies durante un máximo de 1 minuto. Los aliados dentro de la zona obtienen ventaja en todas sus tiradas. Debes usar tu acción adicional en tu turno para mantener la Zona.",
        "etiqueta": "Zona Prohibida"
      },
      {
        "nombre": "Bless",
        "nivel": 3,
        "costeCE": 3,
        "accion": "Acción",
        "alcance": "60 pies",
        "texto": "En el nivel 3 obtienes un mejor control de tu Zona y puedes concentrarla en una sola persona. Como acción por 3 EM, eliges como objetivo a una criatura voluntaria a 60 pies o menos. Esa criatura queda bajo los efectos de tu Zona Prohibida durante 1 minuto o hasta que pierdas la concentración.",
        "etiqueta": "Bendición"
      },
      {
        "nombre": "Ritual Dance",
        "nivel": 6,
        "costeCE": null,
        "accion": "Turno completo",
        "alcance": "50 pies",
        "texto": "A partir del nivel 6 puedes gastar EM hasta tu modificador de EM + tu bonificador de competencia como acción de turno completo (acción + acción adicional + movimiento) para convertir una esfera de 50 pies centrada en ti en una Zona Ritual durante 1 minuto mientras te concentras. Debes mantener tu Zona usando tu acción adicional en tu turno y no puedes moverte más de 10 pies. Puedes decidir que las criaturas hostiles no puedan entrar ni salir de tu Zona, forzándolas a hacer una salvación de Sabiduría; si fallan, no podrán entrar ni salir durante 1 minuto. Los aliados obtienen los efectos y beneficios normales de tu Zona según cuánta EM hayas gastado para activar la técnica:\nLos aliados infligen 5 de daño adicional con sus técnicas por cada punto de EM gastado.\nLos aliados obtienen energía maldita temporal igual a la EM gastada (no te afecta a ti).\nSi los aliados pueden gastar energía maldita adicional en un rasgo, pueden gastar hasta tu modificador de EM (mínimo 1).",
        "etiqueta": "Danza Ritual"
      },
      {
        "nombre": "Maximize Output",
        "nivel": 11,
        "costeCE": 5,
        "accion": null,
        "alcance": null,
        "texto": "A partir del nivel 11, tras montar tu Zona, puedes maximizar la producción de un aliado. Una vez por turno, cuando una criatura usa dentro de tu zona una técnica maldita que inflige daño, puedes gastar 5 EM para que inflija daño máximo en lugar de tirar.",
        "etiqueta": "Maximizar la Producción"
      }
    ],
    "etiqueta": "Zona Prohibida en Solitario"
  },
  {
    "clave": "star-dictator",
    "nombre": "Star Dictator",
    "descripcion": "El recorrido de tus shikigami constituye el dominio.",
    "dominio": {
      "nombre": "Divine Mandate",
      "nivel": 18,
      "texto": "Por fin, en el nivel 18, has aprendido a expandir tu dominio. En iniciativa 20, todas las criaturas que elijas dentro de él reciben 1d12 de daño cortante por cada shikigami estelar que tengas invocado dentro del dominio.",
      "costeCE": 20,
      "etiqueta": "Mandato Divino"
    },
    "rasgos": [
      {
        "nombre": "Minor Star Shikigami",
        "nivel": 1,
        "costeCE": null,
        "accion": "Acción",
        "alcance": "5 pies",
        "texto": "A partir del nivel 1 puedes gastar energía maldita hasta tu bonificador de competencia como acción. Por cada punto de energía maldita invocas un shikigami menor en un espacio desocupado a 5 pies o menos de ti. Como acción adicional puedes dar órdenes a cualquier shikigami creado con tu técnica; si no, realizan la acción de Esquivar. Como acción, puedes compartir sentidos con uno de tus shikigami menores. Mientras compartes sentidos con él, quedas cegado y ensordecido. Solo puedes tener tantos shikigami a la vez como tu bonificador de competencia.",
        "etiqueta": "Shikigami Estelar Menor"
      },
      {
        "nombre": "Pseudo-Domain Constitution",
        "nivel": 3,
        "costeCE": null,
        "accion": "Acción adicional",
        "alcance": "5 pies",
        "texto": "A partir del nivel 3 has aprendido a formar un pseudodominio que sigue el recorrido de tus shikigami. Como acción adicional, ordenas a cualquier número de tus shikigami menores que creen tu dominio. Estos emplean su acción en Correr para orbitar alrededor de un punto, formando un círculo dentro de 5 pies del centro. En cada uno de tus turnos puedes usar tu acción adicional para aumentar el radio del dominio en 5 pies o para ordenar a más shikigami que se unan a la órbita.\nEl alcance y el daño máximos del dominio dependen del número de shikigami que lo forman. Una criatura dentro del dominio que no seas tú debe hacer una salvación de Destreza al final de tu turno. Si falla, recibe 1d6 de daño cortante por cada shikigami en órbita, o la mitad si tiene éxito.\nEl radio máximo del dominio es de 5 pies × el número de shikigami en órbita. Si uno de ellos muere, el alcance y el daño disminuyen. Si todos tus shikigami dejan de orbitar el trayecto del dominio, el pseudodominio termina.",
        "etiqueta": "Constitución del Pseudodominio"
      },
      {
        "nombre": "Major Star Shikigami",
        "nivel": 6,
        "costeCE": 6,
        "accion": "Turno completo",
        "alcance": null,
        "texto": "A partir del nivel 6 has aprendido a mantener activo tu pseudodominio sin sacrificar potencia ofensiva. Tu pseudodominio inflige ahora 1d8 de daño cortante por cada shikigami que lo crea. Obtienes además la capacidad de invocar tu shikigami estelar mayor. Puedes invocarlo como acción por 6 EM y darle órdenes como acción adicional; si no, realiza la acción de Esquivar. Solo puedes tener un shikigami estelar mayor activo a la vez. Una vez muerto, no puedes volver a invocarlo durante 1 hora.\nComo acción de turno completo (acción + acción adicional + movimiento), puedes ordenar al shikigami estelar mayor que empiece a formar un pseudodominio especial. Una vez completada una órbita entera, ese dominio especial permite a tus Shikigami Estelares Menores moverse libremente dentro de él manteniendo el alcance y el daño de tu pseudodominio. Este dominio especial sigue el mismo máximo de alcance y daño, escalando ahora con el número de Shikigami Estelares Menores que haya dentro.",
        "etiqueta": "Shikigami Estelar Mayor"
      },
      {
        "nombre": "Army of the Dictator",
        "nivel": 11,
        "costeCE": null,
        "accion": null,
        "alcance": null,
        "texto": "En el nivel 11 has aprendido la invocación masiva. Ahora puedes mantener tantos Shikigami Estelares Menores como el triple de tu bonificador de competencia y tener dos Shikigami Estelares Mayores activos a la vez.\nAdemás, el daño de tu pseudodominio aumenta a 1d10 de daño cortante por cada shikigami en órbita e ignora la inmunidad y la resistencia al daño cortante. El radio de tu pseudodominio aumenta a 10 pies × el número de shikigami en órbita.",
        "etiqueta": "Ejército del Dictador"
      }
    ],
    "etiqueta": "Dictador Estelar"
  },
  {
    "clave": "star-rage",
    "nombre": "Star Rage",
    "descripcion": "Tu técnica manipula la masa virtual: puedes aumentar la de tu propio cuerpo o la de aquello que tocas y convertir ese peso en fuerza de impacto.",
    "dominio": {
      "nombre": "Event Horizon",
      "nivel": 18,
      "texto": "Por fin, en el nivel 18, has aprendido a expandir tu dominio. Todos los que estén dentro son aplastados por una masa que hace temblar el suelo: cada pie cuesta 4 pies de movimiento. En iniciativa 20, todas las criaturas hostiles del dominio quedan derribadas y reciben 8d8 de daño de fuerza mientras sufren una masa aplastante. Una criatura debe hacer una prueba de Fuerza (Atletismo) contra tu CD de salvación de Energía Maldita al comienzo de su turno para levantarse, y otra al final de su turno para seguir en pie.",
      "costeCE": 20,
      "etiqueta": "Horizonte de Sucesos"
    },
    "rasgos": [
      {
        "nombre": "Virtual Mass Increase",
        "nivel": 1,
        "costeCE": null,
        "accion": "Acción adicional",
        "alcance": "5 pies",
        "texto": "A partir del nivel 1 has aprendido la técnica más fundamental para un usuario de Furia Estelar: el aumento de masa virtual. Como acción adicional por una cantidad de Energía Maldita de hasta el doble de tu modificador de Energía Maldita, obtienes un incremento de masa por cada punto gastado durante tantas rondas como tu modificador de Energía Maldita. Obtienes los siguientes beneficios según la masa añadida:\nArtes Marciales más Fuertes. Tu dado de golpe sin armas sube un escalón por cada dos incrementos de masa (1 → d4 → d6 → d8 → d10 → d12 → 2d8).\nImpacto de Masa. Con un incremento de masa, siempre que saques un crítico con un golpe sin armas el objetivo debe hacer una salvación de Constitución o quedar derribado. Con dos incrementos, una criatura a 5 pies o menos del objetivo debe hacer una salvación de Constitución o recibir la mitad de ese daño. Con tres incrementos, si el objetivo falla la salvación de Constitución ante un crítico, además ve su velocidad reducida a la mitad hasta el comienzo de tu siguiente turno. Con cuatro incrementos, su velocidad se reduce a 0 si falla.\nDaño Aumentado. Obtienes +1 a las tiradas de daño de golpes sin armas por cada incremento de masa.\nLuchador. Con un incremento de masa cuentas como una talla mayor. Cuentas como una talla mayor por cada 2 incrementos de masa, hasta Gargantuesco.\nSolo puedes volver a activar esta técnica cuando haya transcurrido toda la duración.",
        "etiqueta": "Aumento de Masa Virtual"
      },
      {
        "nombre": "Improved Duration",
        "nivel": 3,
        "costeCE": null,
        "accion": null,
        "alcance": null,
        "texto": "Al alcanzar el nivel 3 has afinado tus habilidades con la técnica y has aprendido a hacerla durar más. Aumento de Masa Virtual dura ahora tantas rondas como el doble de tu modificador de Energía Maldita. Pasa al triple en el nivel 11 y al cuádruple en el nivel 18.",
        "etiqueta": "Duración Mejorada"
      },
      {
        "nombre": "Virtual Mass Improvement",
        "nivel": 6,
        "costeCE": null,
        "accion": null,
        "alcance": null,
        "texto": "Al alcanzar el nivel 6 has ganado experiencia refinando tu técnica y ahora puedes añadir hasta el triple de tu modificador de Energía Maldita.\nFuerza Aumentada. Cuando gastas al menos 5 EM en masa virtual, obtienes ventaja en las pruebas y salvaciones de Fuerza y Constitución, y +1 a esas tiradas por cada mejora de masa adicional.",
        "etiqueta": "Mejora de Masa Virtual"
      },
      {
        "nombre": "Virtual Mass Mastery",
        "nivel": 11,
        "costeCE": null,
        "accion": "Acción libre",
        "alcance": null,
        "texto": "En el nivel 11 has refinado y optimizado tu técnica. Ahora puedes añadir hasta el cuádruple de tu modificador de Energía Maldita a tu masa virtual y usar la técnica con ataques de armas cuerpo a cuerpo.\nPoder Crítico. Tu rango de crítico aumenta en 1 por cada cuatro incrementos de masa e infliges daño máximo a objetos y estructuras.\nActivación Rápida. Has aprendido a activar tu técnica al instante. Ahora puedes activar Furia Estelar como acción libre.",
        "etiqueta": "Maestría de Masa Virtual"
      }
    ],
    "etiqueta": "Furia Estelar"
  },
  {
    "clave": "starlight-symphony",
    "nombre": "Starlight Symphony",
    "descripcion": "Puedes crear y moldear una niebla maldita reluciente.",
    "dominio": {
      "nombre": "Heaven and Earth",
      "nivel": 18,
      "texto": "En el nivel 18 has completado tu técnica, lo que te permite expandir tu dominio. Tu dominio es un extenso campo de niebla con dos espíritus imponentes al norte y al sur. Todas las criaturas salvo tú quedan completamente cegadas por la niebla maldita dentro del dominio y sufren los efectos de tu Niebla Maldita. En iniciativa 20, todas las criaturas reciben 5d10 de daño de frío mientras luchan por respirar en la niebla maldita.",
      "costeCE": 20,
      "etiqueta": "Cielo y Tierra"
    },
    "rasgos": [
      {
        "nombre": "Cursed Fog",
        "nivel": 1,
        "costeCE": null,
        "accion": "Acción",
        "alcance": null,
        "texto": "A partir del nivel 1 puedes gastar Energía Maldita hasta tu modificador de Energía Maldita como acción. Creas 10 pies de niebla a tu alrededor por cada punto de energía maldita. La niebla dura 1 minuto, se extiende doblando esquinas, oscurece intensamente la zona, y al crearla eliges si te sigue o no. Las criaturas dentro de tu niebla tienen desventaja en las pruebas de Percepción e Investigación y no pueden detectar energía maldita.\nEn el nivel 6 puedes usar tu reacción para dar ventaja o desventaja a una tirada hecha por una criatura dentro de tu niebla maldita, y puedes gastar hasta el doble de tu modificador de Energía Maldita al crearla. En el nivel 11 puedes gastar hasta el triple.",
        "etiqueta": "Niebla Maldita"
      },
      {
        "nombre": "Kitsune Creation",
        "nivel": 3,
        "costeCE": 2,
        "accion": "Acción",
        "alcance": null,
        "texto": "En el nivel 3 puedes invocar un zorro shikigami como acción por 2 puntos de energía maldita. El shikigami dura 24 horas o hasta que lo descartes como acción libre. Tus zorros shikigami actúan en tu turno y puedes darles órdenes a todos como acción adicional.\nPuedes tener tantos shikigami invocados como tu bonificador de competencia y siempre sabes si uno de ellos ha muerto.",
        "etiqueta": "Creación de Kitsune"
      },
      {
        "nombre": "Living Fog",
        "nivel": 6,
        "costeCE": 3,
        "accion": "Acción",
        "alcance": null,
        "texto": "En el nivel 6 has aprendido a convertirte en la propia niebla. Como acción por 3 puntos de Energía Maldita, te transformas a ti mismo o a uno de tus zorros shikigami en una nube de bruma durante un máximo de 1 hora mientras te concentras. En esta forma, tu único método de desplazamiento es una velocidad de vuelo de 30 pies. Puedes entrar y ocupar el espacio de otra criatura. Mientras ocupas su espacio, puedes forzarla a hacer una salvación de Constitución y recibe Xd8 de daño de frío, siendo X tu modificador de Energía Maldita, si falla, mientras se ahoga con tu niebla.\nTienes resistencia al daño no mágico y ventaja en las salvaciones de Fuerza, Destreza y Constitución. Puedes pasar por agujeros pequeños, aberturas estrechas e incluso simples grietas, aunque tratas los líquidos como si fueran superficies sólidas. No puedes caer y sigues flotando en el aire incluso estando aturdido o incapacitado de otro modo.\nEn forma de nube de bruma no puedes manipular objetos, y los que llevaras o sostuvieras no pueden soltarse, usarse ni manipularse de ninguna forma. Puedes gastar 3 puntos de energía maldita adicionales para volverte también invisible durante la duración.",
        "etiqueta": "Niebla Viviente"
      },
      {
        "nombre": "Inari",
        "nivel": 11,
        "costeCE": 8,
        "accion": "Turno completo",
        "alcance": "10 pies",
        "texto": "En el nivel 11, como acción de turno completo por 8 puntos de energía maldita, puedes invocar a Inari en un espacio desocupado a 10 pies o menos. Inari desaparece al cabo de 1 minuto y usa tu bonificador de competencia. Puedes dar órdenes a Inari y a tus zorros shikigami como acción en tu turno. Inari se considera uno de tus zorros shikigami para todos tus rasgos salvo Niebla Viviente.",
        "etiqueta": "Inari"
      }
    ],
    "etiqueta": "Sinfonía de Luz Estelar"
  },
  {
    "clave": "straw-doll-technique",
    "nombre": "Straw Doll Technique",
    "descripcion": "Tu técnica trabaja con martillo, clavos y un muñeco de paja: clavas los clavos como proyectiles y, con un fragmento del cuerpo del enemigo mezclado en el muñeco, haces resonar en él el daño a distancia.",
    "dominio": {
      "nombre": "Wara Ningyo",
      "nivel": 18,
      "texto": "Por fin, en el nivel 18, has afinado tu técnica. En iniciativa 20 desatas una Resonancia Mejorada a plena potencia sobre todas las criaturas que estén dentro del dominio.",
      "costeCE": 20,
      "etiqueta": "Wara Ningyo"
    },
    "rasgos": [
      {
        "nombre": "Nail Projectile",
        "nivel": 1,
        "costeCE": 1,
        "accion": "Acción",
        "alcance": null,
        "texto": "A partir del nivel 1, gracias a tu experiencia con la técnica, empiezas con 1 martillo, 24 clavos y 1 muñeco de paja. Como acción por 1 punto de Energía Maldita, clavas 2 clavos golpeándolos con tu martillo. Haz dos tiradas de ataque de energía maldita cuerpo a cuerpo o a distancia con un alcance de 20/60 pies. Al impactar, cada clavo inflige 1d6 + tu modificador de EM de daño perforante. También puedes gastar 2 puntos de Energía Maldita adicionales para hacer 2 ataques más de esta forma.\nEn el nivel 6 te has vuelto bastante tacaño con tus clavos y procuras recuperar todos los que puedes del campo de batalla. Como acción adicional mientras tocas a una criatura que haya recibido daño de Clavo Proyectil, puedes hacer una prueba de Destreza CD 10. Si tienes éxito, recuperas el clavo.",
        "etiqueta": "Clavo Proyectil"
      },
      {
        "nombre": "Resonance",
        "nivel": 3,
        "costeCE": null,
        "accion": "Reacción",
        "alcance": "5 pies",
        "texto": "En el nivel 3 has aprendido el verdadero uso de tu técnica. Como reacción, estando a 5 pies o menos de un objetivo que acabe de recibir daño cortante o perforante, haces una prueba de Juego de Manos contra la CA del objetivo. El daño infligido determina el tamaño del fragmento obtenido. Puedes mezclar una parte del cuerpo de una criatura con el muñeco de paja por tres puntos de energía maldita. Estando a 200 pies o menos, puedes usar tu acción para dañar a la criatura original a través del muñeco, según la parte del cuerpo. En el nivel 18, tus ataques con Resonancia reducen los puntos de golpe máximos del objetivo.\nDaño requerido — Efecto — Dados de daño\nMenos del 10 % de los PG del enemigo",
        "etiqueta": "Resonancia"
      },
      {
        "nombre": "Blood Or Hairs",
        "nivel": null,
        "costeCE": null,
        "accion": null,
        "alcance": null,
        "texto": "Sangre o cabellos.\nParte menor del cuerpo: el objetivo sufre desventaja en las tiradas de ataque hasta el final de su siguiente turno.\n(Bonificador de competencia)d6\nMás del 25 % de los PG del enemigo",
        "etiqueta": "Sangre o Cabellos"
      },
      {
        "nombre": "Teeth, Skin, Bones",
        "nivel": null,
        "costeCE": null,
        "accion": null,
        "alcance": null,
        "texto": "Dientes, piel, huesos.\nParte media del cuerpo: el objetivo pierde sus reacciones hasta el final de su siguiente turno.\n(Modificador de EM + bonificador de competencia)d8\nMás del 50 % de los PG del enemigo",
        "etiqueta": "Dientes, Piel, Huesos"
      },
      {
        "nombre": "Limbs",
        "nivel": null,
        "costeCE": null,
        "accion": null,
        "alcance": null,
        "texto": "Miembros.\nPartes principales del cuerpo: la criatura debe hacer una salvación de Constitución; si falla, le brotan púas negras del cuerpo que la dejan aturdida durante 1 minuto. Puede repetir la salvación al final de su turno, terminando el efecto si tiene éxito.\n(2 × modificador de Energía Maldita + bonificador de competencia)d10",
        "etiqueta": "Miembros"
      },
      {
        "nombre": "Hair Pin",
        "nivel": 6,
        "costeCE": 1,
        "accion": "Acción adicional",
        "alcance": "5 pies",
        "texto": "Al alcanzar el nivel 6 aprendes una nueva forma de dañar a tus enemigos. Cuando lanzas un Clavo Proyectil e impactas a una criatura, o como acción adicional por 1 punto de Energía Maldita, puedes clavar un clavo en un objeto. Si impactas a una criatura, el ataque inicial no inflige daño. Como acción adicional o como reacción a que una criatura se acerque a 5 pies o menos del clavo, puedes provocar explosiones malditas. Las criaturas a 10 pies o menos de los clavos deben hacer una salvación de Destreza: si fallan, reciben 1d8 de daño necrótico por cada clavo, o la mitad si tienen éxito. Puedes gastar Energía Maldita adicional al clavar el clavo para aumentar el daño en 1d8 por cada punto extra gastado.",
        "etiqueta": "Horquilla"
      },
      {
        "nombre": "Improved Resonance",
        "nivel": 11,
        "costeCE": 6,
        "accion": "Acción",
        "alcance": null,
        "texto": "Al alcanzar el nivel 11 has descubierto una forma de aprovechar la Resonancia. En lugar de usar el muñeco de paja para atacar a la criatura, puedes usar su propio cuerpo en su lugar para aumentar drásticamente su eficacia. Como acción por 6 puntos de energía maldita, haces una tirada de ataque contra una criatura que esté incapacitada, apresada, aturdida, petrificada o paralizada. Al impactar, la criatura queda derribada y es alcanzada por la resonancia usando su propio cuerpo en lugar del muñeco de paja, con el siguiente efecto:\nEfecto",
        "etiqueta": "Resonancia Mejorada"
      },
      {
        "nombre": "Damage Dice",
        "nivel": null,
        "costeCE": null,
        "accion": null,
        "alcance": null,
        "texto": "Dados de daño.\nDurante 1 minuto, cada vez que intente usar un rasgo que cueste EM debe hacer una salvación de Carisma con desventaja. Si falla, la técnica no llega a activarse y la energía maldita se desperdicia. La criatura puede repetir la salvación al final de sus turnos, siempre con desventaja, terminando el efecto si tiene éxito.\n(2 × modificador de EM + tu bonificador de competencia)d12",
        "etiqueta": "Dados de Daño"
      }
    ],
    "etiqueta": "Técnica del Muñeco de Paja"
  },
  {
    "clave": "technique-extermination",
    "nombre": "Technique Extermination",
    "descripcion": "Tu técnica concede a quien la usa el don del poder angélico, capaz de fulminar villanos y entorpecer las técnicas malditas del enemigo.",
    "dominio": {
      "nombre": "Garden of Eden",
      "nivel": 18,
      "texto": "Por fin, en el nivel 18, tu técnica está afinada hasta el máximo. En iniciativa 20, todas las criaturas sufren todos los efectos de la Escalera de Jacob.",
      "costeCE": 20,
      "etiqueta": "Jardín del Edén"
    },
    "rasgos": [
      {
        "nombre": "Extinguishment",
        "nivel": 1,
        "costeCE": 2,
        "accion": "Acción",
        "alcance": "30 pies",
        "texto": "A partir del nivel 1 dominas lo esencial de tu técnica. Como acción por 2 puntos de energía maldita, puedes elegir como objetivo a una criatura que puedas ver a 30 pies o menos: aparece una trompeta de luz y un haz cae desde el cielo. El objetivo debe superar una salvación de Carisma; si falla, recibe 2d12 de daño radiante y pierde la capacidad de usar Energía Maldita durante 1 minuto. Si tiene éxito, recibe la mitad del daño y no se le anulan sus rasgos de energía maldita. Puede repetir la salvación al comienzo de sus turnos, terminando el efecto si tiene éxito.",
        "etiqueta": "Extinción"
      },
      {
        "nombre": "Angel’s Blessing",
        "nivel": 3,
        "costeCE": 1,
        "accion": "Acción adicional",
        "alcance": null,
        "texto": "En el nivel 3, tu técnica te hace sentir como un ser divino creado para ayudar a los demás: eres un auténtico ángel. Como acción adicional por 1 punto de energía maldita, puedes obtener una velocidad de vuelo igual a la mitad de tu velocidad al caminar durante 1 minuto, mientras unas alas de luz brotan de tu espalda y un halo se alza sobre tu cabeza. Con las alas activas puedes atravesar libremente barreras como las cortinas sin romperlas. También puedes atravesar muros y barreras creados con EM igual o inferior a tu bonificador de competencia. Al terminar ese minuto puedes gastar 1 punto de energía maldita más para mantener la velocidad de vuelo otro minuto. Esta velocidad aumenta hasta igualar tu velocidad al caminar en el nivel 11.\nAdemás, por tu naturaleza sagrada obtienes resistencia al daño radiante.",
        "etiqueta": "Bendición del Ángel"
      },
      {
        "nombre": "Improved Extinguishment",
        "nivel": 6,
        "costeCE": null,
        "accion": null,
        "alcance": null,
        "texto": "Al alcanzar el nivel 6, tu Extinción aumenta a 5d12 de daño radiante y las herramientas malditas de la criatura objetivo quedan también suprimidas durante la duración.",
        "etiqueta": "Extinción Mejorada"
      },
      {
        "nombre": "Maximum: Jacob’s Ladder",
        "nivel": null,
        "costeCE": 10,
        "accion": "Acción",
        "alcance": "200 pies",
        "texto": "Al alcanzar el nivel 11 has creado una extensión de tu técnica, tan poderosa que puedes abrasar a tus oponentes bajo una luz radiante. Como acción por 10 puntos de energía maldita, invocas una trompeta de luz en tus manos y soplas en ella eligiendo un punto a 200 pies o menos de ti. Un haz de luz desciende en un círculo de 10 pies de radio centrado en ese punto, y todas las criaturas de esa zona salvo tú deben hacer una salvación de Carisma. Si fallan, reciben 10d12 de daño radiante y sufren los efectos de Extinción durante 2 minutos. Si tienen éxito, reciben la mitad del daño. Los no muertos, los espíritus malditos y las criaturas de alineamiento maligno hacen esta salvación con desventaja.\nTambién puedes usar esta técnica para destruir barreras y objetos malditos. Como acción por 6 puntos de energía maldita, puedes invocar una trompeta de luz y soplar en ella, lanzando un haz contra un objeto maldito, un objeto encantado, una herramienta maldita, un objeto mágico o cualquier barrera creada por energía maldita o magia a 30 pies o menos. Haz una tirada de ataque de energía maldita contra la CD de salvación de energía maldita o de conjuro. Al impactar destruyes el objetivo, neutralizando barreras y el poder de los objetos malditos.\nSi usas esta técnica con Máximo Rendimiento, su haz de luz aumenta a un círculo de 30 pies e ignora los rasgos que reducen daño.",
        "etiqueta": "Máximo: Escalera de Jacob"
      }
    ],
    "etiqueta": "Exterminio de Técnicas"
  },
  {
    "clave": "teleportation",
    "nombre": "Teleportation",
    "descripcion": "Puedes teletransportarte a ti y a otros a lugares marcados siempre que nadie te esté observando.",
    "dominio": {
      "nombre": "Crossroads of Instance",
      "nivel": 18,
      "texto": "En el nivel 18 has dominado tu técnica, lo que te permite expandir tu dominio. Todo el espacio dentro de él se considera marcado por ti. En iniciativa 20 puedes cambiar la ubicación de hasta el doble de tu modificador de EM en criaturas, teletransportándolas a cualquier punto de tu dominio, tanto si puedes verlas como si no. Además, puedes teletransportar a una criatura como reacción.",
      "costeCE": 20,
      "etiqueta": "Encrucijada del Instante"
    },
    "rasgos": [
      {
        "nombre": "Teleport",
        "nivel": 1,
        "costeCE": 1,
        "accion": "Acción",
        "alcance": "5 pies",
        "texto": "A partir del nivel 1, tu técnica te permite teletransportarte a destinos que hayas marcado. Como acción adicional por 1 punto de energía maldita, puedes marcar a una persona, un lugar o un objeto que puedas tocar. Puedes tener hasta el doble de tu modificador de EM en marcas a la vez, y estas permanecen hasta 12 horas. Puedes retirar cualquiera de tus marcas a voluntad.\nComo acción por 2 puntos de energía maldita, mientras nadie te esté observando, tú y cualquier criatura voluntaria a 5 pies o menos que tampoco esté siendo observada os teletransportáis hasta 500 pies a una marca a tu elección.",
        "etiqueta": "Teletransportar"
      },
      {
        "nombre": "Improved Teleport",
        "nivel": 3,
        "costeCE": null,
        "accion": "Reacción",
        "alcance": null,
        "texto": "En el nivel 3 has mejorado tu técnica. El alcance de tu teletransporte aumenta a (tu modificador de EM + tu bonificador de competencia + tu nivel) × 100 pies, y ahora puedes teletransportarte como reacción a un ataque o a una salvación siempre que tengas alguna forma de desaparecer de la vista (por ejemplo, cubriéndote con una sábana).",
        "etiqueta": "Teletransporte Mejorado"
      },
      {
        "nombre": "Mastered Teleport",
        "nivel": 6,
        "costeCE": 8,
        "accion": "Acción",
        "alcance": "5 pies",
        "texto": "En el nivel 6, con mucho entrenamiento, has alcanzado la cima de tu teletransporte. Como acción por 8 puntos de energía maldita, lanzas Teletransporte. Solo puedes ir a marcas y siempre llegas exactamente a la que quieres, sin importar lo lejos que esté. Ahora puedes teletransportar a otros sin marcharte tú. Puedes elegir teletransportar solo a otras criaturas al usar cualquier rasgo de teletransporte. Además, puedes intentar teletransportar a una criatura no voluntaria a 5 pies o menos: debe hacer una salvación de Energía Maldita y, si falla, es teletransportada a una de tus marcas.\nAdemás, tus marcas duran ahora una semana en lugar de 12 horas.",
        "etiqueta": "Teletransporte Dominado"
      },
      {
        "nombre": "Improved Marking",
        "nivel": 11,
        "costeCE": null,
        "accion": "Acción libre",
        "alcance": null,
        "texto": "En el nivel 11 has aprendido a marcar cosas de forma más eficiente. Ahora puedes marcar como acción libre en lugar de acción adicional y tu cantidad de marcas aumenta al triple de tu modificador de EM.",
        "etiqueta": "Marcado Mejorado"
      }
    ],
    "etiqueta": "Teletransporte"
  },
  {
    "clave": "ten-shadows",
    "nombre": "Ten Shadows",
    "descripcion": "Posees la alabada técnica del clan Zenin, de la que se dice que rivaliza con los Seis Ojos.",
    "dominio": {
      "nombre": "Chimera Shadow Garden",
      "nivel": 18,
      "texto": "Por fin, en el nivel 18, has aprendido a expandir tu dominio. Tu dominio es una enorme barrera de sombra que llena tu entorno de una oscuridad abrumadora. Cualquier criatura hostil que termine su turno dentro debe hacer una prueba de Destreza (Acrobacias) o quedar apresada y hundirse. Puede hacer una prueba de Fuerza (Atletismo) al comienzo de su turno para escapar. La zona es terreno difícil para las criaturas que elijas, y tú estás bajo los efectos de Libertad de Movimiento dentro del dominio.\nClones de Sombra. Dentro del dominio, como acción adicional puedes gastar energía maldita hasta tu modificador de Energía Maldita para crear tantos clones de ti mismo como EM gastada. Los clones tienen todos tus rasgos y estadísticas, pero no armas ni puntos de golpe, y no pueden usar Energía Maldita. Sus puntos de golpe son iguales a tu modificador de Energía Maldita y se convierten en un charco de sombra al llegar a 0. Puedes usar tu reacción para intercambiar posiciones con un clon cuando te impacten, haciendo que reciba el golpe en tu lugar.\nClones de Shikigami. Tu dominio te permite invocar copias de tus shikigami para desbordar a tus oponentes. Siempre que invoques un shikigami, puedes gastar en su lugar energía maldita igual a su coste (tratando su precio como si estuvieras fuera del dominio) para invocar una copia perfecta. Puedes gastar EM para crear hasta tu modificador de Energía Maldita en clones de shikigami en el mismo turno. No puedes crear copias de Mahoraga con este rasgo.\nAdemás, tus shikigami normales no te cuestan Energía Maldita dentro del dominio.",
      "costeCE": 20,
      "etiqueta": "Jardín Sombrío de la Quimera"
    },
    "rasgos": [
      {
        "nombre": "Divine Dogs",
        "nivel": 1,
        "costeCE": 1,
        "accion": "Acción",
        "alcance": "10 pies",
        "texto": "A partir del nivel 1 posees la preciada técnica del clan Zenin, las diez sombras, capaz de invocar shikigami desde las sombras. Como acción por 1 punto de Energía Maldita, puedes invocar hasta 2 Perros Divinos (1 EM por perro) a 10 pies o menos de ti. Tus Perros Divinos duran 1 hora, hasta que caen a 0 puntos de golpe o hasta que descartes cualquier shikigami invocado como acción adicional estando en tu línea de visión. Como reacción a ver que uno de tus shikigami cae a 0 puntos de golpe, puedes desinvocarlo, y no podrás volver a invocarlo hasta terminar un descanso largo.\nTus shikigami no pueden realizar acciones por su cuenta. Debes gastar una acción adicional para darles órdenes, o una acción para encargarles algo más concreto y duradero, como proteger a esa criatura, coger aquello, defender esa zona, etc. El número de shikigami que puedes controlar a la vez es igual a la mitad de tu nivel (redondeando hacia arriba).",
        "etiqueta": "Perros Divinos"
      },
      {
        "nombre": "Trial",
        "nivel": null,
        "costeCE": null,
        "accion": "Acción",
        "alcance": "30 pies",
        "texto": "Al alcanzar el nivel 3 obtienes acceso al resto de tus espíritus, y debes enfrentarte a ellos en combate ritual y en solitario para poder usarlos. Como acción, puedes invocar un shikigami indómito a 30 pies o menos de ti sin gastar energía maldita. Cualquier criatura a 50 pies o menos se considera participante del ritual. Un shikigami indómito estará enloquecido (atacará a la criatura más cercana), pero si lo derrotas tú solo (sin contar a tus shikigami) y lo reduces a 0 puntos de golpe, ya podrás invocarlo con normalidad. Puedes invocar tantos shikigami a la vez como la mitad de tu nivel redondeando hacia arriba (los Perros Divinos y los Conejos cuentan como una sola entidad).\nEnergía Maldita — Shikigami\n1 EM — Gama\n2 EM — Nue\n4 EM — Gran Serpiente\n6 EM — Huida del Conejo\n7 EM — Tigre del Duelo\n8 EM — Elefante Máximo\n9 EM — Ciervo Redondo\n10 EM — Buey Perforante\n20 EM —",
        "etiqueta": "Prueba"
      },
      {
        "nombre": "Divine General Mahoraga",
        "nivel": null,
        "costeCE": null,
        "accion": null,
        "alcance": null,
        "texto": "General Divino Mahoraga.\nSi caes a 0 puntos de golpe durante un ritual con varios participantes, no haces salvaciones de muerte hasta que todos los participantes estén inconscientes.",
        "etiqueta": "General Divino Mahoraga"
      },
      {
        "nombre": "Totality",
        "nivel": null,
        "costeCE": null,
        "accion": null,
        "alcance": null,
        "texto": "Cualquier shikigami reducido a 0 puntos de golpe muere y no puede volver a invocarse. Un shikigami destruido es apto para Totalidad, salvo Huida del Conejo y Mahoraga.\nSi uno de tus shikigami muere, durante un descanso corto o largo puedes realizar un ritual de 1 hora para transmitir la fuerza de un shikigami fallecido a otro que no sea de Totalidad (ni Huida del Conejo ni Mahoraga), otorgándole una forma de Totalidad permanente. Al crear una Totalidad, esta obtiene los siguientes cambios:\nSus puntuaciones de Fuerza, Destreza, Constitución, Sabiduría y Carisma pasan a ser las de la criatura con la puntuación más alta. Después obtiene un bonificador a esa puntuación igual al modificador de la criatura con la puntuación menor. (Ej.: Nue tiene 16 de Fuerza y el Perro Divino 12, así que su Totalidad tendría 17 de Fuerza). También obtiene la CA más alta de los shikigami usados.\nRecibe los puntos de golpe de ambas criaturas.",
        "etiqueta": "Totalidad"
      },
      {
        "nombre": "Their movement speed is added together.(2 with 30 would have 60)",
        "nivel": null,
        "costeCE": null,
        "accion": null,
        "alcance": null,
        "texto": "Sus velocidades de movimiento se suman (2 con 30 tendrían 60).\nRecibe todos los rasgos, atributos, acciones, acciones adicionales, reacciones, acciones legendarias, competencias de habilidad y salvación, resistencias al daño, inmunidades al daño e inmunidades a condiciones de ambas criaturas.\nSu tamaño puede ser el de cualquiera de los dos shikigami.\nEl coste en EM pasa a ser el del shikigami más caro + la mitad del coste del más barato.\nSu CR es igual al de la criatura con el CR más alto + la mitad del CR de la criatura con el CR menor, redondeando hacia arriba. (Ej.: el CR de Nue es 4 y el de Gran Serpiente 5, así que el CR de su totalidad sería 7).\nTras calcular las puntuaciones de característica, la diferencia entre el modificador del usuario original de un rasgo dañino y el de la Totalidad se suma a la cantidad de dados. Para el daño de efectos con salvación se usa la puntuación correspondiente a esa salvación.\n(Ej.: Tigre del Duelo tiene +5 en Destreza y Nue +3. La puntuación de Destreza de Tigre del Duelo aumenta +3, lo que supone un +1 al modificador de Destreza, así que añades 1 dado adicional al ataque de la Totalidad en los dados de daño que usen Destreza como modificador, cambiando el mordisco de Tigre del Duelo de 1d10+5 a 2d10+6). Este aumento solo se aplica a tiradas de ataque directas y a salvaciones.\nComo regla opcional, tu DM puede optar por ignorar Totalidad y hacer que todos los shikigami vuelvan tras un descanso largo en lugar de morir y ser aptos para Totalidad.",
        "etiqueta": "Sus velocidades de movimiento se suman (2 con 30 tendrían 60)"
      },
      {
        "nombre": "Shadow Manipulation",
        "nivel": 6,
        "costeCE": 1,
        "accion": "Acción adicional",
        "alcance": "5 pies",
        "texto": "A partir del nivel 6 has aprendido a aprovechar tu capacidad de manipular sombras, lo que te permite formar un espacio extradimensional para guardar tus cosas e incluso manipular las sombras de los demás.\nAlmacén de Sombra. Puedes guardar objetos en un espacio extradimensional dentro de tu sombra. Puedes meter físicamente algo en tu sombra sin coste de energía maldita, pero debes gastar 1 punto de energía maldita para interactuar con un objeto de ese espacio, incluido sacarlo. Todo lo que hay en tu sombra cuenta para tu capacidad de carga. Además, puedes atrapar criaturas dentro de tu sombra. Como acción adicional por 2 EM, puedes forzar a una criatura a hacer una prueba de Destreza (Acrobacias) contra tu CD de salvación de EM. Esta prueba se hace con desventaja si está en oscuridad total o dentro de un velo, y falla automáticamente dentro de tu dominio. Si falla, queda atrapada dentro de tu sombra y cuenta para tu capacidad de carga. Puede contener la respiración tantos minutos como su modificador de Constitución (mínimo 1) antes de asfixiarse. Puede hacer una salvación de Fuerza o Destreza al final de sus turnos, liberándose si tiene éxito y apareciendo derribada en un espacio desocupado a 5 pies o menos.",
        "etiqueta": "Manipulación de Sombras"
      },
      {
        "nombre": "Well’s Unknown Abyss",
        "nivel": 11,
        "costeCE": null,
        "accion": "Acción",
        "alcance": null,
        "texto": "Al alcanzar el nivel 11 puedes combinar tus shikigami en formas distintas. Como acción, puedes combinar temporalmente dos de tus shikigami vivos en uno solo, otorgando al shikigami base un rasgo de alteración del otro. Gastas la mitad del coste en EM del shikigami base para invocar hasta tu bonificador de competencia en shikigami alterados a la vez, gastando EM por cada uno.\nUn shikigami alterado tiene la mitad de los puntos de golpe del base, y puedes reducir su categoría de tamaño en 1 para rebajar el coste en EM en 1. Cuando cae a 0 puntos de golpe no afecta a los shikigami usados en su creación y no es apto para Totalidad. No puedes invocar shikigami sin alterar mientras tengas shikigami alterados invocados. Si el CR del shikigami base o del de alteración es 4 o superior, solo puedes crear hasta dos shikigami alterados con ellos a la vez.\nShikigami — Alteración\nPerros Divinos — rasgo Tácticas de Manada\nGama — rasgo Salto de Pie\nGran Serpiente — +15 puntos de golpe y ataque de Constricción\nNue — velocidad de vuelo de 80 pies\nCiervo Redondo — ataque de Astas\nBuey Perforante — rasgo Carga Implacable\nTigre del Duelo — rasgo Rugido de Duelo\nElefante Máximo — +50 puntos de golpe",
        "etiqueta": "Abismo Desconocido del Pozo"
      }
    ],
    "etiqueta": "Diez Sombras"
  },
  {
    "clave": "tool-manipulation",
    "nombre": "Tool Manipulation",
    "descripcion": "Puedes controlar las herramientas que impregnas con energía maldita.",
    "dominio": {
      "nombre": "Tsukumogami Spirit World",
      "nivel": 18,
      "texto": "Por fin, en el nivel 18, has aprendido a manifestar tu dominio. Todos los ataques con arma hechos por criaturas que no seas tú fallan de forma garantizada, ya que puedes manipular todas las herramientas dentro de tu dominio, haciendo que cobren vida y obedezcan tus órdenes.\nEn iniciativa 20, eliges una de tus herramientas imbuidas para que obtenga los beneficios de Herramienta Flotante y haces que todas las Herramientas Flotantes se muevan 60 pies y ataquen a una criatura dentro del alcance, o que todas las criaturas sufran los efectos de la Guadaña de Viento. Puedes controlar tantas Herramientas Flotantes como tu modificador de EM (mínimo 2) dentro de tu dominio.",
      "costeCE": 20,
      "etiqueta": "Mundo Espiritual Tsukumogami"
    },
    "rasgos": [
      {
        "nombre": "Guided Control",
        "nivel": 1,
        "costeCE": null,
        "accion": "Acción adicional",
        "alcance": null,
        "texto": "A partir del nivel 1 puedes gastar EM hasta tu modificador de EM como acción adicional para imbuir con energía maldita una herramienta que sostengas. La imbuición dura una hora por cada punto de energía maldita gastado y otorga los siguientes beneficios:\nObtienes un bonificador de +2 a las tiradas de ataque con esa herramienta, o de +1 a la CA si es una armadura o se usa de forma defensiva.\nEl dado de daño sube 1 escalón, y otro más en los niveles 6 y 11 (d4 < d6 < d8 < d10 < 2d6 < 2d8).",
        "etiqueta": "Control Guiado"
      },
      {
        "nombre": "Floating Tool",
        "nivel": 3,
        "costeCE": 2,
        "accion": "Acción",
        "alcance": null,
        "texto": "En el nivel 3, al imbuir una herramienta puedes gastar 2 EM adicionales para crear una Herramienta Flotante. Puedes ordenarle como acción que levite hasta 35 pies en cualquier dirección y haga un ataque cuerpo a cuerpo usando tu modificador de EM. La Herramienta Flotante inflige su daño de arma normal, o 1d4 contundente, cortante o perforante si es un arma improvisada. Solo puedes tener una herramienta flotante a la vez y cae al suelo si se aleja más de 120 pies de ti.\nUna Herramienta Flotante tiene una CA igual a tu CD de salvación de EM y puntos de golpe iguales a 5 × tu bonificador de competencia + 10 por cada grado por encima del 4.º si es una herramienta maldita. Una Herramienta Flotante reducida a 0 PG queda destruida salvo que sea una herramienta maldita, en cuyo caso pierde los beneficios de Herramienta Flotante. Puedes gastar 2 EM como acción adicional para devolverle el efecto de Herramienta Flotante tocándola.",
        "etiqueta": "Herramienta Flotante"
      },
      {
        "nombre": "Wind Scythe",
        "nivel": 6,
        "costeCE": 3,
        "accion": "Acción",
        "alcance": "60 pies",
        "texto": "En el nivel 6 has aprendido a usar las herramientas de forma ofensiva. Como acción por 3 EM, puedes crear una ráfaga de viento desde una herramienta imbuida que sostengas, o desde una Herramienta Flotante a 60 pies o menos por 1 EM adicional.\nEsto crea una línea de 10 pies de ancho y 60 de largo. Las criaturas dentro del alcance deben hacer una salvación de Fuerza y reciben 3d10 de daño contundente y son empujadas 10 pies si fallan, o la mitad si tienen éxito.\nEn el nivel 11, tu Guadaña de Viento inflige 6d10 de daño contundente y una criatura que falle su salvación es empujada 20 pies y queda derribada.",
        "etiqueta": "Guadaña de Viento"
      },
      {
        "nombre": "Tool Improvement",
        "nivel": null,
        "costeCE": null,
        "accion": null,
        "alcance": null,
        "texto": "Además, tu especialidad te otorga las siguientes Mejoras de Herramienta.\nMejora de Herramienta Flotante",
        "etiqueta": "Mejora de Herramienta"
      },
      {
        "nombre": "You gain a flying speed of 60 feet by mounting a Floating Tool",
        "nivel": null,
        "costeCE": null,
        "accion": null,
        "alcance": null,
        "texto": "Obtienes una velocidad de vuelo de 60 pies montando una Herramienta Flotante.\nPuedes tener 2 Herramientas Flotantes activas al mismo tiempo y darles órdenes a ambas con la misma acción.",
        "etiqueta": "Obtienes una velocidad de vuelo de 60 pies montando una Herramienta Flotante"
      },
      {
        "nombre": "Combat Tool Improvement",
        "nivel": null,
        "costeCE": null,
        "accion": "Reacción",
        "alcance": null,
        "texto": "Mejora de Herramienta de Combate.\nObtienes un bonificador de +1 a las tiradas de ataque y daño al usar una herramienta imbuida por cada punto de EM gastado.\nComo reacción, puedes hacer que una de tus herramientas imbuidas te proteja. Te otorga un bonificador a la CA o reduce el daño según su tamaño. Si la herramienta ya tiene un bonificador a la CA o a las tiradas de daño, este se incluye en la CA y en la reducción respectivamente.\nTamaño — CA — Reducción\nDiminuta — +1 — 1d4\nPequeña — +2 — 2d4\nMediana — +3 — 2d6\nGrande — +4 — 2d8\nEnorme — +5 — 2d10",
        "etiqueta": "Mejora de Herramienta de Combate"
      },
      {
        "nombre": "Tool Mastery",
        "nivel": 11,
        "costeCE": null,
        "accion": "Acción libre",
        "alcance": null,
        "texto": "En el nivel 11 has dominado tu estilo correspondiente, lo que te otorga lo siguiente:\nMaestría de Herramienta Flotante. Puedes ordenar a dos Herramientas Flotantes usando tu acción adicional, o a una como acción libre en tu turno. Tú y otras criaturas obtenéis además ventaja en las salvaciones de Destreza mientras montáis una Herramienta Flotante.\nMaestría de Herramienta de Combate. Tu dominio de las herramientas imbuidas te permite manipular el flujo del combate con una precisión excepcional. Cuando usas Mejora de Herramienta de Combate, el bonificador a la CA que otorga aumenta en 1 y la reducción de daño aumenta en un dado adicional. Además, obtienes una reacción extra por ronda que solo puede usarse para activar Mejora de Herramienta de Combate.\nCuando tú o una criatura que puedas ver hacéis un ataque usando tu herramienta imbuida, puedes usar tu reacción para dar ventaja a esa tirada de ataque.",
        "etiqueta": "Maestría de Herramientas"
      }
    ],
    "etiqueta": "Manipulación de Herramientas"
  },
  {
    "clave": "triple-core",
    "nombre": "Triple Core",
    "descripcion": "3 núcleos, 1 cuerpo: tienes distintas formas con poderes separados.",
    "dominio": {
      "nombre": "Rule of Three",
      "nivel": 18,
      "texto": "En el nivel 18 comprendes de verdad tus núcleos. Dentro de tu dominio estás bajo el efecto de los tres a la vez.",
      "costeCE": 20,
      "etiqueta": "Regla de Tres"
    },
    "rasgos": [
      {
        "nombre": "First Core",
        "nivel": 1,
        "costeCE": 1,
        "accion": "Acción",
        "alcance": "80 pies",
        "texto": "A partir del nivel 1, tu energía maldita se concentra en un único núcleo. Como acción adicional, puedes entrar en una forma secundaria que te da acceso a una habilidad especial durante 1 minuto. Obtienes una opción de núcleo a este nivel:\nGolpes Imbloqueables: al impactar con un ataque cuerpo a cuerpo, puedes gastar 1 EM para ignorar resistencias. Si la criatura no es resistente, se la considera vulnerable.\nDescarga de Energía: como acción, gastas EM hasta tu modificador de EM para lanzar una descarga de energía maldita. Haces un ataque de energía maldita a distancia contra un objetivo a 80 pies o menos infligiendo 2d6 de daño necrótico por cada punto de EM.\nForma Defensiva: como acción adicional, adoptas esta forma durante 1 minuto y refuerzas tu defensa. Obtienes puntos de golpe temporales iguales al doble de tu energía maldita actual. Puedes gastar 1 EM al comienzo de tu turno para renovarlos.\nBombardeo en Picado: como parte de la acción adicional con la que entras en esta forma, gastas EM hasta tu modificador de EM. Mientras dure la forma, tu velocidad aumenta 10 pies por cada punto de EM gastado y obtienes un bonificador de +2 a la CA. Infliges 1d4 de daño adicional por cada 15 pies que te muevas en línea recta antes de impactar a un objetivo con un ataque cuerpo a cuerpo.",
        "etiqueta": "Primer Núcleo"
      },
      {
        "nombre": "Triple Threat",
        "nivel": 3,
        "costeCE": null,
        "accion": null,
        "alcance": null,
        "texto": "En el nivel 3 puedes elegir dos opciones de núcleo más. Solo puedes tener una opción de núcleo activa a la vez.",
        "etiqueta": "Triple Amenaza"
      },
      {
        "nombre": "Upgraded Form",
        "nivel": 6,
        "costeCE": 1,
        "accion": "Acción adicional",
        "alcance": null,
        "texto": "En el nivel 6 has aprendido a especializarte en una de tus formas, permitiendo que se vuelva semipermanente. Elige una de las opciones de núcleo a las que tengas acceso y obtén su versión mejorada:\nGolpes Imbloqueables. Tus golpes están imbuidos con un poder imparable. Una vez por turno, cuando falles con un ataque cuerpo a cuerpo, sigues infligiendo daño igual a tu modificador de Fuerza o Destreza.\nDescarga de Energía. Tu energía maldita se ha vuelto mucho más destructiva. Una vez por turno, cuando inflijas daño con un ataque de energía maldita a distancia, sumas tu modificador de Energía Maldita a la tirada de daño. Si ya lo sumabas, lo sumas una segunda vez.\nForma Defensiva. Tu cuerpo se refuerza pasivamente con energía maldita. Cuando recibes daño, puedes usar tu reacción para reducirlo en tu modificador de Energía Maldita + tu bonificador de competencia.\nBombardeo en Picado. Tu cuerpo se ha adaptado para mejorar su rapidez. Puedes gastar 1 EM para realizar la acción de Correr, Destrabarse o Esquivar como acción adicional.\nTus opciones mejoradas están siempre activas, incluso cuando no has entrado en una forma de núcleo, aunque no puedes beneficiarte de una opción mejorada mientras estés en la forma de otro núcleo. Puedes obtener una opción mejorada adicional en los niveles 11 y 18.",
        "etiqueta": "Forma Mejorada"
      },
      {
        "nombre": "Core Exhaustion",
        "nivel": 11,
        "costeCE": null,
        "accion": null,
        "alcance": null,
        "texto": "A partir del nivel 11, cuando fueras a caer a 0 puntos de golpe, puedes optar por perder el acceso a una de tus formas de núcleo durante 1 semana para volver a la mitad de tus PG máximos.",
        "etiqueta": "Agotamiento del Núcleo"
      }
    ],
    "etiqueta": "Triple Núcleo"
  },
  {
    "clave": "vengeful-spirit-manipulation",
    "nombre": "Vengeful Spirit Manipulation",
    "descripcion": "La técnica del Espíritu Maldito Vengativo se sirve del espíritu de alguien a quien quieres.",
    "dominio": {
      "nombre": "True Mutual Love",
      "nivel": 18,
      "texto": "Por fin, en el nivel 18, tras muchas batallas y copias, has aprendido a expandir tu dominio. Dentro de esta barrera puedes usar todas las técnicas malditas que tengas en ese momento sin coste de Energía Maldita. En iniciativa 20 obtienes además una acción adicional que solo puede usarse para activar una técnica maldita copiada, la cual afecta a todas las criaturas hostiles dentro de la barrera.",
      "costeCE": 20,
      "etiqueta": "Amor Mutuo Verdadero"
    },
    "rasgos": [
      {
        "nombre": "Partial Manifestation",
        "nivel": 1,
        "costeCE": 1,
        "accion": null,
        "alcance": null,
        "texto": "A partir del nivel 1: en algún momento murió alguien a quien querías. Incapaz de aceptar su muerte, lo maldijiste inconscientemente y creaste un espíritu vengativo de gran poder. Una vez por turno puedes llamar a una parte del espíritu en tu ayuda. Gastando 1 punto de Energía Maldita, manifiestas la garra del espíritu para hacer un ataque cuerpo a cuerpo adicional como parte de tu acción de Atacar. Ese ataque de garra inflige 1d12 de daño cortante. En el nivel 6 el número de ataques aumenta a dos, y a tres en el nivel 11. No puedes usar este ataque durante la manifestación.",
        "etiqueta": "Manifestación Parcial"
      },
      {
        "nombre": "Vengeful Spirit Manifestation",
        "nivel": 3,
        "costeCE": null,
        "accion": "Acción adicional",
        "alcance": "200 pies",
        "texto": "En el nivel 3, tu vida es muy estresante: ser hechicero está lleno de peligros y problemas. Cuando llegan los momentos de peligro, tu Espíritu Vengativo puede manifestarse por la fuerza. Cuando recibes daño superior a tu nivel + tu modificador de Energía Maldita, debes hacer una salvación de Sabiduría CD 20. Si tienes éxito, puedes controlarte en el combate y no dejas salir a tu espíritu. Si fallas, tu Espíritu Vengativo se manifiesta en el mundo para protegerte y se vuelve loco (ataca a la criatura más cercana a ti). Actúa en tu turno, está encantado por ti y no puede alejarse más de 200 pies de ti. Una vez por ronda, como acción libre, puedes hacer una prueba de Persuasión CD 20: si tienes éxito, dejará de atacar y se desmanifestará; si fallas, seguirá atacando hasta que no queden criaturas a 200 pies o menos. Siempre se centrará en lo último que te haya dañado y después en la criatura más cercana a ti. Si muere, reaparece al terminar un descanso largo.\nEn el nivel 6, la CD de la prueba de Persuasión baja a 15 y tu Espíritu Vengativo permanece manifestado bajo tu control tantas rondas como tu modificador de Energía Maldita antes de enloquecer.\nEn el nivel 11 has ganado más control sobre tu espíritu maldito vengativo. Ahora puedes manifestarlo como acción adicional durante 1 minuto y obedece tus órdenes verbales. Puedes invocarlo tantas veces como la mitad de tu modificador de Energía Maldita (redondeando hacia arriba), recuperando los usos gastados en un descanso largo.",
        "etiqueta": "Manifestación del Espíritu Vengativo"
      },
      {
        "nombre": "Mimicry",
        "nivel": 6,
        "costeCE": 3,
        "accion": "Acción",
        "alcance": null,
        "texto": "Al alcanzar el nivel 6 empiezas a comprender tu técnica innata. Como acción adicional, mientras tu Espíritu Vengativo esté en el mundo, puedes ordenarle que haga un ataque de garra contra una criatura dentro del alcance. Al impactar puede extraer el ADN de la criatura con ese ataque. Puedes intentar replicarlo gastando 3 EM como acción para hacer una prueba de característica usando tu puntuación de Energía Maldita. Si tienes éxito, puedes copiar un rasgo de la Técnica Maldita que hayas visto y que sea de un nivel para el que cualifiques, cumpliendo sus prerrequisitos, como la TMI:",
        "etiqueta": "Mimetismo"
      },
      {
        "nombre": "-Cursed Technique = User’s Cursed Energy save DC + 2",
        "nivel": null,
        "costeCE": null,
        "accion": null,
        "alcance": null,
        "texto": "Técnica Maldita = CD de salvación de Energía Maldita del usuario + 2.\nNo puedes copiar Expansiones de Dominio ni invocaciones de CR 5 o superior con Mimetismo.\nCuando copias una técnica maldita, solo puedes gastar el coste base que esta requiere. Sea lo que sea lo que copies, solo puedes usar la técnica en su forma básica. Por ejemplo, un Púrpura Hueco a máximo rendimiento saldría únicamente como un Púrpura Hueco.\nPuedes tener tantos rasgos de técnica copiados como tu modificador de Energía Maldita, y puedes usarlos tantas veces como tu bonificador de competencia antes de que desaparezcan y tengas que volver a copiarlos. Si dispones de un miembro o parte del cuerpo del usuario, el número de usos se duplica. Cuando copias más de tu límite, eliminas un rasgo copiado para hacer sitio a otro.\nAdemás, superas automáticamente la prueba de Energía Maldita si ya habías copiado antes esa técnica maldita.",
        "etiqueta": "Técnica Maldita = CD de salvación de Energía Maldita del usuario + 2"
      },
      {
        "nombre": "Stronger Bond",
        "nivel": 11,
        "costeCE": null,
        "accion": null,
        "alcance": null,
        "texto": "Al alcanzar el nivel 11, el vínculo entre el objeto de atadura y el Espíritu Vengativo se fortalece. Tu Espíritu Vengativo obtiene los siguientes beneficios:\nDos de sus puntuaciones de característica aumentan en 2, y también su máximo.\nObtienes +2 a tu puntuación de EM, incluido su máximo, mientras tu espíritu esté invocado.\nSiempre que sea invocado, el Espíritu Vengativo obtiene puntos de golpe temporales iguales a la mitad de tus puntos de golpe actuales.",
        "etiqueta": "Vínculo más Fuerte"
      }
    ],
    "etiqueta": "Manipulación de Espíritus Vengativos"
  },
  {
    "clave": "voracity",
    "nombre": "Voracity",
    "descripcion": "Te haces más fuerte comiendo.",
    "dominio": {
      "nombre": "Tomb of the Devoured",
      "nivel": 18,
      "texto": "En el nivel 18 has dominado tu técnica, lo que te permite expandir tu dominio. En iniciativa 20 puedes regurgitar a una criatura cuyo cadáver hayas devorado en un espacio desocupado a 5 pies o menos de ti. La criatura es amistosa contigo y con tus aliados y actúa inmediatamente después de tu turno, atacando a todos los enemigos de tu dominio se lo ordenes o no. Si la criatura era consciente en vida, dentro de tu dominio apenas lo es, como una mera cáscara de lo que fue. Todas las criaturas regurgitadas desaparecen cuando termina tu dominio.",
      "costeCE": 20,
      "etiqueta": "Tumba del Devorado"
    },
    "rasgos": [
      {
        "nombre": "Hunger of the Accursed",
        "nivel": 1,
        "costeCE": 3,
        "accion": null,
        "alcance": null,
        "texto": "A partir del nivel 1 estás constantemente lleno de los impulsos de hambre que acompañan a tu técnica. Cuando reduces a un espíritu maldito, shikigami o cadáver maldito a 0 puntos de golpe, puedes usar tu reacción para gastar 3 puntos de energía maldita y devorar su cadáver. Durante 1 hora obtienes un rasgo, acción, movimiento, resistencia, inmunidad, sentido, CA, puntuación de característica u otra estadística del bloque de la criatura muerta, como Afinidad con la Energía Maldita (no puedes tomar acciones legendarias, Energía Maldita ni Dominios). Puedes gastar 3 puntos de energía maldita adicionales para robar otra habilidad, y puedes robar de un mismo cadáver tantas habilidades como tu modificador de Energía Maldita.\nCuando robas una habilidad que no encaja con tu cuerpo (como una velocidad de vuelo), tu cuerpo cambia para adaptarse a ella (por ejemplo, te crecen alas). Durante la duración cuentas como el tipo de criatura del que proceden las habilidades robadas. Si has robado habilidades de varias criaturas, cuentas como aquella de la que tengas más habilidades. Puedes tener a la vez tantas habilidades robadas como tu modificador de Energía Maldita.\nEn el nivel 6 puedes tener activas a la vez habilidades robadas de tantas criaturas como tu modificador de Energía Maldita, y duran 24 horas. No puedes usar distintas técnicas innatas al mismo tiempo.",
        "etiqueta": "Hambre del Maldito"
      },
      {
        "nombre": "Regurgitation",
        "nivel": 3,
        "costeCE": 4,
        "accion": "Acción adicional",
        "alcance": null,
        "texto": "En el nivel 3 has aprendido a recuperar habilidades que hayas comido antes. Como acción adicional puedes gastar 4 puntos de energía maldita para obtener una habilidad que hayas robado en el pasado y usarla durante 1 hora. Esto no aumenta en el nivel 6.",
        "etiqueta": "Regurgitación"
      },
      {
        "nombre": "Digestion",
        "nivel": 6,
        "costeCE": 1,
        "accion": "Turno completo",
        "alcance": null,
        "texto": "En el nivel 6, tu estómago pide saciedad y te da los medios para alimentarlo. La cantidad de energía maldita necesaria para Hambre del Maldito y Regurgitación disminuye en 1 (coste mínimo de 1), y otra vez en el nivel 11.\nAdemás, has aprendido a usar la energía maldita para potenciar las habilidades de los devorados. Puedes usar uno de los siguientes beneficios una vez por turno al usar una habilidad robada:\nEficiencia. Cuando usas una habilidad con un coste base en energía maldita, ese coste se reduce en 1 (coste mínimo de 1).\nProducción. Cuando usas una habilidad que te permite gastar hasta cierta cantidad de energía maldita, puedes aumentar esa cantidad en tu modificador de energía maldita.\nVelocidad. Al usar un movimiento robado, puedes gastar hasta tu modificador de energía maldita para aumentarlo 5 pies por cada punto gastado.\nRefuerzo. Al usar una CA robada y ser impactado por una tirada de ataque, puedes gastar 1 EM para sumar tu bonificador de competencia a tu CA contra esa tirada, con lo que podría fallar.\nInstinto. Al usar un rasgo, puedes gastar 1 punto de energía maldita para reducir su coste de acción en uno (acción de turno completo > acción > acción adicional > reacción).",
        "etiqueta": "Digestión"
      },
      {
        "nombre": "Maximum: Body of the Devourer",
        "nivel": 11,
        "costeCE": null,
        "accion": "Acción",
        "alcance": null,
        "texto": "En el nivel 11 has aprendido a extraer el poder de los devorados desde tu estómago hacia tu carne. Como acción puedes transformarte en una de las criaturas que hayas devorado, gastando energía maldita igual al doble del CR (mínimo 1) o nivel del devorado. Tus estadísticas se sustituyen por el bloque de estadísticas del devorado elegido, pero conservas tu alineamiento, personalidad, puntuaciones mentales, Energía Maldita y Puntos de Golpe.\nObtienes puntos de golpe temporales iguales a los Puntos de Golpe del devorado. Esos puntos temporales desaparecen si queda alguno al terminar la técnica. La técnica termina antes si te quedas sin puntos de golpe temporales procedentes de ella.\nEstás limitado en las acciones que puedes realizar por la anatomía de tu nueva forma, y solo puedes usar tus técnicas malditas si esta es capaz de hacer signos de manos y entonar cánticos. Esta forma dura tantos minutos como tu nivel + tu modificador de energía maldita.",
        "etiqueta": "Máximo: Cuerpo del Devorador"
      }
    ],
    "etiqueta": "Voracidad"
  }
];
