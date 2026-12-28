import { ACTITUDES, OJO, PATRONO_POR_CLAVE, PETICIONES, PX_CONCILIO, PX_VIAJE, SUCESOS_VIAJE, TAREAS_COMUNIDAD, TERRENOS } from '../../datos/tierramedia/aventura.js';
import { competenciasDe, habilidadesCompetentes, virtudesDe } from './heroe.js';
import { estadoSombra } from './sombra.js';

// Las cuentas de la compañía: Comunidad, viaje, concilio y el Ojo.

const entero = (n) => Math.max(0, Math.floor(Number(n) || 0));
export const d = (caras, azar = Math.random) => 1 + Math.floor(azar() * caras);

// --- La Comunidad -----------------------------------------------------------------

// Lo que se comparte de la campaña: { fase, patrono, extra, refugio, … }. Cada jugador
// apunta en su ficha lo que gasta, con la fase en la que lo gastó: al empezar otra, lo
// gastado antes ya no cuenta.
export const COMPANIA_VACIA = { fase: 1, patrono: '', extra: 0, refugio: 'Bree', nombre: '', cancion: [] };

export function comunidadDe(compania, heroes) {
  const { fase, patrono, extra } = { ...COMPANIA_VACIA, ...compania };
  const deVirtudes = heroes.reduce((t, h) => t + virtudesDe(h).reduce((s, v) => s + (v.comunidad || 0), 0), 0);
  const abatidos = heroes.filter((h) => estadoSombra(h).estado !== 'entero').length;
  const dePatrono = PATRONO_POR_CLAVE[patrono]?.comunidad || 0;
  const maximo = Math.max(0, heroes.length + deVirtudes + dePatrono + (Number(extra) || 0) - abatidos);
  const gastados = heroes.reduce((t, h) => t + (h.comunidad?.fase === fase ? entero(h.comunidad.gastados) : 0), 0);
  return {
    maximo,
    gastados: Math.min(gastados, maximo),
    quedan: Math.max(0, maximo - gastados),
    desglose: [['Héroes', heroes.length], ['Virtudes', deVirtudes], ['Patrono', dePatrono], ['Otros', Number(extra) || 0], ['Abatidos', -abatidos]].filter(([, n]) => n),
  };
}
export function gastarComunidad(h, fase, cuanta = 1) {
  const antes = h.comunidad?.fase === fase ? entero(h.comunidad.gastados) : 0;
  return { ...h, comunidad: { fase, gastados: Math.max(0, antes + cuanta) } };
}

// ¿Le sale gratis a alguien esta tarea de la fase de Comunidad?
export function gratisPara(tarea, heroes) {
  const libre = TAREAS_COMUNIDAD.find((t) => t.clave === tarea)?.libre;
  if (!libre) return [];
  const herramientas = [libre.herramienta || []].flat();
  return heroes.filter((h) => h.vocacion === libre.vocacion || (libre.habilidad && habilidadesCompetentes(h).competente.has(libre.habilidad)) || competenciasDe(h).herramientas.some((x) => herramientas.includes(x)));
}
// En Yule, lo que gana quien no cura cicatrices.
export const pxDeYule = (h) => 10 * (h.caracteristicas?.int?.anulacion ?? h.caracteristicas?.int?.base ?? 10) * h.nivel;

// --- El viaje ---------------------------------------------------------------------

export const CD_RUTA = 15;
export const hexagonosPorRuta = (resultado, cd = CD_RUTA) => (resultado >= cd + 5 ? 4 : resultado >= cd ? 3 : resultado <= cd - 5 ? 1 : 2);
export const sucesoDe = (d20) => SUCESOS_VIAJE.find((s) => d20 <= s.hasta);
export const cdDeSuceso = (terreno) => TERRENOS.find((t) => t.clave === terreno)?.cd || 15;
export const PROTAGONISTAS = ['explorador', 'vigia', 'cazador'];

export function tirarSuceso(tierra, azar = Math.random) {
  const dados = [d(20, azar), ...(tierra === 'salvaje' ? [] : [d(20, azar)])];
  const d20 = tierra === 'oscura' ? Math.min(...dados) : Math.max(...dados);
  return { dados, d20, suceso: sucesoDe(d20), papel: PROTAGONISTAS[d(3, azar) - 1] };
}

// Días que cuesta avanzar. Más de 50 pies cruza dos hexágonos al día y más de 70, tres.
export function diasDeMarcha(hexagonos, terreno, velocidad = 30) {
  if (terreno === 'dificil') return velocidad >= 50 ? hexagonos : hexagonos * 2;
  const porDia = velocidad >= 70 ? 3 : velocidad >= 50 ? 2 : 1;
  return Math.ceil(hexagonos / porDia) + (velocidad <= 15 ? hexagonos : 0);
}

// A marcha forzada se dobla la velocidad. Cada día así se salva Constitución, CD 15.
export const velocidadDe = (viaje) => (Number(viaje.velocidad) || 30) * (viaje.forzada ? 2 : 1);

export const VIAJE_NUEVO = { destino: '', total: 6, hechos: 0, tierra: 'salvaje', terreno: 'abierto', estacion: 'primavera', velocidad: 30, papeles: {}, dias: 0, fatiga: 0, px: 0, diario: [], estado: 'camino', pendiente: null };
export const cdDeFatiga = (viaje) => 10 + entero(viaje.fatiga);
export const quedanHexagonos = (viaje) => Math.max(0, entero(viaje.total) - entero(viaje.hechos));
export const frioDeViaje = (viaje) => ['otono', 'invierno'].includes(viaje.estacion);

// Avanza lo que diga la prueba de ruta. Si no llega al destino, deja un suceso esperando.
export function avanzar(viaje, resultado, azar = Math.random) {
  const quedan = quedanHexagonos(viaje);
  const avanza = Math.min(quedan, hexagonosPorRuta(resultado));
  const hechos = entero(viaje.hechos) + avanza;
  const llega = hechos >= entero(viaje.total);
  const px = entero(viaje.px) + avanza * PX_VIAJE[viaje.terreno][viaje.tierra];
  const dias = diasDeMarcha(avanza, viaje.terreno, velocidadDe(viaje));
  const siguiente = { ...viaje, hechos, dias: entero(viaje.dias) + dias, px, estado: llega ? 'llegada' : 'camino' };
  return {
    ...siguiente,
    pendiente: llega ? null : sucesoPendiente(viaje, azar),
    diario: [...(viaje.diario || []), { tipo: 'ruta', resultado, avanza, hechos, ...(viaje.forzada ? { forzados: dias } : {}) }],
  };
}

// Una zona peligrosa os para al entrar: hay que resolver tantos sucesos como su grado, y
// para la experiencia cuenta como otros tantos hexágonos.
export function entrarEnZona(viaje, grado, azar = Math.random) {
  const pasa = Math.max(1, entero(grado));
  return {
    ...viaje,
    hechos: Math.min(entero(viaje.total), entero(viaje.hechos) + pasa),
    dias: entero(viaje.dias) + diasDeMarcha(pasa, viaje.terreno, velocidadDe(viaje)),
    px: entero(viaje.px) + pasa * PX_VIAJE[viaje.terreno][viaje.tierra],
    zona: { grado: pasa, quedan: pasa - 1 },
    pendiente: sucesoPendiente(viaje, azar),
    diario: [...(viaje.diario || []), { tipo: 'zona', grado: pasa }],
  };
}
function sucesoPendiente(viaje, azar) {
  const { suceso, d20, papel } = tirarSuceso(viaje.tierra, azar);
  return { suceso: suceso.clave, d20, papel, cd: cdDeSuceso(viaje.terreno) };
}
// Lo que toca a cada uno: la experiencia de viajes y concilios se reparte.
export const porCabeza = (px, cuantos) => Math.floor(entero(px) / Math.max(1, entero(cuantos)));

export function resolverSuceso(viaje, superado, nota = '', azar = Math.random) {
  const { pendiente } = viaje;
  if (!pendiente) return viaje;
  const suceso = SUCESOS_VIAJE.find((s) => s.clave === pendiente.suceso);
  const extra = (superado ? suceso.extraExito : suceso.extraFalla) || {};
  const sigueEnZona = viaje.zona?.quedan > 0;
  return {
    ...viaje,
    fatiga: entero(entero(viaje.fatiga) + suceso.fatiga + (extra.fatiga || 0)),
    dias: Math.max(1, entero(viaje.dias) + (extra.dias || 0)),
    pendiente: sigueEnZona ? sucesoPendiente(viaje, azar) : null,
    zona: sigueEnZona ? { ...viaje.zona, quedan: viaje.zona.quedan - 1 } : null,
    estado: !sigueEnZona && entero(viaje.hechos) >= entero(viaje.total) ? 'llegada' : viaje.estado,
    diario: [...(viaje.diario || []), { tipo: 'suceso', suceso: suceso.clave, papel: pendiente.papel, superado, nota }],
  };
}
// Cuántos niveles de agotamiento deja la salvación al llegar.
export const agotamientoAlLlegar = (resultado, cd) => (resultado >= cd ? 0 : cd - resultado >= 10 ? 3 : cd - resultado >= 5 ? 2 : 1);

// --- El concilio ---------------------------------------------------------------------

export const CONCILIO_NUEVO = { con: '', quiere: '', peticion: 'razonable', actitud: 'abierta', presentacion: null, exitos: 0, fallos: 0, desastre: false, malograda: false, diario: [] };
export function estadoConcilio(c) {
  const hacen = PETICIONES.find((p) => p.clave === c.peticion)?.exitos || 1;
  const cd = ACTITUDES.find((a) => a.clave === c.actitud)?.cd || 15;
  const [px, pxPeor] = PX_CONCILIO[c.actitud][c.peticion];
  const fin = c.desastre ? 'desastre' : c.exitos >= hacen ? 'exito' : c.cerrado || null;
  // Un solo fallo acaba el concilio, salvo que se repita la tirada.
  const enVilo = !fin && c.diario.at(-1)?.superado === false;
  return { hacen, cd, px, pxPeor, fin, enVilo, faltan: Math.max(0, hacen - c.exitos), gana: fin === 'exito' ? px : fin === 'coste' ? pxPeor : 0 };
}
// CD 15 de Carisma. Superarla deja repetir una tirada; por 5 o más, dos.
export function presentarse(c, resultado) {
  const presentacion = resultado >= 20 ? 'gran-exito' : resultado >= 15 ? 'exito' : resultado <= 10 ? 'desastre' : 'fallo';
  return { ...c, presentacion, repeticiones: { 'gran-exito': 2, exito: 1 }[presentacion] || 0, diario: [...c.diario, { tipo: 'presentacion', resultado, presentacion }] };
}
// Fallar por 10 o más (por 5, si la petición es escandalosa) es un desastre, si no queda
// ninguna repetición.
export function hablar(c, { resultado, habilidad, quien }) {
  const { cd } = estadoConcilio(c);
  const superado = resultado >= cd;
  const desastre = !superado && cd - resultado >= (c.peticion === 'desmesurada' ? 5 : 10);
  return { ...c, exitos: c.exitos + (superado ? 1 : 0), fallos: c.fallos + (superado ? 0 : 1), desastre: c.desastre || (desastre && !c.repeticiones), diario: [...c.diario, { tipo: 'habla', resultado, habilidad, quien, superado, ...(desastre ? { desastre } : {}) }] };
}
export const repetirTirada = (c) => ({ ...c, fallos: Math.max(0, c.fallos - 1), repeticiones: c.repeticiones - 1, diario: c.diario.slice(0, -1) });
// Sin repetir: un desastre no se puede cambiar por un éxito con pesar.
export const cerrarConcilio = (c, como) => (c.diario.at(-1)?.desastre ? { ...c, desastre: true } : { ...c, cerrado: como });

// --- El Ojo ----------------------------------------------------------------------------

export function ojoInicial(heroes) {
  const cultura = Math.max(0, ...heroes.map((h) => OJO.culturas[h.cultura] ?? 0));
  const veteranos = heroes.filter((h) => h.nivel >= 9).length;
  const famosas = heroes.reduce((t, h) => t + (h.equipo || []).filter((o) => o.famosa).length, 0);
  return cultura + veteranos + famosas;
}
export const umbralDelOjo = (tierra, marcas = []) => OJO.umbrales[tierra] + OJO.modificadores.filter(([clave]) => marcas.includes(clave)).reduce((t, [, , n]) => t + n, 0);
