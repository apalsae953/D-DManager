import { esAudio, LARGO_NOMBRE, nombreDeSonido } from '../dominio/sonidos.js';
import { crearCajon, pedirQueSeQuede } from './cajonLocal.js';

// Los audios que alguien añade para el ambiente se guardan en su navegador, en IndexedDB:
// una canción pesa varios megas y en la base de datos no cabrían. Aquí se leen, se
// añaden y se borran; nunca salen del aparato.

const hacer = crearCajon('sonidos-propios', 'sonidos');

let estado = { sonidos: [], cargados: false };
const oyentes = new Set();
const publicar = (cambios) => {
  estado = { ...estado, ...cambios };
  oyentes.forEach((f) => f());
};
export const estadoSonidos = () => estado;
export const escucharSonidos = (f) => {
  oyentes.add(f);
  return () => oyentes.delete(f);
};

const enOrden = (lista) => [...lista].sort((a, b) => a.creado - b.creado);

let carga = null;
export function cargarSonidos() {
  carga ||= hacer('readonly', (cajon) => cajon.getAll()).then(
    (lista) => publicar({ sonidos: enOrden(lista), cargados: true }),
    () => {
      // Sin acceso al almacén del navegador se sigue sin sonidos propios.
      carga = null;
      publicar({ cargados: true });
    }
  );
  return carga;
}

// Identifica el audio sin leerlo entero: el principio, el final y lo que ocupa.
async function huellaDe(archivo) {
  const trozo = 512 * 1024;
  const muestra = new Blob([String(archivo.size), archivo.slice(0, trozo), archivo.slice(-trozo)]);
  const resumen = new Uint8Array(await crypto.subtle.digest('SHA-256', await muestra.arrayBuffer()));
  return Array.from(resumen.slice(0, 12), (b) => b.toString(16).padStart(2, '0')).join('');
}

// Hay formatos que un navegador abre y otro no. Si no contesta a tiempo se da por bueno.
const sePuedeOir = (archivo) =>
  new Promise((bien) => {
    const url = URL.createObjectURL(archivo);
    const audio = new Audio();
    const acabar = (vale) => {
      clearTimeout(reloj);
      audio.onloadedmetadata = null;
      audio.onerror = null;
      audio.removeAttribute('src');
      URL.revokeObjectURL(url);
      bien(vale);
    };
    const reloj = setTimeout(() => acabar(true), 4000);
    audio.preload = 'metadata';
    audio.onloadedmetadata = () => acabar(true);
    audio.onerror = () => acabar(false);
    audio.src = url;
  });

const SIN_SITIO = 'no queda sitio en este aparato';

async function anadirUno(archivo) {
  if (!esAudio(archivo)) return { motivo: 'no es un audio' };
  if (!(await sePuedeOir(archivo))) return { motivo: 'este navegador no sabe reproducirlo' };
  const id = await huellaDe(archivo);
  const repetido = estado.sonidos.find((s) => s.id === id);
  if (repetido) return { repetido };
  const sonido = { id, nombre: nombreDeSonido(archivo.name), peso: archivo.size, creado: Date.now(), blob: new Blob([archivo], { type: archivo.type }) };
  await hacer('readwrite', (cajon) => cajon.put(sonido));
  publicar({ sonidos: enOrden([...estado.sonidos, sonido]) });
  return { sonido };
}

// Devuelve lo que ha pasado con cada archivo, para contarlo de una vez.
export async function anadirSonidos(archivos) {
  await cargarSonidos();
  const nuevos = [];
  const repetidos = [];
  const fallos = [];
  for (const archivo of archivos) {
    let r;
    try {
      r = await anadirUno(archivo);
    } catch (error) {
      r = { motivo: error?.name === 'QuotaExceededError' ? SIN_SITIO : 'el navegador no ha dejado guardarlo' };
    }
    if (r.sonido) nuevos.push(r.sonido);
    else if (r.repetido) repetidos.push(r.repetido);
    else fallos.push({ archivo: archivo.name, motivo: r.motivo });
  }
  if (nuevos.length) pedirQueSeQuede();
  return { nuevos, repetidos, fallos };
}

async function cambiarSonido(id, cambios) {
  const sonido = estado.sonidos.find((s) => s.id === id);
  if (!sonido) return;
  const nuevo = { ...sonido, ...cambios };
  await hacer('readwrite', (cajon) => cajon.put(nuevo));
  publicar({ sonidos: estado.sonidos.map((s) => (s.id === id ? nuevo : s)) });
}

export async function renombrarSonido(id, escrito) {
  const nombre = escrito.trim().slice(0, LARGO_NOMBRE);
  if (nombre) await cambiarSonido(id, { nombre });
}
// En qué segundo empieza siempre que se pone. Con 0, desde el principio.
export const empezarEn = (id, inicio) => cambiarSonido(id, { inicio });

export async function borrarSonido(id) {
  await hacer('readwrite', (cajon) => cajon.delete(id));
  publicar({ sonidos: estado.sonidos.filter((s) => s.id !== id) });
}
