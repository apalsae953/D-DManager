import { ImageUp, RotateCcw } from 'lucide-react';
import { ElegirEscena } from '../../components/comunes/ElegirEscena.jsx';
import { Ventana } from '../../components/comunes/Ventana.jsx';
import { Figura } from '../escenas/Figura.jsx';
import { FOTOS } from '../escenas/fotos.js';
import { entradaTierraMedia, ESCENAS } from '../escenas/preferencia.js';
import { CambiarFoto } from './CambiarFoto.jsx';

const TODAS = Object.values(FOTOS);

export function SelectorEscena({ onCerrar }) {
  return (
    <Ventana titulo="Escena e imágenes" onCerrar={onCerrar} ancho="es-ancha">
      <ElegirEscena preferencia={entradaTierraMedia} escenas={ESCENAS} alAzar="Una distinta cada vez" sistema="tierramedia" />
      <TusFotos />
    </Ventana>
  );
}

// Cambiar cualquiera de las imágenes del modo por una propia, por ejemplo un fotograma.
function TusFotos() {
  return (
    <section aria-labelledby="tus-fotos">
      <h3 id="tus-fotos" className="mis-imagenes-titulo">Pon tus fotogramas</h3>
      <p className="im-nota">Cambia cualquiera de las cuatro por la que quieras, por ejemplo tu plano favorito de la película: saldrá en la entrada y en todas las secciones donde estaba. Se guarda solo en este navegador y nadie más la ve.</p>
      <ul className="tm-fotos">
        {TODAS.map(({ clave }) => (
          <li key={clave}>
            <CambiarFoto clave={clave}>
              {({ foto, ocupado, pedir, quitar }) => (
                <>
                  <span className="tm-fotos-hueco"><Figura foto={foto} mini /></span>
                  <b className="texto-entero">{foto.nombre}</b>
                  <span className="tm-acciones">
                    <button type="button" className="pz-btn" disabled={ocupado} onClick={pedir} aria-label={`Poner mi foto en «${foto.nombre}»`}><ImageUp aria-hidden="true" /> {ocupado ? 'Guardando…' : 'Usar la mía'}</button>
                    {foto.propia && <button type="button" className="pz-btn" disabled={ocupado} onClick={quitar} aria-label={`Volver a la imagen de la web en «${foto.nombre}»`} title="Volver a la de la web"><RotateCcw aria-hidden="true" /></button>}
                  </span>
                </>
              )}
            </CambiarFoto>
          </li>
        ))}
      </ul>
    </section>
  );
}
