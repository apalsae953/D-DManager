import { ADVERSARIOS, ARMAS_SIN_NOMBRE, RASGOS_CRIATURA, RASGOS_SIN_NOMBRE, TABLAS_SIN_NOMBRE, TAMANOS_SIN_NOMBRE } from '../../datos/tierramedia/adversarios.js';
import { FUENTE_TIERRA_MEDIA } from '../../dominio/bestiario.js';
import { uno, varios } from '../../dominio/heroes.js';
import { modificadorCaracteristica } from '../../motor/caracteristicas.js';
import { PX_POR_NIVEL_DESAFIO } from '../../motor/datos/tablasEncuentro.js';
import { d } from './aventura.js';

// Adversarios listos para la mesa: los del manual, las Cosas sin Nombre y los propios.

export const rasgosDeCriatura = (c) =>
  (c.rasgos || []).map((r) => {
    if (r && typeof r === 'object' && !Array.isArray(r)) return r;
    const [clave, dato] = [r].flat();
    const [etiqueta, nombre, texto] = RASGOS_CRIATURA[clave] || [clave, '', () => ''];
    return { clave, etiqueta: dato ? `${etiqueta} (${dato})` : etiqueta, nombre, texto: texto(dato) };
  });

export function desafioNumerico(desafio) {
  const [, n, entre] = String(desafio ?? '').match(/(\d+)(?:\s*\/\s*(\d+))?/) || [];
  return n ? Number(n) / (Number(entre) || 1) : 0;
}
export const pxDe = (c) => Number(c.px) || PX_POR_NIVEL_DESAFIO[desafioNumerico(c.desafio)] || 0;
export const iniciativaDe = (c) => modificadorCaracteristica(Number(c.car?.[1]) || 10);

// --- Las Cosas sin Nombre ------------------------------------------------------------

const PX = { 6: 2300, 8: 3900, 9: 5000, 10: 5900, 11: 7200, 12: 8400, 14: 11500, 16: 15000, 18: 20000, 19: 22000, 20: 25000 };

export function sinNombre({ rasgos: cuantos = 2, azar = Math.random, nuevoId = () => crypto.randomUUID() } = {}) {
  const tirada = d(20, azar);
  const [, tamano, ca, vida, dados, fue, des, con, desafioBase, pxBase, bono] = TAMANOS_SIN_NOMBRE.find(([desde]) => tirada >= desde);
  const gargantuesco = tamano === 'Gargantuesco';
  const elegidos = varios(RASGOS_SIN_NOMBRE, cuantos, azar);
  const desafio = desafioBase + elegidos.length;
  const mFue = modificadorCaracteristica(fue);
  const datos = { bono, desafio, gargantuesco, cdf: 8 + bono + mFue, cdc: 8 + bono + modificadorCaracteristica(con) };
  const extra = elegidos.some(([, , , x]) => x?.dadoExtra) ? 1 : 0;
  const i = gargantuesco ? 1 : 0;
  const ataques = varios(ARMAS_SIN_NOMBRE, 2, azar).map((arma) => {
    const [n, caras] = arma.dados[i].split('d').map(Number);
    const texto = { 'agarra y apresa': `agarra y apresa a Grandes o menores (CD ${datos.cdf})`, agarra: `agarra a Grandes o menores (CD ${datos.cdf})`, 'Fuerza o derribado': `Fuerza CD ${datos.cdf} o derribado` }[arma.texto];
    return [uno(arma.nombres, azar), bono + mFue, `${n + extra}d${caras}+${mFue}`, arma.tipo, arma.alcance[i], texto];
  });
  const t = TABLAS_SIN_NOMBRE;
  // Las segundas columnas del libro agrupan de dos en dos los resultados del d12.
  const enPares = (columna) => columna[Math.ceil(d(12, azar) / 2) - 1];
  const quien = uno(t.quien, azar);
  const donde = enPares(t.donde);
  const segun = enPares(t.segun);
  const mDes = modificadorCaracteristica(des);
  return {
    id: nuevoId(),
    clave: null,
    etiqueta: `${quien[0]} ${donde[0]}`,
    nombre: `${quien[1]} ${donde[1]}`,
    grupo: 'propios',
    tamano,
    tipo: 'Monstruosidad (Cosa sin Nombre)',
    idiomas: '—',
    pagina: 165,
    habilidades: `Sigilo ${bono + mDes < 0 ? '−' : '+'}${Math.abs(bono + mDes)}`,
    velocidad: '20 pies, excavar 10, trepar 20, nadar 20',
    ca, vida, dados, bono,
    car: [fue, des, con, 1, 7, 3],
    desafio: String(desafio),
    px: PX_POR_NIVEL_DESAFIO[desafio] || PX[desafio] || pxBase,
    percepcion: 8,
    sentidos: 'vista ciega 120 pies',
    estados: 'agotado, asustado, envenenado, hechizado, paralizado, petrificado',
    golpes: 2 + (elegidos.some(([, , , x]) => x?.golpes) ? 1 : 0),
    rasgos: ['anfibio', 'sol', ...elegidos.map(([etiqueta, nombre, texto]) => ({ etiqueta, nombre, texto: texto(datos) }))],
    ataques,
    texto: `${segun} Se parece a ${uno(t.parecida, azar)}, ${enPares(t.con)}. Antes de verla, ${uno(t.antes, azar)}. Lo primero que se ve: ${uno(t.primero, azar)}.`,
    rumor: uno(t.rumor, azar),
    memoria: uno(t.memoria, azar),
    propio: true,
  };
}

// --- Los propios -----------------------------------------------------------------------

export const ADVERSARIO_VACIO = { etiqueta: '', grupo: 'propios', tamano: 'Mediano', tipo: '', velocidad: '30 pies', ca: 13, vida: 20, dados: '', car: [12, 12, 12, 10, 10, 10], desafio: '1', bono: 2, percepcion: 10, golpes: 1, rasgos: [], ataques: [], acciones: [], texto: '', avatar: null, propio: true };

// Se guardan en la tabla de criaturas, enteros dentro de `caracteristicas`; la fuente los
// aparta del bestiario de D&D.
export function filaDeAdversario({ id, ...adversario }, usuarioId) {
  const [fue, des, con, int, sab, car] = adversario.car || ADVERSARIO_VACIO.car;
  return { id, propietario_id: usuarioId, es_srd: false, fuente: FUENTE_TIERRA_MEDIA, nombre: adversario.etiqueta.trim(), tamano: adversario.tamano || 'Mediano', tipo: adversario.tipo || 'adversario', caracteristicas: { fue, des, con, int, sab, car, adversario } };
}
export function deFilaAAdversario({ id, caracteristicas }) {
  const adversario = caracteristicas?.adversario;
  return adversario?.etiqueta ? { ...ADVERSARIO_VACIO, ...adversario, id, clave: id, propio: true } : null;
}

// Como lo piden la iniciativa y el generador de encuentros.
export const paraCombate = (c) => ({
  id: c.id || c.clave,
  nombre: c.etiqueta,
  original: c.nombre,
  detalle: c.tamano || '',
  grupo: c.grupo,
  desafio: desafioNumerico(c.desafio),
  px: pxDe(c),
  vida: Number(c.vida) || 10,
  armadura: Number(c.ca) || 12,
  iniciativa: iniciativaDe(c),
  propia: Boolean(c.propio),
});
export const TODOS_LOS_ADVERSARIOS = ADVERSARIOS;
