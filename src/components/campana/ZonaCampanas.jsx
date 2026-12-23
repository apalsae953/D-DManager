import { CabeceraCampana } from './CabeceraCampana.jsx';
import { ListaCampanas } from './ListaCampanas.jsx';
import { SalaJugador } from './SalaJugador.jsx';

// Las campañas de un modo: la lista, la sala de quien juega o, con `children`, el
// puesto de mando de quien dirige.
export function ZonaCampanas({ campana, mesa, sistema, dirigidas, jugadas, personajes, fichas, resumir, palabra, ejemplo, conSesion, acciones, children }) {
  if (!campana) {
    const soloJugadas = jugadas.filter((c) => !dirigidas.some((d) => d.id === c.id));
    return (
      <ListaCampanas
        dirigidas={dirigidas}
        jugadas={soloJugadas}
        personajes={personajes}
        conSesion={conSesion}
        ejemplo={ejemplo}
        onAbrir={acciones.abrir}
        onCrear={acciones.crear}
        onEntrarConCodigo={acciones.entrarConCodigo}
        onEliminar={acciones.eliminar}
      />
    );
  }
  return (
    <>
      <CabeceraCampana campana={campana} mesa={mesa} sistema={sistema} onVolver={() => acciones.abrir(null)} onAbandonar={acciones.abandonar} />
      {mesa.dirijo ? (
        children
      ) : (
        <SalaJugador
          key={campana.id}
          campana={campana}
          mesa={mesa}
          personajes={personajes}
          fichas={fichas}
          resumir={resumir}
          palabra={palabra}
          onAbrirPersonaje={acciones.abrirPersonaje}
          onAsignar={acciones.asignar}
          onGuardarPersonaje={acciones.guardarPersonaje}
          onCrearPersonaje={acciones.crearPersonaje}
        />
      )}
    </>
  );
}
