import { CLASES, HABILIDADES_INFO, RAZAS, ALINEAMIENTOS } from '../datos/datosCreacion.js';
import { EQUIPO } from '../datos/equipo.js';
import { CONTENIDO_PAQUETES } from '../datos/paquetes.js';
import { EQUIPO_INICIAL } from '../datos/equipoInicial.js';
import { CLASES_HEROE, HABILIDADES_TRASFONDO, NOMBRES_HEROE, RAZAS_HEROE } from '../datos/heroes.js';
import { HECHIZOS } from '../datos/hechizos.js';
import { ARREGLO_ESTANDAR, COMPETENCIAS_SALVACION_POR_CLASE } from '../motor/datos/tablasSRD.js';
import { modificadorCaracteristica } from '../motor/caracteristicas.js';
import { textoDeBloque } from './normas.js';

// Personajes de D&D de nivel 1 completos, ya hechos o al azar. Un `plan` dice qué
// se ha elegido (raza, clase, habilidades…) y `montarHeroe` saca de él la ficha.

export const uno = (lista, azar = Math.random) => lista[Math.floor(azar() * lista.length)];
export function varios(lista, cuantos, azar = Math.random) {
  const quedan = [...lista];
  const elegidos = [];
  while (elegidos.length < cuantos && quedan.length) elegidos.push(quedan.splice(Math.floor(azar() * quedan.length), 1)[0]);
  return elegidos;
}
// 4d6 y se quita el menor.
const tirada = (azar) => {
  const dados = Array.from({ length: 4 }, () => 1 + Math.floor(azar() * 6));
  return dados.reduce((a, b) => a + b, 0) - Math.min(...dados);
};
export const tirarCaracteristicas = (cuantas, azar = Math.random) => Array.from({ length: cuantas }, () => tirada(azar)).sort((a, b) => b - a);

export const conjuro = (nombre) => HECHIZOS.find((h) => h.nombre === nombre);
export const conjurosDe = (clase, nivel) => HECHIZOS.filter((h) => h.nivel === nivel && h.clases.includes(clase)).map((h) => h.nombre);
const nombreDe = (lista, clave) => lista.find((x) => x.clave === clave).nombre;

// Convierte nombres del catálogo en objetos de la ficha y junta los repetidos en
// una sola línea: diez dardos son un objeto con cantidad 10. De un paquete salen sus
// cosas, una a una. `lote`: cuántas unidades pesan lo que dice `peso`.
export function objetosIniciales(nombres, nuevoId = () => crypto.randomUUID(), contenidos = CONTENIDO_PAQUETES) {
  const objetos = new Map();
  for (const [nombre, veces] of nombres.flatMap((n) => contenidos[n] || [[n, 1]])) {
    const [, base = nombre, cifra = 1] = nombre.match(/(.+?)\s*\((\d+)\)$/) || [];
    const cantidad = Number(cifra) * veces;
    const previo = objetos.get(base);
    if (previo) {
      previo.cantidad += cantidad;
      continue;
    }
    const exacta = EQUIPO.find((e) => e.nombre === nombre);
    const ficha = exacta || EQUIPO.find((e) => e.nombre === base);
    objetos.set(base, {
      ...(ficha || { tipo: 'Equipo', subtipo: 'Equipo de aventurero', coste: '—', peso: '—', descripcion: '' }),
      ...(exacta && Number(cifra) > 1 ? { lote: Number(cifra) } : {}),
      nombre: base,
      id_instancia: nuevoId(),
      cantidad,
      equipado: false,
    });
  }
  return [...objetos.values()];
}

// Suma objetos a un inventario. Lo que ya se llevaba igual sube de cantidad.
export function juntarObjetos(inventario, nuevos) {
  const lista = [...inventario];
  for (const nuevo of nuevos) {
    const i = lista.findIndex((o) => o.nombre === nuevo.nombre && o.tipo === nuevo.tipo && !o.equipado);
    if (i < 0) lista.push(nuevo);
    else lista[i] = { ...lista[i], cantidad: (lista[i].cantidad || 1) + nuevo.cantidad };
  }
  return lista;
}

export function nombresDeEquipo(clase, elegidas = []) {
  const { fijo = [], elecciones = [] } = EQUIPO_INICIAL[clase] || {};
  return [...fijo, ...elecciones.flatMap((e, i) => e.opciones[elegidas[i] ?? 0]?.objetos || [])];
}

// Se pone la armadura y empuña el arma cuerpo a cuerpo que más daña. Con escudo,
// una de las que se manejan con una mano.
const DADO = /(\d+)d(\d+)/;
const danioMedio = (arma) => {
  const [, dados = 0, caras = 0] = arma.daño?.match(DADO) || [];
  return (dados * (Number(caras) + 1)) / 2;
};
export function equipar(objetos) {
  const escudo = objetos.find((o) => o.tipo === 'Armadura' && o.subtipo === 'Escudo');
  const puesta = objetos.find((o) => o.tipo === 'Armadura' && o.subtipo !== 'Escudo');
  const armas = objetos.filter((o) => o.tipo === 'Arma' && !(escudo && /a dos manos/i.test(o.propiedades)));
  const deCerca = armas.filter((o) => /cuerpo a cuerpo/i.test(o.subtipo));
  const [arma] = (deCerca.length ? deCerca : armas).sort((a, b) => danioMedio(b) - danioMedio(a));
  return objetos.map((o) => ({ ...o, equipado: [arma, puesta, escudo].includes(o) }));
}

function caracteristicasDe({ raza, clase, valores = ARREGLO_ESTANDAR }) {
  const { orden } = CLASES_HEROE[clase];
  const { aumentos, aLibre = 0 } = RAZAS_HEROE[raza];
  const libres = orden.filter((c) => !aumentos[c]).slice(0, aLibre);
  return Object.fromEntries(
    ['fue', 'des', 'con', 'int', 'sab', 'car'].map((c) => [c, { base: valores[orden.indexOf(c)] + (aumentos[c] || 0) + (libres.includes(c) ? 1 : 0), anulacion: null }])
  );
}

// Cuántos conjuros prepara a nivel 1 quien los prepara, según su característica.
export const preparablesDe = (reglas, caracteristicas) => (reglas?.prepara ? Math.max(1, 1 + modificadorCaracteristica(caracteristicas[reglas.prepara])) : 0);

// Los conjuros como los guarda la ficha: los de `siempre` y los primeros elegidos,
// ya preparados.
export function hechizosParaFicha({ trucos = [], siempre = [], conjuros = [], preparables = 0 }) {
  return [...new Set([...trucos, ...siempre, ...conjuros])].map((nombre) => {
    const orden = conjuros.indexOf(nombre);
    return { ...conjuro(nombre), preparado: siempre.includes(nombre) || (orden >= 0 && orden < preparables) };
  });
}

function hechizosDe(plan, caracteristicas) {
  const reglas = CLASES_HEROE[plan.clase];
  const valores = Object.fromEntries(Object.entries(caracteristicas).map(([c, v]) => [c, v.base]));
  return hechizosParaFicha({
    trucos: [...(plan.trucos || []), ...(RAZAS_HEROE[plan.raza].conjuros || [])],
    siempre: reglas.siempre,
    conjuros: plan.conjuros,
    preparables: preparablesDe(reglas, valores),
  });
}

export function montarHeroe(plan, nuevoId) {
  const raza = RAZAS_HEROE[plan.raza];
  const clase = CLASES_HEROE[plan.clase];
  const caracteristicas = caracteristicasDe(plan);
  const competente = [...new Set([...HABILIDADES_TRASFONDO[plan.trasfondo], ...(raza.habilidades || []), ...plan.habilidades, ...(plan.habilidadesLibres || [])])];
  const subclase = clase.subclase?.toLowerCase() || '';
  return {
    nombre: plan.nombre,
    raza: nombreDe(RAZAS, plan.raza),
    subraza: raza.subraza || '',
    clase: nombreDe(CLASES, plan.clase),
    subclase,
    ...(subclase && { subclase_original: subclase }),
    trasfondo: plan.trasfondo,
    alineamiento: plan.alineamiento,
    nivel: 1,
    dadoGolpe: CLASES.find((c) => c.clave === plan.clase).dadoGolpe,
    caracteristicas,
    puntos_vida: { extra_por_nivel: (raza.vidaPorNivel || 0) + (clase.vidaPorNivel || 0) },
    velocidad: raza.velocidad || 30,
    competencias_salvacion: COMPETENCIAS_SALVACION_POR_CLASE[plan.clase],
    competencias_habilidad: { competente, pericia: plan.pericias || [] },
    equipo: equipar(objetosIniciales(nombresDeEquipo(plan.clase, plan.equipo), nuevoId)),
    hechizos: hechizosDe(plan, caracteristicas),
    rasgos: { notas: plan.texto || '', raciales: [], clase: [], trasfondo: [], otros: [] },
  };
}

// `raza` y `clase` se pueden fijar; lo que falte sale al azar.
export function planAlAzar({ raza, clase, tirarDados = false, azar = Math.random } = {}) {
  const r = raza || uno(Object.keys(RAZAS_HEROE), azar);
  const c = clase || uno(Object.keys(CLASES_HEROE), azar);
  const reglas = CLASES_HEROE[c];
  const deRaza = RAZAS_HEROE[r];
  const trasfondo = uno(Object.keys(HABILIDADES_TRASFONDO), azar);
  const todas = HABILIDADES_INFO.map((h) => h.clave);
  const yaTiene = new Set([...HABILIDADES_TRASFONDO[trasfondo], ...(deRaza.habilidades || [])]);
  const sinRepetir = (lista) => lista.filter((h) => !yaTiene.has(h));
  const habilidades = varios(sinRepetir(reglas.habilidades === 'todas' ? todas : reglas.habilidades), reglas.eligeHabilidades, azar);
  habilidades.forEach((h) => yaTiene.add(h));
  const habilidadesLibres = varios(sinRepetir(todas), deRaza.habilidadesLibres || 0, azar);
  const nombreClase = nombreDe(CLASES, c);
  const deLaClase = conjurosDe(nombreClase, 1).filter((n) => !reglas.siempre?.includes(n));
  const plan = {
    raza: r,
    clase: c,
    trasfondo,
    nombre: NOMBRES_HEROE[r].map((lista) => uno(lista, azar)).join(' '),
    alineamiento: uno(ALINEAMIENTOS.filter((a) => !/Malvado/.test(a)), azar),
    valores: tirarDados ? tirarCaracteristicas(6, azar) : ARREGLO_ESTANDAR,
    habilidades,
    habilidadesLibres,
    pericias: varios([...habilidades, ...HABILIDADES_TRASFONDO[trasfondo]], reglas.pericias || 0, azar),
  };
  const mod = reglas.prepara ? modificadorCaracteristica(caracteristicasDe(plan)[reglas.prepara].base) : 0;
  const trucos = varios(conjurosDe(nombreClase, 0), reglas.trucos || 0, azar);
  if (deRaza.truco) trucos.push(...varios(conjurosDe(deRaza.truco, 0).filter((n) => !trucos.includes(n)), 1, azar));
  return {
    ...plan,
    trucos,
    conjuros: varios(deLaClase, reglas.conjuros ?? (reglas.prepara ? Math.max(1, mod + 1) : 0), azar),
    // «Si es competente» depende de más cosas: esas opciones no salen al azar.
    equipo: EQUIPO_INICIAL[c].elecciones.map((e) => uno(e.opciones.flatMap((o, i) => (/si competente/i.test(o.nombre) ? [] : [i])), azar)),
  };
}

// --- Rasgos: el texto oficial, tomado de las normas de la propia web ---------

const SIN_INTERES = ['Mejora de Característica', 'Alineamiento', 'Edad', 'Tamaño', 'Velocidad'];
const TITULO = /^<b><i>(.+?)\.?<\/i><\/b>\s*/;
const buscar = (nodos, titulo) => nodos.find((n) => n.t === titulo);

// Los atributos de una raza vienen en un solo apartado: un párrafo por rasgo, y a
// veces varios. Lo que va antes del primero es la presentación.
export function rasgosDeRaza(nodo, sinInteres = SIN_INTERES) {
  const rasgos = [];
  for (const bloque of nodo?.b || []) {
    const titulo = typeof bloque[1] === 'string' && bloque[1].match(TITULO)?.[1];
    const texto = textoDeBloque(titulo ? [bloque[0], bloque[1].replace(TITULO, '')] : bloque);
    if (titulo) rasgos.push({ titulo, descripcion: texto });
    else if (rasgos.length) rasgos.at(-1).descripcion += `\n${texto}`;
  }
  return rasgos.filter((r) => !sinInteres.includes(r.titulo));
}

// `leer(capitulo)` devuelve los nodos de `public/normas/2014/<capitulo>.json`.
export async function rasgosOficiales({ raza, clase }, leer) {
  const [deRazas, deClase] = await Promise.all([leer('razas'), leer(clase)]);
  return {
    raciales: RAZAS_HEROE[raza].titulos.flatMap((t) => rasgosDeRaza(buscar(deRazas, t))),
    clase: CLASES_HEROE[clase].rasgos.map((t) => ({ titulo: t, descripcion: (buscar(deClase, t)?.b || []).map(textoDeBloque).join('\n') })),
  };
}
