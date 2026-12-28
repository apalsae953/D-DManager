import { useEffect, useState } from 'react';
import { BookOpen, CircleHelp, Compass, Flag, Home, LogIn, LogOut, Map, Menu, Mountain, Settings, Sparkles, Swords, Backpack, Users, X } from 'lucide-react';
import { BotonBuscar } from '../../components/comunes/Buscador.jsx';
import { BotonMusica } from '../../components/mundo/Ambiente.jsx';
import { LogoSistema } from '../../components/comunes/LogoSistema.jsx';
import { useAjustes } from '../../contexto/ContextoAjustes.jsx';

export const VISTAS_TM = [
  { clave: 'inicio', etiqueta: 'Inicio', Icono: Home },
  { clave: 'heroes', etiqueta: 'Héroes', Icono: Users },
  { clave: 'campanas', etiqueta: 'Campañas', Icono: Flag },
  { clave: 'culturas', etiqueta: 'Culturas', Icono: Mountain },
  { clave: 'vocaciones', etiqueta: 'Vocaciones', Icono: Compass },
  { clave: 'virtudes', etiqueta: 'Virtudes', Icono: Sparkles },
  { clave: 'equipo', etiqueta: 'Equipo', Icono: Backpack },
  { clave: 'adversarios', etiqueta: 'Adversarios', Icono: Swords },
  { clave: 'tierras', etiqueta: 'Tierras', Icono: Map },
  { clave: 'reglas', etiqueta: 'Reglas', Icono: BookOpen },
];
// La ficha y el creador no están en el menú, pero cuelgan de Héroes.
const SECCION_DE_VISTA = { ficha: 'heroes', creador: 'heroes' };

export function NavTierraMedia({ vista, onNavegar, onBuscar, usuario, modoLocal, onCerrarSesion, onSalirModoLocal }) {
  const [abierto, setAbierto] = useState(false);
  const { abrir: abrirAjustes } = useAjustes();
  const activa = SECCION_DE_VISTA[vista] || vista;

  useEffect(() => {
    if (!abierto) return undefined;
    const alPulsar = (e) => e.key === 'Escape' && setAbierto(false);
    document.addEventListener('keydown', alPulsar);
    return () => document.removeEventListener('keydown', alPulsar);
  }, [abierto]);

  const navegar = (clave) => {
    onNavegar(clave);
    setAbierto(false);
  };
  const enlace = ({ clave, etiqueta, Icono }, clase = '') => (
    <button key={clave} type="button" onClick={() => navegar(clave)} aria-current={activa === clave ? 'page' : undefined} className={`tm-nav-enlace ${clase}`}>
      <Icono aria-hidden="true" /> {etiqueta}
    </button>
  );
  const guia = { clave: 'guia', etiqueta: 'Guía', Icono: CircleHelp };

  return (
    <>
      <header className="tm-nav">
        <div className="flex items-center gap-3 px-4 py-2">
          <LogoSistema />
          <nav className="nav-plena hidden min-w-0 flex-1 items-center min-[1360px]:flex" aria-label="Navegación principal">
            {VISTAS_TM.map((v) => enlace(v, '!px-2 [&_svg]:hidden min-[1700px]:!px-3 min-[1700px]:[&_svg]:block'))}
          </nav>
          <div className="ml-auto flex shrink-0 items-center gap-1">
            <BotonBuscar onClick={onBuscar} />
            <BotonMusica className="nav-plena tm-nav-enlace !hidden min-[1360px]:!inline-flex" />
            <button type="button" onClick={() => navegar('guia')} aria-label="Guía" title="Guía: todo lo que puedes hacer" aria-current={vista === 'guia' ? 'page' : undefined} className="nav-plena tm-nav-enlace !hidden min-[1360px]:!inline-flex"><CircleHelp aria-hidden="true" /></button>
            <button type="button" onClick={abrirAjustes} aria-label="Ajustes" title="Ajustes" className="nav-plena tm-nav-enlace !hidden min-[1360px]:!inline-flex"><Settings aria-hidden="true" /></button>
            {modoLocal ? (
              <button type="button" onClick={onSalirModoLocal} title="Salir del modo local e iniciar sesión. Lo guardado en este navegador no se borra." className="nav-entrar pz-btn"><LogIn aria-hidden="true" /> Iniciar sesión</button>
            ) : (
              <>
                <span className="nav-nombre tm-nota hidden max-w-[10rem] truncate sm:inline">{usuario}</span>
                <button type="button" onClick={onCerrarSesion} aria-label="Cerrar sesión" title="Cerrar sesión" className="tm-nav-enlace"><LogOut aria-hidden="true" /></button>
              </>
            )}
            <button type="button" onClick={() => setAbierto(true)} aria-label="Abrir menú" aria-expanded={abierto} className="nav-cajon tm-nav-enlace min-[1360px]:!hidden"><Menu aria-hidden="true" /></button>
          </div>
        </div>
      </header>

      {abierto && (
        <div className="nav-cajon fixed inset-0 z-[100] min-[1360px]:hidden" role="dialog" aria-modal="true" aria-label="Menú de navegación">
          <div className="absolute inset-0 bg-black/70" onClick={() => setAbierto(false)} />
          <div className="tm-aparece absolute inset-y-0 right-0 flex w-[82%] max-w-xs flex-col border-l border-[color:var(--pz-borde)] bg-[color:var(--pz-fondo-ventana,#141c18)] pt-[env(safe-area-inset-top)]">
            <div className="flex items-center justify-between py-2 pl-5 pr-2">
              <span className="tm-marca">Tierra Media</span>
              <button type="button" onClick={() => setAbierto(false)} aria-label="Cerrar menú" className="tm-nav-enlace"><X aria-hidden="true" /></button>
            </div>
            <nav className="grid flex-1 content-start gap-1 overflow-y-auto p-3" aria-label="Secciones">
              {[...VISTAS_TM, guia].map((v) => enlace(v, 'w-full'))}
              <BotonMusica antes={() => setAbierto(false)} className="tm-nav-enlace w-full">Tu música</BotonMusica>
              <button type="button" className="tm-nav-enlace w-full" onClick={() => { setAbierto(false); abrirAjustes(); }}><Settings aria-hidden="true" /> Ajustes</button>
            </nav>
            <div className="grid gap-2 border-t border-[color:var(--tm-linea)] p-3">
              <p className="tm-nota texto-entero px-1">{modoLocal ? 'Sin cuenta: lo que hagas se guarda solo en este navegador.' : usuario}</p>
              {modoLocal ? (
                <button type="button" className="pz-btn" onClick={() => { setAbierto(false); onSalirModoLocal?.(); }}><LogIn aria-hidden="true" /> Iniciar sesión</button>
              ) : (
                <button type="button" className="pz-btn" onClick={onCerrarSesion}><LogOut aria-hidden="true" /> Cerrar sesión</button>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
