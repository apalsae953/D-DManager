import { CLASE_POR_CLAVE, FORMULAS_EM, RAZA_POR_CLAVE, TRASFONDOS_JJK } from '../../datos/jujutsu/creacion.js';
import { HABILIDADES_TRASFONDO_JJK } from '../../datos/jujutsu/heroes.js';
import { modificadorCaracteristica, resolverValorCaracteristica } from '../../motor/index.js';
import { analizarNotacion } from '../../motor/dados.js';

// Todo lo que se inventa cada mesa: técnica innata, raza, clase y trasfondo. Vive
// dentro de la ficha del hechicero y se lee con las mismas funciones que lo del
// manual, para que el resto de la aplicación no tenga que distinguirlo.

export const PROPIA = 'propia';
const nuevoId = () => crypto.randomUUID();
const texto = (v, max = 6000) => (v === null || v === undefined ? '' : String(v)).slice(0, max);
const lineas = (v) => texto(v).split('\n').map((l) => l.trim()).filter(Boolean);
const entero = (v, min, max, siNo) => Math.min(max, Math.max(min, Math.floor(Number(v)) || siNo));

// -----------------------------------------------------------------------------
// Raza, clase y trasfondo
// -----------------------------------------------------------------------------

export const RAZA_VACIA = { nombre: '', descripcion: '', rasgos: '' };
export const CLASE_VACIA = { nombre: '', descripcion: '', dadoGolpe: 8, formulaEM: 'nivel-mod', salvaciones: [], defensa: '', armas: ['sencilla'], armaduras: '', rasgos: '' };
export const TRASFONDO_VACIO = { nombre: '', descripcion: '', habilidades: [], dote: '', rasgo: '' };

// Defensa sin armadura de una clase propia: 10 + DES + esta característica.
export const DEFENSAS_PROPIAS = [
  { clave: '', etiqueta: 'Ninguna (10 + DES)' },
  { clave: 'con', etiqueta: '10 + DES + CON' },
  { clave: 'sab', etiqueta: '10 + DES + SAB' },
  { clave: 'car', etiqueta: '10 + DES + CAR' },
  { clave: 'em', etiqueta: '10 + DES + EM' },
];

export function razaDe(hechicero) {
  if (hechicero?.raza_jjk !== PROPIA) return RAZA_POR_CLAVE[hechicero?.raza_jjk] || null;
  const r = { ...RAZA_VACIA, ...hechicero.raza_propia };
  return { clave: PROPIA, propia: true, etiqueta: r.nombre.trim() || 'Raza propia', kanji: '創', descripcion: r.descripcion, rasgos: lineas(r.rasgos), subrazas: [] };
}

export function claseDe(hechicero) {
  if (hechicero?.clase_jjk !== PROPIA) return CLASE_POR_CLAVE[hechicero?.clase_jjk] || null;
  const c = { ...CLASE_VACIA, ...hechicero.clase_propia };
  return {
    clave: PROPIA,
    propia: true,
    etiqueta: c.nombre.trim() || 'Clase propia',
    kanji: '創',
    descripcion: c.descripcion,
    dadoGolpe: Number(c.dadoGolpe) || 8,
    formulaEM: FORMULAS_EM[c.formulaEM] ? c.formulaEM : 'nivel-mod',
    sinEnergiaMaldita: c.formulaEM === 'ninguna',
    salvaciones: c.salvaciones,
    defensa: c.defensa,
    gruposArmas: c.armas,
    armas: [c.armas.includes('sencilla') && 'simples', c.armas.includes('marcial') && 'marciales'].filter(Boolean).join(' y ') || 'ninguna',
    armaduras: c.armaduras.trim() || 'ninguna',
    rasgosClave: lineas(c.rasgos),
  };
}

export function trasfondoDe(hechicero) {
  if (hechicero?.trasfondo_jjk !== PROPIA) return TRASFONDOS_JJK.find((t) => t.clave === hechicero?.trasfondo_jjk) || null;
  const t = { ...TRASFONDO_VACIO, ...hechicero.trasfondo_propio };
  return { clave: PROPIA, propia: true, etiqueta: t.nombre.trim() || 'Trasfondo propio', descripcion: t.descripcion, habilidades: t.habilidades, dote: t.dote, rasgo: t.rasgo };
}

export const habilidadesDeTrasfondo = (hechicero) =>
  hechicero?.trasfondo_jjk === PROPIA ? trasfondoDe(hechicero).habilidades : HABILIDADES_TRASFONDO_JJK[hechicero?.trasfondo_jjk] || [];

// -----------------------------------------------------------------------------
// Rasgos: lo que hace una técnica, una dote o un rasgo de clase
// -----------------------------------------------------------------------------

export const TIPOS_RASGO = [
  { clave: 'lapse', etiqueta: 'Aplicación directa', corto: 'Directa', original: 'Lapse' },
  { clave: 'extension', etiqueta: 'Extensión', corto: 'Extensión', original: 'Extension' },
  { clave: 'maximum', etiqueta: 'Técnica máxima', corto: 'Máxima', original: 'Maximum' },
  { clave: 'reversal', etiqueta: 'Técnica inversa', corto: 'Inversa', original: 'Reversal' },
  { clave: 'barrera', etiqueta: 'Barrera o cortina', corto: 'Barrera', original: 'Barrier' },
  { clave: 'shikigami', etiqueta: 'Shikigami', corto: 'Shikigami', original: 'Shikigami' },
  { clave: 'otra', etiqueta: 'Otra', corto: 'Otra', original: null },
];

export const ORIGENES_RASGO = [
  { clave: 'clase', etiqueta: 'Clase' },
  { clave: 'raza', etiqueta: 'Raza' },
  { clave: 'trasfondo', etiqueta: 'Trasfondo' },
  { clave: 'dote', etiqueta: 'Dote' },
  { clave: 'voto', etiqueta: 'Voto vinculante' },
  { clave: 'otro', etiqueta: 'Otro' },
];

export const ACCIONES = ['Acción', 'Acción adicional', 'Reacción', 'Acción libre', 'Turno completo', 'Pasiva'];

export const ESTADOS_RASGO = [
  { clave: 'activo', etiqueta: 'En uso', texto: 'Cuenta como cualquier otro.' },
  { clave: 'prueba', etiqueta: 'A prueba', texto: 'Se usa, pero está por ajustar.' },
  { clave: 'apartado', etiqueta: 'Apartado', texto: 'Se guarda sin usarlo: de momento no cuenta.' },
];

export const USOS = [
  { clave: '', etiqueta: 'Sin límite' },
  ...[1, 2, 3, 4, 5, 6].map((n) => ({ clave: String(n), etiqueta: n === 1 ? '1 uso' : `${n} usos` })),
  { clave: 'comp', etiqueta: 'Tantos como tu competencia' },
  { clave: 'em', etiqueta: 'Tantos como tu mod. de EM' },
  { clave: 'medio', etiqueta: 'Tantos como la mitad de tu nivel' },
];

// Lo que la ficha hace sola al usar un rasgo, además de gastar su energía.
export const EFECTOS_RASGO = [
  { clave: '', etiqueta: 'Nada más' },
  { clave: 'guardar', etiqueta: 'Guarda cómo estás (Save)' },
  { clave: 'cargar', etiqueta: 'Vuelve a lo guardado (Load)' },
  { clave: 'energia', etiqueta: 'Te devuelve 1 EM' },
];

export const RECUPERA = [
  { clave: 'largo', etiqueta: 'Descanso largo' },
  { clave: 'corto', etiqueta: 'Descanso corto o largo' },
];

const RASGO_VACIO = {
  nombre: '', nivel: 1, tipo: 'lapse', accion: 'Acción', costeCE: '', alcance: '', duracion: '', texto: '',
  dados: '', tipoDados: '', ataque: false, salvaciones: [], usos: '', recupera: 'largo', opciones: [], estado: 'activo', nota: '',
  turnos: '', alAcabar: '', efecto: '', ranuras: '', tope: '', repetir: '', voto: '', costeVoto: '', escalado: [],
};

export const rasgoNuevo = (cambios) => ({ ...RASGO_VACIO, ...cambios });
export const opcionNueva = () => ({ id: nuevoId(), nombre: '', nivel: '', dados: '', tipoDados: '', ataque: false, salvaciones: [], texto: '', escalado: [] });
export const escalonNuevo = (nivel) => ({ id: nuevoId(), nivel, dados: '', texto: '' });

// Turnos que dura: un número, 'siempre' (hasta que se quite) o nada que contar.
const turnosLimpios = (v) => (v === 'siempre' ? v : v ? entero(v, 1, 100, 1) : '');
const usosLimpios = (v) => (USOS.some((u) => u.clave === texto(v)) ? texto(v) : '');
const escalonLimpio = (e) => ({
  id: texto(e?.id, 60) || nuevoId(),
  nivel: entero(e?.nivel, 1, 20, 1),
  dados: texto(e?.dados, 80),
  texto: texto(e?.texto, 1500),
  duracion: texto(e?.duracion, 120),
  turnos: turnosLimpios(e?.turnos),
  usos: usosLimpios(e?.usos),
  ranuras: e?.ranuras ? entero(e.ranuras, 1, 4, 1) : '',
  tope: texto(e?.tope, 60),
});
const CARACTERISTICAS = ['fue', 'des', 'con', 'int', 'sab', 'car'];
const opcionLimpia = (o) => ({
  id: texto(o?.id, 60) || nuevoId(),
  nombre: texto(o?.nombre, 120),
  nivel: o?.nivel ? entero(o.nivel, 1, 20, 1) : '',
  dados: texto(o?.dados, 80),
  tipoDados: texto(o?.tipoDados, 80),
  ataque: o?.ataque === true,
  salvaciones: (Array.isArray(o?.salvaciones) ? o.salvaciones : []).filter((s) => CARACTERISTICAS.includes(s)),
  texto: texto(o?.texto),
  escalado: (Array.isArray(o?.escalado) ? o.escalado : []).slice(0, 20).map(escalonLimpio).sort((a, b) => a.nivel - b.nivel),
});

// Deja cualquier rasgo con la misma forma: los del manual, los de antes (que
// repartían el texto en varios campos) y los que llegan en un archivo.
export function completarRasgo(r = {}) {
  const antiguo = [
    r.descripcion,
    r.dano && !analizarNotacion(r.dano) && `Daño: ${r.dano}`,
    r.requisitos && `Requisitos: ${r.requisitos}`,
    r.extensiones && `Extensiones: ${r.extensiones}`,
    r.mejoras && `Mejoras: ${r.mejoras}`,
    r.notas,
  ].filter(Boolean).join('\n');
  return {
    ...rasgoNuevo(),
    ...opcionLimpia({ ...r, texto: r.texto || antiguo, dados: r.dados || (analizarNotacion(r.dano) ? r.dano : '') }),
    nombre: texto(r.etiqueta || r.nombre, 120),
    nivel: r.nivel ? entero(r.nivel, 1, 20, 1) : null,
    tipo: TIPOS_RASGO.some((t) => t.clave === r.tipo) ? r.tipo : 'otra',
    origen: ORIGENES_RASGO.some((o) => o.clave === r.origen) ? r.origen : undefined,
    accion: ACCIONES.includes(r.accion) ? r.accion : texto(r.accion, 60),
    costeCE: texto(r.costeCE, 40).trim(),
    alcance: texto(r.alcance, 120),
    duracion: texto(r.duracion, 120),
    usos: usosLimpios(r.usos),
    recupera: r.recupera === 'corto' ? 'corto' : 'largo',
    turnos: turnosLimpios(r.turnos),
    alAcabar: texto(r.alAcabar, 400),
    efecto: EFECTOS_RASGO.some((e) => e.clave === r.efecto) ? r.efecto : '',
    ranuras: r.ranuras ? entero(r.ranuras, 1, 4, 1) : '',
    tope: texto(r.tope, 60),
    repetir: r.repetir ? String(entero(r.repetir, 1, 99, 1)) : '',
    voto: texto(r.voto, 120),
    costeVoto: texto(r.costeVoto, 40).trim(),
    opciones: (Array.isArray(r.opciones) ? r.opciones : []).slice(0, 30).map(opcionLimpia),
    estado: ESTADOS_RASGO.some((e) => e.clave === r.estado) ? r.estado : 'activo',
    nota: texto(r.nota, 1500),
  };
}

// Al guardar uno de los de antes, su texto ya va todo junto: los campos sueltos sobran.
// Las cifras del editor llegan como texto y las mejoras, en el orden en que se añaden.
export const rasgoParaGuardar = (rasgo) => ({
  ...rasgo, ...completarRasgo(rasgo), id: rasgo.id, descripcion: undefined, dano: undefined, requisitos: undefined, extensiones: undefined, mejoras: undefined, notas: undefined,
});

// Un rasgo tal como está en un nivel: con los dados, los usos o los turnos de la
// última mejora que ya se tiene. Sus opciones mejoran igual.
const MEJORABLE = ['dados', 'usos', 'turnos', 'ranuras', 'tope', 'duracion'];
export function rasgoEnNivel(rasgo, nivel) {
  const ahora = { ...rasgo };
  for (const escalon of rasgo.escalado || []) {
    if (escalon.nivel > nivel) continue;
    for (const campo of MEJORABLE) if (escalon[campo]) ahora[campo] = escalon[campo];
  }
  if (rasgo.opciones) ahora.opciones = rasgo.opciones.map((o) => rasgoEnNivel(o, nivel));
  return ahora;
}

// Lo que cambia en una de esas mejoras, en una frase.
export function describirEscalon(e) {
  const usos = USOS.find((u) => u.clave === e.usos)?.etiqueta;
  return [
    e.dados && `Los dados pasan a ${e.dados}.`,
    e.usos && `Usos: ${usos[0].toLowerCase()}${usos.slice(1)}.`,
    e.turnos && (e.turnos === 'siempre' ? 'Ya no se acaba con los turnos.' : `Dura ${e.turnos} ${e.turnos === 1 ? 'turno' : 'turnos'}.`),
    e.ranuras && `Puedes tener ${e.ranuras} ${e.ranuras === 1 ? 'partida guardada' : 'partidas guardadas'} a la vez.`,
    e.tope && `Curas como mucho ${e.tope}.`,
    e.texto,
  ].filter(Boolean).join(' ');
}

// Lo que cuesta ahora mismo: con su voto vinculante activo puede ser menos.
const igual = (a, b) => a.trim().toLowerCase() === b.trim().toLowerCase();
export function costeDe(rasgo, hechicero) {
  const rebajado = rasgo.voto && rasgo.costeVoto !== '' && (hechicero.votos_vinculantes || []).some((v) => v.estado === 'activo' && igual(v.nombre || '', rasgo.voto));
  return rebajado ? rasgo.costeVoto : rasgo.costeCE;
}

// Coste escrito a mano: «2» es fijo; «X» o «1 por aliado» se pregunta al usarlo.
export function leerCoste(coste) {
  const escrito = texto(coste).trim();
  if (!escrito || escrito === '0') return null;
  if (/^\d+$/.test(escrito)) return { fijo: Number(escrito) };
  return { variable: true, minimo: Number(/\d+/.exec(escrito)?.[0]) || 1 };
}

const mod = (hechicero, clave) => modificadorCaracteristica(resolverValorCaracteristica(hechicero.caracteristicas?.[clave]));

// «EM» → «3». Vale cualquier característica, COMP y NIVEL.
function conNumeros(formula, hechicero, derivado) {
  const valores = { em: derivado.energiaMaldita.modificador, comp: derivado.bonoCompetencia.valor, nivel: hechicero.nivel };
  return texto(formula, 80).replace(/\b(em|fue|des|con|int|sab|car|comp|nivel)\b/gi, (clave) => {
    const c = clave.toLowerCase();
    return valores[c] ?? mod(hechicero, c);
  }).replace(/\+\s*-/g, '- ');
}

// «1d8 + EM» → «1d8 + 3».
export function dadosConNumeros(dados, hechicero, derivado) {
  const notacion = conNumeros(dados, hechicero, derivado);
  return analizarNotacion(notacion) ? notacion.trim() : null;
}

// «5 + NIVEL × 2» → 11 en el nivel 3. Sumas, restas y productos, sin dados.
export function cifraDeFormula(formula, hechicero, derivado) {
  const cuenta = conNumeros(formula, hechicero, derivado).toLowerCase().replace(/[−–]/g, '-').replace(/[×x]/g, '*').replace(/\s+/g, '');
  if (!/^-?\d+(\*-?\d+)*([+-]\d+(\*-?\d+)*)*$/.test(cuenta)) return null;
  return cuenta.match(/[+-]?\d+(\*-?\d+)*/g).reduce((suma, t) => suma + t.split('*').reduce((a, b) => a * Number(b), 1), 0);
}

export function usosMaximos(rasgo, derivado, nivel = 1) {
  if (!rasgo.usos) return 0;
  if (rasgo.usos === 'medio') return Math.ceil(nivel / 2);
  if (rasgo.usos === 'comp') return derivado.bonoCompetencia.valor;
  if (rasgo.usos === 'em') return Math.max(1, derivado.energiaMaldita.modificador);
  return Number(rasgo.usos) || 0;
}

// -----------------------------------------------------------------------------
// Técnica innata
// -----------------------------------------------------------------------------

export const NIVELES_TECNICA = [1, 3, 6, 11, 18];

export const DOMINIO_VACIO = { nombre: '', nivel: 18, costeCE: '20', letal: true, descripcion: '', texto: '', estado: 'activo', nota: '' };
const completarDominio = (d) => ({
  ...DOMINIO_VACIO,
  nombre: texto(d.etiqueta || d.nombre, 120),
  nivel: entero(d.nivel, 1, 20, 18),
  costeCE: texto(d.costeCE ?? 20, 40).trim(),
  letal: d.letal !== false,
  descripcion: texto(d.descripcion),
  texto: texto(d.texto),
  estado: ESTADOS_RASGO.some((e) => e.clave === d.estado) ? d.estado : 'activo',
  nota: texto(d.nota, 1500),
});

export const tecnicaNueva = () => ({ clave: `propia-${nuevoId()}`, propia: true, nombre: '', descripcion: '', rasgos: [], dominio: null });

// Nivel de cada rasgo. En el manual algunos no lo llevan: o lo dicen al empezar
// («Al llegar al nivel 11…»), o siguen al anterior, como las tablas y las partes de
// un mismo rasgo.
const NIVEL_ESCRITO = /^[^.]{0,30}\bnivel (\d{1,2})\b/i;
function nivelesDe(rasgos) {
  let anterior = 1;
  return rasgos.map((r) => {
    const n = Number(r.nivel) || Number(NIVEL_ESCRITO.exec(r.texto)?.[1]) || anterior;
    anterior = n;
    return n;
  });
}

// Sirve para lo que se lee de un archivo y para adaptar una del manual.
export function hacerPropia(tecnica) {
  const rasgos = (Array.isArray(tecnica.rasgos) ? tecnica.rasgos : []).slice(0, 80).map((r) => completarRasgo(r));
  const niveles = nivelesDe(rasgos);
  return {
    ...tecnicaNueva(),
    nombre: texto(tecnica.etiqueta || tecnica.nombre, 120),
    descripcion: texto(tecnica.descripcion),
    ...(tecnica.basadaEn || (!tecnica.propia && tecnica.clave) ? { basadaEn: texto(tecnica.basadaEn || tecnica.etiqueta || tecnica.nombre, 120) } : {}),
    rasgos: rasgos.map((r, i) => ({ ...r, id: nuevoId(), nivel: entero(niveles[i], 1, 20, 1) })),
    dominio: tecnica.dominio && typeof tecnica.dominio === 'object' ? completarDominio(tecnica.dominio) : null,
  };
}

// Rasgos juntos por nivel y en orden, con los que aún no se tienen marcados. Los
// del manual no llevan identificador y se les da uno que no cambia.
export function nivelesDeTecnica(tecnica, nivel) {
  const porNivel = new Map();
  const completos = (tecnica?.rasgos || []).map((r) => completarRasgo(r));
  const niveles = nivelesDe(completos);
  (tecnica?.rasgos || []).forEach((r, i) => {
    const suyo = niveles[i];
    const rasgo = { ...completos[i], nivel: suyo, id: r.id || `${tecnica.clave}-${i}`, original: r.etiqueta && r.etiqueta !== r.nombre ? r.nombre : null };
    if (!porNivel.has(suyo)) porNivel.set(suyo, []);
    porNivel.get(suyo).push(rasgo);
  });
  return [...porNivel].sort(([a], [b]) => a - b).map(([n, rasgos]) => ({ nivel: n, bloqueado: n > nivel, rasgos }));
}

// -----------------------------------------------------------------------------
// Repaso con el manual
// -----------------------------------------------------------------------------

// Lo que suelen costar los rasgos de las técnicas del manual en cada nivel (nueve
// de cada diez caen aquí dentro).
export const COSTES_HABITUALES = { 1: [0, 3], 3: [1, 3], 6: [1, 6], 11: [3, 10], 18: [8, 20] };
const costeHabitual = (nivel) => COSTES_HABITUALES[NIVELES_TECNICA.filter((n) => n <= nivel).at(-1)];

const lista = (cosas) => (cosas.length < 2 ? cosas.join('') : `${cosas.slice(0, -1).join(', ')} y ${cosas.at(-1)}`);
const nombres = (rasgos) => lista(rasgos.map((r) => `«${r.nombre || 'sin nombre'}»`));

// Compara una técnica propia con el apartado «Técnicas innatas originales» del
// manual. Son avisos para hablarlos en la mesa: nunca impiden nada.
export function repasarTecnica(tecnica, energiaEnNivel) {
  const rasgos = nivelesDeTecnica(tecnica, 20).flatMap((g) => g.rasgos).filter((r) => r.estado !== 'apartado');
  if (!rasgos.length) return [];
  const avisos = [];
  const avisar = (titulo, detalle) => avisos.push({ titulo, detalle });
  const conNivel = new Set(rasgos.map((r) => r.nivel));

  const faltan = NIVELES_TECNICA.slice(0, 4).filter((n) => !conNivel.has(n));
  if (faltan.length) avisar(`Sin nada en ${faltan.length > 1 ? 'los niveles' : 'el nivel'} ${lista(faltan)}`, 'El manual da un rasgo de técnica en los niveles 1, 3, 6 y 11, y el dominio en el 18.');

  const deMas = [...conNivel].filter((n) => !NIVELES_TECNICA.includes(n));
  if (deMas.length) avisar(`Rasgos también en ${deMas.length > 1 ? 'los niveles' : 'el nivel'} ${lista(deMas)}`, 'La técnica del manual solo crece en los niveles 1, 3, 6, 11 y 18; en los demás crece la clase. Con más rasgos que el resto, tu personaje irá por delante de la mesa.');

  const indecisos = rasgos.filter((r) => leerCoste(r.costeCE)?.variable && !/\d/.test(r.costeCE));
  if (indecisos.length) avisar(`Coste por decidir en ${nombres(indecisos)}`, 'Ponle un número para que la ficha lo descuente sola.');

  const gratis = rasgos.filter((r) => r.nivel > 1 && !leerCoste(r.costeCE) && r.accion !== 'Pasiva' && !r.usos);
  if (gratis.length) avisar(`Gratis y sin límite: ${nombres(gratis)}`, 'A partir del nivel 3 el manual pide un coste de EM, o al menos un número de usos.');

  for (const r of rasgos) {
    const coste = leerCoste(r.costeCE)?.fijo;
    if (!coste) continue;
    const tendra = energiaEnNivel(r.nivel);
    const [, tope] = costeHabitual(r.nivel);
    if (coste > tendra) avisar(`«${r.nombre}» no se puede pagar al conseguirlo`, `Cuesta ${coste} EM y en el nivel ${r.nivel} tendrás ${tendra}.`);
    else if (coste > tope) avisar(`«${r.nombre}» es cara para su nivel`, `Cuesta ${coste} EM. En las técnicas del manual, lo normal a ese nivel es no pasar de ${tope}.`);
  }

  const sinTope = rasgos.filter((r) => r.efecto === 'cargar' && !r.tope);
  if (sinTope.length) avisar(`Cura sin tope: ${nombres(sinTope)}`, 'Para comparar: la técnica inversa del manual da 10 puntos de golpe por EM, y con una reserva que se agota. Puedes ponerle un máximo en «Turnos, Save y Load».');

  const prontas = rasgos.filter((r) => r.tipo === 'maximum' && r.nivel < 11);
  if (prontas.length) avisar(`Técnica máxima antes de tiempo: ${nombres(prontas)}`, 'El manual la reserva para el nivel 11.');

  const { dominio } = tecnica;
  if (!dominio) avisar('Sin Expansión de Dominio', 'El manual la da en el nivel 18. Puedes dejarla para más adelante.');
  else if (dominio.estado !== 'apartado' && dominio.nivel < 18) avisar(`Dominio en el nivel ${dominio.nivel}`, 'Antes del 18 el manual solo lo da a las técnicas que giran en torno a su dominio, desde el nivel 3 y con un golpe seguro más flojo.');
  return avisos;
}

// -----------------------------------------------------------------------------
// Técnicas en un archivo, para pasárselas a alguien
// -----------------------------------------------------------------------------

const FORMATO = 'dnd-manager-tecnica';
export const prepararTecnica = (tecnica) => ({ formato: FORMATO, version: 1, tecnica: hacerPropia(tecnica) });

export function leerTecnica(contenido) {
  let datos;
  try {
    datos = JSON.parse(contenido);
  } catch {
    throw new Error('El archivo está dañado o no es una técnica.');
  }
  const tecnica = datos?.formato === FORMATO ? datos.tecnica : datos?.ficha?.tecnica_innata;
  if (!tecnica || typeof tecnica !== 'object' || !Array.isArray(tecnica.rasgos)) throw new Error('En ese archivo no hay ninguna técnica.');
  return hacerPropia(tecnica);
}
