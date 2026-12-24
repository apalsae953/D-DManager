// La charla de una campaña. Un mensaje es { id, autor, para, texto, fecha }; `para`
// vacío es para toda la mesa. En privado solo se habla con quien dirige.

export const TODOS = 'todos';
export const LARGO_MENSAJE = 1000;

export const deFila = (f) => ({ id: f.id, autor: f.autor_id, para: f.destinatario_id || null, texto: f.texto, fecha: f.creado_en });

// Con quién es una conversación, vista desde mi lado.
export const conversacionDe = (mensaje, yo) => (!mensaje.para ? TODOS : mensaje.autor === yo ? mensaje.para : mensaje.autor);

// Las que hay: la de todos y las privadas que puedo tener.
export function conversaciones({ dirijo, masterId, master, miembros, yo }) {
  const privadas = dirijo ? miembros.map((m) => ({ clave: m.usuario_id, nombre: m.nombre })) : masterId ? [{ clave: masterId, nombre: master || 'Quien dirige' }] : [];
  return [{ clave: TODOS, nombre: 'Toda la mesa' }, ...privadas.filter((c) => c.clave !== yo)];
}

// Cuántos sin leer hay en cada una. `leidos` es { conversación: fecha }.
export function sinLeer(mensajes, yo, leidos) {
  const cuenta = {};
  for (const m of mensajes) {
    if (m.autor === yo) continue;
    const clave = conversacionDe(m, yo);
    if (!leidos[clave] || Date.parse(m.fecha) > Date.parse(leidos[clave])) cuenta[clave] = (cuenta[clave] || 0) + 1;
  }
  return cuenta;
}

const SEGUIDOS = 5 * 60 * 1000;
// Los mensajes por orden, marcando cuáles siguen al anterior de la misma persona y
// cuáles abren un día nuevo.
export function enOrden(mensajes) {
  const orden = [...mensajes].sort((a, b) => Date.parse(a.fecha) - Date.parse(b.fecha));
  return orden.map((m, i) => {
    const previo = orden[i - 1];
    const dia = new Date(m.fecha).toDateString();
    const abreDia = !previo || new Date(previo.fecha).toDateString() !== dia;
    return { ...m, abreDia, seguido: !abreDia && previo.autor === m.autor && Date.parse(m.fecha) - Date.parse(previo.fecha) < SEGUIDOS };
  });
}
