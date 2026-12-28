import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useAvisos } from '../../contexto/ContextoAvisos.jsx';
import { FUENTE_TIERRA_MEDIA } from '../../dominio/bestiario.js';
import { guardarLocal } from '../../servicios/almacen.js';
import { avisarCuenta, escucharCuenta } from '../../servicios/canalMesa.js';
import { supabase } from '../../supabaseClient.js';
import { ADVERSARIO_VACIO, deFilaAAdversario, filaDeAdversario, TODOS_LOS_ADVERSARIOS } from '../motor/criaturas.js';

const CLAVE_STORAGE = 'tierramedia_adversarios';
const ID_VALIDO = /^[0-9a-f-]{36}$/i;

function delNavegador() {
  try {
    const datos = JSON.parse(localStorage.getItem(CLAVE_STORAGE) || '[]');
    return Array.isArray(datos) ? datos.filter((a) => a?.etiqueta).map((a) => ({ ...ADVERSARIO_VACIO, ...a, clave: a.id, propio: true })) : [];
  } catch {
    return [];
  }
}

// Los adversarios del manual y los propios. Con sesión, los propios viven en la cuenta;
// sin ella, en este navegador. Se llama una sola vez y se pasa el resultado. Crear,
// editar y borrar devuelven si se ha podido y avisan si no.
export function useAdversarios(session) {
  const { avisar } = useAvisos();
  const usuarioId = session?.user?.id;
  const [propios, setPropios] = useState(() => (usuarioId ? [] : delNavegador()));
  const subida = useRef(null);

  const fallo = useCallback(
    (error, titulo) => {
      console.error(titulo, error);
      avisar.error('Revisa la conexión e inténtalo otra vez.', { titulo });
      return false;
    },
    [avisar]
  );

  useEffect(() => {
    if (!usuarioId) {
      setPropios(delNavegador());
      return undefined;
    }
    let vivo = true;
    const cargar = async (primera) => {
      const { data, error } = await supabase.from('monstruos').select('id, caracteristicas').eq('propietario_id', usuarioId).eq('fuente', FUENTE_TIERRA_MEDIA).order('creado_en');
      if (!vivo) return;
      if (!error) setPropios(data.map(deFilaAAdversario).filter(Boolean));
      else if (primera) fallo(error, 'No se han podido cargar tus adversarios');
    };
    // Los que se crearon en este navegador antes de entrar pasan a la cuenta.
    const subir = async () => {
      const nuevos = delNavegador().map((a) => (ID_VALIDO.test(a.id) ? a : { ...a, id: crypto.randomUUID() }));
      if (!nuevos.length) return;
      const { error } = await supabase.from('monstruos').upsert(nuevos.map((a) => filaDeAdversario(a, usuarioId)), { onConflict: 'id', ignoreDuplicates: true });
      if (error) {
        fallo(error, 'Tus adversarios siguen solo en este navegador');
        return;
      }
      guardarLocal(CLAVE_STORAGE, null);
      avisar.exito('Los verás en cualquier dispositivo donde entres.', { titulo: nuevos.length === 1 ? 'Tu adversario ya está en tu cuenta' : `Tus ${nuevos.length} adversarios ya están en tu cuenta` });
    };
    // Si ya se están subiendo, se espera a esa subida en vez de empezar otra.
    subida.current ||= subir().finally(() => (subida.current = null));
    subida.current.then(() => vivo && cargar(true));
    let conectado = false;
    const baja = escucharCuenta(usuarioId, ({ tipo }) => {
      if (tipo === 'adversarios') cargar();
      // La primera conexión ya la cubre la carga inicial.
      if (tipo === 'conexion') {
        if (conectado) cargar();
        conectado = true;
      }
    });
    return () => {
      vivo = false;
      baja();
    };
  }, [usuarioId, avisar, fallo]);

  const enLocal = useCallback(
    (lista) => {
      if (!guardarLocal(CLAVE_STORAGE, lista)) return fallo(null, 'No queda espacio en este navegador');
      setPropios(lista);
      return true;
    },
    [fallo]
  );

  const crear = useCallback(
    async (adversario) => {
      const id = crypto.randomUUID();
      const nuevo = { ...ADVERSARIO_VACIO, ...adversario, id, clave: id, propio: true };
      if (!usuarioId) return enLocal([...propios, nuevo]);
      const { error } = await supabase.from('monstruos').insert(filaDeAdversario(nuevo, usuarioId));
      if (error) return fallo(error, 'El adversario no se ha guardado');
      setPropios((antes) => [...antes, nuevo]);
      avisarCuenta(usuarioId, 'adversarios', id);
      return true;
    },
    [usuarioId, propios, enLocal, fallo]
  );

  const actualizar = useCallback(
    async (id, cambios) => {
      const lista = propios.map((a) => (a.id === id ? { ...a, ...cambios, id, clave: id, propio: true } : a));
      if (!usuarioId) return enLocal(lista);
      const { nombre, tamano, tipo, caracteristicas } = filaDeAdversario(lista.find((a) => a.id === id), usuarioId);
      const { data, error } = await supabase.from('monstruos').update({ nombre, tamano, tipo, caracteristicas }).eq('id', id).select('id');
      if (error || !data.length) return fallo(error, 'Los cambios no se han guardado');
      setPropios(lista);
      avisarCuenta(usuarioId, 'adversarios', id);
      return true;
    },
    [usuarioId, propios, enLocal, fallo]
  );

  const eliminar = useCallback(
    async (id) => {
      const lista = propios.filter((a) => a.id !== id);
      if (!usuarioId) return enLocal(lista);
      const { error } = await supabase.from('monstruos').delete().eq('id', id);
      if (error) return fallo(error, 'El adversario no se ha borrado');
      setPropios(lista);
      avisarCuenta(usuarioId, 'adversarios', id);
      return true;
    },
    [usuarioId, propios, enLocal, fallo]
  );

  const todos = useMemo(() => [...TODOS_LOS_ADVERSARIOS, ...propios], [propios]);
  return { todos, propios, crear, actualizar, eliminar };
}
