import { useState } from 'react';
import { ChevronLeft, ChevronRight, HeartPulse, Play, Plus, Swords } from 'lucide-react';
import { cambiarEn } from '../../dominio/mundo.js';
import { CampoVivo } from '../comunes/CampoVivo.jsx';
import { Charla } from '../campana/Charla.jsx';
import { TiradasCampana } from '../campana/TiradasCampana.jsx';
import { JugarHistoria } from '../historias/JugarHistoria.jsx';
import { Golpe } from '../ficha/EfectoVida.jsx';
import { ElegirAmbiente } from './Ambiente.jsx';
import '../../estilos/mundo.css';

// Quién es enemigo no se sabe: solo si es de la campaña o no.
function Fila({ id, nombre, detalle, actual, maximo, temporales = 0, turno, orden, onDanio, onCura }) {
  const parte = maximo > 0 ? Math.min(1, Math.max(0, actual / maximo)) : 0;
  return (
    <li className={turno ? 'es-turno' : ''}>
      {orden !== undefined && <span className="mu-orden">{orden}</span>}
      <div className="mu-quien-datos">
        <b>{nombre}</b>
        {detalle && <small>{detalle}</small>}
        <div className="cp-vida" role="meter" aria-label={`Vida de ${nombre}`} aria-valuemin={0} aria-valuemax={maximo} aria-valuenow={actual}>
          <span className={parte > 0.5 ? '' : parte > 0.25 ? 'es-baja' : 'es-critica'} style={{ transform: `scaleX(${parte})` }} />
        </div>
      </div>
      <div className="mu-acciones">
        <span className="cp-pv">
          {actual}
          <small>/{maximo}</small>
          {temporales > 0 && <small> +{temporales}</small>}
          <Golpe valor={actual} de={id} />
        </span>
        <button type="button" className="pz-icono mu-danio" onClick={onDanio} aria-label={`Hacer daño a ${nombre}`} title="Daño">
          <Swords />
        </button>
        <button type="button" className="pz-icono mu-cura" onClick={onCura} aria-label={`Curar a ${nombre}`} title="Curar">
          <HeartPulse />
        </button>
      </div>
    </li>
  );
}

// Todo lo de una partida en una sola pantalla: combate, grupo, historia, misiones,
// ambiente, tiradas y notas. Cada parte es la misma que hay en su pestaña.
export function Escritorio({ campana, mesa, mundo, cambiar, fichas, resumenes, combate, onAjustarVida, onGuardarNotas, irA, palabras }) {
  const [cantidad, setCantidad] = useState(5);
  const n = Math.max(0, Math.floor(Number(cantidad) || 0));
  const { participantes, turnoActivoId, ronda, combateIniciado } = combate;
  const activas = mundo.misiones.filter((m) => m.estado === 'activa');
  const enCurso = mundo.historias.filter((h) => h.actual);
  const [historiaId, setHistoriaId] = useState(null);
  const historia = mundo.historias.find((h) => h.id === historiaId) || enCurso.at(-1) || mundo.historias[0];
  const enCombate = new Set(participantes.map((p) => p.personaje_id));
  const fuera = resumenes.filter((r) => !enCombate.has(r.id));

  return (
    <div className="mu-escritorio">
      <div className="cp-columna">
        <section className="cp-caja">
          <div className="mu-cabeza">
            <h2>{participantes.length ? (combateIniciado ? `Combate, ronda ${ronda}` : 'Iniciativa preparada') : 'El grupo'}</h2>
            <label className="mu-cuanto">
              <span>Puntos</span>
              <input className="pz-campo" type="number" min="0" inputMode="numeric" value={cantidad} onChange={(e) => setCantidad(e.target.value)} aria-label="Puntos de daño o de cura" />
            </label>
          </div>
          {!participantes.length && !resumenes.length && <p className="cp-vacio">Aún no hay {palabras.varios} en la campaña.</p>}
          {participantes.length > 0 && (
            <>
              <ul className="mu-combate">
                {participantes.map((p) => (
                  <Fila
                    key={p.id}
                    id={p.id}
                    nombre={p.nombre_visible}
                    detalle={(p.condiciones || []).join(', ')}
                    actual={Number(p.pv_actual) || 0}
                    maximo={Number(p.pv_maximo) || 0}
                    temporales={p.pv_temporales}
                    orden={p.iniciativa}
                    turno={combateIniciado && p.id === turnoActivoId}
                    onDanio={() => combate.ajustarVida(p.id, 'danio', n)}
                    onCura={() => combate.ajustarVida(p.id, 'cura', n)}
                  />
                ))}
              </ul>
              <div className="mu-turnos">
                {combateIniciado ? (
                  <>
                    <button type="button" className="pz-icono" onClick={combate.turnoAnterior} aria-label="Turno anterior" title="Turno anterior">
                      <ChevronLeft />
                    </button>
                    <button type="button" className="pz-btn es-fuerte" onClick={combate.siguienteTurno}>
                      Siguiente turno <ChevronRight aria-hidden="true" />
                    </button>
                  </>
                ) : (
                  <button type="button" className="pz-btn es-fuerte" onClick={combate.iniciarCombate}>
                    <Play aria-hidden="true" /> Empezar el combate
                  </button>
                )}
              </div>
            </>
          )}
          {fuera.length > 0 && (
            <>
              {participantes.length > 0 && <h3 className="mu-subtitulo">Fuera del combate</h3>}
              <ul className="mu-combate">
                {fuera.map((r) => (
                  <Fila
                    key={r.id}
                    id={r.id}
                    nombre={r.nombre || 'Sin nombre'}
                    detalle={[`CA ${r.clase_armadura}`, `Percepción pasiva ${r.percepcionPasiva}`, ...r.condiciones].join('. ')}
                    actual={r.pvActual}
                    maximo={r.pvMaximo}
                    temporales={r.pvTemporales}
                    onDanio={() => onAjustarVida(r.id, 'danio', n)}
                    onCura={() => onAjustarVida(r.id, 'cura', n)}
                  />
                ))}
              </ul>
            </>
          )}
          <div className="cp-botones">
            <button type="button" className="pz-btn" onClick={combate.abrirElegir}>
              <Plus aria-hidden="true" /> Meter en la iniciativa
            </button>
            {participantes.length > 0 && (
              <button type="button" className="pz-btn" onClick={() => irA(palabras.pestanaCombate)}>
                Ver la iniciativa completa
              </button>
            )}
          </div>
        </section>
        <TiradasCampana campanaId={campana.id} />
        <Charla charla={mesa.charla} />
      </div>

      <div className="cp-columna">
        <section className="cp-caja">
          <div className="mu-cabeza">
            <h2>{historia ? historia.titulo || 'Sin título' : 'Historia'}</h2>
            {mundo.historias.length > 1 && (
              <select className="pz-campo mu-quien" value={historia.id} onChange={(e) => setHistoriaId(e.target.value)} aria-label="Qué historia">
                {mundo.historias.map((h) => (
                  <option key={h.id} value={h.id}>
                    {h.titulo || 'Sin título'}
                  </option>
                ))}
              </select>
            )}
          </div>
          {historia ? (
            <JugarHistoria historia={historia} mundo={mundo} cambiar={cambiar} fichas={fichas} compacta />
          ) : (
            <>
              <p className="cp-vacio">Escribe una historia con sus decisiones y dirígela desde aquí.</p>
              <button type="button" className="pz-btn" onClick={() => irA('historia')}>
                Escribir una historia
              </button>
            </>
          )}
        </section>
      </div>

      <div className="cp-columna">
        <ElegirAmbiente mesa={mesa} />
        <section className="cp-caja">
          <h2>Misiones en curso</h2>
          {!activas.length && <p className="cp-vacio">No hay ninguna en marcha.</p>}
          <ul className="mu-vistas">
            {activas.map((m) => (
              <li key={m.id} className={m.tipo === 'principal' ? 'es-principal' : ''}>
                <b>{m.titulo || 'Misión sin nombre'}</b>
                <div className="cp-botones">
                  <button type="button" className="pz-btn" onClick={() => cambiar((x) => cambiarEn(x, 'misiones', m.id, { estado: 'completada' }))}>
                    Completada
                  </button>
                  <button type="button" className="pz-btn" onClick={() => cambiar((x) => cambiarEn(x, 'misiones', m.id, { estado: 'fallida' }))}>
                    Fallida
                  </button>
                </div>
              </li>
            ))}
          </ul>
          <button type="button" className="pz-btn" onClick={() => irA('mundo')}>
            Abrir tu mundo
          </button>
        </section>
        <section className="cp-caja">
          <CampoVivo etiqueta="Tus notas" valor={campana.notas_master} onCambiar={onGuardarNotas} filas={5} placeholder="Lo que no quieres que se te olvide hoy." />
        </section>
      </div>
    </div>
  );
}
