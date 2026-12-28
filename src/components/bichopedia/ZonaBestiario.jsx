import { useState } from 'react';
import { BookOpen, PencilLine } from 'lucide-react';
import '../../estilos/bichopedia.css';
import { Bestiario } from '../bestiario/Bestiario.jsx';
import { Pestanas } from '../comunes/Pestanas.jsx';
import { Bichopedia } from './Bichopedia.jsx';

const PESTANAS = [
  { clave: 'bichopedia', etiqueta: 'Bichopedia', Icono: BookOpen },
  { clave: 'mio', etiqueta: 'Mi bestiario', Icono: PencilLine },
];

// El bestiario de D&D: el álbum con todos los bichos y, al lado, el de crear y editar.
// Con `buscada` se abre el segundo, que es donde está esa criatura.
export function ZonaBestiario({ bestiario, buscada = '', onAgregarAIniciativa, ...bichopedia }) {
  const [pestana, setPestana] = useState(buscada ? 'mio' : 'bichopedia');
  return (
    <div className="bp-zona">
      <Pestanas pestanas={PESTANAS} activa={pestana} onCambiar={setPestana} etiqueta="Bestiario" />
      {pestana === 'bichopedia' ? (
        <Bichopedia bestiario={bestiario} {...bichopedia} />
      ) : (
        <>
          <p className="cp-vacio">Aquí creas tus criaturas, cambias las que hayas copiado de la Bichopedia y decides cuáles ve el resto.</p>
          <Bestiario bestiario={bestiario} buscada={buscada} onAgregarAIniciativa={onAgregarAIniciativa} />
        </>
      )}
    </div>
  );
}
