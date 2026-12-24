import { useEffect, useMemo, useRef, useState } from 'react';
import { CornerDownRight, Eye, Maximize, Minus, Plus } from 'lucide-react';
import { colocarArbol, huellasDe, TIPOS_ESCENA, tituloDe } from '../../dominio/historias.js';
import { ICONO_ESCENA } from './piezas.js';

const MINIMO = 0.5;
const MAXIMO = 1.4;
const acotar = (z) => Math.min(MAXIMO, Math.max(MINIMO, z));

// El árbol dibujado: cada caja es una escena y encima lleva la decisión que conduce a
// ella. Todo está en «em», así el zoom es solo el tamaño de la letra y se ve nítido. Se
// mueve arrastrando con el ratón o con el dedo.
export function ArbolHistoria({ historia, elegida, onElegir, onEscribirDestino }) {
  const { nodos, lineas, ancho, alto } = useMemo(() => colocarArbol(historia), [historia]);
  const huellas = useMemo(() => huellasDe(historia), [historia]);
  const lienzo = useRef(null);
  const [zoom, setZoom] = useState(1);
  const arrastre = useRef(null);

  const cabe = () => {
    const el = lienzo.current;
    const letra = parseFloat(getComputedStyle(document.documentElement).fontSize);
    return acotar(Math.min(1, (el.clientWidth - 24) / (ancho * letra)));
  };
  // Al abrir una historia se ajusta al sitio que hay, sin bajar de lo legible.
  useEffect(() => {
    setZoom(Math.max(0.95, cabe()));
  }, [historia.id]);
  // La escena elegida, siempre a la vista dentro del dibujo: en el centro al abrirlo o
  // cambiar de tamaño, y moviendo lo justo al elegir otra. Sin ninguna elegida se abre
  // por donde va la partida, o por la primera, que es la última que se dibuja.
  const visto = useRef(null);
  useEffect(() => {
    const el = lienzo.current;
    const marcada = el.querySelector('[aria-current="true"]');
    const vista = `${historia.id} ${zoom}`;
    const caja = marcada || (visto.current !== vista && (el.querySelector('.es-actual') || el.querySelector('.ht-nodo:last-child .ht-caja')));
    if (!caja) return;
    const [a, b] = [caja.getBoundingClientRect(), el.getBoundingClientRect()];
    if (visto.current !== vista) {
      visto.current = vista;
      el.scrollBy({ left: a.left - b.left - Math.max(12, (b.width - a.width) / 8), top: a.top + a.height / 2 - b.top - b.height / 2 });
      return;
    }
    const correr = (ini, fin, iniB, finB) => (ini < iniB + 12 ? ini - iniB - 24 : fin > finB - 12 ? fin - finB + 24 : 0);
    el.scrollBy({ left: correr(a.left, a.right, b.left, b.right), top: correr(a.top, a.bottom, b.top, b.bottom), behavior: 'smooth' });
  }, [elegida, zoom, historia.id]);

  const alPulsar = (e) => {
    if (e.pointerType !== 'mouse' || e.button !== 0) return;
    const el = lienzo.current;
    arrastre.current = { x: e.clientX, y: e.clientY, left: el.scrollLeft, top: el.scrollTop, movido: false };
  };
  const alMover = (e) => {
    const a = arrastre.current;
    if (!a || !(e.buttons & 1)) return;
    const [dx, dy] = [e.clientX - a.x, e.clientY - a.y];
    if (!a.movido && Math.hypot(dx, dy) < 5) return;
    a.movido = true;
    lienzo.current.scrollTo({ left: a.left - dx, top: a.top - dy });
  };
  // Soltar tras arrastrar no elige la escena que haya debajo.
  const alSoltarClic = (e) => {
    if (!arrastre.current?.movido) return;
    e.stopPropagation();
    e.preventDefault();
    arrastre.current = null;
  };

  return (
    <div className="ht-arbol">
      <div className="ht-zoom" role="group" aria-label="Tamaño del árbol">
        <button type="button" className="pz-icono" onClick={() => setZoom((z) => acotar(z - 0.15))} disabled={zoom <= MINIMO} aria-label="Más pequeño">
          <Minus />
        </button>
        <button type="button" className="pz-icono" onClick={() => setZoom((z) => acotar(z + 0.15))} disabled={zoom >= MAXIMO} aria-label="Más grande">
          <Plus />
        </button>
        <button type="button" className="pz-icono" onClick={() => setZoom(cabe())} aria-label="Ver el árbol entero" title="Ver entero">
          <Maximize />
        </button>
      </div>
      <div ref={lienzo} className="ht-lienzo" onPointerDown={alPulsar} onPointerMove={alMover} onClickCapture={alSoltarClic}>
        <div className="ht-plano" style={{ fontSize: `${zoom}rem`, width: `${ancho + 1.5}em`, height: `${alto + 1.5}em` }}>
          <svg viewBox={`0 0 ${ancho} ${alto}`} style={{ width: `${ancho}em`, height: `${alto}em` }} aria-hidden="true">
            {lineas.map(({ de, a }) => {
              const [x1, y1, x2, y2] = [de.x + de.ancho, de.y + de.rotulo + de.caja / 2, a.x, a.y + a.rotulo + a.caja / 2];
              const medio = (x1 + x2) / 2;
              const clase = huellas.opciones.has(a.clave) ? 'es-andada' : a.tipo === 'pendiente' ? 'es-pendiente' : undefined;
              return <path key={a.clave} d={`M${x1} ${y1} C${medio} ${y1} ${medio} ${y2} ${x2} ${y2}`} className={clase} />;
            })}
          </svg>
          {nodos.map((n) => (
            <div key={n.clave} className="ht-nodo" style={{ left: `${n.x}em`, top: `${n.y}em`, width: `${n.ancho}em` }}>
              {n.opcion && (
                <p className="ht-rotulo" style={{ height: `${n.rotulo}em` }}>
                  <span>{n.opcion.texto || 'Decisión sin escribir'}</span>
                </p>
              )}
              <Caja n={n} historia={historia} elegida={elegida} huellas={huellas} onElegir={onElegir} onEscribirDestino={onEscribirDestino} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function Caja({ n, historia, elegida, huellas, onElegir, onEscribirDestino }) {
  const estilo = { minHeight: `${n.caja}em` };
  if (n.tipo === 'pendiente') {
    return (
      <button type="button" className="ht-caja es-pendiente" style={estilo} onClick={() => onEscribirDestino(n.de, n.opcion.id)}>
        <Plus aria-hidden="true" />
        <span>Escribir qué pasa</span>
      </button>
    );
  }
  if (n.tipo === 'enlace') {
    return (
      <button type="button" className="ht-caja es-enlace" style={estilo} onClick={() => onElegir(n.id)} title="Se junta con una escena que ya está en el árbol">
        <CornerDownRight aria-hidden="true" />
        <span>{tituloDe(historia, n.id)}</span>
      </button>
    );
  }
  const escena = historia.escenas[n.id];
  const Icono = ICONO_ESCENA[escena.tipo] || ICONO_ESCENA.escena;
  const actual = historia.actual === n.id;
  return (
    <button
      type="button"
      className={`ht-caja ${actual ? 'es-actual' : huellas.escenas.has(n.id) ? 'es-andada' : ''}`}
      data-tipo={escena.tipo}
      aria-current={elegida === n.id || undefined}
      style={estilo}
      onClick={() => onElegir(n.id)}
    >
      <Icono aria-hidden="true" />
      <span>
        <span className="sr-only">{TIPOS_ESCENA[escena.tipo]}: </span>
        {tituloDe(historia, n.id)}
        {actual && <span className="sr-only">. Vais por aquí</span>}
      </span>
      {historia.enPantalla === n.id && <Eye className="ht-ojo" aria-label="La están viendo los jugadores" />}
    </button>
  );
}
