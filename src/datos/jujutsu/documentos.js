// Resumen estructurado de los tres documentos de reglas sobre los que se
// construye Jujutsu Mode. No sustituye a los documentos: es un mapa de lectura
// que dice qué hay en cada capítulo y en qué parte de la aplicación está ya
// implementado ese contenido.
//
// Las cifras salen de los propios documentos, por lo que son recuentos reales
// del material y no estimaciones.

// Cómo se refleja cada capítulo dentro de la aplicación.
export const COBERTURA = {
  completo: { etiqueta: 'Implementado', tono: 'maldito' },
  parcial: { etiqueta: 'Parcial', tono: 'sello' },
  pendiente: { etiqueta: 'Solo en el documento', tono: 'neutro' },
  vacio: { etiqueta: 'Sin contenido aún', tono: 'neutro' },
};

export const DOCUMENTOS = [
  // ---------------------------------------------------------------------------
  // 1. Manual básico
  // ---------------------------------------------------------------------------
  {
    clave: 'jjk5e',
    titulo: 'Jujutsu Kaisen 5e',
    original: 'JJK 5e',
    version: 'V.6',
    archivo: 'JJK 5e V.6.docx',
    kanji: '呪術廻戦',
    papel: 'Manual básico',
    autoria: 'I watch Anime · CC BY-NC-SA 4.0',
    sinopsis:
      'El libro del jugador y del director de juego. Adapta el reglamento de la 5.ª edición al mundo de Jujutsu Kaisen: sustituye por completo la magia por técnicas malditas y añade la Energía Maldita como séptima característica, con su propio recurso, su CD y su tirada de ataque. Todo lo demás (competencia, salvaciones, descansos, niveles) se comporta como en 5e.',
    cifras: [
      { valor: '8', etiqueta: 'Capítulos' },
      { valor: '112.000', etiqueta: 'Palabras' },
      { valor: '67', etiqueta: 'Técnicas innatas' },
      { valor: '307', etiqueta: 'Dotes' },
    ],
    capitulos: [
      {
        numero: '1',
        titulo: 'Creación de personaje',
        original: 'Making a Character',
        resumen:
          'Los cinco pasos de creación: raza, clase, descripción (alineamiento, rasgos, ideales, vínculos y defectos), trasfondo y equipo. Cierra explicando la progresión: se sube de nivel por Puntos de Experiencia o por Hitos que decide el DM, y las mejoras se aplican durante el siguiente descanso largo.',
        puntos: [
          'Se usa la hoja de personaje estándar de 5e con añadidos propios, como el seguimiento de la Expansión de Dominio.',
          'El documento insiste en mantener el tono del ambiente: no es una campaña de fantasía clásica.',
          'Subida por experiencia o por hitos, a elección del DM.',
        ],
        cobertura: 'completo',
        enlace: { vista: 'hechiceros', etiqueta: 'Crear hechicero' },
      },
      {
        numero: '2',
        titulo: 'Razas',
        original: 'Races',
        resumen:
          'Cuatro razas con diez subrazas en total. Los humanos son la norma; el resto son formas de existencia ligadas a la energía maldita, cada una con su manera de encajar en el mundo y sus contrapartidas.',
        puntos: [
          'Humanos: Humano corriente, Hechicero de Jujutsu (familia de hechiceros, con una dote de Energía Maldita gratuita) y Superhumano (sin técnica, físico excepcional).',
          'Recipientes Malditos: hechiceros convertidos en objeto maldito que ocupan un cuerpo nuevo. Incluye Reencarnado, Pintura de Muerte y los recipientes incompletos y completos.',
          'Cadáveres Malditos: constructos de energía maldita dentro de un armazón, de cuerpo blando o coraza dura. No respiran, no comen y no duermen, pero necesitan materiales para repararse.',
          'Espíritus Malditos: maldiciones nacidas de las emociones negativas de la gente, con su propia clasificación.',
        ],
        cobertura: 'completo',
        enlace: { vista: 'hechiceros', etiqueta: 'Razas del creador' },
      },
      {
        numero: '3',
        titulo: 'Clases',
        original: 'Classes',
        resumen:
          'Seis clases jugables más los dos grandes bloques transversales: las Técnicas Innatas y la Restricción Celestial. Cada clase trae su tabla completa de 20 niveles con bonificador de competencia, rasgos, dado de daño y Energía Maldita total.',
        puntos: [
          'Juggernaut, Explorador, Estratega, Usuario de Shikigami, Especialista de Apoyo y Guerrero.',
          'Técnicas Innatas: las 67 técnicas del sistema, cada una con sus rasgos por nivel y su Expansión de Dominio.',
          'Restricción Celestial: la alternativa a la técnica innata para quien nace con el cuerpo alterado.',
          'La EM máxima es nivel + modificador de EM en casi todas. El Estratega cuenta el doble de su nivel y el Especialista de Apoyo suma además su bonificador de competencia.',
        ],
        cobertura: 'parcial',
        enlace: { vista: 'tecnicas', etiqueta: 'Compendio de técnicas' },
        nota: 'Las 67 técnicas están completas y traducidas. Las tablas de nivel de cada clase todavía no se muestran en la aplicación.',
      },
      {
        numero: '4',
        titulo: 'Trasfondos y Mentalidades',
        original: 'Backgrounds & Mindsets',
        resumen:
          'Cinco trasfondos que definen de dónde viene el personaje y qué sabía hacer antes de la campaña, y dieciséis mentalidades que describen su forma de encarar la hechicería.',
        puntos: [
          '5 trasfondos con sus competencias, su equipo y su gancho narrativo.',
          '16 mentalidades: la actitud con la que el personaje se enfrenta a las maldiciones.',
        ],
        cobertura: 'completo',
        enlace: { vista: 'hechiceros', etiqueta: 'Trasfondos del creador' },
      },
      {
        numero: '5',
        titulo: 'Equipo',
        original: 'Equipment',
        resumen:
          'Armaduras y escudos, armas y equipo de aventura, y el catálogo de herramientas malditas ordenado por grado, del 4.º al Especial, con sus rarezas y sus rangos de precio.',
        puntos: [
          'Herramientas del Grado 4 al Grado Especial: objetos imbuidos, objetos mejorados y objetos con técnica.',
          'Precio orientativo por grado, desde 1.000 $ (Grado 4, común) hasta más de 3.000.000 $ (Grado Especial, legendaria).',
          'Las herramientas malditas corrientes (+0 a +3) se tasan multiplicando el valor del arma o la armadura: ×1, ×10, ×25 y ×50 según el grado.',
        ],
        cobertura: 'parcial',
        enlace: { vista: 'herramientas', etiqueta: 'Herramientas malditas' },
        nota: 'Las herramientas malditas están todas. El equipo mundano (armaduras, armas y equipo de aventura) aún no se ha incorporado.',
      },
      {
        numero: '6',
        titulo: 'Personalización y Dotes',
        original: 'Customization & Feats',
        resumen:
          'Las reglas de multiclase y el catálogo de dotes, que es con diferencia el capítulo más extenso del libro. 307 dotes repartidas en seis familias; casi ocho de cada diez están ligadas a una técnica innata concreta.',
        puntos: [
          'Dotes de Barrera: 7. Cortinas, velos y barreras defensivas.',
          'Dotes de Energía Maldita: 16. Manipulación básica, refuerzo, golpe maldito y afinidades.',
          'Dotes Físicas: 22. Para cuerpos entrenados y para quien no puede depender de la energía maldita.',
          'Dotes de Técnica Maldita Inversa: 3. Curación, inversión de técnica y rendimiento inverso.',
          'Dotes de Habilidad: 22. Pericias y talentos fuera del combate.',
          'Dotes de Técnica Innata: 237. Extensiones específicas de cada una de las técnicas.',
        ],
        cobertura: 'pendiente',
        nota: 'Es el bloque grande que queda por incorporar a la aplicación.',
      },
      {
        numero: '7',
        titulo: 'Intrincaciones de la hechicería',
        original: 'Intricacies of Sorcery',
        resumen:
          'El corazón del sistema: todo lo que un hechicero puede hacer más allá de su clase. Votos vinculantes, avances, dominios, daño de miembros, máximo rendimiento, la Zona y las reglas generales que el DM necesita tener a mano.',
        puntos: [
          'Votos Vinculantes: contratos que dan poder a cambio de una condición, limitados al bonificador de competencia.',
          'Avances: el Destello Negro (un crítico y, después, un 20 natural en un segundo d20) y la Técnica Maldita Inversa (tras rozar la muerte).',
          'Expansión de Dominio: 20 EM de base, 175 pies de radio, puntos de golpe del dominio y refinamiento por escalones.',
          'Tabla de daño de miembros: cuándo un miembro queda roto y cuándo se pierde.',
          'Máximo Rendimiento: exige una puntuación de Energía Maldita de 20.',
          'La Zona: el estado de concentración posterior a un avance, con beneficios que se acumulan con cada destello negro.',
          'Reglas generales: sistema de grados con su rango de CR, precios de herramientas, tipos de técnica, comportamiento de los espíritus malditos y energía maldita media por clasificación.',
        ],
        cobertura: 'completo',
        enlace: { vista: 'reglas', etiqueta: 'Compendio de reglas' },
      },
      {
        numero: '8',
        titulo: 'Créditos y licencia',
        original: 'Credits',
        resumen:
          'Proyecto de aficionados sin relación con los titulares de los derechos. El texto y las mecánicas originales están bajo licencia Creative Commons BY-NC-SA 4.0; la propiedad intelectual de Jujutsu Kaisen pertenece a Gege Akutami y Shonen Jump.',
        puntos: [
          'Uso no comercial: no se puede vender ni poner tras un muro de pago.',
          'Las obras derivadas deben distribuirse con la misma licencia.',
        ],
        cobertura: 'completo',
      },
    ],
  },

  // ---------------------------------------------------------------------------
  // 2. Expansión y bestiario
  // ---------------------------------------------------------------------------
  {
    clave: 'creeps',
    titulo: 'Bichos y Maldiciones',
    original: 'Creeps and Curses: 5e Expansion',
    version: 'V.3.1',
    archivo: 'Creeps and Curses_ 5e Expansion V.3.1.docx',
    kanji: '呪霊図鑑',
    papel: 'Expansión y bestiario',
    autoria: 'I watch Anime · CC BY-NC-SA 4.0',
    sinopsis:
      'El compañero del manual básico. Por un lado amplía las opciones de personaje con las Restricciones Celestiales, los dones de nivel 20 y los rasgos legendarios; por otro es el bestiario: cómo se clasifica un espíritu maldito, cómo se escala y veintidós entradas de campo escritas como el diario de un archivista.',
    cifras: [
      { valor: '3', etiqueta: 'Capítulos' },
      { valor: '22', etiqueta: 'Maldiciones' },
      { valor: '4', etiqueta: 'Restricciones' },
      { valor: '9', etiqueta: 'Dones especiales' },
    ],
    capitulos: [
      {
        numero: '1.1',
        titulo: 'Restricciones Celestiales',
        original: 'Heavenly Restrictions',
        resumen:
          'Un voto vinculante impuesto al cuerpo desde el nacimiento. Casi siempre afecta a la energía maldita a cambio de mejorar o limitar el cuerpo. Solo se puede tener una y, si se incumple su limitación, se pierde todo lo ganado.',
        puntos: [
          'Generación de Energía Maldita Inversa: el cuerpo solo produce energía positiva. No puede usar EM normal, pero recibe la inversión de su técnica y el Golpe Maldito Inverso.',
          'Energía Maldita Limitada: menos energía maldita de lo normal a cambio de físico, en una escala de cinco peldaños que llega hasta +14 de mejora de característica.',
          'Potencial Físico Limitado: el caso contrario, más energía maldita a cambio de rebajar Fuerza, Destreza o Constitución.',
          'La escala de limitación es explícita: cada renuncia concreta tiene su compensación concreta.',
        ],
        cobertura: 'completo',
        enlace: { vista: 'hechiceros', etiqueta: 'Restricción en el creador' },
      },
      {
        numero: '1.2',
        titulo: 'Dones de Grado Especial',
        original: 'Special Grade Boons',
        resumen:
          'Nueve recompensas opcionales que el DM puede conceder al llegar a nivel 20, cuando se espera que el grupo pueda plantar cara a un Grado Especial.',
        puntos: [
          'Rasgo de Energía Maldita Definitivo, Maestro de Shikigami, Inmatable (+50 PG) y Reservas Inagotables (+20 de EM máxima).',
          'Resistencia a las Maldiciones, Precisión sin Igual, Técnicas Veloces, Maestro de la Inversa y Superviviente.',
        ],
        cobertura: 'pendiente',
      },
      {
        numero: '1.3',
        titulo: 'Rasgos Especiales',
        original: 'Special Traits',
        resumen:
          'Cuatro rasgos legendarios que el propio documento advierte que son desmedidos incluso para este sistema y que solo deberían usarse en partidas de potencia alta. Cada uno crece en tres escalones: Latente (niveles 1-5), Agitado (6-13) y Despierto (14 en adelante).',
        puntos: [
          'Seis Ojos: exclusivo del clan Gojo. Visión verdadera, sobrecarga de información y manipulación perfecta de la energía maldita a nivel atómico.',
          'Forma Perfecta: un cuerpo hecho para la hechicería, con miembros y ojos de más y armas naturales.',
          'Amante Maldito y Prisión Viviente, ambos sin requisitos previos.',
        ],
        cobertura: 'pendiente',
      },
      {
        numero: '1.4',
        titulo: 'Contenido Modulo',
        original: 'Modulo Content',
        resumen:
          'Un escenario alternativo con sus propios pueblos (sumerios, deskunte, rumelios y shaama), sus herramientas malditas y dos técnicas innatas exclusivas con dominio y reverso propios.',
        puntos: [
          'Herramientas Modulo: Hoja Rumelia, Honoyagi y el Anillo del Amor Perdido.',
          '████ y Luz: constructos de luz, hipervelocidad, Máximo: Velocidad de la Luz y el dominio Trascendencia Inversa.',
          'Vairocana: Armonía, Caos y Equilibrio, con el dominio Mandala de la Paradoja Mutua.',
        ],
        cobertura: 'pendiente',
      },
      {
        numero: '1.5',
        titulo: 'Compendio de Herramientas Malditas',
        original: 'Cursed Tool Compendium',
        resumen:
          'La ampliación del catálogo del manual básico, ordenado igualmente del Grado 4 al Grado Especial, con las herramientas con nombre propio de la serie.',
        puntos: ['Se integra con el capítulo 5 del manual básico en un único catálogo dentro de la aplicación.'],
        cobertura: 'completo',
        enlace: { vista: 'herramientas', etiqueta: 'Herramientas malditas' },
      },
      {
        numero: '2',
        titulo: 'Entradas de Espíritus Malditos',
        original: 'Cursed Spirit Entries',
        resumen:
          'El bestiario. Primero explica cómo se clasifica y se escala una maldición y después recoge veintidós fichas de campo redactadas como el diario de un especialista, desde las que no llegan a Grado 4 hasta las de Grado Especial.',
        puntos: [
          'Clasificaciones: Espíritu Imaginario, Vengativo, de Enfermedad, Útero Maldito y Cadáver Maldito.',
          'Rasgos base: las maldiciones de Grado 3 e inferiores son Incorpóreas e Invisibles para quien no percibe la energía maldita.',
          'Escalado: Nombre Famoso, rasgos por clasificación, más energía maldita, más puntos de golpe, técnica maldita (+1 a +2 de CR), técnica innata (+2 a +5 de CR), fases múltiples y acciones legendarias.',
          '22 entradas con su clasificación, su nivel de riesgo y su relato de campo.',
          'Guía final para diseñar tus propias maldiciones.',
        ],
        cobertura: 'completo',
        enlace: { vista: 'maldiciones', etiqueta: 'Compendio de maldiciones' },
      },
      {
        numero: '3',
        titulo: 'Registro de Hechiceros',
        original: 'Sorcerer Data Entry',
        resumen:
          'Anunciado en el índice como el equivalente del bestiario pero para hechiceros ordenados por grado. En la versión 3.1 el capítulo sigue vacío: solo aparecen los encabezados.',
        puntos: ['Está pendiente en el propio documento, no en la aplicación.'],
        cobertura: 'vacio',
      },
    ],
  },

  // ---------------------------------------------------------------------------
  // 3. Suplemento de inversiones
  // ---------------------------------------------------------------------------
  {
    clave: 'reversals',
    titulo: 'Inversiones de Técnica Maldita',
    original: 'CT Reversals',
    version: 'Edición única',
    archivo: 'CT Reversals.docx',
    kanji: '反転術式',
    papel: 'Suplemento de técnicas',
    autoria: 'I watch Anime · CC BY-NC-SA 4.0',
    sinopsis:
      'Un suplemento monográfico. Cuando un hechicero ha conseguido la Técnica Maldita Inversa y toma el rasgo Inversión de Técnica Maldita, puede alimentar su técnica innata con energía maldita inversa para obtener su reverso. Este documento recoge el reverso de cada técnica del manual básico con sus reglas completas.',
    cifras: [
      { valor: '79', etiqueta: 'Inversiones' },
      { valor: '13.100', etiqueta: 'Palabras' },
      { valor: 'TMI', etiqueta: 'Requisito previo' },
    ],
    capitulos: [
      {
        numero: '—',
        titulo: 'Cómo funciona la inversión',
        original: 'Cursed Technique Reversal',
        resumen:
          'La entrada del documento. La inversión no es una técnica nueva: es la misma técnica innata alimentada con energía positiva en lugar de negativa, y por eso su efecto suele ser el opuesto exacto del original.',
        puntos: [
          'Requiere haber obtenido antes la Técnica Maldita Inversa mediante un avance.',
          'Requiere además el rasgo Inversión de Técnica Maldita.',
          'Quien tiene la Restricción Celestial de energía inversa recibe directamente el reverso de su técnica en lugar de la técnica normal.',
        ],
        cobertura: 'parcial',
        enlace: { vista: 'reglas', etiqueta: 'Avances en el compendio' },
        nota: 'La mecánica de la Técnica Maldita Inversa está en el compendio y la ficha ya calcula la reserva de curación. Los 79 reversos concretos aún no están.',
      },
      {
        numero: '—',
        titulo: 'Catálogo de inversiones',
        original: 'Reversals',
        resumen:
          'Una entrada por técnica innata. Cada una da el nombre del reverso, su coste en energía maldita, el tipo de acción, el alcance, el escalado por nivel y los rasgos adicionales que se desbloquean con el tiempo.',
        puntos: [
          'Sistema Antigravedad se invierte en Sistema de Gravedad: un campo de gravedad aplastante de 10 pies de radio.',
          'Manipulación de Sangre se invierte en Marioneta de Sangre: controlar el cuerpo de un objetivo herido.',
          'Boogie Woogie se invierte en Baile Lento: en lugar de intercambiar posiciones, inmoviliza.',
          'Caja Negra se invierte en Caja de Cristal: barreras frágiles que estallan en esquirlas.',
          'Valor Ardiente se invierte en Resolución Gélida: el arma se congela en vez de arder.',
        ],
        cobertura: 'pendiente',
      },
    ],
  },
];
