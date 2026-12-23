import { useDados } from '../../contexto/ContextoDados.jsx';
import { FilaTirada } from '../dados/FilaTirada.jsx';

const A_LA_VISTA = 8;

// Lo último que ha tirado la mesa, al momento.
export function TiradasCampana({ campanaId }) {
  const { mesa, enMesa } = useDados();
  if (mesa?.id !== campanaId) return null;
  return (
    <section className="cp-caja">
      <h2>Últimas tiradas</h2>
      {enMesa.fallo && <p className="cp-aviso">No hay conexión con la mesa: las tiradas no llegan.</p>}
      {enMesa.tiradas.length === 0 ? (
        <p className="cp-vacio">Lo que tire cualquiera de la mesa, con el dado de abajo o desde su ficha, sale aquí y como aviso en todas las pantallas.</p>
      ) : (
        <div className="cp-tiradas">
          {enMesa.tiradas.slice(0, A_LA_VISTA).map((t) => (
            <FilaTirada key={t.id} tirada={t} conQuien />
          ))}
        </div>
      )}
    </section>
  );
}
