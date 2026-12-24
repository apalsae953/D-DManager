import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { supabase } from '../supabaseClient.js';
import { useAvisos } from '../contexto/ContextoAvisos.jsx';
import { leerMesa, nombreDePerfil, PREFIJO_IMAGEN } from '../dominio/mesaCampana.js';
import { avisarMesa, escucharMesa } from '../servicios/canalMesa.js';
import { useCharla } from './useCharla.js';
import { guardarFilasLocales, leerFilasLocales as leerLocal } from '../servicios/copiaTotal.js';

const CAMPOS = 'clave_regla, titulo, descripcion, valor_regla, esta_activa, creado_en';
// Repaso de seguridad con la campaña en pantalla, por si se ha perdido un aviso.
const REPASO = 40000;
const NADIE = [];

// Todo lo que comparte una campaña con quien está en ella, en directo. Sin sesión
// lo mismo vive en el navegador. `enPantalla` indica que se está viendo la
// campaña; `fichas` son las que hay cargadas y `recargarFichas` las vuelve a pedir.
// `alCambiarCampana` se llama cuando quien dirige cambia la descripción o la borra.
export function useMesaCampana({ session, campana, enPantalla, fichas, recargarFichas, alCambiarCampana }) {
  const { avisar } = useAvisos();
  const id = campana?.id || null;
  const masterId = campana?.master_id || null;
  const usuarioId = session?.user?.id || null;
  const dirijo = Boolean(id) && (!usuarioId || masterId === usuarioId);

  const [filas, setFilas] = useState([]);
  const [miembros, setMiembros] = useState(null); // null: aún no se sabe
  const [master, setMaster] = useState(null);
  const [conectados, setConectados] = useState([]);
  const [comprobados, setComprobados] = useState([]);
  const [fallo, setFallo] = useState(false);
  const [cargada, setCargada] = useState(false);
  const activo = useRef(null);
  activo.current = id;
  const vivo = useRef({});
  vivo.current = { fichas, recargarFichas, alCambiarCampana, dirijo };

  const cargarFilas = useCallback(async () => {
    if (!id) return;
    if (!usuarioId) {
      setFilas(leerLocal(id));
      setCargada(true);
      return;
    }
    const { data, error } = await supabase.from('reglas_personalizadas').select(CAMPOS).eq('partida_id', id).not('clave_regla', 'like', `${PREFIJO_IMAGEN}%`);
    if (activo.current !== id) return;
    setFallo(Boolean(error));
    if (!data) return;
    setFilas(data);
    setCargada(true);
  }, [id, usuarioId]);

  const anteriores = useRef(null);
  const cargarMiembros = useCallback(async () => {
    if (!id || !usuarioId) return false;
    const { data, error } = await supabase.from('miembros_partida').select('usuario_id, unido_en, perfiles(nombre_visible, nombre_usuario)').eq('partida_id', id);
    if (error || activo.current !== id) return false;
    // Quien juega y ya no está en la lista es que ha quedado fuera, o que la
    // campaña se ha borrado: se vuelven a pedir las suyas.
    if (!vivo.current.dirijo && !data.some((m) => m.usuario_id === usuarioId)) vivo.current.alCambiarCampana?.();
    const lista = data.filter((m) => m.usuario_id !== masterId).map((m) => ({ usuario_id: m.usuario_id, unido_en: m.unido_en, nombre: nombreDePerfil(m.perfiles) }));
    const antes = anteriores.current;
    if (antes && vivo.current.dirijo) {
      lista.filter((m) => !antes.has(m.usuario_id)).forEach((m) => avisar.exito(`${m.nombre} se ha unido a la campaña.`));
    }
    anteriores.current = new Set(lista.map((m) => m.usuario_id));
    setMiembros(lista);
    return true;
  }, [id, usuarioId, masterId, avisar]);

  useEffect(() => {
    setFilas([]);
    setMiembros(null);
    setMaster(null);
    setConectados([]);
    setComprobados([]);
    setFallo(false);
    setCargada(false);
    anteriores.current = null;
    if (!id) return undefined;
    cargarFilas();
    if (!usuarioId) return undefined;
    cargarMiembros();
    supabase
      .from('perfiles')
      .select('id, nombre_visible, nombre_usuario')
      .eq('id', masterId)
      .maybeSingle()
      .then(({ data }) => activo.current === id && setMaster(data ? nombreDePerfil(data) : null));

    let conectado = false;
    return escucharMesa(id, (aviso) => {
      if (aviso.tipo === 'mesa') cargarFilas();
      if (aviso.tipo === 'campana') vivo.current.alCambiarCampana?.();
      if (aviso.tipo === 'miembro' || aviso.tipo === 'expulsion') cargarMiembros();
      if (aviso.tipo === 'presentes') setConectados(aviso.ids);
      if (aviso.tipo === 'conexion') {
        if (conectado) {
          cargarFilas();
          cargarMiembros();
        }
        conectado = true;
      }
    });
  }, [id, usuarioId, masterId, cargarFilas, cargarMiembros]);

  // Si se ha perdido algún aviso (el móvil corta la conexión al apagar la
  // pantalla), esto lo arregla solo.
  useEffect(() => {
    if (!id || !usuarioId || !enPantalla) return undefined;
    const repasar = async () => {
      if (document.visibilityState !== 'visible') return;
      cargarFilas();
      cargarMiembros();
      const { data } = await supabase.from('personajes').select('id').eq('partida_id', id);
      if (!data || activo.current !== id) return;
      const dentro = data.map((f) => f.id).sort().join();
      if (dentro !== vivo.current.fichas.map((f) => f.id).sort().join()) vivo.current.recargarFichas?.();
    };
    const reloj = setInterval(repasar, REPASO);
    document.addEventListener('visibilitychange', repasar);
    return () => {
      clearInterval(reloj);
      document.removeEventListener('visibilitychange', repasar);
    };
  }, [id, usuarioId, enPantalla, cargarFilas, cargarMiembros]);

  // Una ficha de alguien que no sale en la lista: o acaba de entrar, o ya no es
  // miembro. Se pregunta una vez antes de dejar de enseñarla.
  const sinDueno = useMemo(() => {
    if (!miembros) return '';
    const duenos = new Set(fichas.map((f) => f.propietario_id).filter((d) => d && d !== masterId && d !== usuarioId));
    return [...duenos].filter((d) => !miembros.some((m) => m.usuario_id === d) && !comprobados.includes(d)).join(' ');
  }, [fichas, miembros, comprobados, masterId, usuarioId]);
  useEffect(() => {
    if (!sinDueno) return;
    cargarMiembros().then((ok) => ok && setComprobados((previos) => [...previos, ...sinDueno.split(' ')]));
  }, [sinDueno, cargarMiembros, id]);
  const esAjeno = useCallback(
    (dueno) => Boolean(miembros) && Boolean(dueno) && dueno !== masterId && comprobados.includes(dueno) && !miembros.some((m) => m.usuario_id === dueno),
    [miembros, comprobados, masterId]
  );

  // --- Escritura (solo quien dirige) -------------------------------------------

  const guardar = useCallback(
    async (clave, { titulo, texto = '', valor = {}, activa = true }) => {
      const previa = leerLocal(id).find((f) => f.clave_regla === clave);
      const fila = { clave_regla: clave, titulo, descripcion: texto, valor_regla: valor, esta_activa: activa };
      const poner = (lista) => {
        const vieja = lista.find((f) => f.clave_regla === clave);
        const nueva = { ...fila, creado_en: vieja?.creado_en || previa?.creado_en || new Date().toISOString() };
        return vieja ? lista.map((f) => (f === vieja ? nueva : f)) : [...lista, nueva];
      };
      if (!usuarioId) {
        const lista = poner(leerLocal(id));
        if (!guardarFilasLocales(id, lista)) {
          avisar.error('No queda espacio en este navegador.', { titulo: 'No se ha guardado' });
          return false;
        }
        setFilas(lista);
        return true;
      }
      if (!clave.startsWith(PREFIJO_IMAGEN)) setFilas(poner);
      const { error } = await supabase.from('reglas_personalizadas').upsert({ ...fila, partida_id: id, creado_por: usuarioId }, { onConflict: 'partida_id,clave_regla' });
      if (error) {
        console.error('Error al guardar en la mesa:', error);
        cargarFilas();
        avisar.error('Revisa la conexión e inténtalo otra vez.', { titulo: 'No se ha compartido con la mesa' });
        return false;
      }
      avisarMesa(id, 'mesa', id);
      return true;
    },
    [id, usuarioId, avisar, cargarFilas]
  );

  const quitar = useCallback(
    async (...claves) => {
      const sin = (lista) => lista.filter((f) => !claves.includes(f.clave_regla));
      if (!usuarioId) {
        const lista = sin(leerLocal(id));
        guardarFilasLocales(id, lista);
        setFilas(lista);
        return;
      }
      setFilas(sin);
      const { error } = await supabase.from('reglas_personalizadas').delete().eq('partida_id', id).in('clave_regla', claves);
      if (error) {
        cargarFilas();
        avisar.error('Revisa la conexión e inténtalo otra vez.', { titulo: 'No se ha podido quitar' });
        return;
      }
      avisarMesa(id, 'mesa', id);
    },
    [id, usuarioId, avisar, cargarFilas]
  );

  const pedirImagen = useCallback(
    async (nota) => {
      const clave = PREFIJO_IMAGEN + nota;
      if (!usuarioId) return leerLocal(id).find((f) => f.clave_regla === clave)?.valor_regla?.imagen || null;
      const { data } = await supabase.from('reglas_personalizadas').select('valor_regla').eq('partida_id', id).eq('clave_regla', clave).maybeSingle();
      return data?.valor_regla?.imagen || null;
    },
    [id, usuarioId]
  );

  const mesa = useMemo(() => leerMesa(filas), [filas]);
  const charla = useCharla({ id, usuarioId, dirijo, masterId, master, miembros: miembros || NADIE });

  return useMemo(
    () => ({ ...mesa, id, dirijo, usuarioId, master, miembros: miembros || NADIE, charla, sabeMiembros: Boolean(miembros), conectados, fallo, cargada, esAjeno, guardar, quitar, pedirImagen, recargarMiembros: cargarMiembros }),
    [mesa, id, dirijo, usuarioId, master, miembros, charla, conectados, fallo, cargada, esAjeno, guardar, quitar, pedirImagen, cargarMiembros]
  );
}
