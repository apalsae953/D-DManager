import { normalizar } from './busqueda.js';

// Cuentas para meter gente en la iniciativa. Sirven para todos los modos.

export const tirarIniciativa = (modificador = 0) => 1 + Math.floor(Math.random() * 20) + (Number(modificador) || 0);

// Nombres de un grupo de criaturas iguales, siguiendo la cuenta de las que ya están:
// una sola es «Goblin»; si hay más, «Goblin 2», «Goblin 3»…
export function nombresDeGrupo(base, cuantos, enUso) {
  const numeros = enUso
    .filter((nombre) => nombre === base || (nombre.startsWith(`${base} `) && /^\d+$/.test(nombre.slice(base.length + 1))))
    .map((nombre) => Number(nombre.slice(base.length + 1)) || 1);
  if (!numeros.length && cuantos === 1) return [base];
  const desde = Math.max(0, ...numeros);
  return Array.from({ length: cuantos }, (_, i) => `${base} ${desde + i + 1}`);
}

// Criaturas iguales listas para la iniciativa: tiran una vez para todas y entran
// ocultas a los jugadores.
export function participantesDe(criatura, cuantos, enUso) {
  const iniciativa = tirarIniciativa(criatura.iniciativa);
  return nombresDeGrupo(criatura.nombre, cuantos, enUso).map((nombre_visible) => ({
    personaje_id: null,
    ...criatura.extra,
    nombre_visible,
    iniciativa,
    pv_actual: criatura.vida,
    pv_maximo: criatura.vida,
    clase_armadura: criatura.armadura,
    visible_para_jugadores: false,
  }));
}

export const TRAMOS_DESAFIO = [
  { clave: 'faciles', etiqueta: 'Hasta ½', desde: 0, hasta: 0.5 },
  { clave: 'medias', etiqueta: '1 a 4', desde: 1, hasta: 4 },
  { clave: 'duras', etiqueta: '5 a 10', desde: 5, hasta: 10 },
  { clave: 'jefes', etiqueta: '11 o más', desde: 11, hasta: Infinity },
];

const FRACCIONES = { 0.125: '⅛', 0.25: '¼', 0.5: '½' };
export const textoDesafio = (nd) => (nd === null || nd === undefined || nd === '' ? '—' : FRACCIONES[nd] || String(nd));

// Grupo aparte: las que se han fichado en la campaña desde la Bichopedia.
export const FICHADAS = 'fichadas';

// `criaturas`: { nombre, original, detalle, grupo, desafio (número o null), propia, fichada }.
export function filtrarCriaturas(criaturas, { texto = '', grupo = '', tramo = '', propias = false }) {
  const palabras = normalizar(texto).split(/\s+/).filter(Boolean);
  const rango = TRAMOS_DESAFIO.find((t) => t.clave === tramo);
  return criaturas
    .filter((c) => {
      if (propias && !c.propia) return false;
      if (grupo && c.grupo !== grupo && !(grupo === FICHADAS && c.fichada)) return false;
      if (rango && !(c.desafio >= rango.desde && c.desafio <= rango.hasta && c.desafio !== null)) return false;
      const donde = normalizar(`${c.nombre} ${c.original || ''} ${c.detalle || ''}`);
      return palabras.every((p) => donde.includes(p));
    })
    .sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'));
}
