import { CLASES_HEROE, HABILIDADES_TRASFONDO, RAZAS_HEROE } from '../datos/heroes.js';
import { CONTENIDO_PAQUETES } from '../datos/paquetes.js';
import { modificadorCaracteristica } from '../motor/caracteristicas.js';
import { ARREGLO_ESTANDAR, COMPETENCIAS_SALVACION_POR_CLASE } from '../motor/datos/tablasSRD.js';
import { conjuro, conjurosDe, equipar, hechizosParaFicha, nombresDeEquipo, objetosIniciales, preparablesDe, rasgosDeRaza } from './heroes.js';
import { sinEtiquetas, textoDeBloque } from './normas.js';

// Lo que calcula el creador paso a paso de D&D. `datos` es lo elegido hasta ahora;
// `raza` y `clase` son sus fichas del catálogo, que también pueden ser propias.

export const CARACTERISTICAS = ['fue', 'des', 'con', 'int', 'sab', 'car'];

export const DATOS_INICIALES = {
  nombre: '',
  avatar: '',
  partida_id: '',
  alineamiento: 'Neutral Bueno',
  raza: 'Humano',
  subraza: '',
  clase: 'Guerrero',
  trasfondo: 'Forastero',
  caracteristicas: { fue: 10, des: 10, con: 10, int: 10, sab: 10, car: 10 },
  sumarRaza: true, // los aumentos de la raza se suman solos a las de arriba
  libres: [], // dónde pone el semielfo sus dos +1
  habilidadesRaza: [],
  habilidadesClase: [],
  subclase: '', // solo en las clases que la eligen a nivel 1
  trucos: [],
  trucosRaza: [],
  conjuros: [],
  equipo: {}, // qué opción se coge en cada elección de EQUIPO_INICIAL
};

// Los aumentos de la subraza solo se conocen si está en el SRD.
export function aumentosDeRaza(clave, subraza, libres = []) {
  const raza = RAZAS_HEROE[clave];
  if (!raza) return {};
  const aumentos = { ...raza.aumentos };
  if (raza.subraza !== undefined && subraza !== raza.subraza) delete aumentos[raza.deSubraza];
  for (const c of libres.slice(0, raza.aLibre || 0)) aumentos[c] = (aumentos[c] || 0) + 1;
  return aumentos;
}

export function caracteristicasTotales(datos, raza) {
  const aumentos = datos.sumarRaza ? aumentosDeRaza(raza.clave, datos.subraza, datos.libres) : {};
  return Object.fromEntries(CARACTERISTICAS.map((c) => [c, datos.caracteristicas[c] + (aumentos[c] || 0)]));
}

// Reparte seis valores, de mayor a menor, según lo que más usa la clase.
export function repartir(valores, clase) {
  const orden = CLASES_HEROE[clase.clave]?.orden || CARACTERISTICAS;
  const deMayorAMenor = [...valores].sort((a, b) => b - a);
  return Object.fromEntries(CARACTERISTICAS.map((c) => [c, deMayorAMenor[orden.indexOf(c)]]));
}
export const repartirEstandar = (clase) => repartir(ARREGLO_ESTANDAR, clase);

export function habilidadesDe(datos, raza) {
  return [...new Set([...(HABILIDADES_TRASFONDO[datos.trasfondo] || []), ...(RAZAS_HEROE[raza.clave]?.habilidades || []), ...datos.habilidadesRaza, ...datos.habilidadesClase])];
}

// --- Subclase y conjuros de nivel 1 ------------------------------------------

export const subclaseDe = (datos, clase) => (clase.nivelSubclase === 1 && clase.subclases?.includes(datos.subclase) ? datos.subclase : '');

// Lo que da la subclase del reglamento libre: vida de más y conjuros que siempre
// están preparados. De las otras no se sabe.
const deSubclase = (datos, clase) => {
  const reglas = CLASES_HEROE[clase.clave];
  return reglas?.subclase && reglas.subclase === subclaseDe(datos, clase) ? { siempre: reglas.siempre || [], vida: reglas.vidaPorNivel || 0 } : { siempre: [], vida: 0 };
};

// Cada cosa que hay que elegir, con sus opciones. Vacío si a nivel 1 no lanza nada.
export function conjurosPorElegir(datos, raza, clase, caracteristicas) {
  const reglas = CLASES_HEROE[clase.clave] || {};
  const origen = RAZAS_HEROE[raza.clave] || {};
  const { siempre } = deSubclase(datos, clase);
  const preparables = preparablesDe(reglas, caracteristicas);
  const nombres = (lista, quitar) => lista.filter((n) => !quitar.includes(n)).map(conjuro);
  const deRaza = origen.truco && datos.subraza === origen.subraza ? conjurosDe(origen.truco, 0) : [];
  const grupos = [
    { campo: 'trucos', titulo: 'Trucos', cuantos: reglas.trucos || 0, nota: 'Los lanzas siempre que quieras, sin gastar espacios.', opciones: nombres(conjurosDe(clase.nombre, 0), [...(origen.conjuros || []), ...datos.trucosRaza]) },
    { campo: 'trucosRaza', titulo: `Truco de ${(datos.subraza || datos.raza).toLowerCase()}`, cuantos: deRaza.length ? 1 : 0, nota: 'Te lo da tu raza, además de los de tu clase.', opciones: nombres(deRaza, datos.trucos) },
    {
      campo: 'conjuros',
      titulo: 'Conjuros de nivel 1',
      cuantos: reglas.conjuros ?? preparables,
      nota: [
        reglas.conjuros && reglas.prepara && `Son los de tu libro. Los ${preparables} primeros que elijas saldrán preparados.`,
        !reglas.conjuros && 'Son los que preparas hoy. Cada día, tras un descanso largo, puedes cambiarlos por otros de tu clase.',
        siempre.length > 0 && `Además, ${datos.subclase} te da siempre ${siempre.join(' y ')}.`,
      ].filter(Boolean).join(' '),
      opciones: nombres(conjurosDe(clase.nombre, 1), siempre),
    },
  ];
  return grupos.filter((g) => g.cuantos > 0 && g.opciones.length > 0);
}

export const conjurosQueFaltan = (grupos, datos) => grupos.reduce((suma, g) => suma + Math.max(0, g.cuantos - g.opciones.filter((h) => datos[g.campo].includes(h.nombre)).length), 0);

function hechizosIniciales(datos, raza, clase, caracteristicas) {
  const grupos = conjurosPorElegir(datos, raza, clase, caracteristicas);
  // Solo cuenta lo que sigue valiendo: la raza o las características pueden cambiar
  // después de haber elegido.
  const elegidos = (campo) => {
    const g = grupos.find((x) => x.campo === campo);
    return g ? datos[campo].filter((n) => g.opciones.some((h) => h.nombre === n)).slice(0, g.cuantos) : [];
  };
  return hechizosParaFicha({
    trucos: [...elegidos('trucos'), ...elegidos('trucosRaza'), ...(RAZAS_HEROE[raza.clave]?.conjuros || [])],
    siempre: deSubclase(datos, clase).siempre,
    conjuros: elegidos('conjuros'),
    preparables: preparablesDe(CLASES_HEROE[clase.clave], caracteristicas),
  });
}

// La ficha tal como se guarda. Con ella salen también la vida y la CA en directo.
export function fichaDelCreador(datos, raza, clase, nuevoId) {
  const reglas = RAZAS_HEROE[raza.clave];
  const caracteristicas = caracteristicasTotales(datos, raza);
  const esLaDelSrd = !reglas?.subraza || reglas.subraza === datos.subraza;
  const subclase = subclaseDe(datos, clase).toLowerCase();
  return {
    nombre: datos.nombre.trim(),
    avatar: datos.avatar,
    ...(datos.avatar && { avatar_foco: datos.avatar_foco, avatar_fecha: datos.avatar_fecha }),
    partida_id: datos.partida_id,
    alineamiento: datos.alineamiento,
    raza: datos.raza,
    subraza: datos.subraza,
    clase: datos.clase,
    subclase,
    ...(subclase && { subclase_original: subclase }),
    trasfondo: datos.trasfondo,
    nivel: 1,
    dadoGolpe: clase.dadoGolpe,
    caracteristicas: Object.fromEntries(CARACTERISTICAS.map((c) => [c, { base: caracteristicas[c], anulacion: null }])),
    puntos_vida: { extra_por_nivel: ((esLaDelSrd && reglas?.vidaPorNivel) || 0) + deSubclase(datos, clase).vida },
    velocidad: reglas?.velocidad || 30,
    competencias_salvacion: COMPETENCIAS_SALVACION_POR_CLASE[clase.clave] || [],
    competencias_habilidad: { competente: habilidadesDe(datos, raza), pericia: [] },
    equipo: equipar(objetosIniciales(nombresDeEquipo(clase.clave, datos.equipo), nuevoId)),
    hechizos: hechizosIniciales(datos, raza, clase, caracteristicas),
  };
}

export const conSigno = (n) => (n < 0 ? `−${-n}` : `+${n}`);
export const modificador = (valor) => conSigno(modificadorCaracteristica(valor));

// --- Lo que dice el reglamento de cada opción --------------------------------

const minuscula = (texto) => texto[0].toLowerCase() + texto.slice(1);

// Las cosas de una opción de equipo, con su cifra: daño, CA o lo que trae dentro.
export function cosasDeOpcion(nombres) {
  const paquetes = nombres.filter((n) => CONTENIDO_PAQUETES[n]);
  const conCantidad = (o) => (o.cantidad > 1 ? `${o.nombre} (${o.cantidad})` : o.nombre);
  const sueltas = objetosIniciales(nombres.filter((n) => !CONTENIDO_PAQUETES[n]), () => null).map((o) => ({
    nombre: conCantidad(o),
    detalle: [
      o.daño && minuscula(o.daño),
      o.ca_base && (o.subtipo === 'Escudo' ? `+${o.ca_base} a la CA` : `CA ${o.ca_base}`),
      o.propiedades && o.propiedades !== '—' && minuscula(o.propiedades),
    ].filter(Boolean).join(', '),
  }));
  return [...sueltas, ...paquetes.map((nombre) => ({ nombre, detalle: objetosIniciales([nombre], () => null).map((o) => minuscula(conCantidad(o))).join(', ') }))];
}

const buscar = (nodos, titulo) => nodos.find((n) => n.t === titulo);
const NO_CUENTAN = ['Edad', 'Alineamiento'];

// `nodos`: el capítulo «razas» de 2014. Los de la subraza, solo si es la del SRD.
export function rasgosDeOrigen(nodos, raza, subraza) {
  const reglas = RAZAS_HEROE[raza.clave];
  if (!reglas) return [];
  const [propia, deSubraza] = reglas.titulos;
  const de = (titulo) => rasgosDeRaza(buscar(nodos, titulo), NO_CUENTAN);
  return [...de(propia), ...(deSubraza && subraza === reglas.subraza ? de(deSubraza) : [])];
}

// `nodos`: el capítulo de la clase. Qué rasgos tiene a nivel 1 lo dice la primera
// fila de su tabla.
export function rasgosDeNivel1(nodos) {
  const tabla = nodos.flatMap((n) => n.b).find(([tipo, dato]) => tipo === 't' && dato.r[0]?.[0] === '1');
  const titulos = (tabla?.[1].r[0] || []).flatMap((celda) => celda.split(', ')).map((t) => t.replace(/ \(.*\)$/, ''));
  return titulos.flatMap((titulo) => {
    const nodo = buscar(nodos, titulo);
    return nodo ? [{ titulo, descripcion: nodo.b.map(textoDeBloque).join('\n') }] : [];
  });
}

// «Armadura: armaduras ligeras», en pares.
export const competenciasDeClase = (nodos) =>
  (buscar(nodos, 'Competencias')?.b || []).map(([, html]) => {
    const [, que, cuales] = /^(.+?):\s*(.*)$/.exec(sinEtiquetas(html));
    return [que, cuales.replace(/\.$/, '')];
  });
