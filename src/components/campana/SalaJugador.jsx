import { useMemo, useState } from 'react';
import { Plus } from 'lucide-react';
import { asistenciaDe, PREFIJO_NORMA, PREFIJO_NOTA } from '../../dominio/mesaCampana.js';
import { useRetrato } from '../../contexto/ContextoAjustes.jsx';
import { IniciativaEnVivo } from './IniciativaEnVivo.jsx';
import { ProximaSesion } from './ProximaSesion.jsx';
import { Tablon } from './Tablon.jsx';
import { TiradasCampana } from './TiradasCampana.jsx';

function Retrato({ resumen }) {
  const verRetrato = useRetrato();
  const foto = verRetrato(resumen.avatar);
  return <span className="cp-retrato">{foto ? <img src={foto} alt="" /> : (resumen.nombre || '?').trim().charAt(0).toUpperCase()}</span>;
}

function Ficha({ resumen, detalle, children }) {
  const { nombre, clase, nivel, pvActual, pvMaximo, condiciones } = resumen;
  const parte = pvMaximo > 0 ? Math.min(1, Math.max(0, pvActual / pvMaximo)) : 0;
  return (
    <li className="cp-ficha">
      <Retrato resumen={resumen} />
      <div className="cp-ficha-datos">
        <b>{nombre || 'Sin nombre'}</b>
        <small>
          {detalle}
          {clase} de nivel {nivel}
          {condiciones.length > 0 && `. ${condiciones.join(', ')}`}
        </small>
        <div className="cp-vida" role="meter" aria-label={`Vida de ${nombre}`} aria-valuemin={0} aria-valuemax={pvMaximo} aria-valuenow={pvActual}>
          <span className={parte > 0.5 ? '' : parte > 0.25 ? 'es-baja' : 'es-critica'} style={{ transform: `scaleX(${parte})` }} />
        </div>
      </div>
      <span className="cp-pv">
        {pvActual}
        <small>/{pvMaximo}</small>
      </span>
      {children}
    </li>
  );
}

// La campaña vista por quien juega: qué pasa ahora, su personaje, quién más hay y
// lo que comparte quien dirige. Nada de aquí cambia la partida de los demás.
export function SalaJugador({ campana, mesa, personajes, fichas, resumir, palabra, onAbrirPersonaje, onAsignar, onSacar, onGuardarPersonaje, onCrearPersonaje, extra }) {
  const [elegido, setElegido] = useState('');
  const [anadiendo, setAnadiendo] = useState(false);
  const { combate, tablon, normas, sesion, miembros, conectados, usuarioId, fallo, cargada } = mesa;

  const mios = personajes.filter((p) => p.partida_id === campana.id);
  const libres = personajes.filter((p) => p.partida_id !== campana.id);
  const idsMios = useMemo(() => new Set(personajes.filter((p) => p.partida_id === campana.id).map((p) => p.id)), [personajes, campana.id]);
  const nombres = new Map(miembros.map((m) => [m.usuario_id, m.nombre]));
  const ajenas = fichas.filter((f) => !idsMios.has(f.id) && f.propietario_id !== usuarioId);
  const sinPersonaje = miembros.filter((m) => m.usuario_id !== usuarioId && !ajenas.some((f) => f.propietario_id === m.usuario_id));

  const responder = (voy) => onGuardarPersonaje({ ...mios[0], asistencia: { sesion: sesion.fecha, voy } });

  return (
    <div className="cp-sala">
      <div className="cp-columna">
        {fallo && <p className="cp-aviso">No llegan las novedades de la campaña. Se vuelve a intentar solo.</p>}
        {campana.descripcion && <p className="cp-descripcion">{campana.descripcion}</p>}
        {combate?.lista?.length > 0 && <IniciativaEnVivo combate={combate} mios={idsMios} />}

        <section className="cp-caja">
          <h2>Tu {palabra}</h2>
          {mios.length > 0 && (
            <ul className="cp-fichas">
              {mios.map((p) => (
                <Ficha key={p.id} resumen={resumir(p)}>
                  <div className="cp-botones">
                    <button type="button" className="pz-btn" onClick={() => onSacar(p.id)}>
                      Sacar
                    </button>
                    <button type="button" className="pz-btn es-fuerte" onClick={() => onAbrirPersonaje(p)}>
                      Abrir la ficha
                    </button>
                  </div>
                </Ficha>
              ))}
            </ul>
          )}
          {(mios.length === 0 || anadiendo) && (
            <>
              <p className="cp-vacio">
                {mios.length === 0 ? 'Elige con quién juegas. Quien dirige verá su vida, su CA y sus condiciones.' : 'Entra también en la campaña. Si es para cambiar de personaje, saca después al otro.'}
              </p>
              {libres.length > 0 && (
                <form
                  className="cp-linea"
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!elegido) return;
                    onAsignar(elegido, campana.id);
                    setElegido('');
                    setAnadiendo(false);
                  }}
                >
                  <select className="pz-campo" value={elegido} onChange={(e) => setElegido(e.target.value)} aria-label={`Elige tu ${palabra}`}>
                    <option value="">Elige uno</option>
                    {libres.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.nombre || 'Sin nombre'} (nivel {p.nivel || 1}){p.partida_id ? ', ahora en otra campaña' : ''}
                      </option>
                    ))}
                  </select>
                  <button type="submit" className="pz-btn es-fuerte" disabled={!elegido}>
                    Jugar
                  </button>
                </form>
              )}
              <button type="button" className="pz-btn" onClick={onCrearPersonaje}>
                Crear un {palabra} nuevo
              </button>
            </>
          )}
          {mios.length > 0 && !anadiendo && (
            <button type="button" className="pz-btn" onClick={() => setAnadiendo(true)}>
              <Plus aria-hidden="true" /> Añadir otro {palabra}
            </button>
          )}
        </section>

        <section className="cp-caja">
          <h2>Tus compañeros</h2>
          {ajenas.length === 0 && sinPersonaje.length === 0 && <p className="cp-vacio">{cargada ? 'De momento no hay nadie más.' : 'Cargando…'}</p>}
          <ul className="cp-fichas">
            {ajenas.map((f) => {
              const quien = nombres.get(f.propietario_id) || (f.propietario_id === campana.master_id ? mesa.master : null);
              return <Ficha key={f.id} resumen={resumir(f)} detalle={quien ? `De ${quien}${conectados.includes(f.propietario_id) ? ', en línea' : ''}. ` : ''} />;
            })}
          </ul>
          {sinPersonaje.length > 0 && <p className="cp-vacio">Aún sin {palabra}: {sinPersonaje.map((m) => m.nombre).join(', ')}.</p>}
        </section>
        {extra?.({ mesa, mios, ajenas })}
      </div>

      <div className="cp-columna">
        <TiradasCampana campanaId={campana.id} />
        <ProximaSesion mesa={mesa} voy={asistenciaDe(mios, sesion)} onResponder={mios.length ? responder : null} />
        <Tablon mesa={mesa} titulo="Tablón" entradas={tablon} prefijo={PREFIJO_NOTA} conImagen />
        <Tablon mesa={mesa} titulo="Normas de la casa" entradas={normas} prefijo={PREFIJO_NORMA} />
        {cargada && !sesion && !tablon.length && !normas.length && <p className="cp-vacio cp-hueco">Aquí saldrán la próxima sesión, las imágenes y las notas que comparta quien dirige.</p>}
      </div>
    </div>
  );
}
