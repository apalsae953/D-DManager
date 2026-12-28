import { useRef, useState } from 'react';
import { Cloud, CloudOff, CloudUpload, ImagePlus, Shuffle, Trash2 } from 'lucide-react';
import { useAvisos } from '../../contexto/ContextoAvisos.jsx';
import { clavePropia, MIAS, resumenDeAnadidas } from '../../dominio/imagenesEntrada.js';
import { FOCO_ENTRADA, posicionDe, revisarImagen } from '../../dominio/medidasImagen.js';
import { anadirImagenes, borrarImagen, cabeEnCuenta, estadoImagenes, guardarEnCuenta, guardarFoco, quitarDeCuenta, useImagenPropia } from '../../servicios/imagenesEntrada.js';
import { Encuadre } from './Encuadre.jsx';

const LADO_MINIMO = 1000;

function Miniatura({ imagen, numero, enCuenta, puesta, abierta, onClick }) {
  const direcciones = useImagenPropia(imagen.id);
  return (
    <button type="button" className={`mi-imagen ${abierta ? 'es-abierta' : ''}`} aria-pressed={puesta} aria-label={`Tu imagen ${numero}${enCuenta ? ', guardada en tu cuenta' : ''}`} onClick={onClick}>
      {direcciones && <img src={direcciones.mini} alt="" loading="lazy" style={{ objectPosition: posicionDe(imagen.foco, FOCO_ENTRADA) }} />}
      {direcciones === null && <span className="mi-imagen-falta">El navegador la ha borrado</span>}
      {enCuenta && (
        <span className="mi-imagen-cuenta">
          <Cloud aria-hidden="true" /> En tu cuenta
        </span>
      )}
    </button>
  );
}

// Qué parte se ve de la imagen y si da la talla.
function EncuadreEntrada({ imagen, sistema }) {
  const direcciones = useImagenPropia(imagen.id);
  const [medidas, setMedidas] = useState(null);
  const { width, height } = window.screen;
  const parte = medidas && revisarImagen(medidas, { ancho: width, alto: height }, LADO_MINIMO);
  const vistas = [['Al abrir el modo', '', { aspectRatio: `${width} / ${height}`, width: width > height ? '14rem' : '6.5rem' }]];
  if (sistema !== 'dnd') vistas.push(['En la portada', 'es-franja']);
  if (!direcciones) return null;
  return (
    <>
      <Encuadre imagen={direcciones.imagen} foco={imagen.foco} base={FOCO_ENTRADA} vistas={vistas} onFoco={(foco) => guardarFoco(imagen.id, foco)} onMedidas={setMedidas} />
      <p className="im-nota">
        Toca lo que no se puede cortar. {parte && <span className={parte.bien ? 'es-buena' : 'es-aviso'}>{parte.texto}</span>}
      </p>
    </>
  );
}

// Las imágenes propias de un modo: añadirlas, elegir cuál sale y dónde se guarda cada una.
export function MisImagenes({ preferencia, titulo = 'Tus imágenes' }) {
  const { avisar, confirmar } = useAvisos();
  const { elegida, propias, propia } = preferencia.usePreferencia();
  const { cuenta, hayTabla } = estadoImagenes();
  const [tocada, setTocada] = useState(null);
  const [ocupado, setOcupado] = useState('');
  const archivo = useRef(null);
  const { sistema } = preferencia;
  const conCuenta = Boolean(cuenta) && hayTabla && cabeEnCuenta(sistema);
  const rotando = elegida === MIAS && propias.length > 1;
  const enCuenta = (imagen) => conCuenta && imagen.cuenta === cuenta;
  const donde = propias.some(enCuenta)
    ? 'La que está en tu cuenta la ves en todos tus aparatos; las demás, solo en este navegador.'
    : `${propias.length ? 'En tu cuenta puedes guardar una' : 'La primera se guarda en tu cuenta'}, para verla en todos tus aparatos. Las demás se quedan en este navegador.`;
  // Rotando, tocar una solo la abre; si no, además la deja puesta.
  const abierta = rotando ? propias.find((p) => p.id === tocada) : propia;

  const subir = async (e) => {
    const archivos = [...e.target.files];
    e.target.value = '';
    if (!archivos.length) return;
    const contar = (n) => setOcupado(archivos.length > 1 ? `Preparando ${n} de ${archivos.length}…` : 'Preparándola…');
    contar(1);
    const r = await anadirImagenes(sistema, archivos, contar);
    setOcupado('');
    if (r.nuevas.length) {
      if (!rotando) preferencia.guardarEscena(r.nuevas.length > 1 ? MIAS : clavePropia(r.nuevas[0].id));
      avisar.exito(resumenDeAnadidas({ nuevas: r.nuevas.length, cuenta: r.cuenta, entrada: preferencia.leer().entrada }));
    }
    const motivos = r.fallos.slice(0, 3).map((f) => `${f.archivo}: ${f.motivo.replace(/\.$/, '')}.`);
    if (r.fallos.length > 3) motivos.push(`Y ${r.fallos.length - 3} más.`);
    if (r.fallos.length) avisar.error(motivos.join(' '), { titulo: r.fallos.length > 1 ? 'Estas no se han podido añadir' : 'Esta no se ha podido añadir' });
  };

  const hacer = async (texto, tarea, titulo) => {
    setOcupado(texto);
    try {
      await tarea();
    } catch (error) {
      avisar.error(error.message, { titulo });
    } finally {
      setOcupado('');
    }
  };
  const guardar = () => hacer('Guardando…', () => guardarEnCuenta(abierta.id), 'No se ha guardado en tu cuenta');
  const quitar = () => hacer('Quitando…', () => quitarDeCuenta(abierta.id), 'No se ha quitado de tu cuenta');
  const borrar = async () => {
    const mensaje = enCuenta(abierta) ? 'Está en tu cuenta: dejará de salir también en tus otros aparatos.' : 'Solo está en este navegador. No se puede recuperar.';
    if (!(await confirmar({ titulo: '¿Borrar esta imagen?', mensaje, textoConfirmar: 'Borrar' }))) return;
    const eraLaPuesta = elegida === clavePropia(abierta.id);
    await hacer('Borrando…', () => borrarImagen(abierta.id), 'No se ha borrado');
    if (eraLaPuesta && preferencia.leer().elegida === 'azar') preferencia.guardarEscena('azar');
  };

  return (
    <section className="mis-imagenes" aria-label={titulo}>
      <h3 className="mis-imagenes-titulo">{titulo}</h3>
      <p className="im-nota">
        Añade todas las que quieras. {conCuenta ? donde : 'Se guardan solo en este navegador.'}
      </p>
      <div className="mis-imagenes-lista">
        {propias.map((imagen, i) => (
          <Miniatura
            key={imagen.id}
            imagen={imagen}
            numero={i + 1}
            enCuenta={enCuenta(imagen)}
            puesta={!rotando && propia?.id === imagen.id}
            abierta={abierta?.id === imagen.id}
            onClick={() => {
              setTocada(imagen.id);
              if (!rotando) preferencia.guardarEscena(clavePropia(imagen.id));
            }}
          />
        ))}
        <button type="button" className="mi-imagen es-nueva" disabled={Boolean(ocupado)} onClick={() => archivo.current.click()}>
          <ImagePlus aria-hidden="true" />
          <span aria-live="polite">{ocupado || (propias.length ? 'Añadir más' : 'Añadir imágenes')}</span>
        </button>
      </div>
      <input ref={archivo} type="file" accept="image/*" multiple onChange={subir} className="hidden" aria-label={`${titulo}: elegir archivos`} />

      {propias.length > 1 && (
        <button type="button" className="pz-btn" aria-pressed={rotando} onClick={() => preferencia.guardarEscena(MIAS)}>
          <Shuffle aria-hidden="true" /> Una de mis imágenes cada vez
        </button>
      )}
      {rotando && !abierta && <p className="im-nota">Toca una para encuadrarla, dejarla fija o borrarla.</p>}

      {abierta && (
        <div className="mis-imagenes-una">
          <EncuadreEntrada key={abierta.id} imagen={abierta} sistema={sistema} />
          <div className="im-acciones">
            {rotando && (
              <button type="button" className="pz-btn" onClick={() => preferencia.guardarEscena(clavePropia(abierta.id))}>
                Usar solo esta
              </button>
            )}
            {conCuenta && (
              <button type="button" className="pz-btn" disabled={Boolean(ocupado)} onClick={enCuenta(abierta) ? quitar : guardar}>
                {enCuenta(abierta) ? <CloudOff aria-hidden="true" /> : <CloudUpload aria-hidden="true" />} {enCuenta(abierta) ? 'Quitar de mi cuenta' : 'Guardar en mi cuenta'}
              </button>
            )}
            <button type="button" className="pz-btn" disabled={Boolean(ocupado)} onClick={borrar}>
              <Trash2 aria-hidden="true" /> Borrar
            </button>
          </div>
          {conCuenta && !enCuenta(abierta) && propias.some(enCuenta) && <p className="im-nota">En la cuenta cabe una por modo: si guardas esta, la otra se queda solo en este navegador.</p>}
        </div>
      )}
    </section>
  );
}
