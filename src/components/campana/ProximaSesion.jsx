import { useState } from 'react';
import { CalendarDays, Check, X } from 'lucide-react';
import { CLAVE_SESION, cuandoEs } from '../../dominio/mesaCampana.js';

// `<input type="datetime-local">` trabaja con la hora local y sin zona.
const aCampo = (fecha) => {
  const d = fecha ? new Date(fecha) : null;
  if (!d || Number.isNaN(d.getTime())) return '';
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
};

// Cuándo se vuelve a jugar. Quien dirige la pone; quien juega dice si va.
export function ProximaSesion({ mesa, voy, onResponder }) {
  const { sesion, dirijo, guardar, quitar } = mesa;
  const [editando, setEditando] = useState(false);
  const [fecha, setFecha] = useState('');
  const [nota, setNota] = useState('');

  const editar = () => {
    setFecha(aCampo(sesion?.fecha));
    setNota(sesion?.nota || '');
    setEditando(true);
  };
  const enviar = async (e) => {
    e.preventDefault();
    const elegida = new Date(fecha);
    if (Number.isNaN(elegida.getTime())) return;
    if (await guardar(CLAVE_SESION, { titulo: 'Próxima sesión', texto: nota.trim(), valor: { fecha: elegida.toISOString() } })) setEditando(false);
  };

  if (!sesion && !dirijo) return null;

  return (
    <section className="cp-caja">
      <h2>Próxima sesión</h2>
      {editando ? (
        <form className="cp-form" onSubmit={enviar}>
          <input type="datetime-local" className="pz-campo" value={fecha} onChange={(e) => setFecha(e.target.value)} required aria-label="Día y hora" />
          <input className="pz-campo" value={nota} onChange={(e) => setNota(e.target.value)} maxLength={200} placeholder="Dónde, qué traer… (opcional)" aria-label="Detalles" />
          <div className="cp-botones">
            <button type="button" className="pz-btn" onClick={() => setEditando(false)}>
              Cancelar
            </button>
            <button type="submit" className="pz-btn es-fuerte" disabled={!fecha}>
              Guardar
            </button>
          </div>
        </form>
      ) : sesion ? (
        <>
          <p className="cp-fecha">
            <CalendarDays aria-hidden="true" /> <span>{cuandoEs(sesion.fecha)}</span>
          </p>
          {sesion.nota && <p className="cp-texto">{sesion.nota}</p>}
          {dirijo ? (
            <div className="cp-botones">
              <button type="button" className="pz-btn" onClick={() => quitar(CLAVE_SESION)}>
                Quitar
              </button>
              <button type="button" className="pz-btn" onClick={editar}>
                Cambiar
              </button>
            </div>
          ) : onResponder ? (
            <div className="cp-botones" role="group" aria-label="¿Vas a ir?">
              <button type="button" className="pz-btn" aria-pressed={voy === true} onClick={() => onResponder(true)}>
                <Check aria-hidden="true" /> Voy
              </button>
              <button type="button" className="pz-btn" aria-pressed={voy === false} onClick={() => onResponder(false)}>
                <X aria-hidden="true" /> No puedo
              </button>
            </div>
          ) : (
            <p className="cp-vacio">Elige tu personaje para decir si vas.</p>
          )}
        </>
      ) : (
        <>
          <p className="cp-vacio">Pon el día y tus jugadores dirán si van.</p>
          <button type="button" className="pz-btn" onClick={editar}>
            <CalendarDays aria-hidden="true" /> Poner fecha
          </button>
        </>
      )}
    </section>
  );
}
