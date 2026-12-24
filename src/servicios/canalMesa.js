import { supabase } from '../supabaseClient.js';

// Canales en directo: uno por campaña, otro por cuenta y otro para el bestiario. Solo transportan
// «timbrazos»: avisan de que algo ha cambiado y dicen cuál, sin su contenido.
// Quien lo recibe pide el dato a la base de datos con sus propios permisos, así
// que por aquí no se puede falsear ni leer nada ajeno.

const canales = new Map();
const ESPERA_CIERRE = 1500;
const ID_VALIDO = /^[0-9a-f-]{36}$/i;
const BESTIARIO = 'bestiario';
const nombreMesa = (partidaId) => `mesa:${partidaId}`;
const nombreCuenta = (usuarioId) => `cuenta:${usuarioId}`;

let yo = null;

// Con quién se entra en las mesas, para que el resto vea quién está conectado.
export function identificarse(usuarioId) {
  yo = usuarioId || null;
}

function abrir(nombre) {
  const sala = { oyentes: new Set(), cierre: null, canal: null, conectado: false, presentes: [] };
  const repartir = (aviso) => sala.oyentes.forEach((oir) => oir(aviso));
  const conPresencia = nombre.startsWith('mesa:') && yo;
  sala.canal = supabase
    .channel(nombre, { config: { broadcast: { self: false }, ...(conPresencia && { presence: { key: yo } }) } })
    .on('broadcast', { event: 'aviso' }, ({ payload }) => {
      if (ID_VALIDO.test(payload?.id)) repartir(payload);
    });
  if (conPresencia) {
    sala.canal.on('presence', { event: 'sync' }, () => {
      sala.presentes = Object.keys(sala.canal.presenceState());
      repartir({ tipo: 'presentes', ids: sala.presentes });
    });
  }
  // Al conectar, y en cada reconexión, hay que ponerse al día.
  sala.canal.subscribe((estado) => {
    sala.conectado = estado === 'SUBSCRIBED';
    if (!sala.conectado) return;
    if (conPresencia) sala.canal.track({});
    repartir({ tipo: 'conexion' });
  });
  canales.set(nombre, sala);
  return sala;
}

function escuchar(nombre, oir) {
  const sala = canales.get(nombre) || abrir(nombre);
  clearTimeout(sala.cierre);
  sala.oyentes.add(oir);
  // Quien llega con el canal ya abierto también tiene que ponerse al día.
  if (sala.conectado) oir({ tipo: 'conexion' });
  if (sala.presentes.length) oir({ tipo: 'presentes', ids: sala.presentes });
  return () => {
    sala.oyentes.delete(oir);
    if (sala.oyentes.size) return;
    // El cierre se retrasa: al cambiar de vista se vuelve a escuchar enseguida.
    sala.cierre = setTimeout(() => {
      if (sala.oyentes.size) return;
      canales.delete(nombre);
      supabase.removeChannel(sala.canal);
    }, ESPERA_CIERRE);
  };
}

// Sin conexión no se guarda para luego: al reconectar, cada cliente se pone al día.
function avisar(nombre, tipo, id) {
  const sala = canales.get(nombre);
  if (sala?.conectado) sala.canal.send({ type: 'broadcast', event: 'aviso', payload: { tipo, id } });
}

// `oir` recibe { tipo, id }. Tipos: 'tirada', 'ficha' (ha cambiado o ha entrado),
// 'salida' (la ficha ya no está), 'miembro' (alguien entra o se va), 'expulsion',
// 'mesa' (tablón, normas, sesión o iniciativa), 'mensaje' (uno nuevo o borrado), 'campana' (sus datos), 'conexion' y 'presentes' ({ ids }).
// Devuelve la baja.
export const escucharMesa = (partidaId, oir) => escuchar(nombreMesa(partidaId), oir);
export const avisarMesa = (partidaId, tipo, id) => avisar(nombreMesa(partidaId), tipo, id);

// La misma cuenta en otro dispositivo. Tipos: 'ficha', 'campanas',
// 'maldiciones' (las propias de Jujutsu) y 'conexion'.
export const escucharCuenta = (usuarioId, oir) => escuchar(nombreCuenta(usuarioId), oir);
export const avisarCuenta = (usuarioId, tipo, id) => avisar(nombreCuenta(usuarioId), tipo, id);

// Una criatura creada, cambiada, ocultada o borrada: { tipo: 'criatura', id }.
export const escucharBestiario = (oir) => escuchar(BESTIARIO, oir);
export const avisarBestiario = (id) => avisar(BESTIARIO, 'criatura', id);
