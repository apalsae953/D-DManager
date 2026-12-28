import { COLABORACION, COLABORACIONES } from '../datos/bichopedia/colaboraciones.js';
import { calcularDificultadEncuentro } from '../motor/calculadoraEncuentros.js';
import { PX_POR_NIVEL_DESAFIO } from '../motor/datos/tablasEncuentro.js';
import { normalizar } from './busqueda.js';
import { fichaCompacta } from './fichaCompacta.js';

// La Bichopedia: todas las criaturas en un solo catálogo, cada una con su procedencia.
//
// Un cromo es el resumen que se ve en el álbum: { id, nombre, original, colab, silueta,
// tipo, tamano, nd, ca, pv, des, chiste, consejo, ficha, enlace }. La criatura entera se
// pide con `fichaDe(cromo)`: así las del reglamento no se descargan hasta que se abren.

// Cuánto de oficial tiene la ficha. Se ve siempre, para que nadie se lleve a engaño.
export const PROCEDENCIAS = {
  oficial: { etiqueta: 'Cifras oficiales', texto: 'Las cifras son las de la ficha oficial, que se publicó gratis. Los textos los hemos escrito nosotros.' },
  abierta: { etiqueta: 'Ficha completa', texto: 'Tiene licencia abierta, así que está la ficha entera.' },
  casa: { etiqueta: 'Versión de la casa', texto: 'La fuerza, el tipo y el tamaño son los oficiales. Las demás cifras y los ataques son nuestros: la ficha original está en su libro.' },
  libre: { etiqueta: 'Versión libre', texto: 'Todo es adaptación nuestra, también la fuerza. Úsala como orientación.' },
  mundo: { etiqueta: 'De otro modo', texto: 'Viene de otro modo de esta web y se juega igual en D&D.' },
  propia: { etiqueta: 'De vuestra mesa', texto: 'La creó alguien en esta web.' },
};

// Por fuerza, con un nombre que se entienda sin saber qué es el desafío.
export const TRAMOS = [
  { clave: 'merienda', etiqueta: 'Merienda', texto: 'Desafío hasta ¼. Se ganan solas.', hasta: 0.25 },
  { clave: 'cosquillas', etiqueta: 'Hacen cosquillas', texto: 'Desafío ½ a 2. Para empezar a jugar.', hasta: 2 },
  { clave: 'guerra', etiqueta: 'Dan guerra', texto: 'Desafío 3 a 6. Alguien va a gastar pociones.', hasta: 6 },
  { clave: 'serias', etiqueta: 'Van en serio', texto: 'Desafío 7 a 12. Haced un plan. Uno.', hasta: 12 },
  { clave: 'testamento', etiqueta: 'Haced testamento', texto: 'Desafío 13 a 19. Dejad las mascotas con alguien.', hasta: 19 },
  { clave: 'fichas', etiqueta: 'Fichas nuevas, por favor', texto: 'Desafío 20 o más. Ha sido un placer.', hasta: Infinity },
];
export const tramoDe = (nd) => TRAMOS.find((t) => nd <= t.hasta);

const TAMANOS = ['Diminuto', 'Pequeño', 'Mediano', 'Grande', 'Enorme', 'Gargantuesco'];

const enSlug = (texto) => normalizar(texto).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const idDe = (colab, texto) => `${colab}:${enSlug(texto)}`;

const resumenDe = (m) => ({ tipo: m.tipo, tamano: m.tamano, nd: m.nivel_desafio, px: m.px, ca: m.clase_armadura.valor, pv: m.puntos_vida.promedio, des: m.caracteristicas.des });

// --- Escritas a mano (colaboraciones y comunidad) -----------------------------------

function deFila(colab, [original, nombre, silueta, car, ataques, rasgos, chiste, consejo, mas = {}], listado) {
  const [nd, tipo, tam, al, pagina] = listado[original] || [];
  const base = { nd: mas.nd ?? nd, tipo: mas.tipo || tipo, tam: mas.tam || tam, al: mas.al || al };
  const monstruo = fichaCompacta({ nombre, base, car, ataques, rasgos, mas });
  return {
    id: idDe(colab, original),
    colab,
    nombre,
    original,
    silueta,
    chiste,
    consejo,
    ficha: mas.ficha || (listado[original] && !COLABORACION[colab].orientativo ? 'casa' : 'libre'),
    enlace: mas.enlace || (pagina ? `https://www.dndbeyond.com/monsters/${pagina}` : COLABORACION[colab].lista),
    origen: mas.origen,
    nota: mas.nota,
    monstruo,
    ...resumenDe(monstruo),
  };
}

const deTabla = (tabla, listado) => Object.entries(tabla).flatMap(([colab, filas]) => filas.map((f) => deFila(colab, f, listado)));

function deKobold([original, nombre, silueta, propios, rasgos, chiste, consejo], cifras) {
  const { ataques, car, nd, tipo, tam, al, pagina, ...mas } = cifras[original];
  // «Ataque múltiple» va el primero y las acciones especiales, tras los ataques.
  const [multiple, demas] = [propios.filter((a) => a.startsWith('*Ataque múltiple')), propios.filter((a) => !a.startsWith('*Ataque múltiple'))];
  const monstruo = fichaCompacta({ nombre, base: { nd, tipo, tam, al }, car, ataques: [...multiple, ...ataques, ...demas], rasgos, mas: { ...mas, exacta: true, sinMultiple: true } });
  return {
    id: idDe('kobold', original), colab: 'kobold', nombre, original, silueta, chiste, consejo, ficha: 'abierta', enlace: `https://open5e.com/monsters/${pagina}`, monstruo,
    origen: pagina.startsWith('tob') ? 'Tome of Beasts, © 2016 Open Design. Licencia abierta OGL 1.0a.' : 'Creature Codex, © 2018 Open Design. Licencia abierta OGL 1.0a.',
    ...resumenDe(monstruo),
  };
}

// --- Las de siempre ------------------------------------------------------------------

function deSrd([capitulo, nombre, tipo, tamano, nd, ca, pv, des], capitulos, ingles, { SILUETAS_CLASICAS, SILUETA_DE_TIPO, CHISTES_CLASICOS, FRASES_DE_TIPO }) {
  const frases = FRASES_DE_TIPO[tipo];
  const [chiste, consejo] = CHISTES_CLASICOS[nombre] || frases[nombre.length % frases.length];
  return {
    id: idDe('clasico', nombre), colab: 'clasico', nombre, original: ingles[nombre], silueta: SILUETAS_CLASICAS.find(([que]) => que.test(nombre))?.[1] || SILUETA_DE_TIPO[tipo],
    chiste, consejo, ficha: 'abierta', enlace: COLABORACION.clasico.lista, capitulo: capitulos[capitulo], tipo, tamano, nd, px: PX_POR_NIVEL_DESAFIO[nd] || 0, ca, pv, des,
    origen: `Del documento de referencia de ${capitulos[capitulo].slice(0, 4)}, © Wizards of the Coast. Licencia CC BY 4.0.`,
  };
}

// --- Otros modos ----------------------------------------------------------------------

const CARACTERISTICAS = ['fue', 'des', 'con', 'int', 'sab', 'car'];
const COMO_CLAVE = { fuerza: 'fue', destreza: 'des', constitucion: 'con', inteligencia: 'int', sabiduria: 'sab', carisma: 'car' };
const enCar = (lista) => Object.fromEntries(lista.map((v, i) => [CARACTERISTICAS[i], v]));
// «Fuerza +5, Sigilo +4» → { fue: 5, sigilo: 4 }.
const enPares = (texto = '') =>
  Object.fromEntries([...texto.matchAll(/([\p{L} ]+?) ([+−-]\d+)/gu)].map(([, que, n]) => {
    const clave = normalizar(que.trim());
    return [COMO_CLAVE[clave] || clave.replace(/ /g, '_'), Number(n.replace('−', '-'))];
  }));
// «0 pies, volar 30 (flota)» → { caminar: 0, 'volar (flota)': 30 }.
const enVelocidad = (texto) =>
  Object.fromEntries(texto.split(', ').map((parte) => {
    const [, modo, pies, nota] = /^(\D*?)\s*(\d+)(?: pies)?\s*(.*)$/.exec(parte);
    return [[modo || 'caminar', nota].filter(Boolean).join(' '), Number(pies)];
  }));
const enLista = (texto = '') => texto.split(/; |, | y /).filter(Boolean);
const enNumero = (desafio) => {
  const [a, b = 1] = String(desafio).split('/').map(Number);
  return a / b;
};
const capacidades = (lista = []) => lista.map((r) => ({ nombre: r.etiqueta, descripcion: r.texto }));
const mayuscula = (texto) => texto[0].toUpperCase() + texto.slice(1);

const TIPOS_JUJUTSU = [[/constructo/i, 'constructo'], [/muertos? vivientes?/i, 'no-muerto']];
const SILUETAS_JUJUTSU = {
  'fly-head': 'fly', 'bag-eye-curse': 'eyeball', 'viral-flu': 'virus', 'fly-head-swarm': 'fly', 'look-behind': 'spectre', cruller: 'worm-mouth', mannequin: 'voodoo-doll', 'forgotten-patient': 'shambling-zombie', strangler: 'grab',
  'sleepless-mote': 'sleepy', 'coughing-wreck': 'vomiting', 'swelling-fever': 'gooey-daemon', 'inventory-curse': 'swap-bag', 'quadruped-curse': 'beast-eye', 'roppongi-curse': 'oni', 'kuchisake-onna': 'scissors', 'hell-hound': 'direwolf',
  'rainbow-dragon': 'dragon-spiral', 'finger-bearer': 'severed-hand', 'small-pox-deity': 'coffin',
};

function deJujutsu({ clave, nombre: original, etiqueta, grado, ficha: f }) {
  const [, quien, alineamiento] = /^(.*), ([^,]+)$/.exec(f.tipo);
  const nd = enNumero(f.desafio);
  const monstruo = {
    nombre: etiqueta,
    tipo: TIPOS_JUJUTSU.find(([que]) => que.test(quien))?.[1] || 'monstruosidad',
    subtipo: /\((.*)\)/.exec(quien)?.[1] || '',
    tamano: TAMANOS.find((t) => quien.includes(t)) || 'Mediano',
    alineamiento: mayuscula(alineamiento),
    clase_armadura: { valor: f.ca, notas: f.notaCa || '' },
    puntos_vida: { promedio: f.pv, formula: f.formulaPv },
    velocidad: enVelocidad(f.velocidad),
    caracteristicas: enCar(f.car),
    salvaciones: enPares(f.salvaciones),
    habilidades: enPares(f.habilidades),
    vulnerabilidades_dano: enLista(f.vulnerabilidades),
    resistencias_dano: enLista(f.resistencias),
    inmunidades_dano: f.inmunidades ? [f.inmunidades] : [],
    inmunidades_condicion: enLista(f.inmunidadesEstado),
    sentidos: f.sentidos,
    idiomas: '—',
    nivel_desafio: nd,
    px: PX_POR_NIVEL_DESAFIO[nd] || 0,
    habilidades_especiales: capacidades(f.rasgos),
    acciones: [...capacidades(f.acciones), ...capacidades(f.accionesAdicionales).map((a) => ({ ...a, nombre: `${a.nombre} (acción adicional)` }))],
    reacciones: capacidades(f.reacciones),
    acciones_legendarias: capacidades(f.accionesLegendarias),
  };
  const especial = grado === 'grado-especial';
  return {
    id: idDe('jujutsu', clave), colab: 'jujutsu', nombre: etiqueta, original, silueta: SILUETAS_JUJUTSU[clave] || 'cursed-star', ficha: 'mundo', monstruo,
    chiste: especial ? 'Grado especial. Traducido: corred.' : nd < 1 ? 'La maldición de andar por casa.' : 'Se alimenta de malos rollos. En vuestra mesa va a engordar.',
    consejo: especial ? 'Que solo la vea quien pueda ver maldiciones. Los demás ven el agujero.' : 'En D&D funciona como no muerto: solo la ve quien ve lo invisible, si te apetece ser malo.',
    ...resumenDe(monstruo),
  };
}

const SILUETAS_TM = { hombres: 'bandit', orcos: 'orc-head', trols: 'troll', 'no-muertos': 'spectre', lobos: 'wolf-head', nombrados: 'cowled' };
const TIPOS_TM = { hombres: 'humanoide', orcos: 'humanoide', trols: 'gigante', 'no-muertos': 'no-muerto', lobos: 'bestia', nombrados: 'humanoide' };
const NOMBRADOS_TM = { 'El Rey Tumulario': ['no-muerto', 'crowned-skull'], 'La dama Elwen': ['no-muerto', 'ghost'], Búrzgul: ['humanoide', 'orc-head'] };
const FRASES_TM = {
  hombres: ['Trabaja para Sauron. Dice que es solo temporal.', 'Que se le pueda convencer. Por dinero vino y por dinero se va.'],
  orcos: ['Se queja de la comida, del jefe y de ti. En ese orden.', 'Que discutan entre ellos. Es la mejor arma de los héroes.'],
  trols: ['Discute si asaros, hervirlos o aplastarlos. Aprovechad.', 'Alarga la discusión hasta que amanezca. Quien haya leído, sonreirá.'],
  'no-muertos': ['Hace frío. Mucho. Y alguien canta bajito.', 'Apaga las antorchas una a una, sin comentar nada.'],
  lobos: ['Aúlla en ronda, como un coro. Un coro con hambre.', 'Fuego y espalda con espalda. Que la leña no llegue hasta el alba.'],
  nombrados: ['Tiene nombre propio. Eso nunca es buena señal.', 'Se merece una escena antes del combate. O en lugar de él.'],
};

function deTierraMedia(a, rasgosDeCriatura) {
  const [tipo, silueta] = NOMBRADOS_TM[a.etiqueta] || [TIPOS_TM[a.grupo], SILUETAS_TM[a.grupo]];
  const nd = enNumero(a.desafio);
  const ataques = a.ataques.map(([nombre, bono, dano, clase, alcance, extra]) => ({ nombre, descripcion: `Ataque: +${bono} a impactar, alcance ${alcance}. Impacto: ${dano} de daño ${clase}.${extra ? ` ${mayuscula(extra)}.` : ''}` }));
  const extras = (a.acciones || []).map(([nombre, descripcion]) => ({ nombre, descripcion }));
  const esReaccion = (x) => x.descripcion.startsWith('Reacción');
  const monstruo = {
    nombre: a.etiqueta, tipo, subtipo: '', tamano: a.tamano, alineamiento: a.grupo === 'nombrados' ? 'Cualquier alineamiento' : 'Malvado',
    clase_armadura: { valor: a.ca, notas: '' },
    puntos_vida: { promedio: a.vida, formula: a.dados },
    velocidad: enVelocidad(a.velocidad),
    caracteristicas: enCar(a.car),
    salvaciones: enPares(a.salvaciones),
    habilidades: enPares(a.habilidades),
    vulnerabilidades_dano: enLista(a.vulnerabilidades),
    resistencias_dano: a.resistencias ? a.resistencias.split('; ') : [],
    inmunidades_dano: enLista(a.inmunidades),
    inmunidades_condicion: enLista(a.estados),
    sentidos: [a.sentidos, `percepción pasiva ${a.percepcion}`].filter(Boolean).join(', '),
    idiomas: ['lobos', 'no-muertos'].includes(a.grupo) ? '—' : 'los de su pueblo',
    nivel_desafio: nd,
    px: a.px,
    habilidades_especiales: rasgosDeCriatura(a).map((r) => ({ nombre: r.etiqueta, descripcion: r.texto })),
    acciones: [...(a.golpes > 1 ? [{ nombre: 'Ataque múltiple', descripcion: `Hace ${a.golpes === 2 ? 'dos' : 'tres'} ataques.` }] : []), ...ataques, ...extras.filter((x) => !esReaccion(x))],
    reacciones: extras.filter(esReaccion),
    acciones_legendarias: [],
  };
  const [chiste, consejo] = FRASES_TM[a.grupo];
  return { id: idDe('tierramedia', a.clave), colab: 'tierramedia', nombre: a.etiqueta, original: a.nombre, silueta, chiste, consejo, ficha: 'mundo', monstruo, ...resumenDe(monstruo) };
}

// --- Las de la mesa --------------------------------------------------------------------

// Las que ha creado la gente en esta web (`useBestiario`), sin las del reglamento.
export function cromosDeMesa(monstruos, siluetaDeTipo = {}) {
  return monstruos.filter((m) => m.propietario_id && !m.es_srd).map((m) => {
    const numero = (dato, campo, si) => Number(dato && typeof dato === 'object' ? dato[campo] : dato) || si;
    return {
      id: m.id, colab: 'propias', nombre: m.nombre, silueta: siluetaDeTipo[normalizar(m.tipo || '').replace(/\s+/g, '-')] || 'paw-print',
      chiste: 'Hecha en casa. La garantía la pone quien la creó.', consejo: 'Pruébala antes con un guardia al que nadie quiera.',
      ficha: 'propia', monstruo: m, tipo: m.tipo, tamano: m.tamano, nd: Number(m.nivel_desafio) || 0, px: Number(m.px) || 0,
      ca: numero(m.clase_armadura, 'valor', 10), pv: numero(m.puntos_vida, 'promedio', 1), des: m.caracteristicas?.des ?? 10,
    };
  });
}

// --- El catálogo ------------------------------------------------------------------------

let catalogo = null;
export function cargarCatalogo() {
  catalogo ??= Promise.all([
    import('../datos/bichopedia/oficiales.js'),
    import('../datos/bichopedia/exactas.js'),
    import('../datos/bichopedia/comunidad.js'),
    import('../datos/bichopedia/listado.js'),
    import('../datos/bichopedia/kobold.js'),
    import('../datos/bichopedia/koboldCifras.js'),
    import('../datos/bichopedia/indiceSrd.js'),
    import('../datos/bichopedia/inglesSrd.js'),
    import('../datos/bichopedia/clasicos.js'),
    import('../datos/jujutsu/maldiciones.js'),
    import('../datos/tierramedia/adversarios.js'),
    import('../tierramedia/motor/criaturas.js'),
  ]).then(([{ OFICIALES }, { EXACTAS }, { COMUNIDAD }, { LISTADO }, { KOBOLD }, { KOBOLD_CIFRAS }, { CAPITULOS, INDICE_SRD }, { INGLES_SRD }, clasicos, { MALDICIONES_COMPENDIO }, { ADVERSARIOS }, { rasgosDeCriatura }]) => {
    const cromos = [
      ...deTabla(EXACTAS, LISTADO),
      ...deTabla(OFICIALES, LISTADO),
      ...INDICE_SRD.map((c) => deSrd(c, CAPITULOS, INGLES_SRD, clasicos)),
      ...KOBOLD.map((k) => deKobold(k, KOBOLD_CIFRAS)),
      ...deTabla(COMUNIDAD, {}),
      ...MALDICIONES_COMPENDIO.map(deJujutsu),
      ...ADVERSARIOS.map((a) => deTierraMedia(a, rasgosDeCriatura)),
    ];
    return { cromos, porId: new Map(cromos.map((c) => [c.id, c])), siluetaDeTipo: clasicos.SILUETA_DE_TIPO };
  });
  catalogo.catch(() => (catalogo = null));
  return catalogo;
}

// El documento en español mide en metros y el resto de la Bichopedia, en pies:
// «alcance 24/96 m» → «alcance 80/320 pies».
const aPies = (metros) => Math.round(Number(metros.replace(',', '.')) / 0.3);
export const enPies = (texto) =>
  typeof texto === 'string' ? texto.replace(/(\d+(?:,\d+)?)(?:\/(\d+(?:,\d+)?))? (?:m|metros?)(?![\wáéíóúñ²³])/g, (_, a, b) => `${aPies(a)}${b ? `/${aPies(b)}` : ''} pies`) : texto;
const todoEnPies = (dato) => {
  if (Array.isArray(dato)) return dato.map(todoEnPies);
  if (dato && typeof dato === 'object') return Object.fromEntries(Object.entries(dato).map(([k, v]) => [k, todoEnPies(v)]));
  return enPies(dato);
};

// La criatura entera de un cromo, con la misma forma que las del bestiario.
export async function fichaDe(cromo, leerCapitulo) {
  if (cromo.monstruo) return { ...cromo.monstruo, id: cromo.id };
  const [nodos, { criaturaDeNorma, esCriatura }] = await Promise.all([leerCapitulo(cromo.capitulo), import('./criaturaNormas.js')]);
  const nodo = nodos.find((n) => esCriatura(n) && n.t === cromo.nombre);
  if (!nodo) throw new Error(`No está ${cromo.nombre} en ${cromo.capitulo}`);
  return { ...todoEnPies(criaturaDeNorma(nodo)), id: cromo.id };
}

// --- ¿Podemos con él? -------------------------------------------------------------------

// Lo que da la calculadora de encuentros, dicho en cristiano.
export const VEREDICTOS = {
  trivial: { etiqueta: 'Pan comido', texto: 'No merece ni sacar los dados.' },
  facil: { etiqueta: 'Coser y cantar', texto: 'Un susto, dos golpes y a seguir.' },
  medio: { etiqueta: 'Pelea justa', texto: 'Costará pociones, pero salís todos.' },
  dificil: { etiqueta: 'Va a doler', texto: 'Alguien acaba en el suelo. Que no sea quien cura.' },
  mortal: { etiqueta: 'Id eligiendo la música del funeral', texto: 'Puede morir alguien. O todos. Correr también es un plan.' },
};
const GRAVEDAD = Object.keys(VEREDICTOS);
const TOPE_CUANTOS = 20;

export const comoDeDuro = ({ px, heroes, nivel, cuantos = 1 }) =>
  calcularDificultadEncuentro({ nivelesJugadores: Array(Math.max(1, heroes)).fill(nivel), monstruos: [{ px, cantidad: cuantos }] }).dificultad;

// Cómo sacar una pelea justa: { cuantos } iguales o, si uno solo ya es demasiado, a qué
// { nivel } lo sería. Null si con él no hay manera.
export function peleaJusta({ px, heroes, nivel }) {
  const llega = (datos) => GRAVEDAD.indexOf(comoDeDuro({ px, heroes, nivel, ...datos }));
  const justa = GRAVEDAD.indexOf('medio');
  if (llega({}) > justa) {
    for (let n = nivel + 1; n <= 20; n += 1) if (llega({ nivel: n }) <= justa) return { nivel: n };
    return null;
  }
  for (let n = TOPE_CUANTOS; n >= 1; n -= 1) if (llega({ cuantos: n }) === justa) return { cuantos: n };
  return null;
}

// --- Buscar y ordenar -------------------------------------------------------------------

export const ORDENES = [
  { clave: 'colab', etiqueta: 'Colaboración' },
  { clave: 'fuerza', etiqueta: 'Fuerza: de menos a más' },
  { clave: 'fuerza-desc', etiqueta: 'Fuerza: de más a menos' },
  { clave: 'tipo', etiqueta: 'Tipo de bicho' },
  { clave: 'tamano', etiqueta: 'Tamaño' },
  { clave: 'nombre', etiqueta: 'Nombre' },
];

export function filtrarCromos(cromos, { texto: buscado = '', grupo = '', colab = '', tipo = '', tramo = '' }) {
  const palabras = normalizar(buscado).split(/\s+/).filter(Boolean);
  return cromos.filter((c) => {
    if (colab ? c.colab !== colab : grupo && COLABORACION[c.colab].grupo !== grupo) return false;
    if (tipo && c.tipo !== tipo) return false;
    if (tramo && tramoDe(c.nd).clave !== tramo) return false;
    if (!palabras.length) return true;
    const donde = normalizar(`${c.nombre} ${c.original || ''} ${c.tipo} ${COLABORACION[c.colab].nombre}`);
    return palabras.every((p) => donde.includes(p));
  });
}

const porNombre = (a, b) => a.nombre.localeCompare(b.nombre, 'es');
const posicion = Object.fromEntries(COLABORACIONES.map((c, i) => [c.clave, i]));

// Los cromos en grupos con su cabecera: { clave, etiqueta, texto, cromos }.
export function agrupar(cromos, orden, etiquetaTipo = (t) => t) {
  const COMO = {
    colab: [(a, b) => posicion[a.colab] - posicion[b.colab] || a.nd - b.nd || porNombre(a, b), (c) => ({ clave: c.colab, etiqueta: COLABORACION[c.colab].nombre, texto: COLABORACION[c.colab].texto })],
    fuerza: [(a, b) => a.nd - b.nd || porNombre(a, b), (c) => tramoDe(c.nd)],
    'fuerza-desc': [(a, b) => b.nd - a.nd || porNombre(a, b), (c) => tramoDe(c.nd)],
    tipo: [(a, b) => etiquetaTipo(a.tipo).localeCompare(etiquetaTipo(b.tipo), 'es') || a.nd - b.nd || porNombre(a, b), (c) => ({ clave: etiquetaTipo(c.tipo), etiqueta: etiquetaTipo(c.tipo) })],
    tamano: [(a, b) => TAMANOS.indexOf(a.tamano) - TAMANOS.indexOf(b.tamano) || a.nd - b.nd || porNombre(a, b), (c) => ({ clave: c.tamano, etiqueta: c.tamano })],
    nombre: [porNombre, (c) => ({ clave: normalizar(c.nombre)[0].toUpperCase(), etiqueta: normalizar(c.nombre)[0].toUpperCase() })],
  };
  const [comparar, cabecera] = COMO[orden] || COMO.colab;
  const grupos = [];
  [...cromos].sort(comparar).forEach((c) => {
    const { clave, etiqueta, texto: sobre } = cabecera(c);
    if (grupos.at(-1)?.clave !== clave) grupos.push({ clave, etiqueta, texto: sobre, cromos: [] });
    grupos.at(-1).cromos.push(c);
  });
  return grupos;
}
