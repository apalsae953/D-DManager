import { useCallback, useMemo, useRef, useState, useEffect } from 'react';
import { MONSTRUOS_SRD } from '../datos/monstruosSRD.js';
import { conTildes } from '../datos/datosCreacion.js';
import { supabase } from '../supabaseClient.js';
import { useAvisos } from '../contexto/ContextoAvisos.jsx';
import { guardarLocal } from '../servicios/almacen.js';
import { avisarBestiario, escucharBestiario } from '../servicios/canalMesa.js';
import { bestiarioCompleto, esDeDnd } from '../dominio/bestiario.js';

const CLAVE_LOCAL = 'dnd_bestiario_personalizados';

// Sin sesión no hay id de usuario, pero las criaturas que uno crea en este
// navegador siguen siendo suyas. Se marcan con este dueño ficticio para que la
// interfaz pueda ofrecer editar, ocultar y borrar igual que con sesión.
const PROPIETARIO_LOCAL = 'local';

// Traduce un monstruo del formulario a las columnas de la tabla. La usan tanto
// el alta como la edición, para que ambas guarden exactamente los mismos campos.
function columnasDeMonstruo(monstruo) {
  return {
    nombre: monstruo.nombre,
    tamano: monstruo.tamano,
    tipo: monstruo.tipo,
    subtipo: monstruo.subtipo || null,
    alineamiento: monstruo.alineamiento || null,
    clase_armadura: monstruo.clase_armadura,
    puntos_vida: monstruo.puntos_vida,
    velocidad: monstruo.velocidad,
    caracteristicas: monstruo.caracteristicas,
    salvaciones: monstruo.salvaciones || {},
    habilidades: monstruo.habilidades || {},
    vulnerabilidades_dano: monstruo.vulnerabilidades_dano || [],
    resistencias_dano: monstruo.resistencias_dano || [],
    inmunidades_dano: monstruo.inmunidades_dano || [],
    inmunidades_condicion: monstruo.inmunidades_condicion || [],
    sentidos: monstruo.sentidos || null,
    idiomas: monstruo.idiomas || null,
    nivel_desafio: monstruo.nivel_desafio || 0,
    px: monstruo.px || 0,
    habilidades_especiales: monstruo.habilidades_especiales || [],
    acciones: monstruo.acciones || [],
    acciones_legendarias: monstruo.acciones_legendarias || [],
    reacciones: monstruo.reacciones || [],
    fuente: monstruo.visible ? 'visible' : 'oculto',
  };
}

const desdeFila = (fila) => ({ ...fila, tamano: conTildes(fila.tamano), alineamiento: conTildes(fila.alineamiento), visible: fila.fuente === 'visible' });

const PAUSA_REPASO = 20000; // al volver a la pestaña no se repasa más a menudo

// Bestiario compartido por toda la web: hay que llamarlo una sola vez y pasar el
// resultado, o cada copia tendría su propia lista. Crear, editar, borrar y
// ocultar devuelven `{ ok }` y avisan si algo no se ha guardado.
export function useBestiario(session) {
  const { avisar } = useAvisos();
  const [personalizados, setPersonalizados] = useState([]);
  const [userId, setUserId] = useState(null);

  // Cargar de Supabase cuando haya sesión, y seguir en directo lo que cambien los
  // demás: si alguien enseña u oculta una criatura, se nota sin recargar.
  const ultimoRepaso = useRef(0);
  const sesionId = session?.user?.id;
  useEffect(() => {
    if (!sesionId) {
      try {
        const guardados = JSON.parse(localStorage.getItem(CLAVE_LOCAL)) || [];
        // Las guardadas antes de existir el dueño también son propias.
        setPersonalizados(guardados.filter((m) => m?.nombre).map((m) => ({ ...m, propietario_id: m.propietario_id || PROPIETARIO_LOCAL })));
      } catch {
        setPersonalizados([]);
      }
      setUserId(PROPIETARIO_LOCAL);
      return undefined;
    }

    let vivo = true;
    setUserId(sesionId);
    const cargar = async (primera) => {
      ultimoRepaso.current = Date.now();
      const { data, error } = await supabase.from('monstruos').select('*');
      if (!vivo) return;
      if (error) {
        console.error('Error al cargar el bestiario:', error);
        if (primera) avisar.error('Solo verás las criaturas oficiales. Revisa la conexión y recarga la página.', { titulo: 'No se han podido cargar tus criaturas' });
        return;
      }
      setPersonalizados(data.filter(esDeDnd).map(desdeFila));
    };
    // Si no llega ninguna fila es que se ha borrado o ya no se puede ver.
    const traer = async (id) => {
      const { data, error } = await supabase.from('monstruos').select('*').eq('id', id).maybeSingle();
      if (!vivo || error || (data && !esDeDnd(data))) return;
      setPersonalizados((previas) => {
        if (!data) return previas.filter((m) => m.id !== id);
        const fila = desdeFila(data);
        return previas.some((m) => m.id === id) ? previas.map((m) => (m.id === id ? fila : m)) : [...previas, fila];
      });
    };

    cargar(true);
    let conectado = false;
    const baja = escucharBestiario((aviso) => {
      if (aviso.tipo === 'criatura') traer(aviso.id);
      // La primera conexión ya la cubre la carga inicial.
      if (aviso.tipo === 'conexion') {
        if (conectado) cargar();
        conectado = true;
      }
    });
    const alVolver = () => {
      if (document.visibilityState === 'visible' && Date.now() - ultimoRepaso.current > PAUSA_REPASO) cargar();
    };
    document.addEventListener('visibilitychange', alVolver);
    return () => {
      vivo = false;
      baja();
      document.removeEventListener('visibilitychange', alVolver);
    };
  }, [sesionId, avisar]);

  const todos = useMemo(() => bestiarioCompleto(MONSTRUOS_SRD, personalizados, userId), [personalizados, userId]);

  const fallo = useCallback(
    (error, titulo) => {
      console.error(titulo, error);
      avisar.error('Revisa la conexión e inténtalo otra vez.', { titulo });
      return { ok: false };
    },
    [avisar]
  );

  // Sin sesión el bestiario vive en el navegador. Se guarda en cada cambio para
  // que borrar o editar no se deshaga al recargar.
  const cambiarEnLocal = useCallback(
    (cambio) => {
      const lista = cambio(personalizados);
      if (!guardarLocal(CLAVE_LOCAL, lista)) return fallo(null, 'No queda espacio en este navegador');
      setPersonalizados(lista);
      return { ok: true };
    },
    [personalizados, fallo]
  );

  const crearMonstruo = useCallback(async (monstruo) => {
    if (!session) {
      return cambiarEnLocal((lista) => [...lista, { ...monstruo, id: crypto.randomUUID(), propietario_id: PROPIETARIO_LOCAL }]);
    }
    const { data, error } = await supabase.from('monstruos').insert({
      propietario_id: session.user.id,
      es_srd: false,
      ...columnasDeMonstruo(monstruo),
    }).select().single();
    if (error) return fallo(error, 'La criatura no se ha guardado');
    setPersonalizados((prev) => [...prev, desdeFila(data)]);
    if (data.fuente === 'visible') avisarBestiario(data.id);
    return { ok: true };
  }, [session, cambiarEnLocal, fallo]);

  // Edición de una criatura propia. La política `monstruos_actualizar_propio`
  // solo deja tocar las que no son SRD y son del usuario, así que el guardado
  // falla por sí solo si se intentara con cualquier otra.
  const actualizarMonstruo = useCallback(async (id, monstruo) => {
    if (!session) return cambiarEnLocal((lista) => lista.map((m) => (m.id === id ? { ...m, ...monstruo, id } : m)));
    const { data, error } = await supabase
      .from('monstruos')
      .update(columnasDeMonstruo(monstruo))
      .eq('id', id)
      .select()
      .single();
    if (error) return fallo(error, 'Los cambios no se han guardado');
    setPersonalizados((prev) => prev.map((m) => (m.id === id ? desdeFila(data) : m)));
    avisarBestiario(id);
    return { ok: true };
  }, [session, cambiarEnLocal, fallo]);

  const eliminarMonstruo = useCallback(async (id) => {
    if (!session) return cambiarEnLocal((lista) => lista.filter((m) => m.id !== id));
    const { error } = await supabase.from('monstruos').delete().eq('id', id);
    if (error) return fallo(error, 'La criatura no se ha borrado');
    setPersonalizados((prev) => prev.filter((m) => m.id !== id));
    avisarBestiario(id);
    return { ok: true };
  }, [session, cambiarEnLocal, fallo]);

  const toggleVisibilidad = useCallback(async (id, visibleAhora) => {
    const visible = !visibleAhora;
    const fuente = visible ? 'visible' : 'oculto';
    const poner = (lista) => lista.map((m) => (m.id === id ? { ...m, visible, fuente } : m));
    if (!session) return cambiarEnLocal(poner);
    const { error } = await supabase.from('monstruos').update({ fuente }).eq('id', id);
    if (error) return fallo(error, 'No se ha podido cambiar quién la ve');
    setPersonalizados(poner);
    avisarBestiario(id);
    return { ok: true };
  }, [session, cambiarEnLocal, fallo]);

  return { todos, crearMonstruo, actualizarMonstruo, eliminarMonstruo, toggleVisibilidad, userId };
}
