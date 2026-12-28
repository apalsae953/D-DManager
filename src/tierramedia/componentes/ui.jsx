import { useId, useState } from 'react';
import { ChevronDown, Minus, Pencil, Plus } from 'lucide-react';
import { FotoRetrato } from '../../components/comunes/FotoRetrato.jsx';
import { useRetrato } from '../../contexto/ContextoAjustes.jsx';
import { FRASES } from '../../datos/tierramedia/frases.js';
import { Figura } from '../escenas/Figura.jsx';
import { DE_SECCION } from '../escenas/fotos.js';
import { useFoto } from '../escenas/fotosPropias.js';

// Piezas del modo Tierra Media. Los estilos están en `estilos/tierramedia.css`.

export const conSigno = (n) => (n >= 0 ? `+${n}` : `−${Math.abs(n)}`);
export const enLista = (cosas, nexo = 'y') => (cosas.length > 1 ? `${cosas.slice(0, -1).join(', ')} ${nexo} ${cosas.at(-1)}` : cosas[0] || '');

// El rastro de un viaje en un mapa: separa los apartados.
export function Senda({ className = 'tm-senda' }) {
  return (
    <svg className={className} viewBox="0 0 600 28" preserveAspectRatio="xMidYMid meet" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M-300 20c60-9 90 5 150 0s80-12 150-5 70 10 120 5 60-13 110-9 60 13 120 9 70-14 130-9 70 10 120 6 70-11 120-7 60 9 90 6" strokeDasharray="1 7" />
      <path d="M52 13l9-11 6 7 4-5 8 9M60 3l1 5 3 2" />
      <path d="M196 14v-4m0 0c-5 0-6-4-3-6-1-4 6-5 7-1 4 0 5 6 0 7zM211 15v-3m0 0c-4 0-5-3-2-5 0-3 5-3 5 0 3 1 3 5-1 5z" />
      <path d="M338 12l8-10 5 6 4-4 7 8M352 12l3-3" />
      <path d="M470 15V6h4v2h3V6h4v9m-11 0h11m-6 0v-4h2v4" />
      <path d="M566 14v-4m0 0c-5 0-6-4-3-6-1-4 6-5 7-1 4 0 5 6 0 7z" />
    </svg>
  );
}

export function TituloConSenda({ children, id }) {
  return (
    <div className="tm-senda-con">
      <h2 id={id}>{children}</h2>
      <Senda className="" />
    </div>
  );
}

export function Pagina({ children }) {
  return <div className="tm-pagina">{children}</div>;
}

// Cada sección se abre con una sola figura, a un lado, y el texto al otro.
export function Cabecera({ seccion, titulo, frase = FRASES[seccion], children }) {
  const foto = useFoto(DE_SECCION[seccion]);
  return (
    <>
      <header className="tm-cabecera">
        <Figura foto={foto} className="tm-cabecera-foto" />
        <div className="tm-cabecera-texto">
          <h1>{titulo}</h1>
          {frase && <p className="tm-frase">{frase}</p>}
          {children && <div className="tm-acciones">{children}</div>}
        </div>
      </header>
      <Senda />
    </>
  );
}

export function Placa({ titulo, acciones, children, className = '', as: Etiqueta = 'section', ...resto }) {
  return (
    <Etiqueta className={`tm-placa ${className}`} {...resto}>
      {titulo &&
        (acciones ? (
          <div className="tm-fila es-ancha">
            <h2 className="text-[1.35rem] leading-tight">{titulo}</h2>
            <div className="tm-acciones">{acciones}</div>
          </div>
        ) : (
          <h2>{titulo}</h2>
        ))}
      {children}
    </Etiqueta>
  );
}

export function Chip({ tono = '', Icono, children, ...resto }) {
  return (
    <span className={`tm-chip ${tono && `es-${tono}`}`} {...resto}>
      {Icono && <Icono aria-hidden="true" />}
      {children}
    </span>
  );
}

// El nombre del manual en inglés, siempre pequeño y debajo.
export const Original = ({ children }) => (children ? <span className="tm-original" lang="en">{children}</span> : null);

export function Vacio({ titulo, children, accion }) {
  return (
    <div className="tm-vacio">
      <h3>{titulo}</h3>
      {children && <p>{children}</p>}
      {accion}
    </div>
  );
}

export function Aviso({ Icono, tono = '', children, ...resto }) {
  return (
    <div className={`tm-aviso ${tono && `es-${tono}`}`} {...resto}>
      {Icono && <Icono aria-hidden="true" />}
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  );
}

export function Campo({ etiqueta, ayuda, children, className = '' }) {
  return (
    <label className={`tm-campo ${className}`}>
      <span>{etiqueta}</span>
      {children}
      {ayuda && <small>{ayuda}</small>}
    </label>
  );
}

export function Contador({ valor, etiqueta, onCambiar, minimo = 0, maximo = Infinity, soloLectura, texto }) {
  if (soloLectura) return <b className="tabular-nums">{texto ?? valor}</b>;
  return (
    <span className="tm-contador" role="group" aria-label={etiqueta}>
      <button type="button" aria-label={`Menos: ${etiqueta}`} disabled={valor <= minimo} onClick={() => onCambiar(valor - 1)}>
        <Minus aria-hidden="true" />
      </button>
      <b aria-live="polite">{texto ?? valor}</b>
      <button type="button" aria-label={`Más: ${etiqueta}`} disabled={valor >= maximo} onClick={() => onCambiar(valor + 1)}>
        <Plus aria-hidden="true" />
      </button>
    </span>
  );
}

// Elegir una o varias cosas de una lista corta. `opciones`: [[clave, texto]].
export function Marcas({ opciones, elegidas, onCambiar, maximo = Infinity, etiqueta, deshabilitadas = [] }) {
  const una = maximo === 1;
  const alternar = (clave) => {
    if (elegidas.includes(clave)) onCambiar(elegidas.filter((x) => x !== clave));
    else if (una) onCambiar([clave]);
    else if (elegidas.length < maximo) onCambiar([...elegidas, clave]);
  };
  return (
    <div className="tm-marcas" role="group" aria-label={etiqueta}>
      {opciones.map(([clave, texto]) => (
        <button
          key={clave}
          type="button"
          className="tm-marca-opcion"
          aria-pressed={elegidas.includes(clave)}
          disabled={deshabilitadas.includes(clave) || (!una && !elegidas.includes(clave) && elegidas.length >= maximo)}
          onClick={() => alternar(clave)}
        >
          {texto}
        </button>
      ))}
    </div>
  );
}

// Tarjeta para escoger entre opciones con explicación.
export function Opcion({ activa, titulo, original, texto, extra, emblema, onClick, children }) {
  return (
    <button type="button" className="tm-tarjeta" role="radio" aria-checked={activa} onClick={onClick}>
      <span className={emblema ? 'flex items-center gap-3' : undefined}>
        {emblema}
        <span>
          <b>{titulo}</b>
          {original && <><br /><Original>{original}</Original></>}
        </span>
      </span>
      {texto && <p>{texto}</p>}
      {extra && <span className="tm-fila">{extra}</span>}
      {children}
    </button>
  );
}

// Algo que se despliega para leerlo entero.
export function Desplegable({ titulo, original, extra, children, abierto = false }) {
  return (
    <details className="tm-rasgo" open={abierto || undefined}>
      <summary>
        <span className="tm-rasgo-nombre">
          <b>{titulo}</b>
          <Original>{original}</Original>
        </span>
        {extra}
        <ChevronDown aria-hidden="true" />
      </summary>
      <div>{children}</div>
    </details>
  );
}

export function Retrato({ de, grande, className = '' }) {
  const ver = useRetrato();
  return <span className={`tm-retrato ${grande ? 'es-grande' : ''} ${className}`}>{ver(de.avatar) ? <FotoRetrato de={de} /> : (de.nombre || '?').trim().charAt(0).toUpperCase()}</span>;
}

// Una cifra calculada que se puede fijar a mano. Vacía vuelve al cálculo.
export function CifraFijable({ etiqueta, valor, prefijo = '', detalle, anulacion, onFijar, onTirar }) {
  const [editando, setEditando] = useState(false);
  const id = useId();
  const fijada = Boolean(anulacion?.activada);
  const Caja = onTirar && !editando ? 'button' : 'div';
  const guardar = (e) => {
    const texto = e.target.value.trim();
    onFijar(texto !== '' && Number.isFinite(Number(texto)), texto === '' ? null : Number(texto));
    setEditando(false);
  };
  return (
    <div className="relative grid">
      <Caja {...(Caja === 'button' ? { type: 'button', onClick: onTirar } : {})} className={`tm-cifra ${fijada ? 'es-fijada' : ''}`} title={detalle}>
        {editando ? (
          <input id={id} type="number" defaultValue={fijada ? anulacion.valor : ''} placeholder={String(valor)} autoFocus onBlur={guardar} onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()} aria-label={`${etiqueta}: vacío para calcularlo`} />
        ) : (
          <strong>{prefijo === '+' ? conSigno(valor) : valor}</strong>
        )}
        <span>{etiqueta}</span>
        {fijada && <small>fijada a mano</small>}
      </Caja>
      {onFijar && !editando && (
        <button type="button" className="tm-lapiz absolute right-0.5 top-0.5 grid h-7 w-7 place-items-center rounded-full opacity-60 hover:opacity-100" onClick={() => setEditando(true)} aria-label={`Fijar a mano: ${etiqueta}`}>
          <Pencil className="h-3 w-3" aria-hidden="true" />
        </button>
      )}
    </div>
  );
}

// Una vela por punto de Comunidad.
export function Velas({ maximo, quedan }) {
  return (
    <span className="tm-velas" role="img" aria-label={`Quedan ${quedan} de ${maximo} puntos de Comunidad`}>
      {Array.from({ length: maximo }, (_, i) => (
        <span key={i} className={`tm-vela ${i < quedan ? '' : 'es-apagada'}`}>
          <svg viewBox="0 0 20 34" aria-hidden="true">
            <rect x="6" y="17" width="8" height="16" rx="1.5" fill="#d9cba6" opacity={i < quedan ? 1 : 0.35} />
            <path d="M10 17v-3" stroke="currentColor" strokeWidth="1.4" />
            <path className="tm-llama" d="M10 15c-4 0-5-3.5-3.5-6.5C7.7 6 9.5 5 10 1c2.5 3.5 4.5 5.5 4.5 9 0 3-2 5-4.5 5z" fill="currentColor" />
            <path className="tm-llama" d="M10 14.5c-2 0-2.6-1.8-1.8-3.4.7-1.3 1.5-1.9 1.8-3.6 1.2 1.7 2 2.8 2 4.5s-1 2.5-2 2.5z" fill="#ffe3a3" />
          </svg>
        </span>
      ))}
    </span>
  );
}

// La luna que se va tapando a medida que pesa la Sombra.
export function Luna({ parte, className = 'tm-luna' }) {
  const id = useId();
  return (
    <svg className={className} viewBox="0 0 60 60" aria-hidden="true">
      <defs>
        <clipPath id={id}>
          <circle cx="30" cy="30" r="25" />
        </clipPath>
      </defs>
      <circle cx="30" cy="30" r="28" fill="none" stroke="currentColor" strokeOpacity="0.35" />
      <circle cx="30" cy="30" r="25" fill="#cdd6d6" />
      <g clipPath={`url(#${id})`}>
        <g fill="#aeb9bb">
          <circle cx="21" cy="22" r="5" />
          <circle cx="37" cy="37" r="7" />
          <circle cx="39" cy="18" r="3" />
          <circle cx="20" cy="41" r="3" />
        </g>
        <circle className="tm-luna-tapa" cx="30" cy="30" r="26" fill="#241216" style={{ transform: `translateX(${Math.round((1 - Math.min(1, parte)) * 54)}px)` }} />
      </g>
    </svg>
  );
}
