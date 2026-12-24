import { useEffect, useMemo, useRef, useState } from 'react';
import { Lock, SendHorizontal, Trash2, Users } from 'lucide-react';
import { useAvisos } from '../../contexto/ContextoAvisos.jsx';
import { conversacionDe, enOrden, LARGO_MENSAJE, TODOS } from '../../dominio/charla.js';
import '../../estilos/charla.css';

const hora = (f) => new Date(f).toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' });
const dia = (f) => {
  const fecha = new Date(f);
  return fecha.toDateString() === new Date().toDateString() ? 'Hoy' : fecha.toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' });
};

// La charla de la campaña: la de toda la mesa y, en privado, la de cada jugador con
// quien dirige. No sale mientras no esté disponible.
export function Charla({ charla }) {
  const { confirmar } = useAvisos();
  const { disponible, mensajes, quienes, nombres, pendientes, enviar, borrar, marcar, mirar, yo, dirijo } = charla;
  const [elegida, setElegida] = useState(TODOS);
  const [texto, setTexto] = useState('');
  const caja = useRef(null);
  const abajo = useRef(true);
  const actual = quienes.some((q) => q.clave === elegida) ? elegida : TODOS;
  const lista = useMemo(() => enOrden(mensajes.filter((m) => conversacionDe(m, yo) === actual)), [mensajes, actual, yo]);
  const ultimo = lista.at(-1);

  useEffect(() => {
    if (!disponible) return undefined;
    mirar(actual);
    return () => mirar(null);
  }, [disponible, actual, mirar]);
  const ultimoAjeno = lista.filter((m) => m.autor !== yo).at(-1)?.fecha;
  useEffect(() => {
    if (ultimoAjeno) marcar(actual, ultimoAjeno);
  }, [ultimoAjeno, actual, marcar]);
  // Sigue el último mensaje, salvo que se esté leyendo más arriba.
  useEffect(() => {
    if (caja.current && (abajo.current || ultimo?.autor === yo)) caja.current.scrollTop = caja.current.scrollHeight;
  }, [ultimo, yo]);

  if (!disponible) return null;
  const cambiar = (clave) => {
    abajo.current = true;
    setElegida(clave);
  };
  const mandar = async (e) => {
    e.preventDefault();
    const escrito = texto;
    if (!escrito.trim()) return;
    setTexto('');
    if (!(await enviar(escrito, actual))) setTexto((t) => t || escrito);
  };
  const quitar = async (mensaje) => {
    if (await confirmar({ titulo: '¿Borrar este mensaje?', mensaje: 'Desaparece para todos.', textoConfirmar: 'Borrar' })) borrar(mensaje);
  };
  const conQuien = quienes.find((q) => q.clave === actual).nombre;

  return (
    <section className="cp-caja ch-charla">
      <h2>Charla</h2>
      {quienes.length > 1 && (
        <div className="ch-quienes" role="radiogroup" aria-label="Con quién">
          {quienes.map(({ clave, nombre }) => (
            <button key={clave} type="button" role="radio" aria-checked={clave === actual} onClick={() => cambiar(clave)}>
              {clave === TODOS ? <Users aria-hidden="true" /> : <Lock aria-hidden="true" />}
              <span>{nombre}</span>
              {pendientes[clave] > 0 && <b aria-label={`${pendientes[clave]} sin leer`}>{pendientes[clave]}</b>}
            </button>
          ))}
        </div>
      )}
      <div
        ref={caja}
        className="ch-mensajes"
        role="log"
        aria-label={`Mensajes: ${conQuien}`}
        tabIndex={0}
        onScroll={(e) => {
          const { scrollHeight, scrollTop, clientHeight } = e.currentTarget;
          abajo.current = scrollHeight - scrollTop - clientHeight < 40;
        }}
      >
        {!lista.length && <p className="cp-vacio">{actual === TODOS ? 'Nadie ha escrito todavía. Lo que se escriba aquí lo lee toda la mesa.' : `Solo lo leéis ${conQuien} y tú.`}</p>}
        {lista.map((m) => (
          <div key={m.id} className={`ch-mensaje ${m.autor === yo ? 'es-mio' : ''} ${m.seguido ? 'es-seguido' : ''}`}>
            {m.abreDia && <p className="ch-dia">{dia(m.fecha)}</p>}
            {!m.seguido && (
              <small>
                {m.autor !== yo && <b>{nombres.get(m.autor) || 'Alguien que ya no está'}</b>} <time dateTime={m.fecha}>{hora(m.fecha)}</time>
              </small>
            )}
            <div>
              <p>{m.texto}</p>
              {(m.autor === yo || dirijo) && (
                <button type="button" onClick={() => quitar(m)} aria-label={`Borrar el mensaje «${m.texto.slice(0, 40)}»`} title="Borrar">
                  <Trash2 />
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
      <form className="ch-escribir" onSubmit={mandar}>
        <textarea
          className="pz-campo"
          rows={1}
          value={texto}
          maxLength={LARGO_MENSAJE}
          placeholder={actual === TODOS ? 'Escribe a la mesa' : 'Escribe en privado'}
          aria-label={actual === TODOS ? 'Mensaje para toda la mesa' : `Mensaje privado para ${conQuien}`}
          enterKeyHint="send"
          onChange={(e) => setTexto(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing && mandar(e)}
        />
        <button type="submit" className="pz-btn es-fuerte" disabled={!texto.trim()} aria-label="Enviar">
          <SendHorizontal aria-hidden="true" />
        </button>
      </form>
    </section>
  );
}
