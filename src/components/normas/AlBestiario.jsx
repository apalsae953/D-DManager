import { useMemo, useState } from 'react';
import { BookPlus, Check } from 'lucide-react';
import { useAvisos } from '../../contexto/ContextoAvisos.jsx';
import { copiaEnBestiario, criaturaDeNorma } from '../../dominio/criaturaNormas.js';

// Debajo del nombre de cada criatura del reglamento: la copia entera al bestiario
// propio, donde se puede editar y sumar a la iniciativa.
export function AlBestiario({ nodo, version, bestiario, onVer }) {
  const { avisar } = useAvisos();
  const [guardando, setGuardando] = useState(false);
  const criatura = useMemo(() => criaturaDeNorma(nodo), [nodo]);
  const copia = copiaEnBestiario(bestiario.todos, bestiario.userId, criatura);

  const anadir = async () => {
    setGuardando(true);
    // Con las dos versiones de una criatura, el nombre dice cuál es cada una.
    const repetida = bestiario.todos.some((m) => m.propietario_id === bestiario.userId && m.nombre === criatura.nombre);
    const nombre = repetida ? `${criatura.nombre} (${version})` : criatura.nombre;
    const { ok } = await bestiario.crearMonstruo({ ...criatura, nombre });
    setGuardando(false);
    if (ok) avisar.exito('Está en tu bestiario con todas sus cifras. De momento solo la ves tú.', { titulo: nombre });
  };

  return (
    <p className="nm-al-bestiario">
      {copia ? (
        <>
          <span>
            <Check aria-hidden="true" /> En tu bestiario
          </span>
          <button type="button" className="pz-btn" onClick={() => onVer(copia)}>
            Verla
          </button>
        </>
      ) : (
        <button type="button" className="pz-btn es-fuerte" onClick={anadir} disabled={guardando}>
          <BookPlus aria-hidden="true" /> {guardando ? 'Añadiendo…' : 'Añadir a mi bestiario'}
        </button>
      )}
    </p>
  );
}
