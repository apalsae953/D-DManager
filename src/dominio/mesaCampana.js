import { PREFIJO_FACCION, PREFIJO_HISTORIA, PREFIJO_MISION, PREFIJO_PNJ, PREFIJO_SUCESO } from './mundo.js';

// Lo que quien dirige comparte con sus jugadores: iniciativa, próxima sesión, tablón,
// normas de la casa y la parte pública de su mundo. Cada cosa es una fila de `reglas_personalizadas`,
// que ya solo puede escribir quien dirige y leer quien está en la campaña.

export const CLAVE_COMBATE = 'mesa:combate';
export const CLAVE_SESION = 'mesa:sesion';
// Qué suena en la mesa: { clave } o, si es un audio de quien dirige, { clave: 'propio', huella, nombre, desde }.
export const CLAVE_AMBIENTE = 'mesa:ambiente';
// La compañía de Tierra Media: fase, patrono, refugio y el viaje en curso.
export const CLAVE_COMPANIA = 'mesa:compania';
export const PREFIJO_NOTA = 'mesa:nota:';
export const PREFIJO_NORMA = 'mesa:norma:';
// Lo que se contesta a la técnica propia de una ficha (solo en Jujutsu).
export const PREFIJO_TECNICA = 'mesa:tecnica:';
// La imagen de una nota va en su propia fila: pesa, y solo se pide al enseñarla.
export const PREFIJO_IMAGEN = 'mesa:imagen:';

const porFecha = (a, b) => String(b.creado_en || '').localeCompare(String(a.creado_en || ''));

const aEntrada = (prefijo) => (fila) => ({
  id: fila.clave_regla.slice(prefijo.length),
  titulo: fila.titulo,
  texto: fila.descripcion || '',
  creado_en: fila.creado_en,
  // Cambia con cada imagen nueva: así se sabe cuándo volver a pedirla.
  conImagen: fila.valor_regla?.con_imagen || false,
});

// Lo que se entrega a una ficha: { para, objetos, monedas }.
export const PREFIJO_REGALO = 'mesa:regalo:';

export function leerMesa(filas) {
  const de = (clave) => filas.find((f) => f.clave_regla === clave);
  // Las del mundo llevan sus datos sueltos junto a la entrada.
  const conDatos = (prefijo) =>
    filas
      .filter((f) => f.clave_regla.startsWith(prefijo))
      .sort(porFecha)
      .map((f) => ({ ...f.valor_regla, id: f.clave_regla.slice(prefijo.length), titulo: f.titulo, texto: f.descripcion || '', creado_en: f.creado_en }));
  const con = (prefijo) => filas.filter((f) => f.clave_regla.startsWith(prefijo)).sort(porFecha).map(aEntrada(prefijo));
  const combate = de(CLAVE_COMBATE);
  const sesion = de(CLAVE_SESION);
  return {
    tablon: con(PREFIJO_NOTA),
    normas: con(PREFIJO_NORMA).reverse(),
    sesion: sesion?.valor_regla?.fecha ? { fecha: sesion.valor_regla.fecha, nota: sesion.descripcion || '' } : null,
    combate: combate?.esta_activa ? combate.valor_regla : null,
    ambiente: de(CLAVE_AMBIENTE)?.valor_regla || null,
    compania: de(CLAVE_COMPANIA)?.valor_regla || null,
    historias: conDatos(PREFIJO_HISTORIA),
    misiones: conDatos(PREFIJO_MISION).reverse(),
    pnj: conDatos(PREFIJO_PNJ).reverse(),
    facciones: conDatos(PREFIJO_FACCION).reverse(),
    sucesos: conDatos(PREFIJO_SUCESO).sort((a, b) => (a.orden ?? 0) - (b.orden ?? 0)),
    regalos: conDatos(PREFIJO_REGALO),
    tecnicas: Object.fromEntries(
      filas
        .filter((f) => f.clave_regla.startsWith(PREFIJO_TECNICA))
        .map((f) => [f.clave_regla.slice(PREFIJO_TECNICA.length), { estado: f.valor_regla?.estado, huella: f.valor_regla?.huella, nota: f.descripcion || '' }])
    ),
  };
}

// De una criatura los jugadores saben cómo la ven, no cuánta vida le queda.
export function estadoDeVida(actual, maximo) {
  if (!(maximo > 0)) return 'ileso';
  if (actual <= 0) return 'caido';
  if (actual <= maximo / 2) return 'malherido';
  return actual < maximo ? 'herido' : 'ileso';
}

export const TEXTO_ESTADO = { ileso: 'Ileso', herido: 'Herido', malherido: 'Malherido', caido: 'Caído' };

// Iniciativa tal como la pueden ver los jugadores: sin criaturas ocultas, sin
// cifras de las que se ven y sin decir de quién es un turno que no ven.
export function combateParaJugadores({ participantes, ronda, turnoActivoId, combateIniciado, inicio }) {
  const visibles = participantes.filter((p) => p.visible_para_jugadores);
  return {
    iniciado: Boolean(combateIniciado),
    inicio: inicio || null, // distingue la ronda 1 de este combate de la del anterior
    ronda,
    turno: visibles.some((p) => p.id === turnoActivoId) ? turnoActivoId : null,
    lista: visibles.map((p) => ({
      id: p.id,
      nombre: p.nombre_visible,
      iniciativa: Number(p.iniciativa) || 0,
      personaje: p.personaje_id || null,
      estado: estadoDeVida(p.pv_actual, p.pv_maximo),
      condiciones: p.condiciones || [],
    })),
  };
}

// «hoy a las 18:00», «mañana…», «el viernes 9 de enero…»
export function cuandoEs(fecha, ahora = new Date()) {
  const d = new Date(fecha);
  if (Number.isNaN(d.getTime())) return '';
  const dia = (x) => new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime();
  const dias = Math.round((dia(d) - dia(ahora)) / 86400000);
  const hora = d.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' });
  if (dias === 0) return `hoy a las ${hora}`;
  if (dias === 1) return `mañana a las ${hora}`;
  const texto = d.toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' });
  if (dias < 0) return `fue el ${texto}`;
  return `el ${texto} a las ${hora}${dias <= 14 ? ` (faltan ${dias} días)` : ''}`;
}

// Lo que ha contestado alguien a la próxima sesión, según sus fichas: true, false o
// null si aún no ha dicho nada. La respuesta a otra fecha no cuenta.
export function asistenciaDe(fichas, sesion) {
  const respuesta = sesion && fichas.map((f) => f.asistencia).find((a) => a?.sesion === sesion.fecha);
  return respuesta ? Boolean(respuesta.voy) : null;
}

export const nombreDePerfil = (perfil) => perfil?.nombre_visible || perfil?.nombre_usuario || 'Jugador sin nombre';
