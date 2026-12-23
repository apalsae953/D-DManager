import { normalizar } from './busqueda.js';

// Reglamento en `public/normas/<versión>/`: `indice.json` con los capítulos y un
// archivo por capítulo, que es una lista de nodos en el orden del documento:
//   { i: identificador, n: nivel del título (1 a 4), t: título, p: página, b: bloques }
// El árbol sale de los niveles: los hijos de un nodo son los que le siguen con un
// nivel mayor.

export const VERSIONES = [
  {
    clave: '2024',
    etiqueta: 'Reglas de 2024',
    corta: '5.2.1',
    pdf: 'https://media.dndbeyond.com/compendium-images/srd/5.2/SP_SRD_CC_v5.2.1.pdf',
    atribucion:
      'Esta obra incluye material procedente del documento de referencia del sistema 5.2.1 ("SRD 5.2.1") de Wizards of the Coast LLC, disponible en https://www.dndbeyond.com/srd. La licencia sobre el SRD 5.2.1 se concede de acuerdo con la licencia internacional de atribución/reconocimiento 4.0 de Creative Commons, disponible en https://creativecommons.org/licenses/by/4.0/legalcode.',
  },
  {
    clave: '2014',
    etiqueta: 'Reglas de 2014',
    corta: '5.1',
    pdf: 'https://media.dndbeyond.com/compendium-images/srd/5.1/SRD_CC_v5.1_ES.pdf',
    atribucion:
      'Esta obra incluye materiales extraídos del Documento de referencia del sistema 5.1 ("SRD 5.1") de Wizards of the Coast LLC, que está disponible en https://dnd.wizards.com/es/resources/systems-reference-document. El SRD 5.1 tiene la licencia Creative Commons Atribución/Reconocimiento 4.0 Licencia Pública Internacional, que está disponible en https://creativecommons.org/licenses/by/4.0/legalcode.es.',
  },
];

// Hasta dónde llega lo que cuelga de un nodo (sin incluir esa posición).
export function finDeRama(nodos, desde) {
  let i = desde + 1;
  while (i < nodos.length && nodos[i].n > nodos[desde].n) i++;
  return i;
}

export function hijosDe(nodos, desde) {
  const fin = finDeRama(nodos, desde);
  const hijos = [];
  for (let i = desde + 1; i < fin; i = finDeRama(nodos, i)) hijos.push(i);
  return hijos;
}

// Los títulos por los que se llega a un nodo, del capítulo hacia dentro.
export function caminoDe(nodos, indice) {
  const camino = [];
  for (let i = indice - 1, nivel = nodos[indice].n; i >= 0 && nivel > 1; i--) {
    if (nodos[i].n < nivel) {
      camino.unshift(i);
      nivel = nodos[i].n;
    }
  }
  return camino;
}

export const sinEtiquetas = (html) => String(html ?? '').replace(/<\/?[bi]>/g, '');

const TEXTO_DE = {
  q: ([, parrafos, titulo]) => [titulo, ...parrafos],
  g: ([, , celdas]) => celdas,
  c: ([, filas]) => filas.map((f) => f.join(' ')),
  t: ([, t]) => [t.c, ...(t.s || []).map((s) => s[2]), ...(t.h || []), ...t.r.flat()],
};
export const textoDeBloque = (bloque) => (TEXTO_DE[bloque[0]]?.(bloque) || [bloque[1]]).filter(Boolean).map(sinEtiquetas).join(' ');

const TOPE_JUNTO = 12000; // letras que se enseñan de una vez

// Qué se enseña al abrir un nodo: él y todo lo que cuelga si cabe en una lectura
// razonable; si no, lo suyo y una lista con sus apartados.
export function loQueSeVe(nodos, indice) {
  const fin = finDeRama(nodos, indice);
  let letras = 0;
  for (let i = indice; i < fin && letras <= TOPE_JUNTO; i++) letras += JSON.stringify(nodos[i].b).length;
  return letras <= TOPE_JUNTO ? { desde: indice, hasta: fin, hijos: [] } : { desde: indice, hasta: indice + 1, hijos: hijosDe(nodos, indice) };
}

// Lista plana para buscar en todos los capítulos ya cargados.
// `capitulos`: [{ id, t, nodos }].
export function prepararBusqueda(capitulos) {
  return capitulos.flatMap(({ id, nodos }) =>
    nodos.map((nodo, indice) => {
      const texto = nodo.b.map(textoDeBloque).join(' ');
      return { capitulo: id, indice, id: nodo.i, titulo: nodo.t, texto, tituloLlano: normalizar(nodo.t), textoLlano: normalizar(texto) };
    })
  );
}

function puntos(entrada, palabras, frase) {
  const { tituloLlano: titulo, textoLlano: texto } = entrada;
  if (titulo === frase) return 100;
  if (titulo.startsWith(frase)) return 80;
  if (titulo.includes(frase)) return 70;
  if (palabras.every((p) => titulo.includes(p))) return 60;
  if (!palabras.every((p) => titulo.includes(p) || texto.includes(p))) return 0;
  return (palabras.some((p) => titulo.includes(p)) ? 40 : 10) + (texto.includes(frase) ? 15 : 0);
}

export const palabrasDe = (consulta) => normalizar(consulta).split(/\s+/).filter((p) => p.length > 1);

export function buscarNormas(entradas, consulta) {
  const palabras = palabrasDe(consulta);
  if (!palabras.length) return [];
  const frase = normalizar(consulta).replace(/\s+/g, ' ');
  return entradas
    .map((entrada) => ({ entrada, puntos: puntos(entrada, palabras, frase) }))
    .filter((r) => r.puntos)
    .sort((a, b) => b.puntos - a.puntos || a.entrada.titulo.length - b.entrada.titulo.length)
    .map((r) => r.entrada);
}

// Parte un texto en trozos y marca los que coinciden, sin tener en cuenta tildes ni
// mayúsculas. Al quitar tildes una letra sigue siendo una letra, así que las
// posiciones del texto llano valen para el original.
const llano = (texto) => Array.from(texto, (letra) => letra.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().slice(0, letra.length) || letra).join('');

export function marcar(texto, palabras) {
  if (!palabras.length || !texto) return [{ texto, marcado: false }];
  const donde = llano(texto);
  const zonas = [];
  for (const palabra of palabras) {
    for (let i = donde.indexOf(palabra); i !== -1; i = donde.indexOf(palabra, i + palabra.length)) zonas.push([i, i + palabra.length]);
  }
  zonas.sort((a, b) => a[0] - b[0]);
  const trozos = [];
  let hasta = 0;
  for (const [ini, fin] of zonas) {
    if (ini < hasta) continue;
    if (ini > hasta) trozos.push({ texto: texto.slice(hasta, ini), marcado: false });
    trozos.push({ texto: texto.slice(ini, fin), marcado: true });
    hasta = fin;
  }
  if (hasta < texto.length) trozos.push({ texto: texto.slice(hasta), marcado: false });
  return trozos;
}

// Un trozo del texto alrededor de la primera coincidencia.
export function extracto(texto, palabras, largo = 170) {
  const donde = llano(texto);
  const primeras = palabras.map((p) => donde.indexOf(p)).filter((i) => i >= 0);
  const desde = Math.max(0, (primeras.length ? Math.min(...primeras) : 0) - 50);
  const inicio = desde && texto.indexOf(' ', desde) + 1;
  const trozo = texto.slice(inicio, inicio + largo);
  return `${inicio ? '…' : ''}${trozo}${inicio + largo < texto.length ? '…' : ''}`;
}
