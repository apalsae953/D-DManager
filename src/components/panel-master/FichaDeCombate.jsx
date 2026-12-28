import { useEffect, useState } from 'react';
import { cargarCatalogo, fichaDe } from '../../dominio/bichopedia.js';
import { esDeBichopedia } from '../../dominio/fichadas.js';
import { leerCapitulo } from '../../servicios/capitulosNormas.js';
import { CuerpoFichaMonstruo } from '../bestiario/CuerpoFichaMonstruo.jsx';
import { Ventana } from '../comunes/Ventana.jsx';
import { etiquetaTipo } from './criaturasDnd.js';

// Las cifras de una criatura que está en la iniciativa, para consultarlas en su turno.
// Sale del bestiario o de la Bichopedia, según su `id`.
export function FichaDeCombate({ id, monstruos, onCerrar }) {
  const [monstruo, setMonstruo] = useState(() => monstruos.find((m) => m.id === id));
  const [fallo, setFallo] = useState(false);
  useEffect(() => {
    if (monstruo || !esDeBichopedia(id)) return undefined;
    let vivo = true;
    cargarCatalogo()
      .then(({ porId }) => fichaDe(porId.get(id), leerCapitulo))
      .then((ficha) => vivo && setMonstruo(ficha))
      .catch(() => vivo && setFallo(true));
    return () => {
      vivo = false;
    };
  }, [id, monstruo]);

  return (
    <Ventana titulo={monstruo?.nombre || 'Ficha'} onCerrar={onCerrar} ancho="es-ancha">
      {monstruo && (
        <>
          <p className="cp-vacio">{[etiquetaTipo(monstruo.tipo), monstruo.tamano?.toLowerCase(), monstruo.alineamiento?.toLowerCase()].filter(Boolean).join(', ')}</p>
          <CuerpoFichaMonstruo monstruo={monstruo} />
        </>
      )}
      {!monstruo && <p className="cp-vacio cp-hueco">{fallo ? 'No se ha podido abrir su ficha. Revisa la conexión y prueba otra vez.' : 'Buscando su ficha…'}</p>}
    </Ventana>
  );
}
