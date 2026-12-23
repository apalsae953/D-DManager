import { useCallback, useEffect, useRef, useState } from 'react';
import { supabase } from '../supabaseClient.js';
import { filaATirada, tiradaAFila } from '../dominio/tiradasMesa.js';
import { avisarMesa, escucharMesa } from '../servicios/canalMesa.js';

const SELECCION = '*, perfiles(nombre_visible), personajes(nombre)';
const MAX_MESA = 40;
const EN_PANTALLA_MS = 8000;
const CLAVE_SECRETAS = 'tiradas_secretas';

const leerSecretas = () => {
  try {
    return localStorage.getItem(CLAVE_SECRETAS) === 'si';
  } catch {
    return false;
  }
};

// Tiradas que comparten todos los de una campaña. `mesa` es null sin sesión o
// sin campaña: entonces los dados funcionan igual, pero solo para uno mismo.
export function useTiradasMesa(mesa) {
  const [tiradas, setTiradas] = useState([]);
  const [ajenas, setAjenas] = useState([]);
  const [secretas, setSecretas] = useState(leerSecretas);
  const [fallo, setFallo] = useState(false);
  const refMesa = useRef(mesa);
  refMesa.current = mesa;

  const id = mesa?.id;
  const usuarioId = mesa?.usuarioId;

  useEffect(() => {
    setTiradas([]);
    setAjenas([]);
    setFallo(false);
    if (!id) return undefined;
    let vivo = true;
    const relojes = new Set();
    const traducir = (fila) => filaATirada(fila, refMesa.current || {});

    const cargar = async () => {
      const { data, error } = await supabase.from('tiradas_dados').select(SELECCION).eq('partida_id', id).order('creado_en', { ascending: false }).limit(MAX_MESA);
      if (!vivo) return;
      setFallo(Boolean(error));
      if (data) setTiradas(data.map(traducir));
    };

    const traer = async (tiradaId) => {
      const { data } = await supabase.from('tiradas_dados').select(SELECCION).eq('id', tiradaId).eq('partida_id', id).maybeSingle();
      if (!vivo || !data) return;
      const tirada = traducir(data);
      setTiradas((previas) => (previas.some((t) => t.id === tirada.id) ? previas : [tirada, ...previas].slice(0, MAX_MESA)));
      if (tirada.propia) return;
      setAjenas((previas) => [...previas.filter((t) => t.id !== tirada.id), tirada].slice(-3));
      const reloj = setTimeout(() => {
        relojes.delete(reloj);
        setAjenas((previas) => previas.filter((t) => t.id !== tirada.id));
      }, EN_PANTALLA_MS);
      relojes.add(reloj);
    };

    cargar();
    let primera = true;
    const baja = escucharMesa(id, (aviso) => {
      if (aviso.tipo === 'tirada') traer(aviso.id);
      // La primera conexión ya la cubre la carga inicial.
      if (aviso.tipo === 'conexion') {
        if (!primera) cargar();
        primera = false;
      }
    });
    // El móvil corta la conexión al apagar la pantalla: al volver, se pone al día.
    const alVolver = () => document.visibilityState === 'visible' && cargar();
    document.addEventListener('visibilitychange', alVolver);
    return () => {
      vivo = false;
      document.removeEventListener('visibilitychange', alVolver);
      relojes.forEach(clearTimeout);
      baja();
    };
  }, [id, usuarioId]);

  const compartir = useCallback(async (tirada) => {
    const destino = refMesa.current;
    if (!destino) return;
    const fila = tiradaAFila(tirada, { usuarioId: destino.usuarioId, partidaId: destino.id, personajeId: destino.personajeId });
    setTiradas((previas) => [filaATirada({ ...fila, creado_en: new Date().toISOString() }, destino), ...previas].slice(0, MAX_MESA));
    const { error } = await supabase.from('tiradas_dados').insert(fila);
    setFallo(Boolean(error));
    if (error) {
      console.warn('La tirada no se ha podido compartir:', error.message);
      setTiradas((previas) => previas.filter((t) => t.id !== fila.id));
      return;
    }
    avisarMesa(destino.id, 'tirada', fila.id);
  }, []);

  const cambiarSecretas = useCallback((valor) => {
    setSecretas(valor);
    try {
      localStorage.setItem(CLAVE_SECRETAS, valor ? 'si' : 'no');
    } catch {
      /* sin almacenamiento dura lo que la pestaña */
    }
  }, []);

  return { tiradas, ajenas, secretas, cambiarSecretas, compartir, fallo };
}
