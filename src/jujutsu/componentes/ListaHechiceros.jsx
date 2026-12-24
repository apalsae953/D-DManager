import { useMemo, useState } from 'react';
import { Download, Plus, User, Trash2, Search, Zap, Shield, Sparkles, Link as LinkIcon } from 'lucide-react';
import { CabeceraSeccion, Chip, InsigniaGrado, Placa, EstadoVacio } from './ui.jsx';
import { recalcularHechicero } from '../motor/hechicero.js';
import { normalizarHechicero } from '../hooks/useFichaHechicero.js';
import { GRADOS } from '../../datos/jujutsu/grados.js';
import { ModalVincularCampana } from './ModalVincularCampana.jsx';
import { useAvisos } from '../../contexto/ContextoAvisos.jsx';
import { BotonImportar } from '../../components/comunes/BotonImportar.jsx';
import { descargarFicha } from '../../dominio/copiaFicha.js';
import { SISTEMA_JUJUTSU } from '../../dominio/sistemas.js';
import { FotoRetrato } from '../../components/comunes/FotoRetrato.jsx';
import { useRetrato } from '../../contexto/ContextoAjustes.jsx';
import { atributosDe } from '../../dominio/aspecto.js';
import '../../estilos/ficha.css';

const comprobarFicha = (ficha) => recalcularHechicero(normalizarHechicero(ficha));

// Archivo de hechiceros: rejilla de expedientes con grado, energía maldita y
// técnica innata, con filtro por grado y búsqueda.
export function ListaHechiceros({
  hechiceros,
  partidas = [],
  session,
  alSeleccionar,
  alCrear,
  onImportar,
  alEliminar,
  onUnirsePartida,
  onAsignarPartida,
  onSacarDePartida,
  onSalirPartida,
}) {
  const [busqueda, setBusqueda] = useState('');
  const [filtroGrado, setFiltroGrado] = useState('todos');
  const [aVincular, setAVincular] = useState(null);

  const resumenes = useMemo(
    () =>
      hechiceros.map((h) => {
        const normalizado = normalizarHechicero(h);
        return { ficha: h, normalizado, derivado: recalcularHechicero(normalizado) };
      }),
    [hechiceros]
  );

  const visibles = useMemo(() => {
    const termino = busqueda.trim().toLowerCase();
    return resumenes.filter(({ normalizado }) => {
      if (filtroGrado !== 'todos' && normalizado.grado !== filtroGrado) return false;
      if (!termino) return true;
      return (
        (normalizado.nombre || '').toLowerCase().includes(termino) ||
        (normalizado.tecnica_innata?.etiqueta || '').toLowerCase().includes(termino) ||
        (normalizado.tecnica_innata?.nombre || '').toLowerCase().includes(termino) ||
        (normalizado.clase || '').toLowerCase().includes(termino)
      );
    });
  }, [resumenes, busqueda, filtroGrado]);

  return (
    <div className="animate-jj-aparecer mx-auto max-w-6xl px-3 py-4 sm:px-6 sm:py-6">
      <CabeceraSeccion
        titulo="Hechiceros"
        personaje="gojo"
        kanji="呪術師"
        descripcion="Expedientes registrados en el archivo. Cada uno recoge su grado, su energía maldita y su técnica innata."
        acciones={
          <div className="flex flex-wrap gap-2">
            <BotonImportar
              sistema={SISTEMA_JUJUTSU}
              comprobar={comprobarFicha}
              onImportar={(ficha) => onImportar(normalizarHechicero(ficha))}
              className="jj-btn"
            />
            <button type="button" className="jj-btn-primario" onClick={alCrear}>
              <Plus className="h-4 w-4" /> Registrar hechicero
            </button>
          </div>
        }
      />

      {/* --- Filtros ----------------------------------------------------------- */}
      <div className="mb-5 flex flex-col gap-2 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[color:var(--jj-tinta-tenue)]" />
          <input
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            placeholder="Nombre, clase o técnica…"
            aria-label="Buscar hechicero"
            className="jj-input pl-9"
          />
        </div>
        <div className="flex flex-wrap gap-1.5">
          <BotonGrado activo={filtroGrado === 'todos'} onClick={() => setFiltroGrado('todos')}>
            Todos
          </BotonGrado>
          {GRADOS.map((grado) => (
            <BotonGrado
              key={grado.clave}
              activo={filtroGrado === grado.clave}
              color={grado.color}
              onClick={() => setFiltroGrado(grado.clave)}
            >
              {grado.corto}
            </BotonGrado>
          ))}
        </div>
      </div>

      {visibles.length === 0 ? (
        <EstadoVacio
          kanji="無"
          titulo={hechiceros.length === 0 ? 'El archivo está vacío' : 'Sin coincidencias'}
          descripcion={
            hechiceros.length === 0
              ? 'Todavía no has registrado ningún hechicero. Crea el primer expediente para empezar.'
              : 'Ningún expediente coincide con los filtros aplicados.'
          }
          accion={
            hechiceros.length === 0 && (
              <button type="button" className="jj-btn-primario" onClick={alCrear}>
                <Plus className="h-4 w-4" /> Registrar hechicero
              </button>
            )
          }
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {visibles.map(({ ficha, normalizado, derivado }) => (
            <TarjetaHechicero
              key={ficha.id}
              ficha={ficha}
              hechicero={normalizado}
              derivado={derivado}
              partida={partidas.find((p) => p.id === ficha.partida_id)}
              onAbrir={() => alSeleccionar(ficha)}
              onEliminar={alEliminar}
              onVincular={() => setAVincular(ficha)}
              onDesvincular={() => onSacarDePartida(ficha.id)}
            />
          ))}
        </div>
      )}

      <ModalVincularCampana
        hechicero={aVincular}
        campanas={partidas}
        session={session}
        onCerrar={() => setAVincular(null)}
        onVincular={onAsignarPartida}
        onSacar={onSacarDePartida}
        onUnirse={onUnirsePartida}
        onSalir={onSalirPartida}
      />
    </div>
  );
}

function BotonGrado({ activo, color, onClick, children }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={activo}
      className="jj-chip shrink-0 transition-colors"
      style={
        activo
          ? {
              color: color || 'var(--jj-tinta)',
              borderColor: color ? `${color}66` : 'rgb(var(--maldito-400) / 0.4)',
              backgroundColor: color ? `${color}1f` : 'rgb(var(--maldito-400) / 0.12)',
            }
          : undefined
      }
    >
      {children}
    </button>
  );
}

function TarjetaHechicero({ ficha, hechicero, derivado, partida, onAbrir, onEliminar, onVincular, onDesvincular }) {
  const verRetrato = useRetrato();
  const { confirmar } = useAvisos();
  const em = derivado.energiaMaldita;
  const porcentajeEM = em.maximo ? (em.actual / em.maximo) * 100 : 0;
  const porcentajePV = derivado.puntosVida.maximo
    ? (derivado.puntosVida.actual / derivado.puntosVida.maximo) * 100
    : 0;

  return (
    <Placa {...atributosDe(hechicero)} className="con-marco group relative flex flex-col overflow-hidden transition-all hover:border-maldito-500/40 hover:shadow-maldito-sm">
      {/* Retrato */}
      <button
        type="button"
        onClick={onAbrir}
        className="relative block h-40 w-full overflow-hidden text-left"
        aria-label={`Abrir el expediente de ${hechicero.nombre || 'hechicero sin nombre'}`}
      >
        {verRetrato(hechicero.avatar) ? (
          <FotoRetrato
            de={hechicero}
            className="h-full w-full object-cover opacity-85 transition-all duration-500 group-hover:scale-[1.04] group-hover:opacity-100"
          />
        ) : (
          <span className="flex h-full w-full items-center justify-center bg-vacio-400">
            <User className="h-14 w-14 text-white/10" />
          </span>
        )}
        <span
          aria-hidden="true"
          className="absolute inset-0"
          style={{ background: 'linear-gradient(180deg, transparent 25%, rgba(8,8,11,0.92) 92%)' }}
        />
        <span aria-hidden="true" className="jj-kanji absolute right-2 top-1 text-5xl font-bold text-white/[0.06]">
          呪
        </span>

        <span className="absolute left-3 top-3">
          <InsigniaGrado grado={hechicero.grado} tamano="sm" />
        </span>

        <span className="absolute inset-x-3 bottom-2.5 block">
          <span className="block texto-entero font-mincho text-lg font-bold text-white">
            {hechicero.nombre || 'Sin nombre'}
          </span>
          <span className="block texto-entero text-xs text-[color:var(--jj-tinta-media)]">
            Nivel {hechicero.nivel} · {derivado.clase?.etiqueta || hechicero.clase}
          </span>
        </span>
      </button>

      {onEliminar && (
        <button
          type="button"
          onClick={async () => {
            if (await confirmar({
              titulo: `¿Eliminar a ${hechicero.nombre || 'este hechicero'}?`,
              mensaje: 'Se borra el expediente entero y no podrás recuperarlo.',
              textoConfirmar: 'Eliminar',
            })) {
              onEliminar(ficha.id);
            }
          }}
          aria-label={`Eliminar a ${hechicero.nombre || 'este hechicero'}`}
          className="absolute right-2 top-2 rounded-md bg-black/70 p-1.5 text-[color:var(--jj-tinta-tenue)] opacity-0 transition-all hover:text-maldicion-400 focus:opacity-100 group-hover:opacity-100"
        >
          <Trash2 className="h-3.5 w-3.5" />
        </button>
      )}

      {/* Barras de estado */}
      <div className="space-y-2 px-3 pt-3">
        <div>
          <div className="mb-1 flex items-center justify-between text-[10px] uppercase tracking-widest text-[color:var(--jj-tinta-tenue)]">
            <span className="flex items-center gap-1">
              <Shield className="h-2.5 w-2.5" /> PV
            </span>
            <span>
              {derivado.puntosVida.actual} / {derivado.puntosVida.maximo}
            </span>
          </div>
          <div className="jj-barra h-1.5">
            <div
              className="jj-barra-relleno"
              style={{ width: `${porcentajePV}%`, background: 'linear-gradient(90deg,#730b12,#e5323d)' }}
            />
          </div>
        </div>

        {em.disponible ? (
          <div>
            <div className="mb-1 flex items-center justify-between text-[10px] uppercase tracking-widest text-[color:var(--jj-tinta-tenue)]">
              <span className="flex items-center gap-1">
                <Zap className="h-2.5 w-2.5" /> EM
              </span>
              <span>
                {em.actual} / {em.maximo}
              </span>
            </div>
            <div className="jj-barra h-1.5">
              <div
                className="jj-barra-relleno"
                style={{
                  width: `${porcentajeEM}%`,
                  background: 'linear-gradient(90deg,rgb(var(--maldito-600)),rgb(var(--maldito-400)),rgb(var(--maldito-200)))',
                  boxShadow: '0 0 10px -2px rgb(var(--maldito-400)/0.8)',
                }}
              />
            </div>
          </div>
        ) : (
          <p className="text-[10px] uppercase tracking-widest text-sello-400">Restricción Celestial · Sin EM</p>
        )}
      </div>

      {/* Técnica y dominio */}
      <div className="mt-3 flex flex-1 flex-col justify-end gap-2 border-t border-white/[0.05] px-3 py-3">
        <div className="flex flex-wrap gap-1.5">
          {hechicero.tecnica_innata?.nombre ? (
            <Chip tono="maldito" className="max-w-full">
              <span className="texto-entero">
                {hechicero.tecnica_innata.etiqueta || hechicero.tecnica_innata.nombre}
              </span>
            </Chip>
          ) : (
            <Chip>Sin técnica innata</Chip>
          )}
          {derivado.dominio.desbloqueado && (
            <Chip tono="maldicion">
              <Sparkles className="h-2.5 w-2.5" /> Dominio
            </Chip>
          )}
          {(hechicero.votos_vinculantes || []).length > 0 && (
            <Chip>{hechicero.votos_vinculantes.length === 1 ? '1 voto' : `${hechicero.votos_vinculantes.length} votos`}</Chip>
          )}
          <button
            type="button"
            onClick={() => descargarFicha(ficha)}
            aria-label={`Descargar el expediente de ${hechicero.nombre || 'este hechicero'}`}
            title="Descargar expediente"
            className="ml-auto rounded p-1 text-[color:var(--jj-tinta-tenue)] transition-colors hover:text-maldito-200"
          >
            <Download className="h-4 w-4" />
          </button>
        </div>

        {partida ? (
          <div className="flex items-center justify-between gap-2">
            <span className="flex min-w-0 items-center gap-1.5 text-[11px] text-inversa-300">
              <Shield className="h-3 w-3 shrink-0" />
              <span className="texto-entero">{partida.nombre}</span>
            </span>
            <button
              type="button"
              onClick={onDesvincular}
              className="shrink-0 text-[10px] font-bold text-[color:var(--jj-tinta-tenue)] underline transition-colors hover:text-maldicion-400"
            >
              Desvincular
            </button>
          </div>
        ) : (
          <button type="button" onClick={onVincular} className="jj-chip w-fit">
            <LinkIcon className="h-2.5 w-2.5" /> Unir a campaña
          </button>
        )}
      </div>
    </Placa>
  );
}
