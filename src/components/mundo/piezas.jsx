import { useState } from 'react';
import { ArrowDown, ArrowUp, ChevronDown, Eye, EyeOff, Trash2 } from 'lucide-react';
import { useAvisos } from '../../contexto/ContextoAvisos.jsx';

export function BotonPublico({ publica, onCambiar, que }) {
  return (
    <button type="button" className={`pz-icono mu-ojo ${publica ? 'es-visto' : ''}`} aria-pressed={publica} onClick={() => onCambiar(!publica)} aria-label={`${que}: ${publica ? 'los jugadores lo ven' : 'solo lo ves tú'}`} title={publica ? 'Los jugadores lo ven. Pulsa para ocultarlo' : 'Solo lo ves tú. Pulsa para enseñarlo'}>
      {publica ? <Eye /> : <EyeOff />}
    </button>
  );
}

// Una cosa del mundo: su cabecera siempre a la vista y, al abrirla, sus campos.
export function Entrada({ abierta, onAbrir, titulo, detalle, tono, acciones, children }) {
  return (
    <li className={`mu-entrada ${abierta ? 'esta-abierta' : ''} ${tono || ''}`}>
      <div className="mu-entrada-cabeza">
        <button type="button" className="mu-abrir" aria-expanded={abierta} onClick={onAbrir}>
          <ChevronDown aria-hidden="true" />
          <span>
            <b>{titulo}</b>
            {detalle && <small>{detalle}</small>}
          </span>
        </button>
        {acciones}
      </div>
      {abierta && <div className="mu-entrada-cuerpo">{children}</div>}
    </li>
  );
}

export function PieEntrada({ nombre, onMover, onBorrar, children }) {
  const { confirmar } = useAvisos();
  return (
    <div className="cp-botones">
      {children}
      {onMover && (
        <>
          <button type="button" className="pz-icono" onClick={() => onMover(-1)} aria-label="Subir" title="Subir">
            <ArrowUp />
          </button>
          <button type="button" className="pz-icono" onClick={() => onMover(1)} aria-label="Bajar" title="Bajar">
            <ArrowDown />
          </button>
        </>
      )}
      <button
        type="button"
        className="pz-btn"
        onClick={async () => {
          if (await confirmar({ titulo: `¿Borrar «${nombre}»?`, mensaje: 'Si los jugadores lo veían, también se les quita.', textoConfirmar: 'Borrar' })) onBorrar();
        }}
      >
        <Trash2 aria-hidden="true" /> Borrar
      </button>
    </div>
  );
}

// Qué entrada está abierta. Lo recién creado se abre solo.
export function useAbierta() {
  const [abierta, setAbierta] = useState(null);
  return [abierta, (id) => setAbierta((a) => (a === id ? null : id)), setAbierta];
}
