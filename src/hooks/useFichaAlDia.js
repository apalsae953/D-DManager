import { useEffect, useRef, useState } from 'react';
import { supabase } from '../supabaseClient.js';
import { rehidratarFicha } from '../dominio/rehidratar.js';
import { conAjustes, esDeFuera } from '../dominio/vidaFicha.js';
import { escucharMesa } from '../servicios/canalMesa.js';

// Lo que cambia con la ficha ya abierta. Lo de quien dirige se suma encima de lo
// que haya sin guardar; lo hecho en otro dispositivo sustituye a lo de aquí, salvo
// que se esté escribiendo; y al inspeccionar se ve siempre tal cual llega.
export function useFichaAlDia(inicial, poner, { soloLectura, estadoGuardado }) {
  const escribiendo = useRef(false);
  escribiendo.current = estadoGuardado === 'guardando';
  useEffect(() => {
    const talCual = soloLectura || (esDeFuera(inicial) && !escribiendo.current);
    poner((actual) => (talCual ? inicial : conAjustes(actual, inicial.ajustes_mesa)));
  }, [inicial, soloLectura, poner]);
}

// La ficha que inspecciona quien dirige. De las de la mesa solo llega en directo lo
// que enseña el panel; la que está abierta se relee entera cada vez que cambia.
export function useFichaInspeccionada(ficha) {
  const [leida, setLeida] = useState(null);
  const id = ficha?.id;
  const campanaId = ficha?.propietario_id && ficha.partida_id; // sin dueño es una campaña local
  useEffect(() => {
    if (!id || !campanaId) return undefined;
    let sigue = true;
    const leer = async () => {
      const { data } = await supabase.from('personajes').select('datos_ficha').eq('id', id).maybeSingle();
      if (sigue && data) setLeida({ id, ficha: rehidratarFicha(data.datos_ficha, { id, partida_id: campanaId }) });
    };
    leer();
    const baja = escucharMesa(campanaId, (aviso) => aviso.tipo === 'ficha' && aviso.id === id && leer());
    return () => {
      sigue = false;
      baja();
    };
  }, [id, campanaId]);
  return leida && leida.id === id ? leida.ficha : ficha;
}
