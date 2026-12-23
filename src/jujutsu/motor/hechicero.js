// Motor de reglas de "Jujutsu Kaisen 5e" (V.6).
//
// Reutiliza del motor de D&D todo lo que el suplemento hereda de 5e sin cambios
// (modificadores de característica, bono de competencia, salvaciones, habilidades
// y puntos de vida) y añade encima lo que es propio del sistema: la Energía
// Maldita como séptima puntuación, la Expansión de Dominio con su refinamiento,
// los Votos Vinculantes y la Técnica Maldita Inversa.
//
// Igual que en el motor de D&D, todo valor calculado respeta su `anulacion`
// para permitir el modo manual/homebrew.

import { defensasDeEquipo } from './armas.js';
import { claseDe } from './propias.js';
import {
  modificadorCaracteristica,
  resolverValorCaracteristica,
  calcularBonoCompetencia,
  calcularModificadorIniciativa,
  calcularPercepcionPasiva,
  calcularTodasSalvaciones,
  calcularTodasHabilidades,
  calcularPuntosVidaMaximos,
  calcularReservaDadosGolpe,
  SRD,
} from '../../motor/index.js';
import { FORMULAS_EM } from '../../datos/jujutsu/creacion.js';
import { REFINAMIENTO_DOMINIO, REFINAMIENTO_MAXIMO, DOMINIO } from '../../datos/jujutsu/reglas.js';
import { gradoSugeridoPorNivel } from '../../datos/jujutsu/grados.js';

export const PUNTUACION_EM_MAXIMA = 20;

// -----------------------------------------------------------------------------
// Energía Maldita
// -----------------------------------------------------------------------------

// La puntuación de EM puede ser propia (las razas la modifican directamente) o
// estar vinculada a Sabiduría o Carisma, como permite el documento.
export function resolverPuntuacionEM(hechicero) {
  const em = hechicero?.energia_maldita || {};
  if (em.anulacion_puntuacion?.activada) return Number(em.anulacion_puntuacion.valor) || 0;

  const vinculo = em.caracteristica_vinculada;
  if (vinculo === 'sab' || vinculo === 'car') {
    return resolverValorCaracteristica(hechicero?.caracteristicas?.[vinculo]);
  }
  return resolverValorCaracteristica(hechicero?.caracteristicas?.em);
}

export function modificadorEM(hechicero) {
  return modificadorCaracteristica(resolverPuntuacionEM(hechicero));
}

// ¿El personaje puede usar energía maldita? La clase Heavenly Restriction y la
// Restricción Celestial completa lo impiden por completo.
export function usaEnergiaMaldita(hechicero) {
  if (hechicero?.energia_maldita?.forzar_sin_em) return false;
  return !claseDe(hechicero)?.sinEnergiaMaldita;
}

// Máximo de EM según la fórmula de la clase.
export function calcularEnergiaMaldita(hechicero, bonoCompetencia) {
  const em = hechicero?.energia_maldita || {};

  if (!usaEnergiaMaldita(hechicero)) {
    return { maximo: 0, actual: 0, temporal: 0, anulado: false, disponible: false };
  }

  const temporal = Math.max(0, Number(em.temporal) || 0);

  if (em.anulacion?.activada) {
    const maximo = Math.max(0, Number(em.anulacion.valor) || 0);
    return { maximo, actual: acotarActual(em.actual, maximo), temporal, anulado: true, disponible: true };
  }

  const formula = FORMULAS_EM[claseDe(hechicero)?.formulaEM] || FORMULAS_EM['nivel-mod'];
  const nivel = Math.max(1, Number(hechicero?.nivel) || 1);
  const maximo = Math.max(0, formula.maximo({ nivel, mod: modificadorEM(hechicero), competencia: bonoCompetencia }));

  return { maximo, actual: acotarActual(em.actual, maximo), temporal, anulado: false, disponible: true };
}

function acotarActual(actual, maximo) {
  if (actual === null || actual === undefined) return maximo;
  return Math.min(Math.max(0, Number(actual) || 0), maximo);
}

export function calcularCDEnergiaMaldita(hechicero, bonoCompetencia) {
  const anulacion = hechicero?.energia_maldita?.anulacion_cd;
  if (anulacion?.activada) return { valor: Number(anulacion.valor) || 0, anulado: true };
  return { valor: 8 + modificadorEM(hechicero) + bonoCompetencia, anulado: false };
}

export function calcularAtaqueEnergiaMaldita(hechicero, bonoCompetencia) {
  return modificadorEM(hechicero) + bonoCompetencia;
}

// El Máximo Rendimiento requiere una puntuación de EM de 20.
export function tieneMaximoRendimiento(hechicero) {
  return usaEnergiaMaldita(hechicero) && resolverPuntuacionEM(hechicero) >= PUNTUACION_EM_MAXIMA;
}

// -----------------------------------------------------------------------------
// Técnica Maldita Inversa
// -----------------------------------------------------------------------------

export function calcularTecnicaInversa(hechicero) {
  const tmi = hechicero?.tecnica_inversa || {};
  if (!tmi.desbloqueada) return { desbloqueada: false, reserva: 0, reservaMaxima: 0 };

  const nivel = Math.max(1, Number(hechicero?.nivel) || 1);
  const reservaMaxima = Math.max(0, 5 * nivel * modificadorEM(hechicero));
  const reserva = tmi.reserva === null || tmi.reserva === undefined
    ? reservaMaxima
    : Math.min(Math.max(0, Number(tmi.reserva) || 0), reservaMaxima);

  return {
    desbloqueada: true,
    reserva,
    reservaMaxima,
    // 1 EM gastada cura 10 PG; regenerar un miembro cuesta 20 PG de la reserva.
    curacionPorPunto: 10,
    costeMiembro: 20,
    agotada: reserva <= 0,
  };
}

// -----------------------------------------------------------------------------
// Expansión de Dominio
// -----------------------------------------------------------------------------

export function beneficiosRefinamiento(puntos) {
  const valor = Math.min(Math.max(0, Number(puntos) || 0), REFINAMIENTO_MAXIMO);
  return REFINAMIENTO_DOMINIO.filter((b) => valor >= b.puntos);
}

export function siguienteBeneficioRefinamiento(puntos) {
  const valor = Math.min(Math.max(0, Number(puntos) || 0), REFINAMIENTO_MAXIMO);
  return REFINAMIENTO_DOMINIO.find((b) => valor < b.puntos) || null;
}

export function calcularDominio(hechicero, { modEM, bonoCompetencia }) {
  const dominio = hechicero?.dominio || {};
  if (!dominio.desbloqueado) {
    return { desbloqueado: false, refinamiento: 0, beneficios: [], siguienteBeneficio: REFINAMIENTO_DOMINIO[0] };
  }

  const refinamiento = Math.min(Math.max(0, Number(dominio.refinamiento) || 0), REFINAMIENTO_MAXIMO);
  const beneficios = beneficiosRefinamiento(refinamiento);
  const claves = new Set(beneficios.map((b) => b.puntos));

  // Barrera Resistente (800) duplica el refinamiento al calcular los PG del dominio.
  const refinamientoPG = claves.has(800) ? refinamiento * 2 : refinamiento;
  const puntosGolpeBase = 10 * Math.max(0, modEM) + refinamientoPG;

  // Expansiones Eficientes (700) resta el mod. de EM; Maestría Total (1000) el bono de competencia.
  let coste = Number(dominio.coste_em) > 0 ? Number(dominio.coste_em) : DOMINIO.costeBase;
  if (claves.has(700)) coste -= modEM;
  if (claves.has(1000)) coste -= bonoCompetencia;
  coste = Math.max(1, coste);

  let accion = DOMINIO.accionBase;
  if (claves.has(1000)) accion = 'Acción adicional';
  else if (claves.has(200)) accion = 'Acción';

  let duracion = DOMINIO.duracionBase;
  if (claves.has(1000)) duracion = '3 minutos';
  else if (claves.has(500)) duracion = '2 minutos';

  return {
    desbloqueado: true,
    refinamiento,
    refinamientoMaximo: REFINAMIENTO_MAXIMO,
    beneficios,
    siguienteBeneficio: siguienteBeneficioRefinamiento(refinamiento),
    puntosGolpe: {
      maximo: puntosGolpeBase,
      actual: dominio.puntos_golpe_actual === null || dominio.puntos_golpe_actual === undefined
        ? puntosGolpeBase
        : Math.min(Math.max(0, Number(dominio.puntos_golpe_actual) || 0), puntosGolpeBase),
    },
    costeEM: coste,
    accion,
    duracion,
    radioPies: DOMINIO.radioPies,
    activo: Boolean(dominio.activo),
    letal: dominio.letal !== false,
  };
}

// -----------------------------------------------------------------------------
// Clase de Armadura
// -----------------------------------------------------------------------------

// El suplemento usa la CA de 5e pero con sus propias defensas sin armadura:
// Juggernaut y Warrior usan 10 + DES + CON, Heavenly Restriction 10 + CON + DES,
// y la subraza Cursed Womb sustituye la base por 14 + CON.
const DEFENSAS_SIN_ARMADURA = {
  juggernaut: { formula: (mods) => 10 + mods.des + mods.con, etiqueta: 'Defensa sin armadura (Juggernaut)' },
  warrior: { formula: (mods) => 10 + mods.des + mods.con, etiqueta: 'Defensa sin armadura (Guerrero)' },
  'heavenly-restriction': {
    formula: (mods) => 10 + mods.con + mods.des,
    etiqueta: 'Resiliencia sobrenatural (Heavenly Restriction)',
  },
};

export function calcularClaseArmaduraJJK(hechicero) {
  const ca = hechicero.clase_armadura || {};
  if (ca.anulacion?.activada) return { valor: ca.anulacion.valor, anulado: true, desglose: 'Valor manual' };

  const mods = {
    des: modificadorCaracteristica(resolverValorCaracteristica(hechicero.caracteristicas?.des)),
    con: modificadorCaracteristica(resolverValorCaracteristica(hechicero.caracteristicas?.con)),
  };

  const equipado = (hechicero.equipo || []).filter((item) => item.equipado);
  const armadura = equipado.find((i) => i.tipo === 'Armadura' && ['Ligera', 'Media', 'Pesada'].includes(i.subtipo));
  const escudo = equipado.find((i) => i.tipo === 'Armadura' && i.subtipo === 'Escudo');
  const defensas = defensasDeEquipo(hechicero);
  const bonoEscudo = escudo ? Number(escudo.ca_base) || 2 : defensas.escudo;
  // Lo que se suma siempre, con o sin armadura.
  const extra = defensas.defensiva + defensas.herramientas;
  const detalleExtra = [defensas.defensiva && ' + Arma defensiva (1)', defensas.herramientas && ` + Herramientas malditas (${defensas.herramientas})`].filter(Boolean).join('');

  if (armadura) {
    const topeDes = SRD.TOPE_DESTREZA_ARMADURA[armadura.subtipo.toLowerCase()];
    let bonoDes = mods.des;
    if (topeDes === 0) bonoDes = 0;
    else if (topeDes !== null && topeDes !== undefined) bonoDes = Math.min(mods.des, topeDes);
    const caBase = Number(armadura.ca_base) || 10;
    return {
      valor: caBase + bonoDes + bonoEscudo + extra,
      anulado: false,
      desglose: `${armadura.nombre} (${caBase}) + Des (${bonoDes}) + Escudo (${bonoEscudo})${detalleExtra}`,
    };
  }

  // Sin armadura hay varias maneras de calcularla: se usa la mejor.
  const defensa = DEFENSAS_SIN_ARMADURA[hechicero.clase_jjk];
  const propia = claseDe(hechicero)?.propia ? claseDe(hechicero) : null;
  const modPropio = propia?.defensa === 'em' ? modificadorEM(hechicero) : modificadorCaracteristica(resolverValorCaracteristica(hechicero.caracteristicas?.[propia?.defensa]));
  const opciones = [
    { base: 10 + mods.des, detalle: `10 + Des (${mods.des})` },
    hechicero.subraza_jjk === 'cursed-womb' && { base: 14 + mods.con, detalle: `Caparazón duro (Cursed Womb): 14 + Con (${mods.con})` },
    defensa && { base: defensa.formula(mods), detalle: `${defensa.etiqueta}: 10 + Des (${mods.des}) + Con (${mods.con})` },
    propia?.defensa && { base: 10 + mods.des + modPropio, detalle: `Defensa sin armadura (${propia.etiqueta}): 10 + Des (${mods.des}) + ${propia.defensa.toUpperCase()} (${modPropio})` },
    ...defensas.sinArmadura.map(({ nombre, base, tope }) => {
      const des = tope === null ? mods.des : Math.min(mods.des, tope);
      return { base: base + des, detalle: `${nombre}: ${base} + Des (${des})` };
    }),
  ].filter(Boolean);
  const mejor = opciones.reduce((a, b) => (b.base > a.base ? b : a));
  return {
    valor: mejor.base + bonoEscudo + extra,
    anulado: false,
    desglose: `${mejor.detalle} + Escudo (${bonoEscudo})${detalleExtra}`,
  };
}

// -----------------------------------------------------------------------------
// Votos Vinculantes
// -----------------------------------------------------------------------------

// El documento fija el límite recomendado en el bono de competencia y añade
// "pero puedes ignorarlo si quieres", así que se expone como aviso, no como tope.
export function estadoVotos(hechicero, bonoCompetencia) {
  const votos = hechicero?.votos_vinculantes || [];
  const activos = votos.filter((v) => v.estado !== 'roto' && v.estado !== 'inactivo').length;
  return {
    total: votos.length,
    activos,
    limiteRecomendado: bonoCompetencia,
    excedeRecomendado: activos > bonoCompetencia,
  };
}

// -----------------------------------------------------------------------------
// Recálculo completo
// -----------------------------------------------------------------------------

export function recalcularHechicero(hechicero) {
  const bonoCompetencia = calcularBonoCompetencia(hechicero);
  const clase = claseDe(hechicero);
  const dadoGolpe = clase?.dadoGolpe ?? hechicero.dado_golpe_personalizado ?? 8;
  const puntosVida = calcularPuntosVidaMaximos(hechicero, dadoGolpe);
  const claseArmadura = calcularClaseArmaduraJJK(hechicero);
  const salvaciones = calcularTodasSalvaciones(hechicero, bonoCompetencia.valor);
  const habilidades = calcularTodasHabilidades(hechicero, bonoCompetencia.valor);

  const competencias = hechicero.competencias_habilidad || {};
  const percepcionPasiva = calcularPercepcionPasiva(
    hechicero,
    bonoCompetencia.valor,
    competencias.competente?.includes('percepcion') ?? false,
    competencias.pericia?.includes('percepcion') ?? false
  );

  const modEM = modificadorEM(hechicero);
  const energiaMaldita = calcularEnergiaMaldita(hechicero, bonoCompetencia.valor);

  return {
    clase,
    bonoCompetencia,
    puntosVida: {
      maximo: puntosVida.valor,
      anulado: puntosVida.anulado,
      actual: Math.min(hechicero.puntos_vida?.actual ?? puntosVida.valor, puntosVida.valor),
      temporales: hechicero.puntos_vida?.temporales ?? 0,
      dadosGolpe: calcularReservaDadosGolpe(hechicero.nivel, hechicero.puntos_vida?.dados_golpe_usados),
      tamanoDadoGolpe: dadoGolpe,
    },
    claseArmadura,
    modificadorIniciativa: calcularModificadorIniciativa(hechicero),
    percepcionPasiva,
    salvaciones,
    habilidades,
    energiaMaldita: {
      ...energiaMaldita,
      puntuacion: resolverPuntuacionEM(hechicero),
      modificador: modEM,
      cd: calcularCDEnergiaMaldita(hechicero, bonoCompetencia.valor),
      ataque: calcularAtaqueEnergiaMaldita(hechicero, bonoCompetencia.valor),
      maximoRendimiento: tieneMaximoRendimiento(hechicero),
    },
    tecnicaInversa: calcularTecnicaInversa(hechicero),
    dominio: calcularDominio(hechicero, { modEM, bonoCompetencia: bonoCompetencia.valor }),
    votos: estadoVotos(hechicero, bonoCompetencia.valor),
    gradoSugerido: gradoSugeridoPorNivel(hechicero.nivel),
  };
}

// -----------------------------------------------------------------------------
// Utilidades de gasto/recuperación de energía maldita
// -----------------------------------------------------------------------------

// Devuelve el nuevo estado de `energia_maldita` tras gastar `coste` puntos,
// consumiendo primero la energía temporal, como haría cualquier reserva 5e.
export function gastarEnergia(energiaMaldita, coste) {
  const cantidad = Math.max(0, Math.floor(Number(coste) || 0));
  const temporal = Math.max(0, Number(energiaMaldita?.temporal) || 0);
  const actual = Math.max(0, Number(energiaMaldita?.actual) || 0);

  const desdeTemporal = Math.min(temporal, cantidad);
  const restante = cantidad - desdeTemporal;

  return {
    temporal: temporal - desdeTemporal,
    actual: Math.max(0, actual - restante),
    suficiente: temporal + actual >= cantidad,
  };
}

export function recuperarEnergia(energiaMaldita, cantidad, maximo) {
  const suma = Math.max(0, Math.floor(Number(cantidad) || 0));
  const actual = Math.max(0, Number(energiaMaldita?.actual) || 0);
  return Math.min(actual + suma, maximo);
}
