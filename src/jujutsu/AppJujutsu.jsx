import { lazy, Suspense, useCallback, useEffect, useState } from 'react';
import { AvisoGuia } from '../components/guia/AvisoGuia.jsx';
import { NavJujutsu } from './componentes/NavJujutsu.jsx';
import { DashboardJujutsu } from './componentes/DashboardJujutsu.jsx';
import { ListaHechiceros } from './componentes/ListaHechiceros.jsx';
import { CreadorHechicero } from './componentes/CreadorHechicero.jsx';
import { HeroesJujutsu } from './componentes/HeroesJujutsu.jsx';
import { FichaHechicero } from './componentes/FichaHechicero.jsx';
import { PanelMisiones } from './componentes/PanelMisiones.jsx';
import { CompendioMaldiciones } from './componentes/compendio/CompendioMaldiciones.jsx';
import { CompendioTecnicas } from './componentes/compendio/CompendioTecnicas.jsx';
import { CompendioHerramientas } from './componentes/compendio/CompendioHerramientas.jsx';
import { CompendioGrados } from './componentes/compendio/CompendioGrados.jsx';
import { CompendioReglas } from './componentes/compendio/CompendioReglas.jsx';
import { ResumenDocumentos } from './componentes/compendio/ResumenDocumentos.jsx';
import { BuscadorJujutsu } from './componentes/BuscadorJujutsu.jsx';
import { useMaldiciones } from './hooks/useMaldiciones.js';

const Guia = lazy(() => import('../components/guia/Guia.jsx'));

const CLAVE_VISTA = 'jujutsu_vista';

// Raíz de Jujutsu Mode. Recibe de <App> los datos y acciones que son comunes a
// los dos sistemas (sesión, campañas, CRUD de fichas) y se encarga solo de su
// propia navegación y de sus vistas.
export function AppJujutsu({
  session,
  modoLocal,
  onSalirModoLocal,
  usuario,
  hechiceros,
  campanas,
  campanasDirigidas,
  campanaActiva,
  hechicerosCampana,
  onCrearHechicero,
  onGuardarHechicero,
  onEliminarHechicero,
  onDuplicarHechicero,
  onAsignarCampana,
  onSacarDeCampana,
  onUnirseCampana,
  onSalirCampana,
  mesaCampana,
  acciones,
  seccion,
  onExpulsarJugador,
  onGuardarDescripcion,
  onGuardarNotasCampana,
  onGuardarBitacoraCampana,
  onCerrarSesion,
  onAjustarVida,
  onFichaAbierta,
  buscador,
}) {
  const [vista, setVista] = useState(() => {
    try {
      return localStorage.getItem(CLAVE_VISTA) || 'inicio';
    } catch {
      return 'inicio';
    }
  });
  const [hechiceroActivoId, setHechiceroActivoId] = useState(null);
  const [eligiendoHeroe, setEligiendoHeroe] = useState(false); // ventana de hechiceros ya hechos y al azar
  // A dónde se vuelve desde la ficha o el creador: a la lista o a la campaña.
  const [origen, setOrigen] = useState('hechiceros');
  const registroMaldiciones = useMaldiciones(session);
  const maldiciones = registroMaldiciones.todas;

  // La sección se recuerda entre recargas, igual que el sistema activo.
  useEffect(() => {
    try {
      // Las vistas de detalle dependen de un id concreto: al recargar se vuelve
      // al listado en lugar de a una ficha que puede haber desaparecido.
      localStorage.setItem(CLAVE_VISTA, vista === 'ficha' || vista === 'creador' ? 'hechiceros' : vista);
    } catch {
      /* almacenamiento no disponible */
    }
  }, [vista]);

  // El hechicero activo se resuelve por id contra la lista viva, para que los
  // cambios que llegan por realtime se reflejen en la ficha abierta.
  const hechiceroActivo = hechiceros.find((h) => h.id === hechiceroActivoId) || null;

  useEffect(() => {
    if (vista === 'ficha' && !hechiceroActivo) setVista(origen);
  }, [vista, hechiceroActivo, origen]);

  // Las tiradas se comparten con la campaña de la ficha que está abierta.
  const abiertaId = vista === 'ficha' ? hechiceroActivoId : null;
  useEffect(() => {
    onFichaAbierta?.(abiertaId);
    return () => onFichaAbierta?.(null);
  }, [abiertaId, onFichaAbierta]);

  const navegar = useCallback((destino) => {
    setVista(destino);
    setHechiceroActivoId(null);
    setOrigen('hechiceros');
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  // <App> pide una sección, por ejemplo al llegar con un enlace de invitación.
  useEffect(() => {
    if (seccion) navegar(seccion.clave);
  }, [seccion, navegar]);

  const abrirHechicero = useCallback((ficha) => {
    setHechiceroActivoId(ficha.id);
    setVista('ficha');
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  const accionesCampana = {
    ...acciones,
    abrirPersonaje: (ficha) => {
      abrirHechicero(ficha);
      setOrigen('misiones');
    },
    crearPersonaje: () => {
      setEligiendoHeroe(true);
      setOrigen('misiones');
    },
  };

  return (
    <div className="hueco-dado min-h-dvh">
      <NavJujutsu
        vista={vista}
        onNavegar={navegar}
        onBuscar={buscador.abrir}
        usuario={usuario}
        modoLocal={modoLocal}
        onCerrarSesion={onCerrarSesion}
        onSalirModoLocal={onSalirModoLocal}
      />

      <BuscadorJujutsu
        abierto={buscador.abierto}
        onCerrar={buscador.cerrar}
        hechiceros={hechiceros}
        maldiciones={maldiciones}
        onNavegar={navegar}
        onAbrirHechicero={abrirHechicero}
        dirigidas={campanasDirigidas}
        jugadas={campanas}
        onAbrirCampana={acciones.abrir}
      />

      <main className="relative z-10">
        {(vista === 'inicio' || vista === 'hechiceros') && (
          <div className="px-3 sm:px-6">
            <AvisoGuia onAbrir={() => navegar('guia')} />
          </div>
        )}

        {vista === 'inicio' && (
          <DashboardJujutsu
            usuario={usuario}
            hechiceros={hechiceros}
            maldiciones={maldiciones}
            campanas={campanas}
            campanaActiva={campanaActiva}
            onIrA={navegar}
            onAbrirHechicero={abrirHechicero}
          />
        )}

        {vista === 'hechiceros' && (
          <ListaHechiceros
            hechiceros={hechiceros}
            partidas={campanas}
            session={session}
            alSeleccionar={abrirHechicero}
            alCrear={() => setEligiendoHeroe(true)}
            alEliminar={onEliminarHechicero}
            onImportar={onCrearHechicero}
            onAsignarPartida={onAsignarCampana}
            onSacarDePartida={onSacarDeCampana}
            onUnirsePartida={onUnirseCampana}
            onSalirPartida={onSalirCampana}
          />
        )}

        {eligiendoHeroe && (
          <HeroesJujutsu
            campanaId={campanaActiva?.id}
            alGuardar={onCrearHechicero}
            onPasoAPaso={() => {
              setEligiendoHeroe(false);
              setVista('creador');
            }}
            onCerrar={() => setEligiendoHeroe(false)}
          />
        )}

        {vista === 'creador' && (
          <CreadorHechicero
            campanas={campanas}
            campanaActual={campanaActiva}
            alGuardar={async (nuevo) => {
              // Si no se ha podido guardar, se queda en el creador con todo puesto.
              if (await onCrearHechicero(nuevo)) setVista(origen);
            }}
            alCancelar={() => setVista(origen)}
          />
        )}

        {vista === 'ficha' && hechiceroActivo && (
          <FichaHechicero
            key={hechiceroActivo.id}
            hechiceroInicial={hechiceroActivo}
            onGuardar={onGuardarHechicero}
            onDuplicar={onDuplicarHechicero}
            onVolver={() => navegar(origen)}
          />
        )}

        {vista === 'misiones' && (
          <PanelMisiones
            session={session}
            campanas={campanas}
            campanasDirigidas={campanasDirigidas}
            campanaActiva={campanaActiva}
            hechiceros={hechiceros}
            hechicerosCampana={hechicerosCampana}
            mesaCampana={mesaCampana}
            acciones={accionesCampana}
            onExpulsarJugador={onExpulsarJugador}
            onGuardarDescripcion={onGuardarDescripcion}
            onGuardarNotas={onGuardarNotasCampana}
            onGuardarBitacora={onGuardarBitacoraCampana}
            onExpulsarHechicero={(id) => onAsignarCampana(id, null)}
            onGuardarHechicero={onGuardarHechicero}
            onAjustarVida={onAjustarVida}
            maldiciones={maldiciones}
          />
        )}

        {vista === 'maldiciones' && <CompendioMaldiciones registro={registroMaldiciones} conSesion={Boolean(session)} />}
        {vista === 'tecnicas' && <CompendioTecnicas />}
        {vista === 'herramientas' && <CompendioHerramientas />}
        {vista === 'grados' && <CompendioGrados />}
        {vista === 'reglas' && <CompendioReglas />}
        {vista === 'manuales' && <ResumenDocumentos onNavegar={navegar} />}
        {vista === 'guia' && (
          <Suspense fallback={null}>
            <Guia onIr={navegar} />
          </Suspense>
        )}
      </main>
    </div>
  );
}
