import { AZOTES, CUALIDAD_POR_CLAVE } from '../../../datos/tierramedia/tesoro.js';
import { nombreHabilidad } from '../../../datos/tierramedia/habilidades.js';
import { enLista } from '../ui.jsx';

// Qué hace un objeto bendito o famoso, en una o dos líneas.
export function DetalleTesoro({ objeto }) {
  if (objeto.famosa) {
    const { base, artesania, azotes = [], cualidades = [] } = objeto.famosa;
    return (
      <span className="tm-nota block">
        {base}, obra {{ elfica: 'élfica', enana: 'enana', numenorea: 'de Númenor' }[artesania]}.
        {azotes.length > 0 && AZOTES[artesania] && ` Contra ${enLista(azotes)}.`}
        {cualidades.map((c) => <span key={c} className="block"><b>{CUALIDAD_POR_CLAVE[c]?.etiqueta}.</b> {CUALIDAD_POR_CLAVE[c]?.texto}</span>)}
      </span>
    );
  }
  if (objeto.bendicion) return <span className="tm-nota block">{objeto.notas || `Bendice ${enLista(objeto.bendicion.habilidades.map(nombreHabilidad))}.`}</span>;
  return objeto.notas ? <span className="tm-nota block">{objeto.notas}</span> : null;
}
