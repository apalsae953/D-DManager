import { Suspense, lazy, useEffect, useId, useRef, useState } from 'react';
import { Check, ChevronDown, Swords } from 'lucide-react';
import { useSistema } from '../../contexto/ContextoSistema.jsx';
import { SISTEMAS, SISTEMA_DND, SISTEMA_JUJUTSU, SISTEMA_TIERRA_MEDIA } from '../../dominio/sistemas.js';
import { SelloTierraMedia } from './MarcaTierraMedia.jsx';

const cargarStarWars = () => import('./StarWarsProximamente.jsx');
const StarWarsProximamente = lazy(cargarStarWars);

const MARCAS = {
  [SISTEMA_DND]: { Sello: SelloDnd, Rotulo: RotuloDnd },
  [SISTEMA_JUJUTSU]: { Sello: SelloJujutsu, Rotulo: RotuloJujutsu },
  [SISTEMA_TIERRA_MEDIA]: { Sello: () => <SelloTierraMedia className="h-8 w-8 shrink-0" />, Rotulo: RotuloTierraMedia },
};

// Marca de la aplicación y, a la vez, menú para cambiar de modo. Es un botón con su
// menú de verdad: se maneja con las flechas, y Escape lo cierra.
export function LogoSistema({ compacto = false }) {
  const { sistema, cambiarSistema, transicionando } = useSistema();
  const [abierto, setAbierto] = useState(false);
  const [starWars, setStarWars] = useState(false); // aún no es un modo: solo su anuncio
  const refCaja = useRef(null);
  const refBoton = useRef(null);
  const idMenu = useId();
  const { Sello, Rotulo } = MARCAS[sistema];

  useEffect(() => {
    if (!abierto) return undefined;
    cargarStarWars().catch(() => {}); // para que su anuncio salga al instante
    refCaja.current.querySelector('[role="menuitemradio"][aria-checked="false"]')?.focus();
    const alPulsar = (e) => !refCaja.current?.contains(e.target) && setAbierto(false);
    document.addEventListener('pointerdown', alPulsar);
    return () => document.removeEventListener('pointerdown', alPulsar);
  }, [abierto]);

  const cerrar = () => {
    setAbierto(false);
    refBoton.current?.focus();
  };

  // El anuncio tapa toda la pantalla, así que tiene su propio paso en el historial: el
  // «atrás» del navegador o del móvil lo cierra en vez de sacarte de la web.
  const abrirStarWars = () => {
    setAbierto(false);
    window.history.pushState({ ...window.history.state, starWars: true }, '');
    setStarWars(true);
  };
  const cerrarStarWars = () => {
    setStarWars(false);
    refBoton.current?.focus();
    if (window.history.state?.starWars) window.history.back();
  };
  useEffect(() => {
    if (!starWars) return undefined;
    const alVolver = () => {
      setStarWars(false);
      refBoton.current?.focus();
    };
    window.addEventListener('popstate', alVolver);
    return () => window.removeEventListener('popstate', alVolver);
  }, [starWars]);

  const alTeclear = (e) => {
    if (!abierto) return;
    if (e.key === 'Escape') {
      e.stopPropagation();
      cerrar();
      return;
    }
    if (e.key === 'Tab') setAbierto(false);
    const paso = { ArrowDown: 1, ArrowUp: -1 }[e.key];
    if (!paso) return;
    e.preventDefault();
    const opciones = [...refCaja.current.querySelectorAll('[role^="menuitem"]')];
    opciones[(opciones.indexOf(document.activeElement) + paso + opciones.length) % opciones.length].focus();
  };

  return (
    <div className="relative" ref={refCaja} onKeyDown={alTeclear}>
      <button
        ref={refBoton}
        type="button"
        onClick={() => setAbierto((v) => !v)}
        disabled={transicionando}
        aria-haspopup="menu"
        aria-expanded={abierto}
        aria-controls={abierto ? idMenu : undefined}
        aria-label={`Cambiar de modo. Ahora: ${SISTEMAS[sistema].marca}`}
        title="Cambiar de modo"
        className="group flex items-center gap-2.5 rounded-lg px-1.5 py-1 transition-all hover:bg-white/5 disabled:opacity-60"
      >
        <Sello />
        {!compacto && <Rotulo />}
        <ChevronDown aria-hidden="true" className={`h-3.5 w-3.5 shrink-0 opacity-50 transition-transform group-hover:opacity-90 ${abierto ? 'rotate-180' : ''}`} />
      </button>

      {abierto && (
        <div id={idMenu} role="menu" aria-label="Modos de juego" className="menu-modos">
          {Object.values(SISTEMAS).map(({ clave, marca, resumen }) => {
            const { Sello: Dibujo } = MARCAS[clave];
            const activo = clave === sistema;
            return (
              <button
                key={clave}
                type="button"
                role="menuitemradio"
                aria-checked={activo}
                className="group menu-modos-opcion"
                onClick={() => {
                  cerrar();
                  cambiarSistema(clave);
                }}
              >
                <span className="menu-modos-sello"><Dibujo /></span>
                <span className="menu-modos-texto">
                  <b>{marca}</b>
                  <small>{resumen}</small>
                </span>
                {activo && <Check aria-hidden="true" className="h-4 w-4 shrink-0" />}
              </button>
            );
          })}
          <button
            type="button"
            role="menuitem"
            className="group menu-modos-opcion menu-modos-pronto"
            onClick={abrirStarWars}
          >
            <span className="menu-modos-sello"><SelloSables /></span>
            <span className="menu-modos-texto">
              <b>Star Wars</b>
              <small>Próximamente. Asómate.</small>
            </span>
          </button>
        </div>
      )}
      {starWars && (
        <Suspense fallback={null}>
          <StarWarsProximamente onCerrar={cerrarStarWars} />
        </Suspense>
      )}
    </div>
  );
}

function SelloDnd() {
  return <Swords className="h-6 w-6 shrink-0 text-sangre-500 transition-transform group-hover:rotate-12" />;
}
function RotuloDnd() {
  return <span className="nav-marca hidden font-cinzel text-xl font-bold tracking-wider text-stone-100 sm:inline-block">D&amp;D Manager</span>;
}

// Dos sables cruzados.
function SelloSables() {
  return (
    <svg viewBox="0 0 40 40" className="h-8 w-8 shrink-0" aria-hidden="true" fill="none" strokeLinecap="round">
      <g className="origin-center transition-transform duration-300 group-hover:rotate-6">
        <path d="M13 27 32 8" stroke="#58a6ff" strokeWidth="4" opacity="0.45" />
        <path d="M13 27 32 8" stroke="#e8f3ff" strokeWidth="1.6" />
        <path d="M27 27 8 8" stroke="#ff3b30" strokeWidth="4" opacity="0.45" />
        <path d="M27 27 8 8" stroke="#ffe9e7" strokeWidth="1.6" />
        <path d="m8 32 4.4-4.4M32 32l-4.4-4.4" stroke="#aeb5be" strokeWidth="3.4" strokeLinecap="butt" />
      </g>
    </svg>
  );
}

// Sello hexagonal con el kanji 呪 (maldición).
function SelloJujutsu() {
  return (
    <span className="relative flex h-8 w-8 shrink-0 items-center justify-center">
      <svg viewBox="0 0 40 40" className="absolute inset-0 h-full w-full">
        <polygon points="20,3 34,11.5 34,28.5 20,37 6,28.5 6,11.5" fill="rgb(139 79 240 / 0.12)" stroke="#8b4ff0" strokeWidth="1.2" />
        <polygon
          points="20,7 30.5,13.5 30.5,26.5 20,33 9.5,26.5 9.5,13.5"
          fill="none"
          stroke="#e5323d"
          strokeWidth="0.6"
          opacity="0.5"
          className="origin-center transition-transform duration-500 group-hover:rotate-180"
        />
      </svg>
      <span className="jj-kanji relative text-[15px] font-bold text-[#d9c8ff] transition-colors group-hover:text-white">呪</span>
    </span>
  );
}
function RotuloJujutsu() {
  return (
    <span className="hidden flex-col items-start leading-none sm:flex">
      <span className="font-mincho text-lg font-bold tracking-[0.14em] text-[color:var(--jj-tinta)]">JUJUTSU</span>
      <span className="mt-0.5 font-gotica text-[10px] font-semibold uppercase tracking-[0.38em] text-maldito-400">Archive</span>
    </span>
  );
}

function RotuloTierraMedia() {
  return <span className="tm-marca hidden sm:inline-block">Tierra Media</span>;
}
