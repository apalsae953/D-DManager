import { useCallback, useMemo, useState, useEffect } from 'react';
import { MONSTRUOS_SRD } from '../datos/monstruosSRD.js';
import { supabase } from '../supabaseClient.js';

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

// Sin sesión el bestiario vive en el navegador. Se guarda en cada cambio para
// que borrar o editar no se deshaga al recargar.
function guardarEnLocal(lista) {
  try {
    localStorage.setItem(CLAVE_LOCAL, JSON.stringify(lista));
  } catch {
    /* almacenamiento no disponible */
  }
  return lista;
}

export function useBestiario(session) {
  const [personalizados, setPersonalizados] = useState([]);
  const [busqueda, setBusqueda] = useState('');
  const [userId, setUserId] = useState(null);

  // Cargar de Supabase cuando haya sesión
  useEffect(() => {
    const cargarMonstruos = async () => {
      if (!session) {
        // Fallback a localStorage si no hay sesión
        try {
          const saved = localStorage.getItem(CLAVE_LOCAL);
          if (saved) {
            const parsed = JSON.parse(saved);
            // Deduplicar lo guardado en localStorage
            const mapLoc = new Map();
            parsed.forEach(m => {
              // Las guardadas antes de existir este campo también son propias.
              if (m && m.nombre) {
                mapLoc.set(m.nombre.trim().toLowerCase(), {
                  ...m,
                  propietario_id: m.propietario_id || PROPIETARIO_LOCAL,
                });
              }
            });
            setPersonalizados(Array.from(mapLoc.values()));
          }
        } catch { /* ignorar */ }
        setUserId(PROPIETARIO_LOCAL);
        return;
      }

      setUserId(session.user.id);

      // Cargar monstruos personalizados
      const { data, error } = await supabase
        .from('monstruos')
        .select('*');

      if (data && !error) {
        const mapa = new Map();
        data.forEach(m => {
          if (m && m.nombre) {
            const clave = m.nombre.trim().toLowerCase();
            if (!mapa.has(clave)) {
              mapa.set(clave, {
                ...m,
                id: m.id,
                propietario_id: m.propietario_id,
                visible: m.fuente === 'visible'
              });
            }
          }
        });
        setPersonalizados(Array.from(mapa.values()));
      }
    };

    cargarMonstruos();
  }, [session]);

  // Lista única sin duplicados de nombre
  const todos = useMemo(() => {
    const mapa = new Map();
    // 1. Monstruos oficiales SRD
    for (const m of MONSTRUOS_SRD) {
      if (m && m.nombre) {
        mapa.set(m.nombre.trim().toLowerCase(), m);
      }
    }
    // 2. Personalizados (solo si no existen en SRD o si pertenecen al usuario)
    for (const m of personalizados) {
      if (m && m.nombre) {
        const clave = m.nombre.trim().toLowerCase();
        if (!mapa.has(clave) || m.propietario_id === userId) {
          mapa.set(clave, m);
        }
      }
    }
    return Array.from(mapa.values());
  }, [personalizados, userId]);

  const monstruos = useMemo(() => {
    const termino = busqueda.trim().toLowerCase();
    if (!termino) return todos;
    return todos.filter((m) =>
      m.nombre.toLowerCase().includes(termino) ||
      (m.tipo && m.tipo.toLowerCase().includes(termino))
    );
  }, [todos, busqueda]);

  const crearMonstruo = useCallback(async (monstruo) => {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) {
      setPersonalizados((prev) => {
        const mapa = new Map();
        prev.forEach(p => mapa.set(p.nombre.trim().toLowerCase(), p));
        mapa.set(monstruo.nombre.trim().toLowerCase(), {
          ...monstruo,
          id: crypto.randomUUID(),
          propietario_id: PROPIETARIO_LOCAL,
        });
        return guardarEnLocal(Array.from(mapa.values()));
      });
      return;
    }

    // Insertar en Supabase
    const { data, error } = await supabase.from('monstruos').insert({
      propietario_id: session.user.id,
      es_srd: false,
      ...columnasDeMonstruo(monstruo),
    }).select().single();

    if (data && !error) {
      setPersonalizados((prev) => {
        const mapa = new Map();
        prev.forEach(p => mapa.set(p.nombre.trim().toLowerCase(), p));
        mapa.set(data.nombre.trim().toLowerCase(), { ...data, visible: data.fuente === 'visible' });
        return Array.from(mapa.values());
      });
    }
  }, []);

  // Edición de una criatura propia. La política `monstruos_actualizar_propio`
  // solo deja tocar las que no son SRD y son del usuario, así que el guardado
  // falla por sí solo si se intentara con cualquier otra.
  const actualizarMonstruo = useCallback(async (id, monstruo) => {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) {
      setPersonalizados((prev) =>
        guardarEnLocal(prev.map((m) => (m.id === id ? { ...m, ...monstruo, id } : m)))
      );
      return { ok: true };
    }

    const { data, error } = await supabase
      .from('monstruos')
      .update(columnasDeMonstruo(monstruo))
      .eq('id', id)
      .select()
      .single();

    if (error || !data) {
      console.error('No se ha podido guardar el monstruo:', error);
      return { ok: false, error };
    }

    // Se reemplaza por id, no por nombre: así renombrar una criatura no crea
    // una copia ni pisa a otra distinta.
    setPersonalizados((prev) =>
      prev.map((m) => (m.id === id ? { ...data, visible: data.fuente === 'visible' } : m))
    );
    return { ok: true };
  }, []);

  const eliminarMonstruo = useCallback(async (id) => {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) {
      setPersonalizados((prev) => guardarEnLocal(prev.filter((m) => m.id !== id)));
      return;
    }
    setPersonalizados((prev) => prev.filter((m) => m.id !== id));
    await supabase.from('monstruos').delete().eq('id', id);
  }, []);

  const toggleVisibilidad = useCallback(async (id, actualVisible) => {
    const fuente = !actualVisible ? 'visible' : 'oculto';
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) {
      setPersonalizados((prev) =>
        guardarEnLocal(prev.map((m) => (m.id === id ? { ...m, visible: !actualVisible, fuente } : m)))
      );
      return;
    }
    setPersonalizados((prev) => prev.map(m => m.id === id ? { ...m, visible: !actualVisible, fuente } : m));
    await supabase.from('monstruos').update({ fuente }).eq('id', id);
  }, []);

  return {
    monstruos,
    todos,
    busqueda,
    setBusqueda,
    crearMonstruo,
    actualizarMonstruo,
    eliminarMonstruo,
    toggleVisibilidad,
    userId
  };
}
