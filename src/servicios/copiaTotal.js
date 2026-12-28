import { supabase } from '../supabaseClient.js';
import { copiaDeCampana, leerCampana } from '../dominio/campanaNueva.js';
import { descargarJson, FORMATO_TOTAL, leerCopia, prepararCopia } from '../dominio/copiaFicha.js';
import { SISTEMA_JUJUTSU, SISTEMA_TIERRA_MEDIA, sistemaDeFicha } from '../dominio/sistemas.js';
import { recalcularPersonaje } from '../motor/index.js';
import { reducirImagen, retratoPesado } from './imagenes.js';
import { guardarLocal } from './almacen.js';

// Las filas de la mesa sin sesión viven en el navegador.
export const claveFilas = (id) => `mesa_campana_${id}`;
export function leerFilasLocales(id) {
  try {
    return JSON.parse(localStorage.getItem(claveFilas(id))) || [];
  } catch {
    return [];
  }
}
export const guardarFilasLocales = (id, filas) => guardarLocal(claveFilas(id), filas);

export async function leerFilas(campanaId, conSesion) {
  if (!conSesion) return leerFilasLocales(campanaId);
  const { data, error } = await supabase.from('reglas_personalizadas').select('clave_regla, titulo, descripcion, valor_regla, creado_en').eq('partida_id', campanaId);
  if (error) throw error;
  return data;
}

// Todo lo de una persona en un archivo: sus fichas y las campañas que dirige.
export async function descargarTodo({ fichas, campanas, conSesion }) {
  const completas = [];
  for (const c of campanas) completas.push(copiaDeCampana(c, await leerFilas(c.id, conSesion)));
  const dia = new Date().toLocaleDateString('sv-SE');
  descargarJson({ formato: FORMATO_TOTAL, version: 1, creada: dia, fichas: fichas.map(prepararCopia), campanas: completas }, `Copia de D&D Manager ${dia}`);
}

const TAMANO_MAXIMO = 60 * 1024 * 1024;
export async function leerTodo(archivo) {
  if (archivo.size > TAMANO_MAXIMO) throw new Error('El archivo es demasiado grande para ser una copia.');
  let datos;
  try {
    datos = JSON.parse(await archivo.text());
  } catch {
    throw new Error('El archivo está dañado o no es una copia.');
  }
  if (datos?.formato !== FORMATO_TOTAL) throw new Error('Ese archivo no es una copia de seguridad completa. Las fichas sueltas se importan desde tu lista de personajes.');
  const fichas = await Promise.all(
    (Array.isArray(datos.fichas) ? datos.fichas : []).map(async (copia) => {
      const ficha = leerCopia(JSON.stringify(copia), sistemaDeFicha(copia?.ficha));
      // Una ficha que no se puede calcular no se podría ni abrir.
      try {
        if (sistemaDeFicha(ficha) === SISTEMA_JUJUTSU) {
          const [{ recalcularHechicero }, { normalizarHechicero }] = await Promise.all([import('../jujutsu/motor/hechicero.js'), import('../jujutsu/hooks/useFichaHechicero.js')]);
          recalcularHechicero(normalizarHechicero(ficha));
        } else if (sistemaDeFicha(ficha) === SISTEMA_TIERRA_MEDIA) {
          const [{ recalcularHeroe }, { normalizarHeroe }] = await Promise.all([import('../tierramedia/motor/heroe.js'), import('../tierramedia/motor/crear.js')]);
          recalcularHeroe(normalizarHeroe(ficha));
        } else recalcularPersonaje(ficha);
      } catch {
        throw new Error(`A la ficha${ficha.nombre ? ` de ${ficha.nombre}` : ''} le faltan datos y no se puede calcular.`);
      }
      return retratoPesado(ficha.avatar) ? { ...ficha, avatar: await reducirImagen(ficha.avatar).catch(() => null) } : ficha;
    })
  );
  const campanas = (Array.isArray(datos.campanas) ? datos.campanas : []).map(leerCampana).filter(Boolean);
  if (!fichas.length && !campanas.length) throw new Error('Esa copia está vacía.');
  return { fichas, campanas };
}
