import { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { X, Lock, Unlock } from 'lucide-react';
import { Interruptor } from '../../components/comunes/Interruptor.jsx';
import { GRADO_POR_CLAVE } from '../../datos/jujutsu/grados.js';
import { FiguraSeccion } from './FiguraSeccion.jsx';

// Primitivas visuales compartidas por todo Jujutsu Mode. Se mantienen aquí
// para que las vistas no repitan clases ni cálculos de color por grado.

// -----------------------------------------------------------------------------
// Superficies
// -----------------------------------------------------------------------------

export function Placa({ children, className = '', energia = false, as: Etiqueta = 'div', ...resto }) {
  return (
    <Etiqueta
      className={`jj-placa ${energia ? 'jj-placa-energia' : ''} ${className}`}
      {...resto}
    >
      {children}
    </Etiqueta>
  );
}

// Cabecera de sección con kanji decorativo y línea de energía.
export function CabeceraSeccion({ titulo, kanji, descripcion, acciones, personaje, ladoPersonaje }) {
  return (
    <header className="relative mb-6 overflow-hidden rounded-lg border border-white/[0.06] bg-vacio-400/40 px-4 py-5 sm:px-6">
      <div className="jj-trama-olas pointer-events-none absolute inset-0 opacity-60" />
      {kanji && (
        <span
          aria-hidden="true"
          className="jj-kanji absolute -right-2 -top-5 text-[5.5rem] font-bold text-white/[0.035] sm:text-[7rem]"
        >
          {kanji}
        </span>
      )}
      {personaje && <FiguraSeccion personaje={personaje} lado={ladoPersonaje} />}
      <div className="relative flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <h1 className="jj-titulo text-2xl sm:text-3xl">{titulo}</h1>
          {descripcion && <p className="mt-1 max-w-prose text-sm text-[color:var(--jj-tinta-media)]">{descripcion}</p>}
        </div>
        {acciones && <div className="flex shrink-0 flex-wrap items-center gap-2">{acciones}</div>}
      </div>
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-maldito-500/60 to-transparent" />
    </header>
  );
}

// -----------------------------------------------------------------------------
// Distintivos
// -----------------------------------------------------------------------------

export function InsigniaGrado({ grado, tamano = 'md', mostrarKanji = true }) {
  const datos = GRADO_POR_CLAVE[grado];
  if (!datos) {
    return <span className="jj-chip">Sin graduar</span>;
  }

  const tamanos = {
    sm: 'px-1.5 py-0.5 text-[10px]',
    md: 'px-2 py-0.5 text-[10px]',
    lg: 'px-3 py-1 text-xs',
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded border font-gotica font-bold uppercase tracking-[0.16em] ${tamanos[tamano]}`}
      style={{
        color: datos.color,
        borderColor: `${datos.color}55`,
        backgroundColor: `${datos.color}14`,
      }}
      title={`${datos.nombre} · ${datos.referencia}`}
    >
      {mostrarKanji && <span className="jj-kanji text-[1.1em] leading-none">{datos.kanji}</span>}
      {datos.nombre}
    </span>
  );
}

export function Chip({ children, tono = 'neutro', className = '', ...resto }) {
  const tonos = {
    neutro: '',
    maldito: 'border-maldito-500/45 bg-maldito-500/10 text-maldito-200',
    maldicion: 'border-maldicion-500/45 bg-maldicion-500/10 text-maldicion-200',
    inversa: 'border-inversa-500/45 bg-inversa-500/10 text-inversa-300',
    sello: 'border-sello-500/45 bg-sello-500/10 text-sello-300',
  };
  return (
    <span className={`jj-chip ${tonos[tono] || ''} ${className}`} {...resto}>
      {children}
    </span>
  );
}

// -----------------------------------------------------------------------------
// Estadísticas
// -----------------------------------------------------------------------------

// Bloque numérico con etiqueta, usado en el panel de estadísticas y el dashboard.
export function Estadistica({ etiqueta, valor, sufijo, detalle, Icono, tono = 'neutro', className = '' }) {
  const colores = {
    neutro: 'text-[color:var(--jj-tinta)]',
    maldito: 'text-maldito-300',
    maldicion: 'text-maldicion-300',
    inversa: 'text-inversa-300',
    sello: 'text-sello-300',
  };
  return (
    <Placa className={`px-3 py-2.5 ${className}`}>
      <div className="jj-etiqueta flex items-center gap-1.5">
        {Icono && <Icono className="h-3 w-3" />}
        <span className="texto-entero">{etiqueta}</span>
      </div>
      <div className={`mt-1 font-mincho text-2xl font-bold leading-none ${colores[tono]}`}>
        {valor}
        {sufijo && <span className="ml-1 text-xs font-normal text-[color:var(--jj-tinta-tenue)]">{sufijo}</span>}
      </div>
      {detalle && (
        <p className="mt-1 texto-entero text-[11px] text-[color:var(--jj-tinta-tenue)]" title={detalle}>
          {detalle}
        </p>
      )}
    </Placa>
  );
}

// Equivalente de CampoEditable para Jujutsu: valor calculado + anulación manual.
export function CampoCalculado({ etiqueta, Icono, valorCalculado, anulacion, onCambiar, sufijo, detalle }) {
  const activada = anulacion?.activada ?? false;
  const valorMostrado = activada ? anulacion.valor : valorCalculado;

  return (
    <Placa className="px-3 py-2.5">
      <div className="flex items-center justify-between gap-2">
        <span className="jj-etiqueta flex min-w-0 items-center gap-1.5 tracking-[0.06em] sm:tracking-[0.16em]">
          {Icono && <Icono className="hidden h-3 w-3 shrink-0 sm:block" />}
          <span className="texto-entero">{etiqueta}</span>
        </span>
        <span className="flex shrink-0 items-center gap-1.5">
          {activada ? (
            <Unlock className="hidden h-3 w-3 text-sello-400 sm:block" />
          ) : (
            <Lock className="hidden h-3 w-3 text-[color:var(--jj-tinta-tenue)] sm:block" />
          )}
          <Interruptor
            activado={activada}
            alCambiar={(nuevo) => onCambiar(nuevo, nuevo ? valorCalculado : null)}
          />
        </span>
      </div>
      {activada ? (
        <input
          type="number"
          value={valorMostrado ?? ''}
          onChange={(e) => onCambiar(true, e.target.value === '' ? 0 : Number(e.target.value))}
          aria-label={`${etiqueta} (valor manual)`}
          className="jj-input mt-1 border-sello-500/40 bg-sello-500/10 font-mincho text-2xl font-bold text-sello-300"
        />
      ) : (
        <div className="mt-1 font-mincho text-2xl font-bold leading-none">
          {valorMostrado}
          {sufijo && <span className="ml-1 text-xs font-normal text-[color:var(--jj-tinta-tenue)]">{sufijo}</span>}
        </div>
      )}
      {detalle && (
        <p className="mt-1 texto-entero text-[11px] text-[color:var(--jj-tinta-tenue)]" title={detalle}>
          {detalle}
        </p>
      )}
    </Placa>
  );
}

// -----------------------------------------------------------------------------
// Formulario
// -----------------------------------------------------------------------------

export function Campo({ etiqueta, children, ayuda, className = '', id }) {
  return (
    <label className={`block ${className}`} htmlFor={id}>
      <span className="jj-etiqueta mb-1.5 block">{etiqueta}</span>
      {children}
      {ayuda && <span className="mt-1 block text-[11px] text-[color:var(--jj-tinta-tenue)]">{ayuda}</span>}
    </label>
  );
}

// -----------------------------------------------------------------------------
// Modal
// -----------------------------------------------------------------------------

export function ModalJujutsu({ abierto, alCerrar, titulo, kanji, children, pie, ancho = 'max-w-2xl' }) {
  useEffect(() => {
    if (!abierto) return undefined;
    const alPulsar = (e) => {
      if (e.key === 'Escape') alCerrar?.();
    };
    document.addEventListener('keydown', alPulsar);
    return () => document.removeEventListener('keydown', alPulsar);
  }, [abierto, alCerrar]);

  if (!abierto) return null;

  return createPortal(
    <div
      className="fixed inset-0 z-[200] flex items-end justify-center bg-black/80 p-0 backdrop-blur-sm sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label={titulo}
      onClick={alCerrar}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className={`jj-placa-solida jj-scroll animate-jj-aparecer relative flex max-h-[92dvh] w-full flex-col overflow-hidden rounded-b-none sm:rounded-lg ${ancho}`}
      >
        <header className="relative flex shrink-0 items-center justify-between gap-3 border-b border-white/[0.07] px-4 py-3 sm:px-5">
          {kanji && (
            <span aria-hidden="true" className="jj-kanji absolute right-12 top-0 text-5xl font-bold text-white/[0.04]">
              {kanji}
            </span>
          )}
          <h2 className="jj-titulo relative texto-entero text-lg">{titulo}</h2>
          <button
            type="button"
            onClick={alCerrar}
            aria-label="Cerrar"
            className="relative shrink-0 rounded p-2.5 -m-1 text-[color:var(--jj-tinta-tenue)] transition-colors hover:bg-white/5 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-maldito-500/50 to-transparent" />
        </header>

        <div className="jj-scroll relative min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 py-4 sm:px-5">{children}</div>

        {pie && <footer className="shrink-0 border-t border-white/[0.07] px-4 py-3 sm:px-5">{pie}</footer>}
      </div>
    </div>,
    document.body
  );
}

// -----------------------------------------------------------------------------
// Estados vacíos
// -----------------------------------------------------------------------------

export function EstadoVacio({ titulo, descripcion, kanji = '空', accion }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-white/[0.08] px-6 py-14 text-center">
      <span aria-hidden="true" className="jj-kanji mb-3 text-6xl font-bold text-white/[0.06]">
        {kanji}
      </span>
      <h3 className="jj-titulo text-lg">{titulo}</h3>
      {descripcion && (
        <p className="mt-1.5 max-w-md text-sm text-[color:var(--jj-tinta-tenue)]">{descripcion}</p>
      )}
      {accion && <div className="mt-5">{accion}</div>}
    </div>
  );
}
