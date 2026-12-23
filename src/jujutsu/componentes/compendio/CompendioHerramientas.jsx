import { useMemo, useState } from 'react';
import { Search, Swords } from 'lucide-react';
import { CabeceraSeccion, Placa, Chip, InsigniaGrado, EstadoVacio } from '../ui.jsx';
import { HERRAMIENTAS_MALDITAS } from '../../../datos/jujutsu/herramientasMalditas.js';
import { GRADOS } from '../../../datos/jujutsu/grados.js';
import { Pestanas } from '../../../components/comunes/Pestanas.jsx';
import { CifrasHerramienta } from '../CifrasHerramienta.jsx';
import { APARTADOS_EQUIPO, CatalogoEquipo } from '../CatalogoEquipo.jsx';

const APARTADOS = [{ clave: 'malditas', etiqueta: 'Herramientas malditas', Icono: Swords }, ...APARTADOS_EQUIPO];

// Herramientas malditas, agrupadas por grado, y el equipo corriente del manual. La jerarquía visual
// la marca el color del grado, que es el mismo en toda la aplicación.
export function CompendioHerramientas() {
  const [busqueda, setBusqueda] = useState('');
  const [filtroGrado, setFiltroGrado] = useState('todos');
  const [apartado, setApartado] = useState('malditas');

  const porGrado = useMemo(() => {
    const termino = busqueda.trim().toLowerCase();
    const filtradas = HERRAMIENTAS_MALDITAS.filter((h) => {
      if (filtroGrado !== 'todos' && h.grado !== filtroGrado) return false;
      if (!termino) return true;
      return (
        (h.etiqueta || '').toLowerCase().includes(termino) ||
        h.nombre.toLowerCase().includes(termino) ||
        h.texto.toLowerCase().includes(termino)
      );
    });
    return GRADOS.map((grado) => ({ grado, herramientas: filtradas.filter((h) => h.grado === grado.clave) })).filter(
      (g) => g.herramientas.length > 0
    );
  }, [busqueda, filtroGrado]);

  const total = porGrado.reduce((suma, g) => suma + g.herramientas.length, 0);

  return (
    <div className="animate-jj-aparecer mx-auto max-w-6xl px-3 py-4 sm:px-6 sm:py-6">
      <CabeceraSeccion
        titulo="Herramientas y equipo"
        personaje="nanami"
        kanji="呪具"
        descripcion="Las armas normales no dañan a los espíritus malditos. Para eso están las herramientas malditas, que se clasifican por grado, igual que hechiceros y maldiciones."
      />

      <div className="mb-5">
        <Pestanas pestanas={APARTADOS} activa={apartado} onCambiar={setApartado} etiqueta="Apartados del equipo" />
      </div>

      {apartado !== 'malditas' ? (
        <CatalogoEquipo key={apartado} apartado={apartado} />
      ) : (
        <>

          <div className="mb-5 space-y-2">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[color:var(--jj-tinta-tenue)]" />
              <input
                value={busqueda}
                onChange={(e) => setBusqueda(e.target.value)}
                placeholder="Buscar herramienta o efecto…"
                aria-label="Buscar herramienta maldita"
                className="jj-input pl-9"
              />
            </div>
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => setFiltroGrado('todos')}
                aria-pressed={filtroGrado === 'todos'}
                className={`jj-chip shrink-0 ${filtroGrado === 'todos' ? 'border-maldito-500/60 bg-maldito-500/15 text-maldito-200' : ''}`}
              >
                Todos
              </button>
              {GRADOS.map((g) => (
                <button
                  key={g.clave}
                  type="button"
                  onClick={() => setFiltroGrado(g.clave)}
                  aria-pressed={filtroGrado === g.clave}
                  className="jj-chip shrink-0 whitespace-nowrap"
                  style={
                    filtroGrado === g.clave
                      ? { color: g.color, borderColor: `${g.color}66`, backgroundColor: `${g.color}1f` }
                      : undefined
                  }
                >
                  {g.nombre} · {g.rarezaHerramienta}
                </button>
              ))}
            </div>
          </div>

          {total === 0 ? (
            <EstadoVacio kanji="無" titulo="Sin coincidencias" descripcion="Ninguna herramienta coincide con la búsqueda." />
          ) : (
            <div className="space-y-8">
              {porGrado.map(({ grado, herramientas }) => (
                <section key={grado.clave}>
                  <header className="mb-3 flex flex-wrap items-center gap-3">
                    <span className="jj-kanji text-2xl font-bold" style={{ color: grado.color }}>
                      {grado.kanji}
                    </span>
                    <div className="min-w-0">
                      <h2 className="font-mincho text-lg font-bold">{grado.nombre}</h2>
                      <p className="text-[11px] uppercase tracking-widest" style={{ color: grado.color }}>
                        {grado.rarezaHerramienta} · {herramientas.length} herramientas
                      </p>
                    </div>
                    <span
                      aria-hidden="true"
                      className="h-px flex-1"
                      style={{ background: `linear-gradient(90deg, ${grado.color}55, transparent)` }}
                    />
                  </header>

                  <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                    {herramientas.map((herramienta) => (
                      <Placa
                        key={herramienta.clave}
                        className="relative overflow-hidden px-4 py-3.5 transition-all hover:border-white/[0.16]"
                        style={{ borderColor: `${grado.color}22` }}
                      >
                        <span
                          aria-hidden="true"
                          className="absolute inset-y-0 left-0 w-0.5"
                          style={{ background: grado.color, opacity: 0.55 }}
                        />
                        <div className="flex items-start gap-2">
                          <Swords className="mt-0.5 h-4 w-4 shrink-0" style={{ color: grado.color }} />
                          <div className="min-w-0">
                            <h3 className="texto-entero font-mincho text-base font-bold">
                              {herramienta.etiqueta || herramienta.nombre}
                            </h3>
                            {herramienta.etiqueta && herramienta.etiqueta !== herramienta.nombre && (
                              <p className="texto-entero text-[11px] italic text-[color:var(--jj-tinta-tenue)]">
                                {herramienta.nombre}
                              </p>
                            )}
                            <div className="mt-1 flex flex-wrap gap-1.5">
                              <InsigniaGrado grado={herramienta.grado} tamano="sm" mostrarKanji={false} />
                              <Chip>{herramienta.categoriaEtiqueta || herramienta.categoria}</Chip>
                              {herramienta.objeto && <Chip>{herramienta.objetoEtiqueta || herramienta.objeto}</Chip>}
                              {herramienta.sintonizacion && <Chip tono="sello">Sintonización</Chip>}
                            </div>
                          </div>
                        </div>
                        <CifrasHerramienta herramienta={herramienta} />
                        <p className="mt-2.5 whitespace-pre-line text-xs leading-relaxed text-[color:var(--jj-tinta-media)]">
                          {herramienta.texto}
                        </p>
                      </Placa>
                    ))}
                  </div>
                </section>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
