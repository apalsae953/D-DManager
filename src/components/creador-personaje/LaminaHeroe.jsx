import { ImagePlus } from 'lucide-react';
import { EmblemaClase } from '../comunes/EmblemaClase.jsx';
import { useAvisos } from '../../contexto/ContextoAvisos.jsx';
import { reducirImagen } from '../../servicios/imagenes.js';
import { CARACTERISTICAS } from '../../dominio/creador.js';
import { NOMBRE_CARACTERISTICA } from '../../datos/datosCreacion.js';

// El personaje según va quedando: retrato, nombre y cifras, siempre a la vista. En
// el móvil es una tira, salvo en el primer paso y en el último (`amplia`).
export function LaminaHeroe({ datos, linea, vida, armadura, totales, amplia, onRetrato }) {
  const { avisar } = useAvisos();

  const elegir = async ({ target }) => {
    const archivo = target.files[0];
    target.value = '';
    if (!archivo) return;
    try {
      onRetrato(await reducirImagen(archivo));
    } catch (error) {
      avisar.error(error.message, { titulo: 'No se ha podido usar esa foto' });
    }
  };

  return (
    <aside className={`fj-lamina ${amplia ? 'es-amplia' : ''}`} aria-label="Así va tu personaje">
      <label className="fj-retrato" title={datos.avatar ? 'Cambiar retrato' : 'Poner retrato'}>
        {datos.avatar ? <img src={datos.avatar} alt="" /> : <EmblemaClase clase={datos.clase} tamano="h-2/5 w-2/5" tinta="text-white/70" />}
        <span className="fj-subir">
          <ImagePlus aria-hidden="true" /> {datos.avatar ? 'Cambiar retrato' : 'Poner retrato'}
        </span>
        <input type="file" accept="image/*" onChange={elegir} />
      </label>
      <div className="fj-placa">
        <p className="fj-placa-nombre">{datos.nombre.trim() || 'Sin nombre todavía'}</p>
        <p>{linea}</p>
      </div>
      <dl className="fj-cifras">
        <div>
          <dt><abbr title="Puntos de golpe">PG</abbr></dt>
          <dd>{vida}</dd>
        </div>
        <div>
          <dt><abbr title="Clase de armadura">CA</abbr></dt>
          <dd>{armadura}</dd>
        </div>
        {CARACTERISTICAS.map((c) => (
          <div key={c}>
            <dt><abbr title={NOMBRE_CARACTERISTICA[c]}>{c.toUpperCase()}</abbr></dt>
            <dd>{totales[c]}</dd>
          </div>
        ))}
      </dl>
    </aside>
  );
}
