import { useEffect, useState } from 'react';
import { Home, Users, Skull, Sparkles, Swords, ScrollText, BookOpen, CircleHelp, Library, Flag, LogOut, LogIn, Menu, Settings, X } from 'lucide-react';
import { LogoSistema } from '../../components/comunes/LogoSistema.jsx';
import { BotonBuscar } from '../../components/comunes/Buscador.jsx';
import { BotonMusica } from '../../components/mundo/Ambiente.jsx';
import { useAjustes } from '../../contexto/ContextoAjustes.jsx';

export const VISTAS_JUJUTSU = [
  { clave: 'inicio', etiqueta: 'Inicio', kanji: '本部', Icono: Home },
  { clave: 'hechiceros', etiqueta: 'Hechiceros', kanji: '呪術師', Icono: Users },
  { clave: 'misiones', etiqueta: 'Campañas', kanji: '任務', Icono: Flag },
  { clave: 'maldiciones', etiqueta: 'Maldiciones', kanji: '呪霊', Icono: Skull },
  { clave: 'tecnicas', etiqueta: 'Técnicas', kanji: '術式', Icono: Sparkles },
  { clave: 'herramientas', etiqueta: 'Herramientas', kanji: '呪具', Icono: Swords },
  { clave: 'grados', etiqueta: 'Grados', kanji: '等級', Icono: ScrollText },
  { clave: 'reglas', etiqueta: 'Compendio', kanji: '理論', Icono: BookOpen },
  { clave: 'manuales', etiqueta: 'Manuales', kanji: '書庫', Icono: Library },
];

// Las vistas de ficha y creación no aparecen en el menú, pero sí deben marcar
// "Hechiceros" como sección activa.
const SECCION_DE_VISTA = { ficha: 'hechiceros', creador: 'hechiceros' };

// Barra de navegación de Jujutsu Mode. En escritorio es una fila de secciones
// con kanji; en móvil se pliega en un cajón lateral.
export function NavJujutsu({ vista, onNavegar, onBuscar, usuario, modoLocal, onCerrarSesion, onSalirModoLocal }) {
  const [menuAbierto, setMenuAbierto] = useState(false);
  const { abrir: abrirAjustes } = useAjustes();
  const seccionActiva = SECCION_DE_VISTA[vista] || vista;

  // El cajón se cierra al navegar y con Escape.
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
      <header className="sticky top-0 z-50 border-b border-white/[0.06] bg-vacio-500/85 backdrop-blur-xl">
        {/* Vena de energía maldita bajo la cabecera */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-px"
          style={{ background: 'linear-gradient(90deg, transparent, rgb(var(--maldito-400)/0.7), rgba(229,50,61,0.4), transparent)' }}
        />

        {/* Mismo alto que la barra de D&D y siempre en una sola fila: son nueve
            secciones, así que los iconos solo salen en pantallas muy anchas y por
            debajo de `xl` el menú pasa al cajón lateral. */}
        <div className="flex items-center gap-3 px-4 py-2.5">
          <LogoSistema />

          <nav className="nav-plena hidden min-w-0 flex-1 items-center gap-0.5 xl:flex" aria-label="Navegación principal">
            {VISTAS_JUJUTSU.map(({ clave, etiqueta, Icono }) => (
              <button
                key={clave}
                type="button"
                onClick={() => navegar(clave)}
                aria-current={seccionActiva === clave ? 'page' : undefined}
                className={`flex items-center gap-2 whitespace-nowrap rounded-lg border px-2 py-2 font-gotica text-[13px] font-bold transition-colors 2xl:px-2.5 2xl:text-sm min-[1800px]:px-3 ${
                  seccionActiva === clave
                    ? 'border-maldito-500/45 bg-maldito-500/10 text-maldito-100 shadow-[0_0_18px_-6px_rgb(var(--maldito-400)/0.7)]'
                    : 'border-transparent text-[color:var(--jj-tinta-tenue)] hover:bg-white/[0.05] hover:text-[color:var(--jj-tinta)]'
                }`}
              >
                <Icono className="hidden h-4 w-4 shrink-0 min-[1800px]:block" />
                {etiqueta}
              </button>
            ))}
          </nav>

          <div className="ml-auto flex shrink-0 items-center gap-2">
            <BotonBuscar onClick={onBuscar} />
            <BotonMusica className="nav-plena hidden rounded-md p-2 text-[color:var(--jj-tinta-tenue)] transition-colors hover:bg-white/5 hover:text-white xl:block [&>svg]:h-4 [&>svg]:w-4" />
            <button
              type="button"
              onClick={() => navegar('guia')}
              aria-label="Guía"
              aria-current={vista === 'guia' ? 'page' : undefined}
              title="Guía: todo lo que puedes hacer"
              className={`nav-plena hidden rounded-md p-2 transition-colors hover:bg-white/5 hover:text-white xl:block ${vista === 'guia' ? 'bg-white/5 text-white' : 'text-[color:var(--jj-tinta-tenue)]'}`}
            >
              <CircleHelp className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={abrirAjustes}
              aria-label="Ajustes"
              title="Ajustes"
              className="nav-plena hidden rounded-md p-2 text-[color:var(--jj-tinta-tenue)] transition-colors hover:bg-white/5 hover:text-white xl:block"
            >
              <Settings className="h-4 w-4" />
            </button>
            {modoLocal ? (
              <>
                <span className="jj-chip hidden border-sello-500/40 bg-sello-500/10 text-sello-300 sm:inline-flex xl:hidden 2xl:inline-flex">
                  Modo local
                </span>
                <button
                  type="button"
                  onClick={onSalirModoLocal}
                  title="Salir del modo local e iniciar sesión. Lo guardado en este navegador no se borra."
                  className="nav-entrar jj-btn px-2.5 py-2 text-xs sm:text-sm"
                >
                  <LogIn className="h-4 w-4 shrink-0" />
                  Iniciar sesión
                </button>
              </>
            ) : (
              <>
                <span className="nav-nombre hidden max-w-[10rem] truncate text-sm text-[color:var(--jj-tinta-tenue)] sm:inline">
                  {usuario}
                </span>
                <button
                  type="button"
                  onClick={onCerrarSesion}
                  aria-label="Cerrar sesión"
                  title="Cerrar sesión"
                  className="rounded-md p-2 text-[color:var(--jj-tinta-tenue)] transition-colors hover:bg-white/5 hover:text-maldicion-400"
                >
                  <LogOut className="h-4 w-4" />
                </button>
              </>
            )}

            <button
              type="button"
              onClick={() => setMenuAbierto(true)}
              aria-label="Abrir menú"
              aria-expanded={menuAbierto}
              className="nav-cajon rounded-md border border-white/[0.08] p-2.5 text-[color:var(--jj-tinta-media)] transition-colors hover:border-maldito-500/40 hover:text-white xl:hidden"
            >
              <Menu className="h-4 w-4" />
            </button>
          </div>
        </div>
      </header>

      {/* --- Cajón móvil -------------------------------------------------------- */}
      {menuAbierto && (
        <div className="nav-cajon fixed inset-0 z-[100] xl:hidden" role="dialog" aria-modal="true" aria-label="Menú de navegación">
          <div className="absolute inset-0 bg-black/75 backdrop-blur-sm" onClick={() => setMenuAbierto(false)} />
          <div className="animate-jj-aparecer absolute inset-y-0 right-0 flex w-[82%] max-w-xs flex-col border-l border-white/[0.07] bg-vacio-500 shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/[0.06] px-4 py-3">
              <span className="jj-etiqueta">Navegación</span>
              <button
                type="button"
                onClick={() => setMenuAbierto(false)}
                aria-label="Cerrar menú"
                className="rounded p-1.5 text-[color:var(--jj-tinta-tenue)] hover:bg-white/5 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <nav className="jj-scroll flex-1 overflow-y-auto p-3">
              {VISTAS_JUJUTSU.map(({ clave, etiqueta, kanji, Icono }) => (
                <button
                  key={clave}
                  type="button"
                  onClick={() => navegar(clave)}
                  aria-current={seccionActiva === clave ? 'page' : undefined}
                  className={`mb-1 flex w-full items-center gap-3 rounded-md border px-3 py-3 text-left font-gotica text-sm font-bold transition-all ${
                    seccionActiva === clave
                      ? 'border-maldito-500/45 bg-maldito-500/10 text-maldito-200'
                      : 'border-transparent text-[color:var(--jj-tinta-media)] hover:bg-white/[0.04]'
                  }`}
                >
                  <Icono className="h-4 w-4 shrink-0" />
                  <span className="flex-1">{etiqueta}</span>
                  <span aria-hidden="true" className="jj-kanji text-sm opacity-40">
                    {kanji}
                  </span>
                </button>
              ))}
              <BotonMusica antes={() => setMenuAbierto(false)} className="jj-btn mt-3 w-full [&>svg]:h-4 [&>svg]:w-4">
                Tu música
              </BotonMusica>
              <button type="button" onClick={() => navegar('guia')} aria-current={vista === 'guia' ? 'page' : undefined} className="jj-btn mt-2 w-full">
                <CircleHelp className="h-4 w-4" /> Guía
              </button>
              <button
                type="button"
                onClick={() => {
                  setMenuAbierto(false);
                  abrirAjustes();
                }}
                className="jj-btn mt-2 w-full"
              >
                <Settings className="h-4 w-4" /> Ajustes
              </button>
            </nav>

            {modoLocal ? (
              <div className="border-t border-white/[0.06] p-3">
                <p className="mb-2 px-1 text-xs leading-relaxed text-sello-300/90">
                  Modo local: los datos se guardan solo en este navegador.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setMenuAbierto(false);
                    onSalirModoLocal?.();
                  }}
                  className="jj-btn w-full"
                >
                  <LogIn className="h-4 w-4" /> Iniciar sesión
                </button>
              </div>
            ) : (
              <div className="border-t border-white/[0.06] p-3">
                <p className="mb-2 texto-entero px-1 text-xs text-[color:var(--jj-tinta-tenue)]">{usuario}</p>
                <button type="button" onClick={onCerrarSesion} className="jj-btn w-full">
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
