import { claveDe } from '../motor/claves.js';
import { normalizar } from './busqueda.js';
import { finDeRama, sinEtiquetas } from './normas.js';

// Lo que da cada nivel de una clase, sacado de la tabla y del texto de las normas de
// 2014 (`public/normas/2014/<clase>.json`).

export const CLASES_CON_CAMINO = ['barbaro', 'bardo', 'brujo', 'clerigo', 'druida', 'explorador', 'guerrero', 'hechicero', 'mago', 'monje', 'paladin', 'picaro'];
export const clasesDe = (personaje) =>
  (personaje.es_multiclase && personaje.niveles_multiclase?.length ? personaje.niveles_multiclase : [personaje])
    .map(({ clase, subclase, nivel }) => ({ clase: claveDe(clase), subclase, nivel: Number(nivel) || 1 }))
    .filter(({ clase }) => CLASES_CON_CAMINO.includes(clase));

const limpio = (t) => normalizar(sinEtiquetas(t)).replace(/\s*\([^)]*\)/g, '').trim();
const DE_SUBCLASE = /^rasgos? de(l| la)? /;

export function caminoDeClase(nodos) {
  const tabla = nodos.flatMap((n) => n.b).find((b) => b[0] === 't' && b[1].r.length === 20 && /^nivel/i.test(b[1].h?.[0] || ''))?.[1];
  if (!tabla) return [];
  const columna = tabla.h.findIndex((h) => /^rasgos/i.test(h));
  const titulos = new Map(nodos.map((n, i) => [limpio(n.t), i]).reverse());
  const buscar = (rasgo) => {
    const clave = limpio(rasgo);
    return titulos.get(clave) ?? titulos.get(clave.replace(/^mejoras? de(l| la)? /, '')) ?? null;
  };
  return tabla.r.map((fila, i) => ({
    nivel: i + 1,
    rasgos: sinEtiquetas(fila[columna])
      .split(/,\s*/)
      .filter((r) => r && r !== '—')
      .map((r) => {
        const nombre = r[0].toUpperCase() + r.slice(1);
        const deSubclase = DE_SUBCLASE.test(limpio(r));
        return { nombre, deSubclase, nodo: deSubclase ? null : buscar(r) };
      }),
  }));
}

// El texto de un rasgo: su apartado y lo que cuelga de él.
export const textoDe = (nodos, nodo) => nodos.slice(nodo, finDeRama(nodos, nodo));

// Los rasgos de la subclase, si es de las que traen las normas, con el nivel que dice
// su primera frase («A partir de nivel 6…»).
// Las normas llaman de otra manera a alguna.
const EN_LAS_NORMAS = { 'juramento de devocion': 'juramento de entrega' };

export function rasgosDeSubclase(nodos, subclase, primero = 1) {
  const suya = limpio(subclase || '');
  const clave = EN_LAS_NORMAS[suya] || suya;
  if (clave.length < 4) return [];
  const i = nodos.findIndex((n, j) => j > 0 && (limpio(n.t) === clave || limpio(n.t).endsWith(` ${clave}`) || limpio(n.t).startsWith(`${clave} `) || clave.endsWith(` ${limpio(n.t)}`)) && finDeRama(nodos, j) - j > 2);
  if (i < 0) return [];
  let ultimo = primero;
  return nodos.slice(i + 1, finDeRama(nodos, i)).flatMap((n, k) => {
    if (n.n !== nodos[i].n + 1) return [];
    const nivel = Number(/nivel (\d+)/i.exec(sinEtiquetas(n.b.map((b) => (typeof b[1] === 'string' ? b[1] : '')).join(' ')))?.[1]) || ultimo;
    ultimo = nivel;
    return [{ nombre: n.t, nivel, nodo: i + 1 + k }];
  });
}
