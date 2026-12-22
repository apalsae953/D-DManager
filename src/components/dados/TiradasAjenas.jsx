import { createPortal } from 'react-dom';
import { DadosSueltos } from './ResultadoTirada.jsx';

// Tiradas del resto de la mesa. Aparecen un momento a un lado y se van solas:
// informan sin tapar la ficha ni pedir un clic.
export function TiradasAjenas({ tiradas }) {
  return createPortal(
    <div className="ajenas" role="log" aria-label="Tiradas de la mesa">
      {tiradas.map((t) => (
        <div key={t.id} className={`ajena ${t.critico ? 'es-critico' : t.pifia ? 'es-pifia' : ''}`}>
          <div className="min-w-0 flex-1">
            <p className="texto-entero">
              <b>{t.quien}</b> {t.titulo}
            </p>
            <p className="bandeja-fila-detalle">
              {t.notacion}
              <DadosSueltos tirada={t} />
            </p>
          </div>
          <strong>{t.total}</strong>
        </div>
      ))}
    </div>,
    document.body
  );
}
