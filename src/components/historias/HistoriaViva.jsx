import { Check, Flag } from 'lucide-react';
import { votosDe } from '../../dominio/historias.js';
import '../../estilos/mundo.css';

// La escena que quien dirige está enseñando, vista por quien juega: se lee, y si se
// vota, cada uno marca qué haría. El voto viaja en su propia ficha.
export function HistoriaViva({ escena, mios, fichas, onVotar }) {
  const { titulo, texto, historia, opciones = [], votar, decidida, final, camino = [] } = escena;
  const votos = votosDe([...mios, ...fichas], escena.escena);
  const mio = mios.find((f) => f.voto?.escena === escena.escena)?.voto.opcion;
  const vota = votar && !decidida && mios.length > 0;
  return (
    <section className="cp-caja ht-viva" key={escena.escena}>
      {historia && <p className="ht-de">{historia}</p>}
      <h2>{titulo}</h2>
      {texto && <p className="ht-leer">{texto}</p>}
      {opciones.length > 0 && (
        <>
          <h3>{decidida ? 'Lo que decidisteis' : vota ? '¿Qué hacéis? Vota' : '¿Qué hacéis?'}</h3>
          <ul className="ht-opciones">
            {opciones.map((o) => {
              const quienes = votos[o.id] || [];
              const elegida = decidida ? decidida === o.id : mio === o.id;
              const Etiqueta = vota ? 'button' : 'div';
              return (
                <li key={o.id}>
                  <Etiqueta className={`ht-opcion ${elegida ? 'es-elegida' : ''} ${decidida && !elegida ? 'es-otra' : ''}`} {...(vota && { type: 'button', 'aria-pressed': elegida, onClick: () => onVotar(escena.escena, elegida ? null : o.id) })}>
                    <span>{o.texto}</span>
                    {elegida && <Check aria-hidden="true" />}
                    {votar && quienes.length > 0 && <small>{quienes.join(', ')}</small>}
                  </Etiqueta>
                </li>
              );
            })}
          </ul>
        </>
      )}
      {final && (
        <p className="ht-fin">
          <Flag aria-hidden="true" /> Fin de esta historia.
        </p>
      )}
      {camino.length > 0 && (
        <details className="ht-mas">
          <summary>Lo que habéis vivido</summary>
          <ol className="ht-vivido">
            {camino.map((p, i) => (
              <li key={i}>
                <b>{p.titulo}</b>
                <span>{p.decision}</span>
              </li>
            ))}
          </ol>
        </details>
      )}
    </section>
  );
}
