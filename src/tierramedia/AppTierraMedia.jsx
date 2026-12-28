import { lazy, Suspense, useCallback, useEffect, useMemo, useState } from 'react';
import { AvisoGuia } from '../components/guia/AvisoGuia.jsx';
import { BuscadorTierraMedia } from './componentes/BuscadorTierraMedia.jsx';
import { Adversarios } from './componentes/compendio/Adversarios.jsx';
import { Culturas } from './componentes/compendio/Culturas.jsx';
import { Equipo } from './componentes/compendio/Equipo.jsx';
import { Reglas } from './componentes/compendio/Reglas.jsx';
import { Tierras } from './componentes/compendio/Tierras.jsx';
import { Virtudes } from './componentes/compendio/Virtudes.jsx';
import { Vocaciones } from './componentes/compendio/Vocaciones.jsx';
import { CreadorHeroe } from './componentes/CreadorHeroe.jsx';
import { FichaHeroe } from './componentes/FichaHeroe.jsx';
import { HeroesTierraMedia } from './componentes/HeroesTierraMedia.jsx';
import { ListaHeroes } from './componentes/ListaHeroes.jsx';
import { NavTierraMedia, VISTAS_TM } from './componentes/NavTierraMedia.jsx';
import { PanelCampanas } from './componentes/PanelCampanas.jsx';
import { PortadaTierraMedia } from './componentes/PortadaTierraMedia.jsx';
import { useAdversarios } from './hooks/useAdversarios.js';
import { normalizarHeroe } from './motor/crear.js';
import { guardarLocal } from '../servicios/almacen.js';

const Guia = lazy(() => import('../components/guia/Guia.jsx'));

const CLAVE_VISTA = 'tierramedia_vista';

function vistaGuardada() {
  try {
    const vista = JSON.parse(localStorage.getItem(CLAVE_VISTA));
    return VISTAS_TM.some((v) => v.clave === vista) ? vista : 'inicio';
  } catch {
    return 'inicio';
  }
}

// Raíz del modo Tierra Media: recibe de <App> la sesión, las fichas y las campañas, y
// lleva su propia navegación.
export function AppTierraMedia({ session, modoLocal, onSalirModoLocal, usuario, heroes, campanas, campanasDirigidas, campanaActiva, heroesCampana, mesaCampana, acciones, mando, seccion, onAjustarVida, onCrear, onGuardar, onDuplicar, onEliminar, onVincular, onSacar, onUnirse, onSalir, onCerrarSesion, onFichaAbierta, buscador }) {
  const [vista, setVista] = useState(vistaGuardada);
  const [abiertoId, setAbiertoId] = useState(null);
  const [eligiendo, setEligiendo] = useState(false);
  // A dónde se vuelve desde la ficha o el creador: a la lista o a la campaña.
  const [origen, setOrigen] = useState('heroes');
  const adversarios = useAdversarios(session);
  const abierto = heroes.find((h) => h.id === abiertoId) || null;
  // La Comunidad es de toda la compañía: la ficha necesita saber quién más viaja.
  const enMesa = Boolean(abierto?.partida_id) && abierto.partida_id === mesaCampana?.id;
  const mesaFicha = useMemo(() => (enMesa ? { compania: mesaCampana.compania, heroes: heroesCampana.map(normalizarHeroe) } : null), [enMesa, mesaCampana?.compania, heroesCampana]);

  useEffect(() => {
    guardarLocal(CLAVE_VISTA, ['ficha', 'creador'].includes(vista) ? 'heroes' : vista);
  }, [vista]);
  useEffect(() => {
    if (vista === 'ficha' && !abierto) setVista(origen);
  }, [vista, abierto, origen]);
  const fichaId = vista === 'ficha' ? abiertoId : null;
  useEffect(() => {
    onFichaAbierta?.(fichaId);
    return () => onFichaAbierta?.(null);
  }, [fichaId, onFichaAbierta]);

  const navegar = useCallback((destino) => {
    setVista(destino);
    setAbiertoId(null);
    setOrigen('heroes');
    window.scrollTo(0, 0);
  }, []);
  // <App> habla de «misiones» cuando se llega con una invitación.
  useEffect(() => {
    if (seccion) navegar(seccion.clave === 'misiones' ? 'campanas' : seccion.clave);
  }, [seccion, navegar]);
  const abrir = useCallback((ficha) => {
    setAbiertoId(ficha.id);
    setVista('ficha');
    window.scrollTo(0, 0);
  }, []);
  const accionesCampana = {
    ...acciones,
    abrirPersonaje: (ficha) => {
      abrir(ficha);
      setOrigen('campanas');
    },
    crearPersonaje: () => {
      setEligiendo(true);
      setOrigen('campanas');
    },
  };

  return (
    <div className="hueco-dado min-h-dvh">
      <NavTierraMedia vista={vista} onNavegar={navegar} onBuscar={buscador.abrir} usuario={usuario} modoLocal={modoLocal} onCerrarSesion={onCerrarSesion} onSalirModoLocal={onSalirModoLocal} />
      <BuscadorTierraMedia abierto={buscador.abierto} onCerrar={buscador.cerrar} heroes={heroes} adversarios={adversarios.todos} onNavegar={navegar} onAbrirHeroe={abrir} dirigidas={campanasDirigidas} jugadas={campanas} onAbrirCampana={acciones.abrir} />
      <main className="relative z-10">
        {vista === 'inicio' && <PortadaTierraMedia usuario={usuario} heroes={heroes} campanaActiva={campanaActiva} onIrA={navegar} onAbrirHeroe={abrir} onCrear={() => setEligiendo(true)} />}
        {vista === 'heroes' && <ListaHeroes heroes={heroes} campanas={campanas} session={session} onAbrir={abrir} onCrear={() => setEligiendo(true)} onImportar={onCrear} onEliminar={onEliminar} onVincular={onVincular} onSacar={onSacar} onUnirse={onUnirse} onSalir={onSalir} />}
        {vista === 'creador' && <CreadorHeroe campanaActual={campanaActiva} alGuardar={async (nuevo) => { if (await onCrear(nuevo)) navegar(origen); }} alCancelar={() => navegar(origen)} />}
        {vista === 'ficha' && abierto && <FichaHeroe key={abierto.id} heroeInicial={abierto} onGuardar={onGuardar} onDuplicar={onDuplicar} onVolver={() => navegar(origen)} mesa={mesaFicha} />}
        {vista === 'campanas' && <PanelCampanas session={session} campanas={campanas} campanasDirigidas={campanasDirigidas} campanaActiva={campanaActiva} heroes={heroes} heroesCampana={heroesCampana} mesaCampana={mesaCampana} acciones={accionesCampana} adversarios={adversarios} onExpulsarHeroe={(id) => onVincular(id, null)} onGuardarHeroe={onGuardar} onAjustarVida={onAjustarVida} {...mando} />}
        {vista === 'culturas' && <Culturas />}
        {vista === 'vocaciones' && <Vocaciones />}
        {vista === 'virtudes' && <Virtudes />}
        {vista === 'equipo' && <Equipo />}
        {vista === 'adversarios' && <Adversarios registro={adversarios} conSesion={Boolean(session)} />}
        {vista === 'tierras' && <Tierras />}
        {vista === 'reglas' && <Reglas />}
        {vista === 'guia' && <Suspense fallback={null}><Guia onIr={navegar} /></Suspense>}
        {['inicio', 'heroes'].includes(vista) && <div className="px-3 pb-6 sm:px-6"><AvisoGuia onAbrir={() => navegar('guia')} /></div>}
      </main>
      {eligiendo && <HeroesTierraMedia campanaId={campanaActiva?.id} alGuardar={onCrear} onPasoAPaso={() => { setEligiendo(false); setVista('creador'); window.scrollTo(0, 0); }} onCerrar={() => setEligiendo(false)} />}
    </div>
  );
}
