import { useState } from 'react';
import { Dices, Swords } from 'lucide-react';
import { DIFICULTADES, proponerEncuentro } from '../../dominio/generadores.js';
import '../../estilos/mundo.css';

// Pide un combate de la dificultad que se quiera con las criaturas que hay. Lo que
// sale se carga en la calculadora, donde se puede retocar.
export function ProponerEncuentro({ criaturas, cantidad, nivel, nombres = {}, elegidas, onProponer, onAIniciativa }) {
  const [fallo, setFallo] = useState('');
  const pedir = (dificultad, etiqueta) => {
    const niveles = Array(Math.max(1, cantidad)).fill(Math.max(1, nivel));
    const monstruos = proponerEncuentro({ criaturas, niveles, dificultad });
    setFallo(monstruos ? '' : `Con las criaturas que hay no sale un combate de dificultad ${etiqueta.toLowerCase()} para este grupo.`);
    if (monstruos) onProponer(monstruos);
  };
  return (
    <div className="cp-caja mu-proponer">
      <h2>Generar un combate</h2>
      <p className="cp-vacio">
        Para {cantidad} de nivel {nivel}. Elige lo duro que lo quieres:
      </p>
      <div className="cp-botones">
        {DIFICULTADES.map(([clave, etiqueta]) => (
          <button key={clave} type="button" className="pz-btn" onClick={() => pedir(clave, nombres[clave] || etiqueta)}>
            <Dices aria-hidden="true" /> {nombres[clave] || etiqueta}
          </button>
        ))}
      </div>
      {fallo && <p className="cp-aviso">{fallo}</p>}
      {elegidas.length > 0 && onAIniciativa && (
        <button type="button" className="pz-btn es-fuerte" onClick={() => onAIniciativa(elegidas)}>
          <Swords aria-hidden="true" /> Llevar estas criaturas a la iniciativa
        </button>
      )}
    </div>
  );
}
