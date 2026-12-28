import { descansoDe, devolverUso, gastarUso, usosDe } from '../../motor/heroe.js';
import { Chip, Desplegable } from '../ui.jsx';

// Un rasgo, virtud o estilo: qué hace, cuánto queda y, si se puede, gastarlo.
// `cambiar` es null cuando solo se mira.
export function Rasgo({ rasgo, heroe, derivado, cambiar, extra, children }) {
  const { maximo, gastados, quedan } = rasgo.usos ? usosDe(rasgo, heroe, derivado) : {};
  const cd = rasgo.cd && 8 + derivado.bonoCompetencia.valor + derivado.modificadores[rasgo.cd];
  const cuando = rasgo.usos && (descansoDe(rasgo, heroe.nivel) === 'corto' ? 'un descanso' : 'un descanso largo');
  return (
    <Desplegable
      titulo={rasgo.etiqueta}
      original={rasgo.nombre && rasgo.nombre !== rasgo.etiqueta ? rasgo.nombre : null}
      extra={
        <>
          {rasgo.nivel > 1 && <Chip>Nivel {rasgo.nivel}</Chip>}
          {maximo > 0 && <Chip tono={quedan ? 'oro' : ''}>{quedan} de {maximo}</Chip>}
          {extra}
        </>
      }
    >
      <p className="tm-texto">{rasgo.texto}</p>
      <p className="tm-fila">
        {rasgo.de && <Chip>{rasgo.de}</Chip>}
        {rasgo.rasgo && <Chip>{rasgo.rasgo}</Chip>}
        {rasgo.accion && <Chip tono="luna">{rasgo.accion}</Chip>}
        {cd && <Chip tono="brasa">CD {cd}</Chip>}
        {cuando && <Chip>Vuelve tras {cuando}</Chip>}
      </p>
      {maximo > 0 && cambiar && (
        <div className="tm-acciones">
          <button type="button" className="pz-btn es-fuerte" disabled={!quedan} onClick={() => cambiar((h) => gastarUso(h, rasgo))}>
            {quedan ? 'Usar' : 'Ya no queda'}
          </button>
          {gastados > 0 && (
            <button type="button" className="pz-btn" onClick={() => cambiar((h) => devolverUso(h, rasgo))}>
              Devolver uno
            </button>
          )}
        </div>
      )}
      {children}
    </Desplegable>
  );
}
