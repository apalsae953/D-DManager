import { lazy, Suspense, useState } from 'react';
import { ChevronRight, Copy, Library, Trash2, WandSparkles } from 'lucide-react';
import { useAvisos } from '../../contexto/ContextoAvisos.jsx';
import { prepararCampana, traerCampana } from '../../dominio/biblioteca.js';
import { PREFIJO_NORMA } from '../../dominio/mesaCampana.js';
import { useHayBiblioteca } from '../../servicios/biblioteca.js';
import { leerFilas } from '../../servicios/copiaTotal.js';
import { Biblioteca } from '../mundo/diferidas.jsx';

const CrearCampana = lazy(() => import('./CrearCampana.jsx').then((m) => ({ default: m.CrearCampana })));

// Todas las campañas de una persona: las que dirige y las que juega. Desde aquí
// se crea una o se entra en otra con su código.
export function ListaCampanas({ dirigidas, jugadas, personajes, conSesion, ejemplo, sistema, palabra, onAbrir, onCrear, onDuplicar, onEntrarConCodigo, onEliminar }) {
  const { confirmar } = useAvisos();
  const [nombre, setNombre] = useState('');
  const [codigo, setCodigo] = useState('');
  const [ocupado, setOcupado] = useState(false);
  const [asistente, setAsistente] = useState(false);
  const hayBiblioteca = useHayBiblioteca(sistema);
  const [biblioteca, setBiblioteca] = useState(false);
  const paraCompartir = async (campana) => {
    const filas = await leerFilas(campana.id, conSesion);
    return prepararCampana(campana, filas.filter((f) => f.clave_regla.startsWith(PREFIJO_NORMA)).map((f) => ({ titulo: f.titulo, texto: f.descripcion })));
  };
  const duplicar = async (campana) => {
    if (ocupado) return;
    setOcupado(true);
    await onDuplicar(campana);
    setOcupado(false);
  };

  const enviar = (hacer) => async (e) => {
    e.preventDefault();
    if (ocupado) return;
    setOcupado(true);
    await hacer();
    setOcupado(false);
  };
  const crear = enviar(async () => {
    if (!nombre.trim()) return;
    await onCrear({ nombre: nombre.trim() });
    setNombre('');
  });
  const entrar = enviar(async () => {
    if (codigo.trim() && (await onEntrarConCodigo(codigo))) setCodigo('');
  });

  const eliminar = async (campana) => {
    const seguro = await confirmar({
      titulo: `¿Borrar la campaña «${campana.nombre}»?`,
      mensaje: 'Se pierden sus notas, su bitácora y su tablón, y todos los jugadores quedan fuera. Los personajes no se borran.',
      textoConfirmar: 'Borrar campaña',
    });
    if (seguro) onEliminar(campana.id);
  };

  return (
    <div className="cp-listas">
      <section className="cp-caja">
        <h2>Diriges</h2>
        {dirigidas.length === 0 && <p className="cp-vacio">Crea una campaña e invita a tus jugadores con un enlace.</p>}
        <ul className="cp-campanas">
          {dirigidas.map((c) => (
            <li key={c.id}>
              <button type="button" className="cp-campana" onClick={() => onAbrir(c)}>
                <span>
                  <b>{c.nombre}</b>
                  {c.descripcion && <small>{c.descripcion}</small>}
                </span>
                <ChevronRight aria-hidden="true" />
              </button>
              <button type="button" className="pz-icono" disabled={ocupado} onClick={() => duplicar(c)} aria-label={`Duplicar la campaña ${c.nombre}`} title="Duplicar">
                <Copy />
              </button>
              <button type="button" className="pz-icono" onClick={() => eliminar(c)} aria-label={`Borrar la campaña ${c.nombre}`} title="Borrar">
                <Trash2 />
              </button>
            </li>
          ))}
        </ul>
        <button type="button" className="pz-btn es-fuerte" onClick={() => setAsistente(true)}>
          <WandSparkles aria-hidden="true" /> Crear paso a paso, con plantillas
        </button>
        {hayBiblioteca && conSesion && (
          <button type="button" className="pz-btn" onClick={() => setBiblioteca(true)}>
            <Library aria-hidden="true" /> Biblioteca de campañas
          </button>
        )}
        {biblioteca && (
          <Biblioteca
            sistema={sistema}
            tipo="campana"
            propias={dirigidas.map((c) => ({ clave: c.id, titulo: c.nombre, descripcion: c.descripcion, preparar: () => paraCompartir(c) }))}
            leer={(contenido) => traerCampana(contenido, sistema)}
            onUsar={onCrear}
            onCerrar={() => setBiblioteca(false)}
          />
        )}
        <form className="cp-linea" onSubmit={crear}>
          <input className="pz-campo" value={nombre} onChange={(e) => setNombre(e.target.value)} maxLength={80} placeholder={ejemplo} aria-label="Nombre de la campaña nueva" />
          <button type="submit" className="pz-btn" disabled={!nombre.trim() || ocupado}>
            Crear vacía
          </button>
        </form>
        {asistente && (
          <Suspense fallback={null}>
            <CrearCampana sistema={sistema} palabra={palabra} onCrear={onCrear} onCerrar={() => setAsistente(false)} />
          </Suspense>
        )}
      </section>

      <section className="cp-caja">
        <h2>Juegas</h2>
        {jugadas.length === 0 && conSesion && <p className="cp-vacio">Pide a quien dirige su enlace de invitación o su código.</p>}
        <ul className="cp-campanas">
          {jugadas.map((c) => {
            const mios = personajes.filter((p) => p.partida_id === c.id).map((p) => p.nombre || 'Sin nombre');
            const propia = dirigidas.some((d) => d.id === c.id);
            return (
              <li key={c.id}>
                <button type="button" className="cp-campana" onClick={() => onAbrir(c, { jugando: propia })}>
                  <span>
                    <b>{c.nombre}</b>
                    <small>
                      {mios.length ? `Con ${mios.join(' y ')}` : 'Aún sin personaje'}
                      {propia && '. También la diriges'}
                    </small>
                  </span>
                  <ChevronRight aria-hidden="true" />
                </button>
              </li>
            );
          })}
        </ul>
        {conSesion ? (
          <form className="cp-linea" onSubmit={entrar}>
            <input
              className="pz-campo cp-codigo"
              value={codigo}
              onChange={(e) => setCodigo(e.target.value.toUpperCase())}
              maxLength={20}
              autoCapitalize="characters"
              autoComplete="off"
              spellCheck={false}
              placeholder="CÓDIGO"
              aria-label="Código de invitación"
            />
            <button type="submit" className="pz-btn es-fuerte" disabled={!codigo.trim() || ocupado}>
              Unirme
            </button>
          </form>
        ) : (
          <p className="cp-vacio">Para jugar en la campaña de otra persona hace falta iniciar sesión.</p>
        )}
      </section>
    </div>
  );
}
