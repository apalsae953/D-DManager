import { useState } from 'react';
import { Check, UserMinus, X } from 'lucide-react';
import { useAvisos } from '../../contexto/ContextoAvisos.jsx';
import { asistenciaDe, PREFIJO_NORMA, PREFIJO_NOTA } from '../../dominio/mesaCampana.js';
import { Charla } from './Charla.jsx';
import { ProximaSesion } from './ProximaSesion.jsx';
import { Tablon } from './Tablon.jsx';
import { TiradasCampana } from './TiradasCampana.jsx';

function Jugadores({ mesa, fichas, palabra, onExpulsar }) {
  const { confirmar, avisar } = useAvisos();
  const { miembros, sabeMiembros, conectados, sesion } = mesa;

  const expulsar = async (m) => {
    const seguro = await confirmar({
      titulo: `¿Sacar a ${m.nombre} de la campaña?`,
      mensaje: 'Su ficha sale con esa persona y no se borra. Podrá volver a entrar si tiene el código.',
      textoConfirmar: 'Sacar',
    });
    if (seguro && (await onExpulsar(m.usuario_id))) avisar.exito(`${m.nombre} ya no está en la campaña.`);
  };

  return (
    <section className="cp-caja">
      <h2>Jugadores</h2>
      {!sabeMiembros ? (
        <p className="cp-vacio">Cargando…</p>
      ) : !miembros.length ? (
        <p className="cp-vacio">Aún no ha entrado nadie. Pulsa «Invitar» y envía el enlace.</p>
      ) : (
        <ul className="cp-jugadores">
          {miembros.map((m) => {
            const suyas = fichas.filter((f) => f.propietario_id === m.usuario_id);
            const voy = asistenciaDe(suyas, sesion);
            const enLinea = conectados.includes(m.usuario_id);
            return (
              <li key={m.usuario_id}>
                <span className={`cp-punto ${enLinea ? 'esta-dentro' : ''}`} title={enLinea ? 'En línea' : 'Desconectado'} />
                <span className="cp-quien">
                  <b>{m.nombre}</b>
                  <small>
                    {enLinea && <span className="sr-only">En línea. </span>}
                    {suyas.length ? suyas.map((f) => f.nombre || 'Sin nombre').join(', ') : `Aún sin ${palabra}`}
                  </small>
                </span>
                {voy !== null && (
                  <span className={`cp-asiste ${voy ? 'es-si' : ''}`}>
                    {voy ? <Check aria-hidden="true" /> : <X aria-hidden="true" />} {voy ? 'Viene' : 'No puede'}
                  </span>
                )}
                <button type="button" className="pz-icono" onClick={() => expulsar(m)} aria-label={`Sacar a ${m.nombre}`} title="Sacar de la campaña">
                  <UserMinus />
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}

// Lo que quien dirige comparte con sus jugadores, y quiénes son.
export function MesaDireccion({ campana, mesa, fichas, palabra, onExpulsarJugador, onGuardarDescripcion }) {
  const [descripcion, setDescripcion] = useState(campana.descripcion || '');
  return (
    <div className="cp-sala">
      <div className="cp-columna">
        {mesa.fallo && <p className="cp-aviso">No se ha podido cargar lo que compartes. Se vuelve a intentar solo.</p>}
        {mesa.usuarioId && <Jugadores mesa={mesa} fichas={fichas} palabra={palabra} onExpulsar={onExpulsarJugador} />}
        <ProximaSesion mesa={mesa} />
        <section className="cp-caja">
          <h2>De qué va la campaña</h2>
          <textarea
            className="pz-campo"
            rows={4}
            maxLength={2000}
            value={descripcion}
            onChange={(e) => {
              setDescripcion(e.target.value);
              onGuardarDescripcion(e.target.value);
            }}
            placeholder="Lo primero que leen tus jugadores al entrar."
            aria-label="Descripción de la campaña"
          />
        </section>
      </div>
      <div className="cp-columna">
        <Charla charla={mesa.charla} />
        <TiradasCampana campanaId={campana.id} />
        <Tablon
          mesa={mesa}
          titulo="Tablón"
          entradas={mesa.tablon}
          prefijo={PREFIJO_NOTA}
          conImagen
          vacio="Mapas, retratos, cartas, pistas… Lo que publiques aquí les llega al momento."
          nueva="Publicar algo"
        />
        <Tablon
          mesa={mesa}
          titulo="Normas de la casa"
          entradas={mesa.normas}
          prefijo={PREFIJO_NORMA}
          vacio="Lo que en tu mesa se juega de otra manera, para que nadie tenga que preguntarlo."
          nueva="Añadir una norma"
        />
      </div>
    </div>
  );
}
