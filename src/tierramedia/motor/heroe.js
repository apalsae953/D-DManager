import {
  calcularBonoCompetencia, calcularPercepcionPasiva, calcularPuntosVidaMaximos, calcularReservaDadosGolpe, calcularTodasSalvaciones,
  modificadorCaracteristica, resolverValorCaracteristica,
} from '../../motor/index.js';
import { tiradaPromedioDadoGolpe } from '../../motor/puntosDeVida.js';
import { CARACTERISTICAS_TM, HABILIDADES_TM } from '../../datos/tierramedia/habilidades.js';
import { obtenerCultura } from '../../datos/tierramedia/culturas.js';
import { ESTILOS, NIVELES_RECOMPENSA, NIVEL_MAXIMO, obtenerVocacion } from '../../datos/tierramedia/vocaciones.js';
import { VIRTUD_POR_CLAVE } from '../../datos/tierramedia/virtudes.js';
import { OFICIO_POR_CLAVE } from '../../datos/tierramedia/oficios.js';
import { claseDeArmadura, cargaDe, mejorasDeSalvacion } from './equipo.js';
import { estadoSombra } from './sombra.js';

// El motor del modo Tierra Media. La ficha guarda lo que se ha elegido y lo gastado; lo
// que da cada nivel sale siempre de aquí. Las virtudes suben la característica al
// ponerlas (`ponerVirtud`); todo lo demás que dan se calcula.

const CLAVES = CARACTERISTICAS_TM.map(([c]) => c);
const suma = (lista) => lista.reduce((a, b) => a + (Number(b) || 0), 0);

export const culturaDe = (h) => (h.cultura === 'propia' ? { clave: 'propia', etiqueta: 'Cultura propia', tamano: 'Mediano', velocidad: 30, nivelVida: 'comun', rasgos: [], ...h.cultura_propia } : obtenerCultura(h.cultura));
export const subculturaDe = (h) => culturaDe(h)?.subculturas?.find((s) => s.clave === h.subcultura);
export const vocacionDe = (h) => obtenerVocacion(h.vocacion);
export const sendaDe = (h) => (h.nivel >= 3 ? vocacionDe(h)?.sendas.find((s) => s.clave === h.senda) : undefined);
export const trasfondoDe = (h) => (h.trasfondo === 'propio' ? { clave: 'propio', etiqueta: 'Trasfondo propio', ...h.trasfondo_propio } : culturaDe(h)?.trasfondos?.find((t) => t.clave === h.trasfondo));
export const virtudesDe = (h) => (h.virtudes || []).map((v) => ({ ...(VIRTUD_POR_CLAVE[v.clave] || {}), ...v }));
export const tieneVirtud = (h, clave) => (h.virtudes || []).some((v) => v.clave === clave);

export const modificador = (h, c) => modificadorCaracteristica(resolverValorCaracteristica(h.caracteristicas?.[c]));

// De una tabla «desde este nivel, esto», lo que toca en `nivel`.
export const segunNivel = (tabla, nivel) => Object.entries(tabla || {}).filter(([desde]) => nivel >= desde).at(-1)?.[1];

// --- Rasgos -----------------------------------------------------------------------

// Lo que se ha elegido en los rasgos con opciones («Presa de cazador»).
export const eleccionDe = (h, rasgo) => rasgo.elige?.find((o) => o.clave === h.elecciones?.[rasgo.clave]);

const deVocacion = (h) => {
  const vocacion = vocacionDe(h);
  if (!vocacion) return [];
  const senda = sendaDe(h);
  return [
    ...vocacion.rasgos.map((r) => ({ ...r, de: vocacion.etiqueta })),
    ...(senda ? senda.rasgos.map((r) => ({ ...r, de: senda.etiqueta })) : []),
  ]
    .filter((r) => r.nivel <= h.nivel)
    .map((r) => {
      const elegido = eleccionDe(h, r);
      return elegido ? { ...r, etiqueta: elegido.etiqueta, nombre: elegido.nombre, texto: elegido.texto, rasgo: r.etiqueta } : r;
    });
};

const conId = (r, prefijo) => ({ ...r, id: r.id || `${prefijo}:${r.clave}` });

// Todo lo que sabe hacer, en grupos: [{ clave, etiqueta, rasgos }].
export function rasgosDeHeroe(h) {
  const cultura = culturaDe(h);
  const subcultura = subculturaDe(h);
  return [
    { clave: 'vocacion', etiqueta: 'Vocación', rasgos: deVocacion(h).map((r) => conId(r, 'v')).sort((a, b) => a.nivel - b.nivel) },
    { clave: 'virtudes', etiqueta: 'Virtudes', rasgos: virtudesDe(h).map((v) => ({ ...v, id: `virtud:${v.id || v.clave}`, etiqueta: v.etiqueta || v.nombre })) },
    { clave: 'estilos', etiqueta: 'Estilo de combate', rasgos: (h.estilos || []).filter((e) => ESTILOS[e]).map((e) => conId({ clave: e, ...ESTILOS[e] }, 'estilo')) },
    { clave: 'cultura', etiqueta: cultura?.etiqueta || 'Cultura', rasgos: [...(cultura?.rasgos || []), ...(subcultura?.rasgos || [])].map((r, i) => conId(r.clave ? r : { ...r, clave: `propio-${i}` }, 'c')) },
    { clave: 'propios', etiqueta: 'Otros', rasgos: (h.rasgos || []).map((r) => ({ ...r, etiqueta: r.etiqueta || r.nombre || 'Sin nombre', propio: true })) },
  ].filter((g) => g.rasgos.length);
}

export function usosMaximos(rasgo, h, derivado) {
  const de = rasgo.usos?.de;
  if (!de) return 0;
  if (de === 'competencia') return derivado.bonoCompetencia.valor;
  if (CLAVES.includes(de)) return Math.max(1, derivado.modificadores[de]);
  return Number(de) || 0;
}
// Cada cuánto vuelven sus usos. Las rimas de saber mejoran al nivel 5.
export const descansoDe = (rasgo, nivel) => (rasgo.usos?.corto && nivel >= rasgo.usos.corto ? 'corto' : rasgo.usos?.descanso || 'largo');

export function usosDe(rasgo, h, derivado) {
  const maximo = usosMaximos(rasgo, h, derivado);
  const gastados = Math.min(maximo, h.usos_rasgos?.[rasgo.id] || 0);
  return { maximo, gastados, quedan: maximo - gastados, agotado: maximo > 0 && gastados >= maximo };
}

// --- Competencias -------------------------------------------------------------------

const uniones = (h) => [culturaDe(h), subculturaDe(h), vocacionDe(h), sendaDe(h)].filter(Boolean);
export function competenciasDe(h) {
  const de = (campo) => [...new Set([...uniones(h).flatMap((x) => x[campo] || []), ...(h[`${campo}_extra`] || [])])];
  const oficio = (h.oficios || []).filter((o) => o.clave === 'armas' && o.eleccion).map((o) => o.eleccion);
  const maestria = virtudesDe(h).flatMap((v) => (v.eleccion?.arma ? [v.eleccion.arma] : []));
  const senda = sendaDe(h);
  const herramientas = [...new Set([...(h.herramientas || []), ...virtudesDe(h).flatMap((v) => (v.eleccion?.herramienta ? [v.eleccion.herramienta] : [])), ...(senda?.herramienta ? [senda.herramienta] : [])])];
  const doble = [...new Set([...(h.herramientas_doble || []), ...virtudesDe(h).flatMap((v) => (v.eleccion?.periciaHerramienta ? [v.eleccion.periciaHerramienta] : [])), ...(senda?.herramienta && (h.herramientas || []).includes(senda.herramienta) ? [senda.herramienta] : []), ...(tieneVirtud(h, 'arte-fumar') ? ['pipa'] : [])])];
  return { armas: [...de('armas'), ...oficio, ...maestria], armaduras: de('armaduras'), herramientas, herramientasDobles: doble.filter((x) => herramientas.includes(x)) };
}

// Competente o experto en cada habilidad, sumando lo que dan la senda y las virtudes.
export function habilidadesCompetentes(h) {
  const competente = new Set(h.competencias_habilidad?.competente || []);
  const pericia = new Set((h.competencias_habilidad?.pericia || []).filter((x) => competente.has(x)));
  const oDoble = (clave) => (competente.has(clave) ? pericia.add(clave) : competente.add(clave));
  virtudesDe(h).forEach((v) => {
    if (v.clave === 'maestria' && v.eleccion?.habilidad) competente.add(v.eleccion.habilidad);
    else if (v.eleccion?.habilidad) oDoble(v.eleccion.habilidad);
    (v.odoble || []).forEach(oDoble);
    (v.doble || []).forEach((c) => competente.add(c) && pericia.add(c));
    if (v.eleccion?.pericia) pericia.add(v.eleccion.pericia);
  });
  const senda = sendaDe(h);
  if (senda?.habilidad) oDoble(senda.habilidad);
  (senda?.eligeHabilidad ? h.elecciones?.[`${senda.clave}-habilidades`] || [] : []).forEach(oDoble);
  return { competente, pericia: new Set([...pericia].filter((x) => competente.has(x))) };
}

export function habilidadesDe(h, bono) {
  const { competente, pericia } = habilidadesCompetentes(h);
  const virtudes = virtudesDe(h);
  const senda = sendaDe(h);
  const recadero = h.vocacion === 'mensajero' && h.nivel >= 3 ? Math.floor(bono / 2) : 0;
  return Object.fromEntries(
    HABILIDADES_TM.map(({ clave, caracteristica }) => {
      const veces = pericia.has(clave) ? 2 : competente.has(clave) ? 1 : 0;
      const deVirtud = virtudes.reduce((t, v) => t + (v.suma?.[clave] ? Math.max(1, modificador(h, v.suma[clave])) : 0), 0);
      const deSenda = senda?.clave === 'espia' && ['perspicacia', 'percepcion'].includes(clave) ? modificador(h, 'int') : senda?.clave === 'curacion' && clave === 'medicina' ? modificador(h, 'sab') : 0;
      return [clave, { valor: modificador(h, caracteristica) + (veces ? bono * veces : recadero) + deVirtud + deSenda, veces }];
    })
  );
}

export function salvacionesDe(h, bono) {
  const deVirtudes = virtudesDe(h).flatMap((v) => (v.salvacion && v.eleccion?.salvacion ? [v.eleccion.salvacion] : []));
  const deTactica = h.senda === 'cazador' && h.nivel >= 7 && h.elecciones?.['tactica-defensiva'] === 'resistencia-firme' ? [h.elecciones['resistencia-firme']] : [];
  const competentes = [...new Set([...(h.competencias_salvacion || []), ...deVirtudes, ...deTactica].filter(Boolean))];
  const base = calcularTodasSalvaciones({ ...h, competencias_salvacion: competentes }, bono);
  const gallardo = h.vocacion === 'capitan' && h.nivel >= 3 ? Math.floor(bono / 2) : 0;
  const objetos = mejorasDeSalvacion(h);
  return Object.fromEntries(
    CLAVES.map((c) => {
      const competente = competentes.includes(c);
      const deVirtud = virtudesDe(h).reduce((t, v) => t + (v.sumaSalvacion?.[c] ? Math.max(1, modificador(h, v.sumaSalvacion[c])) : 0), 0);
      return [c, { valor: base[c] + (competente ? 0 : gallardo) + deVirtud + objetos, competente, ventaja: ventajaEnSalvacion(h, c) }];
    })
  );
}
const ventajaEnSalvacion = (h, c) => {
  const virtud = virtudesDe(h).find((v) => v.ventajaSalvacion?.includes(c));
  if (virtud) return virtud.etiqueta;
  return c === 'fue' && sendaDe(h)?.clave === 'matador' && h.nivel >= 7 ? 'Curtido en la guerra' : null;
};

// --- Cifras -------------------------------------------------------------------------

const mejorasDe = (h, tipo) => (h.mejoras || []).filter((m) => m.tipo === tipo).length;

function vidaDe(h) {
  const dado = vocacionDe(h)?.dado || 8;
  const matador = sendaDe(h)?.clave === 'matador' ? 1 : 0;
  const porNivel = (culturaDe(h)?.vidaPorNivel || 0) + suma(virtudesDe(h).map((v) => v.vidaPorNivel)) + matador + (Number(h.puntos_vida?.extra_por_nivel) || 0);
  const { valor, anulado } = calcularPuntosVidaMaximos({ ...h, puntos_vida: { ...h.puntos_vida, extra_por_nivel: porNivel } }, dado);
  // Pasado el nivel 10: el primer dado de más es un d12 y los siguientes, d6.
  const extra = suma(Array.from({ length: mejorasDe(h, 'dado') }, (_, i) => Math.max(1, tiradaPromedioDadoGolpe(i ? 6 : 12) + modificador(h, 'con'))));
  const maximo = anulado ? valor : valor + extra;
  return {
    maximo,
    anulado,
    actual: Math.min(maximo, h.puntos_vida?.actual ?? maximo),
    temporales: Number(h.puntos_vida?.temporales) || 0,
    dadosGolpe: calcularReservaDadosGolpe(h.nivel + mejorasDe(h, 'dado'), h.puntos_vida?.dados_golpe_usados),
    tamanoDadoGolpe: dado,
  };
}

export const dadosFurtivos = (h) => {
  const deVocacion = segunNivel(vocacionDe(h)?.furtivo, h.nivel) || 0;
  const deSenda = segunNivel(sendaDe(h)?.furtivo, h.nivel) || 0;
  const total = deVocacion + deSenda + mejorasDe(h, 'furtivo');
  return total ? `${total}d6` : null;
};

const pasoLigero = (h, ca) => (h.vocacion === 'mensajero' && ca.puesta?.subtipo !== 'Pesada' ? (h.nivel >= 10 ? 15 : h.nivel >= 6 ? 10 : 5) : 0);

export function recalcularHeroe(h) {
  const cultura = culturaDe(h);
  const vocacion = vocacionDe(h);
  const senda = sendaDe(h);
  const modificadores = Object.fromEntries(CLAVES.map((c) => [c, modificador(h, c)]));
  const bonoCompetencia = calcularBonoCompetencia(h);
  const bono = bonoCompetencia.valor;
  const habilidades = habilidadesDe(h, bono);
  const pasiva = calcularPercepcionPasiva(h, bono, false, false);
  const deIniciativa = senda?.clave === 'heraldo' ? modificadores.car : senda?.clave === 'incursor' ? modificadores.sab : 0;
  const ca = claseDeArmadura(h);
  const carga = cargaDe(h);
  const conocidos = (h.oficios || []).map((o) => ({ ...OFICIO_POR_CLAVE[o.clave], ...o }));
  const espacios = h.vocacion === 'erudito' ? vocacion.espacios[Math.min(h.nivel, NIVEL_MAXIMO) - 1] + mejorasDe(h, 'oficio') : conocidos.length;

  return {
    clase: vocacion && { ...vocacion, etiqueta: vocacion.etiqueta },
    cultura,
    subcultura: subculturaDe(h),
    vocacion,
    senda,
    modificadores,
    bonoCompetencia,
    puntosVida: vidaDe(h),
    claseArmadura: h.clase_armadura?.anulacion?.activada ? { ...ca, valor: h.clase_armadura.anulacion.valor, anulado: true } : { ...ca, anulado: false },
    modificadorIniciativa: modificadores.des + deIniciativa + (Number(h.iniciativa_extra) || 0),
    percepcionPasiva: { valor: pasiva.anulado ? pasiva.valor : 10 + habilidades.percepcion.valor, anulado: Boolean(pasiva.anulado) },
    velocidad: Math.max(0, (cultura?.velocidad || 30) + pasoLigero(h, ca) + (Number(h.velocidad_extra) || 0) - carga.frena),
    carga,
    salvaciones: salvacionesDe(h, bono),
    habilidades,
    competencias: competenciasDe(h),
    furtivo: dadosFurtivos(h),
    dadoSaber: segunNivel(vocacion?.dadoSaber, h.nivel) || null,
    oficios: { conocidos, espacios, gastados: Math.min(espacios, Number(h.espacios_oficio?.gastados) || 0) },
    sombra: estadoSombra(h),
  };
}

// --- Lo que se elige al subir ----------------------------------------------------------

// Cuántas cosas de cada tipo ha ganado por nivel.
export function cuposDe(h) {
  const vocacion = vocacionDe(h);
  if (!vocacion) return { virtudes: 0, oficios: 0, recompensas: 0, estilos: 0, enemigos: 0, tierras: 0, pericias: 0 };
  const hasta = (niveles) => (niveles || []).filter((n) => n <= h.nivel).length;
  const senda = sendaDe(h);
  const eruditos = vocacion.espacios ? vocacion.espacios[Math.min(h.nivel, NIVEL_MAXIMO) - 1] : 0;
  // A ciertos niveles se puede cambiar la virtud por un oficio.
  const cambiables = hasta(vocacion.oficioOVirtud);
  const cambiados = eruditos ? 0 : Math.min(cambiables, Math.max(0, (h.oficios || []).length - mejorasDe(h, 'oficio')));
  return {
    virtudes: hasta(vocacion.virtud) + cambiables - cambiados + (culturaDe(h)?.virtud ? 1 : 0) + mejorasDe(h, 'virtud'),
    oficios: eruditos + cambiados + mejorasDe(h, 'oficio'),
    oficiosPosibles: eruditos + cambiables + mejorasDe(h, 'oficio'),
    recompensas: hasta(NIVELES_RECOMPENSA) + mejorasDe(h, 'recompensa'),
    estilos: (vocacion.nivelEstilo && vocacion.nivelEstilo <= h.nivel ? 1 : 0) + (senda?.estilos ? 1 : 0) + mejorasDe(h, 'estilo'),
    enemigos: segunNivel(vocacion.enemigos, h.nivel) || 0,
    tierras: segunNivel(vocacion.tierras, h.nivel) || 0,
    pericias: hasta(vocacion.pericias) * 2,
  };
}
export const estilosPosibles = (h) => [...new Set([...(vocacionDe(h)?.estilos || []), ...(sendaDe(h)?.estilos || []), ...(mejorasDe(h, 'estilo') ? Object.keys(ESTILOS) : [])])];

// Mejoras que ya tocan por encima del nivel 10: una por cada 10.000 de experiencia.
export const mejorasPosibles = (h) => (h.nivel >= NIVEL_MAXIMO ? Math.max(0, Math.floor(((Number(h.puntos_experiencia) || 0) - 64000) / 10000)) : 0);

const recompensasPuestas = (h) => (h.equipo || []).reduce((t, o) => t + (o.recompensas || []).filter((r) => !r.oficio).length, 0);
const cuentaPericias = (h) => (h.competencias_habilidad?.pericia || []).length + (h.herramientas_doble || []).length;

// Repaso con el manual: qué falta por elegir y qué se sale de lo normal. Avisa, no bloquea.
export function repasoDe(h) {
  const cupos = cuposDe(h);
  const vocacion = vocacionDe(h);
  const senda = sendaDe(h);
  const avisos = [];
  const mirar = (clave, tiene, toca, uno, varios) => {
    if (tiene < toca) avisos.push({ clave, falta: true, texto: `Te ${toca - tiene === 1 ? `queda por elegir ${uno}` : `quedan por elegir ${toca - tiene} ${varios}`}.` });
    else if (tiene > toca) avisos.push({ clave, falta: false, texto: `Tienes ${tiene} ${varios} y a nivel ${h.nivel} ${toca === 1 ? 'toca 1' : `tocan ${toca}`}.` });
  };
  if (!vocacion) return avisos;
  if (h.nivel >= 3 && !senda) avisos.push({ clave: 'senda', falta: true, texto: `Te queda por elegir ${{ Título: 'tu título', Camino: 'tu camino', Senda: 'tu senda', Tradición: 'tu tradición', Especialidad: 'tu especialidad', Juramento: 'tu juramento' }[vocacion.senda.palabra]}.` });
  mirar('estilo', (h.estilos || []).length, cupos.estilos, 'un estilo de combate', 'estilos de combate');
  mirar('virtudes', (h.virtudes || []).filter((v) => v.clave !== 'propia').length, cupos.virtudes, 'una virtud', 'virtudes');
  mirar('oficios', (h.oficios || []).length, cupos.oficios, 'un oficio', 'oficios');
  mirar('recompensas', recompensasPuestas(h), cupos.recompensas, 'una recompensa para tu equipo', 'recompensas');
  mirar('enemigos', (h.enemigos || []).length, cupos.enemigos, 'un enemigo predilecto', 'enemigos predilectos');
  mirar('tierras', (h.tierras || []).length, cupos.tierras, 'una tierra guardada', 'tierras guardadas');
  mirar('pericias', cuentaPericias(h), cupos.pericias, 'una doble competencia', 'dobles competencias');
  deVocacion({ ...h, elecciones: {} }).filter((r) => r.elige && !eleccionDe(h, r)).forEach((r) => avisos.push({ clave: r.clave, falta: true, texto: `Te queda por elegir: ${r.etiqueta.toLowerCase()}.` }));
  if (senda?.eligeHabilidad) mirar('senda-habilidades', (h.elecciones?.[`${senda.clave}-habilidades`] || []).length, senda.eligeHabilidad.n, 'una habilidad de tu senda', 'habilidades de tu senda');
  const extra = mejorasPosibles(h) - (h.mejoras || []).length;
  if (extra > 0) avisos.push({ clave: 'mejoras', falta: true, texto: `Tienes ${extra === 1 ? 'una mejora' : `${extra} mejoras`} por experiencia sin elegir.` });
  virtudesDe(h).filter((v) => v.grupo && v.grupo !== 'comun' && v.grupo !== h.cultura && h.cultura !== 'propia').forEach((v) => avisos.push({ clave: `virtud-${v.clave}`, falta: false, texto: `«${v.etiqueta}» es de otra cultura.` }));
  return avisos;
}

// --- Virtudes -------------------------------------------------------------------------

const puntos = (h, c, cuanto) => ({ ...h, caracteristicas: { ...h.caracteristicas, [c]: { ...h.caracteristicas[c], base: h.caracteristicas[c].base + cuanto } } });

// `eleccion.aumento` es una lista de características, una por punto. Nadie pasa de 20.
export function ponerVirtud(h, clave, eleccion = {}, id = crypto.randomUUID()) {
  let ficha = h;
  const aplicado = [];
  (eleccion.aumento || []).forEach((c) => {
    if (ficha.caracteristicas[c].base >= 20) return;
    ficha = puntos(ficha, c, 1);
    aplicado.push(c);
  });
  return { ...ficha, virtudes: [...(h.virtudes || []), { id, clave, eleccion, aplicado }] };
}
export function quitarVirtud(h, id) {
  const virtud = (h.virtudes || []).find((v) => v.id === id);
  if (!virtud) return h;
  const ficha = (virtud.aplicado || []).reduce((f, c) => puntos(f, c, -1), h);
  return { ...ficha, virtudes: h.virtudes.filter((v) => v.id !== id) };
}

// --- Usos y descansos -------------------------------------------------------------------

export function gastarUso(h, rasgo) {
  const { gastados, agotado } = usosDe(rasgo, h, recalcularHeroe(h));
  return agotado ? h : { ...h, usos_rasgos: { ...h.usos_rasgos, [rasgo.id]: gastados + 1 } };
}
export function devolverUso(h, rasgo) {
  const gastados = h.usos_rasgos?.[rasgo.id] || 0;
  return gastados ? { ...h, usos_rasgos: { ...h.usos_rasgos, [rasgo.id]: gastados - 1 } } : h;
}

// Lo que vuelve al descansar, además de la vida, que la lleva el motor común.
export function alDescansar(h, largo) {
  const vuelven = rasgosDeHeroe(h).flatMap((g) => g.rasgos).filter((r) => r.usos && (largo || descansoDe(r, h.nivel) === 'corto'));
  const usos = { ...h.usos_rasgos };
  vuelven.forEach((r) => delete usos[r.id]);
  const incansable = !largo && h.vocacion === 'mensajero' && h.nivel >= 10;
  // Los espacios que ocupan unas runas o una pieza hecha a mano no vuelven solos.
  const fijos = Math.min(Number(h.espacios_oficio?.gastados) || 0, Number(h.espacios_oficio?.ocupados) || 0);
  return { ...h, usos_rasgos: usos, espacios_oficio: { ...h.espacios_oficio, gastados: fijos }, ...(incansable ? { agotamiento: Math.max(0, (h.agotamiento || 0) - 1) } : {}) };
}

export function cambiarNivel(h, nivel, entradaVida) {
  const nuevo = Math.min(NIVEL_MAXIMO, Math.max(1, nivel));
  const porNivel = (h.puntos_vida?.por_nivel || []).filter((e) => e.nivel <= nuevo && !(entradaVida && e.nivel === nuevo));
  if (entradaVida && nuevo > h.nivel) porNivel.push({ nivel: nuevo, ...entradaVida });
  return { ...h, nivel: nuevo, puntos_vida: { ...h.puntos_vida, por_nivel: porNivel } };
}
