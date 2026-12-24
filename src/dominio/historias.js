// Historias de una campaña divididas en escenas. De cada escena salen decisiones, y
// cada decisión lleva a otra escena: una nueva, una que ya existe (las ramas pueden
// volver a juntarse) o ninguna todavía. Todo son funciones que devuelven una historia
// nueva sin tocar la anterior.
//
//   historia: { id, titulo, resumen, inicio, escenas: { [id]: escena },
//               actual, recorrido: [{ escena, opcion, deshacer }], enPantalla, seguir, votar }
//   escena:   { id, titulo, tipo, texto (se lee a los jugadores), notas, opciones: [opcion] }
//   opcion:   { id, texto, destino, condicion, efectos: [] }

export const TIPOS_ESCENA = {
  escena: 'Escena',
  conversacion: 'Conversación',
  combate: 'Combate',
  misterio: 'Misterio',
  final: 'Final',
};

const nuevoId = () => crypto.randomUUID();
const recortar = (texto, largo) => (texto.length > largo ? `${texto.slice(0, largo - 1).trimEnd()}…` : texto);

export const nuevaEscena = (datos = {}) => ({ id: nuevoId(), titulo: '', tipo: 'escena', texto: '', notas: '', opciones: [], ...datos });
export const nuevaOpcion = (texto = '', destino = null) => ({ id: nuevoId(), texto, destino, condicion: '', efectos: [] });

export function nuevaHistoria(titulo = '') {
  const primera = nuevaEscena({ titulo: 'El comienzo' });
  return { id: nuevoId(), titulo, resumen: '', inicio: primera.id, escenas: { [primera.id]: primera }, actual: null, recorrido: [], enPantalla: null, seguir: true, votar: true };
}

// Convierte un guion corto en una historia. Cada escena es
// [título, texto, tipo, [[decisión, destino, condición], …], notas].
export function historiaDeGuion({ titulo, resumen = '', inicio, escenas }) {
  const ids = Object.fromEntries(Object.keys(escenas).map((clave) => [clave, nuevoId()]));
  const hechas = Object.entries(escenas).map(([clave, [nombre, texto, tipo = 'escena', opciones = [], notas = '']]) => [
    ids[clave],
    { id: ids[clave], titulo: nombre, tipo, texto, notas, opciones: opciones.map(([decision, destino, condicion = '']) => ({ ...nuevaOpcion(decision, ids[destino] || null), condicion })) },
  ]);
  return { ...nuevaHistoria(titulo), resumen, inicio: ids[inicio || Object.keys(escenas)[0]], escenas: Object.fromEntries(hechas) };
}

// La misma historia con identificadores nuevos y sin empezar.
export function copiarHistoria(historia, cambios = {}) {
  const ids = Object.fromEntries(Object.keys(historia.escenas).map((id) => [id, nuevoId()]));
  const escenas = Object.values(historia.escenas).map((e) => [
    ids[e.id],
    { ...e, id: ids[e.id], opciones: e.opciones.map((o) => ({ ...o, id: nuevoId(), destino: ids[o.destino] || null })) },
  ]);
  return { ...historia, id: nuevoId(), inicio: ids[historia.inicio], escenas: Object.fromEntries(escenas), actual: null, recorrido: [], enPantalla: null, ...cambios };
}

// Una historia de un archivo o de la biblioteca. Se queda solo con lo que tiene la forma
// de una historia, y con el punto por el que iba si sigue teniendo sentido.
const texto = (v, largo) => (typeof v === 'string' ? v.slice(0, largo) : '');
const lista = (v, tope) => (Array.isArray(v) ? v : []).filter((x) => x && typeof x === 'object').slice(0, tope);
const EFECTOS = {
  faccion: (e) => typeof e.ref === 'string' && Number.isFinite(e.cantidad),
  mision: (e) => typeof e.ref === 'string' && typeof e.estado === 'string',
  suceso: (e) => typeof e.texto === 'string',
};
export function leerHistoria(datos) {
  const crudas = lista(Object.values(datos?.escenas || {}), 500).filter((e) => typeof e.id === 'string');
  const hay = new Set(crudas.map((e) => e.id));
  if (!hay.has(datos?.inicio)) return null;
  const escenas = crudas.map((e) => ({
    id: e.id,
    titulo: texto(e.titulo, 200),
    tipo: Object.hasOwn(TIPOS_ESCENA, e.tipo) ? e.tipo : 'escena',
    texto: texto(e.texto, 20000),
    notas: texto(e.notas, 20000),
    opciones: lista(e.opciones, 40).map((o) => ({
      id: typeof o.id === 'string' ? o.id : nuevoId(),
      texto: texto(o.texto, 1000),
      destino: hay.has(o.destino) ? o.destino : null,
      condicion: texto(o.condicion, 1000),
      efectos: lista(o.efectos, 20).filter((x) => Object.hasOwn(EFECTOS, x.tipo) && EFECTOS[x.tipo](x)),
    })),
  }));
  const recorrido = lista(datos.recorrido, 2000)
    .filter((p) => hay.has(p.escena))
    .map((p) => ({ escena: p.escena, opcion: typeof p.opcion === 'string' ? p.opcion : null, ...(Array.isArray(p.deshacer) && { deshacer: lista(p.deshacer, 20) }) }));
  return {
    ...nuevaHistoria(texto(datos.titulo, 200)),
    ...(typeof datos.id === 'string' && { id: datos.id }),
    resumen: texto(datos.resumen, 2000),
    inicio: datos.inicio,
    escenas: Object.fromEntries(escenas.map((e) => [e.id, e])),
    actual: hay.has(datos.actual) ? datos.actual : null,
    recorrido: hay.has(datos.actual) ? recorrido : [],
    enPantalla: hay.has(datos.enPantalla) ? datos.enPantalla : null,
    seguir: datos.seguir !== false,
    votar: datos.votar !== false,
  };
}

// --- Consultas ----------------------------------------------------------------

export const escenasDe = (historia) => Object.values(historia.escenas);

// Las decisiones que llevan a una escena: [{ escena, opcion }].
export const llegadasA = (historia, id) => escenasDe(historia).flatMap((e) => e.opciones.filter((o) => o.destino === id).map((opcion) => ({ escena: e, opcion })));

// Una escena sin título se nombra por la decisión que lleva a ella.
export function tituloDe(historia, id) {
  const escena = historia.escenas[id];
  if (!escena) return 'Escena borrada';
  if (escena.titulo.trim()) return escena.titulo.trim();
  const llegada = llegadasA(historia, id).find((l) => l.opcion.texto.trim());
  return llegada ? recortar(`Tras «${llegada.opcion.texto.trim()}»`, 70) : 'Sin título';
}

function alcanzables(historia, desde = historia.inicio, sin = null) {
  const vistas = new Set();
  const cola = [desde];
  while (cola.length) {
    const id = cola.shift();
    if (id === sin || vistas.has(id) || !historia.escenas[id]) continue;
    vistas.add(id);
    historia.escenas[id].opciones.forEach((o) => o.destino && cola.push(o.destino));
  }
  return vistas;
}

// Escenas a las que no se llega desde el comienzo.
export function sueltasDe(historia) {
  const vistas = alcanzables(historia);
  return escenasDe(historia).filter((e) => !vistas.has(e.id));
}

// Las escenas que se quedarían aisladas si se borra una: solo se llega a ellas por ahí.
export function ramaDe(historia, id) {
  const antes = alcanzables(historia, id);
  const quedan = alcanzables(historia, historia.inicio, id);
  return [...antes].filter((otra) => otra !== id && !quedan.has(otra));
}

export const cuentas = (historia) => {
  const escenas = escenasDe(historia);
  return {
    escenas: escenas.length,
    decisiones: escenas.reduce((n, e) => n + e.opciones.length, 0),
    finales: escenas.filter((e) => e.tipo === 'final').length,
  };
};

// Lo que falta por cerrar, para que ninguna rama deje a la mesa sin saber qué pasa.
export function porCerrar(historia) {
  const avisos = [];
  escenasDe(historia).forEach((e) => {
    if (e.tipo !== 'final' && !e.opciones.length) avisos.push({ escena: e.id, texto: 'no lleva a ninguna parte. Añade una decisión o márcala como final.' });
    e.opciones.filter((o) => !historia.escenas[o.destino]).forEach((o) => avisos.push({ escena: e.id, texto: `la decisión «${recortar(o.texto || 'sin escribir', 60)}» aún no lleva a nada.` }));
  });
  sueltasDe(historia).forEach((e) => avisos.push({ escena: e.id, texto: 'está suelta: ninguna decisión lleva a ella.' }));
  return avisos;
}

// --- El árbol -----------------------------------------------------------------

// Reparte las escenas en un árbol: cada una cuelga de la primera decisión que lleva a
// ella por el camino más corto. Las demás decisiones que llevan ahí se pintan como
// «enlace», y las que aún no llevan a nada, como «pendiente».
export function arbolDe(historia, raiz = historia.inicio) {
  if (!historia.escenas[raiz]) return null;
  const colocadas = new Set([raiz]);
  const tronco = { tipo: 'escena', id: raiz, clave: raiz, hijos: [] };
  const cola = [tronco];
  while (cola.length) {
    const nodo = cola.shift();
    nodo.hijos = historia.escenas[nodo.id].opciones.map((opcion) => {
      const base = { clave: opcion.id, opcion, hijos: [] };
      if (!historia.escenas[opcion.destino]) return { ...base, tipo: 'pendiente', de: nodo.id };
      if (colocadas.has(opcion.destino)) return { ...base, tipo: 'enlace', id: opcion.destino };
      colocadas.add(opcion.destino);
      const hijo = { ...base, tipo: 'escena', id: opcion.destino };
      cola.push(hijo);
      return hijo;
    });
  }
  return tronco;
}

// Cuántos renglones ocupa un texto en una caja donde caben `ancho` letras.
export function renglones(texto, ancho) {
  let lineas = 1;
  let quedan = ancho;
  for (const palabra of texto.split(/\s+/).filter(Boolean)) {
    const largo = Math.min(palabra.length, ancho);
    if (quedan < ancho && largo + 1 > quedan) {
      lineas += 1;
      quedan = ancho;
    }
    quedan -= largo + (quedan < ancho ? 1 : 0);
    if (palabra.length > ancho) lineas += Math.ceil(palabra.length / ancho) - 1;
  }
  return lineas;
}

// Medidas del dibujo, en «em»: así crece con el tamaño de la letra.
const CAJA = { ancho: 13, huecoX: 3, huecoY: 1, letras: 19, letrasDecision: 27 };

// Sitio de cada nodo: el árbol crece hacia la derecha y cada madre queda centrada
// frente a sus hijas. Devuelve { nodos, lineas, ancho, alto }.
export function colocarArbol(historia, raiz) {
  const tronco = arbolDe(historia, raiz);
  if (!tronco) return { nodos: [], lineas: [], ancho: 0, alto: 0 };
  const nodos = [];
  const lineas = [];
  let suelo = 0;
  // La decisión va escrita encima de la caja de la escena a la que lleva.
  const rotuloDe = (n) => (n.opcion ? 0.3 + renglones(n.opcion.texto || 'Decisión sin escribir', CAJA.letrasDecision) : 0);
  const cajaDe = (n) => (n.tipo === 'escena' ? Math.max(2.6, 1.2 + renglones(tituloDe(historia, n.id), CAJA.letras) * 1.2) : 1 + renglones(n.tipo === 'enlace' ? tituloDe(historia, n.id) : 'Escribir qué pasa', CAJA.letras) * 1.1);
  const centroDe = (n) => n.y + n.rotulo + n.caja / 2;
  const colocar = (n, nivel) => {
    const rotulo = rotuloDe(n);
    const caja = cajaDe(n);
    const alto = rotulo + caja;
    const x = nivel * (CAJA.ancho + CAJA.huecoX);
    const arriba = suelo;
    const hijos = n.hijos.map((h) => colocar(h, nivel + 1));
    let y = arriba;
    if (hijos.length) {
      const [primero] = hijos;
      const ultimo = hijos[hijos.length - 1];
      y = (centroDe(primero) + centroDe(ultimo)) / 2 - rotulo - caja / 2;
      // Una madre más alta que sus hijas las empuja hacia abajo.
      if (y < arriba) {
        const bajar = arriba - y;
        const mover = (h) => {
          h.y += bajar;
          h.crias.forEach(mover);
        };
        hijos.forEach(mover);
        suelo += bajar;
        y = arriba;
      }
    }
    suelo = Math.max(suelo, y + alto + CAJA.huecoY);
    const puesto = { ...n, x, y, alto, rotulo, caja, ancho: CAJA.ancho, crias: hijos };
    nodos.push(puesto);
    hijos.forEach((h) => lineas.push({ de: puesto, a: h }));
    return puesto;
  };
  colocar(tronco, 0);
  return { nodos, lineas, ancho: Math.max(...nodos.map((n) => n.x + n.ancho)), alto: suelo - CAJA.huecoY };
}

// --- Escribir -----------------------------------------------------------------

const conEscena = (historia, id, cambio) => (historia.escenas[id] ? { ...historia, escenas: { ...historia.escenas, [id]: cambio(historia.escenas[id]) } } : historia);

export const cambiarEscena = (historia, id, cambios) => conEscena(historia, id, (e) => ({ ...e, ...cambios }));

export const cambiarOpcion = (historia, id, opcionId, cambios) =>
  conEscena(historia, id, (e) => ({ ...e, opciones: e.opciones.map((o) => (o.id === opcionId ? { ...o, ...cambios } : o)) }));

// Añade una decisión. Sin destino crea la escena a la que lleva; con uno, se junta
// con esa rama.
export function anadirOpcion(historia, id, texto, destino) {
  const escena = destino ? null : nuevaEscena();
  const opcion = nuevaOpcion(texto, destino || escena.id);
  const conella = escena ? { ...historia, escenas: { ...historia.escenas, [escena.id]: escena } } : historia;
  // Una escena con salidas ya no es un final.
  return conEscena(conella, id, (e) => ({ ...e, tipo: e.tipo === 'final' ? 'escena' : e.tipo, opciones: [...e.opciones, opcion] }));
}

// Crea la escena a la que lleva una decisión que estaba por escribir.
export function escribirDestino(historia, id, opcionId) {
  const escena = nuevaEscena();
  return { escena: escena.id, historia: cambiarOpcion({ ...historia, escenas: { ...historia.escenas, [escena.id]: escena } }, id, opcionId, { destino: escena.id }) };
}

// Quita una decisión. Una escena que se queda suelta y en blanco se va con ella; si
// ya tiene algo escrito, se guarda entre las sueltas.
export function quitarOpcion(historia, id, opcionId) {
  const { destino } = historia.escenas[id].opciones.find((o) => o.id === opcionId) || {};
  const sin = conEscena(historia, id, (e) => ({ ...e, opciones: e.opciones.filter((o) => o.id !== opcionId) }));
  const queda = sin.escenas[destino];
  const vacia = queda && destino !== sin.inicio && !llegadasA(sin, destino).length && !queda.opciones.length && !`${queda.titulo}${queda.texto}${queda.notas}`.trim();
  return vacia ? borrarEscenas(sin, [destino]) : sin;
}

export function borrarEscenas(historia, ids) {
  const fuera = new Set(ids.filter((id) => id !== historia.inicio));
  const escenas = Object.fromEntries(
    escenasDe(historia)
      .filter((e) => !fuera.has(e.id))
      .map((e) => [e.id, e.opciones.some((o) => fuera.has(o.destino)) ? { ...e, opciones: e.opciones.map((o) => (fuera.has(o.destino) ? { ...o, destino: null } : o)) } : e])
  );
  const recorrido = historia.recorrido.filter((p) => !fuera.has(p.escena));
  return {
    ...historia,
    escenas,
    recorrido,
    actual: fuera.has(historia.actual) ? recorrido[recorrido.length - 1]?.escena || null : historia.actual,
    enPantalla: fuera.has(historia.enPantalla) ? null : historia.enPantalla,
  };
}

// --- Dirigir ------------------------------------------------------------------

const enPantallaTras = (historia, id) => (historia.seguir && historia.enPantalla ? id : historia.enPantalla);

export const empezar = (historia) => ({ ...historia, actual: historia.inicio, recorrido: [], enPantalla: historia.seguir && historia.enPantalla ? historia.inicio : historia.enPantalla });

// Sigue por una decisión. `deshacer` guarda lo necesario para volver atrás.
export function seguir(historia, opcionId, deshacer = null) {
  const opcion = historia.escenas[historia.actual]?.opciones.find((o) => o.id === opcionId);
  if (!historia.escenas[opcion?.destino]) return historia;
  const paso = { escena: historia.actual, opcion: opcionId, ...(deshacer && { deshacer }) };
  return { ...historia, actual: opcion.destino, recorrido: [...historia.recorrido, paso], enPantalla: enPantallaTras(historia, opcion.destino) };
}

export function volver(historia) {
  const paso = historia.recorrido[historia.recorrido.length - 1];
  if (!paso) return { historia: { ...historia, actual: null }, paso: null };
  return { historia: { ...historia, actual: paso.escena, recorrido: historia.recorrido.slice(0, -1), enPantalla: enPantallaTras(historia, paso.escena) }, paso };
}

// La mesa ha hecho algo que nadie había previsto: se salta a cualquier escena.
export const saltarA = (historia, id) =>
  historia.escenas[id] && id !== historia.actual
    ? { ...historia, actual: id, recorrido: historia.actual ? [...historia.recorrido, { escena: historia.actual, opcion: null }] : [], enPantalla: enPantallaTras(historia, id) }
    : historia;

// Lo vivido hasta ahora: [{ id, titulo, decision }].
export const caminoDe = (historia) =>
  historia.recorrido
    .filter((p) => historia.escenas[p.escena])
    .map((p) => ({
      id: p.escena,
      titulo: tituloDe(historia, p.escena),
      decision: historia.escenas[p.escena].opciones.find((o) => o.id === p.opcion)?.texto || '',
    }));

// Escenas y decisiones por las que ya se ha pasado, para encenderlas en el árbol.
export const huellasDe = (historia) => ({
  escenas: new Set(historia.recorrido.map((p) => p.escena)),
  opciones: new Set(historia.recorrido.map((p) => p.opcion)),
});

// Lo que ven los jugadores: la escena que se les enseña, sin notas ni condiciones ni
// a dónde lleva cada decisión.
export function escenaParaJugadores(historia) {
  const escena = historia.escenas[historia.enPantalla];
  if (!escena) return null;
  const decidida = historia.recorrido.find((p) => p.escena === escena.id)?.opcion || null;
  return {
    titulo: tituloDe({ ...historia, escenas: { ...historia.escenas, [escena.id]: { ...escena, titulo: escena.titulo || historia.titulo } } }, escena.id),
    texto: escena.texto,
    valor: {
      historia: historia.titulo,
      escena: escena.id,
      final: escena.tipo === 'final',
      votar: Boolean(historia.votar),
      decidida,
      opciones: escena.opciones.filter((o) => o.texto.trim()).map(({ id, texto }) => ({ id, texto })),
      camino: caminoDe(historia)
        .filter((p) => p.id !== escena.id && p.decision)
        .slice(-12)
        .map(({ titulo, decision }) => ({ titulo, decision })),
    },
  };
}

// Votos de los jugadores para la escena que tienen delante: { [opcion]: [nombres] }.
export function votosDe(fichas, escena) {
  const votos = {};
  fichas.forEach((f) => {
    if (f.voto?.escena === escena) (votos[f.voto.opcion] ||= []).push(f.nombre || 'Sin nombre');
  });
  return votos;
}
