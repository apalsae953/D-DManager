import { ARREGLO_ESTANDAR } from '../../motor/datos/tablasSRD.js';
import { CARACTERISTICAS_TM } from '../../datos/tierramedia/habilidades.js';
import { CULTURAS, HERRAMIENTAS, NIVELES_VIDA, nombreHerramienta, obtenerCultura } from '../../datos/tierramedia/culturas.js';
import { TODAS_LAS_HABILIDADES } from '../../datos/tierramedia/habilidades.js';
import { ENEMIGOS_PREDILECTOS, TIERRAS_GUARDADAS, VOCACIONES, obtenerVocacion } from '../../datos/tierramedia/vocaciones.js';
import { OFICIOS } from '../../datos/tierramedia/oficios.js';
import { VIRTUDES_CULTURALES } from '../../datos/tierramedia/virtudes.js';
import { ARMAS, INSTRUMENTOS, PRECIO_HERRAMIENTAS } from '../../datos/tierramedia/equipo.js';
import { SISTEMA_TIERRA_MEDIA } from '../../dominio/sistemas.js';
import { tirarCaracteristicas, uno, varios } from '../../dominio/heroes.js';
import { culturaDe, ponerVirtud, subculturaDe, vocacionDe } from './heroe.js';
import { equipar, objetoDeCatalogo } from './equipo.js';

const CLAVES = CARACTERISTICAS_TM.map(([c]) => c);
const SIN_ANULAR = { activada: false, valor: null };

export function crearHeroePorDefecto() {
  return {
    sistema: SISTEMA_TIERRA_MEDIA,
    nombre: '',
    avatar: null,
    cultura: 'hobbits',
    subcultura: '',
    // Lo inventado por el jugador cuando la clave es 'propia' o 'propio'.
    cultura_propia: null,
    trasfondo: '',
    trasfondo_propio: null,
    vocacion: 'buscador',
    senda: '',
    // Los dos rasgos distintivos, que dan inspiración.
    distintivos: [],
    edad: '',

    // Espejo legible para las columnas obligatorias de `personajes`.
    raza: '',
    clase: '',

    nivel: 1,
    puntos_experiencia: 0,
    via_progresion: 'hito',
    caracteristicas: Object.fromEntries(CLAVES.map((c) => [c, { base: 10, anulacion: null }])),
    puntos_vida: { modo_subida: 'fijo', por_nivel: [], anulacion: { ...SIN_ANULAR }, actual: null, temporales: 0 },
    clase_armadura: { anulacion: { ...SIN_ANULAR } },
    bono_competencia: { anulacion: { ...SIN_ANULAR } },
    percepcion_pasiva: { anulacion: { ...SIN_ANULAR } },
    competencias_salvacion: [],
    competencias_habilidad: { competente: [], pericia: [] },
    herramientas: [],
    herramientas_doble: [],
    idiomas: [],
    armas_extra: [],
    armaduras_extra: [],

    estilos: [],
    enemigos: [],
    tierras: [],
    // Lo elegido en los rasgos que dan a elegir, por su clave.
    elecciones: {},
    virtudes: [],
    oficios: [],
    // `ocupados`: los que retienen unas runas o una pieza hecha a mano.
    espacios_oficio: { gastados: 0, ocupados: 0 },
    // Las de después del nivel 10: [{ id, tipo }].
    mejoras: [],
    usos_rasgos: {},

    // `camino` vacío es el de su vocación.
    sombra: { puntos: 0, cicatrices: 0, paso: 0, camino: '' },
    // Lo que ha gastado de la Comunidad en la fase que se dice.
    comunidad: { fase: 0, gastados: 0 },
    inspiracion: false,
    heredero: { nombre: '', plata: 0 },

    efectos: [],
    equipo: [],
    monedas: { po: 0, pp: 0, pc: 0 },
    rasgos: [],
    historia: '',
    notas: '',
    condiciones: [],
  };
}

// La raza y la clase que enseñan las listas comunes a los tres modos.
export function sincronizarEspejo(h) {
  const cultura = culturaDe(h);
  const subcultura = subculturaDe(h);
  return { ...h, raza: subcultura ? `${cultura.etiqueta} (${subcultura.etiqueta[0].toLowerCase()}${subcultura.etiqueta.slice(1)})` : cultura?.etiqueta || 'Sin cultura', clase: vocacionDe(h)?.etiqueta || 'Sin vocación' };
}

const lista = (x) => (Array.isArray(x) ? x : []);
export function normalizarHeroe(ficha) {
  const base = crearHeroePorDefecto();
  if (!ficha) return sincronizarEspejo(base);
  const caracteristicas = Object.fromEntries(
    CLAVES.map((c) => {
      const v = ficha.caracteristicas?.[c];
      return [c, typeof v === 'number' ? { base: v, anulacion: null } : v?.base !== undefined ? v : base.caracteristicas[c]];
    })
  );
  const listas = Object.fromEntries(Object.entries(base).filter(([, v]) => Array.isArray(v)).map(([campo]) => [campo, lista(ficha[campo])]));
  const bloques = Object.fromEntries(Object.entries(base).filter(([, v]) => v && typeof v === 'object' && !Array.isArray(v)).map(([campo, v]) => [campo, { ...v, ...(ficha[campo] || {}) }]));
  return sincronizarEspejo({ ...base, ...ficha, ...listas, ...bloques, sistema: SISTEMA_TIERRA_MEDIA, caracteristicas, nivel: Math.min(10, Math.max(1, Number(ficha.nivel) || 1)) });
}

// --- Montar un héroe de nivel 1 --------------------------------------------------------

export const herramientaEnMochila = (clave, nuevoId = () => crypto.randomUUID()) => {
  const [, precio, peso] = PRECIO_HERRAMIENTAS.find(([c]) => c === clave) || [];
  if (clave.startsWith('vehiculos')) return null;
  return { id: nuevoId(), clave: `util-${clave}`, nombre: nombreHerramienta(clave), tipo: 'Herramienta', cantidad: 1, peso: peso ?? 1, equipado: false, notas: '', ...(precio ? {} : {}) };
};

const ARMA_SENCILLA = { fue: 'lanza', des: 'daga' };
const ARMA_MARCIAL = { fue: 'espada-larga', des: 'espada' };
const traducir = (clave, mejor, elegidas) => (clave === 'sencilla' ? elegidas.sencilla || ARMA_SENCILLA[mejor] : clave === 'marcial' ? elegidas.marcial || ARMA_MARCIAL[mejor] : clave);

// Qué trae el equipo de la vocación. `opciones` es, por línea, cuál se queda; `armas`,
// las que se eligen donde pone «un arma sencilla» o «un arma marcial».
export function equipoDeVocacion(vocacion, opciones = [], armas = {}, mejor = 'fue', nuevoId = () => crypto.randomUUID()) {
  return obtenerVocacion(vocacion).equipo.flatMap((linea, i) =>
    (linea[opciones[i] ?? 0] || linea[0]).map((clave) => (clave === 'herramientas-ladron' ? herramientaEnMochila('ladron', nuevoId) : objetoDeCatalogo(traducir(clave, mejor, armas), { nuevoId })))
  );
}
export function equipoDeCultura(nivelVida, nuevoId = () => crypto.randomUUID()) {
  return NIVELES_VIDA[nivelVida].equipo.map((texto) => {
    const [, nombre = texto, cantidad = 1] = texto.match(/^(.+?)\s*\((\d+)\)$/) || [];
    const suelto = objetoDeCatalogo(texto, { nuevoId });
    return suelto.peso || suelto.clave ? suelto : { ...objetoDeCatalogo(nombre, { nuevoId }), cantidad: Number(cantidad) };
  });
}

// Un `plan` dice lo elegido: { nombre, cultura, subcultura, trasfondo, vocacion, valores,
// mas, habilidades, habilidadesCultura, herramientas, virtud, oficio, estilo, … }.
export function montarHeroe(plan, nuevoId = () => crypto.randomUUID()) {
  const base = { ...crearHeroePorDefecto(), cultura: plan.cultura, subcultura: plan.subcultura || '', cultura_propia: plan.cultura_propia || null, vocacion: plan.vocacion };
  const cultura = culturaDe(base);
  const subcultura = subculturaDe(base);
  const vocacion = vocacionDe(base);
  const trasfondo = plan.trasfondo_propio || cultura.trasfondos?.find((t) => t.clave === plan.trasfondo) || cultura.trasfondos?.[0] || { habilidades: [], herramientas: [], rasgos: [] };

  const puntos = Object.fromEntries(
    CLAVES.map((c) => [c, Math.min(20, (plan.valores[c] ?? 10) + (cultura.aumentos?.[c] || 0) + (subcultura?.aumentos?.[c] || 0) + (plan.mas || []).filter((x) => x === c).length)])
  );
  const mejor = puntos.des > puntos.fue ? 'des' : 'fue';
  const herramientas = [
    ...(cultura.herramientas || []),
    ...(subcultura?.herramientas || []),
    ...(plan.herramientas || []),
    plan.herramientaTrasfondo || trasfondo.herramientas[0],
  ].filter(Boolean);
  const competente = [...new Set([...(cultura.habilidades || []), ...(subcultura?.habilidades || []), ...(plan.habilidadesCultura || []), ...trasfondo.habilidades, ...(plan.habilidades || [])])];
  // Se entra con el útil del trasfondo y, en Mensajeros y Eruditos, con los de su vocación.
  const utiles = [plan.herramientaTrasfondo || trasfondo.herramientas[0], ...(vocacion.utiles ? (plan.herramientas || []).slice(-vocacion.utiles) : [])];
  const equipo = [
    ...equipoDeVocacion(plan.vocacion, plan.equipo, plan.armas, mejor, nuevoId),
    ...[...new Set(utiles.filter(Boolean))].map((c) => herramientaEnMochila(c, nuevoId)),
    ...equipoDeCultura(cultura.nivelVida || 'comun', nuevoId),
  ].filter(Boolean);

  let ficha = {
    ...base,
    nombre: plan.nombre || '',
    trasfondo: plan.trasfondo_propio ? 'propio' : trasfondo.clave,
    trasfondo_propio: plan.trasfondo_propio || null,
    distintivos: plan.distintivos || trasfondo.rasgos,
    edad: plan.edad || '',
    caracteristicas: Object.fromEntries(CLAVES.map((c) => [c, { base: puntos[c], anulacion: null }])),
    competencias_salvacion: vocacion.salvaciones,
    competencias_habilidad: { competente, pericia: (plan.pericias || []).filter((x) => competente.includes(x)) },
    herramientas: [...new Set(herramientas)],
    herramientas_doble: (plan.pericias || []).filter((x) => herramientas.includes(x)),
    idiomas: [...new Set([...(cultura.idiomas || []), ...(subcultura?.idiomas || [])])],
    estilos: vocacion.nivelEstilo === 1 && plan.estilo ? [plan.estilo] : [],
    enemigos: plan.enemigos || [],
    tierras: plan.tierras || [],
    oficios: (vocacion.espacios ? plan.oficios || [] : []).map((o) => ({ id: nuevoId(), clave: o.clave || o, eleccion: o.eleccion || '' })),
    monedas: { po: 0, pp: NIVELES_VIDA[cultura.nivelVida || 'comun'].plata, pc: 0 },
    historia: plan.texto || '',
    equipo,
  };
  if (cultura.virtud && plan.virtud) ficha = ponerVirtud(ficha, plan.virtud.clave, plan.virtud.eleccion, nuevoId());
  return sincronizarEspejo({ ...ficha, equipo: equipar(ficha) });
}

// Reparte unos valores de mayor a menor según lo que pide la vocación.
export function repartir(vocacion, valores = ARREGLO_ESTANDAR) {
  const { principales, sinArmadura, armaduras } = obtenerVocacion(vocacion);
  const orden = [...new Set([...principales, ...(sinArmadura ? ['des'] : []), 'con', ...(armaduras.includes('Pesada') ? ['fue'] : ['des']), 'sab', 'car', 'int', 'fue', 'des'])];
  const altos = [...valores].sort((a, b) => b - a);
  return Object.fromEntries(orden.map((c, i) => [c, altos[i]]));
}

export const nombreAlAzar = (cultura, azar = Math.random) => {
  const { nombres } = obtenerCultura(cultura) || uno(CULTURAS, azar);
  return [uno([...nombres.mujeres, ...nombres.hombres], azar), nombres.apellidos && uno(nombres.apellidos, azar)].filter(Boolean).join(' ');
};

export function planAlAzar({ raza, clase, tirarDados = false, azar = Math.random } = {}) {
  const cultura = obtenerCultura(raza) || uno(CULTURAS, azar);
  const vocacion = obtenerVocacion(clase) || uno(VOCACIONES, azar);
  const subcultura = cultura.subculturas ? uno(cultura.subculturas, azar) : null;
  const trasfondo = uno(cultura.trasfondos, azar);
  const valores = repartir(vocacion.clave, tirarDados ? tirarCaracteristicas(6, azar) : ARREGLO_ESTANDAR);

  const tiene = new Set([...(cultura.habilidades || []), ...(subcultura?.habilidades || []), ...trasfondo.habilidades]);
  const elegir = (cuales, n) => {
    const salen = varios((cuales || TODAS_LAS_HABILIDADES).filter((x) => !tiene.has(x)), n, azar);
    salen.forEach((x) => tiene.add(x));
    return salen;
  };
  const habilidadesCultura = cultura.eligeHabilidad ? elegir(cultura.eligeHabilidad.de, cultura.eligeHabilidad.n) : [];
  const habilidades = elegir(vocacion.habilidades.de, vocacion.habilidades.n);
  const herramientaTrasfondo = uno(trasfondo.herramientas, azar);
  const conocidas = new Set([...(cultura.herramientas || []), ...(subcultura?.herramientas || []), herramientaTrasfondo]);
  const herramientas = [cultura.eligeHerramienta, subcultura?.eligeHerramienta, vocacion.eligeHerramienta].filter(Boolean).flatMap(({ n, de }) => {
    const salen = varios((de || Object.keys(HERRAMIENTAS)).filter((x) => !conocidas.has(x)), n, azar);
    salen.forEach((x) => conocidas.add(x));
    return salen;
  });
  const virtud = cultura.virtud ? uno(VIRTUDES_CULTURALES[cultura.clave], azar) : null;
  return {
    nombre: nombreAlAzar(cultura.clave, azar),
    cultura: cultura.clave,
    subcultura: subcultura?.clave || '',
    trasfondo: trasfondo.clave,
    vocacion: vocacion.clave,
    valores,
    mas: cultura.eleccion ? [vocacion.principales[0]] : [],
    habilidades,
    habilidadesCultura,
    herramientas,
    herramientaTrasfondo,
    pericias: vocacion.pericias.includes(1) ? varios(habilidades, 2, azar) : [],
    virtud: virtud && { clave: virtud.clave, eleccion: { aumento: [vocacion.principales.find((c) => virtud.aumento.de.includes(c)) || virtud.aumento.de[0]], ...(virtud.habilidad?.de ? { habilidad: virtud.habilidad.de[0] } : {}) } },
    estilo: vocacion.nivelEstilo === 1 ? uno(vocacion.estilos, azar) : '',
    enemigos: vocacion.enemigos ? [uno(ENEMIGOS_PREDILECTOS, azar)[0]] : [],
    tierras: vocacion.tierras ? varios(TIERRAS_GUARDADAS, 2, azar).map(([c]) => c) : [],
    oficios: vocacion.espacios ? varios(OFICIOS.filter((o) => o.clave !== 'armas'), 1, azar).map((o) => ({ clave: o.clave })) : [],
    equipo: vocacion.equipo.map((linea) => Math.floor(azar() * linea.length)),
    edad: String(cultura.edad[0] + Math.floor(azar() * (cultura.edad[1] - cultura.edad[0]))),
  };
}
export const ARMAS_SENCILLAS = ARMAS.filter((a) => a.grupo === 'sencillas');
export const ARMAS_MARCIALES = ARMAS.filter((a) => a.grupo === 'marciales');
export { INSTRUMENTOS };
