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
