import { useState, useEffect, useCallback, useRef, lazy, Suspense } from 'react';
import { supabase } from './supabaseClient.js';
import { Login } from './components/auth/Login.jsx';
import { FichaPersonaje } from './components/ficha-personaje/FichaPersonaje.jsx';
import { PanelMaster } from './components/panel-master/PanelMaster.jsx';
import { ListaPersonajes } from './components/ListaPersonajes.jsx';
import { CreadorPersonaje } from './components/creador-personaje/CreadorPersonaje.jsx';
import { PARTIDA_DEMO, PERSONAJES_DEMO } from './datos/datosDemo.js';

import { crearPersonajePorDefecto } from './hooks/useFichaPersonaje.js';
import { LogOut, Skull, Users, Shield } from 'lucide-react';
import { Bestiario } from './components/bestiario/Bestiario.jsx';
import { useBestiario } from './hooks/useBestiario.js';
import { useSistema } from './contexto/ContextoSistema.jsx';
import { LogoSistema } from './components/comunes/LogoSistema.jsx';
import { TransicionSistema } from './components/comunes/TransicionSistema.jsx';
import { SISTEMA_DND, SISTEMA_JUJUTSU, esFichaDe, sistemaDeFicha } from './dominio/sistemas.js';
import { crearHechiceroPorDefecto, normalizarHechicero, sincronizarEspejo } from './jujutsu/hooks/useFichaHechicero.js';

// Jujutsu Mode se carga bajo demanda: sus compendios pesan bastante y quien
// solo usa D&D no debería descargarlos.
const AppJujutsu = lazy(() =>
  import('./jujutsu/AppJujutsu.jsx').then((modulo) => ({ default: modulo.AppJujutsu }))
);

// Una ficha guardada se rehidrata contra la plantilla de su propio sistema:
// las de D&D contra `crearPersonajePorDefecto` y las de Jujutsu contra
// `normalizarHechicero`. Así ninguno de los dos hereda campos del otro.
function rehidratarFicha(datosFicha, extra = {}) {
  if (sistemaDeFicha(datosFicha) === SISTEMA_JUJUTSU) {
    return { ...normalizarHechicero(datosFicha), ...extra };
  }
  return { ...crearPersonajePorDefecto(), ...(datosFicha || {}), ...extra };
}

// Pantalla puente mientras se descarga el módulo de Jujutsu.
function CargandoJujutsu() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-3">
      <span aria-hidden="true" className="jj-kanji animate-jj-pulso text-6xl font-bold text-maldito-500">
        呪
      </span>
      <span className="jj-etiqueta">Abriendo el archivo…</span>
    </div>
  );
}

export default function App() {
  const { esJujutsu } = useSistema();
  const [session, setSession] = useState(null);
  const [loadingAuth, setLoadingAuth] = useState(true);
  const [modoLocal, setModoLocal] = useState(false);
  const { 
    monstruos: monstruosGlobales, 
    busqueda: busquedaBestiario, 
    setBusqueda: setBusquedaBestiario,
    crearMonstruo: crearMonstruoGlobal,
    eliminarMonstruo: eliminarMonstruoGlobal,
    toggleVisibilidad: toggleVisibilidadGlobal,
    userId: currentUserId
  } = useBestiario(session);

  const [vista, setVista] = useState('listaPersonajes'); // listaPersonajes, creadorPersonaje, ficha, master
  const [partida, setPartida] = useState(() => {
    try {
      const saved = localStorage.getItem('dnd_partida');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  
  const [personajes, setPersonajes] = useState(() => {
    try {
      const saved = localStorage.getItem('dnd_personajes');
      if (!saved) return PERSONAJES_DEMO;
      const parsed = JSON.parse(saved);
      return parsed.map(p => {
        // Las fichas de Jujutsu tienen su propia normalización.
        if (sistemaDeFicha(p) === SISTEMA_JUJUTSU) return normalizarHechicero(p);

        const def = crearPersonajePorDefecto();

        let nuevasCaracteristicas = def.caracteristicas;
        if (p.caracteristicas) {
          nuevasCaracteristicas = { ...def.caracteristicas };
          for (const key of Object.keys(def.caracteristicas)) {
            if (typeof p.caracteristicas[key] === 'number') {
              nuevasCaracteristicas[key] = { base: p.caracteristicas[key], anulacion: null };
            } else if (p.caracteristicas[key]?.base !== undefined) {
              nuevasCaracteristicas[key] = p.caracteristicas[key];
            }
          }
        }

        let nuevosPv = def.puntos_vida;
        if (typeof p.puntos_vida === 'number') {
          nuevosPv = { ...def.puntos_vida, actual: p.puntos_vida };
        } else if (p.puntos_vida) {
          nuevosPv = { ...def.puntos_vida, ...p.puntos_vida };
        }

        return {
          ...def,
          ...p,
          caracteristicas: nuevasCaracteristicas,
          puntos_vida: nuevosPv,
        };
      });
    } catch {
      return PERSONAJES_DEMO;
    }
  });
  const [personajeActivo, setPersonajeActivo] = useState(null);
  const debounceTimer = useRef(null);
  const [personajesPartida, setPersonajesPartida] = useState([]);
  const [misPartidasMaster, setMisPartidasMaster] = useState([]);
  const [misPartidasJugador, setMisPartidasJugador] = useState([]);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setLoadingAuth(false);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
    });

    return () => subscription.unsubscribe();
  }, []);

  // Cargar lista de partidas del usuario
  useEffect(() => {
    if (session) {
      const fetchPartidas = async () => {
        try {
          // Partidas como Master que existen
          const { data: dMaster } = await supabase
            .from('partidas')
            .select('*')
            .eq('master_id', session.user.id);
          const validMaster = (dMaster || []).filter(p => Boolean(p && p.id && p.nombre)).map(p => {
            let bitacoraData = p.bitacora;
            if (!bitacoraData) {
              try {
                const stored = localStorage.getItem(`dnd_bitacora_${p.id}`);
                if (stored) bitacoraData = JSON.parse(stored);
              } catch (e) {}
            }
            return { ...p, bitacora: bitacoraData || { sesiones: [], combates: [] } };
          });
          setMisPartidasMaster(validMaster);

          // Partidas como Jugador (solo las que existen en la tabla partidas)
          const { data: dJugador } = await supabase
            .from('miembros_partida')
            .select('id, partida_id, partidas!inner(*)')
            .eq('usuario_id', session.user.id);

          let validJugador = [];
          if (dJugador) {
            validJugador = dJugador
              .map(m => m.partidas)
              .filter(p => Boolean(p && p.id && p.nombre));
          }

          // Limpiar automáticamente en segundo plano filas huérfanas en miembros_partida
          const { data: orphaned } = await supabase
            .from('miembros_partida')
            .select('id, partidas(id)')
            .eq('usuario_id', session.user.id);
          if (orphaned) {
            const orphanedIds = orphaned.filter(o => !o.partidas || !o.partidas.id).map(o => o.id);
            if (orphanedIds.length > 0) {
              await supabase.from('miembros_partida').delete().in('id', orphanedIds);
            }
          }

          // Unir y deduplicar por ID
          const mapa = new Map();
          [...validMaster, ...validJugador].forEach(p => {
            if (p && p.id && p.nombre) mapa.set(p.id, p);
          });
          setMisPartidasJugador(Array.from(mapa.values()));
        } catch (err) {
          console.error("Error fetching partidas:", err);
        }
      };
      fetchPartidas();
    } else {
      setMisPartidasMaster([]);
      setMisPartidasJugador([]);
    }
  }, [session]);

  // Cargar personajes de Supabase al iniciar sesión y escuchar cambios (Para el Jugador)
  useEffect(() => {
    if (session) {
      const fetchPersonajes = async () => {
        const { data, error } = await supabase
          .from('personajes')
          .select('*')
          .eq('usuario_id', session.user.id);
        
        if (data && !error) {
          const loaded = data.map(dbChar =>
            rehidratarFicha(dbChar.datos_ficha, {
              partida_id: dbChar.partida_id || dbChar.datos_ficha?.partida_id || null,
              id: dbChar.id // Usamos el UUID real de la base de datos
            })
          );
          setPersonajes(loaded.length > 0 ? loaded : []);
        }
      };
      fetchPersonajes();

      // Suscripción en tiempo real para reflejar cambios que haga el DM (ej. quitar PV)
      const channel = supabase.channel('personajes_jugador')
        .on('postgres_changes', { 
          event: 'UPDATE', 
          schema: 'public', 
          table: 'personajes', 
          filter: `usuario_id=eq.${session.user.id}` 
        }, (payload) => {
          const newData = payload.new;
          setPersonajes(prev => prev.map(p => {
            if (p.id === newData.id) {
              return rehidratarFicha(newData.datos_ficha, {
                partida_id: newData.partida_id || newData.datos_ficha?.partida_id || null,
                id: newData.id
              });
            }
            return p;
          }));
        })
        .subscribe();

      return () => {
        supabase.removeChannel(channel);
      };
    }
  }, [session]);

  // Cargar las fichas de la partida activa para quien la dirige. Se cargan las
  // de los dos sistemas y cada modo filtra las suyas, porque tanto el Panel del
  // Master de D&D como el de Misiones de Jujutsu consumen esta misma lista.
  useEffect(() => {
    if (session && partida) {
      const fetchPersonajesPartida = async () => {
        const { data, error } = await supabase
          .from('personajes')
          .select('*')
          .eq('partida_id', partida.id);
        
        if (data && !error) {
          const loaded = data.map(dbChar =>
            rehidratarFicha(dbChar.datos_ficha, {
              partida_id: dbChar.partida_id || dbChar.datos_ficha?.partida_id || null,
              id: dbChar.id
            })
          );
          setPersonajesPartida(loaded);
        }
      };
      fetchPersonajesPartida();

      const channel = supabase.channel('personajes_master')
        .on('postgres_changes', { 
          event: '*', 
          schema: 'public', 
          table: 'personajes', 
          filter: `partida_id=eq.${partida.id}` 
        }, fetchPersonajesPartida)
        .subscribe();

      return () => supabase.removeChannel(channel);
    }
  }, [session, vista, partida]);

  // Guardar en localStorage como backup/modo local
  useEffect(() => {
    localStorage.setItem('dnd_personajes', JSON.stringify(personajes));
  }, [personajes]);

  useEffect(() => {
    if (partida) localStorage.setItem('dnd_partida', JSON.stringify(partida));
    else localStorage.removeItem('dnd_partida');
  }, [partida]);

  const manejarGuardarPersonaje = useCallback((personajeEditado) => {
    // Actualización local inmediata (Optimistic UI)
    setPersonajes(prev => prev.map(p => p.id === personajeEditado.id ? personajeEditado : p));
    
    // Si estamos online, guardamos en Supabase con un debounce de 1 segundo
    if (session) {
      if (debounceTimer.current) clearTimeout(debounceTimer.current);
      debounceTimer.current = setTimeout(async () => {
        await supabase.from('personajes').update({
          nombre: personajeEditado.nombre || 'Sin nombre',
          raza: personajeEditado.raza,
          clase: personajeEditado.clase,
          nivel: personajeEditado.nivel || 1,
          trasfondo: personajeEditado.trasfondo,
          alineamiento: personajeEditado.alineamiento,
          partida_id: personajeEditado.partida_id || null,
          datos_ficha: {
            ...personajeEditado,
            partida_id: personajeEditado.partida_id || null
          }
        }).eq('id', personajeEditado.id);
      }, 1000);
    }
  }, [session]);

  const manejarCreacionPersonaje = useCallback(async (nuevoPersonaje) => {
    const def = crearPersonajePorDefecto();
    let nuevasCaracteristicas = def.caracteristicas;
    if (nuevoPersonaje.caracteristicas) {
      nuevasCaracteristicas = { ...def.caracteristicas };
      for (const key of Object.keys(def.caracteristicas)) {
        if (typeof nuevoPersonaje.caracteristicas[key] === 'number') {
          nuevasCaracteristicas[key] = { base: nuevoPersonaje.caracteristicas[key], anulacion: null };
        } else if (nuevoPersonaje.caracteristicas[key]?.base !== undefined) {
          nuevasCaracteristicas[key] = nuevoPersonaje.caracteristicas[key];
        }
      }
    }

    let nuevosPv = def.puntos_vida;
    if (nuevoPersonaje.pgMax !== undefined) {
      nuevosPv = { ...def.puntos_vida, maximo: nuevoPersonaje.pgMax, actual: nuevoPersonaje.pg, temporal: 0 };
    }

    const personajeCompleto = {
      ...def,
      ...nuevoPersonaje,
      caracteristicas: nuevasCaracteristicas,
      puntos_vida: nuevosPv,
      dado_golpe_personalizado: nuevoPersonaje.dadoGolpe,
    };

    if (session) {
      delete personajeCompleto.id; // Quitamos el ID falso local para que Supabase genere un UUID real
      const { data, error } = await supabase.from('personajes').insert({
        usuario_id: session.user.id,
        partida_id: personajeCompleto.partida_id || null,
        nombre: personajeCompleto.nombre || 'Sin nombre',
        raza: personajeCompleto.raza,
        clase: personajeCompleto.clase,
        nivel: personajeCompleto.nivel || 1,
        trasfondo: personajeCompleto.trasfondo,
        alineamiento: personajeCompleto.alineamiento,
        datos_ficha: personajeCompleto
      }).select().single();

      if (data && !error) {
        personajeCompleto.id = data.id;
        // Guardamos el JSON actualizado con el nuevo ID real
        await supabase.from('personajes').update({ datos_ficha: personajeCompleto }).eq('id', data.id);
        setPersonajes(prev => [...prev, personajeCompleto]);
      } else if (error) {
        console.error("Error creating character:", error);
        alert("Error al crear personaje: " + error.message);
      }
    } else {
      setPersonajes(prev => [...prev, personajeCompleto]);
    }
    
    setVista('listaPersonajes');
  }, [session]);

  // Alta de un hechicero de Jujutsu. Comparte tabla con los personajes de D&D
  // (misma infraestructura y mismas políticas de acceso) y se distingue por el
  // campo `sistema` dentro de `datos_ficha`; las columnas de texto obligatorias
  // se rellenan con los campos espejo de la ficha.
  const manejarCreacionHechicero = useCallback(async (nuevoHechicero) => {
    const hechiceroCompleto = sincronizarEspejo({
      ...crearHechiceroPorDefecto(),
      ...nuevoHechicero,
    });

    if (!session) {
      setPersonajes(prev => [...prev, { ...hechiceroCompleto, id: crypto.randomUUID() }]);
      return;
    }

    delete hechiceroCompleto.id;
    const { data, error } = await supabase.from('personajes').insert({
      usuario_id: session.user.id,
      partida_id: hechiceroCompleto.partida_id || null,
      nombre: hechiceroCompleto.nombre || 'Sin nombre',
      raza: hechiceroCompleto.raza,
      clase: hechiceroCompleto.clase,
      nivel: hechiceroCompleto.nivel || 1,
      datos_ficha: hechiceroCompleto
    }).select().single();

    if (data && !error) {
      const conId = { ...hechiceroCompleto, id: data.id };
      await supabase.from('personajes').update({ datos_ficha: conId }).eq('id', data.id);
      setPersonajes(prev => [...prev, conId]);
    } else if (error) {
      console.error("Error al registrar hechicero:", error);
      alert("Error al registrar el hechicero: " + error.message);
    }
  }, [session]);

  const manejarEliminarPersonaje = useCallback(async (id) => {
    setPersonajes(prev => prev.filter(p => p.id !== id));
    if (session) {
      await supabase.from('personajes').delete().eq('id', id);
    }
  }, [session]);

  const manejarAsignacionPartida = useCallback(async (personajeId, partidaId) => {
    // Si la partidaId es un string vacío, lo convertimos a null
    const newPartidaId = partidaId || null;
    
    // Actualizamos localmente para el jugador
    setPersonajes(prev => prev.map(p => {
      if (p.id === personajeId) {
        return { ...p, partida_id: newPartidaId };
      }
      return p;
    }));
    
    // Si somos DM y estamos desvinculando o expulsando, actualizamos también localmente la lista del DM
    if (!newPartidaId) {
      setPersonajesPartida(prev => prev.filter(p => p.id !== personajeId));
    }
    
    if (session) {
      const personajeObj = personajes.find(p => p.id === personajeId);
      const fichaActualizada = personajeObj 
        ? { ...personajeObj, partida_id: newPartidaId } 
        : null;

      const updatePayload = { partida_id: newPartidaId };
      if (fichaActualizada) updatePayload.datos_ficha = fichaActualizada;

      const { error } = await supabase.from('personajes').update(updatePayload).eq('id', personajeId);
      if (error) {
        console.error("Error al asignar partida:", error);
        alert("Error al actualizar el personaje: " + error.message);
      }
    }
  }, [session, personajes]);

  const manejarCrearPartida = async (nombre) => {
    if (!session) {
      setPartida({ ...PARTIDA_DEMO, nombre });
      return;
    }
    const { data, error } = await supabase.from('partidas').insert({
      nombre,
      master_id: session.user.id
    }).select().single();
    
    if (data && !error) {
      setPartida(data);
      setMisPartidasMaster(prev => [...prev, data]);
    } else if (error) {
      console.error(error);
      alert("Error al crear partida: " + error.message);
    }
  };

  const manejarEliminarPartida = async (id) => {
    // Desvincular localmente
    setPersonajes(prev => prev.map(p => p.partida_id === id ? { ...p, partida_id: null } : p));
    if (partida?.id === id) setPartida(null);
    setMisPartidasMaster(prev => prev.filter(p => p.id !== id));
    setMisPartidasJugador(prev => prev.filter(p => p.id !== id));

    if (session) {
      try {
        // Limpiar partida_id en los personajes
        await supabase.from('personajes').update({ partida_id: null }).eq('partida_id', id);
        // Limpiar miembros_partida
        await supabase.from('miembros_partida').delete().eq('partida_id', id);
        // Eliminar partida
        const { error } = await supabase.from('partidas').delete().eq('id', id);
        if (error) {
          console.error("Error al eliminar partida:", error);
          alert("Error al eliminar partida: " + error.message);
        }
      } catch (err) {
        console.error("Error al eliminar partida:", err);
      }
    }
  };

  const manejarSalirDePartidaJugador = async (partidaId) => {
    setPersonajes(prev => prev.map(p => p.partida_id === partidaId ? { ...p, partida_id: null } : p));
    // Solo retirar de misPartidasJugador si no es una campaña propia del Master
    setMisPartidasJugador(prev => prev.filter(p => p.id !== partidaId || (session && p.master_id === session.user.id)));
    if (session) {
      await supabase.from('personajes').update({ partida_id: null }).eq('partida_id', partidaId).eq('usuario_id', session.user.id);
      await supabase.from('miembros_partida').delete().eq('partida_id', partidaId).eq('usuario_id', session.user.id);
    }
  };

  const manejarGuardarNotasPartida = async (notas) => {
    if (!partida) return;
    setPartida(prev => ({ ...prev, notas_master: notas }));
    if (session) {
      const { error } = await supabase.from('partidas').update({ notas_master: notas }).eq('id', partida.id);
      if (error) console.error("Error al guardar notas:", error);
    }
  };

  const manejarGuardarBitacora = async (nuevaBitacora) => {
    if (!partida) return;
    setPartida(prev => ({ ...prev, bitacora: nuevaBitacora }));
    try {
      localStorage.setItem(`dnd_bitacora_${partida.id}`, JSON.stringify(nuevaBitacora));
    } catch { /* ignorar */ }
    if (session) {
      const { error } = await supabase.from('partidas').update({ bitacora: nuevaBitacora }).eq('id', partida.id);
      if (error) console.warn("Bitácora guardada localmente:", error.message);
    }
  };

  const manejarUnirsePartida = async (personajeId, codigo) => {
    if (!session) {
      alert("Debes iniciar sesión para unirte a partidas online.");
      return;
    }
    
    const { data: pData, error: pError } = await supabase
      .from('partidas')
      .select('*')
      .eq('codigo_invitacion', codigo.toUpperCase())
      .single();
    
    if (pData && !pError) {
      if (pData.master_id !== session.user.id) {
        const { error: joinError } = await supabase.from('miembros_partida').insert({
          partida_id: pData.id,
          usuario_id: session.user.id,
          rol: 'jugador'
        });
        
        if (joinError && joinError.code === '23505') {
          // Ya era miembro, solo asignamos el personaje
          manejarAsignacionPartida(personajeId, pData.id);
          alert(`Ya eras miembro. ${personajeId ? "Personaje vinculado" : ""} a la campaña: ${pData.nombre}!`);
        } else if (!joinError) {
          setMisPartidasJugador(prev => {
            if (prev.find(p => p.id === pData.id)) return prev;
            return [...prev, pData];
          });
          manejarAsignacionPartida(personajeId, pData.id);
          alert(`¡Te has unido con éxito a la campaña: ${pData.nombre}!`);
        } else {
          console.error(joinError);
          alert("Ha ocurrido un error al unirse a la partida: " + joinError.message);
        }
      } else {
        manejarAsignacionPartida(personajeId, pData.id);
        alert(`Has vinculado el personaje a tu propia campaña: ${pData.nombre}`);
      }
    } else {
      console.error(pError);
      alert("No se ha encontrado ninguna partida con ese código o no tienes permiso para verla: " + (pError?.message || ''));
    }
  };

  // Fichas separadas por sistema: cada modo solo ve las suyas.
  const personajesDnd = personajes.filter(esFichaDe(SISTEMA_DND));
  const hechiceros = personajes.filter(esFichaDe(SISTEMA_JUJUTSU));
  const personajesPartidaDnd = personajesPartida.filter(esFichaDe(SISTEMA_DND));
  const hechicerosPartida = personajesPartida.filter(esFichaDe(SISTEMA_JUJUTSU));
  const nombreUsuario =
    session?.user?.user_metadata?.display_name ||
    session?.user?.user_metadata?.full_name ||
    session?.user?.user_metadata?.name ||
    session?.user?.email?.replace('@dndmanager.com', '');

  if (loadingAuth) {
    return (
      <div className="flex min-h-screen items-center justify-center text-stone-200">
        <TransicionSistema />
        Cargando...
      </div>
    );
  }

  if (!session && !modoLocal) {
    return (
      <>
        <TransicionSistema />
        <Login onModoLocal={() => setModoLocal(true)} />
      </>
    );
  }

  if (esJujutsu) {
    return (
      <>
        <TransicionSistema />
        <Suspense fallback={<CargandoJujutsu />}>
        <AppJujutsu
          session={session}
          modoLocal={modoLocal}
          usuario={nombreUsuario}
          hechiceros={hechiceros}
          campanas={misPartidasJugador}
          campanasDirigidas={misPartidasMaster}
          campanaActiva={partida}
          hechicerosCampana={hechicerosPartida}
          onCrearHechicero={manejarCreacionHechicero}
          onGuardarHechicero={manejarGuardarPersonaje}
          onEliminarHechicero={manejarEliminarPersonaje}
          onAsignarCampana={manejarAsignacionPartida}
          onUnirseCampana={manejarUnirsePartida}
          onSalirCampana={manejarSalirDePartidaJugador}
          onCrearCampana={manejarCrearPartida}
          onEliminarCampana={manejarEliminarPartida}
          onSeleccionarCampana={setPartida}
          onGuardarNotasCampana={manejarGuardarNotasPartida}
          onCerrarSesion={() => supabase.auth.signOut()}
        />
        </Suspense>
      </>
    );
  }

  return (
    <div className="min-h-screen text-stone-200">
      <TransicionSistema />
      {/* Navegación Principal */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 bg-dndoscuro-900/80 p-4 shadow-xl backdrop-blur-md sticky top-0 z-50">
        <div className="flex flex-wrap items-center gap-2 sm:gap-6">
          <div className="flex items-center gap-2 sm:mr-4">
            <LogoSistema />
          </div>

          <div className="flex flex-wrap items-center gap-1 sm:gap-2">
            <button
              onClick={() => {
                setVista('listaPersonajes');
                setPersonajeActivo(null);
                setPartida(null); // Limpiar la partida al salir del DM
              }}
              className={`flex items-center gap-1 sm:gap-2 rounded-lg px-2 sm:px-4 py-1.5 sm:py-2 font-cinzel text-[10px] sm:text-sm font-semibold transition-all ${
                vista === 'listaPersonajes' || vista === 'ficha' || vista === 'creadorPersonaje' ? 'bg-sangre-700 text-white shadow-md' : 'text-stone-400 hover:bg-white/10 hover:text-stone-200'
              }`}
            >
              <Users className="h-3 w-3 sm:h-4 sm:w-4" /> Mis Personajes
            </button>
            <button
              onClick={() => {
                setVista('master');
                setPersonajeActivo(null);
                // No limpiamos partida aquí para que el DM recuerde en cuál estaba
              }}
              className={`flex items-center gap-1 sm:gap-2 rounded-lg px-2 sm:px-4 py-1.5 sm:py-2 font-cinzel text-[10px] sm:text-sm font-semibold transition-all ${
                vista === 'master' ? 'bg-sangre-700 text-white shadow-md' : 'text-stone-400 hover:bg-white/10 hover:text-stone-200'
              }`}
            >
              <Shield className="h-3 w-3 sm:h-4 sm:w-4" /> Dungeon Master
            </button>
            <button
              onClick={() => {
                setVista('bestiario');
                setPersonajeActivo(null);
                setPartida(null);
              }}
              className={`flex items-center gap-1 sm:gap-2 rounded-lg px-2 sm:px-4 py-1.5 sm:py-2 font-cinzel text-[10px] sm:text-sm font-semibold transition-all ${
                vista === 'bestiario' ? 'bg-sangre-700 text-white shadow-md' : 'text-stone-400 hover:bg-white/10 hover:text-stone-200'
              }`}
            >
              <Skull className="h-3 w-3 sm:h-4 sm:w-4" /> Bestiario
            </button>
          </div>
        </div>
        <div className="flex-1" />
        {modoLocal ? (
          <div className="text-sm font-semibold text-amber-500 mr-4 border border-amber-500/30 bg-amber-500/10 px-3 py-1 rounded">
            Modo Local Activo
          </div>
        ) : (
          <>
            <div className="text-sm text-stone-400 mr-4">{nombreUsuario}</div>
            <button
              onClick={() => supabase.auth.signOut()}
              className="p-2 text-stone-400 hover:text-red-400 transition-colors"
              title="Cerrar Sesión"
            >
              <LogOut className="w-5 h-5" />
            </button>
          </>
        )}
      </div>

      {vista === 'listaPersonajes' && (
        <ListaPersonajes
          personajes={personajesDnd}
          partida={partida}
          misPartidasJugador={misPartidasJugador}
          misPartidasMaster={misPartidasMaster}
          session={session}
          alSeleccionar={(p) => { setPersonajeActivo(p); setVista('ficha'); }}
          alCrear={() => setVista('creadorPersonaje')}
          alEliminar={manejarEliminarPersonaje}
          onUnirsePartida={manejarUnirsePartida}
          onAsignarPartida={manejarAsignacionPartida}
          onSalirPartidaJugador={manejarSalirDePartidaJugador}
        />
      )}
      
      {vista === 'creadorPersonaje' && (
        <CreadorPersonaje 
          misPartidasJugador={misPartidasJugador}
          partidaActual={partida}
          alGuardar={manejarCreacionPersonaje} 
          alCancelar={() => setVista('listaPersonajes')} 
        />
      )}

      {vista === 'ficha' && personajeActivo && (
        <FichaPersonaje 
          personajeInicial={personajeActivo} 
          onGuardar={manejarGuardarPersonaje} 
          onVolver={() => setVista('listaPersonajes')}
        />
      )}

      {vista === 'master' && (
        <PanelMaster 
          session={session}
          partida={partida}
          misPartidasMaster={misPartidasMaster}
          onSeleccionarPartida={(p) => {
            if (!p) {
              setPartida(null);
              return;
            }
            let b = p.bitacora;
            if (!b) {
              try {
                const stored = localStorage.getItem(`dnd_bitacora_${p.id}`);
                if (stored) b = JSON.parse(stored);
              } catch (e) {}
            }
            setPartida({ ...p, bitacora: b || { sesiones: [], combates: [] } });
          }}
          personajes={personajesPartidaDnd}
          onCrearPartida={manejarCrearPartida}
          onUnirsePartida={manejarUnirsePartida}
          onActualizarPersonaje={manejarGuardarPersonaje}
          onExpulsarPersonaje={(id) => manejarAsignacionPartida(id, null)}
          onSalirPartida={() => setPartida(null)}
          onEliminarPartida={manejarEliminarPartida}
          onGuardarNotas={manejarGuardarNotasPartida}
          onGuardarBitacora={manejarGuardarBitacora}
        />
      )}

      {vista === 'bestiario' && (
        <div className="mx-auto max-w-5xl p-4 sm:p-6">
          <h2 className="text-3xl font-cinzel text-sangre-100 mb-6">Bestiario Global</h2>
          <p className="text-stone-400 mb-8">Consulta las criaturas y monstruos del mundo. Los Dungeon Masters pueden crear sus propias criaturas exclusivas y revelarlas aquí.</p>
          <Bestiario 
            monstruos={monstruosGlobales} 
            busqueda={busquedaBestiario} 
            setBusqueda={setBusquedaBestiario} 
            modoGlobal={true}
            onCrearMonstruo={crearMonstruoGlobal}
            toggleVisibilidad={toggleVisibilidadGlobal}
            onEliminarMonstruo={eliminarMonstruoGlobal}
            currentUserId={currentUserId}
          />
        </div>
      )}
    </div>
  );
}
