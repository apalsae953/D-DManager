import { GRADO_POR_CLAVE } from '../datos/jujutsu/grados.js';

// Qué ha cambiado en una ficha y cuándo. Se apunta al guardar, comparando con lo que
// había: [fecha, qué, antes, después]. En las listas solo hay antes (se quitó) o
// después (se añadió). Cambios seguidos de lo mismo se juntan en uno.

const MAXIMO = 80;
const SEGUIDO = 10 * 60 * 1000;

const CARACTERISTICAS = { fue: 'Fuerza', des: 'Destreza', con: 'Constitución', int: 'Inteligencia', sab: 'Sabiduría', car: 'Carisma', em: 'Energía Maldita' };
const valor = (x) => (x && typeof x === 'object' ? (x.anulacion?.activada ? x.anulacion.valor : x.base) : x);
const texto = (v) => (v === null || v === undefined || v === '' ? '' : String(v).slice(0, 60));

const CIFRAS = {
  Nombre: (f) => f.nombre,
  Nivel: (f) => f.nivel,
  Raza: (f) => f.raza,
  Clase: (f) => f.clase,
  Subclase: (f) => f.subclase,
  Trasfondo: (f) => f.trasfondo,
  Grado: (f) => (f.grado ? GRADO_POR_CLAVE[f.grado]?.etiqueta || f.grado : ''),
  'Puntos de experiencia': (f) => f.puntos_experiencia || 0,
  'Puntos de golpe': (f) => f.puntos_vida?.actual,
  'Puntos de golpe temporales': (f) => f.puntos_vida?.temporales || 0,
  'Energía maldita': (f) => f.energia_maldita?.actual,
  'Técnica innata': (f) => f.tecnica_innata?.nombre,
  Dinero: (f) => f.dinero || 0,
  Platino: (f) => f.monedas?.pt || 0,
  Oro: (f) => f.monedas?.po || 0,
  Electro: (f) => f.monedas?.pe || 0,
  Plata: (f) => f.monedas?.pp || 0,
  Cobre: (f) => f.monedas?.pc || 0,
  ...Object.fromEntries(Object.entries(CARACTERISTICAS).map(([c, nombre]) => [nombre, (f) => valor(f.caracteristicas?.[c])])),
};

const lista = (v) => (Array.isArray(v) ? v : []);
const nombre = (x) => texto(typeof x === 'string' ? x : x?.nombre);
const LISTAS = {
  Equipo: (f) => [...lista(f.equipo), ...lista(f.herramientas)],
  Condición: (f) => lista(f.condiciones),
  Conjuro: (f) => lista(f.hechizos),
  Técnica: (f) => [...lista(f.tecnicas), ...lista(f.tecnica_innata?.rasgos)],
  Ataque: (f) => lista(f.ataques),
  Voto: (f) => lista(f.votos_vinculantes),
  Shikigami: (f) => lista(f.shikigami),
  Rasgo: (f) => (Array.isArray(f.rasgos) ? f.rasgos : ['raciales', 'clase', 'trasfondo', 'otros'].flatMap((g) => lista(f.rasgos?.[g]))),
};
const TEXTOS = { Diario: (f) => f.notas, Historia: (f) => f.historia };

const contar = (cosas) => {
  const cuenta = new Map();
  cosas.forEach((x) => nombre(x) && cuenta.set(nombre(x), (cuenta.get(nombre(x)) || 0) + (Number(x?.cantidad) || 1)));
  return cuenta;
};
const conCantidad = (que, n) => (n > 1 ? `${que} (${n})` : que);

export function diferencias(antes, despues) {
  const cambios = [];
  for (const [que, leer] of Object.entries(CIFRAS)) {
    const [a, b] = [texto(leer(antes)), texto(leer(despues))];
    if (a !== b) cambios.push([que, a, b]);
  }
  for (const [que, leer] of Object.entries(LISTAS)) {
    const [antiguas, nuevas] = [leer(antes), leer(despues)];
    if (antiguas === nuevas) continue;
    const [a, b] = [contar(antiguas), contar(nuevas)];
    for (const clave of new Set([...a.keys(), ...b.keys()])) {
      const n = (b.get(clave) || 0) - (a.get(clave) || 0);
      if (n) cambios.push(n > 0 ? [que, null, conCantidad(clave, n)] : [que, conCantidad(clave, -n), null]);
    }
  }
  for (const [que, leer] of Object.entries(TEXTOS)) if ((leer(antes) || '') !== (leer(despues) || '')) cambios.push([que, '', '']);
  return cambios;
}

const deLista = ([, , a, b]) => a === null || b === null;

export function anotar(historial, cambios, ahora = Date.now()) {
  const lineas = [...lista(historial)];
  for (const [que, a, b] of cambios) {
    const seguido = (l) => l[1] === que && ahora - new Date(l[0]).getTime() < SEGUIDO;
    const suelta = a === null || b === null;
    // Poner algo y quitarlo enseguida, o al revés, es no haber hecho nada.
    const i = lineas.findLastIndex((l) => seguido(l) && (suelta ? deLista(l) && l[2] === b && l[3] === a : !deLista(l)));
    if (i < 0) {
      lineas.push([new Date(ahora).toISOString(), que, a, b]);
      continue;
    }
    const [[, , primero]] = lineas.splice(i, 1);
    if (!suelta && (primero !== b || !(a || b))) lineas.push([new Date(ahora).toISOString(), que, primero, b]);
  }
  return lineas.slice(-MAXIMO);
}

// La ficha que se guarda, con lo que cambia apuntado. Manda el historial que ya había:
// la ficha abierta no se entera de lo que se va apuntando.
export function conHistorial(antes, despues, ahora) {
  if (!antes) return despues;
  const cambios = diferencias(antes, despues);
  const historial = cambios.length ? anotar(antes.historial, cambios, ahora) : antes.historial;
  return historial ? { ...despues, historial } : despues;
}

// Agrupado por días, lo último primero.
export function porDias(historial) {
  const dias = new Map();
  [...lista(historial)].reverse().forEach((linea) => {
    const fecha = new Date(linea[0]);
    if (Number.isNaN(fecha.getTime())) return;
    const dia = fecha.toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' });
    if (!dias.has(dia)) dias.set(dia, []);
    dias.get(dia).push({ hora: fecha.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' }), que: linea[1], antes: linea[2], despues: linea[3] });
  });
  return [...dias].map(([dia, cambios]) => ({ dia, cambios }));
}
