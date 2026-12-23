import { Chip, InsigniaGrado, ModalJujutsu } from '../ui.jsx';
import { CLASIFICACION_POR_CLAVE } from '../../../datos/jujutsu/maldiciones.js';
import { FichaMaldicion, ValorFicha } from './FichaMaldicion.jsx';

// Ficha completa de una maldición, en ventana. La abren el compendio y la mesa.
export function DetalleMaldicion({ maldicion, alCerrar }) {
  if (!maldicion) return null;
  const clasificacion = CLASIFICACION_POR_CLAVE[maldicion.clasificacion];

  const secciones = [
    ['Técnica', maldicion.tecnica],
    ['Habilidades', maldicion.habilidades],
    ['Debilidades', maldicion.debilidades],
    ['Resistencias', maldicion.resistencias],
    ['Acciones', maldicion.acciones],
    ['Dominio', maldicion.dominio],
  ].filter(([, valor]) => valor);

  return (
    <ModalJujutsu abierto alCerrar={alCerrar} titulo={maldicion.etiqueta || maldicion.nombre} kanji={clasificacion?.kanji || '呪'}>
      {maldicion.etiqueta && maldicion.etiqueta !== maldicion.nombre && (
        <p className="mb-3 text-sm italic text-[color:var(--jj-tinta-tenue)]">{maldicion.nombre}</p>
      )}
      <div className="flex flex-wrap gap-1.5">
        {maldicion.grado ? <InsigniaGrado grado={maldicion.grado} /> : <Chip>Sin graduar</Chip>}
        {clasificacion && <Chip>{clasificacion.etiqueta}</Chip>}
        {maldicion.cr && <Chip>ND {maldicion.cr}</Chip>}
        {maldicion.riesgo && <Chip tono="maldicion">Riesgo: {maldicion.riesgo}</Chip>}
      </div>

      {maldicion.ficha && <FichaMaldicion ficha={maldicion.ficha} />}

      {!maldicion.ficha && (maldicion.puntosGolpe || maldicion.claseArmadura || maldicion.energiaMaldita) && (
        <div className="mt-4 grid grid-cols-3 gap-2">
          <ValorFicha etiqueta="Puntos de vida" valor={maldicion.puntosGolpe || '—'} />
          <ValorFicha etiqueta="Clase de armadura" valor={maldicion.claseArmadura || '—'} />
          <ValorFicha etiqueta="Energía maldita" valor={maldicion.energiaMaldita || '—'} />
        </div>
      )}

      {secciones.length > 0 && (
        <dl className="mt-4 space-y-3">
          {secciones.map(([etiqueta, valor]) => (
            <div key={etiqueta}>
              <dt className="jj-etiqueta">{etiqueta}</dt>
              <dd className="mt-1 whitespace-pre-line text-sm leading-relaxed text-[color:var(--jj-tinta-media)]">
                {valor}
              </dd>
            </div>
          ))}
        </dl>
      )}

      {maldicion.lore && (
        <section className="mt-5 rounded border border-white/[0.06] px-3 py-3">
          <h4 className="jj-etiqueta mb-2">Entrada de archivo</h4>
          <p className="whitespace-pre-line text-sm leading-relaxed text-[color:var(--jj-tinta-media)]">
            {maldicion.lore}
          </p>
        </section>
      )}
    </ModalJujutsu>
  );
}
