import { ChevronLeft, ChevronRight, Eye, EyeOff, Plus, Skull, Swords, Trash2, User } from 'lucide-react';
import { CampoVida, CondicionesRapidas, VidaRapida } from '../../../components/combate/FilaIniciativa.jsx';
import { useAvisos } from '../../../contexto/ContextoAvisos.jsx';
import { Placa, Vacio } from '../ui.jsx';

// El orden de combate. Mismo estado que en los otros modos, con la piel de este.
export function Iniciativa({ participantes, ronda, turnoActivoId, combateIniciado, onIniciar, onSiguiente, onAnterior, onTerminar, onQuitar, onActualizar, onAjustarVida, onAnadir }) {
  const { confirmar } = useAvisos();
  // Terminar vacía la lista entera: se pregunta antes.
  const terminar = async () => {
    if (await confirmar({ titulo: '¿Terminar el combate?', mensaje: 'Se vacía la iniciativa con la vida y las condiciones de cada participante.', textoConfirmar: 'Terminar' })) onTerminar();
  };
  return (
    <div className="tm-pila">
      <Placa>
        <div className="tm-fila es-ancha">
          <h2 className="flex items-center gap-2 text-2xl"><Swords className="h-5 w-5 text-[color:var(--tm-brasa)]" aria-hidden="true" /> Ronda {ronda}</h2>
          <div className="tm-acciones">
            {combateIniciado ? (
              <>
                <button type="button" className="pz-btn" onClick={onAnterior} aria-label="Turno anterior"><ChevronLeft aria-hidden="true" /></button>
                <button type="button" className="pz-btn es-fuerte" onClick={onSiguiente}>Siguiente turno <ChevronRight aria-hidden="true" /></button>
                <button type="button" className="pz-btn" onClick={terminar}>Terminar</button>
              </>
            ) : (
              <button type="button" className="pz-btn es-fuerte" onClick={onIniciar} disabled={!participantes.length}>Empezar el combate</button>
            )}
            <button type="button" className="pz-btn" onClick={onAnadir}><Plus aria-hidden="true" /> Añadir</button>
          </div>
        </div>
      </Placa>
      {participantes.length ? (
        <ul className="tm-turnos">
          {participantes.map((p) => (
            <Fila key={p.id} de={p} activo={p.id === turnoActivoId} onQuitar={() => onQuitar(p.id)} onActualizar={(c) => onActualizar(p.id, c)} onAjustarVida={(tipo, n) => onAjustarVida(p.id, tipo, n)} />
          ))}
        </ul>
      ) : (
        <Vacio titulo="Todavía no hay enemigos a la vista" accion={<button type="button" className="pz-btn" onClick={onAnadir}><Plus aria-hidden="true" /> Añadir a alguien</button>}>
          Pon a los héroes, a los adversarios del libro o a quien se te ocurra.
        </Vacio>
      )}
    </div>
  );
}

function Fila({ de, activo, onQuitar, onActualizar, onAjustarVida }) {
  const enemigo = !de.personaje_id;
  const nombre = de.nombre_visible;
  const caido = de.pv_maximo > 0 && de.pv_actual <= 0;
  const Icono = enemigo ? Skull : User;
  return (
    <li className={`tm-turno ${activo ? 'es-activo' : ''} ${enemigo ? 'es-enemigo' : ''} ${caido ? 'es-caido' : ''}`} aria-current={activo || undefined}>
      <div className="tm-turno-linea">
        <Icono className="tm-turno-quien" aria-label={enemigo ? 'Adversario' : 'Héroe'} />
        <input type="number" className="pz-campo es-corto" value={de.iniciativa} onChange={(e) => onActualizar({ iniciativa: Number(e.target.value) })} aria-label={`Iniciativa de ${nombre}`} title="Iniciativa" />
        <span className="fila-nombre texto-entero">{nombre}</span>
        <span className="tm-fila">
          <CampoVida nombre={nombre} valor={de.pv_actual} onFijar={(n) => onAjustarVida('fijar', n)} className="pz-campo es-corto" />
          <span>de {de.pv_maximo}</span>
          {de.pv_temporales > 0 && <span title="Puntos de golpe temporales">+{de.pv_temporales}</span>}
        </span>
        <label className="tm-fila">
          <span className="tm-nota">CA</span>
          <input type="number" className="pz-campo es-corto" value={de.clase_armadura} onChange={(e) => onActualizar({ clase_armadura: Number(e.target.value) })} />
        </label>
        <span className="tm-turno-botones">
          <button type="button" onClick={() => onActualizar({ visible_para_jugadores: !de.visible_para_jugadores })} aria-label={de.visible_para_jugadores ? `Ocultar a ${nombre} a los jugadores` : `Enseñar a ${nombre} a los jugadores`}>
            {de.visible_para_jugadores ? <Eye aria-hidden="true" /> : <EyeOff aria-hidden="true" />}
          </button>
          <button type="button" onClick={onQuitar} aria-label={`Quitar a ${nombre} de la iniciativa`}><Trash2 aria-hidden="true" /></button>
        </span>
      </div>
      <VidaRapida nombre={nombre} actual={de.pv_actual} maximo={de.pv_maximo} onAjustar={onAjustarVida} />
      <CondicionesRapidas nombre={nombre} activas={de.condiciones} onCambiar={(condiciones) => onActualizar({ condiciones })} />
    </li>
  );
}
