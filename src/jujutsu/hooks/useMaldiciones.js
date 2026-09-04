import { useCallback, useEffect, useMemo, useState } from 'react';
import { MALDICIONES_COMPENDIO } from '../../datos/jujutsu/maldiciones.js';

const CLAVE_STORAGE = 'jujutsu_maldiciones';

// Las maldiciones propias se guardan en localStorage, siguiendo el mismo patrón
// que `useDatosPersonalizados` en D&D. No se usa la tabla `monstruos` a
// propósito: es el bestiario de D&D y mezclar ambos sistemas ahí ensuciaría el
// compendio existente. Llevarlas a Supabase más adelante sería extender solo
// estos métodos con una tabla propia.
function cargarInicial() {
  try {
    const guardado = localStorage.getItem(CLAVE_STORAGE);
    const datos = guardado ? JSON.parse(guardado) : [];
    return Array.isArray(datos) ? datos : [];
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

export function useMaldiciones() {
  const [propias, setPropias] = useState(cargarInicial);

  useEffect(() => {
    try {
      localStorage.setItem(CLAVE_STORAGE, JSON.stringify(propias));
    } catch {
      /* almacenamiento lleno o no disponible: se conserva solo en memoria */
    }
  }, [propias]);

  // El compendio del documento se marca como no editable; las propias sí lo son.
  const todas = useMemo(
    () => [...MALDICIONES_COMPENDIO.map((m) => ({ ...m, propia: false })), ...propias],
    [propias]
  );

  const crear = useCallback((maldicion) => {
    const nueva = { ...maldicion, id: crypto.randomUUID(), clave: crypto.randomUUID(), propia: true };
    setPropias((anterior) => [...anterior, nueva]);
    return nueva;
  }, []);

  const actualizar = useCallback((id, cambios) => {
    setPropias((anterior) => anterior.map((m) => (m.id === id ? { ...m, ...cambios } : m)));
  }, []);

  const eliminar = useCallback((id) => {
    setPropias((anterior) => anterior.filter((m) => m.id !== id));
  }, []);

  return { todas, propias, crear, actualizar, eliminar };
}
