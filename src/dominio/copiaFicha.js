import { SISTEMA_JUJUTSU, sistemaDeFicha } from './sistemas.js';
import { reducirImagen, retratoPesado } from '../servicios/imagenes.js';

// Copias de seguridad de fichas en un archivo JSON, para guardarlas aparte o
// pasárselas a otra persona.
const FORMATO = 'dnd-manager-ficha';
// Con margen para las copias antiguas, que llevan la foto a tamaño original.
const TAMANO_MAXIMO = 20 * 1024 * 1024;
// Lo que ata la ficha a una cuenta o campaña no viaja en el archivo.
const CAMPOS_PRIVADOS = ['id', 'usuario_id', 'partida_id'];

const esObjeto = (v) => Boolean(v) && typeof v === 'object' && !Array.isArray(v);

export function prepararCopia(ficha) {
  const limpia = { ...ficha };
  CAMPOS_PRIVADOS.forEach((campo) => delete limpia[campo]);
  return { formato: FORMATO, version: 1, sistema: sistemaDeFicha(ficha), ficha: limpia };
}

export function descargarFicha(ficha) {
  const texto = JSON.stringify(prepararCopia(ficha), null, 2);
  const url = URL.createObjectURL(new Blob([texto], { type: 'application/json' }));
  const enlace = document.createElement('a');
  enlace.href = url;
  enlace.download = `${(ficha.nombre || 'ficha').replace(/[^\p{L}\p{N} _-]/gu, '').trim() || 'ficha'}.json`;
  enlace.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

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
    throw new Error(`Esa ficha es de ${sistema === SISTEMA_JUJUTSU ? 'D&D' : 'Jujutsu'}. Cambia de modo e impórtala allí.`);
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

export async function importarFicha(archivo, sistema) {
  if (archivo.size > TAMANO_MAXIMO) throw new Error('El archivo es demasiado grande para ser una ficha.');
  const ficha = leerCopia(await archivo.text(), sistema);
  if (retratoPesado(ficha.avatar)) ficha.avatar = await reducirImagen(ficha.avatar).catch(() => null);
  return ficha;
}
