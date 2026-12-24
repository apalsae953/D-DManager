import { useState } from 'react';
import { ArrowRight, Bookmark, Copy, Plus, Trash2, X } from 'lucide-react';
import { useAvisos } from '../../contexto/ContextoAvisos.jsx';
import * as H from '../../dominio/historias.js';
import { ESTADOS_MISION } from '../../dominio/mundo.js';
import { CampoVivo } from '../comunes/CampoVivo.jsx';
import { ICONO_ESCENA } from './piezas.js';

// Todo lo de una escena: qué se lee, qué se guarda quien dirige y a dónde lleva cada
// decisión. Lo que se escribe se guarda solo.
export function EditorEscena({ historia, escenaId, mundo, onCambiar, onElegir }) {
  const { confirmar } = useAvisos();
  const [nueva, setNueva] = useState('');
  const escena = historia.escenas[escenaId];
  const llegadas = H.llegadasA(historia, escenaId);
  const esInicio = historia.inicio === escenaId;
  const cambiar = (cambios) => onCambiar((h) => H.cambiarEscena(h, escenaId, cambios));

  const anadir = (e) => {
    e.preventDefault();
    if (!nueva.trim()) return;
    onCambiar((h) => H.anadirOpcion(h, escenaId, nueva.trim()));
    setNueva('');
  };

  const borrar = async () => {
    const rama = H.ramaDe(historia, escenaId);
    const seguro = await confirmar({
      titulo: `¿Borrar «${H.tituloDe(historia, escenaId)}»?`,
      mensaje: rama.length ? `También se ${rama.length === 1 ? 'borra la escena' : `borran las ${rama.length} escenas`} a las que solo se llega desde aquí.` : 'Las decisiones que llevan a ella se quedan por escribir.',
      textoConfirmar: rama.length ? 'Borrar la rama' : 'Borrar la escena',
    });
    if (!seguro) return;
    onElegir(llegadas[0]?.escena.id || historia.inicio);
    onCambiar((h) => H.borrarEscenas(h, [escenaId, ...rama]));
  };
  const duplicar = () => {
    const copia = H.nuevaEscena({ titulo: `${H.tituloDe(historia, escenaId)} (copia)`, tipo: escena.tipo, texto: escena.texto, notas: escena.notas });
    onCambiar((h) => ({ ...h, escenas: { ...h.escenas, [copia.id]: copia } }));
    onElegir(copia.id);
  };

  return (
    <div className="ht-editor" key={escenaId}>
      {llegadas.length > 0 && (
        <div className="ht-llegadas">
          <span>Se llega desde</span>
          {llegadas.map(({ escena: madre, opcion }) => (
            <button key={opcion.id} type="button" onClick={() => onElegir(madre.id)} title={opcion.texto}>
              {H.tituloDe(historia, madre.id)}
            </button>
          ))}
        </div>
      )}
      <CampoVivo etiqueta="Título de la escena" valor={escena.titulo} onCambiar={(titulo) => cambiar({ titulo })} placeholder={H.tituloDe(historia, escenaId)} maxLength={120} />
      <div className="ht-tipos" role="radiogroup" aria-label="Tipo de escena">
        {Object.entries(H.TIPOS_ESCENA).map(([clave, etiqueta]) => {
          const Icono = ICONO_ESCENA[clave];
          return (
            <button key={clave} type="button" role="radio" aria-checked={escena.tipo === clave} data-tipo={clave} onClick={() => cambiar({ tipo: clave })}>
              <Icono aria-hidden="true" /> {etiqueta}
            </button>
          );
        })}
      </div>
      <CampoVivo etiqueta="Lo que cuentas a los jugadores" valor={escena.texto} onCambiar={(texto) => cambiar({ texto })} filas={4} maxLength={6000} placeholder="Qué ven, qué oyen, quién está ahí…" />
      <CampoVivo etiqueta="Solo para ti" valor={escena.notas} onCambiar={(notas) => cambiar({ notas })} filas={2} maxLength={6000} placeholder="Secretos, tiradas, estadísticas, qué pasa si…" />

      <section className="ht-decisiones">
        <h4>{escena.opciones.length ? '¿Qué pueden decidir?' : 'Divide la historia desde aquí'}</h4>
        <ul>
          {escena.opciones.map((o) => (
            <Decision key={o.id} historia={historia} escenaId={escenaId} opcion={o} mundo={mundo} onCambiar={onCambiar} onElegir={onElegir} />
          ))}
        </ul>
        <form className="cp-linea" onSubmit={anadir}>
          <input className="pz-campo" value={nueva} onChange={(e) => setNueva(e.target.value)} maxLength={200} placeholder={escena.opciones.length ? 'O también pueden…' : 'Aceptar el trato, huir, preguntar…'} aria-label="Nueva decisión" />
          <button type="submit" className="pz-btn" disabled={!nueva.trim()}>
            <Plus aria-hidden="true" /> Añadir decisión
          </button>
        </form>
      </section>

      <div className="cp-botones">
        {!esInicio && (
          <button type="button" className="pz-btn" onClick={() => onCambiar((h) => ({ ...h, inicio: escenaId }))}>
            <Bookmark aria-hidden="true" /> Empezar por aquí
          </button>
        )}
        <button type="button" className="pz-btn" onClick={duplicar}>
          <Copy aria-hidden="true" /> Duplicar
        </button>
        {!esInicio && (
          <button type="button" className="pz-btn" onClick={borrar}>
            <Trash2 aria-hidden="true" /> Borrar
          </button>
        )}
      </div>
      {esInicio && <p className="mu-pista">La historia empieza en esta escena.</p>}
    </div>
  );
}

function Decision({ historia, escenaId, opcion, mundo, onCambiar, onElegir }) {
  const { confirmar } = useAvisos();
  const cambiar = (cambios) => onCambiar((h) => H.cambiarOpcion(h, escenaId, opcion.id, cambios));
  const destino = historia.escenas[opcion.destino] ? opcion.destino : '';
  const otras = H.escenasDe(historia).filter((e) => e.id !== escenaId);

  const elegirDestino = (valor) => {
    if (valor !== 'nueva') {
      cambiar({ destino: valor || null });
      return;
    }
    onCambiar((h) => H.escribirDestino(h, escenaId, opcion.id).historia);
  };
  const quitar = async () => {
    if (!destino || (await confirmar({ titulo: `¿Quitar «${opcion.texto || 'esta decisión'}»?`, mensaje: 'Lo que ya hayas escrito en la escena a la que lleva no se borra.', textoConfirmar: 'Quitar' }))) {
      onCambiar((h) => H.quitarOpcion(h, escenaId, opcion.id));
    }
  };

  return (
    <li className="ht-decision">
      <div className="ht-decision-texto">
        <CampoVivo etiqueta="Decisión" oculta valor={opcion.texto} onCambiar={(texto) => cambiar({ texto })} filas={1} maxLength={200} placeholder="Qué deciden" />
        <button type="button" className="pz-icono" onClick={quitar} aria-label={`Quitar la decisión «${opcion.texto}»`} title="Quitar">
          <X />
        </button>
      </div>
      <div className="ht-destino">
        <label>
          <span>Lleva a</span>
          <select className="pz-campo" value={destino} onChange={(e) => elegirDestino(e.target.value)}>
            <option value="">Aún no lo sé</option>
            <option value="nueva">Una escena nueva</option>
            <optgroup label="Una que ya existe">
              {otras.map((e) => (
                <option key={e.id} value={e.id}>
                  {H.tituloDe(historia, e.id)}
                </option>
              ))}
            </optgroup>
          </select>
        </label>
        {destino && (
          <button type="button" className="pz-btn" onClick={() => onElegir(destino)}>
            Escribirla <ArrowRight aria-hidden="true" />
          </button>
        )}
      </div>
      <details className="ht-mas" open={Boolean(opcion.condicion || opcion.efectos?.length) || undefined}>
        <summary>Condición y consecuencias</summary>
        <CampoVivo etiqueta="Solo si…" ayuda="Lo ves tú al dirigir; los jugadores no." valor={opcion.condicion} onCambiar={(condicion) => cambiar({ condicion })} maxLength={200} placeholder="Llevan la llave de plata" />
        <Consecuencias efectos={opcion.efectos || []} mundo={mundo} onCambiar={(efectos) => cambiar({ efectos })} />
      </details>
    </li>
  );
}

// Lo que cambia solo en el mundo al tomar una decisión.
function Consecuencias({ efectos, mundo, onCambiar }) {
  const { facciones, misiones } = mundo;
  const poner = (i, cambios) => onCambiar(efectos.map((e, j) => (j === i ? { ...e, ...cambios } : e)));
  const nombre = (cosa) => cosa.nombre || cosa.titulo || 'Sin nombre';
  return (
    <div className="ht-efectos">
      {efectos.map((e, i) => (
        <div key={i} className="ht-efecto">
          {e.tipo === 'suceso' ? (
            <CampoVivo etiqueta="Se apunta en la línea temporal" valor={e.texto} onCambiar={(texto) => poner(i, { texto })} maxLength={160} placeholder="El puente quedó destruido" />
          ) : (
            <>
              <label>
                <span>{e.tipo === 'faccion' ? 'La reputación con' : 'La misión'}</span>
                <select className="pz-campo" value={e.ref} onChange={(ev) => poner(i, { ref: ev.target.value })}>
                  {(e.tipo === 'faccion' ? facciones : misiones).map((x) => (
                    <option key={x.id} value={x.id}>
                      {nombre(x)}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                <span>{e.tipo === 'faccion' ? 'cambia' : 'queda'}</span>
                {e.tipo === 'faccion' ? (
                  <select className="pz-campo" value={e.cantidad} onChange={(ev) => poner(i, { cantidad: Number(ev.target.value) })}>
                    {[5, 3, 2, 1, -1, -2, -3, -5].map((n) => (
                      <option key={n} value={n}>
                        {n > 0 ? `+${n}` : `−${-n}`}
                      </option>
                    ))}
                  </select>
                ) : (
                  <select className="pz-campo" value={e.estado} onChange={(ev) => poner(i, { estado: ev.target.value })}>
                    {Object.entries(ESTADOS_MISION).map(([clave, etiqueta]) => (
                      <option key={clave} value={clave}>
                        {etiqueta}
                      </option>
                    ))}
                  </select>
                )}
              </label>
            </>
          )}
          <button type="button" className="pz-icono" onClick={() => onCambiar(efectos.filter((_, j) => j !== i))} aria-label="Quitar esta consecuencia" title="Quitar">
            <X />
          </button>
        </div>
      ))}
      <div className="cp-botones">
        {facciones.length > 0 && (
          <button type="button" className="pz-btn" onClick={() => onCambiar([...efectos, { tipo: 'faccion', ref: facciones[0].id, cantidad: 1 }])}>
            <Plus aria-hidden="true" /> Reputación
          </button>
        )}
        {misiones.length > 0 && (
          <button type="button" className="pz-btn" onClick={() => onCambiar([...efectos, { tipo: 'mision', ref: misiones[0].id, estado: 'activa' }])}>
            <Plus aria-hidden="true" /> Misión
          </button>
        )}
        <button type="button" className="pz-btn" onClick={() => onCambiar([...efectos, { tipo: 'suceso', texto: '' }])}>
          <Plus aria-hidden="true" /> Línea temporal
        </button>
      </div>
      {!facciones.length && !misiones.length && <p className="mu-pista">Si creas misiones o facciones en «Mundo», aquí podrás hacer que una decisión las cambie sola.</p>}
    </div>
  );
}
