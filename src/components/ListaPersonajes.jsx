import { useCallback, useState, useMemo } from 'react';
import { Download, Image, Plus, Search, Shield, Heart, Trash2, Link } from 'lucide-react';
import { ModalVincularPartida } from './ModalVincularPartida.jsx';
import { recalcularPersonaje } from '../motor/index.js';
import { useAvisos } from '../contexto/ContextoAvisos.jsx';
import { EmblemaClase, nombreClase, nombreRaza } from './comunes/EmblemaClase.jsx';
import { BotonImportar } from './comunes/BotonImportar.jsx';
import { crearPersonajePorDefecto } from '../hooks/useFichaPersonaje.js';
import { descargarFicha } from '../dominio/copiaFicha.js';
import { normalizar } from '../dominio/busqueda.js';
import { SISTEMA_DND } from '../dominio/sistemas.js';
import { SelectorEscenaDnd } from '../escenasDnd/SelectorEscenaDnd.jsx';
import { useRetrato } from '../contexto/ContextoAjustes.jsx';

const comprobarFicha = (ficha) => recalcularPersonaje({ ...crearPersonajePorDefecto(), ...ficha });

// Una clase personalizada borrada no debe tumbar la lista entera.
function resumen(personaje) {
  try {
    const { claseArmadura, puntosVida } = recalcularPersonaje(personaje);
    return { ca: claseArmadura.valor, vida: `${puntosVida.actual}/${puntosVida.maximo}` };
  } catch {
    return { ca: '—', vida: '—' };
  }
}

export function ListaPersonajes({ 
  personajes, 
  misPartidasJugador = [], 
  misPartidasMaster = [],
  session,
  alSeleccionar, 
  alCrear, 
  onImportar,
  alEliminar, 
  onUnirsePartida, 
  onAsignarPartida, 
  onSalirPartidaJugador 
}) {
  const verRetrato = useRetrato();
  const { confirmar } = useAvisos();
  const [personajeAVincular, setPersonajeAVincular] = useState(null);
  const [filtro, setFiltro] = useState('');
  const [eligiendoEscena, setEligiendoEscena] = useState(false);
  const cerrarEscenas = useCallback(() => setEligiendoEscena(false), []);
  const visibles = useMemo(() => {
    const termino = normalizar(filtro);
    return termino ? personajes.filter((p) => normalizar(`${p.nombre} ${nombreRaza(p.raza)} ${nombreClase(p.clase)}`).includes(termino)) : personajes;
  }, [personajes, filtro]);

  const todasLasPartidas = useMemo(() => {
    const mapa = new Map();
    [...(misPartidasMaster || []), ...(misPartidasJugador || [])].forEach(p => {
      if (p && p.id && p.nombre) mapa.set(p.id, p);
    });
    return Array.from(mapa.values());
  }, [misPartidasMaster, misPartidasJugador]);

  return (
    <div className="mx-auto max-w-6xl p-4 sm:p-6 animate-fade-in text-stone-200">
      <header className="mb-8 flex flex-col justify-between gap-4 md:flex-row md:items-center">
        <div>
          <h1 className="text-2xl sm:text-3xl font-cinzel font-bold text-sangre-100 drop-shadow-md">Mis Personajes</h1>
          <p className="text-stone-400 mt-1">Selecciona un héroe para continuar tu aventura o forja uno nuevo.</p>
        </div>
        <div className="flex shrink-0 flex-wrap gap-3 [&>*]:flex-auto md:[&>*]:flex-none">
          <BotonImportar sistema={SISTEMA_DND} comprobar={comprobarFicha} onImportar={onImportar} className="btn-secondary flex items-center justify-center gap-2 whitespace-nowrap px-3 sm:px-5" />
          <button onClick={alCrear} className="btn-primary flex items-center justify-center gap-2 whitespace-nowrap px-3 sm:px-5">
            <Plus className="w-5 h-5 shrink-0" /> Nuevo Personaje
          </button>
        </div>
      </header>

      {personajes.length > 3 && (
        <label className="relative mb-5 block">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-500" />
          <input
            value={filtro}
            onChange={(e) => setFiltro(e.target.value)}
            placeholder="Nombre, raza o clase…"
            aria-label="Buscar personaje"
            className="input-dnd pl-9"
          />
        </label>
      )}
      {personajes.length > 0 && visibles.length === 0 && <p className="mb-5 text-stone-400">Ningún personaje coincide con «{filtro}».</p>}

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
          visibles.map((p) => {
            const { ca, vida } = resumen(p);
            const partidaDelPersonaje = todasLasPartidas.find(game => game.id === p.partida_id);
            return (
              <div 
                key={p.id} 
                onClick={() => alSeleccionar(p)}
                className="glass-panel group cursor-pointer hover:border-sangre-600/50 transition-all duration-300 overflow-hidden flex flex-col"
              >
                <div className="relative flex min-h-36 flex-col justify-end overflow-hidden bg-dndoscuro-400 sm:min-h-40">
                  {verRetrato(p.avatar) ? (
                    <img src={p.avatar} alt={p.nombre} className="absolute inset-0 w-full h-full object-cover opacity-80 group-hover:opacity-100 transition-opacity duration-500" />
                  ) : (
                    <div className="absolute inset-0"><EmblemaClase clase={p.clase} posicion="items-start justify-end p-4 pr-14" tamano="h-16 w-16" tinta="text-white/45" /></div>
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-dndoscuro-900 via-dndoscuro-900/60 to-transparent"></div>
                  <div className="relative px-4 pb-3 pt-4">
                    <h2 className="texto-entero pr-9 font-cinzel text-lg font-bold leading-tight text-white drop-shadow-md sm:text-xl">{p.nombre || 'Sin nombre'}</h2>
                    <p className="text-sm text-stone-300">
                      {[nombreRaza(p.raza), nombreClase(p.clase)].filter(Boolean).join(' ')}, nivel {p.nivel || 1}
                    </p>
                    
                    {partidaDelPersonaje ? (
                      <div className="flex items-center justify-between mt-1.5" onClick={e => e.stopPropagation()}>
                        <p className="text-xs text-emerald-400 font-semibold flex items-center gap-1 drop-shadow-md texto-entero">
                          <Shield className="w-3.5 h-3.5 flex-shrink-0" />
                          <span className="texto-entero">{partidaDelPersonaje.nombre}</span>
                        </p>
                        <button
                          type="button"
                          onClick={async (e) => {
                            e.stopPropagation();
                            if (await confirmar({
                              titulo: `¿Desvincular a ${p.nombre || 'este personaje'}?`,
                              mensaje: `Saldrá de la campaña «${partidaDelPersonaje.nombre}». La ficha no se borra.`,
                              textoConfirmar: 'Desvincular',
                              peligro: false,
                            })) {
                              onAsignarPartida(p.id, null);
                            }
                          }}
                          className="text-xs text-stone-300 hover:text-red-400 font-bold underline ml-2 px-1 py-1.5 transition-colors cursor-pointer flex-shrink-0"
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
                      onClick={async (e) => {
                        e.stopPropagation();
                        if (await confirmar({
                          titulo: `¿Eliminar a ${p.nombre || 'este personaje'}?`,
                          mensaje: 'Se borra la ficha entera y no podrás recuperarla.',
                          textoConfirmar: 'Eliminar',
                        })) {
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
                    <div className="flex items-center gap-1"><Shield className="w-4 h-4" /> CA {ca}</div>
                    <div className="flex items-center gap-1"><Heart className="w-4 h-4" /> PV {vida}</div>
                  </div>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      descargarFicha(p);
                    }}
                    aria-label={`Descargar la ficha de ${p.nombre || 'este personaje'}`}
                    title="Descargar ficha"
                    className="rounded-md p-1.5 text-stone-500 transition-colors hover:bg-white/10 hover:text-stone-200"
                  >
                    <Download className="h-4 w-4" />
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>

      <button
        type="button"
        onClick={() => setEligiendoEscena(true)}
        className="mx-auto mt-10 flex items-center gap-2 rounded-md px-3 py-2.5 text-sm text-stone-400 transition-colors hover:bg-white/5 hover:text-stone-200"
      >
        <Image className="h-4 w-4" /> Cambiar la escena de entrada
      </button>
      {eligiendoEscena && <SelectorEscenaDnd onCerrar={cerrarEscenas} />}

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
