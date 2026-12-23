import { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { ModalJujutsu } from '../ui.jsx';
import { TECNICAS_INNATAS } from '../../../datos/jujutsu/tecnicasInnatas.js';

const sinTildes = (t) => (t || '').normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
const INDICE = TECNICAS_INNATAS.map((t) => [t, sinTildes([t.etiqueta, t.nombre, t.descripcion, t.dominio?.etiqueta, t.dominio?.nombre].join(' '))]);

// Las técnicas del manual, para elegir una.
export function ElegirTecnica({ abierto, alCerrar, onElegir, seleccionada }) {
  const [busqueda, setBusqueda] = useState('');
  const resultados = useMemo(() => {
    const termino = sinTildes(busqueda.trim());
    return INDICE.filter(([, texto]) => texto.includes(termino)).map(([t]) => t);
  }, [busqueda]);

  return (
    <ModalJujutsu abierto={abierto} alCerrar={alCerrar} titulo="Técnicas del manual" kanji="術式" ancho="max-w-4xl">
      <div className="relative mb-4">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[color:var(--jj-tinta-tenue)]" />
        <input value={busqueda} onChange={(e) => setBusqueda(e.target.value)} placeholder="Técnica o dominio" aria-label="Buscar técnica innata" className="jj-input pl-9" />
      </div>
      <div className="tl-lista">
        {resultados.map((t) => (
          <button key={t.clave} type="button" aria-pressed={seleccionada === t.clave} onClick={() => onElegir(t)}>
            <b>{t.etiqueta || t.nombre}</b>
            {t.etiqueta && t.etiqueta !== t.nombre && <i>{t.nombre}</i>}
            {t.descripcion && <span>{t.descripcion}</span>}
            {t.dominio && <small>Dominio: {t.dominio.etiqueta || t.dominio.nombre}</small>}
          </button>
        ))}
      </div>
      {resultados.length === 0 && <p className="tl-vacio">Ninguna técnica del manual coincide con «{busqueda}».</p>}
    </ModalJujutsu>
  );
}
