// Armas, armaduras y precios del manual. Las monedas son oro, plata (la corriente) y
// cobre. El manual no da un cambio entre ellas, así que se cuentan por separado.
//   precio: [cantidad, 'po' | 'pp' | 'pc'].  peso en libras.

const arma = (clave, etiqueta, nombre, precio, dano, tipo, peso, mas = {}) => ({ clave, etiqueta, nombre, precio, dano, tipo, peso, clase: 'Arma', ...mas });

export const ARMAS = [
  arma('hacha', 'Hacha', 'Axe', [5, 'pp'], '1d6', 'cortante', 3, { grupo: 'sencillas', versatil: '1d8' }),
  arma('porra', 'Porra', 'Club', [1, 'pc'], '1d4', 'contundente', 2, { grupo: 'sencillas', ligera: true }),
  arma('garrote', 'Garrote', 'Club, Great', [2, 'pc'], '1d8', 'contundente', 10, { grupo: 'sencillas', dosManos: true }),
  arma('daga', 'Daga', 'Dagger', [2, 'pp'], '1d4', 'perforante', 1, { grupo: 'sencillas', sutil: true, ligera: true, arrojadiza: '20/60' }),
  arma('martillo', 'Martillo', 'Hammer', [2, 'pp'], '1d6', 'contundente', 3, { grupo: 'sencillas' }),
  arma('hachuela', 'Hachuela', 'Hatchet', [5, 'pp'], '1d6', 'cortante', 2, { grupo: 'sencillas', ligera: true, arrojadiza: '20/60' }),
  arma('lanza', 'Lanza', 'Spear', [1, 'pp'], '1d6', 'perforante', 3, { grupo: 'sencillas', arrojadiza: '20/60', versatil: '1d8' }),
  arma('lanza-corta', 'Lanza corta', 'Short Spear', [5, 'pc'], '1d6', 'perforante', 2, { grupo: 'sencillas', arrojadiza: '30/120' }),
  arma('baston', 'Bastón', 'Staff', [2, 'pc'], '1d4', 'contundente', 1, { grupo: 'sencillas', versatil: '1d6' }),
  arma('arco', 'Arco', 'Bow', [25, 'pp'], '1d6', 'perforante', 2, { grupo: 'sencillas', distancia: '80/320', dosManos: true }),
  arma('hacha-batalla', 'Hacha de batalla', 'Battle Axe', [10, 'pp'], '1d8', 'cortante', 4, { grupo: 'marciales', pesada: true, versatil: '1d10' }),
  arma('hacha-grande', 'Hacha grande', 'Great Axe', [30, 'pp'], '1d12', 'cortante', 7, { grupo: 'marciales', pesada: true, dosManos: true }),
  arma('martillo-pesado', 'Martillo pesado', 'Heavy Hammer', [10, 'pp'], '1d8', 'contundente', 4, { grupo: 'marciales', pesada: true, versatil: '1d10' }),
  arma('piqueta', 'Azadón de guerra', 'Mattock', [10, 'pp'], '1d12', 'perforante', 10, { grupo: 'marciales', pesada: true, dosManos: true }),
  arma('lanza-grande', 'Lanza grande', 'Great Spear', [20, 'pp'], '1d10', 'perforante', 6, { grupo: 'marciales', pesada: true, alcance: true, dosManos: true }),
  arma('espada', 'Espada', 'Sword', [15, 'pp'], '1d6', 'cortante', 2, { grupo: 'marciales', sutil: true, versatil: '1d8' }),
  arma('espada-larga', 'Espada larga', 'Long Sword', [20, 'pp'], '1d8', 'cortante', 3, { grupo: 'marciales', pesada: true, versatil: '1d10' }),
  arma('espada-corta', 'Espada corta', 'Short Sword', [10, 'pp'], '1d6', 'perforante', 2, { grupo: 'marciales', sutil: true, ligera: true }),
  arma('arco-grande', 'Arco grande', 'Great Bow', [50, 'pp'], '1d8', 'perforante', 3, { grupo: 'marciales', distancia: '150/600', pesada: true, dosManos: true }),
];

const armadura = (clave, etiqueta, nombre, precio, ca, subtipo, peso, estorba = false) => ({ clave, etiqueta, nombre, precio, ca, subtipo, peso, estorba, clase: 'Armadura' });
export const ARMADURAS = [
  armadura('camisa-cuero', 'Camisa de cuero', 'Leather Shirt', [10, 'pp'], 11, 'Ligera', 10),
  armadura('coselete-cuero', 'Coselete de cuero', 'Leather Corslet', [45, 'pp'], 12, 'Ligera', 13),
  armadura('pieles', 'Armadura de pieles', 'Hide', [10, 'pp'], 12, 'Media', 12),
  armadura('camisa-malla', 'Camisa de malla', 'Mail-shirt', [50, 'pp'], 13, 'Media', 20),
  armadura('escamas', 'Armadura de escamas', 'Scale Armour', [50, 'pp'], 14, 'Media', 45, true),
  armadura('cota-anillos', 'Cota de anillos', 'Ring-mail', [50, 'pp'], 15, 'Pesada', 50, true),
  armadura('cota-malla', 'Cota de malla', 'Coat of Mail', [75, 'pp'], 16, 'Pesada', 55, true),
  armadura('loriga', 'Cota de malla larga', 'Mail Hauberk', [20, 'po'], 17, 'Pesada', 60, true),
  armadura('escudo', 'Escudo', 'Shield', [10, 'pp'], 2, 'Escudo', 6),
];

const cosa = (etiqueta, nombre, precio, peso = 0, mas) => ({ etiqueta, nombre, precio, peso, clase: 'Equipo', ...mas });
export const OBJETOS = [
  cosa('Flechas (20)', 'Arrows (20)', [1, 'pp'], 1, { clave: 'flechas' }),
  cosa('Aceite', 'Oil (flask)', [1, 'pc'], 1),
  cosa('Alforjas', 'Saddlebags', [4, 'pp'], 8),
  cosa('Anillo de sello', 'Signet ring', [5, 'pp']),
  cosa('Antorcha (10)', 'Torches (bundle of 10)', [1, 'pc'], 10),
  cosa('Balanza de mercader', 'Scale, merchant’s', [5, 'pp'], 3),
  cosa('Barril', 'Barrel', [2, 'pp'], 70),
  cosa('Bolsa', 'Pouch', [5, 'pc'], 1),
  cosa('Botella de vidrio', 'Bottle, glass', [2, 'pp'], 2),
  cosa('Botiquín de sanador', 'Healer’s kit', [5, 'pp'], 3, { clave: 'botiquin' }),
  cosa('Cadena (10 pies)', 'Chain (10 feet)', [5, 'pp'], 10),
  cosa('Campanilla', 'Bell', [1, 'pp']),
  cosa('Candado', 'Lock', [10, 'pp'], 1),
  cosa('Carcaj', 'Quiver', [1, 'pp'], 1),
  cosa('Cesta', 'Basket', [4, 'pc'], 2),
  cosa('Cofre', 'Chest', [5, 'pp'], 25),
  cosa('Cubo', 'Bucket', [1, 'pc'], 2),
  cosa('Cuerda de cáñamo (50 pies)', 'Rope, hempen (50 feet)', [1, 'pp'], 10),
  cosa('Cuerda de seda (50 pies)', 'Rope, silk (50 feet)', [10, 'pp'], 5),
  cosa('Equipo de escalada', 'Climber’s kit', [25, 'pp'], 12),
  cosa('Escalera de mano (10 pies)', 'Ladder (10 feet)', [1, 'pc'], 25),
  cosa('Espejo de acero', 'Mirror, steel', [5, 'pp'], 0.5),
  cosa('Estuche para mapas o pergaminos', 'Case, map or scroll', [1, 'pp'], 1),
  cosa('Farol con capucha', 'Lantern, hooded', [5, 'pp'], 2),
  cosa('Farol de ojo de buey', 'Lantern, bullseye', [10, 'pp'], 2),
  cosa('Frasco o pichel', 'Flask or tankard', [1, 'pc'], 1),
  cosa('Grilletes', 'Manacles', [2, 'pp'], 6),
  cosa('Hierba para pipa, Estrella del Sur (10 usos)', 'Pipe-weed, Southern Star (10 uses)', [2, 'pp']),
  cosa('Hierba para pipa, Hoja del Valle Largo (10 usos)', 'Pipe-weed, Longbottom Leaf (10 uses)', [3, 'pp']),
  cosa('Hierba para pipa, Southlinch (10 usos)', 'Pipe-weed, Southlinch (10 uses)', [1, 'pp']),
  cosa('Hierba para pipa, Viejo Toby (10 usos)', 'Pipe-weed, Old Toby (10 uses)', [2, 'pp']),
  cosa('Jabón', 'Soap', [1, 'pc']),
  cosa('Jarra', 'Jug or pitcher', [1, 'pc'], 4),
  cosa('Lacre', 'Sealing wax', [5, 'pc']),
  cosa('Lámpara', 'Lamp', [5, 'pc'], 1),
  cosa('Libro', 'Book', [25, 'pp'], 5),
  cosa('Lupa', 'Magnifying Glass', [10, 'po']),
  cosa('Manta', 'Blanket', [5, 'pc'], 3),
  cosa('Mochila', 'Backpack', [2, 'pp'], 5),
  cosa('Odre', 'Waterskin', [2, 'pc'], 5, { texto: 'El peso es lleno.' }),
  cosa('Olla o sartén de hierro', 'Pot or pan, iron', [2, 'pp'], 10),
  cosa('Pala', 'Shovel', [2, 'pp'], 5),
  cosa('Pañuelo de bolsillo', 'Pocket-handkerchief', [1, 'pc']),
  cosa('Pergamino (una hoja)', 'Parchment (one sheet)', [1, 'pc']),
  cosa('Pértiga (10 pies)', 'Pole (10-foot)', [1, 'pc'], 7),
  cosa('Petate', 'Bedroll', [1, 'pp'], 7),
  cosa('Pico de minero', 'Pick, miner’s', [2, 'pp'], 10),
  cosa('Piedra de afilar', 'Whetstone', [1, 'pc'], 1),
  cosa('Pluma para escribir', 'Ink pen', [1, 'pc']),
  cosa('Polea y aparejo', 'Block and tackle', [1, 'pp'], 5),
  cosa('Ración', 'Rations (1 day)', [5, 'pc'], 2),
  cosa('Ración de cram', 'Rations, cram (1 day)', [1, 'pp'], 1, { texto: 'Galleta de los Bárdidos que se conserva siempre: una libra cuenta como dos de comida. Un Bárdido, o quien haya aprendido de uno la receta, competente con utensilios de cocina, prepara en cada fase de Comunidad 5 veces su competencia en raciones (10 veces en Yule).' }),
  cosa('Reloj de arena', 'Hourglass', [25, 'pp'], 1),
  cosa('Ropa corriente', 'Clothes, common', [5, 'pc'], 3),
  cosa('Ropa de viaje', 'Clothes, traveller’s', [2, 'pp'], 4),
  cosa('Ropa fina', 'Clothes, fine', [15, 'pp'], 6),
  cosa('Saco', 'Sack', [1, 'pc'], 0.5),
  cosa('Silbato', 'Signal whistle', [1, 'pc']),
  cosa('Silla de montar', 'Saddle', [5, 'pp'], 15),
  cosa('Tienda para dos', 'Tent, two-person', [2, 'pp'], 20),
  cosa('Tinta (frasco de 1 onza)', 'Ink (1 ounce bottle)', [10, 'pp']),
  cosa('Tizas (10)', 'Chalk (10 pieces)', [1, 'pc']),
  cosa('Túnica', 'Robes', [1, 'pp'], 4),
  cosa('Útiles de comer', 'Mess kit', [2, 'pc'], 1),
  cosa('Útiles de pesca', 'Fishing tackle', [1, 'pp'], 4),
  cosa('Velas (10)', 'Candle (set of 10)', [1, 'pc']),
  cosa('Vial', 'Vial', [1, 'pp']),
  cosa('Yesca y pedernal', 'Tinderbox', [5, 'pc'], 1),
];

export const PRECIO_HERRAMIENTAS = [
  ['alfarero', [10, 'pp'], 3], ['caligrafo', [10, 'pp'], 5], ['cantero', [10, 'pp'], 8], ['carpintero', [8, 'pp'], 6], ['cartografo', [15, 'pp'], 6],
  ['cervecero', [20, 'pp'], 9], ['cocinero', [1, 'pp'], 8], ['herboristeria', [5, 'pp'], 3], ['herrero', [20, 'pp'], 8], ['joyero', [25, 'pp'], 2],
  ['ladron', [25, 'pp'], 1], ['navegante', [25, 'pp'], 2], ['peletero', [5, 'pp'], 5], ['pintor', [10, 'pp'], 5], ['pipa', [1, 'pp'], 0.5],
  ['tallador', [1, 'pp'], 5], ['tejedor', [1, 'pp'], 5], ['vidriero', [30, 'pp'], 5], ['zapatero', [5, 'pp'], 5],
];
// [español, original, precio, peso]
export const INSTRUMENTOS = [
  ['Arpa', 'Harp', [30, 'pp'], 2], ['Clarinete', 'Clarinet', [12, 'pp'], 2], ['Cuerno', 'Horn', [3, 'pp'], 2], ['Flauta', 'Flute', [2, 'pp'], 1],
  ['Tambor', 'Drum', [6, 'pp'], 3], ['Trompeta', 'Trumpet', [35, 'pp'], 2], ['Viola', 'Viol', [30, 'pp'], 1], ['Violín', 'Fiddle', [25, 'pp'], 1],
];
export const JUEGOS = [['Ajedrez', 'Chess', [1, 'pp'], 0.5], ['Bolos', 'Bowls', [1, 'pc'], 8], ['Dardos', 'Darts', [3, 'pc'], 1.5], ['Tejos', 'Quoits', [2, 'pc'], 4]];

export const MONTURAS = [
  { etiqueta: 'Poni', nombre: 'Pony', precio: [12, 'pp'], velocidad: 40, carga: 225, constitucion: 13 },
  { etiqueta: 'Caballo de tiro', nombre: 'Draught Horse', precio: [50, 'pp'], velocidad: 40, carga: 540, constitucion: 13 },
  { etiqueta: 'Caballo de silla', nombre: 'Riding Horse', precio: [75, 'pp'], velocidad: 60, carga: 480, constitucion: 12 },
];

// [español, original, precio]
export const GASTOS = [
  ['Cerveza o hidromiel, copa', 'Ale or Mead, cup', [1, 'pc']], ['Cerveza o hidromiel, jarra', 'Ale or Mead, jug', [6, 'pc']],
  ['Pan, hogaza', 'Bread, loaf', [1, 'pc']], ['Queso, trozo', 'Cheese, hunk', [5, 'pc']], ['Carne, tajada', 'Meat, chunk', [3, 'pc']],
  ['Banquete, por persona', 'Feast (per person)', [10, 'pp']],
  ['Posada frugal, por persona y día', 'Inn Stay, Frugal', [1, 'pc']], ['Posada común, por habitación y día', 'Inn Stay, Common', [5, 'pc']],
  ['Posada próspera, por habitación y día', 'Inn Stay, Prosperous', [8, 'pc']], ['Posada rica, por habitación y día', 'Inn Stay, Rich', [2, 'pp']],
  ['Posada muy rica, por habitación y día', 'Inn Stay, Very Rich', [4, 'pp']],
  ['Comidas frugales, por día', 'Meals, Frugal', [1, 'pc']], ['Comidas comunes, por día', 'Meals, Common', [3, 'pc']],
  ['Comidas prósperas, por día', 'Meals, Prosperous', [5, 'pc']], ['Comidas ricas, por día', 'Meals, Rich', [8, 'pc']], ['Comidas muy ricas, por día', 'Meals, Very Rich', [2, 'pp']],
  ['Establo común, por montura y día, con pienso', 'Stabling, Common', [5, 'pc']],
  ['Vino, copa', 'Wine, cup', [2, 'pc']], ['Vino élfico o de Dorwinion, copa', 'Wine, cup (Elven or Dorwinion)', [2, 'pp']], ['Vino élfico o de Dorwinion, botella', 'Wine, bottle (Elven or Dorwinion)', [10, 'pp']],
];

export const MONEDAS_TM = [['po', 'Oro', 'o'], ['pp', 'Plata', 'p'], ['pc', 'Cobre', 'c']];
export const decirPrecio = ([cantidad, moneda]) => `${cantidad} ${moneda}`;

export const ARMA_POR_CLAVE = Object.fromEntries(ARMAS.map((a) => [a.clave, a]));
export const ARMADURA_POR_CLAVE = Object.fromEntries(ARMADURAS.map((a) => [a.clave, a]));

export function propiedadesDe(a) {
  return [
    a.sutil && 'sutil',
    a.ligera && 'ligera',
    a.pesada && 'pesada',
    a.dosManos && 'dos manos',
    a.versatil && `versátil (${a.versatil})`,
    a.alcance && 'alcance',
    a.arrojadiza && `arrojadiza (${a.arrojadiza} pies)`,
    a.distancia && `distancia (${a.distancia} pies)`,
  ].filter(Boolean).join(', ');
}
