import { useRef } from 'react';
import { Upload } from 'lucide-react';
import { useAvisos } from '../../contexto/ContextoAvisos.jsx';
import { importarFichas } from '../../dominio/copiaFicha.js';

// Recupera una ficha exportada, o todas las de una copia. `comprobar` la pasa por el motor de reglas: si
// falla, no se guarda nada.
export function BotonImportar({ sistema, comprobar, onImportar, className, texto = 'Importar' }) {
  const { avisar } = useAvisos();
  const entrada = useRef(null);

  const alElegir = async (e) => {
    const [archivo] = e.target.files;
    e.target.value = '';
    if (!archivo) return;
    try {
      const fichas = await importarFichas(archivo, sistema);
      fichas.forEach((ficha) => {
        try {
          comprobar(ficha);
        } catch {
          throw new Error(`A la ficha${ficha.nombre ? ` de ${ficha.nombre}` : ''} le faltan datos y no se puede calcular.`);
        }
      });
      for (const ficha of fichas) {
        // Quien guarda ya avisa de su propio error.
        if ((await onImportar(ficha)) === false) return;
      }
      if (fichas.length > 1) avisar.exito(`${fichas.length} fichas ya están en tu lista.`, { titulo: 'Fichas importadas' });
      else avisar.exito(`${fichas[0].nombre || 'La ficha'} ya está en tu lista.`, { titulo: 'Ficha importada' });
    } catch (error) {
      avisar.error(error.message, { titulo: 'No se ha podido importar' });
    }
  };

  return (
    <>
      <button type="button" onClick={() => entrada.current.click()} className={className}>
        <Upload className="h-4 w-4" aria-hidden="true" /> {texto}
      </button>
      <input ref={entrada} type="file" accept="application/json,.json" onChange={alElegir} className="hidden" aria-label="Archivo de la ficha" />
    </>
  );
}
