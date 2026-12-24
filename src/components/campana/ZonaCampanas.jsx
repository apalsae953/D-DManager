import { CabeceraCampana } from './CabeceraCampana.jsx';
import { ListaCampanas } from './ListaCampanas.jsx';
import { SalaJugador } from './SalaJugador.jsx';

// Las campañas de un modo: la lista, la sala de quien juega o, con `children`, el
// puesto de mando de quien dirige. `extraSala` pinta lo propio del modo en la sala.
export function ZonaCampanas({ campana, mesa, sistema, dirigidas, jugadas, personajes, fichas, resumir, palabra, ejemplo, conSesion, acciones, extraSala, children }) {
  if (!campana) {
    // En «Juegas» también salen las propias en las que se tiene un personaje.
    const dirijo = (c) => dirigidas.some((d) => d.id === c.id);
    const conFicha = (c) => personajes.some((p) => p.partida_id === c.id);
    const juegas = [...jugadas.filter((c) => !dirijo(c)), ...dirigidas.filter(conFicha)];
    return (
      <ListaCampanas
        dirigidas={dirigidas}
        jugadas={juegas}
        personajes={personajes}
        conSesion={conSesion}
        ejemplo={ejemplo}
        onAbrir={acciones.abrir}
        sistema={sistema}
        palabra={palabra}
        onCrear={acciones.crear}
        onDuplicar={acciones.duplicar}
        onEntrarConCodigo={acciones.entrarConCodigo}
        onEliminar={acciones.eliminar}
      />
    );
  }
  const jugando = mesa.dirijo && acciones.comoJugador;
  const vista = jugando ? { ...mesa, dirijo: false } : mesa;
  return (
    <>
      <CabeceraCampana
        campana={campana}
        mesa={mesa}
        sistema={sistema}
        jugando={jugando}
        onVerComoJugador={jugando || (mesa.dirijo && personajes.some((p) => p.partida_id === campana.id)) ? acciones.verComoJugador : null}
        onVolver={() => acciones.abrir(null)}
        onAbandonar={acciones.abandonar}
      />
      {vista.dirijo ? (
        children
      ) : (
        <SalaJugador
          key={campana.id}
          campana={campana}
          mesa={vista}
          personajes={personajes}
          fichas={fichas}
          sistema={sistema}
          resumir={resumir}
          palabra={palabra}
          onAbrirPersonaje={acciones.abrirPersonaje}
          onAsignar={acciones.asignar}
          onSacar={acciones.sacar}
          onGuardarPersonaje={acciones.guardarPersonaje}
          onCrearPersonaje={acciones.crearPersonaje}
          extra={extraSala}
        />
      )}
    </>
  );
}
