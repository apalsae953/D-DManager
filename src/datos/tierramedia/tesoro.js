// Tesoros, objetos con bendición y armas famosas. Tablas y cifras del manual.

export const TESOROS = [
  { clave: 'menor', etiqueta: 'Tesoro menor', nombre: 'Lesser Hoard', oro: '4d8', tiradas: 1, codicia: 10 },
  { clave: 'mayor', etiqueta: 'Tesoro mayor', nombre: 'Greater Hoard', oro: '6d10', tiradas: 2, codicia: 15 },
  { clave: 'maravilloso', etiqueta: 'Tesoro maravilloso', nombre: 'Marvellous Hoard', oro: '8d12', tiradas: 3, codicia: 20 },
];

export const FORMAS = ['una joya', 'un broche', 'un collar', 'una diadema', 'un brazalete', 'un anillo'];
export const MATERIALES = ['perlas', 'zafiros', 'rubíes', 'amatistas', 'cristal blanco', 'esmeraldas'];
export const ARTESANIAS = [
  ['de Oesternesse', 'numenorea'],
  ['élfica de Eregion', 'elfica'],
  ['enana de Khazad-dûm', 'enana'],
  ['enana de Erebor', 'enana'],
  ['enana de Beleriand', 'enana'],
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
  { clave: 'ajustada-antigua', etiqueta: 'Ajustada antigua', nombre: 'Ancient Close-fitting', de: ['elfica', 'enana'], a: ['armadura'], ca: 1, texto: '+1 a la CA. Los críticos contra ti son golpes normales.' },
  { clave: 'obra-antigua', etiqueta: 'Obra maestra antigua', nombre: 'Ancient Cunning-make', de: ['elfica', 'enana'], a: ['armadura'], ca: 1, texto: '+1 a la CA, la mitad de peso y sin desventaja en la fatiga.' },
  { clave: 'terrible-superior', etiqueta: 'Terrible superior', nombre: 'Superior Fell', de: ['elfica', 'numenorea'], a: ['arma'], ataque: 1, danio: 1, dadosCritico: 2, texto: '+1 al ataque y al daño. En un crítico, 2 dados más: 3 si es élfica, 4 contra su azote si es de Oesternesse.' },
  { clave: 'dolorosa-superior', etiqueta: 'Dolorosa superior', nombre: 'Superior Grievous', de: ['enana', 'numenorea'], a: ['arma'], ataque: 1, danio: 1, texto: '+1 al ataque y al daño. El daño es +2 si es enana, o +3 contra su azote si es de Oesternesse.' },
  { clave: 'afilada-superior', etiqueta: 'Afilada superior', nombre: 'Superior Keen', de: ['enana', 'elfica'], a: ['arma'], ataque: 1, danio: 1, critico: 19, texto: '+1 al ataque y al daño, y crítico con 19 o 20. Si es élfica, 18 a 20 contra su azote.' },
  { clave: 'reforzado-superior', etiqueta: 'Reforzado superior', nombre: 'Superior Reinforced', de: [], a: ['escudo'], ca: 1, texto: '+1 a la CA; +2 si es enano o élfico, +3 contra su azote si es de Oesternesse.' },
  { clave: 'dardo-mordiente', etiqueta: 'Dardo mordiente', nombre: 'Biting Dart', de: ['elfica'], a: ['distancia'], azote: true, ataque: 1, danio: 1, texto: '+1 al ataque y al daño. Su azote ataca con desventaja hasta el final de tu próximo turno.' },
  { clave: 'hendedora', etiqueta: 'Hendedora', nombre: 'Cleaving', de: [], a: ['cuerpo'], texto: 'Ataca con ella como acción adicional.' },
  { clave: 'llama-esperanza', etiqueta: 'Llama de esperanza', nombre: 'Flame of Hope', de: ['enana'], a: ['cuerpo'], ataque: 1, danio: 1, texto: '+1 al ataque y al daño. A 10 pies, los tuyos tienen ventaja en salvaciones de Inteligencia, Sabiduría y Carisma.' },
  { clave: 'mata-enemigos', etiqueta: 'Mataenemigos', nombre: 'Foe-slaying', de: ['elfica', 'numenorea'], a: ['arma'], azote: true, texto: 'Contra su azote, un dado de daño más del arma; dos si es élfica.' },
  { clave: 'destello-terror', etiqueta: 'Destello de terror', nombre: 'Gleam of Terror', de: ['enana'], a: ['cuerpo'], ataque: 1, danio: 1, texto: '+1 al ataque y al daño. Como acción adicional, brilla como el sol y hace daño radiante.' },
  { clave: 'martilleante', etiqueta: 'Martilleante', nombre: 'Hammering', de: [], a: ['cuerpo'], ataque: 1, danio: 1, texto: '+1 al ataque y al daño. Al acertar, salva con Fuerza (CD 8 + competencia + tu Fuerza) o cae derribado.' },
  { clave: 'acero-hueco', etiqueta: 'Acero hueco', nombre: 'Hollow Steel', de: ['numenorea'], a: ['distancia'], texto: 'Dispara con ella como acción adicional.' },
  { clave: 'luminiscencia', etiqueta: 'Luminiscencia', nombre: 'Luminescence', de: ['elfica'], a: ['cuerpo'], azote: true, ataque: 1, danio: 1, texto: '+1 al ataque y al daño. Brilla si su azote está a 500 pies; entonces no os sorprende y tenéis ventaja en la iniciativa.' },
  { clave: 'mithril', etiqueta: 'Armadura de mithril', nombre: 'Mithril Armour', de: ['enana'], a: ['armadura'], texto: 'Camisa de malla que pesa la mitad, va bajo la ropa y da CA 14 + Destreza a quien lleve armadura ligera.' },
  { clave: 'runas-armadura', etiqueta: 'Armadura con runas', nombre: 'Rune-scored Armour', de: ['enana'], a: ['armadura'], ca: 1, salvaciones: 1, texto: '+1 a la CA y a las salvaciones.' },
  { clave: 'runas-escudo', etiqueta: 'Escudo con runas', nombre: 'Rune-scored Shield', de: ['enana'], a: ['escudo'], ca: 1, salvaciones: 1, texto: '+1 a la CA y a las salvaciones.' },
  { clave: 'runas-arma', etiqueta: 'Arma con runas', nombre: 'Rune-scored Weapon', de: ['enana'], a: ['cuerpo'], ataque: 1, danio: 1, salvaciones: 1, texto: '+1 al ataque, al daño y a las salvaciones.' },
  { clave: 'vuelo-recto', etiqueta: 'Vuelo recto', nombre: 'Straight Flight', de: [], a: ['distancia'], ataque: 1, danio: 1, texto: '+1 al ataque y al daño. No le importan la cobertura (salvo la total) ni la distancia larga.' },
];
export const CUALIDAD_POR_CLAVE = Object.fromEntries(CUALIDADES.map((c) => [c.clave, c]));

export const AZOTES = {
  elfica: { n: 1, de: ['orcos', 'lobos', 'arañas'] },
  numenorea: { n: 2, de: ['orcos', 'trols', 'lobos', 'hombres malvados', 'no muertos'] },
};

export const MALDICIONES = [
  ['Flaqueza', 'Weakness', 'Muestras el último defecto de tu camino de la Sombra.'],
  ['Oscurece', 'Darken', 'Las luces se apagan a 30 pies.'],
  ['Perseguido', 'Hunted', 'Algo sabe siempre dónde estás.'],
  ['Mala suerte', 'Ill-luck', 'Repite los 20 naturales.'],
  ['Mal agüero', 'Ill-omen', '+5 a las CD de los concilios.'],
  ['Malicia', 'Malice', 'Desventaja en todas las salvaciones.'],
  ['Con dueño', 'Owned', 'No sirve ante quien fue su dueño.'],
  ['Mancha de la Sombra', 'Shadow Taint', 'Ganas Sombra que no se va mientras lo tengas.'],
  ['Debilita', 'Weakening', '−2 a una característica.'],
];

// Nombres para las piezas famosas. Son de esta web.
export const NOMBRES_FAMOSOS = {
  elfica: ['Aldamir', 'Celegaur', 'Fanhith', 'Lachril', 'Nimloth', 'Ringalad', 'Silivrin', 'Thinros'],
  enana: ['Bragdur', 'Durkhand', 'Grimfeld', 'Kheledun', 'Narvidur', 'Thrakgrim', 'Undrak', 'Vetaviva'],
  numenorea: ['Arandacil', 'Elendacil', 'Guardacosta', 'Mirdacil', 'Rómendil', 'Tarandacil', 'Última Marea', 'Vandil'],
};
