import { useState } from 'react';
import { BookOpen, Skull, RefreshCw, ChevronDown, ArrowRight, Scale } from 'lucide-react';
import { CabeceraSeccion, Placa, Chip } from '../ui.jsx';
import { DOCUMENTOS, COBERTURA } from '../../../datos/jujutsu/documentos.js';

// Cada documento tiene su propio icono en el selector.
const ICONOS = { jjk5e: BookOpen, creeps: Skull, reversals: RefreshCw };

// Resumen de los tres documentos de reglas. Es una guía de lectura: qué hay en
// cada capítulo y desde qué parte de la aplicación se consulta.
export function ResumenDocumentos({ onNavegar }) {
  const [claveActiva, setClaveActiva] = useState(DOCUMENTOS[0].clave);
  const documento = DOCUMENTOS.find((d) => d.clave === claveActiva) || DOCUMENTOS[0];

  return (
    <div className="animate-jj-aparecer mx-auto max-w-5xl px-3 py-4 sm:px-6 sm:py-6">
      <CabeceraSeccion
        titulo="Manuales"
        personaje="higuruma"
        kanji="書庫"
        descripcion="Los tres documentos que sostienen el sistema, resumidos capítulo a capítulo y enlazados con la parte de la aplicación que ya los recoge."
      />

      {/* --- Selector de documento ------------------------------------------ */}
      <div className="mb-6 grid gap-3 sm:grid-cols-3">
        {DOCUMENTOS.map((doc) => {
          const Icono = ICONOS[doc.clave] || BookOpen;
          const activo = doc.clave === claveActiva;
          return (
            <button
              key={doc.clave}
              type="button"
              onClick={() => setClaveActiva(doc.clave)}
              aria-current={activo ? 'true' : undefined}
              className={`group relative overflow-hidden rounded-lg border p-4 text-left transition-all ${
                activo
                  ? 'border-maldito-500/50 bg-maldito-500/[0.07] shadow-[0_0_24px_-8px_rgb(var(--maldito-400)/0.5)]'
                  : 'border-white/[0.07] bg-vacio-400/40 hover:border-white/20'
              }`}
            >
              <span
                aria-hidden="true"
                className={`jj-kanji absolute -right-1 -top-3 text-[3.5rem] font-bold transition-opacity ${
                  activo ? 'text-maldito-500/[0.12]' : 'text-white/[0.035] group-hover:text-white/[0.06]'
                }`}
              >
                {doc.kanji}
              </span>

              <div className="relative">
                <span className="jj-etiqueta flex items-center gap-1.5 text-[color:var(--jj-tinta-tenue)]">
                  <Icono className={`h-3.5 w-3.5 ${activo ? 'text-maldito-300' : ''}`} />
                  {doc.papel}
                </span>
                <h2
                  className={`mt-2 font-gotica text-base font-bold leading-tight ${
                    activo ? 'text-maldito-100' : 'text-[color:var(--jj-tinta)]'
                  }`}
                >
                  {doc.titulo}
                </h2>
                <p className="mt-0.5 texto-entero text-xs italic text-[color:var(--jj-tinta-tenue)]">
                  {doc.original} · {doc.version}
                </p>
              </div>
            </button>
          );
        })}
      </div>

      {/* --- Documento seleccionado ----------------------------------------- */}
      <div key={documento.clave} className="animate-jj-aparecer space-y-4">
        <Placa className="p-4 sm:p-5" energia>
          <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
            <h3 className="jj-titulo text-xl sm:text-2xl">{documento.titulo}</h3>
            <span className="text-sm italic text-[color:var(--jj-tinta-tenue)]">{documento.original}</span>
          </div>
          <p className="mt-3 text-sm leading-relaxed text-[color:var(--jj-tinta-media)]">{documento.sinopsis}</p>

          <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
            {documento.cifras.map((cifra) => (
              <div key={cifra.etiqueta} className="rounded-md border border-white/[0.06] bg-black/25 px-3 py-2">
                <p className="font-gotica text-lg font-bold leading-none text-maldito-200">{cifra.valor}</p>
                <p className="jj-etiqueta mt-1 text-[color:var(--jj-tinta-tenue)]">{cifra.etiqueta}</p>
              </div>
            ))}
          </div>

          <p className="mt-4 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[color:var(--jj-tinta-tenue)]">
            <Scale className="h-3.5 w-3.5 shrink-0" />
            <span>{documento.autoria}</span>
            <span aria-hidden="true" className="opacity-40">
              ·
            </span>
            <span className="font-mono">{documento.archivo}</span>
          </p>
        </Placa>

        <h4 className="jj-etiqueta pt-1">Contenido por capítulos</h4>

        {documento.capitulos.map((capitulo) => (
          <TarjetaCapitulo key={capitulo.numero + capitulo.titulo} capitulo={capitulo} onNavegar={onNavegar} />
        ))}
      </div>
    </div>
  );
}

// Un capítulo: el resumen se lee siempre, el desglose se despliega.
function TarjetaCapitulo({ capitulo, onNavegar }) {
  const [abierto, setAbierto] = useState(false);
  const cobertura = COBERTURA[capitulo.cobertura] || COBERTURA.pendiente;

  return (
    <Placa className="overflow-hidden p-4 sm:p-5">
      <div className="flex flex-wrap items-start gap-x-3 gap-y-2">
        <span className="mt-0.5 flex h-7 min-w-7 shrink-0 items-center justify-center rounded border border-maldito-500/35 bg-maldito-500/10 px-1.5 font-gotica text-xs font-bold text-maldito-200">
          {capitulo.numero}
        </span>

        <div className="min-w-0 flex-1 basis-40">
          <h5 className="font-gotica text-base font-bold leading-tight text-[color:var(--jj-tinta)]">
            {capitulo.titulo}
          </h5>
          <p className="text-xs italic text-[color:var(--jj-tinta-tenue)]">{capitulo.original}</p>
        </div>

        <Chip tono={cobertura.tono}>{cobertura.etiqueta}</Chip>
      </div>

      <p className="mt-3 text-sm leading-relaxed text-[color:var(--jj-tinta-media)]">{capitulo.resumen}</p>

      {capitulo.nota && (
        <p className="mt-3 border-l-2 border-sello-500/50 pl-3 text-xs leading-relaxed text-[color:var(--jj-tinta-tenue)]">
          {capitulo.nota}
        </p>
      )}

      <div className="mt-3 flex flex-wrap items-center gap-2">
        {capitulo.puntos?.length > 0 && (
          <button
            type="button"
            onClick={() => setAbierto((v) => !v)}
            aria-expanded={abierto}
            className="flex items-center gap-1.5 rounded-md border border-white/[0.08] px-3 py-2.5 font-gotica text-xs font-bold text-[color:var(--jj-tinta-media)] transition-colors hover:border-maldito-500/40 hover:text-maldito-200 sm:px-2.5 sm:py-1.5"
          >
            <ChevronDown className={`h-3.5 w-3.5 transition-transform ${abierto ? 'rotate-180' : ''}`} />
            {abierto ? 'Ocultar detalle' : 'Ver detalle'}
          </button>
        )}

        {capitulo.enlace && (
          <button
            type="button"
            onClick={() => onNavegar(capitulo.enlace.vista)}
            className="flex items-center gap-1.5 rounded-md border border-maldito-500/35 bg-maldito-500/[0.08] px-3 py-2.5 font-gotica text-xs font-bold text-maldito-200 transition-colors hover:bg-maldito-500/[0.16] sm:px-2.5 sm:py-1.5"
          >
            {capitulo.enlace.etiqueta}
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        )}
      </div>

      {abierto && capitulo.puntos?.length > 0 && (
        <ul className="animate-jj-aparecer mt-3 space-y-2 border-t border-white/[0.06] pt-3">
          {capitulo.puntos.map((punto) => (
            <li key={punto} className="flex gap-2.5 text-sm leading-relaxed text-[color:var(--jj-tinta-media)]">
              <span aria-hidden="true" className="mt-[7px] h-1 w-1 shrink-0 rounded-full bg-maldito-400" />
              <span>{punto}</span>
            </li>
          ))}
        </ul>
      )}
    </Placa>
  );
}
