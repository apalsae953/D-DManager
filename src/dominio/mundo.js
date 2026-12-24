import { escenaParaJugadores, leerHistoria, seguir, volver } from './historias.js';

// El mundo de quien dirige: historias, misiones, personajes no jugadores, facciones y
// línea temporal. Vive dentro de `partidas.bitacora`, que los jugadores nunca reciben.
// Lo que se marca como público se copia, sin las notas, a las filas `mesa:…`.

export const MUNDO_VACIO = { historias: [], misiones: [], pnj: [], facciones: [], sucesos: [] };
const LISTAS = Object.keys(MUNDO_VACIO);

export const mundoDe = (bitacora) => Object.fromEntries(LISTAS.map((l) => [l, Array.isArray(bitacora?.[l]) ? bitacora[l] : MUNDO_VACIO[l]]));
export const hayMundo = (bitacora) => LISTAS.some((l) => bitacora?.[l]?.length > 0);

const nuevoId = () => crypto.randomUUID();

export const TIPOS_MISION = { principal: 'Principal', secundaria: 'Secundaria' };
export const ESTADOS_MISION = { activa: 'En curso', completada: 'Completada', fallida: 'Fallida' };
export const TIPOS_FACCION = { faccion: 'Facción', lugar: 'Lugar', personaje: 'Personaje' };

export const nuevaMision = (datos) => ({ id: nuevoId(), titulo: '', texto: '', notas: '', recompensa: '', tipo: 'secundaria', estado: 'activa', publica: false, ...datos });
export const nuevoPnj = (datos) => ({ id: nuevoId(), nombre: '', papel: '', aspecto: '', personalidad: '', historia: '', objetivos: '', secreto: '', relaciones: [], cifras: { vida: 10, armadura: 10, iniciativa: 0, notas: '' }, muerto: false, publica: false, ...datos });
export const nuevaFaccion = (datos) => ({ id: nuevoId(), nombre: '', tipo: 'faccion', texto: '', notas: '', reputacion: 0, publica: false, ...datos });
export const nuevoSuceso = (datos) => ({ id: nuevoId(), titulo: '', fecha: '', texto: '', publica: false, ...datos });

// Lo que llega de un archivo o de la biblioteca: cada cosa con sus campos del tipo que
// toca. Lo que falte o venga mal queda como recién creado.
const NUEVAS = { misiones: nuevaMision, pnj: nuevoPnj, facciones: nuevaFaccion, sucesos: nuevoSuceso };
const conForma = (modelo, datos) =>
  Object.fromEntries(
    Object.entries(modelo).map(([campo, base]) => {
      const valor = datos?.[campo];
      if (Array.isArray(base)) return [campo, Array.isArray(valor) ? valor.slice(0, 100) : base];
      if (typeof base === 'object') return [campo, conForma(base, valor)];
      if (typeof base === 'string') return [campo, typeof valor === 'string' ? valor.slice(0, 20000) : base];
      return [campo, typeof valor === typeof base && (typeof base !== 'number' || Number.isFinite(valor)) ? valor : base];
    })
  );
export function leerMundo(datos) {
  const mundo = mundoDe(datos);
  const leer = (clave) => (cosa) => {
    const buena = { ...cosa, ...conForma(NUEVAS[clave](), cosa) };
    if (buena.relaciones) buena.relaciones = buena.relaciones.map((r) => conForma({ con: '', que: '' }, r));
    if (clave === 'misiones' && !Object.hasOwn(ESTADOS_MISION, buena.estado)) buena.estado = 'activa';
    if (clave === 'misiones' && !Object.hasOwn(TIPOS_MISION, buena.tipo)) buena.tipo = 'secundaria';
    if (clave === 'facciones') Object.assign(buena, { reputacion: acotar(buena.reputacion), tipo: Object.hasOwn(TIPOS_FACCION, buena.tipo) ? buena.tipo : 'faccion' });
    return buena;
  };
  const conId = (x) => x && typeof x === 'object' && typeof x.id === 'string';
  return {
    historias: mundo.historias.filter(conId).map(leerHistoria).filter(Boolean),
    ...Object.fromEntries(Object.keys(NUEVAS).map((clave) => [clave, mundo[clave].filter(conId).map(leer(clave))])),
  };
}

// --- Reputación: de -10 a 10 ----------------------------------------------------

export const LIMITE_REPUTACION = 10;
const acotar = (n) => Math.max(-LIMITE_REPUTACION, Math.min(LIMITE_REPUTACION, Math.round(Number(n) || 0)));
const TRATOS = [
  [-8, 'Enemistad a muerte'],
  [-4, 'Hostil'],
  [-1, 'Recelo'],
  [0, 'Neutral'],
  [3, 'Cordial'],
  [7, 'Alianza'],
  [10, 'Lealtad total'],
];
export const tratoDe = (reputacion) => TRATOS.find(([hasta]) => acotar(reputacion) <= hasta)[1];

// --- Listas ---------------------------------------------------------------------

export const poner = (mundo, lista, cosa) => ({
  ...mundo,
  [lista]: mundo[lista].some((x) => x.id === cosa.id) ? mundo[lista].map((x) => (x.id === cosa.id ? cosa : x)) : [...mundo[lista], cosa],
});
export const cambiarEn = (mundo, lista, id, cambios) => ({
  ...mundo,
  [lista]: mundo[lista].map((x) => (x.id === id ? { ...x, ...(typeof cambios === 'function' ? cambios(x) : cambios) } : x)),
});
export const quitarDe = (mundo, lista, id) => ({ ...mundo, [lista]: mundo[lista].filter((x) => x.id !== id) });
export function moverEn(mundo, lista, id, pasos) {
  const cosas = [...mundo[lista]];
  const i = cosas.findIndex((x) => x.id === id);
  const j = i + pasos;
  if (i < 0 || j < 0 || j >= cosas.length) return mundo;
  [cosas[i], cosas[j]] = [cosas[j], cosas[i]];
  return { ...mundo, [lista]: cosas };
}
export const cambiarHistoria = (mundo, id, cambio) => ({ ...mundo, historias: mundo.historias.map((h) => (h.id === id ? cambio(h) : h)) });

// --- Lo que provoca una decisión --------------------------------------------------

// Tipos: { tipo: 'faccion', ref, cantidad }, { tipo: 'mision', ref, estado } y
// { tipo: 'suceso', texto }. Devuelve el mundo cambiado y cómo volver atrás.
export function aplicarEfectos(mundo, efectos = []) {
  let nuevo = mundo;
  const deshacer = [];
  efectos.forEach((e) => {
    if (e.tipo === 'faccion') {
      const faccion = nuevo.facciones.find((f) => f.id === e.ref);
      if (!faccion || !e.cantidad) return;
      deshacer.push({ tipo: 'faccion', ref: e.ref, antes: faccion.reputacion });
      nuevo = cambiarEn(nuevo, 'facciones', e.ref, { reputacion: acotar(faccion.reputacion + e.cantidad) });
    } else if (e.tipo === 'mision') {
      const mision = nuevo.misiones.find((m) => m.id === e.ref);
      if (!mision) return;
      deshacer.push({ tipo: 'mision', ref: e.ref, antes: mision.estado, publica: mision.publica });
      // Una misión que empieza por una decisión ya la conocen los jugadores.
      nuevo = cambiarEn(nuevo, 'misiones', e.ref, { estado: e.estado, publica: true });
    } else if (e.tipo === 'suceso' && e.texto?.trim()) {
      const suceso = nuevoSuceso({ titulo: e.texto.trim(), publica: true });
      deshacer.push({ tipo: 'suceso', ref: suceso.id });
      nuevo = poner(nuevo, 'sucesos', suceso);
    }
  });
  return { mundo: nuevo, deshacer };
}

function revertirEfectos(mundo, deshacer = []) {
  return [...deshacer].reverse().reduce((m, d) => {
    if (d.tipo === 'faccion') return cambiarEn(m, 'facciones', d.ref, { reputacion: d.antes });
    if (d.tipo === 'mision') return cambiarEn(m, 'misiones', d.ref, { estado: d.antes, publica: d.publica });
    return quitarDe(m, 'sucesos', d.ref);
  }, mundo);
}

export function decidir(mundo, historiaId, opcionId) {
  const historia = mundo.historias.find((h) => h.id === historiaId);
  const opcion = historia?.escenas[historia.actual]?.opciones.find((o) => o.id === opcionId);
  if (!historia?.escenas[opcion?.destino]) return mundo;
  const { mundo: despues, deshacer } = aplicarEfectos(mundo, opcion.efectos);
  return cambiarHistoria(despues, historiaId, (h) => seguir(h, opcionId, deshacer.length ? deshacer : null));
}

export function desandar(mundo, historiaId) {
  const historia = mundo.historias.find((h) => h.id === historiaId);
  if (!historia) return mundo;
  const { historia: anterior, paso } = volver(historia);
  return cambiarHistoria(revertirEfectos(mundo, paso?.deshacer), historiaId, () => anterior);
}

// --- Lo que ven los jugadores -----------------------------------------------------

export const PREFIJO_HISTORIA = 'mesa:historia:';
export const PREFIJO_MISION = 'mesa:mision:';
export const PREFIJO_PNJ = 'mesa:pnj:';
export const PREFIJO_FACCION = 'mesa:faccion:';
export const PREFIJO_SUCESO = 'mesa:suceso:';

// Todo lo público, como filas: { [clave]: { titulo, texto, valor } }.
export function filasPublicas(mundo) {
  const filas = {};
  mundo.historias.forEach((h) => {
    const escena = escenaParaJugadores(h);
    if (escena) filas[PREFIJO_HISTORIA + h.id] = escena;
  });
  mundo.misiones.filter((m) => m.publica && m.titulo.trim()).forEach((m) => {
    filas[PREFIJO_MISION + m.id] = { titulo: m.titulo, texto: m.texto, valor: { tipo: m.tipo, estado: m.estado, recompensa: m.recompensa } };
  });
  mundo.pnj.filter((p) => p.publica && p.nombre.trim()).forEach((p) => {
    filas[PREFIJO_PNJ + p.id] = { titulo: p.nombre, texto: p.aspecto, valor: { papel: p.papel, muerto: Boolean(p.muerto) } };
  });
  mundo.facciones.filter((f) => f.publica && f.nombre.trim()).forEach((f) => {
    filas[PREFIJO_FACCION + f.id] = { titulo: f.nombre, texto: f.texto, valor: { tipo: f.tipo, reputacion: f.reputacion } };
  });
  mundo.sucesos.forEach((s, orden) => {
    if (s.publica && s.titulo.trim()) filas[PREFIJO_SUCESO + s.id] = { titulo: s.titulo, texto: s.texto, valor: { fecha: s.fecha, orden } };
  });
  return filas;
}

// Qué filas hay que escribir (con sus datos) y cuáles quitar (null) al cambiar el mundo.
export function cambiosPublicos(antes, despues) {
  const viejas = filasPublicas(antes);
  const nuevas = filasPublicas(despues);
  const cambios = {};
  Object.entries(nuevas).forEach(([clave, datos]) => {
    if (JSON.stringify(datos) !== JSON.stringify(viejas[clave])) cambios[clave] = datos;
  });
  Object.keys(viejas).forEach((clave) => {
    if (!nuevas[clave]) cambios[clave] = null;
  });
  return cambios;
}
