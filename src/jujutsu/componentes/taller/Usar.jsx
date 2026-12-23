import { useState } from 'react';
import { Minus, Plus, Zap } from 'lucide-react';
import { useAvisos } from '../../../contexto/ContextoAvisos.jsx';
import { plural } from '../../../motor/efectos.js';
import { costeDe, leerCoste, rasgoEnNivel } from '../../motor/propias.js';
import { RANURAS, usarEnFicha, usosDe } from '../../motor/enJuego.js';
import { todosLosRasgos } from '../../motor/clase.js';
import '../../../estilos/taller.css';

const seGasta = (rasgo, maximo, coste) => Boolean(coste || maximo || rasgo.turnos || rasgo.efecto);

// El botón que usa un rasgo: gasta su energía y sus usos y hace lo que tenga que
// hacer. Si falta algo por decidir (cuánta energía, qué partida), lo pregunta debajo.
// `rasgo` llega ya con lo que tiene en su nivel. Con `corto`, el botón dice su nombre.
export function Usar({ rasgo, juego, corto = false, alUsar }) {
  const [cuanta, setCuanta] = useState(null); // energía elegida mientras se pregunta
  const { avisar } = useAvisos();
  const { hechicero, derivado } = juego;

  const { maximo, agotado, repetible } = usosDe(rasgo, hechicero, derivado);
  const coste = repetible ? leerCoste(rasgo.repetir) : leerCoste(costeDe(rasgo, hechicero));
  if (!seGasta(rasgo, maximo, coste)) return null;

  const disponible = derivado.energiaMaldita.actual + derivado.energiaMaldita.temporal;
  const guardados = hechicero.guardados || [];
  // Con más de una ranura se elige cuál; si solo hay una, no hace falta preguntar.
  const partidas =
    rasgo.efecto === 'guardar' && rasgo.ranuras > 1
      ? RANURAS.slice(0, rasgo.ranuras).map((r) => ({ clave: r, opciones: { ranura: r }, guardada: guardados.find((g) => g.ranura === r) }))
      : rasgo.efecto === 'cargar' && guardados.length > 1
        ? guardados.map((g) => ({ clave: g.ranura, opciones: { partida: g.id }, guardada: g }))
        : [];
  const pregunta = coste?.variable || partidas.length > 0;

  const usar = (opciones = {}) => {
    const todo = { em: coste?.variable ? cuanta : coste?.fijo || 0, ...opciones };
    const { error, titulo, mensaje } = usarEnFicha(hechicero, rasgo, todo);
    if (error) return avisar.aviso(error, { titulo });
    juego.usarRasgo(rasgo, todo);
    setCuanta(null);
    avisar.exito(mensaje || 'Hecho.', { titulo });
    alUsar?.();
  };

  const pulsar = () => {
    if (!pregunta) return usar();
    setCuanta(cuanta === null ? Math.max(1, coste?.minimo || coste?.fijo || 1) : null);
  };

  const precio = coste?.fijo ? `${coste.fijo} EM` : '';
  const texto = agotado && !repetible ? 'Gastado' : 'Usar';
  return (
    <>
      <button type="button" className={`tl-usar ${corto ? 'jj-btn' : 'jj-btn-primario'}`} disabled={agotado && !repetible} aria-expanded={pregunta ? cuanta !== null : undefined} aria-label={`Usar ${rasgo.nombre}`} onClick={pulsar}>
        <Zap aria-hidden="true" />
        {corto ? (
          <span>
            {rasgo.nombre} {(precio || agotado) && <small>{agotado && !repetible ? 'Gastado' : precio}</small>}
          </span>
        ) : (
          <>
            {texto}
            {repetible && ` (${precio})`}
          </>
        )}
      </button>
      {cuanta !== null && (
        <div className="tl-cuanta" role="group" aria-label={`Usar ${rasgo.nombre}`}>
          {coste?.variable && (
            <>
              <span>¿Cuánta energía gastas?</span>
              <button type="button" className="jj-btn" aria-label="Menos EM" disabled={cuanta <= 1} onClick={() => setCuanta(cuanta - 1)}>
                <Minus aria-hidden="true" />
              </button>
              <output>{cuanta}</output>
              <button type="button" className="jj-btn" aria-label="Más EM" disabled={cuanta >= disponible} onClick={() => setCuanta(cuanta + 1)}>
                <Plus aria-hidden="true" />
              </button>
            </>
          )}
          {partidas.length > 0 ? (
            <>
              <span>{rasgo.efecto === 'guardar' ? '¿En qué ranura guardas?' : '¿Qué partida cargas?'}</span>
              {partidas.map(({ clave, opciones, guardada }) => (
                <button key={clave} type="button" className="jj-btn" onClick={() => usar(opciones)}>
                  {clave}: {guardada ? plural(guardada.pv, 'punto', 'puntos') : 'vacía'}
                </button>
              ))}
            </>
          ) : (
            <button type="button" className="jj-btn-primario" onClick={() => usar()}>
              Gastar {cuanta} EM
            </button>
          )}
        </div>
      )}
    </>
  );
}

// Los rasgos que se ponen en marcha durante el combate (los que van por turnos y los
// que guardan o cargan), a mano junto a la vida.
export function AccesosTurnos({ juego }) {
  const { hechicero } = juego;
  const rasgos = todosLosRasgos(hechicero)
    .filter((r) => r.estado !== 'apartado' && (r.nivel || 1) <= hechicero.nivel)
    .map((r) => rasgoEnNivel(r, hechicero.nivel))
    .filter((r) => r.turnos || ['guardar', 'cargar'].includes(r.efecto));
  if (!rasgos.length) return null;
  return (
    <div className="tl-accesos">
      {rasgos.map((r) => (
        <Usar key={r.id} rasgo={r} juego={juego} corto />
      ))}
    </div>
  );
}
