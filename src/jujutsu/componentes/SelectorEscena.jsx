import { useRef, useState } from 'react';
import { ImagePlus, Shuffle, Trash2 } from 'lucide-react';
import { ModalJujutsu } from './ui.jsx';
import { Escena } from '../escenas/LienzoEscena.jsx';
import { CREDITO } from '../escenas/personajes.js';
import { borrarImagenPropia, ESCENAS, guardarEntrada, guardarEscena, guardarImagenPropia, usePreferenciaEscena } from '../escenas/preferencia.js';
import { useAvisos } from '../../contexto/ContextoAvisos.jsx';

// Elección de la escena que abre el archivo y preside el inicio.
export function SelectorEscena({ abierto, onCerrar }) {
  const { elegida, imagen, entrada } = usePreferenciaEscena();
  const { avisar } = useAvisos();
  const [cargando, setCargando] = useState(false);
  const archivo = useRef(null);

  const subir = async (e) => {
    const [elegido] = e.target.files;
    e.target.value = '';
    if (!elegido) return;
    setCargando(true);
    try {
      await guardarImagenPropia(elegido);
      avisar.exito('Tu imagen ya preside el archivo.');
    } catch (error) {
      avisar.error(error.message);
    } finally {
      setCargando(false);
    }
  };

  return (
    <ModalJujutsu abierto={abierto} alCerrar={onCerrar} titulo="Escena de entrada" ancho="max-w-4xl">
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {ESCENAS.map((escena) => (
          <button key={escena.clave} type="button" aria-pressed={elegida === escena.clave} onClick={() => guardarEscena(escena.clave)} className="selector-escena">
            <Escena escena={escena.clave} quieta />
            <span>
              <strong>{escena.nombre}</strong>
              {escena.texto}
            </span>
          </button>
        ))}
        <button
          type="button"
          aria-pressed={elegida === 'imagen'}
          disabled={cargando}
          onClick={() => (imagen ? guardarEscena('imagen') : archivo.current.click())}
          className="selector-escena"
        >
          {imagen ? <img src={imagen} alt="" /> : <ImagePlus className="m-auto h-9 w-9 opacity-50" />}
          <span>
            <strong>Tu imagen</strong>
            {imagen ? 'Guardada solo en este navegador.' : 'Elige una foto o un dibujo de tu dispositivo.'}
          </span>
        </button>
      </div>
      <input ref={archivo} type="file" accept="image/*" onChange={subir} className="hidden" aria-label="Imagen propia" />

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <button type="button" aria-pressed={elegida === 'azar'} onClick={() => guardarEscena('azar')} className={elegida === 'azar' ? 'jj-btn-primario' : 'jj-btn'}>
          <Shuffle className="h-4 w-4" /> Un personaje distinto cada vez
        </button>
        {imagen && (
          <>
            <button type="button" onClick={() => archivo.current.click()} className="jj-btn">
              <ImagePlus className="h-4 w-4" /> Cambiar imagen
            </button>
            <button type="button" onClick={borrarImagenPropia} className="jj-btn">
              <Trash2 className="h-4 w-4" /> Quitar imagen
            </button>
          </>
        )}
        <label className="ml-auto flex items-center gap-2 text-sm text-[color:var(--jj-tinta-media)]">
          <input type="checkbox" checked={entrada} onChange={(e) => guardarEntrada(e.target.checked)} className="h-4 w-4 accent-[#8b4ff0]" />
          Mostrarla al abrir el modo
        </label>
      </div>
      <p className="mt-3 text-xs text-[color:var(--jj-tinta-tenue)]">{CREDITO}</p>
    </ModalJujutsu>
  );
}
