import { useState } from 'react';
import { Plus } from 'lucide-react';
import { useAvisos } from '../../../contexto/ContextoAvisos.jsx';
import { ORIGENES_RASGO, completarRasgo, rasgoNuevo } from '../../motor/propias.js';
import { EditorRasgo } from './EditorRasgo.jsx';
import { Rasgo } from './Rasgo.jsx';

// Una colección de rasgos de la ficha (`tecnicas` o `rasgos`), con su editor.
export function ListaRasgos({ titulo, vacio, boton, coleccion, de, juego, agregarA, actualizarEn, eliminarDe, soloLectura }) {
  const { confirmar } = useAvisos();
  const [editando, setEditando] = useState(null);
  const lista = (juego.hechicero[coleccion] || []).map((r) => ({ ...completarRasgo(r), id: r.id }));

  const guardar = (rasgo) => {
    if (lista.some((r) => r.id === rasgo.id)) actualizarEn(coleccion, rasgo.id, rasgo);
    else agregarA(coleccion, rasgo);
    setEditando(null);
  };
  const borrar = async (rasgo) => {
    if (await confirmar({ titulo: `¿Borrar «${rasgo.nombre}»?`, mensaje: 'Se quita de la ficha.', textoConfirmar: 'Borrar' })) eliminarDe(coleccion, rasgo.id);
  };

  return (
    <section>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <h3 className="jj-titulo text-lg">{titulo}</h3>
        {!soloLectura && (
          <button type="button" className="jj-btn" onClick={() => setEditando(rasgoNuevo({ id: crypto.randomUUID(), nivel: null, ...(de === 'rasgo' ? { accion: 'Pasiva', origen: 'clase' } : { tipo: 'otra' }) }))}>
            <Plus className="h-4 w-4" /> {boton}
          </button>
        )}
      </div>
      {lista.length === 0 ? (
        <p className="max-w-prose text-sm text-[color:var(--jj-tinta-media)]">{vacio}</p>
      ) : (
        <div className="tl-rasgos">
          {lista.map((r) => (
            <Rasgo
              key={r.id}
              rasgo={r}
              juego={juego}
              soloVer={soloLectura}
              bloqueado={r.nivel > juego.hechicero.nivel}
              etiqueta={de === 'rasgo' ? ORIGENES_RASGO.find((o) => o.clave === r.origen)?.etiqueta : undefined}
              onEditar={soloLectura ? undefined : () => setEditando(r)}
              onEliminar={soloLectura ? undefined : () => borrar(r)}
            />
          ))}
        </div>
      )}
      {editando && <EditorRasgo inicial={editando} de={de} juego={juego} onGuardar={guardar} alCerrar={() => setEditando(null)} />}
    </section>
  );
}
