import { retirarOferta } from './objetos.js';
import { sistemaDeFicha, SISTEMAS, SISTEMA_JUJUTSU, SISTEMA_TIERRA_MEDIA } from './sistemas.js';
import { reducirImagen, retratoPesado } from '../servicios/imagenes.js';

// Copias de seguridad de fichas en un archivo JSON, para guardarlas aparte o
// pasárselas a otra persona.
const FORMATO = 'dnd-manager-ficha';
// Copias de varias fichas: ya no se hacen, pero se siguen leyendo.
const FORMATO_VARIAS = 'dnd-manager-fichas';
// La copia de seguridad entera: fichas y campañas (`servicios/copiaTotal`).
export const FORMATO_TOTAL = 'dnd-manager-copia';
// Con margen para las copias antiguas, que llevan la foto a tamaño original.
const TAMANO_MAXIMO = 20 * 1024 * 1024;
// Lo que ata la ficha a una cuenta o campaña no viaja en el archivo, ni lo que le pasó.
const CAMPOS_PRIVADOS = ['id', 'usuario_id', 'partida_id', 'historial', 'ofrece', 'recogidos', 'voto', 'ajustes_mesa'];

// Cómo se nombra cada modo en un mensaje.
const NOMBRE_MODO = { [SISTEMA_JUJUTSU]: 'Jujutsu', [SISTEMA_TIERRA_MEDIA]: 'la Tierra Media' };
const nombreModo = (sistema) => NOMBRE_MODO[sistema] || SISTEMAS[sistema]?.marcaCorta || 'D&D';

const esObjeto = (v) => Boolean(v) && typeof v === 'object' && !Array.isArray(v);

export function prepararCopia(ficha) {
  // Lo que estaba dando y nadie ha cogido sigue siendo suyo.
  const limpia = { ...(ficha.ofrece || []).reduce((f, { id }) => retirarOferta(f, id), ficha) };
  CAMPOS_PRIVADOS.forEach((campo) => delete limpia[campo]);
  return { formato: FORMATO, version: 1, sistema: sistemaDeFicha(ficha), ficha: limpia };
}

export function descargarJson(contenido, nombre) {
  const url = URL.createObjectURL(new Blob([JSON.stringify(contenido, null, 2)], { type: 'application/json' }));
  const enlace = document.createElement('a');
  enlace.href = url;
  enlace.download = `${nombre.replace(/[^\p{L}\p{N} _-]/gu, '').trim() || 'ficha'}.json`;
  enlace.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export const descargarFicha = (ficha) => descargarJson(prepararCopia(ficha), ficha.nombre || 'ficha');


// Valida el contenido antes de aceptarlo. Lanza un error con el motivo escrito
// para quien usa la aplicación.
export function leerCopia(texto, sistema) {
  let datos;
  try {
    datos = JSON.parse(texto);
  } catch {
    throw new Error('El archivo está dañado o no es una ficha.');
  }
  if (!esObjeto(datos) || datos.formato !== FORMATO || !esObjeto(datos.ficha)) {
    throw new Error('Ese archivo no es una ficha exportada desde esta aplicación.');
  }
  const ficha = { ...datos.ficha };
  if (sistemaDeFicha(ficha) !== sistema) {
    throw new Error(`Esa ficha es de ${nombreModo(sistemaDeFicha(ficha))}. Cambia de modo e impórtala allí.`);
  }
  CAMPOS_PRIVADOS.forEach((campo) => delete ficha[campo]);
  ['nombre', 'raza', 'clase'].forEach((campo) => {
    if (ficha[campo] != null) ficha[campo] = String(ficha[campo]).slice(0, 120);
  });
  ficha.nivel = Math.min(20, Math.max(1, Math.floor(Number(ficha.nivel)) || 1));
  // El retrato solo puede ser una imagen incrustada o una dirección segura.
  if (typeof ficha.avatar !== 'string' || !/^(data:image\/|https:\/\/)/i.test(ficha.avatar)) ficha.avatar = null;
  return ficha;
}

// Un archivo puede traer todas las fichas de una persona, de todos los modos: se
// devuelven las del modo en el que se importa.
export function leerCopias(texto, sistema) {
  let datos = null;
  try {
    datos = JSON.parse(texto);
  } catch {
    /* el motivo lo explica leerCopia */
  }
  if (![FORMATO_VARIAS, FORMATO_TOTAL].includes(datos?.formato) || !Array.isArray(datos.fichas)) return [leerCopia(texto, sistema)];
  const deEsteModo = datos.fichas.filter((copia) => sistemaDeFicha(copia?.ficha) === sistema);
  if (!deEsteModo.length) throw new Error(`En ese archivo no hay fichas de ${nombreModo(sistema)}.`);
  return deEsteModo.map((copia) => leerCopia(JSON.stringify(copia), sistema));
}

export async function importarFichas(archivo, sistema) {
  if (archivo.size > TAMANO_MAXIMO) throw new Error('El archivo es demasiado grande para ser una ficha.');
  const fichas = leerCopias(await archivo.text(), sistema);
  return Promise.all(
    fichas.map(async (ficha) => (retratoPesado(ficha.avatar) ? { ...ficha, avatar: await reducirImagen(ficha.avatar).catch(() => null) } : ficha))
  );
}
