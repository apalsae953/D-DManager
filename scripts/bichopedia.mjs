// Prepara lo que la Bichopedia no lleva escrito a mano:
//
//   node scripts/bichopedia.mjs              → src/datos/bichopedia/indiceSrd.js, el índice
//                                              de las criaturas de public/normas
//   node scripts/bichopedia.mjs --ingles     → inglesSrd.js, su nombre en inglés (de
//                                              api.open5e.com, emparejado por las cifras)
//   node scripts/bichopedia.mjs --kobold     → koboldCifras.js y la licencia (de api.open5e.com)
//   node scripts/bichopedia.mjs --siluetas   → public/bichopedia/siluetas.svg, con las de
//                                              game-icons.net (CC BY 3.0) y las nuestras
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { criaturaDeNorma, esCriatura } from '../src/dominio/criaturaNormas.js';

const DATOS = 'src/datos/bichopedia';
const HECHO = '// Lo escribe scripts/bichopedia.mjs: no se cambia a mano.\n';
const pide = (clave) => process.argv.includes(clave);
const guardar = (ruta, texto) => {
  writeFileSync(ruta, texto);
  console.log(ruta, `${Math.round(texto.length / 1024)} KB`);
};

// --- Las de siempre -------------------------------------------------------------

// Del documento de 2014 solo van las que el de 2024 ya no trae.
const SOLO_2014 = ['Orco', 'Duergar', 'Elfo, drow', 'Gnomo de las profundidades (svirfneblin)', 'Hombre lagarto', 'Androesfinge', 'Ginoesfinge'];
const CAPITULOS = ['2024/monstruos-de-la-a-a-la-z', '2024/animales', '2014/monstruos'];

const indice = CAPITULOS.flatMap((ruta, i) =>
  JSON.parse(readFileSync(`public/normas/${ruta}.json`, 'utf8'))
    .filter(esCriatura)
    .filter((nodo) => !ruta.startsWith('2014') || SOLO_2014.includes(nodo.t))
    .map(criaturaDeNorma)
    .map((c) => [i, c.nombre, c.tipo, c.tamano, c.nivel_desafio, c.clase_armadura.valor, c.puntos_vida.promedio, c.caracteristicas.des])
);
guardar(
  `${DATOS}/indiceSrd.js`,
  `${HECHO}// [capítulo, nombre, tipo, tamaño, desafío, clase de armadura, puntos de vida, destreza]\nexport const CAPITULOS = ${JSON.stringify(CAPITULOS)};\nexport const INDICE_SRD = [\n${indice.map((c) => JSON.stringify(c)).join(',\n')},\n];\n`
);

// Las que tienen las mismas cifras que otra, a mano.
const GEMELAS = {
  Cocatriz: 'Cockatrice', Mantoscuro: 'Darkmantle', 'Cría de dragón de cobre': 'Copper Dragon Wyrmling', Dríade: 'Dryad', Grifo: 'Griffon', Pegaso: 'Pegasus', Gul: 'Ghoul', León: 'Lion', Plebeyo: 'Commoner', Cabra: 'Goat',
  Búho: 'Owl', Rana: 'Frog', 'Caballo de guerra': 'Warhorse', 'Oso negro': 'Black Bear', 'Cabra gigante': 'Giant Goat', 'Enjambre de insectos': 'Swarm of Insects', Chacal: 'Jackal', Pulpo: 'Octopus',
  Comadreja: 'Weasel', Halcón: 'Hawk', Piraña: 'Piranha', 'Enjambre de murciélagos': 'Swarm of Bats', Lobo: 'Wolf', Mula: 'Mule', Poni: 'Pony',
};

if (pide('--ingles')) {
  const cifras = [];
  for (const documento of ['srd-2024', 'srd-2014']) {
    const paginas = await Promise.all([1, 2, 3, 4].map((p) => fetch(`https://api.open5e.com/v2/creatures/?document__key__in=${documento}&limit=100&page=${p}`).then((r) => (r.ok ? r.json() : { results: [] }))));
    cifras.push(...paginas.flatMap((p) => p.results).map((c) => ({ nombre: c.name, clave: [documento, Number(c.challenge_rating), c.armor_class, c.hit_points, c.ability_scores.dexterity].join(' ') })));
  }
  const nombres = indice.map(([capitulo, nombre, , , ...suyas]) => {
    const clave = [`srd-${CAPITULOS[capitulo].slice(0, 4)}`, ...suyas].join(' ');
    const iguales = cifras.filter((c) => c.clave === clave);
    const ingles = GEMELAS[nombre] || (iguales.length === 1 && iguales[0].nombre);
    if (!ingles) throw new Error(`Sin nombre en inglés: ${nombre} (${clave}): ${iguales.map((c) => c.nombre)}`);
    return [nombre, ingles.replace(/'/g, '’')];
  });
  if (new Set(nombres.map(([, ingles]) => ingles)).size !== nombres.length) throw new Error('Hay nombres en inglés repetidos');
  guardar(`${DATOS}/inglesSrd.js`, `${HECHO}export const INGLES_SRD = {\n${nombres.map(([es, en]) => `${JSON.stringify(es)}: ${JSON.stringify(en)}`).join(',\n')},\n};\n`);
}

// --- Kobold Press, con licencia abierta --------------------------------------------

const CARAC = { strength: 'fue', dexterity: 'des', constitution: 'con', intelligence: 'int', wisdom: 'sab', charisma: 'car' };
const SALVA = { Strength: 'Fuerza', Dexterity: 'Destreza', Constitution: 'Constitución', Intelligence: 'Inteligencia', Wisdom: 'Sabiduría', Charisma: 'Carisma' };
const DANO = { bludgeoning: 'con', piercing: 'per', slashing: 'cor', fire: 'ig', cold: 'fr', lightning: 'el', thunder: 'tr', acid: 'ac', poison: 've', necrotic: 'ne', radiant: 'ra', psychic: 'ps', force: 'fz' };
const NOMBRE_DANO = { bludgeoning: 'contundente', piercing: 'perforante', slashing: 'cortante', fire: 'fuego', cold: 'frío', lightning: 'relámpago', thunder: 'trueno', acid: 'ácido', poison: 'veneno', necrotic: 'necrótico', radiant: 'radiante', psychic: 'psíquico', force: 'fuerza' };
const ESTADO = { blinded: 'cegado', charmed: 'hechizado', deafened: 'ensordecido', exhaustion: 'cansancio', frightened: 'asustado', grappled: 'agarrado', incapacitated: 'incapacitado', invisible: 'invisible', paralyzed: 'paralizado', petrified: 'petrificado', poisoned: 'envenenado', prone: 'derribado', restrained: 'apresado', stunned: 'aturdido', unconscious: 'inconsciente' };
const TIPO = { aberration: 'abe', beast: 'bes', celestial: 'cel', ooze: 'cie', construct: 'con', dragon: 'dra', elemental: 'ele', giant: 'gig', fey: 'had', humanoid: 'hum', fiend: 'inf', monstrosity: 'mon', undead: 'nom', plant: 'pla' };
const TAMANO = { tiny: 'D', small: 'P', medium: 'M', large: 'G', huge: 'E', gargantuan: 'X' };
const HABILIDAD = { acrobatics: 'acrobacias', animal_handling: 'trato_con_animales', arcana: 'arcanos', athletics: 'atletismo', deception: 'engano', history: 'historia', insight: 'perspicacia', intimidation: 'intimidacion', investigation: 'investigacion', medicine: 'medicina', nature: 'naturaleza', perception: 'percepcion', performance: 'interpretacion', persuasion: 'persuasion', religion: 'religion', sleight_of_hand: 'juego_de_manos', stealth: 'sigilo', survival: 'supervivencia' };
const IDIOMA = { Common: 'común', Dwarvish: 'enano', Elvish: 'élfico', Giant: 'gigante', Gnomish: 'gnomo', Goblin: 'goblin', Halfling: 'mediano', Orc: 'orco', Abyssal: 'abisal', Celestial: 'celestial', Draconic: 'dracónico', 'Deep Speech': 'habla profunda', Infernal: 'infernal', Primordial: 'primordial', Aquan: 'acuano', Auran: 'aurano', Ignan: 'ígneo', Terran: 'terrano', Sylvan: 'silvano', Undercommon: 'infracomún' };
const ATAQUE = {
  Bite: 'Mordisco', Claw: 'Garra', Claws: 'Garras', Lance: 'Lanza de caballería', Longsword: 'Espada larga', 'Bone Shard': 'Astilla de hueso', Slam: 'Golpe', 'Spine Whip': 'Látigo de vértebras', 'War Pick': 'Pico de guerra', Beak: 'Pico', Fist: 'Puño', Talons: 'Garras',
  'Tail Slap': 'Coletazo', Greatclub: 'Gran garrote', Rock: 'Roca', 'Drain Life': 'Drenar vida', Club: 'Garrote', Pseudopod: 'Seudópodo', Tail: 'Cola', Gore: 'Cornada', Pike: 'Pica', 'Ax Arm': 'Brazo hacha', 'Long Axe': 'Hacha larga', Constrict: 'Constricción', Spear: 'Lanza', Flipper: 'Aletazo',
  Barstool: 'Taburete', 'Broken Bottles': 'Botellas rotas', Darts: 'Dardos', 'Scalding Jet': 'Chorro hirviendo', 'Ink Splash': 'Salpicón de tinta', 'Adhesive Hands': 'Manos pegajosas', Lash: 'Latigazo', 'Life Drain': 'Drenar vida', Rapier: 'Estoque', 'Enlightened Ray': 'Rayo iluminado',
  'Golden Staff': 'Bastón dorado', Stomp: 'Pisotón', 'Rune Hooves': 'Cascos rúnicos', 'Frozen Spittle': 'Escupitajo helado', 'Icy Claw': 'Garra helada', 'Blazing Ray': 'Rayo ardiente', 'Withering Bite': 'Mordisco marchito', Bites: 'Mordiscos',
};

const seguidos = (objeto, nombres, normales) =>
  Object.entries(objeto || {})
    .filter(([k, v]) => v !== null && v !== normales?.[k])
    .map(([k, v]) => `${nombres[k]} ${v}`)
    .join(' ');

function ataque({ name, desc }) {
  const texto = desc.replace(/\s+/g, ' ').replace(/\*\*|_/g, '');
  const bono = /([+-]\d+) to hit/.exec(texto)?.[1];
  const nombre = ATAQUE[name.replace(/ \(.*\)$/, '')];
  if (!bono || !nombre) throw new Error(`Ataque sin traducir: ${name}: ${texto.slice(0, 120)}`);
  const pies = /reach (\d+)/.exec(texto)?.[1];
  const lejos = /range (\d+)(?:\/\d+)?/.exec(texto)?.[1];
  const alcance = [pies && `${pies} pies`, lejos && `a distancia ${lejos} pies`].filter(Boolean).join(' o ');
  const golpe = /Hit: (.*)/.exec(texto)?.[1] || '';
  // Lo que se suma siempre; las variantes («o 9 a dos manos») se dejan fuera.
  const danos = [...golpe.matchAll(/(^|plus |and )(?:\d+ \((\d+d\d+(?: ?[+-] ?\d+)?)\)|(\d+)) (\w+) damage/g)].map(([, , dado, fijo, tipo]) => `${(dado || fijo).replace(/ /g, '')} ${NOMBRE_DANO[tipo]}`);
  const agarra = /grappled \(escape DC (\d+)\)/.exec(golpe)?.[1];
  const salva = /DC (\d+) (\w+) saving throw(?: against \w+)?,? or (?:be |become |fall |is |have )?(?:knocked |pushed )?(\w+)/.exec(golpe);
  const estado = salva && ESTADO[salva[3]];
  const extra = [agarra && `El objetivo queda agarrado (CD ${agarra}).`, estado && `El objetivo salva con ${SALVA[salva[2]]} CD ${salva[1]} o queda ${estado}.`].filter(Boolean).join(' ');
  return [nombre, bono, alcance, danos.join(' y '), extra].join('|');
}

function deOpen5e(c) {
  const r = c.resistances_and_immunities;
  const danos = (lista) => lista.map((d) => DANO[d.key]).filter(Boolean).join(' ') || undefined;
  const velocidades = { walk: 'caminar', fly: 'volar', swim: 'nadar', climb: 'trepar', burrow: 'excavar' };
  const oscuridad = c.darkvision_range && `visión en la oscuridad ${c.darkvision_range} pies`;
  const ciega = c.blindsight_range && `visión ciega ${c.blindsight_range} pies`;
  const veraz = c.truesight_range && `visión veraz ${c.truesight_range} pies`;
  const idiomas = [...(c.languages?.data || []).map((i) => IDIOMA[i.name]).filter(Boolean), c.telepathy_range && `telepatía ${c.telepathy_range} pies`].filter(Boolean).join(', ');
  return {
    nd: c.challenge_rating,
    tipo: TIPO[c.type.key],
    tam: TAMANO[c.size.key],
    al: c.alignment,
    ca: c.armor_class,
    pv: c.hit_dice.replace(/ /g, ''),
    car: Object.keys(CARAC).map((k) => c.ability_scores[k]).join(' '),
    v: seguidos(Object.fromEntries(Object.entries(c.speed).filter(([k, v]) => velocidades[k] && (v || k === 'walk'))), velocidades),
    salv: seguidos(c.saving_throws, CARAC, c.modifiers) || undefined,
    hab: seguidos(c.skill_bonuses, HABILIDAD) || undefined,
    res: danos(r.damage_resistances),
    inm: danos(r.damage_immunities),
    vul: danos(r.damage_vulnerabilities),
    ic: r.condition_immunities.map((e) => ESTADO[e.key]).filter(Boolean).join(' ') || undefined,
    sent: [oscuridad, ciega, veraz, `percepción pasiva ${c.passive_perception}`].filter(Boolean).join(', '),
    idi: idiomas || '—',
    ataques: c.actions.filter((a) => a.attacks.length && a.action_type === 'ACTION').map(ataque),
  };
}

const ALINEAMIENTO = { unaligned: 'S', neutral: 'N', 'any alignment': 'Q', 'lawful good': 'LB', 'neutral good': 'NB', 'chaotic good': 'CB', 'lawful neutral': 'LN', 'chaotic neutral': 'CN', 'lawful evil': 'LM', 'neutral evil': 'NM', 'chaotic evil': 'CM', 'chaotic neutral or chaotic evil': 'CN' };

if (pide('--kobold')) {
  const { KOBOLD } = await import('../src/datos/bichopedia/kobold.js');
  const pedir = (url) => fetch(url).then((r) => (r.ok ? r.json() : Promise.reject(new Error(`${r.status} ${url}`))));
  const paginas = await Promise.all(['tob', 'ccdx'].flatMap((doc) => [1, 2, 3, 4].map((p) => pedir(`https://api.open5e.com/v2/creatures/?document__key=${doc}&limit=100&page=${p}`))));
  const todas = new Map(paginas.flatMap((p) => p.results).map((c) => [c.name.replace(/'/g, '’'), c]));
  const salida = Object.fromEntries(
    KOBOLD.map(([original]) => {
      const c = todas.get(original);
      if (!c) throw new Error(`No está: ${original}`);
      const ficha = deOpen5e(c);
      return [original, { ...ficha, al: ALINEAMIENTO[ficha.al], pagina: c.key }];
    })
  );
  guardar(`${DATOS}/koboldCifras.js`, `${HECHO}export const KOBOLD_CIFRAS = {\n${Object.entries(salida).map(([k, v]) => `${JSON.stringify(k)}: ${JSON.stringify(v)}`).join(',\n')},\n};\n`);

  const { desc } = (await pedir('https://api.open5e.com/v2/licenses/?limit=20')).results.find((l) => l.key === 'ogl-10a');
  mkdirSync('public/licencias', { recursive: true });
  guardar('public/licencias/ogl-1.0a.txt', desc.replace(/\r/g, ''));
}

// --- Siluetas ----------------------------------------------------------------------

// Dibujadas aquí con cuatro formas, en una cuadrícula de 512.
const NUESTRAS = {
  'creeper-propio': 'M32 32h448v448H32zM88 144v112h112V144zM312 144v112h112V144zM200 256v56h-56v144h56v-56h112v56h56V312h-56v-56z',
  'enderman-propio': 'M32 96h448v320H32zM72 232v48h128v-48zM312 232v48h128v-48zM120 232h32v48h-32zM360 232h32v48h-32z',
  'delgado-propio': 'M256 12c23 0 37 20 37 48s-14 52-37 52-37-24-37-52 14-48 37-48zM204 122h104l12 160-14 6 6 212h-38l-18-196-18 196h-38l6-212-14-6zM234 122l22 78 22-78zM249 126h14l5 42-12 20-12-20zM198 126L158 240 152 372 160 416 172 416 180 374 188 248 210 180zM192 146C132 128 104 74 124 22 128 10 110 6 104 18 76 84 112 156 180 178zM176 204C108 212 62 180 42 132 36 120 20 126 24 140 44 204 102 242 168 234zM160 262C106 286 70 336 74 398 76 412 94 412 94 398 92 350 116 312 158 294zM314 126L354 240 360 372 352 416 340 416 332 374 324 248 302 180zM320 146C380 128 408 74 388 22 384 10 402 6 408 18 436 84 400 156 332 178zM336 204C404 212 450 180 470 132 476 120 492 126 488 140 468 204 410 242 344 234zM352 262C406 286 442 336 438 398 436 412 418 412 418 398 420 350 396 312 354 294z',
  'lego-propio': 'M196 24h120a12 12 0 0 1 12 12v44h40a72 72 0 0 1 72 72v232a72 72 0 0 1-72 72h-24v24a12 12 0 0 1-12 12H180a12 12 0 0 1-12-12v-24h-24a72 72 0 0 1-72-72V152a72 72 0 0 1 72-72h40V36a12 12 0 0 1 12-12zM186 184a28 28 0 1 0 0 56 28 28 0 0 0 0-56zm140 0a28 28 0 1 0 0 56 28 28 0 0 0 0-56zM164 288c12 56 52 84 92 84s80-28 92-84h-34c-10 34-34 50-58 50s-48-16-58-50z',
  'cabina-propio': 'M236 16h40v32h-40zM136 56h240v32H136zM112 96h288v44H112zM128 148h256v316H128zM96 472h320v28H96zM156 172v72h36v-72zm50 0v72h36v-72zm64 0v72h36v-72zm50 0v72h36v-72zM156 264v80h86v-80zm114 0v80h86v-80zM156 364v80h86v-80zm114 0v80h86v-80z',
  'dalek-propio': 'M256 24c60 0 104 38 112 92H144c8-54 52-92 112-92zM40 72l110 6-4 22-106-4zM150 128h212v20H150zM146 160h220v20H146zM140 192h232l10 68H130zM60 214l76 8-2 18-74-2zM128 272h256l60 192H68zM52 472h408v24H52zM168 300a20 20 0 1 0 .1 0zM228 300a20 20 0 1 0 .1 0zM288 300a20 20 0 1 0 .1 0zM346 300a20 20 0 1 0 .1 0zM154 356a20 20 0 1 0 .1 0zM222 356a20 20 0 1 0 .1 0zM292 356a20 20 0 1 0 .1 0zM360 356a20 20 0 1 0 .1 0zM138 412a20 20 0 1 0 .1 0zM216 412a20 20 0 1 0 .1 0zM296 412a20 20 0 1 0 .1 0zM374 412a20 20 0 1 0 .1 0z',
};

// Con un decimal sobra en una cuadrícula de 512. Los arcos no se tocan: llevan los
// indicadores pegados a los números.
const aligerar = (dibujo) =>
  dibujo.replace(/ d="([^"]+)"/g, (_, d) => {
    const ligero = d.replace(/([b-zB-Z])([^a-zA-Z]*)/g, (todo, orden, numeros) => orden + (numeros.match(/-?(?:\d+\.?\d*|\.\d+)/g) || []).map((n) => String(Math.round(n * 10) / 10).replace(/^(-?)0\./, '$1.')).join(' ').replace(/ -/g, '-'));
    return ` d="${ligero}"`;
  });

if (pide('--siluetas')) {
  const { cargarCatalogo } = await import('../src/dominio/bichopedia.js');
  const { COLABORACIONES } = await import('../src/datos/bichopedia/colaboraciones.js');
  const { cromos, siluetaDeTipo } = await cargarCatalogo();
  const usadas = new Set([...cromos.map((c) => c.silueta), ...COLABORACIONES.map((c) => c.icono), ...Object.values(siluetaDeTipo)]);
  const nombres = [...usadas].filter((n) => !NUESTRAS[n]);
  const dibujos = {};
  for (let i = 0; i < nombres.length; i += 60) {
    const trozo = nombres.slice(i, i + 60);
    const { icons, aliases = {}, not_found: faltan } = await fetch(`https://api.iconify.design/game-icons.json?icons=${trozo.join(',')}`).then((r) => r.json());
    if (faltan?.length) throw new Error(`No existen: ${faltan.join(', ')}`);
    trozo.forEach((n) => (dibujos[n] = aligerar((icons[n] || icons[aliases[n].parent]).body)));
  }
  Object.entries(NUESTRAS).forEach(([n, d]) => (dibujos[n] = `<path fill="currentColor" fill-rule="evenodd" d="${d}"/>`));
  mkdirSync('public/bichopedia', { recursive: true });
  const simbolos = Object.keys(dibujos).sort().map((n) => `<symbol id="${n}" viewBox="0 0 512 512">${dibujos[n]}</symbol>`);
  guardar('public/bichopedia/siluetas.svg', `<svg xmlns="http://www.w3.org/2000/svg">\n<!-- Siluetas de https://game-icons.net (Lorc, Delapouite y otros), CC BY 3.0. Las que acaban en «-propio» son nuestras. -->\n${simbolos.join('\n')}\n</svg>\n`);
}
