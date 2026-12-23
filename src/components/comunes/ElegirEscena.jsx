import { useRef, useState } from 'react';
import { ImagePlus, Shuffle, Trash2 } from 'lucide-react';
import { useAvisos } from '../../contexto/ContextoAvisos.jsx';
import { Escena } from '../../jujutsu/escenas/LienzoEscena.jsx';

// Pide una imagen del dispositivo y la deja puesta como entrada de ese modo.
// `children` recibe la función que abre el selector de archivos.
export function SubirImagenEntrada({ preferencia, children }) {
  const { avisar } = useAvisos();
  const [cargando, setCargando] = useState(false);
  const archivo = useRef(null);

  const subir = async (e) => {
    const [elegido] = e.target.files;
    e.target.value = '';
    if (!elegido) return;
    setCargando(true);
    try {
      await preferencia.guardarImagen(elegido);
      avisar.exito('Tu imagen saldrá al abrir este modo.');
    } catch (error) {
      avisar.error(error.message);
    } finally {
      setCargando(false);
    }
  };

  return (
    <>
      {children(() => archivo.current.click(), cargando)}
      <input ref={archivo} type="file" accept="image/*" onChange={subir} className="hidden" aria-label="Imagen propia" />
    </>
  );
}

// Elección de la escena que abre un modo, y si se quiere ver.
export function ElegirEscena({ preferencia, escenas, alAzar }) {
  const { elegida, imagen, entrada } = preferencia.usePreferencia();
  return (
    <SubirImagenEntrada preferencia={preferencia}>
      {(pedir, cargando) => (
        <>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {escenas.map((escena) => (
              <button key={escena.clave} type="button" aria-pressed={elegida === escena.clave} onClick={() => preferencia.guardarEscena(escena.clave)} className="selector-escena">
                <Escena escena={escena.clave} quieta />
                <span>
                  <strong>{escena.nombre}</strong>
                  {escena.texto}
                </span>
              </button>
            ))}
            <button type="button" aria-pressed={elegida === 'imagen'} disabled={cargando} onClick={() => (imagen ? preferencia.guardarEscena('imagen') : pedir())} className="selector-escena">
              {imagen ? <img src={imagen} alt="" /> : <ImagePlus className="m-auto h-9 w-9 opacity-50" />}
              <span>
                <strong>Tu imagen</strong>
                {cargando ? 'Preparándola…' : imagen ? 'Guardada solo en este navegador.' : 'Elige una foto o un dibujo de tu dispositivo.'}
              </span>
            </button>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-2">
            <button type="button" className="pz-btn" aria-pressed={elegida === 'azar'} onClick={() => preferencia.guardarEscena('azar')}>
              <Shuffle aria-hidden="true" /> {alAzar}
            </button>
            {imagen && (
              <>
                <button type="button" className="pz-btn" disabled={cargando} onClick={pedir}>
                  <ImagePlus aria-hidden="true" /> Cambiar imagen
                </button>
                <button type="button" className="pz-btn" onClick={preferencia.borrarImagen}>
                  <Trash2 aria-hidden="true" /> Quitar imagen
                </button>
              </>
            )}
            <label className="flex items-center gap-2 py-2 text-sm sm:ml-auto">
              <input type="checkbox" checked={entrada} onChange={(e) => preferencia.guardarEntrada(e.target.checked)} className="h-4 w-4" style={{ accentColor: 'var(--pz-acento)' }} />
              Mostrarla al abrir el modo
            </label>
          </div>
        </>
      )}
    </SubirImagenEntrada>
  );
}
