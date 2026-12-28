import { useRef, useState } from 'react';
import { ImagePlus, Trash2 } from 'lucide-react';
import { useAvisos } from '../../contexto/ContextoAvisos.jsx';
import { FOCO_RETRATO, MEDIDA_RETRATO, revisarImagen } from '../../dominio/medidasImagen.js';
import { sistemaDeFicha, SISTEMA_DND, SISTEMA_JUJUTSU } from '../../dominio/sistemas.js';
import { reducirImagen } from '../../servicios/imagenes.js';
import { nombreClase, nombreRaza } from './EmblemaClase.jsx';
import { Encuadre } from './Encuadre.jsx';
import { MedidasRetrato } from './MedidasImagen.jsx';
import { Ventana } from './Ventana.jsx';

const LADO_MINIMO = 500;
const VISTAS = {
  dnd: [['En las listas', 'es-franja'], ['En la ficha y la mesa', 'es-redonda']],
  jujutsu: [['En las listas', 'es-franja'], ['En la ficha', 'es-cuadrada'], ['En la mesa', 'es-redonda']],
  tierramedia: [['En las listas', 'es-franja'], ['En la ficha y la mesa', 'es-redonda']],
};

// El retrato de un personaje, en todos los modos: qué medidas conviene que tenga, subirlo
// y elegir qué parte se ve. `onCambiar` recibe los campos de la ficha que cambian; sin
// él solo se mira. En Jujutsu también vale la dirección de una imagen.
export function VentanaRetrato({ ficha, onCambiar, onCerrar }) {
  const { avisar, confirmar } = useAvisos();
  const { avatar, avatar_foco: foco, nombre } = ficha;
  const sistema = sistemaDeFicha(ficha);
  const deJujutsu = sistema === SISTEMA_JUJUTSU;
  // Solo las de D&D guardan claves: las demás ya llevan el nombre escrito.
  const descripcion = (sistema === SISTEMA_DND ? [nombreRaza(ficha.raza), nombreClase(ficha.clase)] : [ficha.raza, ficha.clase]).filter(Boolean).join(', ');
  const [medidas, setMedidas] = useState(null);
  const [cargando, setCargando] = useState(false);
  const [direccion, setDireccion] = useState('');
  const archivo = useRef(null);

  // Una foto nueva empieza sin encuadre. La fecha avisa a la mesa de que hay que
  // volver a pedirla.
  const poner = (nueva) => {
    setMedidas(null);
    onCambiar({ avatar: nueva, avatar_foco: null, avatar_fecha: Date.now() });
  };
  const subir = async ({ target }) => {
    const [elegido] = target.files;
    target.value = '';
    if (!elegido) return;
    setCargando(true);
    try {
      poner(await reducirImagen(elegido));
    } catch (error) {
      avisar.error(error.message, { titulo: 'No se ha podido usar esa foto' });
    } finally {
      setCargando(false);
    }
  };
  const quitar = async () => {
    if (await confirmar({ titulo: '¿Quitar el retrato?', textoConfirmar: 'Quitar' })) poner(null);
  };

  const titulo = nombre?.trim() ? `Retrato de ${nombre.trim()}` : 'Retrato';
  if (!onCambiar) {
    return (
      <Ventana titulo={titulo} onCerrar={onCerrar}>
        {avatar ? <img src={avatar} alt={titulo} className="im-sola" /> : <p className="im-nota">Todavía no tiene retrato.</p>}
      </Ventana>
    );
  }

  const parte = medidas && revisarImagen(medidas, MEDIDA_RETRATO, LADO_MINIMO);
  return (
    <Ventana titulo={titulo} onCerrar={onCerrar} ancho="es-ancha">
      {avatar && (
        <>
          <Encuadre
            imagen={avatar}
            foco={foco}
            base={FOCO_RETRATO}
            vistas={VISTAS[sistema]}
            onFoco={(avatar_foco) => onCambiar({ avatar_foco })}
            onMedidas={setMedidas}
            onFallo={() => avisar.error('Comprueba que la dirección es la de la imagen y no la de la página.', { titulo: 'Esa imagen no se puede cargar' })}
          />
          <p className="im-nota">
            Toca la cara para centrarla. {parte && <span className={parte.bien ? 'es-buena' : 'es-aviso'}>{parte.texto}</span>}
          </p>
        </>
      )}

      <div className="im-acciones">
        <button type="button" className="pz-btn es-fuerte" onClick={() => archivo.current.click()} disabled={cargando}>
          <ImagePlus aria-hidden="true" /> {cargando ? 'Preparándola…' : avatar ? 'Cambiar la imagen' : 'Subir una imagen'}
        </button>
        {avatar && (
          <button type="button" className="pz-btn" onClick={quitar}>
            <Trash2 aria-hidden="true" /> Quitar
          </button>
        )}
        <input ref={archivo} type="file" accept="image/*" onChange={subir} className="hidden" aria-label="Archivo del retrato" />
        {deJujutsu && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!/^https:\/\//i.test(direccion.trim())) return;
              poner(direccion.trim());
              setDireccion('');
            }}
          >
            <input className="pz-campo" type="url" value={direccion} onChange={(e) => setDireccion(e.target.value)} placeholder="o pega https://…" aria-label="Dirección de la imagen" />
            <button type="submit" className="pz-btn" disabled={!/^https:\/\/\S+/i.test(direccion.trim())}>
              Usar
            </button>
          </form>
        )}
      </div>

      <MedidasRetrato sistema={sistema} descripcion={descripcion} />
    </Ventana>
  );
}
