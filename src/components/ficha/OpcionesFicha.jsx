import { lazy, Suspense, useState } from 'react';
import { Copy, Download, History, Palette, Printer, SlidersHorizontal } from 'lucide-react';
import { useAvisos } from '../../contexto/ContextoAvisos.jsx';
import { useRetrato } from '../../contexto/ContextoAjustes.jsx';
import { aspectoDe, atributosDe, FONDOS, MARCOS } from '../../dominio/aspecto.js';
import { descargarFicha } from '../../dominio/copiaFicha.js';
import { porDias } from '../../dominio/historialFicha.js';
import { FotoRetrato } from '../comunes/FotoRetrato.jsx';
import { Pestanas } from '../comunes/Pestanas.jsx';
import { Ventana } from '../comunes/Ventana.jsx';
import { ElegirColor } from './ElegirColor.jsx';
import { FondoFicha } from './FondoFicha.jsx';
import '../../estilos/ficha.css';

const HojaImprimible = lazy(() => import('./HojaImprimible.jsx').then((m) => ({ default: m.HojaImprimible })));

const PESTANAS = [
  { clave: 'aspecto', etiqueta: 'Aspecto', Icono: Palette },
  { clave: 'cambios', etiqueta: 'Cambios', Icono: History },
  { clave: 'copias', etiqueta: 'Imprimir y copiar', Icono: Printer },
];

function Elegir({ titulo, opciones, valor, onCambiar }) {
  return (
    <div className="ff-elegir" role="radiogroup" aria-label={titulo}>
      <h3>{titulo}</h3>
      <div className="aj-opciones">
        {opciones.map(([clave, nombre]) => (
          <button key={clave} type="button" role="radio" aria-checked={valor === clave} onClick={() => onCambiar(clave)}>
            {nombre}
          </button>
        ))}
      </div>
    </div>
  );
}

function Aspecto({ ficha, onCambiar }) {
  const verRetrato = useRetrato();
  const aspecto = aspectoDe(ficha);
  const poner = (clave) => (valor) => onCambiar({ ...aspecto, [clave]: valor });
  return (
    <>
      <div className="ff-muestra" {...atributosDe(ficha)}>
        <FondoFicha ficha={ficha} muestra />
        <span className="ff-retrato con-marco">{verRetrato(ficha.avatar) ? <FotoRetrato de={ficha} /> : (ficha.nombre || '?').trim().charAt(0).toUpperCase()}</span>
        <div>
          <b>{ficha.nombre || 'Sin nombre'}</b>
          <span className="pz-btn es-fuerte">Así quedan los botones</span>
        </div>
      </div>
      <div className="ff-elegir">
        <h3>Color</h3>
        <ElegirColor valor={aspecto.color} onCambiar={poner('color')} />
      </div>
      <Elegir titulo="Marco del retrato" opciones={MARCOS} valor={aspecto.marco} onCambiar={poner('marco')} />
      <Elegir titulo="Fondo" opciones={ficha.avatar ? FONDOS : FONDOS.filter(([c]) => c !== 'retrato')} valor={aspecto.fondo} onCambiar={poner('fondo')} />
      <p className="mu-pista">Quien dirige también ve tu ficha así.</p>
    </>
  );
}

function Cambios({ historial }) {
  const dias = porDias(historial);
  if (!dias.length) return <p className="cp-vacio">Todavía no hay cambios apuntados. A partir de ahora saldrá aquí cada cosa que cambie en la ficha.</p>;
  return (
    <div className="ff-cambios">
      {dias.map(({ dia, cambios }) => (
        <section key={dia}>
          <h3>{dia}</h3>
          <ul>
            {cambios.map((c, i) => (
              <li key={i}>
                <time>{c.hora}</time>
                <span>
                  <b>{c.que}</b>{' '}
                  {c.antes === null ? `se añade ${c.despues}` : c.despues === null ? `se quita ${c.antes}` : c.antes && c.despues ? `de ${c.antes} a ${c.despues}` : c.despues ? `ahora es ${c.despues}` : c.antes ? `ya no es ${c.antes}` : 'con texto nuevo'}
                </span>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}

// Lo que se puede hacer con una ficha aparte de jugar: su aspecto, qué ha cambiado,
// imprimirla y duplicarla. `historial` va aparte porque la ficha abierta no lo lleva al día.
export function OpcionesFicha({ ficha, deJujutsu = false, historial, onCambiar, onDuplicar, className = 'pz-btn' }) {
  const { avisar } = useAvisos();
  const [abierta, setAbierta] = useState(false);
  const pestanas = onCambiar ? PESTANAS : PESTANAS.filter((p) => p.clave !== 'aspecto');
  const [pestana, setPestana] = useState(pestanas[0].clave);
  const [imprimiendo, setImprimiendo] = useState(false);
  const [duplicando, setDuplicando] = useState(false);

  const duplicar = async () => {
    setDuplicando(true);
    const ok = await onDuplicar(ficha);
    setDuplicando(false);
    if (ok === false) return;
    setAbierta(false);
    avisar.exito('Está en tu lista, sin campaña.', { titulo: `Copia de ${ficha.nombre || 'la ficha'} hecha` });
  };

  return (
    <>
      <button type="button" className={className} onClick={() => setAbierta(true)}>
        <SlidersHorizontal className="h-4 w-4 shrink-0" aria-hidden="true" /> Opciones
      </button>
      {imprimiendo && (
        <Suspense fallback={null}>
          <HojaImprimible ficha={ficha} deJujutsu={deJujutsu} onAcabar={() => setImprimiendo(false)} />
        </Suspense>
      )}
      {abierta && (
        <Ventana titulo="Opciones de la ficha" onCerrar={() => setAbierta(false)} ancho="es-ancha" className="ff-opciones">
          <Pestanas pestanas={pestanas} activa={pestana} onCambiar={setPestana} etiqueta="Opciones de la ficha" />
          {pestana === 'aspecto' && <Aspecto ficha={ficha} onCambiar={onCambiar} />}
          {pestana === 'cambios' && <Cambios historial={historial} />}
          {pestana === 'copias' && (
            <>
              <div className="aj-accion">
                <span>
                  <b>Imprimir o guardar en PDF</b>
                  <small>Se abre la ventana de imprimir. Para el PDF, elige «Guardar como PDF» donde sale la impresora.</small>
                </span>
                <button type="button" className="pz-btn" onClick={() => setImprimiendo(true)} disabled={imprimiendo}>
                  <Printer aria-hidden="true" /> Imprimir
                </button>
              </div>
              <div className="aj-accion">
                <span>
                  <b>Descargar la ficha</b>
                  <small>Un archivo que se puede volver a importar o pasar a otra persona.</small>
                </span>
                <button type="button" className="pz-btn" onClick={() => descargarFicha(ficha)}>
                  <Download aria-hidden="true" /> Descargar
                </button>
              </div>
              {onDuplicar && (
                <div className="aj-accion">
                  <span>
                    <b>Duplicarla</b>
                    <small>Otra ficha igual, para probar cambios o hacer una variante.</small>
                  </span>
                  <button type="button" className="pz-btn" onClick={duplicar} disabled={duplicando}>
                    <Copy aria-hidden="true" /> {duplicando ? 'Copiando…' : 'Duplicar'}
                  </button>
                </div>
              )}
            </>
          )}
        </Ventana>
      )}
    </>
  );
}
