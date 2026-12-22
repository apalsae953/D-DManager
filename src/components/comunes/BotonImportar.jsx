import { useRef } from 'react';
import { Upload } from 'lucide-react';
import { useAvisos } from '../../contexto/ContextoAvisos.jsx';
import { importarFicha } from '../../dominio/copiaFicha.js';

// Recupera una ficha exportada. `comprobar` la pasa por el motor de reglas: si
// falla, no se guarda nada.
export function BotonImportar({ sistema, comprobar, onImportar, className }) {
  const { avisar } = useAvisos();
  const entrada = useRef(null);

  const alElegir = async (e) => {
    const [archivo] = e.target.files;
    e.target.value = '';
    if (!archivo) return;
    try {
      const ficha = await importarFicha(archivo, sistema);
      try {
        comprobar(ficha);
      } catch {
        throw new Error('A la ficha le faltan datos y no se puede calcular.');
      }
      // Quien guarda ya avisa de su propio error.
      if ((await onImportar(ficha)) === false) return;
      avisar.exito(`${ficha.nombre || 'La ficha'} ya está en tu lista.`, { titulo: 'Ficha importada' });
    } catch (error) {
      avisar.error(error.message, { titulo: 'No se ha podido importar' });
    }
  };

  return (
    <>
      <button type="button" onClick={() => entrada.current.click()} className={className}>
        <Upload className="h-4 w-4" /> Importar
      </button>
      <input ref={entrada} type="file" accept="application/json,.json" onChange={alElegir} className="hidden" aria-label="Archivo de la ficha" />
    </>
  );
}
