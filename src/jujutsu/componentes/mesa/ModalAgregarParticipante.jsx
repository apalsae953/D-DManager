import { useMemo, useState } from 'react';
import { Users, Skull, PlusCircle, Search } from 'lucide-react';
import { ModalJujutsu, Campo, Chip } from '../ui.jsx';
import { PX_POR_NIVEL_DESAFIO } from '../../../motor/datos/tablasEncuentro.js';

const PESTANAS = [
  { clave: 'hechiceros', etiqueta: 'Hechiceros', Icono: Users },
  { clave: 'maldiciones', etiqueta: 'Maldiciones', Icono: Skull },
  { clave: 'manual', etiqueta: 'Manual', Icono: PlusCircle },
];

function tirarIniciativa(modificador = 0) {
  return 1 + Math.floor(Math.random() * 20) + modificador;
}

// Puntos de golpe orientativos para una maldición del compendio, que solo
// guarda su nivel de desafío: se derivan de la tabla de PX de 5e para que el
// director tenga un número con el que empezar y pueda ajustarlo en la fila.
function vidaOrientativaPorCR(cr) {
  const px = PX_POR_NIVEL_DESAFIO[cr] ?? 0;
  if (px <= 0) return 8;
  return Math.max(8, Math.round(Math.sqrt(px) * 4));
}

// Alta de participantes en la iniciativa: hechiceros de la campaña, maldiciones
// del compendio o una entrada suelta escrita a mano.
export function ModalAgregarParticipante({ abierto, alCerrar, resumenes = [], maldiciones = [], onAgregar }) {
  const [pestana, setPestana] = useState('hechiceros');
  const [busqueda, setBusqueda] = useState('');
  const [manual, setManual] = useState({ nombre: '', iniciativa: 10, pv: 10, ca: 10 });

  const maldicionesFiltradas = useMemo(() => {
    const texto = busqueda.trim().toLowerCase();
    if (!texto) return maldiciones;
    return maldiciones.filter((m) =>
      `${m.etiqueta || ''} ${m.nombre || ''} ${m.clasificacionEtiqueta || ''}`.toLowerCase().includes(texto)
    );
  }, [maldiciones, busqueda]);

  const agregarHechicero = ({ id, nombre, pvActual, pvMaximo, clase_armadura, modificadorIniciativa, emActual, emMaximo }) => {
    onAgregar({
      personaje_id: id,
      nombre_visible: nombre || 'Sin nombre',
      iniciativa: tirarIniciativa(modificadorIniciativa),
      pv_actual: pvActual,
      pv_maximo: pvMaximo,
      clase_armadura,
      energia_maldita_actual: emActual,
      energia_maldita_maxima: emMaximo,
    });
    alCerrar();
  };

  const agregarMaldicion = (maldicion) => {
    const vida = vidaOrientativaPorCR(maldicion.cr);
    onAgregar({
      personaje_id: null,
      maldicion_clave: maldicion.clave,
      nombre_visible: maldicion.etiqueta || maldicion.nombre,
      iniciativa: tirarIniciativa(0),
      pv_actual: vida,
      pv_maximo: vida,
      clase_armadura: 12,
      visible_para_jugadores: false,
    });
    alCerrar();
  };

  const agregarManual = () => {
    if (!manual.nombre.trim()) return;
    onAgregar({
      personaje_id: null,
      nombre_visible: manual.nombre.trim(),
      iniciativa: Number(manual.iniciativa) || 0,
      pv_actual: Number(manual.pv) || 1,
      pv_maximo: Number(manual.pv) || 1,
      clase_armadura: Number(manual.ca) || 10,
      visible_para_jugadores: false,
    });
    setManual({ nombre: '', iniciativa: 10, pv: 10, ca: 10 });
    alCerrar();
  };

  return (
    <ModalJujutsu abierto={abierto} alCerrar={alCerrar} titulo="Añadir a la iniciativa" kanji="参戦">
      <nav className="mb-4 grid grid-cols-3 gap-1.5" aria-label="Tipo de participante">
        {PESTANAS.map(({ clave, etiqueta, Icono }) => (
          <button
            key={clave}
            type="button"
            onClick={() => setPestana(clave)}
            aria-current={pestana === clave ? 'page' : undefined}
            className={`flex items-center justify-center gap-1.5 rounded-md border px-2 py-2.5 font-gotica text-xs font-bold transition-all ${
              pestana === clave
                ? 'border-maldito-500/50 bg-maldito-500/10 text-maldito-200'
                : 'border-white/[0.06] text-[color:var(--jj-tinta-tenue)] hover:text-[color:var(--jj-tinta)]'
            }`}
          >
            <Icono className="h-3.5 w-3.5" />
            {etiqueta}
          </button>
        ))}
      </nav>

      {pestana === 'hechiceros' && (
        <div className="space-y-2">
          {resumenes.length === 0 ? (
            <p className="text-sm text-[color:var(--jj-tinta-tenue)]">
              No hay hechiceros asignados a esta campaña todavía.
            </p>
          ) : (
            resumenes.map((r) => (
              <button
                key={r.id}
                type="button"
                onClick={() => agregarHechicero(r)}
                className="flex w-full items-center justify-between gap-3 rounded-md border border-white/[0.06] px-3 py-2.5 text-left transition-colors hover:border-maldito-500/40 hover:bg-white/[0.03]"
              >
                <span className="min-w-0">
                  <span className="block texto-entero font-mincho font-bold">{r.nombre || 'Sin nombre'}</span>
                  <span className="text-[11px] text-[color:var(--jj-tinta-tenue)]">
                    Nv {r.nivel} · PV {r.pvActual}/{r.pvMaximo} · CA {r.clase_armadura}
                  </span>
                </span>
                <Chip tono="maldito">Añadir</Chip>
              </button>
            ))
          )}
        </div>
      )}

      {pestana === 'maldiciones' && (
        <div className="space-y-3">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[color:var(--jj-tinta-tenue)]" />
            <input
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              placeholder="Buscar maldición…"
              aria-label="Buscar maldición"
              className="jj-input pl-9"
            />
          </div>

          <div className="jj-scroll max-h-72 space-y-2 overflow-y-auto pr-1">
            {maldicionesFiltradas.length === 0 ? (
              <p className="text-sm text-[color:var(--jj-tinta-tenue)]">Ninguna maldición coincide con la búsqueda.</p>
            ) : (
              maldicionesFiltradas.map((m) => (
                <button
                  key={m.clave || m.id}
                  type="button"
                  onClick={() => agregarMaldicion(m)}
                  className="flex w-full items-center justify-between gap-3 rounded-md border border-white/[0.06] px-3 py-2.5 text-left transition-colors hover:border-maldicion-500/40 hover:bg-white/[0.03]"
                >
                  <span className="min-w-0">
                    <span className="block texto-entero font-mincho font-bold">{m.etiqueta || m.nombre}</span>
                    <span className="text-[11px] text-[color:var(--jj-tinta-tenue)]">
                      ND {m.cr || '—'} · {m.clasificacionEtiqueta || 'Sin clasificar'}
                    </span>
                  </span>
                  <Chip tono="maldicion">Añadir</Chip>
                </button>
              ))
            )}
          </div>
        </div>
      )}

      {pestana === 'manual' && (
        <div className="space-y-3">
          <Campo etiqueta="Nombre">
            <input
              value={manual.nombre}
              onChange={(e) => setManual((m) => ({ ...m, nombre: e.target.value }))}
              placeholder="Maldición sin catalogar"
              className="jj-input"
            />
          </Campo>
          <div className="grid grid-cols-3 gap-2">
            <Campo etiqueta="Iniciativa">
              <input
                type="number"
                value={manual.iniciativa}
                onChange={(e) => setManual((m) => ({ ...m, iniciativa: e.target.value }))}
                className="jj-input text-center"
              />
            </Campo>
            <Campo etiqueta="PV">
              <input
                type="number"
                value={manual.pv}
                onChange={(e) => setManual((m) => ({ ...m, pv: e.target.value }))}
                className="jj-input text-center"
              />
            </Campo>
            <Campo etiqueta="CA">
              <input
                type="number"
                value={manual.ca}
                onChange={(e) => setManual((m) => ({ ...m, ca: e.target.value }))}
                className="jj-input text-center"
              />
            </Campo>
          </div>
          <button
            type="button"
            onClick={agregarManual}
            disabled={!manual.nombre.trim()}
            className="jj-btn-primario w-full"
          >
            <PlusCircle className="h-4 w-4" /> Añadir a la iniciativa
          </button>
        </div>
      )}
    </ModalJujutsu>
  );
}
