import { useState } from 'react';
import { Castle, Cog, Feather, Flame, Footprints, Mountain, MoonStar, Pencil, Pickaxe, Plus, Trash2, TreePine, UserRound } from 'lucide-react';
import { EmblemaClase } from '../comunes/EmblemaClase.jsx';
import { useAvisos } from '../../contexto/ContextoAvisos.jsx';
import { HABILIDADES_INFO, NOMBRE_CARACTERISTICA } from '../../datos/datosCreacion.js';
import { CLASES_HEROE, HABILIDADES_TRASFONDO, RAZAS_HEROE } from '../../datos/heroes.js';
import { aumentosDeRaza, competenciasDeClase, conSigno, habilidadesDe, rasgosDeNivel1, rasgosDeOrigen } from '../../dominio/creador.js';
import { ModalCreadorPersonalizado } from './ModalCreadorPersonalizado.jsx';
import { Carta, CartaNueva, Fichas, Rasgos, useCapitulo } from './PiezasCreador.jsx';

const EMBLEMA_RAZA = { humano: Castle, elfo: TreePine, enano: Pickaxe, mediano: Footprints, draconido: Flame, gnomo: Cog, semielfo: Feather, semiorco: Mountain, tiefling: MoonStar };
const NOMBRE_HABILIDAD = Object.fromEntries(HABILIDADES_INFO.map((h) => [h.clave, h.nombre]));
const TODAS = HABILIDADES_INFO.map((h) => [h.clave, h.nombre]);
const enTexto = (claves = []) => claves.map((c) => NOMBRE_HABILIDAD[c]).join(' y ');

const SIN_DESHACER = { mensaje: 'No se puede deshacer.', textoConfirmar: 'Eliminar' };

export function PasoRaza({ datos, cambiar, raza, personalizados }) {
  const { confirmar } = useAvisos();
  const { razas } = personalizados;
  const [editando, setEditando] = useState(null); // null | 'nueva' | raza
  const [subraza, setSubraza] = useState(null); // null | 'nueva' | nombre
  const { nodos, fallo } = useCapitulo(RAZAS_HEROE[raza.clave] && '2014/razas');
  const reglas = RAZAS_HEROE[raza.clave];

  const elegir = (r) => cambiar({ raza: r.nombre, subraza: r.subrazas[0] || '', libres: [], habilidadesRaza: [], trucosRaza: [] });

  const eliminarRaza = async (r) => {
    if (!(await confirmar({ titulo: `¿Eliminar la raza ${r.nombre}?`, ...SIN_DESHACER }))) return;
    personalizados.eliminarRaza(r.clave);
    if (datos.raza === r.nombre) elegir(razas[0]);
  };

  const eliminarSubraza = async (nombre) => {
    if (!(await confirmar({ titulo: `¿Eliminar la subraza ${nombre}?`, ...SIN_DESHACER }))) return;
    personalizados.eliminarSubraza(raza.clave, nombre);
    if (datos.subraza === nombre) cambiar({ subraza: '' });
  };

  const guardarRaza = ({ nombre, subrazas }) => {
    if (editando === 'nueva') {
      elegir(personalizados.crearRaza(nombre, subrazas));
      return;
    }
    personalizados.editarRaza(editando.clave, { nombre, subrazas });
    if (datos.raza === editando.nombre) cambiar({ raza: nombre, subraza: subrazas.includes(datos.subraza) ? datos.subraza : subrazas[0] || '' });
  };

  const guardarSubraza = (nombre) => {
    if (subraza === 'nueva') personalizados.agregarSubraza(raza.clave, nombre);
    else personalizados.editarSubraza(raza.clave, subraza, nombre);
    if (subraza === 'nueva' || datos.subraza === subraza) cambiar({ subraza: nombre });
  };

  return (
    <>
      <ul className="fj-cartas">
        {razas.map((r) => {
          const Icono = EMBLEMA_RAZA[r.clave] || UserRound;
          return (
            <Carta
              key={r.clave}
              nombre={r.nombre}
              emblema={<Icono strokeWidth={1.25} />}
              elegida={datos.raza === r.nombre}
              onElegir={() => elegir(r)}
              onEditar={r.personalizada ? () => setEditando(r) : undefined}
              onEliminar={() => eliminarRaza(r)}
            />
          );
        })}
        <CartaNueva onClick={() => setEditando('nueva')}>Crear raza</CartaNueva>
      </ul>

      <section>
        <h3>Subraza{raza.subrazas.length === 0 && ' (si quieres)'}</h3>
        <ul className="fj-fichas">
          {raza.subrazas.map((nombre) => (
            <li key={nombre}>
              <button type="button" className="fj-ficha" aria-pressed={datos.subraza === nombre} onClick={() => cambiar({ subraza: nombre })}>
                {nombre}
              </button>
              {raza.subrazasPersonalizadas.includes(nombre) && (
                <>
                  <button type="button" className="pz-icono" onClick={() => setSubraza(nombre)} aria-label={`Editar ${nombre}`}>
                    <Pencil />
                  </button>
                  <button type="button" className="pz-icono" onClick={() => eliminarSubraza(nombre)} aria-label={`Eliminar ${nombre}`}>
                    <Trash2 />
                  </button>
                </>
              )}
            </li>
          ))}
          <li>
            <button type="button" className="fj-ficha es-nueva" onClick={() => setSubraza('nueva')}>
              <Plus aria-hidden="true" /> Crear subraza
            </button>
          </li>
        </ul>
      </section>

      {reglas?.habilidadesLibres && (
        <section>
          <h3>Se le dan bien dos cosas más</h3>
          <Fichas
            opciones={TODAS}
            cuantas={reglas.habilidadesLibres}
            elegidas={datos.habilidadesRaza}
            puestas={habilidadesDe({ ...datos, habilidadesRaza: [] }, raza)}
            onCambiar={(habilidadesRaza) => cambiar({ habilidadesRaza })}
          />
        </section>
      )}

      {!reglas && <p className="fj-nota">Esta raza es tuya. Sus rasgos se escriben luego en la ficha, en la pestaña «Rasgos».</p>}
      {reglas?.subraza && datos.subraza && datos.subraza !== reglas.subraza && (
        <p className="fj-nota">«{datos.subraza}» no viene en el reglamento libre: aquí salen los rasgos de {datos.raza.toLowerCase()}, y los de la subraza se escriben luego en la ficha.</p>
      )}
      <Rasgos key={`${raza.clave}-${datos.subraza}`} titulo={`Lo que da ser ${(datos.subraza || datos.raza).toLowerCase()}`} rasgos={nodos && rasgosDeOrigen(nodos, raza, datos.subraza)} fallo={fallo} />

      {editando && <ModalCreadorPersonalizado tipo="raza" valorInicial={editando === 'nueva' ? null : editando} alCerrar={() => setEditando(null)} onGuardar={guardarRaza} />}
      {subraza && (
        <ModalCreadorPersonalizado tipo="subraza" contexto={raza.nombre} valorInicial={subraza === 'nueva' ? null : { nombre: subraza }} alCerrar={() => setSubraza(null)} onGuardar={guardarSubraza} />
      )}
    </>
  );
}

export function PasoClase({ datos, cambiar, raza, clase, personalizados }) {
  const { confirmar } = useAvisos();
  const { clases } = personalizados;
  const [editando, setEditando] = useState(null); // null | 'nueva' | clase
  const reglas = CLASES_HEROE[clase.clave];
  const { nodos, fallo } = useCapitulo(reglas && `2014/${clase.clave}`);

  // El equipo de partida y las habilidades dependen de la clase.
  const elegir = (nombre) => nombre !== datos.clase && cambiar({ clase: nombre, equipo: {}, habilidadesClase: [], subclase: '', trucos: [], trucosRaza: [], conjuros: [] });

  const eliminar = async (c) => {
    if (!(await confirmar({ titulo: `¿Eliminar la clase ${c.nombre}?`, ...SIN_DESHACER }))) return;
    personalizados.eliminarClase(c.clave);
    if (datos.clase === c.nombre) elegir('Guerrero');
  };

  const guardar = ({ nombre, dadoGolpe }) => {
    if (editando === 'nueva') {
      elegir(personalizados.crearClase(nombre, dadoGolpe).nombre);
      return;
    }
    personalizados.editarClase(editando.clave, { nombre, dadoGolpe });
    if (datos.clase === editando.nombre) cambiar({ clase: nombre });
  };

  return (
    <>
      <ul className="fj-cartas">
        {clases.map((c) => (
          <Carta
            key={c.clave}
            nombre={c.nombre}
            detalle={`d${c.dadoGolpe} de golpe`}
            emblema={<EmblemaClase clase={c.clave} tamano="h-1/2 w-1/2" />}
            elegida={datos.clase === c.nombre}
            onElegir={() => elegir(c.nombre)}
            onEditar={c.personalizada ? () => setEditando(c) : undefined}
            onEliminar={() => eliminar(c)}
          />
        ))}
        <CartaNueva onClick={() => setEditando('nueva')}>Crear clase</CartaNueva>
      </ul>

      {clase.subclases?.length > 0 && (
        <section>
          <h3>{clase.nombreSubclase}</h3>
          {clase.nivelSubclase === 1 ? (
            <>
              <p className="fj-nota">Es la subclase de {clase.nombre.toLowerCase()}, y la tuya se elige ya a nivel 1.</p>
              <Fichas opciones={clase.subclases.map((s) => [s, s])} cuantas={1} elegidas={datos.subclase ? [datos.subclase] : []} onCambiar={([subclase = '']) => cambiar({ subclase })} />
              {datos.subclase && reglas?.subclase !== datos.subclase && <p className="fj-nota">«{datos.subclase}» no viene en el reglamento libre: lo que te da se escribe luego en la ficha, en la pestaña «Rasgos».</p>}
            </>
          ) : (
            <p className="fj-nota">
              La subclase se elige al llegar al nivel {clase.nivelSubclase}, y la ficha te la pedirá sola. Podrás ser: {clase.subclases.join(', ')}.
            </p>
          )}
        </section>
      )}

      {reglas && (
        <section>
          <h3>Elige {reglas.eligeHabilidades} habilidades</h3>
          <Fichas
            opciones={reglas.habilidades === 'todas' ? TODAS : reglas.habilidades.map((h) => [h, NOMBRE_HABILIDAD[h]])}
            cuantas={reglas.eligeHabilidades}
            elegidas={datos.habilidadesClase}
            puestas={habilidadesDe({ ...datos, habilidadesClase: [] }, raza)}
            onCambiar={(habilidadesClase) => cambiar({ habilidadesClase })}
          />
        </section>
      )}

      {nodos && (
        <section>
          <h3>Qué sabe usar</h3>
          <dl className="fj-datos">
            {competenciasDeClase(nodos).filter(([que]) => que !== 'Habilidades').map(([que, cuales]) => (
              <div key={que}>
                <dt>{que}</dt>
                <dd>{cuales}</dd>
              </div>
            ))}
          </dl>
        </section>
      )}
      {!reglas && <p className="fj-nota">Esta clase es tuya. Sus rasgos y su equipo se ponen luego en la ficha.</p>}
      <Rasgos key={clase.clave} titulo={`Con qué empieza (${clase.nombre.toLowerCase()} de nivel 1)`} rasgos={nodos && rasgosDeNivel1(nodos)} fallo={fallo} />

      {editando && <ModalCreadorPersonalizado tipo="clase" valorInicial={editando === 'nueva' ? null : editando} alCerrar={() => setEditando(null)} onGuardar={guardar} />}
    </>
  );
}

export function PasoTrasfondo({ datos, cambiar, personalizados }) {
  const { confirmar } = useAvisos();
  const { trasfondos, esTrasfondoPersonalizado } = personalizados;
  const [editando, setEditando] = useState(null); // null | 'nueva' | nombre

  const eliminar = async (nombre) => {
    if (!(await confirmar({ titulo: `¿Eliminar el trasfondo ${nombre}?`, ...SIN_DESHACER }))) return;
    personalizados.eliminarTrasfondo(nombre);
    if (datos.trasfondo === nombre) cambiar({ trasfondo: '' });
  };

  const guardar = (nombre) => {
    if (editando === 'nueva') personalizados.crearTrasfondo(nombre);
    else personalizados.editarTrasfondo(editando, nombre);
    if (editando === 'nueva' || datos.trasfondo === editando) cambiar({ trasfondo: nombre });
  };

  return (
    <>
      <ul className="fj-cartas es-anchas">
        {trasfondos.map((t) => {
          const propio = esTrasfondoPersonalizado(t);
          return (
            <Carta
              key={t}
              nombre={t}
              detalle={propio ? 'Creado por ti' : enTexto(HABILIDADES_TRASFONDO[t])}
              elegida={datos.trasfondo === t}
              onElegir={() => cambiar({ trasfondo: t })}
              onEditar={propio ? () => setEditando(t) : undefined}
              onEliminar={() => eliminar(t)}
            />
          );
        })}
        <CartaNueva onClick={() => setEditando('nueva')}>Crear trasfondo</CartaNueva>
      </ul>
      <p className="fj-nota">Debajo de cada uno, las dos habilidades que da: se apuntan solas en la ficha.</p>
      {editando && (
        <ModalCreadorPersonalizado tipo="trasfondo" valorInicial={editando === 'nueva' ? null : { nombre: editando }} alCerrar={() => setEditando(null)} onGuardar={guardar} />
      )}
    </>
  );
}

// «Destreza +2, Inteligencia +1»
export const textoAumentos = (raza, datos) =>
  Object.entries(aumentosDeRaza(raza.clave, datos.subraza, datos.libres)).map(([c, n]) => `${NOMBRE_CARACTERISTICA[c]} ${conSigno(n)}`).join(', ');
