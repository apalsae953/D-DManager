import { useEffect, useState } from 'react';
import { supabase } from '../supabaseClient.js';
import { clavePropia, cuadrarConCuenta, deOtraCuenta, eleccionValida, leerIndice, ponerEnCuenta, propiasDe } from '../dominio/imagenesEntrada.js';
import { guardarLocal } from './almacen.js';
import { crearCajon, pedirQueSeQuede } from './cajonLocal.js';
import { faltaEnLaBase } from './errores.js';
import { reducirImagen } from './imagenes.js';

// Las imágenes propias que abren cada modo. Todas viven en este navegador, en IndexedDB:
// caben muchas. Una por modo puede estar además en la cuenta, y baja sola al entrar desde
// otro aparato. En `localStorage` va solo el índice, para saber al abrir cuál toca.

const INDICE = 'entrada_imagenes';
const TABLA = 'imagenes_entrada';
const LADO = 2560;
const LADO_MINI = 480; // para las listas: con muchas a tamaño real, un móvil se queda sin memoria
const PARA_LA_CUENTA = [[1920, 0.82], [1600, 0.76], [1200, 0.72], [900, 0.7]];
const PESO_CUENTA = 1_100_000;

const hacer = crearCajon('imagenes-entrada', 'imagenes');
const leerLocal = (clave) => {
  try {
    return localStorage.getItem(clave);
  } catch {
    return null;
  }
};

let estado = { imagenes: leerIndice(leerLocal(INDICE)), cuenta: null, hayTabla: true };
const oyentes = new Set();
const publicar = (cambios) => {
  estado = { ...estado, ...cambios };
  oyentes.forEach((f) => f());
};
export const estadoImagenes = () => estado;
export const imagenesDe = (sistema) => propiasDe(estado.imagenes, sistema);
export const escucharImagenes = (f) => {
  oyentes.add(f);
  return () => oyentes.delete(f);
};
window.addEventListener('storage', (e) => e.key === INDICE && publicar({ imagenes: leerIndice(e.newValue) }));

const anotar = (imagenes) => {
  if (!guardarLocal(INDICE, imagenes)) return false;
  publicar({ imagenes });
  return true;
};

const aBlob = (incrustada) => {
  const [cabecera, datos] = incrustada.split(',');
  return new Blob([Uint8Array.from(atob(datos), (c) => c.charCodeAt(0))], { type: cabecera.slice(5).split(';')[0] });
};
const aTexto = (blob) =>
  new Promise((bien, mal) => {
    const lector = new FileReader();
    lector.onload = () => bien(lector.result);
    lector.onerror = () => mal(lector.error);
    lector.readAsDataURL(blob);
  });

// --- Leer --------------------------------------------------------------------

const abiertas = new Map(); // id → direcciones de la imagen y de su miniatura
const abriendo = new Map();

function abrir(id) {
  if (abiertas.has(id)) return Promise.resolve(abiertas.get(id));
  if (!abriendo.has(id)) {
    const lectura = hacer('readonly', (cajon) => cajon.get(id))
      .then((guardada) => {
        if (!guardada) return null;
        const direcciones = { imagen: URL.createObjectURL(guardada.imagen), mini: URL.createObjectURL(guardada.mini) };
        abiertas.set(id, direcciones);
        return direcciones;
      })
      .catch(() => null)
      .finally(() => abriendo.delete(id));
    abriendo.set(id, lectura);
  }
  return abriendo.get(id);
}

// Las direcciones de una imagen: `undefined` mientras se abre y `null` si ya no está.
export function useImagenPropia(id) {
  const [leida, setLeida] = useState(null);
  useEffect(() => {
    if (!id) return undefined;
    let vivo = true;
    abrir(id).then((direcciones) => vivo && setLeida({ id, direcciones }));
    return () => {
      vivo = false;
    };
  }, [id]);
  if (!id) return null;
  return abiertas.get(id) || (leida?.id === id ? leida.direcciones : undefined);
}

// --- Guardar en este navegador -------------------------------------------------

const SIN_SITIO = 'no queda sitio en este navegador';

async function meter(ficha, incrustada) {
  const mini = await reducirImagen(incrustada, { lado: LADO_MINI });
  await hacer('readwrite', (cajon) => cajon.put({ id: ficha.id, imagen: aBlob(incrustada), mini: aBlob(mini) }));
  if (anotar([...estado.imagenes.filter((i) => i.id !== ficha.id), ficha])) return ficha;
  await hacer('readwrite', (cajon) => cajon.delete(ficha.id)).catch(() => {});
  throw new Error(SIN_SITIO);
}

async function sacar(ids) {
  if (!ids.length) return;
  anotar(estado.imagenes.filter((i) => !ids.includes(i.id)));
  for (const id of ids) {
    await hacer('readwrite', (cajon) => cajon.delete(id)).catch(() => {});
    const direcciones = abiertas.get(id);
    abiertas.delete(id);
    if (direcciones) Object.values(direcciones).forEach(URL.revokeObjectURL);
  }
}

const nuevaFicha = (sistema, extra) => ({ id: crypto.randomUUID(), sistema, foco: null, cuenta: null, bajada: false, ...extra });

// Añade las que se elijan. La primera de un modo va también a la cuenta, si se ha entrado
// con una; las demás se quedan aquí. Devuelve lo que ha pasado, para contarlo de una vez.
export async function anadirImagenes(sistema, archivos, alAvanzar) {
  await traidas;
  const { cuenta: dueno, hayTabla } = estado;
  // Antes de ocupar el sitio de la cuenta hay que saber si ya tiene una, de otro aparato.
  if (dueno && hayTabla && !(await alDia)) alDia = sincronizar(dueno);
  const seSabe = await alDia;
  const eraLaPrimera = !imagenesDe(sistema).length;
  const nuevas = [];
  const fallos = [];
  for (const [i, archivo] of archivos.entries()) {
    alAvanzar?.(i + 1);
    try {
      nuevas.push(await meter(nuevaFicha(sistema), await reducirImagen(archivo, { lado: LADO, calidad: 0.85 })));
    } catch (error) {
      fallos.push({ archivo: archivo.name, motivo: error?.name === 'QuotaExceededError' ? SIN_SITIO : error?.message || 'no se ha podido guardar' });
    }
  }
  let cuenta = null;
  if (nuevas.length) pedirQueSeQuede();
  if (nuevas.length && eraLaPrimera && dueno && estado.hayTabla && cabeEnCuenta(sistema)) {
    cuenta = seSabe ? await guardarEnCuenta(nuevas[0].id).then(() => 'si', () => 'fallo') : 'fallo';
  }
  return { nuevas, fallos, cuenta };
}

export async function borrarImagen(id) {
  if (estaEnCuenta(id)) await quitarDeCuenta(id);
  await sacar([id]);
}

const esperas = new Map();
export function guardarFoco(id, foco) {
  anotar(estado.imagenes.map((i) => (i.id === id ? { ...i, foco } : i)));
  if (!estaEnCuenta(id)) return;
  // Al mover la marca con las flechas cambia muchas veces seguidas: se sube la última.
  clearTimeout(esperas.get(id));
  esperas.set(
    id,
    setTimeout(async () => {
      const { error } = await supabase.from(TABLA).update({ foco }).eq('imagen_id', id);
      if (error) console.warn('El encuadre se queda en este navegador:', error.message);
    }, 700)
  );
}

// --- La cuenta -----------------------------------------------------------------

// La tabla solo admite D&D y Jujutsu: las de la Tierra Media se quedan en el navegador.
export const cabeEnCuenta = (sistema) => ['dnd', 'jujutsu'].includes(sistema);

export const estaEnCuenta = (id) => Boolean(estado.cuenta) && estado.imagenes.some((i) => i.id === id && i.cuenta === estado.cuenta);

async function paraLaCuenta(blob) {
  const original = await aTexto(blob);
  for (const [lado, calidad] of PARA_LA_CUENTA) {
    const menor = await reducirImagen(original, { lado, calidad });
    if (menor.length <= PESO_CUENTA) return menor;
  }
  throw new Error('Pesa demasiado para guardarla en la cuenta.');
}

export async function guardarEnCuenta(id) {
  const { cuenta } = estado;
  const ficha = estado.imagenes.find((i) => i.id === id);
  const guardada = await hacer('readonly', (cajon) => cajon.get(id));
  if (!cuenta || !ficha || !guardada) throw new Error('Esa imagen ya no está en este navegador.');
  const imagen = await paraLaCuenta(guardada.imagen);
  const { error } = await supabase.from(TABLA).upsert({ sistema: ficha.sistema, imagen_id: id, imagen, foco: ficha.foco }, { onConflict: 'usuario_id,sistema' });
  if (error) {
    if (faltaEnLaBase(error)) publicar({ hayTabla: false });
    throw new Error('Revisa la conexión e inténtalo otra vez.');
  }
  anotar(ponerEnCuenta(estado.imagenes, id, cuenta));
}

export async function quitarDeCuenta(id) {
  const { error } = await supabase.from(TABLA).delete().eq('imagen_id', id);
  if (error) throw new Error('Revisa la conexión e inténtalo otra vez.');
  anotar(estado.imagenes.map((i) => (i.id === id ? { ...i, cuenta: null, bajada: false } : i)));
}

async function bajar({ sistema, imagen_id: id, foco }, cuenta) {
  const { data, error } = await supabase.from(TABLA).select('imagen').eq('imagen_id', id).maybeSingle();
  if (error) throw error;
  if (!data?.imagen?.startsWith('data:image/') || estado.cuenta !== cuenta) return;
  await meter(nuevaFicha(sistema, { id, foco, cuenta, bajada: true }), data.imagen);
  // En un aparato donde aún no se ha elegido nada, sale la de la cuenta.
  const clave = `${sistema}_escena`;
  const guardada = leerLocal(clave);
  if (guardada !== 'azar' && eleccionValida(guardada, imagenesDe(sistema), Boolean(leerLocal(`${sistema}_escena_imagen`))) === 'azar') {
    guardarLocal(clave, clavePropia(id));
    publicar({});
  }
}

// Pone este navegador de acuerdo con la cuenta. Dice si lo ha conseguido.
async function sincronizar(cuenta) {
  const { data, error } = await supabase.from(TABLA).select('sistema, imagen_id, foco');
  if (error) {
    // Sin conexión, o sin la tabla, se sigue con las de este navegador.
    if (faltaEnLaBase(error)) publicar({ hayTabla: false });
    return false;
  }
  if (estado.cuenta !== cuenta) return false;
  const { lista, borrar, bajar: pendientes } = cuadrarConCuenta(estado.imagenes, data, cuenta);
  anotar(lista);
  await sacar(borrar);
  const bajadas = await Promise.allSettled(pendientes.map((remota) => bajar(remota, cuenta)));
  return bajadas.every((b) => b.status === 'fulfilled');
}

// Se llama al saber quién ha entrado, y con nada si no ha entrado nadie. Lo que vino de una
// cuenta se va con ella: el navegador puede ser de varias personas.
let alDia = Promise.resolve(false);
export function ponerCuenta(cuenta = null) {
  publicar({ cuenta });
  alDia = sacar(deOtraCuenta(estado.imagenes, cuenta).map((i) => i.id))
    .then(() => (cuenta ? sincronizar(cuenta) : false))
    .catch(() => false);
}

// --- La de antes ----------------------------------------------------------------

// Hasta ahora cabía una por modo, en `localStorage`. Pasa al cajón con su encuadre, y si no
// se puede sigue donde estaba.
async function traerAntigua(sistema) {
  const clave = `${sistema}_escena_imagen`;
  const antigua = leerLocal(clave);
  if (!antigua) return;
  let foco = null;
  try {
    foco = JSON.parse(leerLocal(`${sistema}_escena_foco`));
  } catch {
    // Sin encuadre se centra.
  }
  const { id } = await meter(nuevaFicha(sistema, { foco }), antigua);
  if (leerLocal(clave) !== antigua) return void sacar([id]); // otra pestaña se ha adelantado
  if (leerLocal(`${sistema}_escena`) === 'imagen') guardarLocal(`${sistema}_escena`, clavePropia(id));
  guardarLocal(clave, null);
  guardarLocal(`${sistema}_escena_foco`, null);
  publicar({});
}
const traidas = Promise.allSettled(['dnd', 'jujutsu'].map(traerAntigua));
