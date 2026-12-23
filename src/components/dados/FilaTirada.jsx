import { DadosSueltos } from './ResultadoTirada.jsx';

const hora = (momento) => new Date(momento).toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' });

// Una tirada ya hecha en una lista. `conQuien` dice quién la hizo.
export function FilaTirada({ tirada, conQuien }) {
  return (
    <div className={`bandeja-fila ${tirada.critico ? 'es-critico' : tirada.pifia ? 'es-pifia' : ''}`}>
      <div className="min-w-0 flex-1">
        <p className="texto-entero">
          {conQuien && <b className="bandeja-quien">{tirada.quien}</b>} {tirada.titulo}
        </p>
        <p className="bandeja-fila-detalle">
          {hora(tirada.momento)} · {tirada.notacion}
          <DadosSueltos tirada={tirada} />
        </p>
      </div>
      <strong>{tirada.total}</strong>
    </div>
  );
}
