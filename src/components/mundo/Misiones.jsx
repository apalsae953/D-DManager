import { Plus } from 'lucide-react';
import { cambiarEn, ESTADOS_MISION, moverEn, nuevaMision, poner, quitarDe, TIPOS_MISION } from '../../dominio/mundo.js';
import { CampoVivo } from '../comunes/CampoVivo.jsx';
import { BotonPublico, Entrada, PieEntrada, useAbierta } from './piezas.jsx';

const GRUPOS = [['activa', 'En curso'], ['completada', 'Completadas'], ['fallida', 'Fallidas']];

export function Misiones({ mundo, cambiar }) {
  const [abierta, alternar, abrir] = useAbierta();
  const { misiones } = mundo;
  const poner1 = (id, cambios) => cambiar((m) => cambiarEn(m, 'misiones', id, cambios));
  const crear = () => {
    const mision = nuevaMision({ tipo: misiones.length ? 'secundaria' : 'principal' });
    cambiar((m) => poner(m, 'misiones', mision));
    abrir(mision.id);
  };

  return (
    <section className="cp-caja">
      <div className="mu-cabeza">
        <h2>Misiones</h2>
        <button type="button" className="pz-btn es-fuerte" onClick={crear}>
          <Plus aria-hidden="true" /> Nueva misión
        </button>
      </div>
      {!misiones.length && <p className="cp-vacio">Los encargos del grupo, con su recompensa y cómo acaban. Los jugadores solo ven las que tú enseñes.</p>}
      {GRUPOS.map(([estado, etiqueta]) => {
        const lista = misiones.filter((m) => m.estado === estado).sort((a, b) => (a.tipo === b.tipo ? 0 : a.tipo === 'principal' ? -1 : 1));
        if (!lista.length) return null;
        return (
          <div key={estado} className="mu-grupo">
            <h3>{etiqueta}</h3>
            <ul className="mu-lista">
              {lista.map((m) => (
                <Entrada
                  key={m.id}
                  abierta={abierta === m.id}
                  onAbrir={() => alternar(m.id)}
                  titulo={m.titulo || 'Misión sin nombre'}
                  detalle={[TIPOS_MISION[m.tipo], m.recompensa].filter(Boolean).join('. ')}
                  tono={estado === 'activa' ? (m.tipo === 'principal' ? 'es-principal' : '') : 'es-pasada'}
                  acciones={<BotonPublico publica={m.publica} onCambiar={(publica) => poner1(m.id, { publica })} que={m.titulo} />}
                >
                  <CampoVivo etiqueta="Nombre de la misión" valor={m.titulo} onCambiar={(titulo) => poner1(m.id, { titulo })} maxLength={120} />
                  <div className="mu-dos">
                    <label className="mu-campo">
                      <span className="mu-rotulo">Tipo</span>
                      <select className="pz-campo" value={m.tipo} onChange={(e) => poner1(m.id, { tipo: e.target.value })}>
                        {Object.entries(TIPOS_MISION).map(([clave, texto]) => (
                          <option key={clave} value={clave}>
                            {texto}
                          </option>
                        ))}
                      </select>
                    </label>
                    <label className="mu-campo">
                      <span className="mu-rotulo">Cómo va</span>
                      <select className="pz-campo" value={m.estado} onChange={(e) => poner1(m.id, { estado: e.target.value })}>
                        {Object.entries(ESTADOS_MISION).map(([clave, texto]) => (
                          <option key={clave} value={clave}>
                            {texto}
                          </option>
                        ))}
                      </select>
                    </label>
                  </div>
                  <CampoVivo etiqueta="Qué hay que hacer" valor={m.texto} onCambiar={(texto) => poner1(m.id, { texto })} filas={2} maxLength={2000} />
                  <CampoVivo etiqueta="Recompensa" valor={m.recompensa} onCambiar={(recompensa) => poner1(m.id, { recompensa })} maxLength={200} />
                  <CampoVivo etiqueta="Solo para ti" valor={m.notas} onCambiar={(notas) => poner1(m.id, { notas })} filas={2} maxLength={4000} />
                  <PieEntrada nombre={m.titulo || 'Misión sin nombre'} onMover={(pasos) => cambiar((x) => moverEn(x, 'misiones', m.id, pasos))} onBorrar={() => cambiar((x) => quitarDe(x, 'misiones', m.id))} />
                </Entrada>
              ))}
            </ul>
          </div>
        );
      })}
    </section>
  );
}
