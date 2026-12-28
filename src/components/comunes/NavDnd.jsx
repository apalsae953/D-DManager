import { useEffect, useState } from 'react';
import { BookOpen, CircleHelp, Users, Settings, Shield, Skull, LogOut, LogIn, Menu, X } from 'lucide-react';
import { LogoSistema } from './LogoSistema.jsx';
import { BotonBuscar } from './Buscador.jsx';
import { BotonMusica } from '../mundo/Ambiente.jsx';
import { useAjustes } from '../../contexto/ContextoAjustes.jsx';

export const SECCIONES_DND = [
  { clave: 'listaPersonajes', etiqueta: 'Mis Personajes', corta: 'Personajes', Icono: Users },
  { clave: 'master', etiqueta: 'Campañas', corta: 'Campañas', Icono: Shield },
  { clave: 'bestiario', etiqueta: 'Bestiario', corta: 'Bestiario', Icono: Skull },
  { clave: 'normas', etiqueta: 'Normas', corta: 'Normas', Icono: BookOpen },
];

// Las vistas de detalle no salen en el menú pero marcan su sección como activa.
const SECCION_DE_VISTA = { ficha: 'listaPersonajes', creadorPersonaje: 'listaPersonajes' };

// Barra superior de D&D. En escritorio es una fila de secciones; en móvil se
// reduce a una sola línea con un cajón lateral, para no comerse la pantalla.
export function NavDnd({ vista, onNavegar, onBuscar, modoLocal, nombreUsuario, onCerrarSesion, onSalirModoLocal }) {
  const [menuAbierto, setMenuAbierto] = useState(false);
  const { abrir: abrirAjustes } = useAjustes();
  const seccionActiva = SECCION_DE_VISTA[vista] || vista;

  // Con «Modo local» e «Iniciar sesión» a la derecha, las secciones no caben en una
  // línea en tableta: ahí se usa el cajón.
  const [barra, cajon, sinMargen] = modoLocal ? ['lg:flex', 'lg:hidden', 'lg:ml-0'] : ['md:flex', 'md:hidden', 'md:ml-0'];

  // El cajón se cierra con Escape.
  useEffect(() => {
    if (!menuAbierto) return undefined;
    const alPulsar = (e) => e.key === 'Escape' && setMenuAbierto(false);
    document.addEventListener('keydown', alPulsar);
    return () => document.removeEventListener('keydown', alPulsar);
  }, [menuAbierto]);

  const navegar = (clave) => {
    onNavegar(clave);
    setMenuAbierto(false);
  };

  return (
    <>
      <header className="nav-dnd sticky top-0 z-50 border-b border-white/10 bg-dndoscuro-900/85 shadow-xl backdrop-blur-md">
        <div className="flex items-center gap-3 px-3 py-2.5 sm:px-4">
          <LogoSistema />

          <nav className={`hidden flex-1 flex-wrap items-center gap-1 ${barra}`} aria-label="Navegación principal">
            {SECCIONES_DND.map(({ clave, etiqueta, corta, Icono }) => (
              <button
                key={clave}
                type="button"
                onClick={() => navegar(clave)}
                aria-current={seccionActiva === clave ? 'page' : undefined}
                className={`flex items-center gap-2 rounded-lg px-1.5 py-2 font-cinzel text-[13px] font-semibold transition-all lg:px-2 xl:px-2.5 xl:text-sm 2xl:px-4 ${
                  seccionActiva === clave
                    ? 'bg-sangre-700 text-white shadow-md'
                    : 'text-stone-400 hover:bg-white/10 hover:text-stone-200'
                }`}
              >
                {/* En pantallas medianas, sin icono y con el rótulo corto: así las
                    secciones caben en una sola línea junto al logotipo. */}
                <Icono className="nav-larga hidden h-4 w-4 shrink-0 xl:block" />
                <span className="nav-corta xl:hidden">{corta}</span>
                <span className="nav-larga hidden xl:inline">{etiqueta}</span>
              </button>
            ))}
          </nav>

          <div className={`ml-auto flex items-center gap-2 md:gap-1 lg:gap-2 ${sinMargen}`}>
            <BotonBuscar onClick={onBuscar} />
            <BotonMusica className={`hidden rounded-lg p-2 text-stone-400 transition-colors hover:bg-white/10 hover:text-white [&>svg]:h-5 [&>svg]:w-5 ${barra}`} />
            <button
              type="button"
              onClick={() => navegar('guia')}
              aria-label="Guía"
              aria-current={vista === 'guia' ? 'page' : undefined}
              title="Guía: todo lo que puedes hacer"
              className={`hidden rounded-lg p-2 transition-colors hover:bg-white/10 hover:text-white ${vista === 'guia' ? 'bg-white/10 text-white' : 'text-stone-400'} ${barra}`}
            >
              <CircleHelp className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={abrirAjustes}
              aria-label="Ajustes"
              title="Ajustes"
              className={`hidden rounded-lg p-2 text-stone-400 transition-colors hover:bg-white/10 hover:text-white ${barra}`}
            >
              <Settings className="h-5 w-5" />
            </button>
            {modoLocal ? (
              <>
                <span className="nav-nombre hidden rounded border border-amber-500/30 bg-amber-500/10 px-2 py-1 text-[11px] font-semibold uppercase tracking-wide text-amber-500 sm:inline-block sm:text-xs">
                  Modo local
                </span>
                <button
                  type="button"
                  onClick={onSalirModoLocal}
                  title="Salir del modo local e iniciar sesión. Lo guardado en este navegador no se borra."
                  aria-label="Iniciar sesión"
                  className="flex items-center gap-2 rounded-lg border border-white/10 px-2.5 py-2 font-cinzel text-xs font-semibold text-stone-300 transition-colors hover:border-sangre-600/60 hover:bg-white/10 hover:text-white sm:text-sm"
                >
                  <LogIn className="h-4 w-4 shrink-0" />
                  {/* Con la letra «Muy grande» no cabe en un móvil: queda el icono (y está en el menú). */}
                  <span className="[[data-letra=enorme]_&]:max-[419px]:hidden">Iniciar sesión</span>
                </button>
              </>
            ) : (
              <>
                <span className="nav-nombre hidden max-w-[10rem] truncate text-sm text-stone-400 sm:inline md:hidden lg:inline">{nombreUsuario}</span>
                <button
                  type="button"
                  onClick={onCerrarSesion}
                  aria-label="Cerrar sesión"
                  title="Cerrar sesión"
                  className="rounded-lg p-2 text-stone-400 transition-colors hover:bg-white/10 hover:text-red-400"
                >
                  <LogOut className="h-5 w-5" />
                </button>
              </>
            )}

            <button
              type="button"
              onClick={() => setMenuAbierto(true)}
              aria-label="Abrir menú"
              aria-expanded={menuAbierto}
              className={`rounded-lg border border-white/10 p-2 text-stone-300 transition-colors hover:border-sangre-600/60 hover:text-white ${cajon}`}
            >
              <Menu className="h-5 w-5" />
            </button>
          </div>
        </div>
      </header>

      {/* --- Cajón móvil -------------------------------------------------------- */}
      {menuAbierto && (
        <div className={`fixed inset-0 z-[100] ${cajon}`} role="dialog" aria-modal="true" aria-label="Menú de navegación">
          <div className="absolute inset-0 bg-black/75 backdrop-blur-sm" onClick={() => setMenuAbierto(false)} />
          <div className="absolute inset-y-0 right-0 flex w-[82%] max-w-xs flex-col border-l border-white/10 bg-dndoscuro-900 shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/10 px-4 py-3">
              <span className="font-cinzel text-xs font-bold uppercase tracking-[0.2em] text-stone-500">Navegación</span>
              <button
                type="button"
                onClick={() => setMenuAbierto(false)}
                aria-label="Cerrar menú"
                className="rounded p-1.5 text-stone-400 hover:bg-white/10 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <nav className="flex-1 overflow-y-auto p-3">
              {SECCIONES_DND.map(({ clave, etiqueta, Icono }) => (
                <button
                  key={clave}
                  type="button"
                  onClick={() => navegar(clave)}
                  aria-current={seccionActiva === clave ? 'page' : undefined}
                  className={`mb-1.5 flex w-full items-center gap-3 rounded-lg px-3 py-3.5 text-left font-cinzel text-base font-semibold transition-all ${
                    seccionActiva === clave
                      ? 'bg-sangre-700 text-white shadow-md'
                      : 'text-stone-300 hover:bg-white/[0.06]'
                  }`}
                >
                  <Icono className="h-5 w-5 shrink-0" />
                  {etiqueta}
                </button>
              ))}
              <BotonMusica
                antes={() => setMenuAbierto(false)}
                className="mt-3 flex w-full items-center gap-3 rounded-lg border border-white/10 px-3 py-3.5 text-left font-cinzel text-base font-semibold text-stone-300 transition-all hover:bg-white/[0.06] [&>svg]:h-5 [&>svg]:w-5"
              >
                Tu música
              </BotonMusica>
              <button
                type="button"
                onClick={() => navegar('guia')}
                aria-current={vista === 'guia' ? 'page' : undefined}
                className="mt-2 flex w-full items-center gap-3 rounded-lg border border-white/10 px-3 py-3.5 text-left font-cinzel text-base font-semibold text-stone-300 transition-all hover:bg-white/[0.06]"
              >
                <CircleHelp className="h-5 w-5 shrink-0" /> Guía
              </button>
              <button
                type="button"
                onClick={() => {
                  setMenuAbierto(false);
                  abrirAjustes();
                }}
                className="mt-2 flex w-full items-center gap-3 rounded-lg border border-white/10 px-3 py-3.5 text-left font-cinzel text-base font-semibold text-stone-300 transition-all hover:bg-white/[0.06]"
              >
                <Settings className="h-5 w-5 shrink-0" /> Ajustes
              </button>
            </nav>

            {modoLocal ? (
              <div className="border-t border-white/10 p-3">
                <p className="mb-2 px-1 text-xs text-amber-500/80">
                  Modo local: los datos se guardan solo en este navegador.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setMenuAbierto(false);
                    onSalirModoLocal?.();
                  }}
                  className="flex w-full items-center justify-center gap-2 rounded-lg border border-white/10 px-3 py-2.5 text-sm font-semibold text-stone-300 transition-colors hover:border-sangre-600/60 hover:text-white"
                >
                  <LogIn className="h-4 w-4" /> Iniciar sesión
                </button>
              </div>
            ) : (
              <div className="border-t border-white/10 p-3">
                <p className="mb-2 texto-entero px-1 text-xs text-stone-500">{nombreUsuario}</p>
                <button
                  type="button"
                  onClick={onCerrarSesion}
                  className="flex w-full items-center justify-center gap-2 rounded-lg border border-white/10 px-3 py-2.5 text-sm font-semibold text-stone-300 transition-colors hover:border-red-500/40 hover:text-red-400"
                >
                  <LogOut className="h-4 w-4" /> Cerrar sesión
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
