import { PX_POR_NIVEL_DESAFIO } from '../../motor/datos/tablasEncuentro.js';
import { modificadorCaracteristica } from '../../motor/caracteristicas.js';
import { FUENTE_JUJUTSU } from '../../dominio/bestiario.js';

// Cálculos de mesa para las maldiciones. Las del documento traen su ficha; las
// propias son texto libre («45 (6d8 + 18)», «17+»…), así que se lee el primer
// número y, si no hay ninguno, se da un valor orientativo.

const primerNumero = (valor) => {
  const encontrado = String(valor ?? '').match(/\d+/);
  return encontrado ? Number(encontrado[0]) : null;
};

export function desafioNumerico(cr) {
  const encontrado = String(cr ?? '').match(/(\d+)(?:\s*\/\s*(\d+))?/);
  if (!encontrado) return null;
  const [, numerador, denominador] = encontrado;
  return Number(denominador) ? Number(numerador) / Number(denominador) : Number(numerador);
}

export function pxDeMaldicion(maldicion) {
  return PX_POR_NIVEL_DESAFIO[desafioNumerico(maldicion?.cr)] ?? 0;
}

function vidaOrientativa(maldicion) {
  return Math.max(8, Math.round(Math.sqrt(pxDeMaldicion(maldicion)) * 4));
}

// Las propias se guardan en la tabla de criaturas, enteras dentro de
// `caracteristicas`; la fuente las aparta del bestiario de D&D.
export function filaDeMaldicion({ id, ...maldicion }, usuarioId) {
  const medias = Object.fromEntries(['fue', 'des', 'con', 'int', 'sab', 'car'].map((c) => [c, 10]));
  return { id, propietario_id: usuarioId, es_srd: false, fuente: FUENTE_JUJUTSU, nombre: maldicion.nombre.trim(), tamano: 'Mediano', tipo: 'maldición', caracteristicas: { ...medias, maldicion } };
}

export function deFilaAMaldicion({ id, caracteristicas }) {
  const maldicion = caracteristicas?.maldicion;
  return maldicion?.nombre ? { ...maldicion, id, clave: id, propia: true } : null;
}

// Lo que necesita la iniciativa para meter una maldición en combate.
export function combateDeMaldicion(maldicion) {
  return {
    vida: primerNumero(maldicion.puntosGolpe) || vidaOrientativa(maldicion),
    armadura: primerNumero(maldicion.claseArmadura) ?? 12,
    energia: primerNumero(maldicion.energiaMaldita) ?? 0,
    iniciativa: maldicion.ficha ? modificadorCaracteristica(maldicion.ficha.car[1]) : 0,
  };
}
