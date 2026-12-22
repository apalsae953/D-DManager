import { supabase } from '../supabaseClient.js';

// Canal en directo de cada campaña. Solo transporta «timbrazos»: avisa de que
// una tirada o una ficha ha cambiado y dice cuál, sin su contenido. Quien lo
// recibe pide el dato a la base de datos con sus propios permisos, así que por
// aquí no se puede falsear ni leer nada ajeno.

const mesas = new Map();
const ESPERA_CIERRE = 1500;
const ID_VALIDO = /^[0-9a-f-]{36}$/i;

function abrirMesa(partidaId) {
  const mesa = { oyentes: new Set(), cierre: null, canal: null };
  mesa.canal = supabase
    .channel(`mesa:${partidaId}`, { config: { broadcast: { self: false } } })
    .on('broadcast', { event: 'aviso' }, ({ payload }) => {
      if (ID_VALIDO.test(payload?.id)) mesa.oyentes.forEach((oir) => oir(payload));
    })
    // Al conectar, y en cada reconexión, hay que ponerse al día.
    .subscribe((estado) => {
      if (estado === 'SUBSCRIBED') mesa.oyentes.forEach((oir) => oir({ tipo: 'conexion' }));
    });
  mesas.set(partidaId, mesa);
  return mesa;
}

// `oir` recibe { tipo: 'tirada' | 'ficha' | 'conexion', id }. Devuelve la baja.
export function escucharMesa(partidaId, oir) {
  const mesa = mesas.get(partidaId) || abrirMesa(partidaId);
  clearTimeout(mesa.cierre);
  mesa.oyentes.add(oir);
  return () => {
    mesa.oyentes.delete(oir);
    if (mesa.oyentes.size) return;
    // El cierre se retrasa: al cambiar de vista se vuelve a escuchar enseguida.
    mesa.cierre = setTimeout(() => {
      if (mesa.oyentes.size) return;
      mesas.delete(partidaId);
      supabase.removeChannel(mesa.canal);
    }, ESPERA_CIERRE);
  };
}

export function avisarMesa(partidaId, tipo, id) {
  mesas.get(partidaId)?.canal.send({ type: 'broadcast', event: 'aviso', payload: { tipo, id } });
}
