import { useState } from 'react';
import { ChevronDown, Dices, Lock, Pencil, RotateCcw, Swords, Trash2 } from 'lucide-react';
import { useTiradasFicha } from '../../../hooks/useTiradasFicha.js';
import { plural } from '../../../motor/efectos.js';
import { ESTADOS_RASGO, TIPOS_RASGO, costeDe, dadosConNumeros, describirEscalon, rasgoEnNivel } from '../../motor/propias.js';
import { usosDe } from '../../motor/enJuego.js';
import { Usar } from './Usar.jsx';
import '../../../estilos/taller.css';

const conSigno = (v) => (v >= 0 ? `+${v}` : `${v}`);

// Un rasgo de técnica, de clase o de dote: lo que hace y los botones para usarlo.
// `juego` es { hechicero, derivado, usarRasgo, actualizarCampo }; con `soloVer` no
// se gasta ni se tira. Se enseña con lo que tiene en el nivel de la ficha o, si aún no
// ha llegado, con lo que tendrá al conseguirlo.
export function Rasgo({ rasgo: escrito, juego, soloVer = false, bloqueado = false, etiqueta, abiertoAlEmpezar = false, onEditar, onEliminar, children }) {
  const [abierto, setAbierto] = useState(abiertoAlEmpezar);
  const { hechicero, derivado } = juego;
  const rasgo = rasgoEnNivel(escrito, Math.max(hechicero.nivel, escrito.nivel || 1));
  const coste = costeDe(rasgo, hechicero);
  const { maximo, gastados: usados } = usosDe(rasgo, hechicero, derivado);
  const gastados = soloVer ? 0 : usados;
  const parado = soloVer || bloqueado || rasgo.estado === 'apartado';
  const estado = ESTADOS_RASGO.find((e) => e.clave === rasgo.estado);
  const tipo = TIPOS_RASGO.find((t) => t.clave === rasgo.tipo);

  return (
    <article className="tl-rasgo" data-estado={rasgo.estado} data-bloqueado={bloqueado || undefined}>
      <div className="tl-fila">
        <button type="button" className="tl-abrir" aria-expanded={abierto} onClick={() => setAbierto(!abierto)}>
          <ChevronDown aria-hidden="true" className="tl-flecha" />
          <span className="tl-titular">
            <span className="tl-nombre">
              {rasgo.nombre || 'Sin nombre'}
              {bloqueado && <Lock aria-label="Aún no lo tienes" />}
              {rasgo.estado !== 'activo' && <em>{estado.etiqueta}</em>}
              {etiqueta && <em>{etiqueta}</em>}
            </span>
            {rasgo.original && <span className="tl-original">{rasgo.original}</span>}
            <span className="tl-datos">
              {coste && <b>{coste === '0' ? 'Gratis' : `${coste} EM`}</b>}
              {coste !== rasgo.costeCE && <span>con {rasgo.voto}</span>}
              {rasgo.accion && <span>{rasgo.accion}</span>}
              {rasgo.alcance && <span>{rasgo.alcance}</span>}
              {rasgo.duracion && <span>{rasgo.duracion}</span>}
              {maximo > 0 && (
                <span>
                  {maximo - gastados} de {plural(maximo, 'uso', 'usos')}
                </span>
              )}
              {tipo && !['lapse', 'otra'].includes(tipo.clave) && <span>{tipo.etiqueta}</span>}
            </span>
          </span>
        </button>
        {!parado && <Usar rasgo={rasgo} juego={juego} alUsar={() => setAbierto(true)} />}
      </div>

      {abierto && (
        <div className="tl-cuerpo">
          {rasgo.texto && <p className="tl-texto">{rasgo.texto}</p>}
          <Tiradas de={rasgo} juego={juego} titulo={rasgo.nombre} parado={parado} />
          <Mejoras de={rasgo} nivel={hechicero.nivel} />
          {children}

          {rasgo.opciones.length > 0 && (
            <ul className="tl-opciones">
              {rasgo.opciones.map((o) => {
                const lejos = Boolean(o.nivel && o.nivel > hechicero.nivel);
                return (
                  <li key={o.id} data-bloqueado={lejos || undefined}>
                    <h5>
                      {o.nombre || 'Sin nombre'}
                      {o.nivel && <small>Nivel {o.nivel}</small>}
                    </h5>
                    {o.original && <p className="tl-original">{o.original}</p>}
                    {o.texto && <p className="tl-texto">{o.texto}</p>}
                    <Tiradas de={o} juego={juego} titulo={o.nombre} parado={parado || lejos} />
                    <Mejoras de={o} nivel={hechicero.nivel} />
                  </li>
                );
              })}
            </ul>
          )}

          {rasgo.nota && (
            <p className="tl-nota">
              <b>Nota:</b> {rasgo.nota}
            </p>
          )}

          {(onEditar || onEliminar || gastados > 0) && (
            <div className="tl-pie">
              {gastados > 0 && (
                <button type="button" className="jj-btn" onClick={() => juego.actualizarCampo('usos_rasgos', { ...hechicero.usos_rasgos, [rasgo.id]: gastados - 1 })}>
                  <RotateCcw aria-hidden="true" /> Recuperar un uso
                </button>
              )}
              {onEditar && (
                <button type="button" className="jj-btn" onClick={onEditar}>
                  <Pencil aria-hidden="true" /> Editar
                </button>
              )}
              {onEliminar && (
                <button type="button" className="jj-btn" onClick={onEliminar}>
                  <Trash2 aria-hidden="true" /> Borrar
                </button>
              )}
            </div>
          )}
        </div>
      )}
    </article>
  );
}

// Lo que gana en niveles más altos; lo que ya se tiene sale encendido.
function Mejoras({ de, nivel }) {
  if (!de.escalado.length) return null;
  return (
    <ul className="tl-escalones">
      {de.escalado.map((e) => (
        <li key={e.id} data-alcanzado={e.nivel <= nivel || undefined}>
          <b>Nivel {e.nivel}</b> {describirEscalon(e)}
        </li>
      ))}
    </ul>
  );
}

// Ataque, salvación y dados de un rasgo o de una de sus opciones.
function Tiradas({ de, juego, titulo, parado }) {
  const { ataque, tirarDados } = useTiradasFicha(juego.hechicero);
  if (!de.ataque && !de.salvaciones.length && !de.dados) return null;
  const em = juego.derivado.energiaMaldita;
  const notacion = dadosConNumeros(de.dados, juego.hechicero, juego.derivado);
  const visible = [notacion || de.dados, de.tipoDados].filter(Boolean).join(' ');

  return (
    <div className="tl-tiradas">
      {de.salvaciones.length > 0 && (
        <span>
          Salvación de <b>{de.salvaciones.map((s) => s.toUpperCase()).join(' o ')}</b>
          {em.disponible && (
            <>
              , CD <b>{em.cd.valor}</b>
            </>
          )}
        </span>
      )}
      {de.ataque &&
        (!parado ? (
          <button type="button" className="jj-btn" onClick={() => ataque({ nombre: titulo, bono: em.ataque, danio: notacion })}>
            <Swords aria-hidden="true" /> Atacar {conSigno(em.ataque)}
          </button>
        ) : (
          <span>Tirada de ataque de técnica</span>
        ))}
      {de.dados &&
        (notacion && !parado ? (
          <button type="button" className="jj-btn" onClick={() => tirarDados({ titulo, notacion })}>
            <Dices aria-hidden="true" /> {visible}
          </button>
        ) : (
          <b>{visible}</b>
        ))}
    </div>
  );
}
