import { useRef, useState } from 'react';
import { useAvisos } from '../../contexto/ContextoAvisos.jsx';
import { ponerFoto, quitarFoto, useFoto } from '../escenas/fotosPropias.js';

// Lo que hace falta para cambiar una foto por otra: `children` recibe cómo pedirla y cómo
// volver a la de la web, y pone los botones a su manera.
export function CambiarFoto({ clave, children }) {
  const { avisar } = useAvisos();
  const foto = useFoto(clave);
  const [ocupado, setOcupado] = useState(false);
  const archivo = useRef(null);
  const hacer = async (tarea, titulo) => {
    setOcupado(true);
    try {
      await tarea();
    } catch (error) {
      avisar.error(error?.name === 'QuotaExceededError' ? 'No queda sitio en este navegador.' : error.message, { titulo });
    } finally {
      setOcupado(false);
    }
  };
  const elegir = (e) => {
    const [elegido] = e.target.files;
    e.target.value = '';
    if (elegido) hacer(() => ponerFoto(clave, elegido), 'La foto no se ha guardado');
  };
  return (
    <>
      {children({ foto, ocupado, pedir: () => archivo.current.click(), quitar: () => hacer(() => quitarFoto(clave), 'No se ha podido quitar') })}
      <input ref={archivo} type="file" accept="image/*" onChange={elegir} className="hidden" aria-label={`Tu foto para ${foto.nombre}`} />
    </>
  );
}
