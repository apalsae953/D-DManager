import { useId } from 'react';
import { Dices, Plus, Swords, X } from 'lucide-react';
import { cambiarEn, moverEn, nuevoPnj, poner, quitarDe } from '../../dominio/mundo.js';
import { pnjAlAzar } from '../../dominio/generadores.js';
import { CampoVivo } from '../comunes/CampoVivo.jsx';
import { BotonPublico, Entrada, PieEntrada, useAbierta } from './piezas.jsx';

const LARGOS = [
  ['personalidad', 'Personalidad', 'Cómo habla, qué le mueve, sus manías.'],
  ['historia', 'Historia', 'De dónde viene.'],
  ['objetivos', 'Qué quiere', ''],
  ['secreto', 'Su secreto', ''],
];

export function Pnjs({ mundo, cambiar, sistema, criaturas, onAIniciativa }) {
  const [abierto, alternar, abrir] = useAbierta();
  const conocidos = useId();
  const { pnj, facciones } = mundo;
  const poner1 = (id, cambios) => cambiar((m) => cambiarEn(m, 'pnj', id, cambios));
  const crear = (datos) => {
    const nuevo = nuevoPnj(datos);
    cambiar((m) => poner(m, 'pnj', nuevo));
    abrir(nuevo.id);
  };

  return (
    <section className="cp-caja">
      <div className="mu-cabeza">
        <h2>Personajes no jugadores</h2>
        <div className="cp-botones">
          <button type="button" className="pz-btn" onClick={() => crear(pnjAlAzar(sistema))}>
            <Dices aria-hidden="true" /> Uno al azar
          </button>
          <button type="button" className="pz-btn es-fuerte" onClick={() => crear({})}>
            <Plus aria-hidden="true" /> Nuevo personaje
          </button>
        </div>
      </div>
      {!pnj.length && <p className="cp-vacio">La gente que se cruza el grupo: aliados, villanos, taberneros. De quien enseñes, los jugadores ven el nombre, a qué se dedica y su aspecto; lo demás es tuyo.</p>}
      <datalist id={conocidos}>
        {[...pnj, ...facciones].filter((x) => x.nombre).map((x) => (
          <option key={x.id} value={x.nombre} />
        ))}
      </datalist>
      <ul className="mu-lista">
        {pnj.map((p) => {
          const cambiarCifra = (campo) => (e) => poner1(p.id, (x) => ({ cifras: { ...x.cifras, [campo]: Number(e.target.value) || 0 } }));
          const relaciones = p.relaciones || [];
          const ponerRelacion = (i, cambios) => poner1(p.id, (x) => ({ relaciones: x.relaciones.map((r, j) => (j === i ? { ...r, ...cambios } : r)) }));
          return (
            <Entrada
              key={p.id}
              abierta={abierto === p.id}
              onAbrir={() => alternar(p.id)}
              titulo={p.nombre || 'Sin nombre'}
              detalle={[p.papel, p.muerto && 'Ha muerto'].filter(Boolean).join('. ')}
              tono={p.muerto ? 'es-pasada' : ''}
              acciones={
                <>
                  {onAIniciativa && !p.muerto && (
                    <button type="button" className="pz-icono" onClick={() => onAIniciativa(p)} aria-label={`Meter a ${p.nombre} en la iniciativa`} title="A la iniciativa">
                      <Swords />
                    </button>
                  )}
                  <BotonPublico publica={p.publica} onCambiar={(publica) => poner1(p.id, { publica })} que={p.nombre} />
                </>
              }
            >
              <div className="mu-dos">
                <CampoVivo etiqueta="Nombre" valor={p.nombre} onCambiar={(nombre) => poner1(p.id, { nombre })} maxLength={80} />
                <CampoVivo etiqueta="A qué se dedica" valor={p.papel} onCambiar={(papel) => poner1(p.id, { papel })} maxLength={80} />
              </div>
              <CampoVivo etiqueta="Cómo es a simple vista" valor={p.aspecto} onCambiar={(aspecto) => poner1(p.id, { aspecto })} filas={1} maxLength={600} />
              {LARGOS.map(([campo, etiqueta, pista]) => (
                <CampoVivo key={campo} etiqueta={etiqueta} valor={p[campo]} onCambiar={(texto) => poner1(p.id, { [campo]: texto })} filas={1} maxLength={2000} placeholder={pista} />
              ))}

              <fieldset className="mu-bloque">
                <legend>Relaciones</legend>
                {relaciones.map((r, i) => (
                  <div key={i} className="mu-relacion">
                    <CampoVivo etiqueta="Con quién" valor={r.con} onCambiar={(con) => ponerRelacion(i, { con })} list={conocidos} maxLength={80} />
                    <CampoVivo etiqueta="Qué hay entre ellos" valor={r.que} onCambiar={(que) => ponerRelacion(i, { que })} maxLength={160} placeholder="Le debe la vida" />
                    <button type="button" className="pz-icono" onClick={() => poner1(p.id, (x) => ({ relaciones: x.relaciones.filter((_, j) => j !== i) }))} aria-label="Quitar esta relación" title="Quitar">
                      <X />
                    </button>
                  </div>
                ))}
                <button type="button" className="pz-btn" onClick={() => poner1(p.id, (x) => ({ relaciones: [...(x.relaciones || []), { con: '', que: '' }] }))}>
                  <Plus aria-hidden="true" /> Añadir relación
                </button>
              </fieldset>

              <fieldset className="mu-bloque">
                <legend>Para el combate</legend>
                <div className="mu-cifras">
                  {[['vida', 'Vida'], ['armadura', 'CA'], ['iniciativa', 'Iniciativa']].map(([campo, etiqueta]) => (
                    <label key={campo} className="mu-campo">
                      <span className="mu-rotulo">{etiqueta}</span>
                      <input className="pz-campo" type="number" inputMode="numeric" value={p.cifras?.[campo] ?? ''} onChange={cambiarCifra(campo)} />
                    </label>
                  ))}
                </div>
                {criaturas?.length > 0 && (
                  <label className="mu-campo">
                    <span className="mu-rotulo">O usa las cifras de</span>
                    <select
                      className="pz-campo"
                      value={p.cifras?.criatura || ''}
                      onChange={(e) => {
                        const c = criaturas.find((x) => x.id === e.target.value);
                        poner1(p.id, (x) => ({ cifras: c ? { ...x.cifras, criatura: c.id, vida: c.vida, armadura: c.armadura, iniciativa: c.iniciativa } : { ...x.cifras, criatura: null } }));
                      }}
                    >
                      <option value="">Las que he escrito yo</option>
                      {criaturas.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.nombre}
                        </option>
                      ))}
                    </select>
                  </label>
                )}
                <CampoVivo etiqueta="Ataques y habilidades" valor={p.cifras?.notas} onCambiar={(notas) => poner1(p.id, (x) => ({ cifras: { ...x.cifras, notas } }))} filas={1} maxLength={2000} placeholder="Espada corta +4, 1d6+2 perforante" />
              </fieldset>

              <label className="mu-casilla">
                <input type="checkbox" checked={Boolean(p.muerto)} onChange={(e) => poner1(p.id, { muerto: e.target.checked })} /> Ha muerto
              </label>
              <PieEntrada nombre={p.nombre || 'Sin nombre'} onMover={(pasos) => cambiar((m) => moverEn(m, 'pnj', p.id, pasos))} onBorrar={() => cambiar((m) => quitarDe(m, 'pnj', p.id))} />
            </Entrada>
          );
        })}
      </ul>
    </section>
  );
}
