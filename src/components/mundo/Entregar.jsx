import { useState } from 'react';
import { Gift } from 'lucide-react';
import { useAvisos } from '../../contexto/ContextoAvisos.jsx';
import { PREFIJO_REGALO } from '../../dominio/mesaCampana.js';
import { decirCosas, hayCosas, monedasDe } from '../../dominio/objetos.js';
import { SISTEMA_JUJUTSU, SISTEMA_TIERRA_MEDIA } from '../../dominio/sistemas.js';

// Lo que quien dirige entrega queda esperando en la sala de ese jugador.
export function useEntregar(mesa, fichas) {
  const { avisar } = useAvisos();
  return async (para, cosas, nota = '') => {
    const ok = await mesa.guardar(PREFIJO_REGALO + crypto.randomUUID(), { titulo: decirCosas(cosas), texto: nota, valor: { para, ...cosas } });
    if (ok) avisar.exito(`${decirCosas(cosas)}. Lo tiene esperando en la campaña.`, { titulo: `Para ${fichas.find((f) => f.id === para)?.nombre || 'el grupo'}` });
    return ok;
  };
}

export function ElegirQuien({ fichas, onElegir, etiqueta = 'Dárselo a…' }) {
  if (!fichas.length) return null;
  return (
    <select className="pz-campo mu-quien" value="" onChange={(e) => e.target.value && onElegir(e.target.value)} aria-label={etiqueta}>
      <option value="">{etiqueta}</option>
      {fichas.map((f) => (
        <option key={f.id} value={f.id}>
          {f.nombre || 'Sin nombre'}
        </option>
      ))}
    </select>
  );
}

const VACIA = { nombre: '', cantidad: 1, descripcion: '', dinero: '', moneda: 'po', nota: '' };

// El objeto suelto, con la forma que tiene en las fichas de cada modo.
const FORMAS = {
  [SISTEMA_JUJUTSU]: (nombre, cantidad, notas) => ({ id: 'nuevo', nombre, tipo: 'Objeto', subtipo: '', ca_base: '', cantidad, notas, equipado: false }),
  [SISTEMA_TIERRA_MEDIA]: (nombre, cantidad, notas) => ({ id: 'nuevo', nombre, tipo: 'Equipo', cantidad, peso: 0, notas, equipado: false }),
};
const formaDnd = (nombre, cantidad, descripcion) => ({ id_instancia: 'nuevo', nombre, tipo: 'Otro', subtipo: '', coste: '—', peso: '—', cantidad, descripcion, equipado: false });

// Cualquier cosa escrita a mano: una carta, una llave, unas monedas.
export function EntregarAMano({ mesa, fichas, sistema }) {
  const entregar = useEntregar(mesa, fichas);
  const [cosa, setCosa] = useState(VACIA);
  const jujutsu = sistema === SISTEMA_JUJUTSU;
  const poner = (campo) => (e) => setCosa((c) => ({ ...c, [campo]: e.target.value }));
  const suma = Math.max(0, Math.floor(Number(cosa.dinero) || 0));
  const nombre = cosa.nombre.trim();
  const cantidad = Math.max(1, Math.floor(Number(cosa.cantidad) || 1));
  const objeto = (FORMAS[sistema] || formaDnd)(nombre, cantidad, cosa.descripcion.trim());
  const cosas = { objetos: nombre ? [{ lista: 'equipo', objeto }] : [], ...(jujutsu ? { dinero: suma } : { monedas: suma ? { [cosa.moneda]: suma } : {} }) };
  const listo = hayCosas(cosas);

  return (
    <section className="cp-caja">
      <h2>Entregar algo</h2>
      {!fichas.length ? (
        <p className="cp-vacio">Cuando haya personajes en la campaña podrás darles objetos y dinero desde aquí.</p>
      ) : (
        <>
          <div className="mu-dos">
            <label className="mu-campo">
              <span className="mu-rotulo">Objeto</span>
              <input className="pz-campo" value={cosa.nombre} onChange={poner('nombre')} maxLength={120} placeholder={jujutsu ? 'Llave del sótano' : 'Carta lacrada'} />
            </label>
            <div className="mu-cifras">
              <label className="mu-campo">
                <span className="mu-rotulo">Cantidad</span>
                <input className="pz-campo" type="number" min="1" inputMode="numeric" value={cosa.cantidad} onChange={poner('cantidad')} />
              </label>
              <label className="mu-campo">
                <span className="mu-rotulo">{jujutsu ? 'Dinero ($)' : 'Monedas'}</span>
                <input className="pz-campo" type="number" min="0" inputMode="numeric" value={cosa.dinero} onChange={poner('dinero')} placeholder="0" />
              </label>
              {!jujutsu && (
                <label className="mu-campo">
                  <span className="mu-rotulo">De</span>
                  <select className="pz-campo" value={cosa.moneda} onChange={poner('moneda')}>
                    {monedasDe(sistema).map(([m, etiqueta]) => (
                      <option key={m} value={m}>
                        {etiqueta.toLowerCase()}
                      </option>
                    ))}
                  </select>
                </label>
              )}
            </div>
          </div>
          <label className="mu-campo">
            <span className="mu-rotulo">Qué es</span>
            <textarea className="pz-campo" rows={2} value={cosa.descripcion} onChange={poner('descripcion')} maxLength={2000} />
          </label>
          <div className="cp-botones">
            {listo ? (
              <ElegirQuien
                fichas={fichas}
                onElegir={async (para) => {
                  if (await entregar(para, cosas)) setCosa(VACIA);
                }}
              />
            ) : (
              <p className="mu-pista">
                <Gift aria-hidden="true" /> Escribe un objeto o una cantidad de dinero.
              </p>
            )}
          </div>
        </>
      )}
      {mesa.regalos.length > 0 && (
        <ul className="mu-vistas">
          {mesa.regalos.map((r) => (
            <li key={r.id}>
              <b>{r.titulo}</b>
              <small>Esperando a que lo coja {fichas.find((f) => f.id === r.para)?.nombre || 'alguien que ya no está'}</small>
              <button type="button" className="pz-btn" onClick={() => mesa.quitar(PREFIJO_REGALO + r.id)}>
                Retirarlo
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
