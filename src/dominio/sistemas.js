// La aplicación aloja dos sistemas de juego independientes que comparten
// infraestructura (autenticación, Supabase, campañas) pero no interfaz ni
// reglas. Este módulo centraliza la identidad de cada sistema y el criterio
// para saber a cuál pertenece una ficha guardada.

export const SISTEMA_DND = 'dnd';
export const SISTEMA_JUJUTSU = 'jujutsu';

export const SISTEMAS = {
  [SISTEMA_DND]: {
    clave: SISTEMA_DND,
    marca: 'D&D Manager',
    marcaCorta: 'D&D',
    lema: 'Gestor de campañas de D&D 5e',
    tooltipCambio: 'Entrar en Jujutsu Mode',
    claveStorage: 'dnd',
  },
  [SISTEMA_JUJUTSU]: {
    clave: SISTEMA_JUJUTSU,
    marca: 'JUJUTSU ARCHIVE',
    marcaCorta: 'JUJUTSU',
    lema: '呪術 · Archivo de hechiceros y maldiciones',
    tooltipCambio: 'Volver a D&D Mode',
    claveStorage: 'jujutsu',
  },
};

export const CLAVE_STORAGE_SISTEMA = 'app_sistema_activo';

// El sistema contrario al indicado (el cambio siempre es un alternar binario).
export function sistemaOpuesto(sistema) {
  return sistema === SISTEMA_JUJUTSU ? SISTEMA_DND : SISTEMA_JUJUTSU;
}

// Las fichas de D&D anteriores a Jujutsu Mode no llevan discriminador, así que
// la ausencia del campo `sistema` significa siempre "D&D". Nunca se reescriben
// fichas existentes para añadirlo.
export function sistemaDeFicha(ficha) {
  return ficha?.sistema === SISTEMA_JUJUTSU ? SISTEMA_JUJUTSU : SISTEMA_DND;
}

export function esFichaDe(sistema) {
  return (ficha) => sistemaDeFicha(ficha) === sistema;
}

// -----------------------------------------------------------------------------
// Campañas
//
// La tabla `partidas` es común a los dos sistemas, pero una campaña pertenece a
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
  return campana?.configuracion?.sistema === SISTEMA_JUJUTSU ? SISTEMA_JUJUTSU : SISTEMA_DND;
}

export function esCampanaDe(sistema) {
  return (campana) => sistemaDeCampana(campana) === sistema;
}

// Configuración con la que se crea una campaña nueva en el sistema indicado.
export function configuracionParaSistema(sistema) {
  return { ...CONFIGURACION_PARTIDA_POR_DEFECTO, sistema };
}
