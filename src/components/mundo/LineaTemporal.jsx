import { Plus } from 'lucide-react';
import { cambiarEn, moverEn, nuevoSuceso, poner, quitarDe } from '../../dominio/mundo.js';
import { CampoVivo } from '../comunes/CampoVivo.jsx';
import { BotonPublico, Entrada, PieEntrada, useAbierta } from './piezas.jsx';

export function LineaTemporal({ mundo, cambiar }) {
  const [abierto, alternar, abrir] = useAbierta();
  const { sucesos } = mundo;
  const poner1 = (id, cambios) => cambiar((m) => cambiarEn(m, 'sucesos', id, cambios));
  const crear = () => {
    const nuevo = nuevoSuceso({ fecha: sucesos.at(-1)?.fecha || '' });
    cambiar((m) => poner(m, 'sucesos', nuevo));
    abrir(nuevo.id);
  };
  return (
    <section className="cp-caja">
      <div className="mu-cabeza">
        <h2>Línea temporal</h2>
        <button type="button" className="pz-btn es-fuerte" onClick={crear}>
          <Plus aria-hidden="true" /> Apuntar algo
        </button>
      </div>
      {!sucesos.length && <p className="cp-vacio">Lo importante que va pasando, en orden y con la fecha de tu mundo. Las decisiones de tus historias pueden apuntarse solas.</p>}
      <ol className="mu-linea">
        {sucesos.map((s) => (
          <Entrada
            key={s.id}
            abierta={abierto === s.id}
            onAbrir={() => alternar(s.id)}
            titulo={s.titulo || 'Sin escribir'}
            detalle={s.fecha}
            acciones={<BotonPublico publica={s.publica} onCambiar={(publica) => poner1(s.id, { publica })} que={s.titulo} />}
          >
            <div className="mu-dos">
              <CampoVivo etiqueta="Qué pasó" valor={s.titulo} onCambiar={(titulo) => poner1(s.id, { titulo })} maxLength={160} />
              <CampoVivo etiqueta="Cuándo, en tu mundo" valor={s.fecha} onCambiar={(fecha) => poner1(s.id, { fecha })} maxLength={60} placeholder="Tercer día de lluvia" />
            </div>
            <CampoVivo etiqueta="Más detalles" valor={s.texto} onCambiar={(texto) => poner1(s.id, { texto })} filas={2} maxLength={2000} />
            <PieEntrada nombre={s.titulo || 'Sin escribir'} onMover={(pasos) => cambiar((m) => moverEn(m, 'sucesos', s.id, pasos))} onBorrar={() => cambiar((m) => quitarDe(m, 'sucesos', s.id))} />
          </Entrada>
        ))}
      </ol>
    </section>
  );
}
