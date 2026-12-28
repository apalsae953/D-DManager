// Tesoros, objetos con bendición y armas famosas. Tablas y cifras del manual (página 125).

export const TESOROS = [
  { clave: 'menor', etiqueta: 'Tesoro menor', nombre: 'Lesser Hoard', oro: '4d8', tiradas: 1, codicia: 10, ejemplos: 'El botín de un trol solitario, el pillaje de unos trasgos o lo que esconden unos bandidos.' },
  { clave: 'mayor', etiqueta: 'Tesoro mayor', nombre: 'Greater Hoard', oro: '6d10', tiradas: 2, codicia: 15, ejemplos: 'Un tesoro viejo o el de unos enanos.' },
  { clave: 'maravilloso', etiqueta: 'Tesoro maravilloso', nombre: 'Marvellous Hoard', oro: '8d12', tiradas: 3, codicia: 20, ejemplos: 'Un tesoro antiguo, el de toda una ciudad enana o el de un dragón.' },
];

export const FORMAS = ['una joya de una sola gema', 'un broche', 'un collar', 'una diadema o corona', 'un cinturón, cadena o brazalete', 'un anillo'];
// Con un 5 o un 6 se vuelve a tirar, y cada piedra ocupa dos caras.
export const MATERIALES = [['perlas'], ['zafiros'], ['rubíes'], ['amatistas'], ['adamante', 'gemas blancas', 'cristal transparente'], ['esmeraldas', 'gemas verdes', 'cristal verde']];
export const ARTESANIAS = [
  ['de Oesternesse', 'numenorea'],
  ['élfica de Eregion', 'elfica'],
  ['enana de Khazad-dûm', 'enana'],
  ['enana de Erebor', 'enana'],
  ['enana de Nogrod o Belegost', 'enana'],
  ['élfica de Beleriand', 'elfica'],
];

// Un d20: qué habilidad bendice y en qué objeto.
export const BENDICIONES = [
  ['acrobacias', ['unas botas', 'una capa', 'un anillo']],
  ['trato_con_animales', ['una diadema', 'un anillo', 'un bastón']],
  ['atletismo', ['un cinturón', 'unas botas', 'un anillo']],
  ['engano', ['un amuleto', 'una diadema', 'un anillo']],
  ['explorar', ['unas botas', 'un anillo', 'un bastón']],
  ['cazar', ['unas botas', 'una capa', 'un anillo']],
  ['perspicacia', ['una diadema', 'una pipa', 'un anillo']],
  ['intimidacion', ['una capa', 'un cuerno', 'un anillo']],
  ['investigacion', ['un amuleto', 'una diadema', 'un anillo']],
  ['medicina', ['un botiquín', 'unos útiles de herboristería', 'un anillo']],
  ['naturaleza', ['un libro', 'una diadema', 'un anillo']],
  ['saber_antiguo', ['un libro', 'una diadema', 'un anillo']],
  ['percepcion', ['un amuleto', 'una diadema', 'un anillo']],
  ['interpretacion', ['un instrumento', 'una pipa', 'un anillo']],
  ['persuasion', ['un amuleto', 'una diadema', 'un anillo']],
  ['acertijos', ['una diadema', 'una pipa', 'un anillo']],
  ['juego_de_manos', ['una capa', 'unos guantes', 'un anillo']],
  ['sigilo', ['unas botas', 'una capa', 'un anillo']],
  ['viajar', ['unas botas', 'un anillo', 'un bastón']],
];

// Cualidades de las armas y armaduras famosas.
//   de: quién las hace ('elfica', 'enana', 'numenorea'; vacío = cualquiera).
//   a: 'arma', 'cuerpo' (a cuerpo), 'distancia', 'armadura', 'escudo'.  azote: pide enemigo.
export const CUALIDADES = [
  { clave: 'ajustada-antigua', etiqueta: 'Ajustada antigua', nombre: 'Ancient Close-fitting', de: ['elfica', 'enana'], a: ['armadura'], ca: 1, texto: '+1 a la CA. Mientras la llevas, cualquier crítico contra ti es un golpe normal.' },
  { clave: 'obra-antigua', etiqueta: 'Hechura ingeniosa antigua', nombre: 'Ancient Cunning-make', de: ['elfica', 'enana'], a: ['armadura'], ca: 1, texto: '+1 a la CA, la mitad de peso y sin desventaja en la fatiga.' },
  { clave: 'terrible-superior', etiqueta: 'Terrible superior', nombre: 'Superior Fell', de: ['elfica', 'numenorea'], a: ['arma'], ataque: 1, danio: 1, dadosCritico: 2, texto: '+1 al ataque y al daño. En un crítico, 2 dados más: 3 si es élfica, 4 contra su azote si es de Oesternesse.' },
  { clave: 'dolorosa-superior', etiqueta: 'Dolorosa superior', nombre: 'Superior Grievous', de: ['enana', 'numenorea'], a: ['arma'], ataque: 1, danio: 1, texto: '+1 al ataque y al daño. El daño es +2 si es enana, o +3 contra su azote si es de Oesternesse.' },
  { clave: 'afilada-superior', etiqueta: 'Afilada superior', nombre: 'Superior Keen', de: ['enana', 'elfica'], a: ['arma'], ataque: 1, danio: 1, critico: 19, texto: '+1 al ataque y al daño, y crítico con 19 o 20. Si es élfica, 18 a 20 contra su azote.' },
  { clave: 'reforzado-superior', etiqueta: 'Reforzado superior', nombre: 'Superior Reinforced', de: [], a: ['escudo'], ca: 1, texto: '+1 a la CA; +2 si es enano o élfico, +3 contra su azote si es de Oesternesse.' },
  { clave: 'dardo-mordiente', etiqueta: 'Dardo mordiente', nombre: 'Biting Dart', de: ['elfica'], a: ['distancia'], azote: true, ataque: 1, danio: 1, texto: '+1 al ataque y al daño. Su azote ataca con desventaja hasta el final de tu próximo turno.' },
  { clave: 'hendedora', etiqueta: 'Hendedora', nombre: 'Cleaving', de: [], a: ['cuerpo'], texto: 'En cada uno de tus turnos puedes hacer un ataque con ella como acción adicional.' },
  { clave: 'llama-esperanza', etiqueta: 'Llama de esperanza', nombre: 'Flame of Hope', de: ['enana'], a: ['cuerpo'], ataque: 1, danio: 1, texto: '+1 al ataque y al daño. Mientras está desenvainada, tú y las criaturas amigas a 10 pies tenéis ventaja en las salvaciones de Inteligencia, Sabiduría y Carisma.' },
  { clave: 'mata-enemigos', etiqueta: 'Mataenemigos', nombre: 'Foe-slaying', de: ['elfica', 'numenorea'], a: ['arma'], azote: true, texto: 'Contra su azote, un dado de daño más del arma; dos si es élfica.' },
  { clave: 'destello-terror', etiqueta: 'Destello de terror', nombre: 'Gleam of Terror', de: ['enana'], a: ['cuerpo'], ataque: 1, danio: 1, texto: '+1 al ataque y al daño. Como acción adicional, hasta tu próximo turno da luz tenue, que cuenta como luz del sol, en un radio igual a su alcance, y su daño es radiante.' },
  { clave: 'martilleante', etiqueta: 'Martilleante', nombre: 'Hammering', de: [], a: ['cuerpo'], ataque: 1, danio: 1, texto: '+1 al ataque y al daño. Cuando aciertas, el objetivo supera una salvación de Fuerza (CD 8 + tu competencia + tu Fuerza) o cae derribado.' },
  { clave: 'acero-hueco', etiqueta: 'Acero hueco', nombre: 'Hollow Steel', de: ['numenorea'], a: ['distancia'], texto: 'En cada uno de tus turnos puedes hacer un ataque con ella como acción adicional.' },
  { clave: 'luminiscencia', etiqueta: 'Luminiscencia', nombre: 'Luminescence', de: ['elfica'], a: ['cuerpo'], azote: true, ataque: 1, danio: 1, texto: '+1 al ataque y al daño. Si hay una criatura de su azote a 500 pies o menos, brilla con luz tenue en un radio igual a su alcance. Tú y los compañeros a 30 pies que la vean no podéis ser sorprendidos por esas criaturas y tenéis ventaja en la iniciativa.' },
  { clave: 'mithril', etiqueta: 'Armadura de mithril', nombre: 'Mithril Armour', de: ['enana'], a: ['armadura'], texto: 'Pesa la mitad y se lleva bajo la ropa normal. Su CA base es 14 + tu Destreza, y sabes llevarla si eres competente con armadura ligera.' },
  { clave: 'runas-armadura', etiqueta: 'Armadura con runas', nombre: 'Rune-scored Armour', de: ['enana'], a: ['armadura'], ca: 1, salvaciones: 1, texto: '+1 a la CA y a las salvaciones.' },
  { clave: 'runas-escudo', etiqueta: 'Escudo con runas', nombre: 'Rune-scored Shield', de: ['enana'], a: ['escudo'], ca: 1, salvaciones: 1, texto: '+1 a la CA y a las salvaciones.' },
  { clave: 'runas-arma', etiqueta: 'Arma con runas', nombre: 'Rune-scored Weapon', de: ['enana'], a: ['cuerpo'], ataque: 1, danio: 1, salvaciones: 1, texto: '+1 al ataque y al daño, y +1 a las salvaciones mientras la llevas encima.' },
  { clave: 'vuelo-recto', etiqueta: 'Vuelo recto', nombre: 'Straight Flight', de: [], a: ['distancia'], ataque: 1, danio: 1, texto: '+1 al ataque y al daño. Ignora toda cobertura salvo la total, y no tienes desventaja a distancia larga.' },
];
export const CUALIDAD_POR_CLAVE = Object.fromEntries(CUALIDADES.map((c) => [c.clave, c]));

export const AZOTES = {
  elfica: { n: 1, de: ['orcos', 'lobos', 'arañas'] },
  numenorea: { n: 2, de: ['orcos', 'trols', 'lobos', 'hombres malvados', 'no muertos'] },
};

export const MALDICIONES = [
  ['Flaqueza', 'Weakness', 'Sufres el peor defecto de tu camino de la Sombra. Es temporal y no cuenta para sucumbir.'],
  ['Oscurece', 'Darken', 'Cuando el objeto queda a la vista, en 30 pies la luz brillante pasa a tenue, y la tenue, a oscuridad completa.'],
  ['Perseguido', 'Hunted', 'Un tipo de enemigo (orcos, hombres malvados, el Enemigo) lo percibe cuando se acerca. En los viajes, los sucesos pueden girar en torno a esta caza.'],
  ['Mala suerte', 'Ill-luck', 'Cuando sacas un 20 en un ataque, una prueba o una salvación, vuelves a tirar el dado y usas lo nuevo.'],
  ['Mal agüero', 'Ill-omen', 'En un concilio, la CD de todas las pruebas de quien lo lleva sube 5.'],
  ['Malicia', 'Malice', 'Desventaja en todas las salvaciones.'],
  ['Con dueño', 'Owned', 'Es de otra criatura, o la hizo ella, y puede que quiera volver a sus manos. Delante de su dueño no sirve de nada.'],
  ['Mancha de la Sombra', 'Shadow Taint', 'Mientras lo lleves, tu Sombra sube 1 si tiene una bendición y 2 si tiene dos. En un arma o armadura famosa, 1 más el número de recompensas encantadas. No se cura hasta romper la maldición.'],
  ['Debilita', 'Weakening', 'Una característica, la que elija quien dirige, baja 2 hasta romper la maldición.'],
];

// Los nombres de arma que pone de ejemplo el manual (página 79). Los enanos no dicen el
// nombre de las suyas: se conocen por su dueño, como el Hacha de Durin.
export const NOMBRES_FAMOSOS = [
  ['Hiendeorcos', 'Orccleaver'],
  ['Martillo de Enemigos', 'Foe-hammer'],
  ['Amiga de la Batalla', 'Battle-friend'],
  ['Punta de Nieve', 'Snow Point'],
  ['Estrella Fría', 'Cold Star'],
];
