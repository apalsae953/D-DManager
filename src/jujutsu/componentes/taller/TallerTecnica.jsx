import { useState } from 'react';
import { BookOpen, ChevronDown, Download, FileUp, Library, PenLine, Plus, Sparkles, Trash2, Wand2 } from 'lucide-react';
import { useAvisos } from '../../../contexto/ContextoAvisos.jsx';
import { descargarJson } from '../../../dominio/copiaFicha.js';
import { FORMULAS_EM } from '../../../datos/jujutsu/creacion.js';
import { useHayBiblioteca } from '../../../servicios/biblioteca.js';
import { Biblioteca } from '../../../components/mundo/diferidas.jsx';
import { Campo, ModalJujutsu } from '../ui.jsx';
import {
  DOMINIO_VACIO, NIVELES_TECNICA, claseDe, completarRasgo, hacerPropia, leerTecnica, nivelesDeTecnica, prepararTecnica, rasgoNuevo, repasarTecnica, tecnicaNueva,
} from '../../motor/propias.js';
import { EditorRasgo, EstadoYNota } from './EditorRasgo.jsx';
import { ElegirTecnica } from './ElegirTecnica.jsx';
import { Rasgo } from './Rasgo.jsx';
import '../../../estilos/taller.css';

const TAMANO_MAXIMO = 2 * 1024 * 1024;

// La técnica innata, nivel a nivel: se elige del manual, se crea desde cero o se
// trae de un archivo. La usan el creador y la ficha; en la ficha, además, se gasta
// y se tira (`enJuego`). `conRepaso` enseña el repaso también a quien solo mira.
export function TallerTecnica({ juego, enJuego = false, soloLectura = false, conRepaso = false, onCambiar }) {
  const { avisar, confirmar } = useAvisos();
  const [eligiendo, setEligiendo] = useState(false);
  const [cambiando, setCambiando] = useState(false); // se enseñan otra vez los tres caminos
  const [editando, setEditando] = useState(null); // { que: 'datos' | 'rasgo' | 'dominio', valor }
  const { hechicero, derivado } = juego;
  const tecnica = hechicero.tecnica_innata;
  const propia = Boolean(tecnica?.propia);
  const editable = propia && !soloLectura;
  const hayBiblioteca = useHayBiblioteca('jujutsu') && !soloLectura;
  const [biblioteca, setBiblioteca] = useState(false);

  const cambiarPor = async (nueva) => {
    const perderia = propia && tecnica.rasgos.length > 0;
    if (perderia && !(await confirmar({ titulo: `¿Cambiar «${tecnica.nombre || 'tu técnica'}»?`, mensaje: 'La que has creado se quita de la ficha. Si la quieres guardar, descárgala antes.', textoConfirmar: 'Cambiarla' }))) return false;
    onCambiar(nueva);
    setCambiando(false);
    return true;
  };

  const crear = async () => {
    const nueva = tecnicaNueva();
    if (await cambiarPor(nueva)) setEditando({ que: 'datos', valor: nueva });
  };

  const traer = async ({ target }) => {
    const archivo = target.files[0];
    target.value = '';
    if (!archivo) return;
    try {
      if (archivo.size > TAMANO_MAXIMO) throw new Error('El archivo es demasiado grande para ser una técnica.');
      const nueva = leerTecnica(await archivo.text());
      if (await cambiarPor(nueva)) avisar.exito(`«${nueva.nombre || 'La técnica'}» ya es tuya, con ${nueva.rasgos.length} rasgos.`);
    } catch (error) {
      avisar.error(error.message, { titulo: 'No se ha podido traer' });
    }
  };

  const adaptar = () => {
    onCambiar(hacerPropia(tecnica));
    avisar.exito('Ahora puedes cambiar, quitar o añadir lo que quieras. La del manual no se toca.', { titulo: 'Técnica copiada' });
  };

  const guardarRasgo = (rasgo) => {
    const existe = tecnica.rasgos.some((r) => r.id === rasgo.id);
    const conNivel = { ...rasgo, nivel: rasgo.nivel || 1 };
    onCambiar({ ...tecnica, rasgos: existe ? tecnica.rasgos.map((r) => (r.id === rasgo.id ? conNivel : r)) : [...tecnica.rasgos, conNivel] });
    setEditando(null);
  };
  const borrarRasgo = async (rasgo) => {
    if (await confirmar({ titulo: `¿Borrar «${rasgo.nombre}»?`, mensaje: 'Se quita de tu técnica.', textoConfirmar: 'Borrar' })) onCambiar({ ...tecnica, rasgos: tecnica.rasgos.filter((r) => r.id !== rasgo.id) });
  };
  const nuevoRasgo = (nivel) => setEditando({ que: 'rasgo', valor: rasgoNuevo({ id: crypto.randomUUID(), nivel, tipo: nivel >= 11 ? 'maximum' : nivel >= 3 ? 'extension' : 'lapse' }) });

  const elegir = (
    <ElegirTecnica
      abierto={eligiendo}
      seleccionada={tecnica?.clave}
      alCerrar={() => setEligiendo(false)}
      onElegir={async (nueva) => {
        if (await cambiarPor(nueva)) setEligiendo(false);
      }}
    />
  );

  const ventanaBiblioteca = biblioteca && (
    <Biblioteca
      sistema="jujutsu"
      tipo="tecnica"
      propias={propia ? [{ clave: tecnica.clave, titulo: tecnica.nombre || '', descripcion: tecnica.descripcion, preparar: () => prepararTecnica(tecnica) }] : []}
      leer={(contenido) => {
        try {
          return leerTecnica(JSON.stringify(contenido));
        } catch {
          return null;
        }
      }}
      onUsar={cambiarPor}
      onCerrar={() => setBiblioteca(false)}
    />
  );

  if (!tecnica || cambiando) {
    return (
      <div className="tl">
        {tecnica && (
          <div className="tl-botones">
            <button type="button" className="jj-btn" onClick={() => setCambiando(false)}>
              Seguir con «{tecnica.etiqueta || tecnica.nombre || 'la de ahora'}»
            </button>
            <button type="button" className="jj-btn" onClick={() => cambiarPor(null)}>
              <Trash2 aria-hidden="true" /> Quedarme sin técnica
            </button>
          </div>
        )}
        {soloLectura ? (
          <p className="tl-vacio">Este hechicero no tiene técnica innata.</p>
        ) : (
          <div className="tl-caminos">
            <button type="button" onClick={crear}>
              <PenLine aria-hidden="true" />
              <b>Crear la mía</b>
              <span>Nivel a nivel, con sus costes, sus dados y su dominio.</span>
            </button>
            <button type="button" onClick={() => setEligiendo(true)}>
              <BookOpen aria-hidden="true" />
              <b>Elegir una del manual</b>
              <span>Tal cual, o como punto de partida para cambiarla.</span>
            </button>
            <label>
              <FileUp aria-hidden="true" />
              <b>Traerla de un archivo</b>
              <span>Una que hayas descargado o que te haya pasado alguien.</span>
              <input type="file" accept=".json,application/json" onChange={traer} />
            </label>
            {hayBiblioteca && (
              <button type="button" onClick={() => setBiblioteca(true)}>
                <Library aria-hidden="true" />
                <b>Buscarla en la biblioteca</b>
                <span>Las que ha compartido la gente, para usarlas o cambiarlas.</span>
              </button>
            )}
          </div>
        )}
        {elegir}
        {ventanaBiblioteca}
      </div>
    );
  }

  const niveles = nivelesDeTecnica(tecnica, hechicero.nivel);
  const dominio = tecnica.dominio;
  // Al crear, los niveles del manual salen aunque estén vacíos: son el guion.
  const huecos = editable ? NIVELES_TECNICA.filter((n) => !niveles.some((g) => g.nivel === n)) : [];
  const nivelDominio = dominio ? Number(dominio.nivel) || 18 : null;
  if (nivelDominio && !huecos.includes(nivelDominio) && !niveles.some((g) => g.nivel === nivelDominio)) huecos.push(nivelDominio);
  const filas = [...niveles, ...huecos.map((nivel) => ({ nivel, bloqueado: nivel > hechicero.nivel, rasgos: [] }))].sort((a, b) => a.nivel - b.nivel);
  const formula = FORMULAS_EM[claseDe(hechicero)?.formulaEM] || FORMULAS_EM['nivel-mod'];
  const energiaEnNivel = (nivel) => formula.maximo({ nivel, mod: derivado.energiaMaldita.modificador ?? 0, competencia: 2 + Math.floor((nivel - 1) / 4) });
  const avisos = editable || (propia && conRepaso) ? repasarTecnica(tecnica, energiaEnNivel) : [];

  return (
    <div className="tl">
      <header className="tl-cabecera">
        <div>
          <h3>{tecnica.etiqueta || tecnica.nombre || 'Técnica sin nombre'}</h3>
          {tecnica.etiqueta && tecnica.etiqueta !== tecnica.nombre && <p className="tl-original">{tecnica.nombre}</p>}
          {propia && <p className="tl-original">{tecnica.basadaEn ? `Técnica propia, a partir de «${tecnica.basadaEn}»` : 'Técnica propia'}</p>}
          {tecnica.descripcion && <p className="tl-texto">{tecnica.descripcion}</p>}
        </div>
        {!soloLectura && (
          <div className="tl-botones">
            {propia ? (
              <button type="button" className="jj-btn" onClick={() => setEditando({ que: 'datos', valor: tecnica })}>
                <PenLine aria-hidden="true" /> Nombre y descripción
              </button>
            ) : (
              <button type="button" className="jj-btn" onClick={adaptar}>
                <PenLine aria-hidden="true" /> Adaptarla a mi gusto
              </button>
            )}
            {propia && (
              <button type="button" className="jj-btn" onClick={() => descargarJson(prepararTecnica(tecnica), `Técnica ${tecnica.nombre}`)}>
                <Download aria-hidden="true" /> Descargar
              </button>
            )}
            {propia && hayBiblioteca && (
              <button type="button" className="jj-btn" onClick={() => setBiblioteca(true)}>
                <Library aria-hidden="true" /> Biblioteca
              </button>
            )}
            <button type="button" className="jj-btn" onClick={() => setCambiando(true)}>
              <Wand2 aria-hidden="true" /> Cambiar por otra
            </button>
          </div>
        )}
      </header>

      {ventanaBiblioteca}
      {editable && hechicero.partida_id && !hechicero.tecnica_compartida && (
        <p className="tl-aviso">Para enseñársela al grupo y que te la aprueben, entra en tu campaña y pulsa «Compartirla».</p>
      )}

      {avisos.length > 0 && (
        <details className="tl-repaso">
          <summary>
            <ChevronDown aria-hidden="true" className="tl-flecha" />
            <span>
              Repaso con el manual: <b>{avisos.length === 1 ? '1 cosa que mirar' : `${avisos.length} cosas que mirar`}</b>
            </span>
          </summary>
          <p>Compara tu técnica con las pautas del manual para crear las propias. Son avisos para hablarlos con quien dirige: no te impiden nada.</p>
          <ul>
            {avisos.map((a) => (
              <li key={a.titulo}>
                <b>{a.titulo}.</b> {a.detalle}
              </li>
            ))}
          </ul>
        </details>
      )}

      <ol className="tl-niveles">
        {filas.map(({ nivel, bloqueado, rasgos }) => (
          <li key={nivel} data-bloqueado={bloqueado || undefined}>
            <h4>
              <small>Nivel</small> {nivel}
            </h4>
            <div>
              {rasgos.map((r) => (
                <Rasgo
                  key={r.id}
                  rasgo={r}
                  juego={juego}
                  soloVer={!enJuego || soloLectura}
                  bloqueado={bloqueado}
                  onEditar={editable ? () => setEditando({ que: 'rasgo', valor: r }) : undefined}
                  onEliminar={editable ? () => borrarRasgo(r) : undefined}
                />
              ))}
              {dominio && nivelDominio === nivel && (
                <Rasgo
                  rasgo={{ ...completarRasgo({ ...dominio, tipo: 'barrera', accion: 'Turno completo', texto: [dominio.descripcion, dominio.texto].filter(Boolean).join('\n\n') }), id: 'dominio', tipo: 'otra', original: dominio.etiqueta && dominio.etiqueta !== dominio.nombre ? dominio.nombre : null }}
                  juego={juego}
                  soloVer
                  bloqueado={bloqueado}
                  etiqueta="Expansión de Dominio"
                  onEditar={editable ? () => setEditando({ que: 'dominio', valor: { ...DOMINIO_VACIO, ...dominio } }) : undefined}
                  onEliminar={editable ? () => onCambiar({ ...tecnica, dominio: null }) : undefined}
                />
              )}
              {editable && (
                <div className="tl-anadir">
                  <button type="button" onClick={() => nuevoRasgo(nivel)}>
                    <Plus aria-hidden="true" /> Añadir rasgo de nivel {nivel}
                  </button>
                  {nivel === 18 && !dominio && (
                    <button type="button" onClick={() => setEditando({ que: 'dominio', valor: DOMINIO_VACIO })}>
                      <Sparkles aria-hidden="true" /> Añadir la Expansión de Dominio
                    </button>
                  )}
                </div>
              )}
            </div>
          </li>
        ))}
      </ol>

      {elegir}

      {editando?.que === 'rasgo' && <EditorRasgo inicial={editando.valor} juego={juego} onGuardar={guardarRasgo} alCerrar={() => setEditando(null)} />}
      {editando?.que === 'datos' && (
        <EditorDatos
          titulo="Tu técnica innata"
          inicial={editando.valor}
          alCerrar={() => setEditando(null)}
          onGuardar={({ nombre, descripcion }) => {
            onCambiar({ ...tecnica, nombre, descripcion });
            setEditando(null);
          }}
        />
      )}
      {editando?.que === 'dominio' && (
        <EditorDatos
          titulo="Expansión de Dominio"
          esDominio
          inicial={editando.valor}
          alCerrar={() => setEditando(null)}
          onGuardar={(nuevo) => {
            onCambiar({ ...tecnica, dominio: nuevo });
            setEditando(null);
          }}
        />
      )}
    </div>
  );
}

// Nombre y descripción de la técnica o, con `esDominio`, los datos de su dominio.
function EditorDatos({ titulo, inicial, esDominio = false, onGuardar, alCerrar }) {
  const [datos, setDatos] = useState(inicial);
  const cambiar = (cambios) => setDatos((d) => ({ ...d, ...cambios }));
  return (
    <ModalJujutsu
      abierto
      alCerrar={alCerrar}
      titulo={titulo}
      kanji={esDominio ? '領域' : '術式'}
      pie={
        <div className="flex justify-end gap-2">
          <button type="button" className="jj-btn" onClick={alCerrar}>
            Cancelar
          </button>
          <button type="button" className="jj-btn-primario" disabled={!datos.nombre.trim()} onClick={() => onGuardar(datos)}>
            Guardar
          </button>
        </div>
      }
    >
      <div className="space-y-4">
        <Campo etiqueta="Nombre">
          <input value={datos.nombre} onChange={(e) => cambiar({ nombre: e.target.value })} className="jj-input" />
        </Campo>
        <Campo etiqueta={esDominio ? 'Cómo es por dentro' : 'En qué consiste'}>
          <textarea rows={4} value={datos.descripcion} onChange={(e) => cambiar({ descripcion: e.target.value })} className="jj-input resize-y leading-relaxed" />
        </Campo>
        {esDominio && (
          <>
            <Campo etiqueta="Golpe seguro y efectos">
              <textarea rows={5} value={datos.texto} onChange={(e) => cambiar({ texto: e.target.value })} className="jj-input resize-y leading-relaxed" />
            </Campo>
            <div className="grid grid-cols-2 gap-4">
              <Campo etiqueta="Nivel">
                <input type="number" min="1" max="20" inputMode="numeric" value={datos.nivel} onChange={(e) => cambiar({ nivel: Math.min(20, Math.max(1, Number(e.target.value) || 1)) })} className="jj-input" />
              </Campo>
              <Campo etiqueta="Coste de EM">
                <input value={datos.costeCE} onChange={(e) => cambiar({ costeCE: e.target.value })} className="jj-input" />
              </Campo>
            </div>
            <label className="tl-casilla">
              <input type="checkbox" checked={datos.letal} onChange={(e) => cambiar({ letal: e.target.checked })} />
              Es letal
            </label>
            <EstadoYNota valor={datos} cambiar={cambiar} />
          </>
        )}
      </div>
    </ModalJujutsu>
  );
}
