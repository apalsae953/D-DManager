import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { supabase } from '../supabaseClient.js';
import { useAjustes } from '../contexto/ContextoAjustes.jsx';
import { useAvisos } from '../contexto/ContextoAvisos.jsx';
import { conversacionDe, conversaciones, deFila, sinLeer, TODOS } from '../dominio/charla.js';
import { guardarLocal } from '../servicios/almacen.js';
import { avisarMesa, escucharMesa } from '../servicios/canalMesa.js';
import { faltaEnLaBase } from '../servicios/errores.js';

const CAMPOS = 'id, autor_id, destinatario_id, texto, creado_en';
const MAXIMO = 150;
const CLAVE_LEIDOS = 'charla_leida';
let sinTabla = false; // ya se ha visto que la base de datos no la tiene

const leerLeidos = () => {
  try {
    return JSON.parse(localStorage.getItem(CLAVE_LEIDOS)) || {};
  } catch {
    return {};
  }
};

// Los mensajes de una campaña, en directo. `disponible` es falso sin sesión y mientras
// la base de datos no tenga la tabla.
export function useCharla({ id, usuarioId, dirijo, masterId, master, miembros }) {
  const { avisar } = useAvisos();
  const { ajustes } = useAjustes();
  const [mensajes, setMensajes] = useState([]);
  const [disponible, setDisponible] = useState(false);
  const [leidos, setLeidos] = useState({});
  const quienes = useMemo(() => conversaciones({ dirijo, masterId, master, miembros, yo: usuarioId }), [dirijo, masterId, master, miembros, usuarioId]);
  const nombres = useMemo(() => new Map([...miembros.map((m) => [m.usuario_id, m.nombre]), [masterId, master || 'Quien dirige']]), [miembros, masterId, master]);
  const aLaVista = useRef(null); // la conversación que se está viendo
  const vivo = useRef({});
  vivo.current = { nombres, avisa: ajustes.avisosCharla };

  const marcar = useCallback(
    (clave, fecha) =>
      setLeidos((previos) => {
        if (previos[clave] && Date.parse(previos[clave]) >= Date.parse(fecha)) return previos;
        const nuevos = { ...previos, [clave]: fecha };
        guardarLocal(CLAVE_LEIDOS, { ...leerLeidos(), [id]: nuevos });
        return nuevos;
      }),
    [id]
  );

  useEffect(() => {
    setMensajes([]);
    setDisponible(false);
    if (!id || !usuarioId || sinTabla) return undefined;
    let sigue = true;
    const guardados = leerLeidos()[id];
    setLeidos(guardados || {});

    const cargar = async () => {
      const { data, error } = await supabase.from('mensajes').select(CAMPOS).eq('partida_id', id).order('creado_en', { ascending: false }).limit(MAXIMO);
      if (!sigue) return;
      if (error) {
        sinTabla = faltaEnLaBase(error);
        return;
      }
      setDisponible(true);
      setMensajes(data.map(deFila));
    };
    // Un aviso dice qué mensaje ha cambiado. Si no se puede leer, es que se ha borrado o
    // que no es para mí.
    const traer = async (mensajeId) => {
      const { data, error } = await supabase.from('mensajes').select(CAMPOS).eq('partida_id', id).eq('id', mensajeId).maybeSingle();
      if (!sigue || error) return;
      if (!data) {
        setMensajes((previos) => previos.filter((m) => m.id !== mensajeId));
        return;
      }
      const mensaje = deFila(data);
      setMensajes((previos) => [...previos.filter((m) => m.id !== mensaje.id), mensaje].slice(-MAXIMO));
      if (mensaje.autor === usuarioId || !vivo.current.avisa) return;
      if (aLaVista.current === conversacionDe(mensaje, usuarioId) && document.visibilityState === 'visible') return;
      const quien = vivo.current.nombres.get(mensaje.autor) || 'Alguien de la mesa';
      avisar.info(mensaje.texto.length > 140 ? `${mensaje.texto.slice(0, 140)}…` : mensaje.texto, { titulo: mensaje.para ? `${quien}, en privado` : quien, duracion: 6000 });
    };

    cargar();
    let conectado = false;
    const baja = escucharMesa(id, (aviso) => {
      if (aviso.tipo === 'mensaje') traer(aviso.id);
      if (aviso.tipo === 'conexion') {
        if (conectado) cargar();
        conectado = true;
      }
    });
    const alVolver = () => document.visibilityState === 'visible' && !sinTabla && cargar();
    document.addEventListener('visibilitychange', alVolver);
    return () => {
      sigue = false;
      document.removeEventListener('visibilitychange', alVolver);
      baja();
    };
  }, [id, usuarioId, avisar]);

  const enviar = useCallback(
    async (texto, conversacion) => {
      const para = conversacion === TODOS ? null : conversacion;
      const mensaje = { id: crypto.randomUUID(), autor: usuarioId, para, texto: texto.trim() };
      // Hasta que la base de datos le pone su hora va el último, aunque el reloj de este
      // aparato no esté bien.
      setMensajes((previos) => [...previos, { ...mensaje, fecha: new Date(Math.max(Date.now(), ...previos.map((m) => Date.parse(m.fecha) + 1))).toISOString() }]);
      const { data, error } = await supabase.from('mensajes').insert({ id: mensaje.id, partida_id: id, destinatario_id: para, texto: mensaje.texto }).select(CAMPOS).single();
      if (error) {
        console.warn('El mensaje no se ha podido enviar:', error.message);
        setMensajes((previos) => previos.filter((m) => m.id !== mensaje.id));
        avisar.error('Revisa la conexión e inténtalo otra vez.', { titulo: 'No se ha enviado' });
        return false;
      }
      setMensajes((previos) => previos.map((m) => (m.id === mensaje.id ? deFila(data) : m)));
      avisarMesa(id, 'mensaje', mensaje.id);
      return true;
    },
    [id, usuarioId, avisar]
  );

  const borrar = useCallback(
    async (mensaje) => {
      setMensajes((previos) => previos.filter((m) => m.id !== mensaje.id));
      const { error } = await supabase.from('mensajes').delete().eq('id', mensaje.id);
      if (error) {
        setMensajes((previos) => [...previos, mensaje]);
        avisar.error('Revisa la conexión e inténtalo otra vez.', { titulo: 'No se ha borrado' });
        return;
      }
      avisarMesa(id, 'mensaje', mensaje.id);
    },
    [id, avisar]
  );

  const mirar = useCallback((clave) => {
    aLaVista.current = clave;
  }, []);
  const pendientes = useMemo(() => sinLeer(mensajes, usuarioId, leidos), [mensajes, usuarioId, leidos]);

  return useMemo(
    () => ({ disponible, mensajes, quienes, nombres, pendientes, enviar, borrar, marcar, mirar, yo: usuarioId, dirijo }),
    [disponible, mensajes, quienes, nombres, pendientes, enviar, borrar, marcar, mirar, usuarioId, dirijo]
  );
}
