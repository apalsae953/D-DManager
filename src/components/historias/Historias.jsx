import { useEffect, useState } from 'react';
import { BookOpenText, Copy, GitBranch, Library, List, PenLine, Play, Plus, Trash2 } from 'lucide-react';
import { useAvisos } from '../../contexto/ContextoAvisos.jsx';
import { prepararHistoria, traerHistoria } from '../../dominio/biblioteca.js';
import * as H from '../../dominio/historias.js';
import { cambiarHistoria, poner, quitarDe } from '../../dominio/mundo.js';
import { usePantalla } from '../../hooks/usePantalla.js';
import { useHayBiblioteca } from '../../servicios/biblioteca.js';
import { CampoVivo } from '../comunes/CampoVivo.jsx';
import { Biblioteca } from '../mundo/diferidas.jsx';
import { Pestanas } from '../comunes/Pestanas.jsx';
import { Ventana } from '../comunes/Ventana.jsx';
import { ArbolHistoria } from './ArbolHistoria.jsx';
import { EditorEscena } from './EditorEscena.jsx';
import { JugarHistoria } from './JugarHistoria.jsx';
import { ListaHistoria } from './ListaHistoria.jsx';
import '../../estilos/mundo.css';

const MODOS = [
  { clave: 'escribir', etiqueta: 'Escribir', Icono: PenLine },
  { clave: 'dirigir', etiqueta: 'Dirigir', Icono: Play },
];

// Por dónde iba cada campaña al cambiar de pestaña: { [campaña]: { historia, modo } }.
const recuerdo = new Map();

const contar = ({ escenas, decisiones, finales }) =>
  [`${escenas} ${escenas === 1 ? 'escena' : 'escenas'}`, `${decisiones} ${decisiones === 1 ? 'decisión' : 'decisiones'}`, finales > 0 && `${finales} ${finales === 1 ? 'final' : 'finales'}`].filter(Boolean).join(', ');

// Las historias de quien dirige, cada una un árbol de escenas y decisiones. Se
// escriben aquí y se juegan desde aquí.
export function Historias({ campanaId, sistema, mundo, cambiar, fichas }) {
  const { confirmar, avisar } = useAvisos();
  const { historias } = mundo;
  const antes = recuerdo.get(campanaId);
  const [elegidaId, setElegidaId] = useState(antes?.historia || null);
  const historia = historias.find((h) => h.id === elegidaId) || historias[0];
  const [modo, setModo] = useState(antes?.modo || (historia?.actual ? 'dirigir' : 'escribir'));
  const [escenaId, setEscenaId] = useState(null);
  const ancha = usePantalla('(min-width: 1024px)');
  const [forma, setForma] = useState(() => (window.matchMedia('(min-width: 640px)').matches ? 'arbol' : 'lista'));

  const hayBiblioteca = useHayBiblioteca(sistema);
  const [biblioteca, setBiblioteca] = useState(false);

  useEffect(() => {
    recuerdo.set(campanaId, { historia: historia?.id, modo });
  }, [campanaId, historia?.id, modo]);

  const crear = (nueva) => {
    cambiar((m) => poner(m, 'historias', nueva));
    setElegidaId(nueva.id);
    setModo('escribir');
    setEscenaId(ancha ? nueva.inicio : null);
  };

  const verEjemplo = async () => {
    const { plantillasDe } = await import('../../dominio/plantillas.js');
    crear(H.historiaDeGuion(plantillasDe(sistema)[0].historia));
  };

  const botonBiblioteca = hayBiblioteca && (
    <button type="button" className="pz-btn" onClick={() => setBiblioteca(true)}>
      <Library aria-hidden="true" /> Biblioteca
    </button>
  );
  const ventanaBiblioteca = biblioteca && (
    <Biblioteca
      sistema={sistema}
      tipo="historia"
      propias={historias.map((h) => ({ clave: h.id, titulo: h.titulo, descripcion: h.resumen, preparar: () => prepararHistoria(h) }))}
      leer={traerHistoria}
      onUsar={(nueva) => {
        crear(nueva);
        avisar.exito('Ya es tuya: cambia lo que quieras.', { titulo: `«${nueva.titulo || 'La historia'}» está en tu campaña` });
      }}
      onCerrar={() => setBiblioteca(false)}
    />
  );

  if (!historia) {
    return (
      <section className="ht-vacio">
        <GitBranch aria-hidden="true" />
        <h2>Tus historias, divididas en decisiones</h2>
        <p>Escribe una escena y añade lo que pueden decidir tus jugadores. Cada decisión abre su propia rama, las ramas pueden volver a juntarse y, al jugar, sigues el camino que elija la mesa.</p>
        <div className="cp-botones">
          <button type="button" className="pz-btn es-fuerte" onClick={() => crear(H.nuevaHistoria('Mi historia'))}>
            <Plus aria-hidden="true" /> Escribir una historia
          </button>
          <button type="button" className="pz-btn" onClick={verEjemplo}>
            <BookOpenText aria-hidden="true" /> Empezar con un ejemplo
          </button>
          {botonBiblioteca}
        </div>
        {ventanaBiblioteca}
      </section>
    );
  }

  const cambiarEsta = (cambio) => cambiar((m) => cambiarHistoria(m, historia.id, cambio));
  const escena = historia.escenas[escenaId] ? escenaId : ancha ? historia.inicio : null;
  const abrirEscena = (id) => {
    setModo('escribir');
    setEscenaId(id);
  };
  // Quien pulsa un hueco del árbol pasa a escribir la escena que faltaba.
  const escribirDestino = (id, opcionId) => {
    const { escena: nueva, historia: despues } = H.escribirDestino(historia, id, opcionId);
    cambiarEsta(() => despues);
    setEscenaId(nueva);
  };
  const borrar = async () => {
    if (!(await confirmar({ titulo: `¿Borrar la historia «${historia.titulo || 'Sin título'}»?`, mensaje: `Se pierde con todas sus escenas (${contar(H.cuentas(historia))}).`, textoConfirmar: 'Borrar la historia' }))) return;
    cambiar((m) => quitarDe(m, 'historias', historia.id));
    setElegidaId(null);
    setEscenaId(null);
  };
  const duplicar = () => {
    crear(H.copiarHistoria(historia, { titulo: `${historia.titulo || 'Sin título'} (copia)` }));
    avisar.exito('Tienes una copia para cambiarla sin tocar la original.');
  };

  const pendientes = H.porCerrar(historia);
  const sueltas = H.sueltasDe(historia);
  const editor = escena && <EditorEscena key={escena} historia={historia} escenaId={escena} mundo={mundo} onCambiar={cambiarEsta} onElegir={setEscenaId} />;
  const Dibujo = forma === 'arbol' ? ArbolHistoria : ListaHistoria;

  return (
    <div className="ht">
      <div className="ht-cabeza">
        {historias.length > 1 && (
          <label className="ht-cual">
            <span className="sr-only">Historia</span>
            <select
              className="pz-campo"
              value={historia.id}
              onChange={(e) => {
                setElegidaId(e.target.value);
                setEscenaId(null);
              }}
            >
              {historias.map((h) => (
                <option key={h.id} value={h.id}>
                  {h.titulo || 'Sin título'}
                  {h.actual ? ' (en marcha)' : ''}
                </option>
              ))}
            </select>
          </label>
        )}
        <div className="cp-botones">
          <button type="button" className="pz-btn" onClick={() => crear(H.nuevaHistoria(`Historia ${historias.length + 1}`))}>
            <Plus aria-hidden="true" /> Nueva historia
          </button>
          <button type="button" className="pz-btn" onClick={duplicar}>
            <Copy aria-hidden="true" /> Duplicar
          </button>
          <button type="button" className="pz-btn" onClick={borrar}>
            <Trash2 aria-hidden="true" /> Borrar
          </button>
          {botonBiblioteca}
        </div>
      </div>
      {ventanaBiblioteca}

      <Pestanas pestanas={MODOS} activa={modo} onCambiar={setModo} etiqueta="Escribir o dirigir la historia" />

      {modo === 'dirigir' ? (
        <div className="cp-caja">
          <h2>{historia.titulo || 'Sin título'}</h2>
          <JugarHistoria historia={historia} mundo={mundo} cambiar={cambiar} fichas={fichas} onEscribir={abrirEscena} />
        </div>
      ) : (
        <>
          <div className="cp-caja">
            <CampoVivo key={`t-${historia.id}`} etiqueta="Título de la historia" valor={historia.titulo} onCambiar={(titulo) => cambiarEsta((h) => ({ ...h, titulo }))} maxLength={120} className="ht-titulo" />
            <CampoVivo key={`r-${historia.id}`} etiqueta="De qué va" valor={historia.resumen} onCambiar={(resumen) => cambiarEsta((h) => ({ ...h, resumen }))} filas={1} maxLength={1000} placeholder="Una o dos frases para acordarte. Solo lo ves tú." />
          </div>
          <div className="ht-mesa">
            <section className="cp-caja ht-dibujo">
              <div className="ht-barra">
                <p>{contar(H.cuentas(historia))}</p>
                <div className="ht-formas" role="radiogroup" aria-label="Cómo ver la historia">
                  <button type="button" role="radio" aria-checked={forma === 'arbol'} onClick={() => setForma('arbol')}>
                    <GitBranch aria-hidden="true" /> Árbol
                  </button>
                  <button type="button" role="radio" aria-checked={forma === 'lista'} onClick={() => setForma('lista')}>
                    <List aria-hidden="true" /> Lista
                  </button>
                </div>
              </div>
              <Dibujo historia={historia} elegida={escena} onElegir={setEscenaId} onEscribirDestino={escribirDestino} />
              <p className="mu-pista">Pulsa una escena para escribirla y dividirla en más decisiones.</p>
              {sueltas.length > 0 && (
                <div className="ht-sueltas">
                  <h4>Escenas sueltas</h4>
                  <p className="mu-pista">Ninguna decisión lleva a ellas. Elígelas en el «Lleva a» de alguna para engancharlas al árbol.</p>
                  <ul>
                    {sueltas.map((e) => (
                      <li key={e.id}>
                        <button type="button" className="ht-fila" data-tipo={e.tipo} aria-current={escena === e.id || undefined} onClick={() => setEscenaId(e.id)}>
                          <b>{H.tituloDe(historia, e.id)}</b>
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              {pendientes.length > 0 && (
                <details className="ht-pendientes">
                  <summary>
                    {pendientes.length === 1 ? 'Queda 1 cosa por cerrar' : `Quedan ${pendientes.length} cosas por cerrar`}
                  </summary>
                  <ul>
                    {pendientes.map((p, i) => (
                      <li key={i}>
                        <button type="button" onClick={() => setEscenaId(p.escena)}>
                          <b>{H.tituloDe(historia, p.escena)}</b> {p.texto}
                        </button>
                      </li>
                    ))}
                  </ul>
                </details>
              )}
            </section>
            {ancha && editor && <section className="cp-caja ht-panel">{editor}</section>}
          </div>
          {!ancha && editor && (
            <Ventana titulo="Escena" onCerrar={() => setEscenaId(null)} ancho="es-ancha">
              {editor}
            </Ventana>
          )}
        </>
      )}
    </div>
  );
}
