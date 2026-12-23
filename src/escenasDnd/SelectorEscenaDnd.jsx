import { ElegirEscena } from '../components/comunes/ElegirEscena.jsx';
import { Ventana } from '../components/comunes/Ventana.jsx';
import { entradaDnd, ESCENAS_DND } from './preferencia.js';

export function SelectorEscenaDnd({ onCerrar }) {
  return (
    <Ventana titulo="Escena de entrada" onCerrar={onCerrar} ancho="es-ancha">
      <ElegirEscena preferencia={entradaDnd} escenas={ESCENAS_DND} alAzar="Una distinta cada vez" sistema="dnd" />
    </Ventana>
  );
}
