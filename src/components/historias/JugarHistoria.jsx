import { Eye, EyeOff, Play, RotateCcw, Undo2 } from 'lucide-react';
import { useAvisos } from '../../contexto/ContextoAvisos.jsx';
import * as H from '../../dominio/historias.js';
import { cambiarHistoria, decidir, desandar, ESTADOS_MISION } from '../../dominio/mundo.js';
import { ICONO_ESCENA } from './piezas.js';

// Qué cambia sola una decisión, dicho en pocas palabras.
function resumenEfectos(efectos = [], mundo) {
  return efectos.flatMap((e) => {
    if (e.tipo === 'suceso') return e.texto ? [`Se apunta: ${e.texto}`] : [];
    const cosa = (e.tipo === 'faccion' ? mundo.facciones : mundo.misiones).find((x) => x.id === e.ref);
    if (!cosa) return [];
    return [e.tipo === 'faccion' ? `${cosa.nombre || 'Facción'} ${e.cantidad > 0 ? `+${e.cantidad}` : `−${-e.cantidad}`}` : `${cosa.titulo || 'Misión'}: ${ESTADOS_MISION[e.estado].toLowerCase()}`];
  });
}

// La historia en marcha: la escena de ahora, lo que se lee, lo que solo sabe quien
// dirige y las decisiones para seguir por una rama u otra.
export function JugarHistoria({ historia, mundo, cambiar, fichas, onEscribir, compacta = false }) {
  const { confirmar } = useAvisos();
  const { id, actual, enPantalla } = historia;
  const escena = historia.escenas[actual];
  const cambiarEsta = (cambio) => cambiar((m) => cambiarHistoria(m, id, cambio));

  if (!escena) {
    return (
      <div className="ht-empezar">
        <p className="cp-vacio">Al dirigir vas escena a escena: lees lo que toca, ves tus notas y eliges qué han decidido. La historia sigue sola por esa rama.</p>
        <button type="button" className="pz-btn es-fuerte" onClick={() => cambiarEsta(H.empezar)}>
          <Play aria-hidden="true" /> Empezar la historia
        </button>
      </div>
    );
  }

  const Icono = ICONO_ESCENA[escena.tipo] || ICONO_ESCENA.escena;
  const votos = H.votosDe(fichas, actual);
  const camino = H.caminoDe(historia);
  const laVen = enPantalla === actual;
  const enseñar = (valor) => cambiarEsta((h) => ({ ...h, enPantalla: valor }));
  const reiniciar = async () => {
    if (await confirmar({ titulo: '¿Empezar la historia otra vez?', mensaje: 'Se vuelve al comienzo y se olvida el camino. Lo que hayan cambiado las decisiones en tu mundo se queda como está.', textoConfirmar: 'Volver al comienzo' })) cambiarEsta(H.empezar);
  };

  return (
    <div className={`ht-jugar ${compacta ? 'es-compacta' : ''}`}>
      <article className="ht-escena" data-tipo={escena.tipo} key={actual}>
        <header>
          <Icono aria-hidden="true" />
          <div>
            <h3>{H.tituloDe(historia, actual)}</h3>
            <small>{H.TIPOS_ESCENA[escena.tipo]}</small>
          </div>
        </header>
        {escena.texto ? <p className="ht-leer">{escena.texto}</p> : <p className="cp-vacio">Esta escena aún no tiene texto para leer.</p>}
        {escena.notas && (
          <div className="ht-secreto">
            <b>Solo para ti</b>
            <p>{escena.notas}</p>
          </div>
        )}
      </article>

      <div className="ht-ensenar">
        <p role="status">
          {laVen ? <Eye aria-hidden="true" /> : <EyeOff aria-hidden="true" />}
          {laVen ? 'Los jugadores están viendo esta escena.' : enPantalla ? `Los jugadores siguen viendo «${H.tituloDe(historia, enPantalla)}».` : 'Los jugadores no ven la historia.'}
        </p>
        <div className="cp-botones">
          {!laVen && (
            <button type="button" className="pz-btn es-fuerte" onClick={() => enseñar(actual)}>
              Enseñar esta escena
            </button>
          )}
          {enPantalla && (
            <button type="button" className="pz-btn" onClick={() => enseñar(null)}>
              Dejar de enseñar
            </button>
          )}
        </div>
        {!compacta && (
          <div className="ht-ajustes">
            <label>
              <input type="checkbox" checked={historia.seguir} onChange={(e) => cambiarEsta((h) => ({ ...h, seguir: e.target.checked }))} /> Enseñar cada escena al llegar a ella
            </label>
            <label>
              <input type="checkbox" checked={historia.votar} onChange={(e) => cambiarEsta((h) => ({ ...h, votar: e.target.checked }))} /> Que los jugadores voten qué hacer
            </label>
          </div>
        )}
      </div>

      {escena.opciones.length > 0 ? (
        <section className="ht-elegir">
          <h4>¿Qué deciden?</h4>
          <ul>
            {escena.opciones.map((o) => {
              const lleva = historia.escenas[o.destino];
              const efectos = resumenEfectos(o.efectos, mundo);
              const quienes = votos[o.id] || [];
              return (
                <li key={o.id}>
                  <button type="button" disabled={!lleva} onClick={() => cambiar((m) => decidir(m, id, o.id))}>
                    <b>{o.texto || 'Decisión sin escribir'}</b>
                    {o.condicion && <span>Solo si: {o.condicion}</span>}
                    {efectos.length > 0 && <span>{efectos.join('. ')}</span>}
                    {quienes.length > 0 && (
                      <span className="ht-votos">
                        {quienes.length === 1 ? '1 voto' : `${quienes.length} votos`}: {quienes.join(', ')}
                      </span>
                    )}
                    {!lleva && <span>Aún no lleva a ninguna escena.</span>}
                  </button>
                </li>
              );
            })}
          </ul>
        </section>
      ) : (
        <p className="ht-fin">{escena.tipo === 'final' ? 'Aquí termina esta rama de la historia.' : 'De esta escena aún no sale ninguna decisión.'}</p>
      )}

      <div className="ht-mandos">
        <button type="button" className="pz-btn" onClick={() => cambiar((m) => desandar(m, id))}>
          <Undo2 aria-hidden="true" /> {camino.length ? 'Volver atrás' : 'Dejar de dirigir'}
        </button>
        <label>
          <span className="sr-only">Saltar a otra escena</span>
          <select className="pz-campo" value="" onChange={(e) => e.target.value && cambiarEsta((h) => H.saltarA(h, e.target.value))}>
            <option value="">Saltar a otra escena…</option>
            {H.escenasDe(historia)
              .filter((e) => e.id !== actual)
              .map((e) => (
                <option key={e.id} value={e.id}>
                  {H.tituloDe(historia, e.id)}
                </option>
              ))}
          </select>
        </label>
        {onEscribir && (
          <button type="button" className="pz-btn" onClick={() => onEscribir(actual)}>
            Cambiar esta escena
          </button>
        )}
        {!compacta && camino.length > 0 && (
          <button type="button" className="pz-btn" onClick={reiniciar}>
            <RotateCcw aria-hidden="true" /> Empezar otra vez
          </button>
        )}
      </div>

      {!compacta && camino.length > 0 && (
        <section className="ht-camino">
          <h4>El camino hasta aquí</h4>
          <ol>
            {camino.map((p, i) => (
              <li key={i}>
                <b>{p.titulo}</b>
                {p.decision ? <span>{p.decision}</span> : <span>Saltasteis a otra escena</span>}
              </li>
            ))}
          </ol>
        </section>
      )}
    </div>
  );
}
