import { calcularBonoCompetencia, modificadorCaracteristica, resolverValorCaracteristica } from '../../motor/index.js';
import { analizarNotacion } from '../../motor/dados.js';
import { ARMADURAS, ARMADURA_POR_CLAVE, ARMAS, ARMA_POR_CLAVE, OBJETOS, propiedadesDe } from '../../datos/tierramedia/equipo.js';
import { RECOMPENSA_POR_CLAVE, VIRTUD_POR_CLAVE } from '../../datos/tierramedia/virtudes.js';
import { CUALIDAD_POR_CLAVE } from '../../datos/tierramedia/tesoro.js';
import { competenciasDe, culturaDe, dadosFurtivos, sendaDe } from './heroe.js';

// Lo que se lleva encima: armadura, carga y ataques. Un objeto de la ficha es
// { id, clave, nombre, tipo, subtipo, cantidad, peso, equipado, recompensas, famosa, … }.

const mod = (h, c) => modificadorCaracteristica(resolverValorCaracteristica(h.caracteristicas?.[c]));
const llevados = (h) => (h.equipo || []).filter((o) => o.equipado);
const virtudes = (h) => (h.virtudes || []).map((v) => VIRTUD_POR_CLAVE[v.clave]).filter(Boolean);

// Un arma o armadura famosa despierta sus cualidades con el nivel de quien la lleva.
export const cualidadesActivas = (nivel) => (nivel >= 9 ? 3 : nivel >= 5 ? 2 : 1);
export const cualidadesDe = (objeto, nivel) =>
  (objeto.famosa?.cualidades || []).slice(0, cualidadesActivas(nivel)).map((c) => CUALIDAD_POR_CLAVE[c] || RECOMPENSA_POR_CLAVE[c]).filter(Boolean);
export const mejorasDeObjeto = (objeto, nivel) => [...(objeto.recompensas || []).map((r) => RECOMPENSA_POR_CLAVE[r.clave || r]).filter(Boolean), ...cualidadesDe(objeto, nivel)];

const total = (h, objetos, campo) => objetos.reduce((t, o) => t + mejorasDeObjeto(o, h.nivel).reduce((s, m) => s + (m[campo] || 0), 0), 0);
export const mejorasDeSalvacion = (h) => total(h, llevados(h), 'salvaciones') + (h.runas ? 1 : 0);

// El escudo reforzado superior rinde más si es élfico o enano.
const deEscudo = (escudo, nivel) => (escudo.famosa && ['elfica', 'enana'].includes(escudo.famosa.artesania) && cualidadesDe(escudo, nivel).some((c) => c.clave === 'reforzado-superior') ? 1 : 0);

export function claseDeArmadura(h) {
  const puestos = llevados(h).filter((o) => o.tipo === 'Armadura');
  const escudo = puestos.find((o) => o.subtipo === 'Escudo');
  const puesta = puestos.find((o) => o.subtipo !== 'Escudo');
  const des = mod(h, 'des');
  const desglose = [];
  let valor;
  if (puesta) {
    const base = Number(puesta.ca_base) || ARMADURA_POR_CLAVE[puesta.clave]?.ca || 10;
    const mithril = cualidadesDe(puesta, h.nivel).some((c) => c.clave === 'mithril');
    const deDestreza = mithril ? des : puesta.subtipo === 'Pesada' ? 0 : puesta.subtipo === 'Media' ? Math.min(2, des) : des;
    valor = (mithril ? Math.max(14, base) : base) + deDestreza;
    desglose.push([puesta.nombre, mithril ? Math.max(14, base) : base], ...(deDestreza ? [['Destreza', deDestreza]] : []));
  } else {
    const otra = !escudo && { mensajero: ['car', 'Carisma'], erudito: ['sab', 'Sabiduría'] }[h.vocacion];
    const extra = otra ? Math.max(0, mod(h, otra[0])) : 0;
    valor = 10 + des + extra;
    desglose.push(['Base', 10], ...(des ? [['Destreza', des]] : []), ...(extra ? [[otra[1], extra]] : []));
  }
  const sumar = (nombre, cuanto) => {
    if (!cuanto) return;
    valor += cuanto;
    desglose.push([nombre, cuanto]);
  };
  if (escudo) sumar(escudo.nombre, (Number(escudo.ca_base) || 2) + deEscudo(escudo, h.nivel));
  if (puesta && (h.estilos || []).includes('defensa')) sumar('Defensa', 1);
  virtudes(h).forEach((v) => sumar(v.etiqueta, v.ca));
  puestos.forEach((o) => sumar(`Mejoras de ${o.nombre.toLowerCase()}`, total(h, [o], 'ca')));
  sumar('Otros', Number(h.ca_extra) || 0);
  return { valor, desglose, puesta, escudo };
}

const PIEZAS = [...ARMAS, ...ARMADURAS, ...OBJETOS];
const pesoDe = (o) => {
  const medio = mejorasDeObjeto(o, 10).some((m) => ['obra-astuta', 'obra-antigua', 'mithril'].includes(m.clave));
  return ((Number(o.peso) || 0) * (Number(o.cantidad) || 1)) / (medio ? 2 : 1);
};

// Los enanos cargan el doble. Pasarse de 5 o de 10 veces la Fuerza frena.
export function cargaDe(h) {
  const libras = Math.round((h.equipo || []).filter((o) => !o.en_montura).reduce((t, o) => t + pesoDe(o), 0) * 10) / 10;
  const veces = culturaDe(h)?.clave === 'enanos' ? 2 : 1;
  const fuerza = resolverValorCaracteristica(h.caracteristicas?.fue) * veces;
  const nivel = libras > fuerza * 10 ? 2 : libras > fuerza * 5 ? 1 : 0;
  return { libras, ligera: fuerza * 5, pesada: fuerza * 10, tope: fuerza * 15, nivel, frena: nivel * 10 };
}

// ¿Le estorba la armadura en el Sigilo y en la fatiga del viaje?
export function estorboDe(h) {
  const { puesta } = claseDeArmadura(h);
  const estorba = Boolean(puesta && (puesta.estorba ?? ARMADURA_POR_CLAVE[puesta.clave]?.estorba));
  const libre = puesta && mejorasDeObjeto(puesta, h.nivel).some((m) => ['obra-astuta', 'obra-antigua'].includes(m.clave));
  return { sigilo: estorba, fatiga: (estorba && !libre && culturaDe(h)?.clave !== 'enanos') || cargaDe(h).nivel > 0 };
}

// --- Ataques --------------------------------------------------------------------------

const dado = (notacion, mas) => (mas ? `${notacion}${mas > 0 ? '+' : '−'}${Math.abs(mas)}` : notacion).replace('−', '-');
export const tiradaDeDanio = dado;

function armaDe(objeto) {
  const tabla = ARMA_POR_CLAVE[objeto.clave];
  if (tabla) return tabla;
  if (!analizarNotacion(objeto.danio || '')) return null;
  return { clave: null, etiqueta: objeto.nombre, dano: objeto.danio, tipo: objeto.tipo_danio || '', grupo: objeto.grupo || 'marciales', ...objeto.arma };
}

// Cifras de un arma en manos de este héroe.
export function datosDeArma(objeto, h) {
  const arma = armaDe(objeto);
  if (!arma) return null;
  const { armas } = competenciasDe(h);
  const distancia = Boolean(arma.distancia);
  const lanzada = Boolean(arma.arrojadiza);
  const libre = virtudes(h).some((v) => v.distanciaConFuerza);
  const oficio = (h.oficios || []).some((o) => o.clave === 'armas' && o.eleccion && o.eleccion === arma.clave) && (arma.sutil || distancia);
  const posibles = [...(distancia ? ['des', ...(libre ? ['fue'] : [])] : ['fue', ...(arma.sutil ? ['des'] : [])]), ...(oficio ? ['int', 'sab', 'car'] : [])];
  const caracteristica = posibles.reduce((mejor, c) => (mod(h, c) > mod(h, mejor) ? c : mejor), posibles[0]);
  const competente = objeto.competente ?? (armas.includes(arma.grupo) || armas.includes(arma.clave) || (lanzada && (h.virtudes || []).some((v) => v.clave === 'buena-punteria')));
  const bono = calcularBonoCompetencia(h).valor;
  const mejoras = mejorasDeObjeto(objeto, h.nivel);
  const enMano = llevados(h).filter((o) => o.tipo === 'Arma' && !armaDe(o)?.distancia);
  const estilos = h.estilos || [];
  const m = mod(h, caracteristica);
  const duelo = estilos.includes('duelo') && !distancia && !arma.dosManos && enMano.length <= 1 ? 2 : 0;
  const deFuerza = caracteristica === 'fue' ? virtudes(h).reduce((t, v) => t + (v.danioFuerza || 0), 0) : 0;
  const enana = objeto.famosa?.artesania === 'enana' && mejoras.some((x) => x.clave === 'dolorosa-superior') ? 1 : 0;
  const propio = Number(objeto.bono) || 0;
  const alDanio = m + mejoras.reduce((t, x) => t + (x.danio || 0), 0) + deFuerza + enana + propio;
  return {
    id: objeto.id,
    nombre: objeto.famosa?.nombre || objeto.nombre,
    arma,
    caracteristica,
    competente,
    ataque: m + (competente ? bono : 0) + (estilos.includes('tiro') && distancia ? 2 : 0) + mejoras.reduce((t, x) => t + (x.ataque || 0), 0) + propio,
    dado: arma.dano,
    danio: dado(arma.dano, alDanio + duelo),
    dosManos: arma.versatil ? dado(arma.versatil, alDanio) : null,
    tipo: arma.tipo,
    alcance: distancia ? `${arma.distancia} pies` : arma.arrojadiza ? `${arma.alcance ? 10 : 5} o ${arma.arrojadiza} pies` : `${arma.alcance ? 10 : 5} pies`,
    propiedades: propiedadesDe(arma),
    critico: Math.min(20, ...mejoras.map((x) => x.critico || 20)),
    dadosCritico: mejoras.reduce((t, x) => t + (x.dadosCritico || 0), 0),
    furtivo: arma.sutil || distancia ? dadosFurtivos(h) : null,
    mejoras,
    distancia,
  };
}

export const ataquesDe = (h) => llevados(h).filter((o) => o.tipo === 'Arma').map((o) => datosDeArma(o, h)).filter(Boolean);
export const golpesPorTurno = (h) => {
  if (h.vocacion === 'campeon') return h.nivel >= 10 ? 3 : h.nivel >= 5 ? 2 : 1;
  if (['capitan', 'guardian'].includes(h.vocacion)) return h.nivel >= 5 ? 2 : 1;
  return sendaDe(h)?.clave === 'heraldo' && h.nivel >= 7 ? 2 : 1;
};

// «2d8+3» con más dados iguales a los del arma: «2d8+3» y 2 → «4d8+3».
export function conMasDados(notacion, cuantos) {
  if (!cuantos) return notacion;
  return notacion.replace(/^(\d+)d/, (_, n) => `${Number(n) + cuantos}d`);
}

// --- Crear objetos ----------------------------------------------------------------------

export function objetoDeCatalogo(clave, { cantidad = 1, nuevoId = () => crypto.randomUUID() } = {}) {
  const pieza = PIEZAS.find((p) => p.clave === clave || p.etiqueta === clave);
  if (!pieza) return { id: nuevoId(), nombre: clave, tipo: 'Equipo', cantidad, peso: 0, equipado: false, notas: '' };
  // «Antorcha (10)» se guarda como diez antorchas que pesan entre todas lo que dice la tabla.
  const [, sola = pieza.etiqueta, veces = 1] = pieza.etiqueta.match(/^(.+?)\s*\((\d+)\)$/) || [];
  const n = Number(veces);
  return {
    id: nuevoId(),
    ...(pieza.clave && { clave: pieza.clave }),
    nombre: sola,
    tipo: pieza.clase,
    ...(pieza.subtipo && { subtipo: pieza.subtipo, ca_base: pieza.ca, estorba: pieza.estorba }),
    cantidad: cantidad * n,
    peso: Math.round((pieza.peso / n) * 100) / 100,
    equipado: false,
    notas: pieza.texto || '',
  };
}

// Lo mejor que lleva, puesto: una armadura que domine, el escudo si el arma le deja una
// mano libre, y un arma cuerpo a cuerpo.
export function equipar(h) {
  const { armaduras } = competenciasDe(h);
  const domina = (o) => armaduras.includes(o.subtipo);
  // A quien se defiende mejor sin armadura no se le pone.
  const con = (o) => claseDeArmadura({ ...h, equipo: o ? [{ ...o, equipado: true }] : [] }).valor;
  const cuerpos = h.equipo.filter((o) => o.tipo === 'Armadura' && o.subtipo !== 'Escudo' && domina(o) && con(o) > con(null)).sort((a, b) => con(b) - con(a));
  const escudo = h.equipo.find((o) => o.tipo === 'Armadura' && o.subtipo === 'Escudo' && domina(o));
  const armas = h.equipo.filter((o) => o.tipo === 'Arma').map((o) => ({ o, d: datosDeArma(o, h) })).filter(({ d }) => d && !(escudo && d.arma.dosManos));
  const deCerca = armas.filter(({ d }) => !d.distancia);
  const media = ({ d }) => {
    const [, n, caras] = d.dado.match(/(\d+)d(\d+)/);
    return (n * (Number(caras) + 1)) / 2 + d.ataque;
  };
  const [arma] = (deCerca.length ? deCerca : armas).sort((a, b) => media(b) - media(a));
  const arco = armas.find(({ d }) => d.distancia);
  const puestos = [cuerpos[0], escudo, arma?.o, arco?.o];
  return h.equipo.map((o) => ({ ...o, equipado: puestos.includes(o) }));
}
