import { leerFichadas } from './fichadas.js';
import { PREFIJO_IMAGEN, PREFIJO_NORMA, PREFIJO_NOTA } from './mesaCampana.js';
import { filasPublicas, leerMundo, mundoDe } from './mundo.js';
import { CONFIGURACION_PARTIDA_POR_DEFECTO, sistemaDeCampana } from './sistemas.js';

// Con qué nace una campaña: la del asistente, la copia de otra o la de un archivo.
// Las tres son lo mismo: { nombre, descripcion, notas_master, configuracion, bitacora,
// filas }, y las filas son lo que verán los jugadores.

const texto = (v, largo) => (typeof v === 'string' ? v.slice(0, largo) : '');
const fila = (clave_regla, { titulo, texto: descripcion = '', valor = {} }) => ({ clave_regla, titulo, descripcion, valor_regla: valor, esta_activa: true });

export const filasDeReglas = (reglas) => reglas.filter((r) => r.titulo.trim()).map((r) => fila(PREFIJO_NORMA + crypto.randomUUID(), { titulo: r.titulo.trim(), texto: (r.texto || '').trim() }));
export const filasDeMundo = (mundo) => Object.entries(filasPublicas(mundo)).map(([clave, datos]) => fila(clave, datos));

// Las filas se leen por fecha: cada una va un instante después de la anterior.
export const conFechas = (filas, desde = Date.now()) => filas.map((f, i) => ({ ...f, creado_en: new Date(desde + i).toISOString() }));

// Lo que se copia de la mesa tal cual. Lo público del mundo sale de la bitácora; el
// combate, la sesión, las entregas y las técnicas son de aquel grupo y no viajan.
const VIAJAN = [PREFIJO_NOTA, PREFIJO_NORMA, PREFIJO_IMAGEN];
const viaja = (f) => VIAJAN.some((p) => f?.clave_regla?.startsWith?.(p));

export function copiaDeCampana(campana, filas) {
  const bitacora = { ...campana.bitacora };
  // La copia empieza con las historias guardadas y sin nada en las pantallas.
  if (bitacora.historias) bitacora.historias = bitacora.historias.map((h) => ({ ...h, enPantalla: null }));
  return {
    nombre: campana.nombre,
    descripcion: campana.descripcion || '',
    notas_master: campana.notas_master || '',
    configuracion: campana.configuracion || {},
    bitacora,
    filas: filas
      .filter(viaja)
      .sort((a, b) => String(a.creado_en).localeCompare(String(b.creado_en)))
      .map(({ clave_regla, titulo, descripcion, valor_regla }) => ({ clave_regla, titulo, descripcion: descripcion || '', valor_regla: valor_regla || {}, esta_activa: true })),
  };
}

const esObjeto = (v) => Boolean(v) && typeof v === 'object' && !Array.isArray(v);

// Una campaña que viene de un archivo: solo pasa lo que tiene la forma esperada.
export function leerCampana(datos) {
  if (!esObjeto(datos) || !texto(datos.nombre, 80).trim()) return null;
  const { nivel, jugadores } = datos.configuracion || {};
  const { sesiones, combates, fichados } = datos.bitacora || {};
  const imagenSana = (f) => !f.clave_regla.startsWith(PREFIJO_IMAGEN) || /^data:image\//i.test(f.valor_regla?.imagen || '');
  return {
    nombre: texto(datos.nombre, 80).trim(),
    descripcion: texto(datos.descripcion, 5000),
    notas_master: texto(datos.notas_master, 200000),
    configuracion: { ...CONFIGURACION_PARTIDA_POR_DEFECTO, sistema: sistemaDeCampana(datos), ...(nivel > 0 && { nivel: Math.min(20, Math.floor(nivel)) }), ...(jugadores > 0 && { jugadores: Math.min(12, Math.floor(jugadores)) }) },
    bitacora: {
      sesiones: Array.isArray(sesiones) ? sesiones.filter(esObjeto) : [],
      combates: Array.isArray(combates) ? combates.filter(esObjeto) : [],
      ...leerMundo(datos.bitacora),
      ...(Array.isArray(fichados) && { fichados: leerFichadas(fichados) }),
    },
    filas: (Array.isArray(datos.filas) ? datos.filas : [])
      .filter((f) => viaja(f) && imagenSana(f))
      .map((f) => ({ clave_regla: f.clave_regla.slice(0, 120), titulo: texto(f.titulo, 200) || 'Sin título', descripcion: texto(f.descripcion, 10000), valor_regla: esObjeto(f.valor_regla) ? f.valor_regla : {}, esta_activa: true })),
  };
}

// Las filas completas con las que se crea: lo que viaja y lo público de su mundo.
export const filasIniciales = ({ filas = [], bitacora }) => conFechas([...filas, ...filasDeMundo(mundoDe(bitacora))]);
