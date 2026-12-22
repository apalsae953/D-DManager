import { useState, useEffect, useCallback, useMemo, useRef, lazy, Suspense } from 'react';
import { supabase } from './supabaseClient.js';
import { Login } from './components/auth/Login.jsx';
import { FichaPersonaje } from './components/ficha-personaje/FichaPersonaje.jsx';
import { PanelMaster } from './components/panel-master/PanelMaster.jsx';
import { ListaPersonajes } from './components/ListaPersonajes.jsx';
import { CreadorPersonaje } from './components/creador-personaje/CreadorPersonaje.jsx';
import { PARTIDA_DEMO, PERSONAJES_DEMO } from './datos/datosDemo.js';

import { crearPersonajePorDefecto } from './hooks/useFichaPersonaje.js';
import { Bestiario } from './components/bestiario/Bestiario.jsx';
import { useBestiario } from './hooks/useBestiario.js';
import { useSistema } from './contexto/ContextoSistema.jsx';
import { NavDnd } from './components/comunes/NavDnd.jsx';
import { TransicionSistema } from './components/comunes/TransicionSistema.jsx';
import {
  SISTEMA_DND,
  SISTEMA_JUJUTSU,
  esFichaDe,
  sistemaDeFicha,
  esCampanaDe,
  sistemaDeCampana,
  configuracionParaSistema,
} from './dominio/sistemas.js';
import { crearHechiceroPorDefecto, normalizarHechicero, sincronizarEspejo } from './jujutsu/hooks/useFichaHechicero.js';
import { useAvisos } from './contexto/ContextoAvisos.jsx';
import { cargarJujutsu } from './jujutsu/cargar.js';
import { BandejaDados } from './components/dados/BandejaDados.jsx';
import { BuscadorDnd } from './components/comunes/BuscadorDnd.jsx';
import { useAtajoBuscador } from './hooks/useAtajoBuscador.js';
import { useVidaEnMesa } from './hooks/useVidaEnMesa.js';
import { useDados } from './contexto/ContextoDados.jsx';
import { ajustesPendientes } from './dominio/ajustesMesa.js';
import { conAjustes } from './dominio/vidaFicha.js';
import { avisarMesa } from './servicios/canalMesa.js';
import { guardarLocal } from './servicios/almacen.js';
import { reducirImagen, retratoPesado } from './servicios/imagenes.js';

// Campañas creadas sin sesión: viven solo en este navegador.
const CLAVE_PARTIDAS_LOCALES = 'dnd_partidas_locales';

// Jujutsu Mode se carga bajo demanda: sus compendios pesan bastante y quien
// solo usa D&D no debería descargarlos.
const AppJujutsu = lazy(cargarJujutsu);

// Una ficha guardada se rehidrata contra la plantilla de su propio sistema:
// las de D&D contra `crearPersonajePorDefecto` y las de Jujutsu contra
// `normalizarHechicero`. Así ninguno de los dos hereda campos del otro.
function rehidratarFicha(datosFicha, extra = {}) {
  if (sistemaDeFicha(datosFicha) === SISTEMA_JUJUTSU) {
    return { ...normalizarHechicero(datosFicha), ...extra };
  }
  return { ...crearPersonajePorDefecto(), ...(datosFicha || {}), ...extra };
}

// Las fotos antiguas se guardaban a tamaño original. Se reducen al entrar y se
// deja la ficha arreglada, salvo que alguien la haya cambiado mientras tanto.
async function aligerarRetrato(fila) {
  if (!retratoPesado(fila.datos_ficha?.avatar)) return fila;
  try {
    const datos_ficha = { ...fila.datos_ficha, avatar: await reducirImagen(fila.datos_ficha.avatar) };
    const { error } = await supabase.from('personajes').update({ datos_ficha }).eq('id', fila.id).eq('actualizado_en', fila.actualizado_en);
    if (error) console.warn('No se ha podido guardar el retrato reducido:', error.message);
    return { ...fila, datos_ficha };
  } catch {
    return fila;
  }
}

// Pantalla puente mientras se descarga el módulo de Jujutsu.
function CargandoJujutsu() {
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center gap-3">
      <span aria-hidden="true" className="jj-kanji animate-jj-pulso text-6xl font-bold text-maldito-500">
        呪
      </span>
      <span className="jj-etiqueta">Abriendo el archivo…</span>
    </div>
  );
}

export default function App() {
  const { avisar } = useAvisos();
  const { esJujutsu, sistema } = useSistema();
  const buscador = useAtajoBuscador();
  const [session, setSession] = useState(null);
  const [loadingAuth, setLoadingAuth] = useState(true);
  const [modoLocal, setModoLocal] = useState(false);
  const { 
    monstruos: monstruosGlobales, 
    busqueda: busquedaBestiario, 
    setBusqueda: setBusquedaBestiario,
    crearMonstruo: crearMonstruoGlobal,
    actualizarMonstruo: actualizarMonstruoGlobal,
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
  const [hechiceroAbiertoId, setHechiceroAbiertoId] = useState(null);
  const guardadosPendientes = useRef(new Map()); // un temporizador por ficha
  const { conectarMesa } = useDados();
  const [personajesPartida, setPersonajesPartida] = useState([]);
  const [misPartidasMaster, setMisPartidasMaster] = useState([]);
  // Hasta que no se han leído las campañas locales no se puede guardar encima.
  const [localesLeidas, setLocalesLeidas] = useState(false);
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
      setLocalesLeidas(false);
    } else {
      // Sin sesión las campañas viven en el navegador, pero se listan igual que
      // las de Supabase para que el modo local no sea una versión mutilada.
      let locales = [];
      try {
        const guardadas = localStorage.getItem(CLAVE_PARTIDAS_LOCALES);
        if (guardadas) locales = JSON.parse(guardadas).filter((p) => p && p.id && p.nombre);
      } catch {
        locales = [];
      }
      setMisPartidasMaster(locales);
      setMisPartidasJugador(locales);
      setLocalesLeidas(true);
    }
  }, [session]);

  // Cargar los personajes propios al iniciar sesión.
  useEffect(() => {
    if (!session) return;
    const fetchPersonajes = async () => {
      const { data, error } = await supabase
        .from('personajes')
        .select('*')
        .eq('usuario_id', session.user.id);

      if (data && !error) {
        const filas = await Promise.all(data.map(aligerarRetrato));
        setPersonajes(filas.map(dbChar =>
          rehidratarFicha(dbChar.datos_ficha, {
            partida_id: dbChar.partida_id || dbChar.datos_ficha?.partida_id || null,
            id: dbChar.id // Usamos el UUID real de la base de datos
          })
        ));
      }
    };
    fetchPersonajes();
  }, [session]);

  // Cargar las fichas de la partida activa para quien la dirige. Se cargan las
  // de los dos sistemas y cada modo filtra las suyas, porque tanto el Panel del
  // Master de D&D como el de Misiones de Jujutsu consumen esta misma lista.
  const partidaId = partida?.id;
  const recargarPartida = useCallback(async () => {
    if (!session || !partidaId) return;
    const { data, error } = await supabase
      .from('personajes')
      .select('*')
      .eq('partida_id', partidaId);

    if (data && !error) {
      setPersonajesPartida(data.map(dbChar =>
        rehidratarFicha(dbChar.datos_ficha, {
          partida_id: dbChar.partida_id || dbChar.datos_ficha?.partida_id || null,
          id: dbChar.id
        })
      ));
    }
  }, [session, partidaId]);

  useEffect(() => {
    recargarPartida();
  }, [recargarPartida, vista]);

  // La vida que se cambia en la iniciativa y la de las fichas van a una.
  const { ajustarVida, recibirAjustes } = useVidaEnMesa({
    session,
    partida,
    campanas: [...misPartidasMaster, ...misPartidasJugador],
    personajes,
    setPersonajes,
    personajesPartida,
    setPersonajesPartida,
    recargarPartida,
    rehidratar: rehidratarFicha,
  });

  // Copia en el navegador: respaldo con sesión y único sitio en modo local.
  const sinEspacio = useRef(false);
  useEffect(() => {
    if (guardarLocal('dnd_personajes', personajes)) {
      sinEspacio.current = false;
      return;
    }
    if (session) {
      // Las fichas ya están en la cuenta: el respaldo puede ir sin fotos.
      guardarLocal('dnd_personajes', personajes.map((p) => (p.avatar?.startsWith('data:') ? { ...p, avatar: null } : p)));
    } else if (!sinEspacio.current) {
      sinEspacio.current = true;
      avisar.error('Quita alguna foto o borra una ficha que no uses. Hasta entonces, los cambios se perderán al cerrar.', { titulo: 'No queda espacio en este navegador' });
    }
  }, [personajes, session, avisar]);

  // Cada pantalla empieza por arriba: sin router, el navegador conserva el
  // desplazamiento de la anterior y el título queda tapado.
  const usuarioId = session?.user?.id;
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [vista, modoLocal, usuarioId]);

  useEffect(() => {
    guardarLocal('dnd_partida', partida);
  }, [partida]);

  // Las campañas locales se persisten aparte de las de Supabase.
  useEffect(() => {
    if (session || !localesLeidas) return;
    try {
      localStorage.setItem(CLAVE_PARTIDAS_LOCALES, JSON.stringify(misPartidasMaster));
    } catch {
      /* almacenamiento no disponible */
    }
  }, [session, localesLeidas, misPartidasMaster]);

  const manejarGuardarPersonaje = useCallback((personajeEditado) => {
    // Actualización local inmediata (Optimistic UI)
    setPersonajes(prev => prev.map(p => p.id === personajeEditado.id ? personajeEditado : p));
    
    // Si estamos online, guardamos en Supabase con un debounce de 1 segundo
    if (!session) return;
    const { id, partida_id: enPartida = null } = personajeEditado;
    const pendientes = guardadosPendientes.current;
    clearTimeout(pendientes.get(id));
    pendientes.set(id, setTimeout(async () => {
      pendientes.delete(id);
      // En una campaña quien dirige puede haber cambiado la vida mientras tanto:
      // se incorpora antes de escribir para no borrar ese golpe.
      let ficha = personajeEditado;
      if (enPartida) {
        const { data } = await supabase.from('personajes').select('ajustes:datos_ficha->ajustes_mesa').eq('id', id).maybeSingle();
        const nuevos = ajustesPendientes(ficha, data?.ajustes);
        if (nuevos.length) {
          ficha = conAjustes(ficha, nuevos);
          recibirAjustes(id, data.ajustes);
        }
      }
      const { error } = await supabase.from('personajes').update({
        nombre: ficha.nombre || 'Sin nombre',
        raza: ficha.raza,
        clase: ficha.clase,
        nivel: ficha.nivel || 1,
        trasfondo: ficha.trasfondo,
        alineamiento: ficha.alineamiento,
        partida_id: enPartida,
        datos_ficha: { ...ficha, partida_id: enPartida }
      }).eq('id', id);
      if (error) {
        console.error('Error al guardar la ficha:', error);
        avisar.error('Revisa la conexión. Se volverá a intentar con el próximo cambio.', { titulo: 'La ficha no se ha guardado' });
      } else if (enPartida) {
        avisarMesa(enPartida, 'ficha', id);
      }
    }, 1000));
  }, [session, recibirAjustes, avisar]);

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

    let nuevosPv = { ...def.puntos_vida, ...nuevoPersonaje.puntos_vida };
    if (nuevoPersonaje.pgMax !== undefined) {
      nuevosPv = { ...def.puntos_vida, maximo: nuevoPersonaje.pgMax, actual: nuevoPersonaje.pg, temporal: 0 };
    }

    const personajeCompleto = {
      ...def,
      ...nuevoPersonaje,
      caracteristicas: nuevasCaracteristicas,
      puntos_vida: nuevosPv,
      dado_golpe_personalizado: nuevoPersonaje.dadoGolpe ?? nuevoPersonaje.dado_golpe_personalizado,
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
        avisar.error(error.message, { titulo: 'No se ha podido crear el personaje' });
        return false;
      }
    } else {
      setPersonajes(prev => [...prev, personajeCompleto]);
    }
    
    setVista('listaPersonajes');
    return true;
  }, [session, avisar]);

  // La copia no trae identificador: en local hay que darle uno nuevo.
  const manejarImportarPersonaje = useCallback(
    (ficha) => manejarCreacionPersonaje({ ...ficha, id: crypto.randomUUID() }),
    [manejarCreacionPersonaje]
  );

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
      return true;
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
      return true;
    }
    console.error("Error al registrar hechicero:", error);
    avisar.error(error?.message || 'Inténtalo de nuevo.', { titulo: 'No se ha podido registrar el hechicero' });
    return false;
  }, [session, avisar]);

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
        avisar.error(error.message, { titulo: 'No se ha podido actualizar el personaje' });
      }
    }
  }, [session, personajes, avisar]);

  const manejarCrearPartida = async (nombre) => {
    // La campaña nace marcada con el sistema desde el que se crea, para que
    // solo aparezca en ese modo.
    const configuracion = configuracionParaSistema(sistema);
    if (!session) {
      const local = {
        ...PARTIDA_DEMO,
        id: `local-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        nombre,
        descripcion: '',
        codigo_invitacion: 'SOLO LOCAL',
        configuracion,
        bitacora: { sesiones: [], combates: [] },
      };
      setMisPartidasMaster((prev) => [...prev, local]);
      setMisPartidasJugador((prev) => [...prev, local]);
      setPartida(local);
      return;
    }
    const { data, error } = await supabase.from('partidas').insert({
      nombre,
      master_id: session.user.id,
      configuracion,
    }).select().single();
    
    if (data && !error) {
      setPartida(data);
      setMisPartidasMaster(prev => [...prev, data]);
    } else if (error) {
      console.error(error);
      avisar.error(error.message, { titulo: 'No se ha podido crear la campaña' });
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
          avisar.error(error.message, { titulo: 'No se ha podido eliminar la campaña' });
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
      avisar.aviso('Inicia sesión para unirte a una campaña con código.');
      return;
    }
    
    const { data: pData, error: pError } = await supabase
      .from('partidas')
      .select('*')
      .eq('codigo_invitacion', codigo.toUpperCase())
      .single();
    
    if (pData && !pError) {
      // Una campaña de Jujutsu no puede jugarse desde D&D ni al revés.
      if (sistemaDeCampana(pData) !== sistema) {
        const donde = sistemaDeCampana(pData) === SISTEMA_JUJUTSU ? 'Jujutsu Mode' : 'D&D Manager';
        avisar.aviso(`Esa campaña es de ${donde}. Cambia de modo con el logotipo para unirte a ella.`);
        return;
      }
      if (pData.master_id !== session.user.id) {
        const { error: joinError } = await supabase.from('miembros_partida').insert({
          partida_id: pData.id,
          usuario_id: session.user.id,
          rol: 'jugador'
        });
        
        if (joinError && joinError.code === '23505') {
          // Ya era miembro, solo asignamos el personaje
          manejarAsignacionPartida(personajeId, pData.id);
          avisar.info(
            personajeId
              ? `Ya eras miembro de «${pData.nombre}». Tu personaje queda vinculado.`
              : `Ya eras miembro de «${pData.nombre}».`
          );
        } else if (!joinError) {
          setMisPartidasJugador(prev => {
            if (prev.find(p => p.id === pData.id)) return prev;
            return [...prev, pData];
          });
          manejarAsignacionPartida(personajeId, pData.id);
          avisar.exito(`Te has unido a «${pData.nombre}».`);
        } else {
          console.error(joinError);
          avisar.error(joinError.message, { titulo: 'No has podido unirte a la campaña' });
        }
      } else {
        manejarAsignacionPartida(personajeId, pData.id);
        avisar.exito(`Personaje vinculado a tu campaña «${pData.nombre}».`);
      }
    } else {
      console.error(pError);
      avisar.error('No hay ninguna campaña con ese código. Revisa que esté bien escrito.');
    }
  };

  // Fichas separadas por sistema: cada modo solo ve las suyas.
  const personajesDnd = personajes.filter(esFichaDe(SISTEMA_DND));
  const hechiceros = personajes.filter(esFichaDe(SISTEMA_JUJUTSU));
  // Sin sesión no hay más jugadores: la mesa son las fichas propias asignadas.
  const fichasDeLaMesa = session ? personajesPartida : personajes.filter((p) => partida && p.partida_id === partida.id);
  const personajesPartidaDnd = fichasDeLaMesa.filter(esFichaDe(SISTEMA_DND));
  const hechicerosPartida = fichasDeLaMesa.filter(esFichaDe(SISTEMA_JUJUTSU));

  // Las campañas tampoco se mezclan: una creada en Jujutsu no aparece en D&D.
  const campanasDirigidas = misPartidasMaster.filter(esCampanaDe(sistema));
  const campanasJugador = misPartidasJugador.filter(esCampanaDe(sistema));
  // La campaña activa se guarda una sola vez, así que al cambiar de modo se
  // ignora la del sistema contrario en lugar de arrastrarla.
  const partidaDelSistema = partida && sistemaDeCampana(partida) === sistema ? partida : null;

  // Campaña con la que se comparten las tiradas: la de la ficha abierta, la que
  // se está dirigiendo o, si solo hay una, esa.
  const fichaAbiertaId = esJujutsu ? hechiceroAbiertoId : vista === 'ficha' ? personajeActivo?.id : null;
  const fichaAbierta = personajes.find((p) => p.id === fichaAbiertaId);
  const campanasDelSistema = [...campanasDirigidas, ...campanasJugador.filter((c) => !campanasDirigidas.some((d) => d.id === c.id))];
  const campanaDeMesa = fichaAbierta
    ? campanasDelSistema.find((c) => c.id === fichaAbierta.partida_id)
    : partidaDelSistema || (campanasDelSistema.length === 1 ? campanasDelSistema[0] : null);
  const { id: mesaId, nombre: mesaNombre, master_id: mesaMaster } = campanaDeMesa || {};
  const misFichasEnMesa = personajes.filter((p) => p.partida_id === mesaId);
  const mesaFicha = fichaAbierta?.id || (mesaMaster !== usuarioId && misFichasEnMesa.length === 1 ? misFichasEnMesa[0].id : null);
  const mesa = useMemo(
    () => (usuarioId && mesaId ? { id: mesaId, nombre: mesaNombre, masterId: mesaMaster, usuarioId, personajeId: mesaFicha } : null),
    [usuarioId, mesaId, mesaNombre, mesaMaster, mesaFicha]
  );
  useEffect(() => conectarMesa(mesa), [mesa, conectarMesa]);

  const nombreUsuario =
    session?.user?.user_metadata?.display_name ||
    session?.user?.user_metadata?.full_name ||
    session?.user?.user_metadata?.name ||
    session?.user?.email?.replace('@dndmanager.com', '');

  const navegarDnd = (clave) => {
    setVista(clave);
    setPersonajeActivo(null);
    // El DM conserva su partida al volver a su panel; el resto la suelta.
    if (clave !== 'master') setPartida(null);
  };
  const abrirPersonaje = (p) => {
    setPersonajeActivo(p);
    setVista('ficha');
  };

  if (loadingAuth) {
    return (
      <div className="flex min-h-dvh items-center justify-center text-stone-200">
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
          onSalirModoLocal={() => setModoLocal(false)}
          usuario={nombreUsuario}
          hechiceros={hechiceros}
          campanas={campanasJugador}
          campanasDirigidas={campanasDirigidas}
          campanaActiva={partidaDelSistema}
          hechicerosCampana={hechicerosPartida}
          onCrearHechicero={manejarCreacionHechicero}
          onGuardarHechicero={manejarGuardarPersonaje}
          onAjustarVida={ajustarVida}
          onFichaAbierta={setHechiceroAbiertoId}
          onEliminarHechicero={manejarEliminarPersonaje}
          onAsignarCampana={manejarAsignacionPartida}
          onUnirseCampana={manejarUnirsePartida}
          onSalirCampana={manejarSalirDePartidaJugador}
          onCrearCampana={manejarCrearPartida}
          onEliminarCampana={manejarEliminarPartida}
          onSeleccionarCampana={setPartida}
          onGuardarNotasCampana={manejarGuardarNotasPartida}
          onGuardarBitacoraCampana={manejarGuardarBitacora}
          onCerrarSesion={() => supabase.auth.signOut()}
          buscador={buscador}
        />
        </Suspense>
        <BandejaDados />
      </>
    );
  }

  return (
    <div className="hueco-dado min-h-dvh text-stone-200">
      <TransicionSistema />
      {/* Navegación Principal */}
      <NavDnd
        vista={vista}
        modoLocal={modoLocal}
        onSalirModoLocal={() => setModoLocal(false)}
        nombreUsuario={nombreUsuario}
        onCerrarSesion={() => supabase.auth.signOut()}
        onNavegar={navegarDnd}
        onBuscar={buscador.abrir}
      />
      <BandejaDados />
      <BuscadorDnd
        abierto={buscador.abierto}
        onCerrar={buscador.cerrar}
        personajes={personajesDnd}
        monstruos={monstruosGlobales}
        onNavegar={navegarDnd}
        onAbrirPersonaje={abrirPersonaje}
      />

      {vista === 'listaPersonajes' && (
        <ListaPersonajes
          personajes={personajesDnd}
          partida={partidaDelSistema}
          misPartidasJugador={campanasJugador}
          misPartidasMaster={campanasDirigidas}
          session={session}
          alSeleccionar={abrirPersonaje}
          onImportar={manejarImportarPersonaje}
          alCrear={() => setVista('creadorPersonaje')}
          alEliminar={manejarEliminarPersonaje}
          onUnirsePartida={manejarUnirsePartida}
          onAsignarPartida={manejarAsignacionPartida}
          onSalirPartidaJugador={manejarSalirDePartidaJugador}
        />
      )}
      
      {vista === 'creadorPersonaje' && (
        <CreadorPersonaje 
          misPartidasJugador={campanasJugador}
          partidaActual={partidaDelSistema}
          alGuardar={manejarCreacionPersonaje} 
          alCancelar={() => setVista('listaPersonajes')} 
        />
      )}

      {vista === 'ficha' && personajeActivo && (
        <FichaPersonaje 
          key={personajeActivo.id}
          personajeInicial={personajes.find((p) => p.id === personajeActivo.id) || personajeActivo}
          onGuardar={manejarGuardarPersonaje} 
          onVolver={() => setVista('listaPersonajes')}
        />
      )}

      {vista === 'master' && (
        <PanelMaster 
          session={session}
          partida={partidaDelSistema}
          misPartidasMaster={campanasDirigidas}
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
          onAjustarVida={ajustarVida}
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
            onActualizarMonstruo={actualizarMonstruoGlobal}
            toggleVisibilidad={toggleVisibilidadGlobal}
            onEliminarMonstruo={eliminarMonstruoGlobal}
            currentUserId={currentUserId}
          />
        </div>
      )}
    </div>
  );
}
