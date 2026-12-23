import { useState } from 'react';
import { ArrowLeft, Check, Copy, Crown, LogOut, Share2, UserPlus, UserRound } from 'lucide-react';
import { useAvisos } from '../../contexto/ContextoAvisos.jsx';
import { enlaceInvitacion } from '../../servicios/invitacion.js';
import { Ventana } from '../comunes/Ventana.jsx';

function Copiable({ titulo, texto, children }) {
  const { avisar } = useAvisos();
  const [copiado, setCopiado] = useState(false);
  const copiar = async () => {
    try {
      await navigator.clipboard.writeText(texto);
      setCopiado(true);
      setTimeout(() => setCopiado(false), 1800);
    } catch {
      avisar.aviso('Tu navegador no deja copiar. Selecciónalo y cópialo a mano.');
    }
  };
  return (
    <div className="cp-copiable">
      <span>{titulo}</span>
      <div>
        <output>{children || texto}</output>
        <button type="button" className="pz-btn" onClick={copiar}>
          {copiado ? <Check aria-hidden="true" /> : <Copy aria-hidden="true" />} {copiado ? 'Copiado' : 'Copiar'}
        </button>
      </div>
    </div>
  );
}

function Invitacion({ campana, sistema, onCerrar }) {
  const enlace = enlaceInvitacion(campana.codigo_invitacion, sistema);
  const compartir = () => navigator.share({ title: campana.nombre, text: `Únete a mi campaña «${campana.nombre}»`, url: enlace }).catch(() => {});
  return (
    <Ventana titulo="Invitar a la campaña" onCerrar={onCerrar}>
      <p className="cp-vacio">Quien abra el enlace entra directamente. Si no tiene cuenta, primero se la crea.</p>
      <Copiable titulo="Enlace" texto={enlace} />
      <Copiable titulo="O el código, para escribirlo en Campañas" texto={campana.codigo_invitacion}>
        <b className="cp-codigo">{campana.codigo_invitacion}</b>
      </Copiable>
      {navigator.share && (
        <button type="button" className="pz-btn es-fuerte w-full" onClick={compartir}>
          <Share2 aria-hidden="true" /> Enviar el enlace
        </button>
      )}
    </Ventana>
  );
}

// Nombre de la campaña abierta, quién la dirige y las acciones que valen para todo
// lo de dentro.
export function CabeceraCampana({ campana, mesa, sistema, jugando, onVerComoJugador, onVolver, onAbandonar }) {
  const { confirmar } = useAvisos();
  const [invitando, setInvitando] = useState(false);
  const enLinea = mesa.conectados.filter((id) => id !== mesa.usuarioId).length;

  const abandonar = async () => {
    const seguro = await confirmar({ titulo: `¿Abandonar «${campana.nombre}»?`, mensaje: 'Tu personaje sale de la campaña, pero no se borra. Para volver necesitarás el código.', textoConfirmar: 'Abandonar' });
    if (seguro) onAbandonar(campana.id);
  };

  return (
    <header className="cp-cabecera">
      <button type="button" className="cp-volver" onClick={onVolver}>
        <ArrowLeft aria-hidden="true" /> Campañas
      </button>
      <div className="cp-titulo">
        <div>
          <h1>{campana.nombre}</h1>
          <p>
            {jugando ? 'Así la ven tus jugadores.' : mesa.dirijo ? 'Diriges esta campaña.' : mesa.master ? `Dirige ${mesa.master}.` : ''}
            {mesa.usuarioId && enLinea > 0 && <span className="cp-enlinea">{enLinea === 1 ? 'Otra persona conectada' : `Otras ${enLinea} personas conectadas`}</span>}
          </p>
        </div>
        {mesa.dirijo ? (
          <div className="cp-botones">
            {(jugando || onVerComoJugador) && (
              <button type="button" className={`pz-btn ${jugando ? 'es-fuerte' : ''}`} onClick={() => onVerComoJugador(!jugando)}>
                {jugando ? <Crown aria-hidden="true" /> : <UserRound aria-hidden="true" />} {jugando ? 'Volver a dirigir' : 'Ver como jugador'}
              </button>
            )}
            {mesa.usuarioId && !jugando && (
              <button type="button" className="pz-btn es-fuerte" onClick={() => setInvitando(true)}>
                <UserPlus aria-hidden="true" /> Invitar
              </button>
            )}
          </div>
        ) : (
          <button type="button" className="pz-btn" onClick={abandonar}>
            <LogOut aria-hidden="true" /> Abandonar
          </button>
        )}
      </div>
      {invitando && <Invitacion campana={campana} sistema={sistema} onCerrar={() => setInvitando(false)} />}
    </header>
  );
}
