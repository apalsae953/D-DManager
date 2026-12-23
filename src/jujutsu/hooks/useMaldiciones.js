import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { MALDICIONES_COMPENDIO } from '../../datos/jujutsu/maldiciones.js';
import { FUENTE_JUJUTSU } from '../../dominio/bestiario.js';
import { supabase } from '../../supabaseClient.js';
import { useAvisos } from '../../contexto/ContextoAvisos.jsx';
import { guardarLocal } from '../../servicios/almacen.js';
import { avisarCuenta, escucharCuenta } from '../../servicios/canalMesa.js';
import { deFilaAMaldicion, filaDeMaldicion } from '../motor/maldiciones.js';

const CLAVE_STORAGE = 'jujutsu_maldiciones';
const ID_VALIDO = /^[0-9a-f-]{36}$/i;

function delNavegador() {
  try {
    const datos = JSON.parse(localStorage.getItem(CLAVE_STORAGE) || '[]');
    return Array.isArray(datos) ? datos.filter((m) => m?.nombre) : [];
  } catch {
    return [];
  }
}

export function crearMaldicionPorDefecto() {
  return {
    nombre: '',
    clasificacion: 'imaginario',
    grado: 'grado-4',
    cr: '',
    riesgo: 'Bajo',
    avatar: null,
    puntosGolpe: '',
    claseArmadura: '',
    energiaMaldita: '',
    tecnica: '',
    habilidades: '',
    debilidades: '',
    resistencias: '',
    acciones: '',
    dominio: '',
    lore: '',
    propia: true,
  };
}

// Las maldiciones del documento y las propias. Con sesión, las propias viven en la
// cuenta; sin ella, en este navegador. Hay que llamarlo una sola vez y pasar el
// resultado. Crear, editar y borrar devuelven si se ha podido y avisan si no.
export function useMaldiciones(session) {
  const { avisar } = useAvisos();
  const usuarioId = session?.user?.id;
  const [propias, setPropias] = useState(() => (usuarioId ? [] : delNavegador()));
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
      setPropias(delNavegador());
      return undefined;
    }

    let vivo = true;
    const cargar = async (primera) => {
      const { data, error } = await supabase.from('monstruos').select('id, caracteristicas').eq('propietario_id', usuarioId).eq('fuente', FUENTE_JUJUTSU).order('creado_en');
      if (!vivo) return;
      if (!error) setPropias(data.map(deFilaAMaldicion).filter(Boolean));
      else if (primera) fallo(error, 'No se han podido cargar tus maldiciones');
    };
    // Las que se crearon en este navegador antes de entrar pasan a la cuenta.
    const subir = async () => {
      const nuevas = delNavegador().map((m) => (ID_VALIDO.test(m.id) ? m : { ...m, id: crypto.randomUUID() }));
      if (!nuevas.length) return;
      const { error } = await supabase.from('monstruos').upsert(nuevas.map((m) => filaDeMaldicion(m, usuarioId)), { onConflict: 'id', ignoreDuplicates: true });
      if (error) {
        fallo(error, 'Tus maldiciones siguen solo en este navegador');
        return;
      }
      guardarLocal(CLAVE_STORAGE, null);
      avisar.exito('Las verás en cualquier dispositivo donde entres.', { titulo: nuevas.length === 1 ? 'Tu maldición ya está en tu cuenta' : `Tus ${nuevas.length} maldiciones ya están en tu cuenta` });
    };

    // Si ya se están subiendo, se espera a esa subida en vez de empezar otra.
    subida.current ||= subir().finally(() => (subida.current = null));
    subida.current.then(() => vivo && cargar(true));
    let conectado = false;
    const baja = escucharCuenta(usuarioId, ({ tipo }) => {
      if (tipo === 'maldiciones') cargar();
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

  // Sin sesión se guarda en cada cambio, para que nada se deshaga al recargar.
  const enLocal = useCallback(
    (lista) => {
      if (!guardarLocal(CLAVE_STORAGE, lista)) return fallo(null, 'No queda espacio en este navegador');
      setPropias(lista);
      return true;
    },
    [fallo]
  );

  const crear = useCallback(
    async (maldicion) => {
      const id = crypto.randomUUID();
      const nueva = { ...maldicion, id, clave: id, propia: true };
      if (!usuarioId) return enLocal([...propias, nueva]);
      const { error } = await supabase.from('monstruos').insert(filaDeMaldicion(nueva, usuarioId));
      if (error) return fallo(error, 'La maldición no se ha guardado');
      setPropias((anterior) => [...anterior, nueva]);
      avisarCuenta(usuarioId, 'maldiciones', id);
      return true;
    },
    [usuarioId, propias, enLocal, fallo]
  );

  const actualizar = useCallback(
    async (id, cambios) => {
      const lista = propias.map((m) => (m.id === id ? { ...m, ...cambios } : m));
      if (!usuarioId) return enLocal(lista);
      const { nombre, caracteristicas } = filaDeMaldicion(lista.find((m) => m.id === id), usuarioId);
      const { data, error } = await supabase.from('monstruos').update({ nombre, caracteristicas }).eq('id', id).select('id');
      if (error || !data.length) return fallo(error, 'Los cambios no se han guardado');
      setPropias(lista);
      avisarCuenta(usuarioId, 'maldiciones', id);
      return true;
    },
    [usuarioId, propias, enLocal, fallo]
  );

  const eliminar = useCallback(
    async (id) => {
      const lista = propias.filter((m) => m.id !== id);
      if (!usuarioId) return enLocal(lista);
      const { error } = await supabase.from('monstruos').delete().eq('id', id);
      if (error) return fallo(error, 'La maldición no se ha borrado');
      setPropias(lista);
      avisarCuenta(usuarioId, 'maldiciones', id);
      return true;
    },
    [usuarioId, propias, enLocal, fallo]
  );

  const todas = useMemo(() => [...MALDICIONES_COMPENDIO.map((m) => ({ ...m, propia: false })), ...propias], [propias]);

  return { todas, propias, crear, actualizar, eliminar };
}
