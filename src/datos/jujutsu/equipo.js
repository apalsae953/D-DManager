// Equipo mundano del manual "Jujutsu Kaisen 5e" (V.6): armas, armaduras y paquetes.
// Todas las cifras salen de sus tablas. `nombre` es el original en inglés, que la
// interfaz enseña como subtítulo. Distancias en pies y precios en dólares.

// Qué hace cada propiedad. Las del manual propio (defensiva, puño y las especiales)
// siguen su texto; de las demás dice que funcionan como en 5e.
export const PROPIEDADES_ARMA = {
  ligera: { etiqueta: 'Ligera', texto: 'Sirve para luchar con dos armas: tras atacar con un arma ligera, puedes atacar con otra ligera como acción adicional, sin sumar el modificador al daño.' },
  sutil: { etiqueta: 'Sutil', texto: 'Eliges Fuerza o Destreza para el ataque y el daño, la misma para los dos.' },
  pesada: { etiqueta: 'Pesada', texto: 'Las criaturas Pequeñas tienen desventaja al atacar con ella.' },
  dosManos: { etiqueta: 'A dos manos', texto: 'Hacen falta las dos manos para atacar con ella.' },
  granAlcance: { etiqueta: 'Gran alcance', texto: 'Suma 5 pies a tu alcance cuando atacas con ella.' },
  carga: { etiqueta: 'Recarga', texto: 'Solo dispara una vez por acción, acción adicional o reacción, aunque tengas más ataques.' },
  defensiva: { etiqueta: 'Defensiva', texto: 'Mientras la empuñas tienes +1 a la CA. Solo cuenta un arma a la vez.' },
  puno: { etiqueta: 'Puño', texto: 'Cuenta como golpe sin armas, como ataque con arma o como ambos para cualquier rasgo o técnica que lo pida.' },
  arrojadiza: { etiqueta: 'Arrojadiza', texto: 'Se puede lanzar. La primera cifra es el alcance normal; hasta la segunda se ataca con desventaja.' },
  versatil: { etiqueta: 'Versátil', texto: 'Con las dos manos hace el daño que va entre paréntesis.' },
  municion: { etiqueta: 'Munición', texto: 'Cada ataque gasta una pieza de munición. La primera cifra es el alcance normal; hasta la segunda se ataca con desventaja.' },
  cargador: { etiqueta: 'Cargador', texto: 'Los disparos que hace antes de tener que recargarla con una acción o una acción adicional.' },
  especial: { etiqueta: 'Especial', texto: 'Tiene una regla propia.' },
};

const G = { sencillaCerca: 'Sencilla cuerpo a cuerpo', marcialCerca: 'Marcial cuerpo a cuerpo', sencillaLejos: 'Sencilla a distancia', marcialLejos: 'Marcial a distancia' };
const [CON, PER, COR] = ['contundente', 'perforante', 'cortante'];
const arma = (grupo, etiqueta, nombre, precio, danio, tipo, props = [], mas = {}) => ({ etiqueta, nombre, grupo, precio, danio, tipo, props, ...mas });

export const ARMAS = [
  arma(G.sencillaCerca, 'Garrote', 'Club', 10, '1d4', CON, ['ligera']),
  arma(G.sencillaCerca, 'Daga', 'Dagger', 200, '1d4', PER, ['sutil', 'ligera'], { arrojadiza: [20, 60] }),
  arma(G.sencillaCerca, 'Garrote grande', 'Great Club', 20, '1d8', CON, ['dosManos']),
  arma(G.sencillaCerca, 'Hacha de mano', 'Handaxe', 500, '1d6', COR, ['ligera'], { arrojadiza: [20, 60] }),
  arma(G.sencillaCerca, 'Jabalina', 'Javelin', 50, '1d6', PER, [], { arrojadiza: [30, 120] }),
  arma(G.sencillaCerca, 'Martillo ligero', 'Light Hammer', 200, '1d4', CON, ['ligera'], { arrojadiza: [20, 60] }),
  arma(G.sencillaCerca, 'Maza', 'Mace', 500, '1d6', CON),
  arma(G.sencillaCerca, 'Bastón', 'Quarterstaff', 20, '1d6', CON, [], { versatil: '1d8' }),
  arma(G.sencillaCerca, 'Hoz', 'Sickle', 100, '1d4', COR, ['ligera']),
  arma(G.sencillaCerca, 'Tonfa', 'Tonfa', 400, '1d6', CON, ['ligera', 'defensiva']),
  arma(G.sencillaCerca, 'Puños americanos', 'Knuckle Dusters', 10, '1d4', CON, ['puno']),
  arma(G.sencillaCerca, 'Abanico de guerra', 'War Fan', 300, '1d6', CON, ['ligera', 'defensiva']),

  arma(G.marcialCerca, 'Hacha de guerra', 'Battleaxe', 1000, '1d8', COR, [], { versatil: '1d10' }),
  arma(G.marcialCerca, 'Mangual', 'Flail', 1000, '1d8', CON),
  arma(G.marcialCerca, 'Guja', 'Glaive', 2000, '1d10', COR, ['pesada', 'granAlcance', 'dosManos']),
  arma(G.marcialCerca, 'Gran hacha', 'Greataxe', 3000, '1d12', COR, ['pesada', 'dosManos']),
  arma(G.marcialCerca, 'Espadón', 'Greatsword', 5000, '2d6', COR, ['pesada', 'dosManos']),
  arma(G.marcialCerca, 'Alabarda', 'Halberd', 2000, '1d10', PER, ['pesada', 'granAlcance', 'dosManos']),
  arma(G.marcialCerca, 'Katana', 'Katana', 2000, '2d4', COR, [], { versatil: '1d10' }),
  arma(G.marcialCerca, 'Lanza de caballería', 'Lance', 1000, '1d12', PER, ['granAlcance', 'especial'], {
    especial: 'Tienes desventaja al atacar con ella a un objetivo a 5 pies o menos de ti. Si no vas montado, hay que empuñarla con las dos manos.',
  }),
  arma(G.marcialCerca, 'Espada larga', 'Longsword', 1500, '1d8', COR, [], { versatil: '1d10' }),
  arma(G.marcialCerca, 'Maza a dos manos', 'Maul', 1000, '2d6', CON, ['pesada', 'dosManos']),
  arma(G.marcialCerca, 'Lucero del alba', 'Morningstar', 1500, '1d8', PER),
  arma(G.marcialCerca, 'Pica', 'Pike', 500, '1d10', PER, ['pesada', 'granAlcance', 'dosManos']),
  arma(G.marcialCerca, 'Estoque', 'Rapier', 2500, '1d8', PER, ['sutil']),
  arma(G.marcialCerca, 'Lanza', 'Spear', 2000, '1d8', PER, ['granAlcance'], { arrojadiza: [20, 60], versatil: '1d10' }),
  arma(G.marcialCerca, 'Cimitarra', 'Scimitar', 2500, '1d6', COR, ['sutil', 'ligera']),
  arma(G.marcialCerca, 'Espada corta', 'Shortsword', 1000, '1d6', COR, ['sutil', 'ligera']),
  arma(G.marcialCerca, 'Tridente', 'Trident', 5000, '1d6', PER, [], { arrojadiza: [20, 60], versatil: '1d8' }),
  arma(G.marcialCerca, 'Bastón de tres secciones', 'Three Segment Staff', 5000, '3d4', CON, ['sutil', 'dosManos']),
  arma(G.marcialCerca, 'Pico de guerra', 'War Pick', 5000, '1d8', PER),
  arma(G.marcialCerca, 'Martillo de guerra', 'War Hammer', 1500, '1d8', CON, [], { versatil: '1d10' }),
  arma(G.marcialCerca, 'Cadena lastrada', 'Weighted Chain', 2000, '1d4', CON, ['granAlcance', 'especial'], {
    especial: 'Una criatura Grande o menor a la que impactes queda apresada hasta que se libere. No afecta a las Diminutas ni a las Enormes o mayores. Con una acción, una criatura puede superar una prueba de Fuerza CD 14 para liberarse o liberar a otra a su alcance.',
  }),
  arma(G.marcialCerca, 'Látigo', 'Whip', 2000, '1d6', COR, ['sutil', 'granAlcance']),
  arma(G.marcialCerca, 'Guanteletes', 'Gauntlets', 500, '1d6', CON, ['defensiva', 'puno']),

  arma(G.sencillaLejos, 'Cuchillos arrojadizos', 'Throwing Knives', 5, '1d4', PER, ['sutil'], { arrojadiza: [20, 60] }),
  arma(G.sencillaLejos, 'Ballesta ligera', 'Light Crossbow', 2500, '1d8', PER, ['carga', 'dosManos'], { municion: [80, 320] }),
  arma(G.sencillaLejos, 'Arco corto', 'Shortbow', 2500, '1d6', PER, ['dosManos'], { municion: [80, 320] }),
  arma(G.sencillaLejos, 'Honda', 'Sling', 500, '1d4', CON, [], { municion: [30, 120] }),

  arma(G.marcialLejos, 'Rifle', 'Rifle', 7500, '2d6', PER, ['dosManos'], { municion: [80, 240], cargador: 30 }),
  arma(G.marcialLejos, 'Pistola', 'Handgun', 2500, '1d10', PER, [], { municion: [50, 150], cargador: 15 }),
  arma(G.marcialLejos, 'Revólver', 'Revolver', 2500, '2d6', PER, [], { municion: [40, 120], cargador: 6 }),
  arma(G.marcialLejos, 'Arco largo', 'Longbow', 5000, '1d8', PER, ['pesada', 'dosManos'], { municion: [150, 600] }),
];

// Armas en las que es competente cada clase: grupos enteros o armas sueltas. Los
// dardos del manual no están en su tabla; por precio y cifras son los cuchillos
// arrojadizos.
const POCAS_ARMAS = { armas: ['Dagger', 'Throwing Knives', 'Sling', 'Quarterstaff', 'Handgun'] };
const TODAS_LAS_ARMAS = { grupos: ['sencilla', 'marcial'] };
export const COMPETENCIA_ARMAS = {
  juggernaut: TODAS_LAS_ARMAS,
  warrior: TODAS_LAS_ARMAS,
  'heavenly-restriction': TODAS_LAS_ARMAS,
  scout: { grupos: ['sencilla'], armas: ['Handgun', 'Longsword', 'Rapier', 'Shortsword'] },
  strategist: POCAS_ARMAS,
  'shikigami-user': POCAS_ARMAS,
  'support-specialist': POCAS_ARMAS,
};
// Clases que pueden usar Destreza con la espada corta y con las armas sencillas
// cuerpo a cuerpo que no son pesadas ni a dos manos.
export const DESTREZA_CON_ARMAS = ['scout', 'shikigami-user'];

export const ARMA_IMPROVISADA =
  'Un objeto cualquiera usado como arma hace 1d4 de daño (el tipo lo decide quien dirige). Si se lanza, alcanza 20/60 pies. Si se parece a un arma, quien dirige puede dejarte sumar la competencia.';

const ropa = (subtipo, etiqueta, nombre, precio, ca, ruidosa, texto) => ({ subtipo, etiqueta, nombre, precio, ca, ruidosa, texto });
export const ARMADURAS = [
  ropa('Ligera', 'Abrigo grueso', 'Dense Coat', 500, 11, true, 'Un abrigo de telas y materiales resistentes que da una protección básica.'),
  ropa('Ligera', 'Camisa acolchada', 'Thick Shirt', 1000, 11, false, 'Tela o cuero acolchado de buena calidad que no quita flexibilidad.'),
  ropa('Ligera', 'Camiseta antibalas ligera', 'Light Bulletproof Shirt', 5000, 12, false, 'Una prenda interior de fibras sintéticas que protege de forma notable contra balas y otras armas.'),
  ropa('Media', 'Pieles', 'Hide', 1000, 12, false, 'Armadura tosca hecha con pieles gruesas de varias bestias.'),
  ropa('Media', 'Chaqueta antibalas', 'Bulletproof Jacket', 5000, 13, false, 'Una chaqueta de fibras sintéticas que protege bien contra balas y otras armas sin hacer demasiado ruido.'),
  ropa('Media', 'Traje antibalas', 'Bulletproof Suit', 10000, 15, false, 'Hecho por completo de fibras sintéticas antibalas. Protege del todo los órganos vitales; piernas y brazos quedan cubiertos solo en parte.'),
  ropa('Pesada', 'Cota de anillas', 'Ring Mail', 3000, 14, true, 'Cuero con anillas pesadas cosidas, que ayudan contra espadas y hachas. Es peor que la cota de malla: la lleva quien no puede pagar algo mejor.'),
  ropa('Pesada', 'Cota de malla', 'Chain Mail', 7500, 16, true, 'Anillas de metal entrelazadas sobre una capa de tela acolchada que evita rozaduras y amortigua los golpes. Incluye guanteletes.'),
  ropa('Pesada', 'Armadura de placas', 'Plate', 15000, 18, true, 'Placas de acero entrelazadas que cubren todo el cuerpo, con guanteletes, botas de cuero, grandes hombreras y mucho acolchado debajo.'),
  ropa('Escudo', 'Escudo', 'Shield', null, 2, false, 'De madera o metal, se lleva en una mano. Solo cuenta un escudo a la vez.'),
];

// Cada paquete trae una herramienta maldita (`herramienta` es su clave en el
// compendio) o un objeto propio que da alguna ventaja.
export const PAQUETES = [
  {
    etiqueta: 'Paquete de explorador', nombre: "Explorer's Pack", precio: 1600,
    contenido: [
      ['Mochila de senderismo', 1], ['Saco de dormir', 1], ['Hornillo portátil', 1], ['Mechero', 1], ['Linterna', 1], ['Pila de repuesto', 10], ['Comida envasada', 10], ['Cantimplora', 1], ['Cuerda de escalada (60 pies)', 1],
      ['Talismán de energía', 1, 'Fermentado en energía maldita durante 100 años. Si lo rompes, recuperas 3 puntos de energía maldita.'],
    ],
  },
  {
    etiqueta: 'Paquete de explorador de mazmorras', nombre: "Dungeoneer's Pack", precio: 1200, herramienta: 'basic-cursed-tool-knife-grado-3',
    contenido: [['Petate reforzado', 1], ['Palanca', 1], ['Martillo multiusos', 1], ['Clavos de escalada', 1], ['Linterna', 1], ['Barra luminosa', 10], ['Mechero', 1], ['Comida preparada', 10], ['Mochila de hidratación', 1], ['Cuerda resistente (60 pies)', 1]],
  },
  {
    etiqueta: 'Paquete de ladrón', nombre: "Burglar's Pack", precio: 1600, herramienta: 'binding-cord-grado-4',
    contenido: [['Mochila compacta', 1], ['Bolas de acero', 1], ['Hilo de nailon', 1], ['Campanilla de alarma', 1], ['Palanca compacta', 1], ['Martillo', 1], ['Ganchos de escalada', 1], ['Linterna', 1], ['Botella de aceite', 2], ['Barrita energética', 5], ['Mechero', 1], ['Botella de agua', 1], ['Cuerda (60 pies)', 1]],
  },
  {
    etiqueta: 'Paquete de diplomático', nombre: "Diplomat's Pack", precio: 3900, herramienta: 'cursed-seal-stamp-grado-2',
    contenido: [['Maletín elegante', 1], ['Tubo para documentos', 2], ['Traje de etiqueta', 1], ['Pluma estilográfica', 1], ['Recambios de tinta', 1], ['Móvil', 1], ['Batería de repuesto', 2], ['Hoja de pergamino', 5], ['Perfume', 1], ['Juego de lacre', 1], ['Pastilla de jabón', 1]],
  },
  {
    etiqueta: 'Paquete de artista', nombre: "Entertainer's Pack", precio: 4000, herramienta: 'trick-mirror-grado-4',
    contenido: [['Bolsa de viaje', 1], ['Saco de dormir', 1], ['Traje de actuación', 2], ['Estuche de maquillaje', 1], ['Vela', 5], ['Tentempié', 5], ['Botella de agua', 1], ['Kit de disfraz', 1]],
  },
  {
    etiqueta: 'Paquete de sacerdote', nombre: "Priest's Pack", precio: 1900, herramienta: 'cursed-lantern-grado-3',
    contenido: [['Zurrón de exorcista moderno', 1], ['Esterilla de oración', 1], ['Vela', 10], ['Mechero', 1], ['Caja de limosnas', 1], ['Bloque de incienso', 2], ['Incensario', 1], ['Vestiduras sacerdotales', 1], ['Comida', 2], ['Botella de agua', 1]],
  },
  {
    etiqueta: 'Paquete de erudito', nombre: "Scholar's Pack", precio: 4000, herramienta: 'curse-detector-grado-3',
    contenido: [['Mochila resistente', 1], ['Cuaderno', 1], ['Tableta o portátil', 1], ['Lápiz óptico', 1], ['Hoja de papel', 10], ['Goma de arena', 1], ['Navaja pequeña', 1]],
  },
];

// El resto del equipo de aventuras es el de 5e, más el móvil. El manual cambia una
// pieza de cobre por 1 $, una de plata por 10 $ y una de oro por 100 $.
export const PRECIO_MOVIL = 400;
export const DOLARES_POR_MONEDA = { pc: 1, pp: 10, po: 100 };

// Cifras de cada herramienta maldita, por su clave en el compendio, sacadas de su
// texto. `arma`: nombre original del arma que es. `elegir`: vale cualquiera de esas.
// `extra`: daño que se suma al impactar. `otros`: lo demás que tira dados.
const siempre = (danio, tipo) => ({ danio, tipo });
export const CIFRAS_HERRAMIENTAS = {
  'basic-cursed-weapon-grado-4': { elegir: 'todas' },
  '1-cursed-weapon-grado-3': { elegir: 'todas', bono: 1 },
  'basic-cursed-tool-knife-grado-3': { arma: 'Dagger' },
  'blood-spear-grado-3': { arma: 'Spear', otros: [{ nombre: 'Al dejar a alguien a 0 PG', danio: '2d6', tipo: 'PG temporales para ti' }] },
  'cursewrought-weapon-grado-3': { elegir: 'todas' },
  'saturated-weapon-grado-3': { elegir: 'todas', extra: siempre('1d6', 'necrótico') },
  'gauntlets-of-oni-power-grado-3': { arma: 'Gauntlets' },
  'cursed-soaked-kukri-grado-3': { arma: 'Dagger', otros: [{ nombre: 'Veneno (2 EM)', danio: '2d8', tipo: 'veneno', detalle: 'salvación de Constitución CD 13' }] },
  'returning-weapon-grado-3': { elegir: 'arrojadizas', bono: 1 },
  'slaughter-demon-grado-3': { arma: 'Dagger', bono: 1, extra: siempre('1d4', 'necrótico') },
  'rumelian-blade-grado-3': { arma: 'Shortsword', bono: 1 },
  'staff-of-the-python-grado-3': { arma: 'Quarterstaff' },
  'cursed-shot-grado-3': { bono: 1 },
  'spiked-shield-grado-3': {
    escudo: true,
    otros: [
      { nombre: 'Golpe de escudo', danio: '1d6', tipo: 'perforante', detalle: 'más tu modificador de Fuerza' },
      { nombre: 'Andanada de pinchos (3 EM)', danio: '3d6', tipo: 'perforante', detalle: 'cono de 30 pies, salvación de Destreza CD 13, mitad si la supera' },
    ],
  },
  'lesser-exorcism-talisman-grado-3': { otros: [{ nombre: 'Contra un espíritu maldito', danio: '3d8', tipo: 'radiante', detalle: 'ataque cuerpo a cuerpo; se gasta al impactar' }] },
  'wailing-bell-grado-3': { otros: [{ nombre: 'Tañido (1 EM)', danio: '2d10', tipo: 'trueno', detalle: 'espíritus malditos a 15 pies, salvación de Constitución CD 14' }] },
  'drink-of-pugilism-grado-3': { otros: [{ nombre: 'Golpes sin armas, 10 minutos', danio: '1d6', tipo: 'necrótico', detalle: 'adicional al impactar' }] },
  'cursed-tattoo-grado-3': { sinArmadura: { base: 13, tope: null } },

  '2-cursed-weapon-grado-2': { elegir: 'todas', bono: 2 },
  'hand-sword-grado-2': { arma: 'Shortsword', bono: 2, otros: [{ nombre: 'Controlada a distancia', danio: '2d10', tipo: 'cortante', detalle: 'ataca con tu modificador de Energía Maldita; al daño no se le suma característica' }] },
  'paper-fan-grado-2': { arma: 'War Fan', bono: 1, danio: '1d8', tipo: 'cortante', props: ['sutil'], otros: [{ nombre: 'Represalia (2 EM)', danio: '4d8', tipo: 'cortante', detalle: 'reacción, ataque de conjuro a 30 pies' }] },
  'dragonfly-knuckles-grado-2': { arma: 'Knuckle Dusters', extra: { danio: '1d6', tipo: 'necrótico', cuando: 'una vez por turno' } },
  'cursewrought-armor-grado-2': { ca: 1 },
  'cursed-tanto-grado-2': { arma: 'Dagger', danio: '1d6', otros: [{ nombre: 'Como reacción', danio: '1d6', tipo: 'más a tu CA contra ese ataque' }] },
  'cursed-tattoo-grado-2': { sinArmadura: { base: 16, tope: 2 } },

  '3-cursed-weapon-grado-1': { elegir: 'todas', bono: 3 },
  'dragon-bone-grado-1': { arma: 'Scimitar', nota: 'Una vez por turno suma al ataque o al daño 1/3 del daño cortante de tu último ataque.' },
  'claws-of-calamity-grado-1': { arma: 'Gauntlets', bono: 3, danio: '1d12', tipo: 'contundente, cortante o perforante' },
  'black-rope-grado-1': { arma: 'Whip', nota: 'Cada impacto con su efecto activo resta 1 a tu ataque y daño con ella.' },
  'demon-culling-greatsword-grado-1': { arma: 'Greatsword', bono: 3, extra: siempre('2d6', 'necrótico') },
  'tempest-ring-grado-1': { arma: 'Scimitar', bono: 2, otros: [{ nombre: 'Cono de 60 pies (3 EM)', danio: '8d6', tipo: 'cortante', detalle: 'salvación de Destreza CD 17, mitad si la supera' }] },
  'gauntlets-of-soul-catching-grado-1': { arma: 'Gauntlets', extra: siempre('2d10', 'necrótico') },
  'gradient-armor-of-curse-resistance-grado-1': { ca: 2, otros: [{ nombre: 'Como reacción', danio: '4d4', tipo: 'menos de daño necrótico o de técnica maldita' }] },
  'nyoi-staff-grado-1': { arma: 'Quarterstaff', bono: 3, props: ['granAlcance'], extra: siempre('1d12', 'relámpago') },
  'seki-grado-1': { arma: 'Longsword', bono: 2 },
  'honoyagi-grado-1': { arma: 'Katana', bono: 1 },
  'fuko-grado-1': { arma: 'Katana', bono: 3 },
  'cursed-tattoo-grado-1': { sinArmadura: { base: 20, tope: 0 } },

  'chain-of-1000-miles-grado-especial': { arma: 'Weighted Chain', bono: 4 },
  'festering-life-sword-grado-especial': { arma: 'Shortsword', bono: 4, otros: [{ nombre: 'Al impactar', danio: '6d10', tipo: 'necrótico', detalle: 'si el objetivo falla una salvación de Constitución' }] },
  'inverted-spear-of-heaven-grado-especial': { arma: 'Dagger', bono: 4 },
  'playful-cloud-grado-especial': { arma: 'Three Segment Staff', bono: 4, ca: 1, danioPorAtaque: 3, nota: 'Al impactar suma al daño 3 veces tu bonificador de ataque.' },
  'soul-split-katana-grado-especial': { arma: 'Katana', bono: 4 },
  'sword-of-extermination-grado-especial': { arma: 'Shortsword', bono: 4 },
  'kamutoke-grado-especial': { arma: 'Club', bono: 4, otros: [{ nombre: 'Relámpagos (hasta 10 EM)', danio: '2d12', tipo: 'relámpago por cada EM', detalle: 'hasta 5 criaturas a 120 pies, salvación de Constitución CD 22, mitad si la superan' }] },
  'hiten-grado-especial': { arma: 'Trident', bono: 4 },
  // Su texto no lo repite, pero el manual da +4 a toda herramienta de grado especial.
  'chains-of-heaven-grado-especial': { arma: 'Weighted Chain', bono: 4 },
};
