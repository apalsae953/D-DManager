import { useState } from 'react';
import { ChevronDown, Dices, Lock, Minus, Pencil, Plus, RotateCcw, Swords, Trash2, Zap } from 'lucide-react';
import { useAvisos } from '../../../contexto/ContextoAvisos.jsx';
import { useTiradasFicha } from '../../../hooks/useTiradasFicha.js';
import { ESTADOS_RASGO, TIPOS_RASGO, dadosConNumeros, leerCoste, usosMaximos } from '../../motor/propias.js';
import '../../../estilos/taller.css';

const conSigno = (v) => (v >= 0 ? `+${v}` : `${v}`);

// Un rasgo de técnica, de clase o de dote: lo que hace y los botones para usarlo.
// `juego` es { hechicero, derivado, usarRasgo, actualizarCampo }; con `soloVer` no
// se gasta ni se tira.
export function Rasgo({ rasgo, juego, soloVer = false, bloqueado = false, etiqueta, onEditar, onEliminar }) {
  const [abierto, setAbierto] = useState(false);
  const [cuanta, setCuanta] = useState(null); // EM elegida en los costes sin cifra fija
  const { avisar } = useAvisos();

  const { hechicero, derivado } = juego;
  const apartado = rasgo.estado === 'apartado';
  const coste = leerCoste(rasgo.costeCE);
  const maximo = usosMaximos(rasgo, derivado);
  const gastados = soloVer ? 0 : Math.min(maximo, hechicero.usos_rasgos?.[rasgo.id] || 0);
  const parado = soloVer || bloqueado || apartado;
  const estado = ESTADOS_RASGO.find((e) => e.clave === rasgo.estado);
  const tipo = TIPOS_RASGO.find((t) => t.clave === rasgo.tipo);
  const seUsa = !parado && (coste || maximo > 0);
  const disponible = derivado.energiaMaldita.actual + derivado.energiaMaldita.temporal;

  const usar = (em) => {
    if (maximo && gastados >= maximo) return;
    if (em > disponible) {
      avisar.aviso(`«${rasgo.nombre}» cuesta ${em} EM y te quedan ${disponible}.`, { titulo: 'No te llega la energía' });
      return;
    }
    juego.usarRasgo(maximo ? rasgo.id : null, em);
    setCuanta(null);
    setAbierto(true);
    const quedan = maximo - gastados - 1;
    avisar.exito(
      [em ? `Gastas ${em} EM y te quedan ${disponible - em}.` : '', maximo ? (quedan ? `Le ${quedan === 1 ? 'queda 1 uso' : `quedan ${quedan} usos`}.` : 'Era su último uso.') : ''].filter(Boolean).join(' '),
      { titulo: rasgo.nombre }
    );
  };

  return (
    <article className="tl-rasgo" data-estado={rasgo.estado} data-bloqueado={bloqueado || undefined}>
      <div className="tl-fila">
        <button type="button" className="tl-abrir" aria-expanded={abierto} onClick={() => setAbierto(!abierto)}>
          <ChevronDown aria-hidden="true" className="tl-flecha" />
          <span className="tl-titular">
            <span className="tl-nombre">
              {rasgo.nombre || 'Sin nombre'}
              {bloqueado && <Lock aria-label="Aún no lo tienes" />}
              {rasgo.estado !== 'activo' && <em>{estado.etiqueta}</em>}
              {etiqueta && <em>{etiqueta}</em>}
            </span>
            {rasgo.original && <span className="tl-original">{rasgo.original}</span>}
            <span className="tl-datos">
              {rasgo.costeCE && <b>{rasgo.costeCE} EM</b>}
              {rasgo.accion && <span>{rasgo.accion}</span>}
              {rasgo.alcance && <span>{rasgo.alcance}</span>}
              {rasgo.duracion && <span>{rasgo.duracion}</span>}
              {maximo > 0 && (
                <span>
                  {maximo - gastados} de {maximo} {maximo === 1 ? 'uso' : 'usos'}
                </span>
              )}
              {tipo && !['lapse', 'otra'].includes(tipo.clave) && <span>{tipo.etiqueta}</span>}
            </span>
          </span>
        </button>
        {seUsa && (
          <button
            type="button"
            className="jj-btn-primario tl-usar"
            disabled={maximo > 0 && gastados >= maximo}
            aria-label={`Usar ${rasgo.nombre}`}
            onClick={() => (coste?.variable ? setCuanta(cuanta === null ? Math.max(1, coste.minimo) : null) : usar(coste?.fijo || 0))}
          >
            <Zap aria-hidden="true" /> {maximo > 0 && gastados >= maximo ? 'Gastado' : 'Usar'}
          </button>
        )}
      </div>

      {cuanta !== null && (
        <div className="tl-cuanta" role="group" aria-label={`Energía para ${rasgo.nombre}`}>
          <span>¿Cuánta energía gastas?</span>
          <button type="button" className="jj-btn" aria-label="Menos EM" disabled={cuanta <= 1} onClick={() => setCuanta(cuanta - 1)}>
            <Minus aria-hidden="true" />
          </button>
          <output>{cuanta}</output>
          <button type="button" className="jj-btn" aria-label="Más EM" disabled={cuanta >= disponible} onClick={() => setCuanta(cuanta + 1)}>
            <Plus aria-hidden="true" />
          </button>
          <button type="button" className="jj-btn-primario" onClick={() => usar(cuanta)}>
            Gastar {cuanta} EM
          </button>
        </div>
      )}

      {abierto && (
        <div className="tl-cuerpo">
          {rasgo.texto && <p className="tl-texto">{rasgo.texto}</p>}
          <Tiradas de={rasgo} juego={juego} titulo={rasgo.nombre} parado={parado} />

          {rasgo.opciones.length > 0 && (
            <ul className="tl-opciones">
              {rasgo.opciones.map((o) => {
                const lejos = Boolean(o.nivel && o.nivel > hechicero.nivel);
                return (
                  <li key={o.id} data-bloqueado={lejos || undefined}>
                    <h5>
                      {o.nombre || 'Sin nombre'}
                      {o.nivel && <small>Nivel {o.nivel}</small>}
                    </h5>
                    {o.texto && <p className="tl-texto">{o.texto}</p>}
                    <Tiradas de={o} juego={juego} titulo={o.nombre} parado={parado || lejos} />
                  </li>
                );
              })}
            </ul>
          )}

          {rasgo.nota && (
            <p className="tl-nota">
              <b>Nota:</b> {rasgo.nota}
            </p>
          )}

          {(onEditar || onEliminar || gastados > 0) && (
            <div className="tl-pie">
              {gastados > 0 && (
                <button type="button" className="jj-btn" onClick={() => juego.actualizarCampo('usos_rasgos', { ...hechicero.usos_rasgos, [rasgo.id]: gastados - 1 })}>
                  <RotateCcw aria-hidden="true" /> Recuperar un uso
                </button>
              )}
              {onEditar && (
                <button type="button" className="jj-btn" onClick={onEditar}>
                  <Pencil aria-hidden="true" /> Editar
                </button>
              )}
              {onEliminar && (
                <button type="button" className="jj-btn" onClick={onEliminar}>
                  <Trash2 aria-hidden="true" /> Borrar
                </button>
              )}
            </div>
          )}
        </div>
      )}
    </article>
  );
}

// Ataque, salvación y dados de un rasgo o de una de sus opciones.
function Tiradas({ de, juego, titulo, parado }) {
  const { ataque, tirarDados } = useTiradasFicha(juego.hechicero);
  if (!de.ataque && !de.salvaciones.length && !de.dados) return null;
  const em = juego.derivado.energiaMaldita;
  const notacion = dadosConNumeros(de.dados, juego.hechicero, juego.derivado);
  const visible = [notacion || de.dados, de.tipoDados].filter(Boolean).join(' ');

  return (
    <div className="tl-tiradas">
      {de.salvaciones.length > 0 && (
        <span>
          Salvación de <b>{de.salvaciones.map((s) => s.toUpperCase()).join(' o ')}</b>
          {em.disponible && (
            <>
              , CD <b>{em.cd.valor}</b>
            </>
          )}
        </span>
      )}
      {de.ataque &&
        (!parado ? (
          <button type="button" className="jj-btn" onClick={() => ataque({ nombre: titulo, bono: em.ataque, danio: notacion })}>
            <Swords aria-hidden="true" /> Atacar {conSigno(em.ataque)}
          </button>
        ) : (
          <span>Tirada de ataque de técnica</span>
        ))}
      {de.dados &&
        (notacion && !parado ? (
          <button type="button" className="jj-btn" onClick={() => tirarDados({ titulo, notacion })}>
            <Dices aria-hidden="true" /> {visible}
          </button>
        ) : (
          <b>{visible}</b>
        ))}
    </div>
  );
}
