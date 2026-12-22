import { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { ArrowLeft, CornerDownLeft, Search } from 'lucide-react';
import { buscar } from '../../dominio/busqueda.js';

// Buscador global. Cada elemento hace una de dos cosas al elegirlo: ejecuta
// `alElegir` (ir a un sitio) o enseña su `detalle` sin salir de aquí, para
// consultar un conjuro en mitad de un combate sin perder la ficha.
export function Buscador({ abierto, ...resto }) {
  return abierto ? createPortal(<Panel {...resto} />, document.body) : null;
}

function Panel({ elementos, iniciales = [], ejemplo, onCerrar }) {
  const [consulta, setConsulta] = useState('');
  const [indice, setIndice] = useState(0);
  const [detalle, setDetalle] = useState(null);
  const campo = useRef(null);
  const lista = useRef(null);
  const previo = useRef(document.activeElement);

  const grupos = useMemo(
    () => (consulta.trim() ? buscar(elementos, consulta) : [{ grupo: 'Ir a', elementos: iniciales, total: iniciales.length }]),
    [elementos, iniciales, consulta]
  );
  const plano = useMemo(() => grupos.flatMap((g) => g.elementos), [grupos]);

  useEffect(() => {
    const volverA = previo.current;
    return () => volverA?.focus?.();
  }, []);
  useEffect(() => {
    if (!detalle) campo.current?.focus();
  }, [detalle]);
  useEffect(() => {
    lista.current?.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: 'nearest' });
  }, [indice, grupos]);

  const elegir = (elemento) => {
    if (!elemento) return;
    if (elemento.detalle) {
      setDetalle(elemento);
      return;
    }
    onCerrar();
    elemento.alElegir();
  };

  const alPulsar = (e) => {
    if (e.key === 'Escape') {
      e.stopPropagation();
      if (detalle) setDetalle(null);
      else onCerrar();
    } else if (!detalle && (e.key === 'ArrowDown' || e.key === 'ArrowUp') && plano.length) {
      e.preventDefault();
      setIndice((i) => (i + (e.key === 'ArrowDown' ? 1 : -1) + plano.length) % plano.length);
    } else if (!detalle && e.key === 'Enter') {
      e.preventDefault();
      elegir(plano[indice]);
    }
  };

  return (
    <div className="buscador-velo" onPointerDown={(e) => e.target === e.currentTarget && onCerrar()} onKeyDown={alPulsar}>
      <div role="dialog" aria-modal="true" aria-label="Buscador" className="buscador">
        {detalle ? (
          <Detalle elemento={detalle} onVolver={() => setDetalle(null)} />
        ) : (
          <>
            <div className="buscador-campo">
              <Search className="h-5 w-5 shrink-0" />
              <input
                ref={campo}
                value={consulta}
                onChange={(e) => {
                  setConsulta(e.target.value);
                  setIndice(0);
                }}
                placeholder={ejemplo}
                role="combobox"
                aria-expanded="true"
                aria-controls="buscador-lista"
                aria-activedescendant={plano[indice] ? `buscador-${plano[indice].id}` : undefined}
                aria-label="Buscar"
                autoComplete="off"
                spellCheck="false"
              />
              <button type="button" onClick={onCerrar} className="buscador-cerrar">
                Cerrar
              </button>
            </div>
            <div ref={lista} id="buscador-lista" role="listbox" aria-label="Resultados" className="buscador-lista">
              {plano.length === 0 && <p className="buscador-vacio">Nada coincide con «{consulta}». Prueba con una sola palabra.</p>}
              {grupos.map((g) => (
                <div key={g.grupo} role="group" aria-label={g.grupo}>
                  {g.elementos.length > 0 && (
                    <p className="buscador-grupo">
                      {g.grupo}
                      {g.total > g.elementos.length && <span>{g.total}</span>}
                    </p>
                  )}
                  {g.elementos.map((elemento) => {
                    const activo = plano[indice]?.id === elemento.id;
                    const { Icono } = elemento;
                    return (
                      <button
                        key={elemento.id}
                        id={`buscador-${elemento.id}`}
                        type="button"
                        role="option"
                        aria-selected={activo}
                        tabIndex={-1}
                        onPointerMove={() => !activo && setIndice(plano.indexOf(elemento))}
                        onClick={() => elegir(elemento)}
                        className="buscador-fila"
                      >
                        {Icono && <Icono className="h-4 w-4 shrink-0" />}
                        <span className="min-w-0 flex-1 texto-entero">{elemento.titulo}</span>
                        {elemento.subtitulo && <span className="buscador-fila-sub">{elemento.subtitulo}</span>}
                        <CornerDownLeft className="buscador-intro h-3.5 w-3.5 shrink-0" />
                      </button>
                    );
                  })}
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}

function Detalle({ elemento, onVolver }) {
  const contenido = useMemo(() => elemento.detalle(), [elemento]);
  const volver = useRef(null);
  useEffect(() => volver.current?.focus(), []);

  return (
    <>
      <div className="buscador-campo">
        <button ref={volver} type="button" onClick={onVolver} aria-label="Volver a los resultados" className="buscador-volver">
          <ArrowLeft className="h-5 w-5" />
        </button>
        <div className="min-w-0 flex-1">
          <h2 className="buscador-titulo">{elemento.titulo}</h2>
          {contenido.original && <p className="buscador-original">{contenido.original}</p>}
        </div>
      </div>
      <div className="buscador-detalle">
        {contenido.datos?.length > 0 && (
          <dl>
            {contenido.datos
              .filter(([, valor]) => valor !== undefined && valor !== null && valor !== '')
              .map(([nombre, valor]) => (
                <div key={nombre}>
                  <dt>{nombre}</dt>
                  <dd>{valor}</dd>
                </div>
              ))}
          </dl>
        )}
        {contenido.texto && <p className="whitespace-pre-line">{contenido.texto}</p>}
        {contenido.secciones?.map((s) => (
          <section key={s.titulo}>
            <h3>{s.titulo}</h3>
            {s.nota && <p className="buscador-original">{s.nota}</p>}
            <p className="whitespace-pre-line">{s.texto}</p>
          </section>
        ))}
      </div>
    </>
  );
}

// Botón de la barra superior que abre el buscador.
export function BotonBuscar({ onClick, className = '' }) {
  return (
    <button type="button" onClick={onClick} aria-label="Buscar" title="Buscar (Ctrl+K)" className={`boton-buscar ${className}`}>
      <Search className="h-4 w-4" />
      <span>Buscar</span>
      <kbd>Ctrl K</kbd>
    </button>
  );
}
