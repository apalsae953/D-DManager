import { useState } from 'react';
import { Dices, FastForward, Plus, Save, Timer, X } from 'lucide-react';
import { useAvisos } from '../../contexto/ContextoAvisos.jsx';
import { useTiradasFicha } from '../../hooks/useTiradasFicha.js';
import { avisosDeFin, hayTurnos, pasarTurno, plural, ponerEfecto, TURNOS_MAXIMOS } from '../../motor/efectos.js';
import { useEnCombate } from '../../servicios/enCombate.js';

// Las muescas que quedan: se leen de un vistazo hasta diez; con más, solo la cifra.
function Cuenta({ turnos, total }) {
  if (!turnos) return <span className="ec-cuenta">Hasta que lo quites</span>;
  const muescas = Math.max(total || 0, turnos);
  return (
    <span className="ec-cuenta">
      {muescas <= 10 && (
        <span className="ec-muescas" aria-hidden="true">
          {Array.from({ length: muescas }, (_, i) => (
            <i key={i} className={i < turnos ? 'es-viva' : ''} />
          ))}
        </span>
      )}
      {turnos === 1 ? 'Último turno' : `Quedan ${turnos} turnos`}
    </span>
  );
}

// Contador de turnos de la ficha: los efectos en marcha y las partidas guardadas.
// `children` son los botones de los rasgos que ponen cosas aquí (Jujutsu).
// `soloActivo` lo esconde si no hay nada en marcha.
export function Turnos({ ficha, actualizarCampo, formula, soloActivo = false, children }) {
  const { avisar } = useAvisos();
  const { tirarDados } = useTiradasFicha(ficha);
  const [nuevo, setNuevo] = useState(null); // { nombre, turnos } mientras se escribe
  const seCuentaSolo = useEnCombate(ficha.id);
  const efectos = ficha.efectos || [];
  const guardados = ficha.guardados || [];
  if (soloActivo && !efectos.length && !guardados.length) return null;

  const siguiente = () => {
    const pasado = pasarTurno(ficha);
    actualizarCampo('efectos', pasado.efectos);
    if (guardados.length) actualizarCampo('guardados', pasado.guardados);
    avisosDeFin(pasado).forEach(([texto, titulo]) => avisar.aviso(texto, { titulo }));
  };

  const anadir = (e) => {
    e.preventDefault();
    const nombre = nuevo.nombre.trim();
    if (!nombre) return;
    const turnos = Math.min(TURNOS_MAXIMOS, Math.floor(Number(nuevo.turnos)) || 0) || null;
    actualizarCampo('efectos', ponerEfecto(efectos, { id: crypto.randomUUID(), nombre, turnos, total: turnos }));
    setNuevo(null);
  };

  return (
    <section className="ec-turnos">
      <div className="ec-turnos-cabeza">
        <h3 className="ec-titulo">Turnos</h3>
        {!soloActivo && !nuevo && (
          <button type="button" onClick={() => setNuevo({ nombre: '', turnos: '' })}>
            <Plus className="h-4 w-4" aria-hidden="true" /> Añadir efecto
          </button>
        )}
        <button type="button" className={seCuentaSolo ? undefined : 'es-turno'} disabled={!hayTurnos(ficha)} onClick={siguiente}>
          <FastForward className="h-4 w-4" aria-hidden="true" /> Siguiente turno
        </button>
      </div>

      {seCuentaSolo && hayTurnos(ficha) && <p className="ec-solo">En este combate bajan solos cuando te toca.</p>}

      {children}

      {nuevo && (
        <form className="ec-nuevo" onSubmit={anadir}>
          <input value={nuevo.nombre} onChange={(e) => setNuevo({ ...nuevo, nombre: e.target.value })} placeholder="Bendición, veneno…" aria-label="Nombre del efecto" maxLength={80} autoFocus />
          <input type="number" min="1" max={TURNOS_MAXIMOS} inputMode="numeric" value={nuevo.turnos} onChange={(e) => setNuevo({ ...nuevo, turnos: e.target.value })} placeholder="Turnos" aria-label="Cuántos turnos dura" />
          <button type="submit" className="es-turno" disabled={!nuevo.nombre.trim()}>
            Añadir
          </button>
          <button type="button" onClick={() => setNuevo(null)}>
            Cancelar
          </button>
        </form>
      )}

      {(guardados.length > 0 || efectos.length > 0) && (
        <ul className="ec-marcha">
          {guardados.map((g) => (
            <li key={g.id} className="es-partida">
              <Save aria-hidden="true" />
              <div>
                <b>
                  Partida {g.ranura}: {plural(g.pv, 'punto', 'puntos')} de golpe
                </b>
                <Cuenta {...g} />
                {g.condiciones.length > 0 && <small>Con: {g.condiciones.join(', ')}</small>}
                <input
                  value={g.lugar}
                  onChange={(e) => actualizarCampo('guardados', guardados.map((x) => (x.id === g.id ? { ...x, lugar: e.target.value } : x)))}
                  placeholder="Dónde estabas: junto a la puerta…"
                  aria-label={`Dónde estabas al guardar la partida ${g.ranura}`}
                  maxLength={120}
                />
              </div>
              <button type="button" onClick={() => actualizarCampo('guardados', guardados.filter((x) => x.id !== g.id))} aria-label={`Borrar la partida ${g.ranura}`}>
                <X />
              </button>
            </li>
          ))}
          {efectos.map((e) => {
            const notacion = e.dados && (formula ? formula(e.dados) : e.dados);
            return (
              <li key={e.id}>
                <Timer aria-hidden="true" />
                <div>
                  <b>{e.nombre}</b>
                  <Cuenta {...e} />
                </div>
                {notacion && (
                  <button type="button" onClick={() => tirarDados({ titulo: e.nombre, notacion })}>
                    <Dices className="h-4 w-4" aria-hidden="true" /> {notacion}
                  </button>
                )}
                <button type="button" onClick={() => actualizarCampo('efectos', efectos.filter((x) => x.id !== e.id))} aria-label={`Quitar ${e.nombre}`}>
                  <X />
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
