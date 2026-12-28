import { useState, useMemo } from 'react';
import { Search, Plus } from 'lucide-react';
import { TarjetaMonstruo } from './TarjetaMonstruo.jsx';
import { ModalCreadorMonstruo } from './ModalCreadorMonstruo.jsx';
import { normalizar } from '../../dominio/busqueda.js';

// `bestiario` es lo que devuelve useBestiario. Con `onAgregarAIniciativa`, cada
// criatura puede sumarse al combate. `buscada` es el nombre con el que se abre.
export function Bestiario({ bestiario, onAgregarAIniciativa, buscada = '' }) {
  const { todos, crearMonstruo, actualizarMonstruo, eliminarMonstruo, toggleVisibilidad, userId } = bestiario;
  const [busqueda, setBusqueda] = useState(buscada);
  const [modalAbierto, setModalAbierto] = useState(false);
  // Criatura que se está editando. Null significa que el modal crea una nueva.
  const [monstruoEditando, setMonstruoEditando] = useState(null);
  const [paginaActiva, setPaginaActiva] = useState(1);
  const [filtroTipo, setFiltroTipo] = useState('todos');
  const elementosPorPagina = 12;

  // Resetear página al buscar
  const handleBusqueda = (e) => {
    setBusqueda(e.target.value);
    setPaginaActiva(1);
  };

  const handleCambiarFiltro = (filtro) => {
    setFiltroTipo(filtro);
    setPaginaActiva(1);
  };

  const monstruosFiltradosTab = useMemo(() => {
    const termino = normalizar(busqueda);
    const visibles = todos.filter((m) => {
      const esBestia = m.tipo?.toLowerCase() === 'bestia';
      if (filtroTipo !== 'todos' && esBestia !== (filtroTipo === 'bestias')) return false;
      return !termino || normalizar(`${m.nombre} ${m.tipo || ''}`).includes(termino);
    });
    // Las de uno, primero y con lo último arriba: es a lo que se viene aquí.
    const mias = visibles.filter((m) => m.propietario_id === userId);
    return [...mias.reverse(), ...visibles.filter((m) => m.propietario_id !== userId)];
  }, [todos, busqueda, filtroTipo, userId]);

  const indiceUltimo = paginaActiva * elementosPorPagina;
  const indicePrimero = indiceUltimo - elementosPorPagina;
  const monstruosPaginados = monstruosFiltradosTab.slice(indicePrimero, indiceUltimo);
  const paginasTotales = Math.ceil(monstruosFiltradosTab.length / elementosPorPagina);

  return (
    <div className="space-y-4 animate-fade-in max-w-full overflow-x-hidden">
      <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between border-b border-white/5 pb-4">
        <div className="flex bg-dndoscuro-400/50 rounded-lg p-1 border border-white/5 w-full md:w-auto">
          <button 
            onClick={() => handleCambiarFiltro('todos')} 
            className={`flex-1 md:flex-none px-3 py-1.5 rounded-md text-xs sm:text-sm font-bold transition-colors ${filtroTipo === 'todos' ? 'bg-sangre-700 text-white shadow-neon' : 'text-stone-400 hover:text-stone-200'}`}
          >
            Todos
          </button>
          <button 
            onClick={() => handleCambiarFiltro('monstruos')} 
            className={`flex-1 md:flex-none px-3 py-1.5 rounded-md text-xs sm:text-sm font-bold transition-colors ${filtroTipo === 'monstruos' ? 'bg-sangre-700 text-white shadow-neon' : 'text-stone-400 hover:text-stone-200'}`}
          >
            Monstruos
          </button>
          <button 
            onClick={() => handleCambiarFiltro('bestias')} 
            className={`flex-1 md:flex-none px-3 py-1.5 rounded-md text-xs sm:text-sm font-bold transition-colors ${filtroTipo === 'bestias' ? 'bg-sangre-700 text-white shadow-neon' : 'text-stone-400 hover:text-stone-200'}`}
          >
            Animales
          </button>
        </div>
        
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 w-full md:w-auto">
          <div className="relative flex-1 sm:w-64">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-500" />
            <input
              type="text"
              placeholder="Nombre o tipo…"
              value={busqueda}
              onChange={handleBusqueda}
              className="w-full rounded-md border border-white/10 bg-dndoscuro-900/80 pl-9 pr-4 py-1.5 text-sm text-stone-200 placeholder-stone-500 focus:border-sangre-500 focus:outline-none focus:ring-1 focus:ring-sangre-500 transition-all"
            />
          </div>
          <button
            onClick={() => {
              // Se limpia por si antes se estuvo editando: este botón siempre crea.
              setMonstruoEditando(null);
              setModalAbierto(true);
            }}
            className="flex items-center justify-center gap-2 rounded-md bg-sangre-700 px-4 py-1.5 text-sm font-bold text-white transition-all hover:bg-sangre-600 hover:shadow-neon shrink-0"
          >
            <Plus className="h-4 w-4" /> Crear Monstruo
          </button>
        </div>
      </div>

      {monstruosFiltradosTab.length === 0 ? (
        <p className="text-sm text-stone-500 text-center italic p-8">Ningún monstruo coincide con la búsqueda.</p>
      ) : (
        <>
          <div className="grid gap-3 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
            {monstruosPaginados.map((m) => (
              <TarjetaMonstruo 
                key={m.id || m.nombre} 
                monstruo={m} 
                onAgregar={onAgregarAIniciativa}
                onEditar={(criatura) => {
                  setMonstruoEditando(criatura);
                  setModalAbierto(true);
                }}
                onEliminar={eliminarMonstruo}
                onToggleVisibilidad={toggleVisibilidad}
                currentUserId={userId}
              />
            ))}
          </div>
          
          {paginasTotales > 1 && (
            <div className="flex justify-center items-center gap-4 pt-4 border-t border-white/5 flex-wrap">
              <button 
                onClick={() => setPaginaActiva(p => Math.max(1, p - 1))}
                disabled={paginaActiva === 1}
                className="px-3 py-1 rounded bg-dndoscuro-300 text-stone-300 disabled:opacity-30 hover:bg-white/10 transition-colors text-sm"
              >
                Anterior
              </button>
              <span className="text-sm text-stone-400 font-bold">
                Página {paginaActiva} de {paginasTotales}
              </span>
              <button 
                onClick={() => setPaginaActiva(p => Math.min(paginasTotales, p + 1))}
                disabled={paginaActiva === paginasTotales}
                className="px-3 py-1 rounded bg-dndoscuro-300 text-stone-300 disabled:opacity-30 hover:bg-white/10 transition-colors text-sm"
              >
                Siguiente
              </button>
            </div>
          )}
        </>
      )}

      <ModalCreadorMonstruo
        abierto={modalAbierto}
        monstruoInicial={monstruoEditando}
        alCerrar={() => {
          setModalAbierto(false);
          setMonstruoEditando(null);
        }}
        onCrear={(criatura) =>
          monstruoEditando ? actualizarMonstruo(monstruoEditando.id, criatura) : crearMonstruo(criatura)
        }
      />
    </div>
  );
}
