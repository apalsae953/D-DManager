import { useMemo, useState } from 'react';
import { Search, Sparkles, ChevronDown } from 'lucide-react';
import { CabeceraSeccion, Chip, ModalJujutsu, EstadoVacio } from '../ui.jsx';
import { TECNICAS_INNATAS } from '../../../datos/jujutsu/tecnicasInnatas.js';

const POR_PAGINA = 18;

// Compendio de Técnicas Innatas extraído del documento de reglas.
// Cada entrada muestra sus rasgos por nivel y, si la tiene, su Expansión de Dominio.
export function CompendioTecnicas() {
  const [busqueda, setBusqueda] = useState('');
  const [soloConDominio, setSoloConDominio] = useState(false);
  const [pagina, setPagina] = useState(1);
  const [detalle, setDetalle] = useState(null);

  const resultados = useMemo(() => {
    const termino = busqueda.trim().toLowerCase();
    return TECNICAS_INNATAS.filter((t) => {
      if (soloConDominio && !t.dominio) return false;
      if (!termino) return true;
      return (
        (t.etiqueta || '').toLowerCase().includes(termino) ||
        t.nombre.toLowerCase().includes(termino) ||
        t.descripcion.toLowerCase().includes(termino) ||
        (t.dominio?.etiqueta || '').toLowerCase().includes(termino) ||
        (t.dominio?.nombre || '').toLowerCase().includes(termino) ||
        t.rasgos.some((r) => (r.etiqueta || r.nombre).toLowerCase().includes(termino))
      );
    });
  }, [busqueda, soloConDominio]);

  const paginas = Math.max(1, Math.ceil(resultados.length / POR_PAGINA));
  const paginaActual = Math.min(pagina, paginas);
  const visibles = resultados.slice((paginaActual - 1) * POR_PAGINA, paginaActual * POR_PAGINA);

  return (
    <div className="animate-jj-aparecer mx-auto max-w-6xl px-3 py-4 sm:px-6 sm:py-6">
      <CabeceraSeccion
        titulo="Técnicas Malditas"
        personaje="gojo"
        ladoPersonaje="izquierda"
        kanji="術式"
        descripcion={`${TECNICAS_INNATAS.length} técnicas innatas registradas, con sus rasgos por nivel y su Expansión de Dominio.`}
      />

      <div className="mb-5 flex flex-col gap-2 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[color:var(--jj-tinta-tenue)]" />
          <input
            value={busqueda}
            onChange={(e) => {
              setBusqueda(e.target.value);
              setPagina(1);
            }}
            placeholder="Buscar técnica, rasgo o dominio…"
            aria-label="Buscar técnica"
            className="jj-input pl-9"
          />
        </div>
        <button
          type="button"
          onClick={() => {
            setSoloConDominio(!soloConDominio);
            setPagina(1);
          }}
          aria-pressed={soloConDominio}
          className={`jj-chip shrink-0 justify-center py-2 transition-colors ${
            soloConDominio ? 'border-maldito-500/60 bg-maldito-500/15 text-maldito-200' : ''
          }`}
        >
          <Sparkles className="h-3 w-3" /> Solo con dominio
        </button>
      </div>

      {visibles.length === 0 ? (
        <EstadoVacio kanji="無" titulo="Sin coincidencias" descripcion="Ninguna técnica coincide con la búsqueda." />
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {visibles.map((tecnica) => (
            <button
              key={tecnica.clave}
              type="button"
              onClick={() => setDetalle(tecnica)}
              className="jj-placa group relative overflow-hidden px-4 py-3.5 text-left transition-all hover:border-maldito-500/40 hover:shadow-maldito-sm"
            >
              <span aria-hidden="true" className="jj-kanji absolute -right-2 -top-4 text-6xl font-bold text-white/[0.03]">
                術
              </span>
              <h3 className="relative texto-entero font-mincho text-base font-bold">
                {tecnica.etiqueta || tecnica.nombre}
              </h3>
              {tecnica.etiqueta && tecnica.etiqueta !== tecnica.nombre && (
                <p className="relative texto-entero text-[11px] italic text-[color:var(--jj-tinta-tenue)]">
                  {tecnica.nombre}
                </p>
              )}
              {tecnica.descripcion && (
                <p className="relative mt-1.5 line-clamp-2 text-xs leading-relaxed text-[color:var(--jj-tinta-media)]">
                  {tecnica.descripcion}
                </p>
              )}
              <div className="relative mt-2.5 flex flex-wrap gap-1.5">
                <Chip>{tecnica.rasgos.length} rasgos</Chip>
                {tecnica.dominio && (
                  <Chip tono="maldito" className="max-w-full">
                    <Sparkles className="h-2.5 w-2.5 shrink-0" />
                    <span className="texto-entero">{tecnica.dominio.etiqueta || tecnica.dominio.nombre}</span>
                  </Chip>
                )}
              </div>
            </button>
          ))}
        </div>
      )}

      {paginas > 1 && (
        <nav className="mt-6 flex items-center justify-center gap-2" aria-label="Paginación">
          <button
            type="button"
            className="jj-btn px-3 py-1.5 text-xs"
            disabled={paginaActual === 1}
            onClick={() => setPagina(paginaActual - 1)}
          >
            Anterior
          </button>
          <span className="font-mono text-xs text-[color:var(--jj-tinta-tenue)]">
            {paginaActual} / {paginas}
          </span>
          <button
            type="button"
            className="jj-btn px-3 py-1.5 text-xs"
            disabled={paginaActual === paginas}
            onClick={() => setPagina(paginaActual + 1)}
          >
            Siguiente
          </button>
        </nav>
      )}

      <DetalleTecnica tecnica={detalle} alCerrar={() => setDetalle(null)} />
    </div>
  );
}

export function DetalleTecnica({ tecnica, alCerrar }) {
  if (!tecnica) return null;
  return (
    <ModalJujutsu abierto alCerrar={alCerrar} titulo={tecnica.etiqueta || tecnica.nombre} kanji="術式" ancho="max-w-3xl">
      {tecnica.etiqueta && tecnica.etiqueta !== tecnica.nombre && (
        <p className="mb-2 text-sm italic text-[color:var(--jj-tinta-tenue)]">{tecnica.nombre}</p>
      )}
      {tecnica.descripcion && (
        <p className="text-sm leading-relaxed text-[color:var(--jj-tinta-media)]">{tecnica.descripcion}</p>
      )}

      <div className="mt-4 space-y-2">
        {tecnica.rasgos.map((rasgo, i) => (
          <RasgoDesplegable key={`${rasgo.nombre}-${i}`} rasgo={rasgo} />
        ))}
      </div>

      {tecnica.dominio && (
        <section className="mt-5">
          <h4 className="jj-etiqueta mb-2 text-maldito-400">Expansión de Dominio</h4>
          <div className="rounded border border-maldito-500/35 bg-maldito-500/[0.08] px-3 py-3">
            <div className="flex flex-wrap items-center gap-2">
              <h5 className="font-mincho text-lg font-bold text-maldito-200">
                {tecnica.dominio.etiqueta || tecnica.dominio.nombre}
              </h5>
              {tecnica.dominio.etiqueta && tecnica.dominio.etiqueta !== tecnica.dominio.nombre && (
                <span className="text-[11px] italic text-[color:var(--jj-tinta-tenue)]">{tecnica.dominio.nombre}</span>
              )}
              <Chip tono="maldito">Nivel {tecnica.dominio.nivel}</Chip>
              {tecnica.dominio.costeCE != null && <Chip>{tecnica.dominio.costeCE} EM</Chip>}
            </div>
            <p className="mt-2 whitespace-pre-line text-xs leading-relaxed text-[color:var(--jj-tinta-media)]">
              {tecnica.dominio.texto}
            </p>
          </div>
        </section>
      )}
    </ModalJujutsu>
  );
}

function RasgoDesplegable({ rasgo }) {
  const [abierto, setAbierto] = useState(false);
  return (
    <div className="rounded border border-white/[0.06] transition-colors hover:border-white/[0.12]">
      <button
        type="button"
        onClick={() => setAbierto(!abierto)}
        aria-expanded={abierto}
        className="flex w-full items-center gap-2 px-3 py-2 text-left"
      >
        <ChevronDown className={`h-3.5 w-3.5 shrink-0 transition-transform ${abierto ? 'rotate-180' : ''}`} />
        <span className="min-w-0 flex-1 texto-entero font-gotica text-sm font-bold">
          {rasgo.etiqueta || rasgo.nombre}
        </span>
        {rasgo.nivel && <Chip>Nv {rasgo.nivel}</Chip>}
        {rasgo.costeCE != null && <Chip tono="maldito">{rasgo.costeCE} EM</Chip>}
      </button>
      {abierto && (
        <div className="border-t border-white/5 px-3 py-2.5">
          {(rasgo.accion || rasgo.alcance) && (
            <div className="mb-2 flex flex-wrap gap-1.5">
              {rasgo.accion && <Chip>{rasgo.accion}</Chip>}
              {rasgo.alcance && <Chip>{rasgo.alcance}</Chip>}
            </div>
          )}
          <p className="whitespace-pre-line text-xs leading-relaxed text-[color:var(--jj-tinta-media)]">{rasgo.texto}</p>
        </div>
      )}
    </div>
  );
}
