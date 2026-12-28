// Armas, armaduras y precios del manual. Las monedas son oro, plata (la corriente) y
// cobre. El manual no da un cambio entre ellas, así que se cuentan por separado.
//   precio: [cantidad, 'po' | 'pp' | 'pc'].  peso en libras.

const arma = (clave, etiqueta, nombre, precio, dano, tipo, peso, mas = {}) => ({ clave, etiqueta, nombre, precio, dano, tipo, peso, clase: 'Arma', ...mas });

export const ARMAS = [
  arma('hacha', 'Hacha', 'Axe', [5, 'pp'], '1d6', 'cortante', 3, { grupo: 'sencillas', versatil: '1d8' }),
  arma('porra', 'Porra', 'Club', [1, 'pc'], '1d4', 'contundente', 2, { grupo: 'sencillas', ligera: true }),
  arma('garrote', 'Garrote', 'Great Club', [2, 'pc'], '1d8', 'contundente', 10, { grupo: 'sencillas', dosManos: true }),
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
  arma('piqueta', 'Piqueta de guerra', 'Mattock', [10, 'pp'], '1d12', 'perforante', 10, { grupo: 'marciales', pesada: true, dosManos: true }),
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
  armadura('loriga', 'Loriga de malla', 'Mail Hauberk', [20, 'po'], 17, 'Pesada', 60, true),
  armadura('escudo', 'Escudo', 'Shield', [10, 'pp'], 2, 'Escudo', 6),
];

const cosa = (etiqueta, nombre, precio, peso = 0, mas) => ({ etiqueta, nombre, precio, peso, clase: 'Equipo', ...mas });
export const OBJETOS = [
  cosa('Flechas (20)', 'Arrows', [1, 'pp'], 1, { clave: 'flechas' }),
  cosa('Aceite', 'Oil', [1, 'pc'], 1),
  cosa('Alforjas', 'Saddlebags', [4, 'pp'], 8),
  cosa('Antorcha (10)', 'Torches', [1, 'pc'], 10),
  cosa('Botiquín de sanador', 'Healer’s Kit', [5, 'pp'], 3, { clave: 'botiquin' }),
  cosa('Caña de pescar', 'Fishing Tackle', [1, 'pp'], 4),
  cosa('Cofre', 'Chest', [5, 'pp'], 25),
  cosa('Cuerda de cáñamo (50 pies)', 'Hempen Rope', [1, 'pp'], 10),
  cosa('Cuerda de seda (50 pies)', 'Silk Rope', [10, 'pp'], 5),
  cosa('Equipo de escalada', 'Climber’s Kit', [25, 'pp'], 12),
  cosa('Farol con capucha', 'Hooded Lantern', [5, 'pp'], 2),
  cosa('Farol de ojo de buey', 'Bullseye Lantern', [10, 'pp'], 2),
  cosa('Hierba para pipa (10 usos)', 'Pipe-weed', [2, 'pp']),
  cosa('Libro', 'Book', [25, 'pp'], 5),
  cosa('Manta', 'Blanket', [5, 'pc'], 3),
  cosa('Mochila', 'Backpack', [2, 'pp'], 5),
  cosa('Odre', 'Waterskin', [2, 'pc'], 5),
  cosa('Olla de hierro', 'Iron Pot', [2, 'pp'], 10),
  cosa('Pala', 'Shovel', [2, 'pp'], 5),
  cosa('Pañuelo de bolsillo', 'Pocket-handkerchief', [1, 'pc']),
  cosa('Pergamino', 'Parchment', [1, 'pc']),
  cosa('Petate', 'Bedroll', [1, 'pp'], 7),
  cosa('Pico de minero', 'Miner’s Pick', [2, 'pp'], 10),
  cosa('Ración', 'Rations', [5, 'pc'], 2),
  cosa('Ración de cram', 'Cram', [1, 'pp'], 1, { texto: 'Bizcocho de Valle que no caduca: una libra alimenta como dos.' }),
  cosa('Ropa de viaje', 'Traveller’s Clothes', [2, 'pp'], 4),
  cosa('Silbato', 'Signal Whistle', [1, 'pc']),
  cosa('Silla de montar', 'Saddle', [5, 'pp'], 15),
  cosa('Tienda para dos', 'Tent', [2, 'pp'], 20),
  cosa('Útiles de comer', 'Mess Kit', [2, 'pc'], 1),
  cosa('Yesca y pedernal', 'Tinderbox', [5, 'pc'], 1),
];

export const PRECIO_HERRAMIENTAS = [
  ['alfarero', [10, 'pp'], 3], ['caligrafo', [10, 'pp'], 5], ['cantero', [10, 'pp'], 8], ['carpintero', [8, 'pp'], 6], ['cartografo', [15, 'pp'], 6],
  ['cervecero', [20, 'pp'], 9], ['cocinero', [1, 'pp'], 8], ['herboristeria', [5, 'pp'], 3], ['herrero', [20, 'pp'], 8], ['joyero', [25, 'pp'], 2],
  ['ladron', [25, 'pp'], 1], ['navegante', [25, 'pp'], 2], ['peletero', [5, 'pp'], 5], ['pintor', [10, 'pp'], 5], ['pipa', [1, 'pp'], 0.5],
  ['tallador', [1, 'pp'], 5], ['tejedor', [1, 'pp'], 5], ['vidriero', [30, 'pp'], 5], ['zapatero', [5, 'pp'], 5],
];
export const INSTRUMENTOS = [['Arpa', 30], ['Clarinete', 12], ['Cuerno', 3], ['Flauta', 2], ['Tambor', 6], ['Trompeta', 35], ['Viola', 30], ['Violín', 25]];
export const JUEGOS = [['Ajedrez', [1, 'pp']], ['Bolos', [1, 'pc']], ['Dardos', [3, 'pc']], ['Tejos', [2, 'pc']]];

export const MONTURAS = [
  { etiqueta: 'Poni', nombre: 'Pony', precio: [12, 'pp'], velocidad: 40, carga: 225, constitucion: 13 },
  { etiqueta: 'Caballo de tiro', nombre: 'Draught Horse', precio: [50, 'pp'], velocidad: 40, carga: 540, constitucion: 13 },
  { etiqueta: 'Caballo de silla', nombre: 'Riding Horse', precio: [75, 'pp'], velocidad: 60, carga: 480, constitucion: 12 },
];

export const GASTOS = [
  ['Jarra de cerveza', [1, 'pc']], ['Hogaza de pan', [1, 'pc']], ['Trozo de queso', [5, 'pc']], ['Copa de vino', [2, 'pc']],
  ['Comida corriente, un día', [3, 'pc']], ['Comida buena, un día', [5, 'pc']], ['Cama corriente, una noche', [5, 'pc']],
  ['Cama buena, una noche', [8, 'pc']], ['Establo, una noche', [5, 'pc']], ['Banquete, por persona', [10, 'pp']],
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
