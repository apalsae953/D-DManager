import { useEffect, useRef, useState } from 'react';
import { ImagePlus, Pencil, Plus, Trash2, X } from 'lucide-react';
import { useAvisos } from '../../contexto/ContextoAvisos.jsx';
import { PREFIJO_IMAGEN } from '../../dominio/mesaCampana.js';
import { reducirImagen } from '../../servicios/imagenes.js';
import { Ventana } from '../comunes/Ventana.jsx';

const fechaCorta = (f) => new Date(f).toLocaleDateString('es-ES', { day: 'numeric', month: 'long' });

function ImagenNota({ mesa, nota, onAmpliar }) {
  const [imagen, setImagen] = useState(null);
  const { pedirImagen } = mesa;
  const { id, conImagen: version } = nota;
  useEffect(() => {
    let vivo = true;
    pedirImagen(id).then((datos) => vivo && setImagen(datos));
    return () => {
      vivo = false;
    };
  }, [pedirImagen, id, version]);
  if (!imagen) return null;
  return (
    <button type="button" className="cp-imagen" onClick={() => onAmpliar({ imagen, titulo: nota.titulo })} aria-label={`Ampliar la imagen de «${nota.titulo}»`}>
      <img src={imagen} alt="" />
    </button>
  );
}

function Editor({ entrada, conImagen, mesa, onGuardar, onCerrar }) {
  const { avisar } = useAvisos();
  const [titulo, setTitulo] = useState(entrada?.titulo || '');
  const [texto, setTexto] = useState(entrada?.texto || '');
  // undefined: la imagen que hubiera se queda como está.
  const [imagen, setImagen] = useState(undefined);
  const [guardando, setGuardando] = useState(false);
  const archivo = useRef(null);
  const tiene = imagen === undefined ? Boolean(entrada?.conImagen) : Boolean(imagen);

  const elegir = async (e) => {
    const [elegido] = e.target.files;
    e.target.value = '';
    if (!elegido) return;
    try {
      setImagen(await reducirImagen(elegido, { lado: 1200, calidad: 0.78 }));
    } catch (error) {
      avisar.error(error.message);
    }
  };
  const enviar = async (e) => {
    e.preventDefault();
    if (!titulo.trim() || guardando) return;
    setGuardando(true);
    const id = entrada?.id || crypto.randomUUID();
    // La imagen va antes: cuando llegue el aviso de la nota ya se puede pedir.
    const lista = !imagen || (await mesa.guardar(PREFIJO_IMAGEN + id, { titulo: 'Imagen', valor: { imagen } }));
    const bien = lista && (await onGuardar(id, { titulo: titulo.trim(), texto: texto.trim(), valor: tiene ? { con_imagen: imagen ? Date.now() : entrada.conImagen } : {} }));
    if (bien && imagen === null && entrada?.conImagen) mesa.quitar(PREFIJO_IMAGEN + id);
    setGuardando(false);
    if (bien) onCerrar();
  };

  return (
    <form className="cp-form" onSubmit={enviar}>
      <input className="pz-campo" value={titulo} onChange={(e) => setTitulo(e.target.value)} maxLength={120} placeholder="Título" aria-label="Título" autoFocus />
      <textarea className="pz-campo" rows={4} value={texto} onChange={(e) => setTexto(e.target.value)} maxLength={4000} placeholder="Texto (opcional)" aria-label="Texto" />
      {conImagen && (
        <div className="cp-adjunto">
          {imagen && <img src={imagen} alt="Imagen elegida" />}
          <button type="button" className="pz-btn" onClick={() => archivo.current.click()}>
            <ImagePlus aria-hidden="true" /> {tiene ? 'Cambiar la imagen' : 'Añadir una imagen'}
          </button>
          {tiene && (
            <button type="button" className="pz-btn" onClick={() => setImagen(null)}>
              <X aria-hidden="true" /> Quitarla
            </button>
          )}
          <input ref={archivo} type="file" accept="image/*" className="hidden" onChange={elegir} aria-label="Imagen de la nota" />
        </div>
      )}
      <div className="cp-botones">
        <button type="button" className="pz-btn" onClick={onCerrar}>
          Cancelar
        </button>
        <button type="submit" className="pz-btn es-fuerte" disabled={!titulo.trim() || guardando}>
          {guardando ? 'Guardando…' : entrada ? 'Guardar' : 'Publicar'}
        </button>
      </div>
    </form>
  );
}

// Lista que escribe quien dirige y leen los jugadores. Vale para el tablón (con
// imágenes) y para las normas de la casa.
export function Tablon({ mesa, titulo, entradas, prefijo, conImagen = false, vacio, nueva }) {
  const { confirmar } = useAvisos();
  const [editando, setEditando] = useState(null); // null | 'nueva' | id
  const [ampliada, setAmpliada] = useState(null);
  const { dirijo } = mesa;
  if (!dirijo && !entradas.length) return null;

  const guardar = (id, datos) => mesa.guardar(prefijo + id, datos);
  const borrar = async (e) => {
    if (await confirmar({ titulo: `¿Quitar «${e.titulo}»?`, mensaje: 'Deja de verse para toda la mesa.', textoConfirmar: 'Quitar' })) {
      mesa.quitar(prefijo + e.id, ...(e.conImagen ? [PREFIJO_IMAGEN + e.id] : []));
    }
  };

  return (
    <section className="cp-caja">
      <h2>{titulo}</h2>
      {!entradas.length && editando !== 'nueva' && <p className="cp-vacio">{vacio}</p>}
      {entradas.length > 0 && (
        <ul className="cp-notas">
          {entradas.map((e) =>
            editando === e.id ? (
              <li key={e.id}>
                <Editor entrada={e} conImagen={conImagen} mesa={mesa} onGuardar={guardar} onCerrar={() => setEditando(null)} />
              </li>
            ) : (
              <li key={e.id}>
                <div className="cp-nota-titulo">
                  <h3>{e.titulo}</h3>
                  {dirijo && (
                    <span>
                      <button type="button" className="pz-icono" onClick={() => setEditando(e.id)} aria-label={`Editar «${e.titulo}»`} title="Editar">
                        <Pencil />
                      </button>
                      <button type="button" className="pz-icono" onClick={() => borrar(e)} aria-label={`Quitar «${e.titulo}»`} title="Quitar">
                        <Trash2 />
                      </button>
                    </span>
                  )}
                </div>
                {conImagen && e.creado_en && <time>{fechaCorta(e.creado_en)}</time>}
                {e.texto && <p className="cp-texto">{e.texto}</p>}
                {e.conImagen && <ImagenNota mesa={mesa} nota={e} onAmpliar={setAmpliada} />}
              </li>
            )
          )}
        </ul>
      )}
      {dirijo &&
        (editando === 'nueva' ? (
          <Editor conImagen={conImagen} mesa={mesa} onGuardar={guardar} onCerrar={() => setEditando(null)} />
        ) : (
          <button type="button" className="pz-btn" onClick={() => setEditando('nueva')}>
            <Plus aria-hidden="true" /> {nueva}
          </button>
        ))}
      {ampliada && (
        <Ventana titulo={ampliada.titulo} onCerrar={() => setAmpliada(null)} ancho="es-ancha">
          <img src={ampliada.imagen} alt={ampliada.titulo} className="cp-ampliada" />
        </Ventana>
      )}
    </section>
  );
}
