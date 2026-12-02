import { useCallback, useEffect, useState } from 'react';
import { NavJujutsu } from './componentes/NavJujutsu.jsx';
import { DashboardJujutsu } from './componentes/DashboardJujutsu.jsx';
import { ListaHechiceros } from './componentes/ListaHechiceros.jsx';
import { CreadorHechicero } from './componentes/CreadorHechicero.jsx';
import { FichaHechicero } from './componentes/FichaHechicero.jsx';
import { PanelMisiones } from './componentes/PanelMisiones.jsx';
import { CompendioMaldiciones } from './componentes/compendio/CompendioMaldiciones.jsx';
import { CompendioTecnicas } from './componentes/compendio/CompendioTecnicas.jsx';
import { CompendioHerramientas } from './componentes/compendio/CompendioHerramientas.jsx';
import { CompendioGrados } from './componentes/compendio/CompendioGrados.jsx';
import { CompendioReglas } from './componentes/compendio/CompendioReglas.jsx';
import { ResumenDocumentos } from './componentes/compendio/ResumenDocumentos.jsx';
import { useMaldiciones } from './hooks/useMaldiciones.js';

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
  onAsignarCampana,
  onUnirseCampana,
  onSalirCampana,
  onCrearCampana,
  onEliminarCampana,
  onSeleccionarCampana,
  onGuardarNotasCampana,
  onGuardarBitacoraCampana,
  onCerrarSesion,
}) {
  const [vista, setVista] = useState(() => {
    try {
      return localStorage.getItem(CLAVE_VISTA) || 'inicio';
    } catch {
      return 'inicio';
    }
  });
  const [hechiceroActivoId, setHechiceroActivoId] = useState(null);
  const { todas: maldiciones } = useMaldiciones();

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
    if (vista === 'ficha' && !hechiceroActivo) setVista('hechiceros');
  }, [vista, hechiceroActivo]);

  const navegar = useCallback((destino) => {
    setVista(destino);
    setHechiceroActivoId(null);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  const abrirHechicero = useCallback((ficha) => {
    setHechiceroActivoId(ficha.id);
    setVista('ficha');
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  return (
    <div className="min-h-screen">
      <NavJujutsu
        vista={vista}
        onNavegar={navegar}
        usuario={usuario}
        modoLocal={modoLocal}
        onCerrarSesion={onCerrarSesion}
        onSalirModoLocal={onSalirModoLocal}
      />

      <main className="relative z-10">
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
            alCrear={() => setVista('creador')}
            alEliminar={onEliminarHechicero}
            onAsignarPartida={onAsignarCampana}
            onUnirsePartida={onUnirseCampana}
            onSalirPartida={onSalirCampana}
          />
        )}

        {vista === 'creador' && (
          <CreadorHechicero
            campanas={campanas}
            campanaActual={campanaActiva}
            alGuardar={async (nuevo) => {
              await onCrearHechicero(nuevo);
              setVista('hechiceros');
            }}
            alCancelar={() => setVista('hechiceros')}
          />
        )}

        {vista === 'ficha' && hechiceroActivo && (
          <FichaHechicero
            key={hechiceroActivo.id}
            hechiceroInicial={hechiceroActivo}
            onGuardar={onGuardarHechicero}
            onVolver={() => navegar('hechiceros')}
          />
        )}

        {vista === 'misiones' && (
          <PanelMisiones
            session={session}
            campanasDirigidas={campanasDirigidas}
            campanaActiva={campanaActiva}
            hechicerosCampana={hechicerosCampana}
            onCrearCampana={onCrearCampana}
            onEliminarCampana={onEliminarCampana}
            onSeleccionarCampana={onSeleccionarCampana}
            onGuardarNotas={onGuardarNotasCampana}
            onGuardarBitacora={onGuardarBitacoraCampana}
            onExpulsarHechicero={(id) => onAsignarCampana(id, null)}
            onGuardarHechicero={onGuardarHechicero}
          />
        )}

        {vista === 'maldiciones' && <CompendioMaldiciones />}
        {vista === 'tecnicas' && <CompendioTecnicas />}
        {vista === 'herramientas' && <CompendioHerramientas />}
        {vista === 'grados' && <CompendioGrados />}
        {vista === 'reglas' && <CompendioReglas />}
        {vista === 'manuales' && <ResumenDocumentos onNavegar={navegar} />}
      </main>
    </div>
  );
}
