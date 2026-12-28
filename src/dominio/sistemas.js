// La aplicación aloja tres sistemas de juego independientes que comparten
// infraestructura (autenticación, Supabase, campañas) pero no interfaz ni
// reglas. Este módulo centraliza la identidad de cada sistema y el criterio
// para saber a cuál pertenece una ficha guardada.

export const SISTEMA_DND = 'dnd';
export const SISTEMA_JUJUTSU = 'jujutsu';
export const SISTEMA_TIERRA_MEDIA = 'tierramedia';

export const SISTEMAS = {
  [SISTEMA_DND]: {
    clave: SISTEMA_DND,
    marca: 'D&D Manager',
    marcaCorta: 'D&D',
    lema: 'Gestor de campañas de D&D 5e',
    resumen: 'La quinta edición de siempre',
    claveStorage: 'dnd',
  },
  [SISTEMA_JUJUTSU]: {
    clave: SISTEMA_JUJUTSU,
    marca: 'JUJUTSU ARCHIVE',
    marcaCorta: 'JUJUTSU',
    lema: '呪術 · Archivo de hechiceros y maldiciones',
    resumen: 'Hechiceros, maldiciones y energía maldita',
    claveStorage: 'jujutsu',
  },
  [SISTEMA_TIERRA_MEDIA]: {
    clave: SISTEMA_TIERRA_MEDIA,
    marca: 'TIERRA MEDIA',
    marcaCorta: 'TIERRA MEDIA',
    lema: 'El Señor de los Anillos con reglas de 5e',
    resumen: 'Viajes, compañía y la Sombra',
    claveStorage: 'tierramedia',
  },
};
const conocido = (clave) => Object.hasOwn(SISTEMAS, clave ?? '');

export const CLAVE_STORAGE_SISTEMA = 'app_sistema_activo';

// A cuáles se puede ir desde el indicado.
export const otrosSistemas = (sistema) => Object.values(SISTEMAS).filter((s) => s.clave !== sistema);

// Una clave guardada o recibida de fuera. Si no se conoce, es D&D.
export const leerSistema = (clave) => (conocido(clave) ? clave : SISTEMA_DND);

// Las fichas de D&D anteriores a Jujutsu Mode no llevan discriminador, así que
// la ausencia del campo `sistema` significa siempre "D&D". Nunca se reescriben
// fichas existentes para añadirlo.
export function sistemaDeFicha(ficha) {
  return leerSistema(ficha?.sistema);
}

export function esFichaDe(sistema) {
  return (ficha) => sistemaDeFicha(ficha) === sistema;
}

// -----------------------------------------------------------------------------
// Campañas
//
// La tabla `partidas` es común a los tres sistemas, pero una campaña pertenece a
// uno solo: las creadas en Jujutsu no deben aparecer en D&D ni al revés. El
// discriminador viaja dentro de `configuracion` (jsonb ya existente), así que no
// hace falta ninguna migración. Igual que con las fichas, la ausencia del campo
// significa "D&D", de modo que las campañas anteriores se quedan donde estaban.

// Valores por defecto que declara el esquema para `configuracion`. Se escriben
// enteros al crear para no perderlos al añadir el sistema.
export const CONFIGURACION_PARTIDA_POR_DEFECTO = {
  modo_subida_vida: 'fijo',
  variante_descanso: 'estandar',
  multiclase_habilitada: true,
  metodo_caracteristicas: 'compra_puntos',
};

export function sistemaDeCampana(campana) {
  return leerSistema(campana?.configuracion?.sistema);
}

export function esCampanaDe(sistema) {
  return (campana) => sistemaDeCampana(campana) === sistema;
}

// Configuración con la que se crea una campaña nueva en el sistema indicado.
export function configuracionParaSistema(sistema) {
  return { ...CONFIGURACION_PARTIDA_POR_DEFECTO, sistema };
}
