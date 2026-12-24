import { useMemo, useState } from 'react';
import { Users, Skull, Sparkles, Link2, Swords, Zap, ChevronRight, ScrollText, Library, Plus, Image as ImageIcon } from 'lucide-react';
import { Placa, Chip, InsigniaGrado, EstadoVacio } from './ui.jsx';
import { SelectorEscena } from './SelectorEscena.jsx';
import { Escena } from '../escenas/LienzoEscena.jsx';
import { usePreferenciaEscena } from '../escenas/preferencia.js';
import { normalizarHechicero } from '../hooks/useFichaHechicero.js';
import { recalcularHechicero } from '../motor/hechicero.js';
import { TECNICAS_INNATAS } from '../../datos/jujutsu/tecnicasInnatas.js';
import { HERRAMIENTAS_MALDITAS } from '../../datos/jujutsu/herramientasMalditas.js';
import { GRADOS } from '../../datos/jujutsu/grados.js';
import { FotoRetrato } from '../../components/comunes/FotoRetrato.jsx';
import { useRetrato } from '../../contexto/ContextoAjustes.jsx';

// En pantallas anchas la escena se aparta a la derecha para dejar sitio al texto.
const FOCO_ANCHO = { x: 0.74, y: 0.47 };
const FOCO_ESTRECHO = { x: 0.5, y: 0.4 };

// Panel de inicio del archivo: recuento del registro, misión activa,
// distribución por grados y actividad reciente.
export function DashboardJujutsu({
  usuario,
  hechiceros,
  maldiciones = [],
  campanas = [],
  campanaActiva,
  onIrA,
  onAbrirHechicero,
}) {
  const verRetrato = useRetrato();
  const { escena, imagen, encuadre } = usePreferenciaEscena();
  const [eligiendoEscena, setEligiendoEscena] = useState(false);
  const [esEstrecha] = useState(() => window.innerWidth < 768);

  const resumenes = useMemo(
    () =>
      hechiceros.map((h) => {
        const normalizado = normalizarHechicero(h);
        return { ficha: h, hechicero: normalizado, derivado: recalcularHechicero(normalizado) };
      }),
    [hechiceros]
  );

  const totales = useMemo(() => {
    const conDominio = resumenes.filter((r) => r.derivado.dominio.desbloqueado).length;
    const votos = resumenes.reduce((suma, r) => suma + (r.hechicero.votos_vinculantes?.length || 0), 0);
    const energiaTotal = resumenes.reduce((suma, r) => suma + r.derivado.energiaMaldita.actual, 0);
    const energiaMaxima = resumenes.reduce((suma, r) => suma + r.derivado.energiaMaldita.maximo, 0);
    return {
      hechiceros: resumenes.length,
      // `maldiciones` ya incluye el compendio del documento más las propias.
      maldiciones: maldiciones.length,
      campanas: campanas.length,
      conDominio,
      votos,
      energiaTotal,
      energiaMaxima,
    };
  }, [resumenes, maldiciones, campanas]);

  const porGrado = useMemo(
    () =>
      GRADOS.map((grado) => ({
        grado,
        total: resumenes.filter((r) => r.hechicero.grado === grado.clave).length,
      })),
    [resumenes]
  );

  const destacados = useMemo(
    () => [...resumenes].sort((a, b) => (b.hechicero.nivel || 0) - (a.hechicero.nivel || 0)).slice(0, 4),
    [resumenes]
  );

  return (
    <div className="animate-jj-aparecer mx-auto max-w-6xl px-3 py-4 sm:px-6 sm:py-6">
      {/* --- Cabecera con la escena elegida ------------------------------------ */}
      <header className="portada-jj">
        <Escena escena={escena} imagen={imagen} encuadre={encuadre} foco={esEstrecha ? FOCO_ESTRECHO : FOCO_ANCHO} fps={30} />
        <div className="portada-jj-texto">
          <h1>{usuario ? `Bienvenido, ${usuario}` : 'Bienvenido al archivo'}</h1>
          <p>Hechiceros, maldiciones, técnicas y herramientas de tu campaña.</p>
        </div>
        <button type="button" onClick={() => setEligiendoEscena(true)} className="portada-jj-boton">
          <ImageIcon className="h-4 w-4" /> Cambiar escena
        </button>
      </header>
      <SelectorEscena abierto={eligiendoEscena} onCerrar={() => setEligiendoEscena(false)} />

      {/* --- Métricas ---------------------------------------------------------- */}
      <div className="mb-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Metrica
          etiqueta="Hechiceros"
          kanji="呪術師"
          valor={totales.hechiceros}
          Icono={Users}
          onClick={() => onIrA('hechiceros')}
        />
        <Metrica
          etiqueta="Maldiciones"
          kanji="呪霊"
          valor={totales.maldiciones}
          Icono={Skull}
          tono="maldicion"
          onClick={() => onIrA('maldiciones')}
        />
        <Metrica
          etiqueta="Técnicas"
          kanji="術式"
          valor={TECNICAS_INNATAS.length}
          Icono={Sparkles}
          tono="maldito"
          onClick={() => onIrA('tecnicas')}
        />
        <Metrica
          etiqueta="Herramientas"
          kanji="呪具"
          valor={HERRAMIENTAS_MALDITAS.length}
          Icono={Swords}
          tono="sello"
          onClick={() => onIrA('herramientas')}
        />
      </div>

      <div className="grid gap-5 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <div className="space-y-5">
          {/* --- Misión actual ------------------------------------------------ */}
          <Placa className="relative overflow-hidden px-4 py-4 sm:px-5">
            <span aria-hidden="true" className="jj-kanji absolute -right-2 -top-5 text-6xl font-bold text-white/[0.035]">
              任務
            </span>
            <div className="relative flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="jj-etiqueta">Misión actual</p>
                {campanaActiva ? (
                  <>
                    <h2 className="jj-titulo mt-1 texto-entero text-xl">{campanaActiva.nombre}</h2>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      <Chip tono="inversa">Activa</Chip>
                      {campanaActiva.codigo_invitacion && (
                        <Chip>Código {campanaActiva.codigo_invitacion}</Chip>
                      )}
                      <Chip>
                        {resumenes.filter((r) => r.ficha.partida_id === campanaActiva.id).length} hechiceros asignados
                      </Chip>
                    </div>
                  </>
                ) : (
                  <>
                    <h2 className="jj-titulo mt-1 text-xl text-[color:var(--jj-tinta-media)]">Sin misión asignada</h2>
                    <p className="mt-1 text-sm text-[color:var(--jj-tinta-tenue)]">
                      Crea una campaña desde Campañas o asigna un hechicero a una existente.
                    </p>
                  </>
                )}
              </div>
              <button type="button" className="jj-btn shrink-0" onClick={() => onIrA('misiones')}>
                Dirigir misiones <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </Placa>

          {/* --- Hechiceros destacados ---------------------------------------- */}
          <section>
            <div className="mb-3 flex items-center justify-between gap-2">
              <h2 className="jj-etiqueta">Expedientes destacados</h2>
              <button
                type="button"
                onClick={() => onIrA('hechiceros')}
                className="text-[11px] font-bold uppercase tracking-widest text-maldito-400 transition-colors hover:text-maldito-200"
              >
                Ver todos
              </button>
            </div>

            {destacados.length === 0 ? (
              <EstadoVacio
                kanji="無"
                titulo="Ningún hechicero registrado"
                descripcion="Crea el primer expediente para empezar a llenar el archivo."
                accion={
                  <button type="button" className="jj-btn-primario" onClick={() => onIrA('hechiceros')}>
                    <Plus className="h-4 w-4" /> Registrar hechicero
                  </button>
                }
              />
            ) : (
              <div className="grid gap-3 sm:grid-cols-2">
                {destacados.map(({ ficha, hechicero, derivado }) => (
                  <button
                    key={ficha.id}
                    type="button"
                    onClick={() => onAbrirHechicero(ficha)}
                    className="jj-placa group px-3 py-3 text-left transition-all hover:border-maldito-500/40 hover:shadow-maldito-sm"
                  >
                    <div className="flex items-center gap-3">
                      <div className="h-11 w-11 shrink-0 overflow-hidden rounded border border-white/[0.08]">
                        {verRetrato(hechicero.avatar) ? (
                          <FotoRetrato de={hechicero} />
                        ) : (
                          <span className="flex h-full w-full items-center justify-center bg-vacio-400">
                            <Users className="h-4 w-4 text-white/15" />
                          </span>
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="texto-entero font-gotica text-sm font-bold">{hechicero.nombre || 'Sin nombre'}</p>
                        <p className="texto-entero text-[11px] text-[color:var(--jj-tinta-tenue)]">
                          Nv {hechicero.nivel} · {derivado.clase?.etiqueta || hechicero.clase}
                        </p>
                      </div>
                      <InsigniaGrado grado={hechicero.grado} tamano="sm" mostrarKanji={false} />
                    </div>

                    {derivado.energiaMaldita.disponible && (
                      <div className="mt-2.5">
                        <div className="jj-barra h-1.5">
                          <div
                            className="jj-barra-relleno"
                            style={{
                              width: `${
                                derivado.energiaMaldita.maximo
                                  ? (derivado.energiaMaldita.actual / derivado.energiaMaldita.maximo) * 100
                                  : 0
                              }%`,
                              background: 'linear-gradient(90deg,rgb(var(--maldito-600)),rgb(var(--maldito-400)),rgb(var(--maldito-200)))',
                            }}
                          />
                        </div>
                        <p className="mt-1 text-[10px] uppercase tracking-widest text-[color:var(--jj-tinta-tenue)]">
                          {derivado.energiaMaldita.actual} / {derivado.energiaMaldita.maximo} EM
                        </p>
                      </div>
                    )}
                  </button>
                ))}
              </div>
            )}
          </section>

          {/* --- Accesos rápidos ------------------------------------------------ */}
          <section>
            <h2 className="jj-etiqueta mb-3">Accesos del archivo</h2>
            <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
              <AccesoRapido etiqueta="Expansiones de Dominio" kanji="領域" onClick={() => onIrA('reglas')} Icono={Sparkles} />
              <AccesoRapido etiqueta="Votos Vinculantes" kanji="束縛" onClick={() => onIrA('reglas')} Icono={Link2} />
              <AccesoRapido etiqueta="Energía Maldita" kanji="呪力" onClick={() => onIrA('reglas')} Icono={Zap} />
              <AccesoRapido etiqueta="Grados" kanji="等級" onClick={() => onIrA('grados')} Icono={ScrollText} />
              <AccesoRapido etiqueta="Compendio de Técnicas" kanji="術式" onClick={() => onIrA('tecnicas')} Icono={Sparkles} />
              <AccesoRapido etiqueta="Herramientas Malditas" kanji="呪具" onClick={() => onIrA('herramientas')} Icono={Swords} />
              <AccesoRapido etiqueta="Los tres manuales" kanji="書庫" onClick={() => onIrA('manuales')} Icono={Library} />
            </div>
          </section>
        </div>

        {/* --- Columna lateral ------------------------------------------------- */}
        <aside className="space-y-4">
          <Placa className="px-4 py-4">
            <h2 className="jj-etiqueta mb-3">Distribución por grado</h2>
            <div className="space-y-2.5">
              {porGrado.map(({ grado, total }) => {
                const porcentaje = totales.hechiceros ? (total / totales.hechiceros) * 100 : 0;
                return (
                  <div key={grado.clave}>
                    <div className="mb-1 flex items-center justify-between gap-2 text-xs">
                      <span className="flex min-w-0 items-center gap-1.5">
                        <span className="jj-kanji shrink-0" style={{ color: grado.color }}>
                          {grado.kanji}
                        </span>
                        <span className="texto-entero text-[color:var(--jj-tinta-media)]">{grado.nombre}</span>
                      </span>
                      <span className="shrink-0 font-mono text-[color:var(--jj-tinta-tenue)]">{total}</span>
                    </div>
                    <div className="jj-barra h-1.5">
                      <div
                        className="jj-barra-relleno"
                        style={{ width: `${porcentaje}%`, background: grado.color, opacity: 0.85 }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </Placa>

          <Placa className="px-4 py-4">
            <h2 className="jj-etiqueta mb-3">Estado del registro</h2>
            <dl className="space-y-2 text-sm">
              <FilaEstado etiqueta="Con Expansión de Dominio" valor={totales.conDominio} />
              <FilaEstado etiqueta="Votos vinculantes activos" valor={totales.votos} />
              <FilaEstado etiqueta="Campañas" valor={totales.campanas} />
              <FilaEstado
                etiqueta="Energía maldita disponible"
                valor={`${totales.energiaTotal} / ${totales.energiaMaxima}`}
                tono="maldito"
              />
            </dl>
            {totales.energiaMaxima > 0 && (
              <div className="jj-barra mt-3 h-2">
                <div
                  className="jj-barra-relleno"
                  style={{
                    width: `${(totales.energiaTotal / totales.energiaMaxima) * 100}%`,
                    background: 'linear-gradient(90deg,rgb(var(--maldito-600)),rgb(var(--maldito-400)),rgb(var(--maldito-200)))',
                    boxShadow: '0 0 12px -2px rgb(var(--maldito-400)/0.8)',
                  }}
                />
              </div>
            )}
          </Placa>

          <Placa className="px-4 py-4">
            <h2 className="jj-etiqueta mb-3">Actividad reciente</h2>
            <ActividadReciente resumenes={resumenes} campanas={campanas} />
          </Placa>
        </aside>
      </div>
    </div>
  );
}

function Metrica({ etiqueta, kanji, valor, Icono, tono = 'neutro', onClick }) {
  const colores = {
    neutro: 'text-[color:var(--jj-tinta)]',
    maldito: 'jj-texto-energia',
    maldicion: 'text-maldicion-300',
    sello: 'text-sello-300',
  };
  return (
    <button
      type="button"
      onClick={onClick}
      className="jj-placa group relative overflow-hidden px-4 py-3.5 text-left transition-all hover:border-maldito-500/40 hover:shadow-maldito-sm"
    >
      <span aria-hidden="true" className="jj-kanji absolute -right-1 -top-3 text-5xl font-bold text-white/[0.04]">
        {kanji}
      </span>
      <span className="jj-etiqueta relative flex items-center gap-1.5">
        <Icono className="h-3 w-3" />
        {etiqueta}
      </span>
      <span className={`relative mt-1 block font-mincho text-3xl font-bold leading-none ${colores[tono]}`}>{valor}</span>
    </button>
  );
}

function AccesoRapido({ etiqueta, kanji, Icono, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="jj-placa group flex items-center gap-3 px-3 py-2.5 text-left transition-all hover:border-maldito-500/40"
    >
      <span className="jj-kanji shrink-0 text-lg text-maldito-400/70 transition-colors group-hover:text-maldito-300">
        {kanji}
      </span>
      <span className="min-w-0 flex-1 texto-entero font-gotica text-xs font-bold">{etiqueta}</span>
      <Icono className="h-3.5 w-3.5 shrink-0 text-[color:var(--jj-tinta-tenue)]" />
    </button>
  );
}

function FilaEstado({ etiqueta, valor, tono = 'neutro' }) {
  return (
    <div className="flex items-baseline justify-between gap-3 border-b border-white/[0.05] pb-2 last:border-0 last:pb-0">
      <dt className="min-w-0 texto-entero text-xs text-[color:var(--jj-tinta-media)]">{etiqueta}</dt>
      <dd className={`shrink-0 font-mincho font-bold ${tono === 'maldito' ? 'jj-texto-energia' : ''}`}>{valor}</dd>
    </div>
  );
}

// La actividad se deriva del propio estado del archivo: no hay bitácora de
// eventos en el modelo, así que se resumen los hechos observables.
function ActividadReciente({ resumenes, campanas }) {
  const entradas = useMemo(() => {
    const lista = [];
    resumenes.slice(0, 3).forEach(({ hechicero, derivado }) => {
      lista.push({
        texto: `${hechicero.nombre || 'Hechicero anónimo'} registrado como ${derivado.clase?.etiqueta || hechicero.clase}`,
        tono: 'maldito',
      });
      if (derivado.dominio.desbloqueado) {
        lista.push({
          texto: `Dominio "${hechicero.dominio.nombre || 'sin nombre'}" con ${derivado.dominio.refinamiento} de refinamiento`,
          tono: 'maldicion',
        });
      }
      if (hechicero.tecnica_innata?.nombre) {
        lista.push({
          texto: `Técnica innata: ${hechicero.tecnica_innata.etiqueta || hechicero.tecnica_innata.nombre}`,
          tono: 'neutro',
        });
      }
    });
    campanas.slice(0, 2).forEach((c) => lista.push({ texto: `Campaña activa: ${c.nombre}`, tono: 'inversa' }));
    return lista.slice(0, 6);
  }, [resumenes, campanas]);

  if (entradas.length === 0) {
    return <p className="text-xs italic text-[color:var(--jj-tinta-tenue)]">Sin actividad registrada todavía.</p>;
  }

  const colores = {
    maldito: 'bg-maldito-500',
    maldicion: 'bg-maldicion-500',
    inversa: 'bg-inversa-500',
    neutro: 'bg-white/20',
  };

  return (
    <ul className="space-y-2">
      {entradas.map((entrada, i) => (
        <li key={i} className="flex gap-2.5 text-xs leading-relaxed text-[color:var(--jj-tinta-media)]">
          <span aria-hidden="true" className={`mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full ${colores[entrada.tono]}`} />
          <span className="min-w-0">{entrada.texto}</span>
        </li>
      ))}
    </ul>
  );
}
