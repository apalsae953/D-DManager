import { modificadorCaracteristica as modificador } from '../motor/caracteristicas.js';
import { PX_POR_NIVEL_DESAFIO } from '../motor/datos/tablasEncuentro.js';

// De la forma corta de los datos de la Bichopedia a una criatura entera, con la misma
// forma que las de la tabla `monstruos`. Las cuentas (competencia, bonos, CD, medias) se
// hacen aquí, así no puede haber una mal sumada.

const TIPOS = { abe: 'aberracion', bes: 'bestia', cel: 'celestial', cie: 'cieno', con: 'constructo', dra: 'dragon', ele: 'elemental', gig: 'gigante', had: 'hada', hum: 'humanoide', inf: 'infernal', mon: 'monstruosidad', nom: 'no-muerto', pla: 'planta' };
export const TAMANOS = { D: 'Diminuto', P: 'Pequeño', M: 'Mediano', G: 'Grande', E: 'Enorme', X: 'Gargantuesco' };
const ALINEAMIENTOS = { S: 'Sin alineamiento', Q: 'Cualquier alineamiento', V: 'Malvado', N: 'Neutral', LB: 'Legal bueno', NB: 'Neutral bueno', CB: 'Caótico bueno', LN: 'Legal neutral', CN: 'Caótico neutral', LM: 'Legal malvado', NM: 'Neutral malvado', CM: 'Caótico malvado' };
const DANOS = { con: 'contundente', cor: 'cortante', per: 'perforante', ig: 'fuego', fr: 'frío', el: 'relámpago', tr: 'trueno', ac: 'ácido', ve: 'veneno', ne: 'necrótico', ra: 'radiante', ps: 'psíquico', fz: 'fuerza' };
const CLAVE_DE_DANO = Object.fromEntries(Object.entries(DANOS).map(([clave, nombre]) => [nombre, clave]));
const SALVACIONES = { fue: 'Fuerza', des: 'Destreza', con: 'Constitución', int: 'Inteligencia', sab: 'Sabiduría', car: 'Carisma' };
const CARACTERISTICAS = Object.keys(SALVACIONES);
const DADO_VIDA = { D: 4, P: 6, M: 8, G: 10, E: 12, X: 20 };
const DADO_GOLPE = { D: 4, P: 6, M: 8, G: 10, E: 12, X: 12 };
const ALCANCE = { D: 5, P: 5, M: 5, G: 5, E: 10, X: 15 };

// Lo que se espera de una criatura de cada desafío: [CA, puntos de vida, daño por turno].
const ESPERADO = {
  0: [11, 4, 2], 0.125: [12, 9, 4], 0.25: [12, 13, 5], 0.5: [13, 22, 7], 1: [13, 30, 11], 2: [13, 45, 17], 3: [14, 62, 22], 4: [14, 80, 28], 5: [15, 97, 34], 6: [15, 112, 40],
  7: [15, 126, 46], 8: [16, 140, 52], 9: [16, 154, 58], 10: [17, 168, 64], 11: [17, 182, 70], 12: [17, 196, 76], 13: [18, 210, 82], 14: [18, 224, 88], 15: [18, 238, 94], 16: [18, 252, 100],
  17: [19, 266, 106], 18: [19, 282, 112], 19: [19, 300, 118], 20: [20, 322, 128], 21: [20, 344, 138], 22: [20, 368, 148], 23: [21, 392, 158], 24: [21, 420, 168], 25: [21, 448, 180], 26: [22, 478, 192], 27: [22, 508, 204], 28: [22, 540, 216], 29: [23, 574, 228], 30: [24, 620, 245],
};

export const competencia = (nd) => 2 + Math.floor((Math.max(nd, 1) - 1) / 4);
const conSigno = (n) => (n >= 0 ? `+${n}` : `−${-n}`);

// «2d6+4» → 11.
export function mediaDe(formula) {
  const [, n, caras, fijo] = /^(\d+)d(\d+)([+-]\d+)?$/.exec(formula.replace(/\s/g, '').replace('−', '-'));
  return Math.floor((Number(n) * (Number(caras) + 1)) / 2 + (Number(fijo) || 0));
}
const conMedia = (formula) => `${mediaDe(formula)} (${formula})`;

// Tantos dados como hagan falta para acercarse a una media.
function dados(media, caras) {
  const caben = [caras, 10, 8, 6, 4].filter((c) => c <= caras);
  const dado = caben.find((c) => media >= (c + 1) / 2) || 4;
  return [Math.max(1, Math.round(media / ((dado + 1) / 2))), dado];
}
const formulaDe = (media, caras, fijo = 0) => {
  const [n, c] = dados(Math.max(1, media - fijo), caras);
  return `${n}d${c}${fijo > 0 ? `+${fijo}` : fijo < 0 ? fijo : ''}`;
};

const RASGOS = {
  maquina: () => ['Nació sin ganas de comer', 'No come, no respira, no duerme y no se la puede cambiar de forma.'],
  magia: () => ['Resistencia mágica', 'Tiene ventaja en las salvaciones contra conjuros y otros efectos mágicos.'],
  armas: () => ['Ataques mágicos', 'Sus ataques cuentan como mágicos.'],
  asedio: () => ['Monstruo de asedio', 'Hace el doble de daño a objetos y estructuras.'],
  anfibio: () => ['Anfibio', 'Respira en el aire y bajo el agua.'],
  trepa: () => ['Trepar cual araña', 'Sube por paredes y techos sin hacer pruebas.'],
  olfato: () => ['Sentidos agudos', 'Tiene ventaja en Percepción por el olfato y el oído.'],
  disfraz: (que) => ['Falsa apariencia', `Mientras no se mueva, no se distingue ${`de ${que}`.replace(/^de el /, 'del ')}.`],
  cambia: (que) => ['Cambiaformas', `Como acción se transforma en ${que}, o vuelve a su forma. Sus cifras son las mismas.`],
  rasante: () => ['Vuelo rasante', 'No provoca ataques de oportunidad al alejarse volando.'],
  manada: () => ['Táctica de manada', 'Tiene ventaja contra quien tenga a otro de los suyos a 5 pies.'],
  enjambre: () => ['Son muchos', 'Ocupa el espacio de otras criaturas y cabe por cualquier hueco por el que quepa uno. No recupera puntos de vida.'],
  amorfo: () => ['Amorfo', 'Pasa por huecos de un dedo sin apretarse.'],
  regen: (_, f) => ['Regeneración', `Recupera ${Math.max(5, Math.round(f.nd) + 5)} puntos de vida al empezar su turno, salvo que haya recibido daño de fuego o ácido.`],
  etereo: () => ['Incorpóreo', 'Atraviesa criaturas y objetos como si fueran terreno difícil.'],
  peste: (_, f) => ['Peste', `Quien empieza el turno a 5 pies salva con Constitución CD ${f.cd('con')} o queda envenenado hasta el siguiente.`],
  huye: () => ['Escurridizo', 'Se retira, corre o se esconde como acción adicional.'],
  furtivo: (_, f) => ['Ataque furtivo', `Una vez por turno hace ${f.dano(0.3)} de daño más si tiene ventaja o un aliado junto al objetivo.`],
  aguanta: () => ['Aguante de muerto', 'Si cae a 0 puntos de vida, salva con Constitución CD 5 + el daño para quedarse en 1. No sirve contra daño radiante ni críticos.'],
  carga: (_, f) => ['Carga', `Si avanza 20 pies en línea recta y acierta, el objetivo salva con Fuerza CD ${f.cd('fue')} o cae derribado.`],
  cabezas: () => ['Muchas cabezas', 'Tiene ventaja contra quedar cegado, hechizado, asustado, ensordecido o aturdido. Cuando recibe 25 de daño en un turno pierde una cabeza; si no se quema el corte, le salen dos.'],
  excava: () => ['Excavador', 'Se mueve bajo tierra a su velocidad y deja un túnel.'],
  flota: () => ['Flota', 'Va por el aire sin caerse aunque quede incapacitado.'],
  sol: () => ['Sensibilidad al sol', 'A la luz del sol tiene desventaja al atacar y en Percepción por la vista.'],
  conjuros: (de, f, lista) => {
    const cd = /\d+/.exec(de)?.[0] || f.cd(de);
    return ['Lanza conjuros', `CD ${cd}${/\d/.test(de) ? '' : `, ${conSigno(f.bono(de))} al ataque`}. Sabe, entre otros: ${lista}.`];
  },
};
export const CLAVES_RASGO = Object.keys(RASGOS);

const SENTIDO = { bes: 0, hum: 0, pla: 0, dra: 120 };
const IDIOMAS = { dra: 'común y dracónico', inf: 'abisal o infernal, y común', abe: 'telepatía 60 pies', cel: 'todos', had: 'común y silvano', ele: 'primordial' };
// Estos, si no son listos, no hablan.
const SIN_HABLA = ['bes', 'cie', 'mon', 'pla'];
const SIN_VENENO = { con: ['hechizado', 'envenenado', 'cansancio'], nom: ['envenenado', 'cansancio'] };

const pares = (texto) => {
  const trozos = texto.split(' ');
  return Object.fromEntries(trozos.flatMap((t, i) => (i % 2 ? [] : [[t, Number(trozos[i + 1])]])));
};
const FISICO = ['con', 'per', 'cor'];
const danosDe = (texto = '') => {
  const claves = texto.split(' ').filter(Boolean);
  const todoLoFisico = FISICO.every((d) => claves.includes(d));
  return [...claves.filter((d) => !todoLoFisico || !FISICO.includes(d)).map((d) => DANOS[d]), ...(todoLoFisico ? ['contundente, perforante y cortante de ataques no mágicos'] : [])];
};
const lista = (cosas) => (cosas.length < 2 ? cosas.join('') : `${cosas.slice(0, -1).join(', ')} y ${cosas.at(-1)}`);

// `base`: { nd, tipo, tam, al } con las claves cortas. `mas` lleva lo que se salga de lo
// normal: ca, pv ('3d8+6'), v, salv, hab, res, inm, vul, ic, sent, idi, golpes.
export function fichaCompacta({ nombre, base, car, ataques, rasgos, mas = {} }) {
  const { nd, tipo, tam, al } = base;
  const caracteristicas = Object.fromEntries(car.split(' ').map((v, i) => [CARACTERISTICAS[i], Number(v)]));
  const mod = (c) => modificador(caracteristicas[c]);
  const pb = competencia(nd);
  const [ca, vida, danoTurno] = ESPERADO[nd];
  const f = {
    nd,
    cd: (c) => 8 + pb + mod(c),
    bono: (c) => pb + mod(c),
    dano: (parte) => conMedia(formulaDe(danoTurno * parte, danoTurno * parte > 40 ? 10 : 6)),
  };
  const rellenar = (texto) =>
    texto
      .replace(/\{cd (\w+)\}/g, (_, c) => f.cd(c))
      .replace(/\{d ([\d.]+)\}/g, (_, p) => f.dano(Number(p)))
      .replace(/\{(\d+d\d+(?:[+-]\d+)?)\}/g, (_, formula) => conMedia(formula));

  const golpes = mas.golpes || (nd < 2 ? 1 : nd < 11 ? 2 : 3);
  const porGolpe = danoTurno / golpes;

  // Un ataque con cifras propias: 'Nombre|+7|10 pies|2d6+4 perforante y 1d8 ácido|texto'.
  const conCifras = ([bono, alcance, dano, extra]) => {
    const lejos = alcance.includes('distancia');
    // «2d6+4 perforante y 1d8 fuego» → «11 (2d6+4) de daño perforante y 4 (1d8) de daño de fuego».
    const impacto = dano.split(' y ').map((parte) => {
      const [cuanto, clase] = parte.split(' ');
      return `${cuanto.includes('d') ? conMedia(cuanto) : cuanto} de daño ${de(CLAVE_DE_DANO[clase])}`;
    });
    return `Ataque ${lejos ? (alcance.startsWith('a') ? 'a distancia' : 'cuerpo a cuerpo o a distancia') : 'cuerpo a cuerpo'}: ${bono} a impactar, alcance ${lejos && !alcance.startsWith('a') ? alcance.replace(/a distancia (.*)/, '$1 a distancia') : alcance.replace('a distancia ', '')}. Impacto: ${impacto.join(' y ')}.${extra ? ` ${rellenar(extra)}` : ''}`;
  };
  const calculado = ([c, dano, ...resto]) => {
    let pies = `${ALCANCE[tam]} pies`;
    let lejos = false;
    let segundo = null;
    const extra = [];
    resto.forEach((r) => {
      if (/^<\d+$/.test(r)) pies = `${r.slice(1)} pies`;
      else if (/^>\d+$/.test(r)) [pies, lejos] = [`${r.slice(1)} pies`, true];
      else if (/^\+\p{L}{2,3}$/u.test(r)) segundo = r.slice(1);
      else if (r) extra.push(rellenar(r));
    });
    const principal = formulaDe(porGolpe * (segundo ? 0.65 : 1), DADO_GOLPE[tam], mod(c));
    const otro = segundo ? ` y ${conMedia(formulaDe(porGolpe * 0.35, 6))} de daño ${de(segundo)}` : '';
    return `Ataque ${lejos ? 'a distancia' : 'cuerpo a cuerpo'}: ${conSigno(f.bono(c))} a impactar, alcance ${pies}. Impacto: ${conMedia(principal)} de daño ${de(dano)}${otro}.${extra.length ? ` ${extra.join(' ')}` : ''}`;
  };

  const deArea = ([salva, zona, dano, extra = '']) => {
    const sufre = `${conMedia(formulaDe(danoTurno * 0.8, danoTurno > 50 ? 10 : 8))} de daño ${de(dano)}`;
    const seguido = extra.startsWith('y ') ? ` ${rellenar(extra.replace(/\.$/, ''))}` : '';
    const aparte = extra && !seguido ? ` ${rellenar(extra)}` : '';
    return `${zona[0].toUpperCase()}${zona.slice(1)}: ${SALVACIONES[salva]} CD ${f.cd(mejorPara(caracteristicas, salva))}. Si falla, ${sufre}${seguido}; si la supera, la mitad.${aparte}`;
  };

  const acciones = [];
  const reacciones = [];
  const legendarias = [];
  const sueltos = [];
  const especiales = [];
  // Ataques y rasgos se leen igual: manda el signo del principio.
  const leer = (linea, sinSigno) => {
    const [titulo, ...partes] = linea.split('|');
    const lista = { '*': acciones, '~': reacciones, '^': legendarias }[titulo[0]];
    if (lista) lista.push({ nombre: titulo.slice(1), descripcion: rellenar(partes.join('|')) });
    else if (titulo[0] === '!') acciones.push({ nombre: `${titulo.slice(1)} (recarga 5-6)`, descripcion: deArea(partes) });
    else sinSigno(titulo, partes);
  };
  ataques.forEach((linea) =>
    leer(linea, (titulo, partes) => {
      sueltos.push(titulo);
      acciones.push({ nombre: titulo, descripcion: /^[+−]\d+$/.test(partes[0]) ? conCifras(partes) : calculado(partes) });
    })
  );
  rasgos.forEach((linea) =>
    leer(linea, (titulo, partes) => {
      const [nombreRasgo, texto] = RASGOS[titulo] ? RASGOS[titulo](partes[0], f, partes[1]) : [titulo, rellenar(partes.join('|'))];
      especiales.push({ nombre: nombreRasgo, descripcion: texto });
    })
  );
  if (!acciones.some((a) => a.nombre === 'Ataque múltiple') && golpes > 1 && sueltos.length && !mas.sinMultiple) {
    acciones.unshift({ nombre: 'Ataque múltiple', descripcion: sueltos.length > 1 ? `Hace ${golpes === 2 ? 'dos' : 'tres'} ataques, repartidos como quiera entre ${lista(sueltos)}.` : `Hace ${golpes === 2 ? 'dos' : 'tres'} ataques de ${sueltos[0]}.` });
  }

  if (nd >= 17 && !mas.exacta) {
    especiales.unshift({ nombre: 'Resistencia legendaria (3/día)', descripcion: 'Si falla una salvación, puede superarla.' });
    legendarias.push({ nombre: 'Moverse', descripcion: 'Se mueve la mitad de su velocidad sin provocar ataques de oportunidad.' });
    if (sueltos.length) legendarias.push({ nombre: 'Atacar', descripcion: `Hace un ataque de ${sueltos[0]}.` });
  }

  const dadosVida = mas.pv || formulaVida(vida, DADO_VIDA[tam], mod('con'));
  const habilidades = mas.hab ? pares(mas.hab) : mas.sent ? {} : { percepcion: f.bono('sab') };
  const oscuridad = SENTIDO[tipo] ?? 60;
  const pasiva = 10 + (habilidades.percepcion ?? mod('sab'));
  return {
    nombre,
    tipo: TIPOS[tipo],
    subtipo: mas.subtipo || '',
    tamano: TAMANOS[tam],
    alineamiento: ALINEAMIENTOS[al],
    clase_armadura: { valor: mas.ca || ca, notas: '' },
    puntos_vida: { promedio: mediaDe(dadosVida), formula: dadosVida },
    velocidad: mas.v ? pares(mas.v) : { caminar: 30, ...(rasgos.includes('anfibio') && { nadar: 30 }) },
    caracteristicas,
    salvaciones: mas.salv ? pares(mas.salv) : nd >= 8 && !mas.exacta ? { con: f.bono('con'), sab: f.bono('sab') } : {},
    habilidades,
    vulnerabilidades_dano: danosDe(mas.vul),
    resistencias_dano: danosDe(mas.res),
    inmunidades_dano: [...new Set([...danosDe(mas.inm), ...(SIN_VENENO[tipo] ? ['veneno'] : [])])],
    inmunidades_condicion: mas.ic ? mas.ic.split(' ') : SIN_VENENO[tipo] || [],
    sentidos: mas.sent || `${oscuridad ? `visión en la oscuridad ${oscuridad} pies, ` : ''}percepción pasiva ${pasiva}`,
    idiomas: mas.idi || (caracteristicas.int < (SIN_HABLA.includes(tipo) ? 8 : 5) ? '—' : IDIOMAS[tipo] || 'común'),
    nivel_desafio: nd,
    px: PX_POR_NIVEL_DESAFIO[nd] || 0,
    habilidades_especiales: especiales,
    acciones,
    reacciones,
    acciones_legendarias: legendarias,
    es_srd: false,
    visible: false,
  };
}

// «de fuego», «cortante»: los que son adjetivo van sin «de».
const ADJETIVOS = ['con', 'cor', 'per', 'ne', 'ra', 'ps', 'ac'];
const de = (dano) => (ADJETIVOS.includes(dano) ? DANOS[dano] : `de ${DANOS[dano]}`);

// Con qué característica se calcula la CD de un ataque de área: la mental si es mental,
// y si no la mejor entre las del cuerpo.
function mejorPara(c, salva) {
  const de = ['sab', 'car', 'int'].includes(salva) ? ['car', 'sab', 'int'] : ['con', 'fue', 'car'];
  return de.reduce((a, b) => (c[b] > c[a] ? b : a));
}

function formulaVida(media, caras, con) {
  const n = Math.max(1, Math.round(media / Math.max(1, (caras + 1) / 2 + con)));
  const fijo = n * con;
  return `${n}d${caras}${fijo > 0 ? `+${fijo}` : fijo < 0 ? fijo : ''}`;
}
