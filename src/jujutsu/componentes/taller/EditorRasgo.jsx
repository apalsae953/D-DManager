import { useState } from 'react';
import { ChevronDown, Plus, Trash2 } from 'lucide-react';
import { Campo, ModalJujutsu } from '../ui.jsx';
import {
  ACCIONES, ESTADOS_RASGO, ORIGENES_RASGO, RECUPERA, TIPOS_RASGO, USOS, dadosConNumeros, opcionNueva, rasgoParaGuardar,
} from '../../motor/propias.js';

const CARACTERISTICAS = ['fue', 'des', 'con', 'int', 'sab', 'car'];

// Botones que se encienden y se apagan, para elegir varias cosas a la vez.
export function Varias({ etiqueta, opciones, valor, onCambiar }) {
  return (
    <fieldset className="tl-varias">
      <legend className="jj-etiqueta">{etiqueta}</legend>
      {opciones.map(({ clave, etiqueta: texto }) => (
        <button
          key={clave}
          type="button"
          aria-pressed={valor.includes(clave)}
          onClick={() => onCambiar(valor.includes(clave) ? valor.filter((v) => v !== clave) : [...valor, clave])}
        >
          {texto}
        </button>
      ))}
    </fieldset>
  );
}

function Pliegue({ titulo, resumen, abierto, children }) {
  return (
    <details className="tl-pliegue" open={abierto || undefined}>
      <summary>
        <ChevronDown aria-hidden="true" className="tl-flecha" />
        <b>{titulo}</b>
        <span>{resumen}</span>
      </summary>
      <div className="space-y-4">{children}</div>
    </details>
  );
}

function CamposTirada({ valor, cambiar, juego }) {
  const cuenta = valor.dados && dadosConNumeros(valor.dados, juego.hechicero, juego.derivado);
  return (
    <>
      <div className="grid gap-4 sm:grid-cols-2">
        <Campo
          etiqueta="Dados"
          ayuda={!valor.dados ? 'Puedes sumar FUE, DES, CON, INT, SAB, CAR, EM, COMP o NIVEL.' : cuenta ? `Con tu ficha de ahora: ${cuenta}` : 'No se puede tirar así. Prueba con 2d6 o 1d8 + EM.'}
        >
          <input value={valor.dados} onChange={(e) => cambiar({ dados: e.target.value })} placeholder="2d6 + DES" autoCapitalize="none" autoCorrect="off" className="jj-input" />
        </Campo>
        <Campo etiqueta="De qué son" ayuda="El tipo de daño, o si curan.">
          <input value={valor.tipoDados} onChange={(e) => cambiar({ tipoDados: e.target.value })} placeholder="de fuerza, de curación…" className="jj-input" />
        </Campo>
      </div>
      <Varias etiqueta="Salvación del objetivo" opciones={CARACTERISTICAS.map((c) => ({ clave: c, etiqueta: c.toUpperCase() }))} valor={valor.salvaciones} onCambiar={(salvaciones) => cambiar({ salvaciones })} />
      <label className="tl-casilla">
        <input type="checkbox" checked={valor.ataque} onChange={(e) => cambiar({ ataque: e.target.checked })} />
        Lleva tirada de ataque de técnica (mod. de EM + competencia)
      </label>
    </>
  );
}

// Editor de un rasgo. `de` dice para qué se usa: 'tecnica' (con nivel), 'extra'
// (técnicas sueltas) o 'rasgo' (raza, clase, dotes…).
export function EditorRasgo({ inicial, de = 'tecnica', juego, onGuardar, alCerrar }) {
  const [rasgo, setRasgo] = useState(inicial);
  const cambiar = (cambios) => setRasgo((r) => ({ ...r, ...cambios }));
  const cambiarOpcion = (id, cambios) => cambiar({ opciones: rasgo.opciones.map((o) => (o.id === id ? { ...o, ...cambios } : o)) });
  const [otraAccion, setOtraAccion] = useState(Boolean(rasgo.accion) && !ACCIONES.includes(rasgo.accion));
  const listo = Boolean(rasgo.nombre.trim());

  return (
    <ModalJujutsu
      abierto
      alCerrar={alCerrar}
      titulo={inicial.nombre ? `Editar ${inicial.nombre}` : 'Nuevo rasgo'}
      kanji="術"
      ancho="max-w-3xl"
      pie={
        <div className="flex justify-end gap-2">
          <button type="button" className="jj-btn" onClick={alCerrar}>
            Cancelar
          </button>
          <button type="button" className="jj-btn-primario" disabled={!listo} onClick={() => onGuardar(rasgoParaGuardar(rasgo))}>
            Guardar rasgo
          </button>
        </div>
      }
    >
      <div className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_7rem]">
          <Campo etiqueta="Nombre">
            <input value={rasgo.nombre} onChange={(e) => cambiar({ nombre: e.target.value })} className="jj-input" />
          </Campo>
          <Campo etiqueta="Nivel">
            <input
              type="number"
              min="1"
              max="20"
              inputMode="numeric"
              value={rasgo.nivel ?? ''}
              placeholder={de === 'tecnica' ? '1' : 'Ya'}
              onChange={(e) => cambiar({ nivel: e.target.value === '' ? null : Math.min(20, Math.max(1, Number(e.target.value) || 1)) })}
              className="jj-input"
            />
          </Campo>
        </div>
        <Campo etiqueta="Qué hace">
          <textarea rows={6} value={rasgo.texto} onChange={(e) => cambiar({ texto: e.target.value })} className="jj-input resize-y leading-relaxed" />
        </Campo>
        <div className="grid gap-4 sm:grid-cols-2">
          <Campo etiqueta="Coste de EM" ayuda="Un número. Con otra cosa, como X, se te pregunta al usarlo.">
            <input value={rasgo.costeCE} onChange={(e) => cambiar({ costeCE: e.target.value })} placeholder="Gratis" className="jj-input" />
          </Campo>
          <Campo etiqueta="Acción">
            <select
              value={otraAccion ? 'otra' : rasgo.accion}
              onChange={(e) => {
                setOtraAccion(e.target.value === 'otra');
                cambiar({ accion: e.target.value === 'otra' ? '' : e.target.value });
              }}
              className="jj-input"
            >
              <option value="">Sin indicar</option>
              {ACCIONES.map((a) => (
                <option key={a}>{a}</option>
              ))}
              <option value="otra">Otra…</option>
            </select>
            {otraAccion && (
              <input value={rasgo.accion} onChange={(e) => cambiar({ accion: e.target.value })} placeholder="Acción adicional o reacción" aria-label="Qué acción" className="jj-input mt-2" />
            )}
          </Campo>
          <Campo etiqueta="Alcance">
            <input value={rasgo.alcance} onChange={(e) => cambiar({ alcance: e.target.value })} placeholder="Cono de 6 m, 30 pies…" className="jj-input" />
          </Campo>
          <Campo etiqueta="Duración">
            <input value={rasgo.duracion} onChange={(e) => cambiar({ duracion: e.target.value })} placeholder="3 turnos" className="jj-input" />
          </Campo>
          {de === 'rasgo' ? (
            <Campo etiqueta="De dónde viene">
              <select value={rasgo.origen || 'otro'} onChange={(e) => cambiar({ origen: e.target.value })} className="jj-input">
                {ORIGENES_RASGO.map((o) => (
                  <option key={o.clave} value={o.clave}>
                    {o.etiqueta}
                  </option>
                ))}
              </select>
            </Campo>
          ) : (
            <Campo etiqueta="Tipo">
              <select value={rasgo.tipo} onChange={(e) => cambiar({ tipo: e.target.value })} className="jj-input">
                {TIPOS_RASGO.map((t) => (
                  <option key={t.clave} value={t.clave}>
                    {t.etiqueta}
                  </option>
                ))}
              </select>
            </Campo>
          )}
        </div>

        <Pliegue titulo="Dados, ataque y salvación" resumen="Para tirarlo con un botón" abierto={Boolean(rasgo.dados || rasgo.ataque || rasgo.salvaciones.length)}>
          <CamposTirada valor={rasgo} cambiar={cambiar} juego={juego} />
        </Pliegue>

        <Pliegue titulo="Usos" resumen="Si no se puede repetir siempre" abierto={Boolean(rasgo.usos)}>
          <div className="grid gap-4 sm:grid-cols-2">
            <Campo etiqueta="Cuántos">
              <select value={rasgo.usos} onChange={(e) => cambiar({ usos: e.target.value })} className="jj-input">
                {USOS.map((u) => (
                  <option key={u.clave} value={u.clave}>
                    {u.etiqueta}
                  </option>
                ))}
              </select>
            </Campo>
            {rasgo.usos && (
              <Campo etiqueta="Vuelven con">
                <select value={rasgo.recupera} onChange={(e) => cambiar({ recupera: e.target.value })} className="jj-input">
                  {RECUPERA.map((r) => (
                    <option key={r.clave} value={r.clave}>
                      {r.etiqueta}
                    </option>
                  ))}
                </select>
              </Campo>
            )}
          </div>
        </Pliegue>

        <Pliegue titulo="Opciones a elegir" resumen="Variantes de las que se usa una cada vez" abierto={rasgo.opciones.length > 0}>
          {rasgo.opciones.map((o) => (
            <div key={o.id} className="tl-opcion">
              <div className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_7rem]">
                <Campo etiqueta="Nombre de la opción">
                  <input value={o.nombre} onChange={(e) => cambiarOpcion(o.id, { nombre: e.target.value })} className="jj-input" />
                </Campo>
                <Campo etiqueta="Desde nivel">
                  <input type="number" min="1" max="20" inputMode="numeric" value={o.nivel} placeholder="Ya" onChange={(e) => cambiarOpcion(o.id, { nivel: e.target.value === '' ? '' : Math.min(20, Math.max(1, Number(e.target.value) || 1)) })} className="jj-input" />
                </Campo>
              </div>
              <Campo etiqueta="Qué hace">
                <textarea rows={3} value={o.texto} onChange={(e) => cambiarOpcion(o.id, { texto: e.target.value })} className="jj-input resize-y leading-relaxed" />
              </Campo>
              <CamposTirada valor={o} cambiar={(cambios) => cambiarOpcion(o.id, cambios)} juego={juego} />
              <button type="button" className="jj-btn" onClick={() => cambiar({ opciones: rasgo.opciones.filter((x) => x.id !== o.id) })}>
                <Trash2 className="h-4 w-4" /> Quitar esta opción
              </button>
            </div>
          ))}
          <button type="button" className="jj-btn" onClick={() => cambiar({ opciones: [...rasgo.opciones, opcionNueva()] })}>
            <Plus className="h-4 w-4" /> Añadir opción
          </button>
        </Pliegue>

        <Pliegue titulo="Estado y notas" resumen="Para lo que aún estáis probando" abierto={rasgo.estado !== 'activo' || Boolean(rasgo.nota)}>
          <EstadoYNota valor={rasgo} cambiar={cambiar} />
        </Pliegue>
      </div>
    </ModalJujutsu>
  );
}

export function EstadoYNota({ valor, cambiar }) {
  return (
    <>
      <Campo etiqueta="Estado" ayuda={ESTADOS_RASGO.find((e) => e.clave === valor.estado)?.texto}>
        <select value={valor.estado} onChange={(e) => cambiar({ estado: e.target.value })} className="jj-input">
          {ESTADOS_RASGO.map((e) => (
            <option key={e.clave} value={e.clave}>
              {e.etiqueta}
            </option>
          ))}
        </select>
      </Campo>
      <Campo etiqueta="Nota" ayuda="Dudas, cambios pensados o lo que diga quien dirige.">
        <textarea rows={2} value={valor.nota} onChange={(e) => cambiar({ nota: e.target.value })} className="jj-input resize-y leading-relaxed" />
      </Campo>
    </>
  );
}
