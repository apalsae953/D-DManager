import { useState, useMemo } from 'react';
import { Plus, User, Shield, Swords, Trash2, Link } from 'lucide-react';
import { ModalVincularPartida } from './ModalVincularPartida.jsx';

export function ListaPersonajes({ 
  personajes, 
  misPartidasJugador = [], 
  misPartidasMaster = [],
  session,
  alSeleccionar, 
  alCrear, 
  alEliminar, 
  onUnirsePartida, 
  onAsignarPartida, 
  onSalirPartidaJugador 
}) {
  const [personajeAVincular, setPersonajeAVincular] = useState(null);

  const todasLasPartidas = useMemo(() => {
    const mapa = new Map();
    [...(misPartidasMaster || []), ...(misPartidasJugador || [])].forEach(p => {
      if (p && p.id && p.nombre) mapa.set(p.id, p);
    });
    return Array.from(mapa.values());
  }, [misPartidasMaster, misPartidasJugador]);

  return (
    <div className="mx-auto max-w-4xl p-4 sm:p-6 animate-fade-in text-stone-200">
      <header className="mb-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-cinzel font-bold text-sangre-100 drop-shadow-md">Mis Personajes</h1>
          <p className="text-stone-400 mt-1">Selecciona un héroe para continuar tu aventura o forja uno nuevo.</p>
        </div>
        <div className="flex flex-wrap items-center gap-4">
          <button onClick={alCrear} className="btn-primary flex items-center gap-2">
            <Plus className="w-5 h-5" /> Nuevo Personaje
          </button>
        </div>
      </header>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3 lg:gap-6">
        {personajes.length === 0 ? (
          <div className="col-span-full flex flex-col items-center justify-center p-12 glass-panel text-center">
            <Shield className="w-16 h-16 text-stone-600 mb-4 opacity-50" />
            <h3 className="text-xl font-cinzel text-stone-300 mb-2">Ningún héroe encontrado</h3>
            <p className="text-stone-500 mb-6">Parece que aún no has comenzado tu leyenda.</p>
            <button onClick={alCrear} className="btn-secondary">
              Crear Personaje
            </button>
          </div>
        ) : (
          personajes.map((p) => {
            const partidaDelPersonaje = todasLasPartidas.find(game => game.id === p.partida_id);
            return (
              <div 
                key={p.id} 
                onClick={() => alSeleccionar(p)}
                className="glass-panel group cursor-pointer hover:border-sangre-600/50 transition-all duration-300 overflow-hidden flex flex-col"
              >
                <div className="relative h-36 overflow-hidden bg-dndoscuro-400 sm:h-40">
                  {p.avatar ? (
                    <img src={p.avatar} alt={p.nombre} className="w-full h-full object-cover opacity-80 group-hover:opacity-100 transition-opacity duration-500" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-dndoscuro-300">
                      <User className="mb-10 h-14 w-14 text-stone-600 sm:mb-8 sm:h-16 sm:w-16" />
                    </div>
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-dndoscuro-900 via-dndoscuro-900/85 to-transparent"></div>
                  <div className="absolute bottom-3 left-4 right-4">
                    <h2 className="font-cinzel text-lg font-bold leading-tight text-white drop-shadow-md sm:text-xl">{p.nombre || 'Sin nombre'}</h2>
                    <p className="text-sm text-stone-300">{p.raza} {p.clase} - Nivel {p.nivel || 1}</p>
                    
                    {partidaDelPersonaje ? (
                      <div className="flex items-center justify-between mt-1.5" onClick={e => e.stopPropagation()}>
                        <p className="text-xs text-emerald-400 font-semibold flex items-center gap-1 drop-shadow-md truncate">
                          <Shield className="w-3.5 h-3.5 flex-shrink-0" />
                          <span className="truncate">{partidaDelPersonaje.nombre}</span>
                        </p>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            if (window.confirm(`¿Desvincular a "${p.nombre || 'este personaje'}" de la campaña "${partidaDelPersonaje.nombre}"?`)) {
                              onAsignarPartida(p.id, null);
                            }
                          }}
                          className="text-[10px] text-stone-400 hover:text-red-400 font-bold underline ml-2 transition-colors cursor-pointer flex-shrink-0"
                          title="Desvincular personaje de esta campaña"
                        >
                          Desvincular
                        </button>
                      </div>
                    ) : (
                      <div className="mt-2" onClick={e => e.stopPropagation()}>
                        <button
                          type="button"
                          onClick={() => setPersonajeAVincular(p)}
                          className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-stone-300 bg-dndoscuro-900/80 hover:bg-sangre-700/80 hover:text-white px-2.5 py-1.5 rounded-md border border-white/10 transition-colors w-fit"
                        >
                          <Link className="w-3 h-3" /> Unir a Partida
                        </button>
                      </div>
                    )}
                  </div>

                  {alEliminar && (
                    <button 
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        if (window.confirm(`¿Seguro que quieres eliminar a ${p.nombre || 'este personaje'}? No podrás recuperarlo.`)) {
                          alEliminar(p.id);
                        }
                      }}
                      className="absolute top-3 right-3 p-2 bg-dndoscuro-900/80 text-stone-400 hover:text-sangre-500 hover:bg-dndoscuro-900 rounded-full opacity-0 group-hover:opacity-100 transition-all z-10"
                      title="Eliminar personaje"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
                
                <div className="p-4 flex justify-between items-center bg-dndoscuro-300/50">
                  <div className="flex items-center gap-4 text-sm text-stone-400">
                    <div className="flex items-center gap-1"><Shield className="w-4 h-4" /> CA {p.ca || 10}</div>
                    <div className="flex items-center gap-1"><Swords className="w-4 h-4" /> PV {p.pg || 10}</div>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      <ModalVincularPartida
        personaje={personajeAVincular}
        misPartidasJugador={todasLasPartidas}
        session={session}
        onClose={() => setPersonajeAVincular(null)}
        onVincular={onAsignarPartida}
        onUnirse={onUnirsePartida}
        onSalirPartida={onSalirPartidaJugador}
      />
    </div>
  );
}
