import { ModalJujutsu } from './ui.jsx';
import { ElegirEscena } from '../../components/comunes/ElegirEscena.jsx';
import { CREDITO } from '../escenas/personajes.js';
import { entradaJujutsu, ESCENAS } from '../escenas/preferencia.js';

export function SelectorEscena({ abierto, onCerrar }) {
  return (
    <ModalJujutsu abierto={abierto} alCerrar={onCerrar} titulo="Escena de entrada" ancho="max-w-4xl">
      <ElegirEscena preferencia={entradaJujutsu} escenas={ESCENAS} alAzar="Un personaje distinto cada vez" sistema="jujutsu" />
      <p className="mt-3 text-xs text-[color:var(--jj-tinta-tenue)]">{CREDITO}</p>
    </ModalJujutsu>
  );
}
