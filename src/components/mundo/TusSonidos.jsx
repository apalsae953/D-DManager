import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { Check, Pencil, Plus, Trash2 } from 'lucide-react';
import { useAvisos } from '../../contexto/ContextoAvisos.jsx';
import { aReloj, LARGO_NOMBRE, pesoLegible } from '../../dominio/sonidos.js';
import { anadirSonidos, borrarSonido, cargarSonidos, escucharSonidos, estadoSonidos, renombrarSonido } from '../../servicios/sonidosPropios.js';
import { CampoVivo } from '../comunes/CampoVivo.jsx';

export function useSonidos() {
  useEffect(() => {
    cargarSonidos();
  }, []);
  return useSyncExternalStore(escucharSonidos, estadoSonidos);
}

const NO_SE_PUDO = 'El navegador no ha dejado guardar el cambio. Prueba otra vez.';

// Los audios que cada persona ha añadido en su aparato: elegir uno, añadir más,
// cambiarles el nombre o borrarlos.
export function TusSonidos({ elegido, onElegir, onBorrado, pista }) {
  const { avisar, confirmar } = useAvisos();
  const { sonidos } = useSonidos();
  const [ordenando, setOrdenando] = useState(false);
  const [ocupado, setOcupado] = useState(false);
  const archivos = useRef(null);
  const editando = ordenando && sonidos.length > 0;

  const anadir = async (e) => {
    const lista = [...e.target.files];
    e.target.value = '';
    if (!lista.length) return;
    setOcupado(true);
    const { nuevos, repetidos, fallos } = await anadirSonidos(lista);
    setOcupado(false);
    if (nuevos.length) avisar.exito(nuevos.length === 1 ? `Añadido «${nuevos[0].nombre}».` : `Añadidos ${nuevos.length} sonidos.`);
    if (repetidos.length) avisar.info(repetidos.length === 1 ? `Ya tenías ese audio: «${repetidos[0].nombre}».` : `Ya tenías ${repetidos.length} de esos audios.`);
    if (fallos.length) avisar.error(fallos.map((f) => `«${f.archivo}»: ${f.motivo}.`).join(' '), { titulo: 'No se ha podido añadir' });
  };
  const borrar = async (sonido) => {
    if (!(await confirmar({ titulo: `¿Borrar «${sonido.nombre}»?`, mensaje: 'Se quita de este aparato. El archivo que elegiste sigue donde estaba.', textoConfirmar: 'Borrar' }))) return;
    try {
      await borrarSonido(sonido.id);
      onBorrado?.(sonido);
    } catch {
      avisar.error(NO_SE_PUDO);
    }
  };

  return (
    <div className="mu-propios">
      <h3 className="mu-subtitulo">Tus sonidos</h3>
      {sonidos.length > 0 && !editando && (
        <div className="mu-ambientes" role="group" aria-label="Tus sonidos">
          {sonidos.map((s) => (
            <button key={s.id} type="button" className="mu-pastilla" aria-pressed={s.id === elegido} onClick={() => onElegir(s)}>
              {s.nombre}
            </button>
          ))}
        </div>
      )}
      {editando && (
        <ul className="mu-propios-lista">
          {sonidos.map((s) => (
            <li key={s.id}>
              <CampoVivo etiqueta={`Nombre de «${s.nombre}»`} oculta valor={s.nombre} maxLength={LARGO_NOMBRE} onCambiar={(nombre) => renombrarSonido(s.id, nombre).catch(() => avisar.error(NO_SE_PUDO))} />
              <small>{pesoLegible(s.peso)}{s.inicio > 0 && `, desde ${aReloj(s.inicio)}`}</small>
              <button type="button" className="pz-icono" aria-label={`Borrar «${s.nombre}»`} onClick={() => borrar(s)}>
                <Trash2 aria-hidden="true" />
              </button>
            </li>
          ))}
        </ul>
      )}
      <div className="cp-linea">
        <button type="button" className="pz-btn" disabled={ocupado} onClick={() => archivos.current.click()}>
          <Plus aria-hidden="true" /> {ocupado ? 'Añadiendo…' : 'Añadir sonidos'}
        </button>
        {sonidos.length > 0 && (
          <button type="button" className="pz-btn" onClick={() => setOrdenando(!editando)}>
            {editando ? <Check aria-hidden="true" /> : <Pencil aria-hidden="true" />}
            {editando ? 'Listo' : 'Renombrar o borrar'}
          </button>
        )}
        <input ref={archivos} type="file" accept="audio/*,.mp3,.m4a,.ogg,.opus,.wav,.flac" multiple onChange={anadir} className="hidden" aria-label="Archivos de audio" />
      </div>
      <p className="mu-pista">{pista} Se guardan en este aparato y no ocupan nada en tu cuenta.</p>
    </div>
  );
}
