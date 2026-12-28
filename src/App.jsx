import { useState, useEffect, useCallback, useMemo, useRef, lazy, Suspense } from 'react';
import { supabase } from './supabaseClient.js';
import { Login } from './components/auth/Login.jsx';
import { FichaPersonaje } from './components/ficha-personaje/FichaPersonaje.jsx';
import { PanelMaster } from './components/panel-master/PanelMaster.jsx';
import { ZonaCampanas } from './components/campana/ZonaCampanas.jsx';
import { ListaPersonajes } from './components/ListaPersonajes.jsx';
import { PARTIDA_DEMO, PERSONAJES_DEMO } from './datos/datosDemo.js';

import { crearPersonajePorDefecto } from './hooks/useFichaPersonaje.js';
import { useBestiario } from './hooks/useBestiario.js';
import { useSistema } from './contexto/ContextoSistema.jsx';
import { NavDnd } from './components/comunes/NavDnd.jsx';
import { TransicionSistema } from './components/comunes/TransicionSistema.jsx';
import {
  SISTEMA_DND,
  SISTEMA_JUJUTSU,
  SISTEMA_TIERRA_MEDIA,
  esFichaDe,
  sistemaDeFicha,
  esCampanaDe,
  sistemaDeCampana,
  configuracionParaSistema,
} from './dominio/sistemas.js';
import { crearHechiceroPorDefecto, normalizarHechicero, sincronizarEspejo } from './jujutsu/hooks/useFichaHechicero.js';
import { useAvisos } from './contexto/ContextoAvisos.jsx';
import { useAjustes } from './contexto/ContextoAjustes.jsx';
import { cargarJujutsu } from './jujutsu/cargar.js';
import { cargarTierraMedia } from './tierramedia/cargar.js';
import { crearHeroePorDefecto, normalizarHeroe, sincronizarEspejo as espejoHeroe } from './tierramedia/motor/crear.js';
import { BandejaDados } from './components/dados/BandejaDados.jsx';
import { BuscadorDnd } from './components/comunes/BuscadorDnd.jsx';
import { useAtajoBuscador } from './hooks/useAtajoBuscador.js';
import { useColaGuardado } from './hooks/useColaGuardado.js';
import { useVidaEnMesa } from './hooks/useVidaEnMesa.js';
import { useMesaCampana } from './hooks/useMesaCampana.js';
import { faltaEnLaBase } from './servicios/errores.js';
import { meterEnCombate, resumenPersonaje } from './hooks/usePanelMaster.js';
import { useAvisosMesa } from './hooks/useAvisosMesa.js';
import { useDados } from './contexto/ContextoDados.jsx';
import { ajustesPendientes } from './dominio/ajustesMesa.js';
import { conAjustes } from './dominio/vidaFicha.js';
import { hayMundo } from './dominio/mundo.js';
import { conFichada, resumenParaCampana } from './dominio/fichadas.js';
import { criaturasDnd } from './components/panel-master/criaturasDnd.js';
import { conHistorial } from './dominio/historialFicha.js';
import { prepararCopia } from './dominio/copiaFicha.js';
import { copiaDeCampana, filasIniciales } from './dominio/campanaNueva.js';
import { descargarTodo, guardarFilasLocales, leerFilas, leerTodo } from './servicios/copiaTotal.js';
import { useAmbienteDeMesa, VentanaMusica } from './components/mundo/Ambiente.jsx';
import { avisarCuenta, avisarMesa, escucharCuenta, identificarse } from './servicios/canalMesa.js';
import { rehidratarFicha } from './dominio/rehidratar.js';
import { marcarDeFuera } from './dominio/vidaFicha.js';
import { invitacionPendiente, olvidarInvitacion } from './servicios/invitacion.js';
import { guiaDelEnlace, recordarCapitulo } from './servicios/guia.js';
import { ponerCuenta } from './servicios/imagenesEntrada.js';
import { AvisoGuia } from './components/guia/AvisoGuia.jsx';
import { guardarLocal } from './servicios/almacen.js';
import { mandaLaCopiaLocal, marcarGuardada, marcarSinGuardar } from './servicios/sinGuardar.js';
import { reducirImagen, retratoPesado } from './servicios/imagenes.js';

// Campañas creadas sin sesión: viven solo en este navegador.
const CLAVE_PARTIDAS_LOCALES = 'dnd_partidas_locales';

// Jujutsu Mode se carga bajo demanda: sus compendios pesan bastante y quien
// solo usa D&D no debería descargarlos.
const AppJujutsu = lazy(cargarJujutsu);
const AppTierraMedia = lazy(cargarTierraMedia);
const Ajustes = lazy(() => import('./components/ajustes/Ajustes.jsx'));
const Guia = lazy(() => import('./components/guia/Guia.jsx'));
const Normas = lazy(() => import('./components/normas/Normas.jsx'));
const CreadorPersonaje = lazy(() => import('./components/creador-personaje/CreadorPersonaje.jsx').then((m) => ({ default: m.CreadorPersonaje })));
const ZonaBestiario = lazy(() => import('./components/bichopedia/ZonaBestiario.jsx').then((m) => ({ default: m.ZonaBestiario })));
const HeroesDnd = lazy(() => import('./components/heroes/HeroesDnd.jsx').then((m) => ({ default: m.HeroesDnd })));

// Última campaña con la que se han compartido tiradas, en cada modo.
const CLAVE_ULTIMA_MESA = 'ultima_mesa_tiradas';
const leerUltimaMesa = () => {
  try {
    return JSON.parse(localStorage.getItem(CLAVE_ULTIMA_MESA)) || {};
  } catch {
    return {};
  }
};

// Lo que un jugador necesita de una campaña. Las notas de quien la dirige no se
// piden: son secretas.
const CAMPOS_CAMPANA = 'id, nombre, descripcion, configuracion, master_id, codigo_invitacion, esta_activa';
const sinSecretos = (campana) => {
  const visible = { ...campana };
  delete visible.notas_master;
  delete visible.bitacora;
  return visible;
};

const BITACORA_VACIA = { sesiones: [], combates: [] };
const tieneEntradas = (bitacora) => Boolean(bitacora?.sesiones?.length || bitacora?.combates?.length || bitacora?.fichados?.length || hayMundo(bitacora));
function leerBitacoraLocal(id) {
  try {
    return JSON.parse(localStorage.getItem(`dnd_bitacora_${id}`));
  } catch {
    return null;
  }
}

// Las fotos antiguas se guardaban a tamaño original. Se reducen al entrar y se
// deja la ficha arreglada, salvo que alguien la haya cambiado mientras tanto.
async function aligerarRetrato(fila) {
  if (!retratoPesado(fila.datos_ficha?.avatar)) return fila;
  try {
    const datos_ficha = { ...fila.datos_ficha, avatar: await reducirImagen(fila.datos_ficha.avatar) };
    const { data, error } = await supabase.from('personajes').update({ datos_ficha }).eq('id', fila.id).eq('actualizado_en', fila.actualizado_en).select('actualizado_en');
    if (error) console.warn('No se ha podido guardar el retrato reducido:', error.message);
    return { ...fila, datos_ficha, ...data?.[0] };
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
  const { avisar, confirmar } = useAvisos();
  const { esJujutsu, sistema, cambiarSistema, transicionando } = useSistema();
  const buscador = useAtajoBuscador();
  const [session, setSession] = useState(null);
  const usuarioId = session?.user?.id;
  const [loadingAuth, setLoadingAuth] = useState(true);
  const [modoLocal, setModoLocal] = useState(false);
  // Un solo bestiario para toda la web: la sección, el panel del máster y el buscador.
  const bestiario = useBestiario(session);
  const [criaturaBuscada, setCriaturaBuscada] = useState(''); // con qué nombre se abre el bestiario
  const [pestanaPanel, setPestanaPanel] = useState(''); // por qué pestaña se abre el panel de la campaña

  const [vista, setVista] = useState('listaPersonajes'); // listaPersonajes, creadorPersonaje, ficha, master, bestiario, normas, guia
  const [eligiendoHeroe, setEligiendoHeroe] = useState(false); // ventana de héroes ya hechos y al azar
  // Una campaña propia en la que también se juega se puede ver como jugador.
  const [comoJugador, setComoJugador] = useState(false);
  // A dónde se vuelve desde la ficha o el creador: a la lista o a la campaña.
  const [origen, setOrigen] = useState('listaPersonajes');
  const { abiertos: ajustesAbiertos, cerrar: cerrarAjustes } = useAjustes();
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
        if (sistemaDeFicha(p) === SISTEMA_TIERRA_MEDIA) return normalizarHeroe(p);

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
  // Sección de Jujutsu que se abre desde aquí. Es un objeto nuevo cada vez para
  // que pedir dos veces la misma también funcione.
  const [seccionJujutsu, setSeccionJujutsu] = useState(null);
  const { conectarMesa } = useDados();
  const [ultimaMesa, setUltimaMesa] = useState(leerUltimaMesa);
  const [personajesPartida, setPersonajesPartida] = useState([]);
  const [misPartidasMaster, setMisPartidasMaster] = useState([]);
  // Con sesión, si ya se sabe en qué campañas está esta cuenta.
  const [campanasCargadas, setCampanasCargadas] = useState(false);
  // Hasta que no se han leído las campañas locales no se puede guardar encima.
  const [localesLeidas, setLocalesLeidas] = useState(false);
  const [misPartidasJugador, setMisPartidasJugador] = useState([]);

  // Lo último de cada lista, para las tareas que terminan más tarde.
  const vivos = useRef({});
  vivos.current = { personajes, personajesPartida, partida, misPartidasMaster, misPartidasJugador };

  const avisarFallo = useCallback(
    (clave, error) => {
      console.error('No se ha podido guardar:', clave, error);
      const que = clave.startsWith('ficha:') ? 'La ficha no se ha guardado' : 'La campaña no se ha guardado';
      avisar.error('Revisa la conexión. Se volverá a intentar solo; mientras tanto, no cierres la página.', { titulo: que });
    },
    [avisar]
  );
  const cola = useColaGuardado(avisarFallo);

  // Una campaña está en varias listas y todas tienen que decir lo mismo: si no,
  // al volver a entrar se cargaría la versión vieja y pisaría lo escrito.
  const cambiarCampana = useCallback((id, cambios) => {
    const aplicar = (p) => (p?.id === id ? { ...p, ...cambios } : p);
    setPartida(aplicar);
    setMisPartidasMaster((prev) => prev.map(aplicar));
    setMisPartidasJugador((prev) => prev.map(aplicar));
  }, []);

  useEffect(() => {
    // Supabase renueva la sesión cada vez que se vuelve a la pestaña. Mientras sea
    // la misma persona no ha cambiado nada: no hay que volver a cargarlo todo.
    const poner = (nueva, evento) => {
      identificarse(nueva?.user?.id);
      setSession((previa) => (previa && previa.user.id === nueva?.user?.id && evento !== 'USER_UPDATED' ? previa : nueva));
    };
    supabase.auth.getSession().then(({ data: { session } }) => {
      poner(session);
      setLoadingAuth(false);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((evento, session) => poner(session, evento));

    return () => subscription.unsubscribe();
  }, []);

  // Las imágenes propias de la entrada bajan de la cuenta, y se van al salir de ella.
  useEffect(() => {
    if (!loadingAuth) ponerCuenta(usuarioId);
  }, [loadingAuth, usuarioId]);

  const subirBitacora = useCallback(
    (id, bitacora) =>
      cola.programar(`bitacora:${id}`, async () => {
        const { error } = await supabase.from('partidas').update({ bitacora }).eq('id', id);
        // Sin la columna queda en este navegador, como hasta ahora: insistir no sirve.
        if (faltaEnLaBase(error)) console.warn('Bitácora guardada solo en este navegador:', error.message);
        else if (error) throw error;
        else avisarCuenta(usuarioId, 'campanas', id);
      }),
    [cola, usuarioId]
  );

  // Campañas que se dirigen y en las que se juega. Si mientras se piden se entra o
  // se sale de alguna, lo que llega ya es viejo y se pide otra vez.
  const cambiosDeCampana = useRef(0);
  const cargarCampanas = useCallback(async ({ callado = false } = {}) => {
    if (!usuarioId) return;
    const version = cambiosDeCampana.current;
    const [dirigidas, jugadas] = await Promise.all([
      supabase.from('partidas').select('*').eq('master_id', usuarioId),
      supabase.from('miembros_partida').select(`id, partida_id, partidas!inner(${CAMPOS_CAMPANA})`).eq('usuario_id', usuarioId),
    ]);
    if (version !== cambiosDeCampana.current) {
      cargarCampanas({ callado });
      return;
    }
    const fallo = dirigidas.error || jugadas.error;
    if (fallo) {
      console.error('Error al cargar las campañas:', fallo);
      if (!callado) avisar.error('Revisa la conexión y recarga la página.', { titulo: 'No se han podido cargar tus campañas' });
      return;
    }

    const propias = dirigidas.data.filter((p) => p?.id && p.nombre).map((p) => {
      const enPantalla = vivos.current.misPartidasMaster.find((c) => c.id === p.id);
      const local = leerBitacoraLocal(p.id);
      const campana = { ...p, bitacora: p.bitacora || local || BITACORA_VACIA };
      // Lo que aún se está guardando manda sobre lo que hay en la cuenta.
      if (enPantalla && cola.pendiente(`notas:${p.id}`)) campana.notas_master = enPantalla.notas_master;
      if (enPantalla && cola.pendiente(`descripcion:${p.id}`)) campana.descripcion = enPantalla.descripcion;
      if (enPantalla && cola.pendiente(`bitacora:${p.id}`)) campana.bitacora = enPantalla.bitacora;
      else if (p.bitacora === null && tieneEntradas(local)) subirBitacora(p.id, local);
      return campana;
    });
    const mapa = new Map(propias.map((p) => [p.id, p]));
    jugadas.data.forEach(({ partidas: p }) => {
      if (p?.id && p.nombre && !mapa.has(p.id)) mapa.set(p.id, p);
    });
    setMisPartidasMaster(propias);
    setMisPartidasJugador([...mapa.values()]);
    // La campaña abierta puede venir de la última visita: se pone al día.
    setPartida((prev) => (prev ? mapa.get(prev.id) || null : prev));
    setCampanasCargadas(true);
  }, [usuarioId, avisar, cola, subirBitacora]);

  useEffect(() => {
    setCampanasCargadas(false);
    if (usuarioId) {
      cargarCampanas();
      setLocalesLeidas(false);
      return;
    }
    // Sin sesión las campañas viven en el navegador, pero se listan igual que
    // las de Supabase para que el modo local no sea una versión mutilada.
    let locales = [];
    try {
      const guardadas = localStorage.getItem(CLAVE_PARTIDAS_LOCALES);
      if (guardadas) locales = JSON.parse(guardadas)
        .filter((p) => p && p.id && p.nombre)
        .map((p) => (tieneEntradas(p.bitacora) ? p : { ...p, bitacora: leerBitacoraLocal(p.id) || BITACORA_VACIA }));
    } catch {
      locales = [];
    }
    setMisPartidasMaster(locales);
    setMisPartidasJugador(locales);
    setPartida((prev) => locales.find((p) => p.id === prev?.id) || prev);
    setLocalesLeidas(true);
  }, [usuarioId, cargarCampanas]);

  const refRecibir = useRef(null);
  // De cada ficha propia, la fecha de la última versión vista en la cuenta.
  const fechas = useRef(new Map());

  // Sube una ficha propia. No toca `partida_id`: a qué campaña pertenece lo decide
  // solo su columna, y cambia al vincularla, no al guardar.
  const guardarFicha = useCallback(
    (personaje) => {
      const { id } = personaje;
      const hora = marcarSinGuardar(id);
      cola.programar(`ficha:${id}`, async () => {
        const enPartida = vivos.current.personajes.find((p) => p.id === id)?.partida_id || null;
        let ficha = { ...personaje, partida_id: enPartida };
        if (enPartida || ficha.foto_en_la_cuenta) {
          const { data, error } = await supabase.from('personajes').select('ajustes:datos_ficha->ajustes_mesa, avatar:datos_ficha->avatar').eq('id', id).maybeSingle();
          if (error) throw error;
          // En una campaña quien dirige puede haber cambiado la vida mientras
          // tanto: se incorpora antes de escribir para no borrar ese golpe.
          const nuevos = enPartida ? ajustesPendientes(ficha, data?.ajustes) : [];
          if (nuevos.length) {
            ficha = conAjustes(ficha, nuevos);
            refRecibir.current?.(id, data.ajustes);
          }
          if (ficha.foto_en_la_cuenta) ficha.avatar = ficha.avatar || data?.avatar || null;
        }
        delete ficha.foto_en_la_cuenta;
        const { data: escrita, error } = await supabase.from('personajes').update({
          nombre: ficha.nombre || 'Sin nombre',
          raza: ficha.raza,
          clase: ficha.clase,
          nivel: ficha.nivel || 1,
          trasfondo: ficha.trasfondo,
          alineamiento: ficha.alineamiento,
          datos_ficha: ficha
        }).eq('id', id).select('actualizado_en');
        if (error) throw error;
        if (escrita?.[0]) fechas.current.set(id, escrita[0].actualizado_en);
        marcarGuardada(id, hora);
        if (enPartida) avisarMesa(enPartida, 'ficha', id);
        avisarCuenta(usuarioId, 'ficha', id);
      });
    },
    [cola, usuarioId]
  );

  // Trae las fichas propias de la cuenta: todas al entrar y, después, solo las que
  // hayan cambiado en otro dispositivo.
  const traerFichas = useCallback(async ({ todas = false } = {}) => {
    if (!usuarioId) return;
    const pedir = (campos) => supabase.from('personajes').select(campos).eq('usuario_id', usuarioId);
    const conocidas = new Set(fechas.current.keys());
    let { data, error } = await pedir(todas ? '*' : 'id, actualizado_en');
    const enLaCuenta = new Set(data?.map((f) => f.id));
    if (!error && !todas) {
      const cambiadas = data.filter((f) => fechas.current.get(f.id) !== f.actualizado_en).map((f) => f.id);
      ({ data, error } = cambiadas.length ? await pedir('*').in('id', cambiadas) : { data: [] });
    }
    if (error) {
      console.error('Error al cargar las fichas:', error);
      if (todas) avisar.error('Revisa la conexión y recarga la página. Ves la última copia de este navegador.', { titulo: 'No se han podido cargar tus fichas' });
      return;
    }

    const filas = await Promise.all(data.map(aligerarRetrato));
    const porSubir = [];
    const fichas = filas.map((fila) => {
      fechas.current.set(fila.id, fila.actualizado_en);
      // Lo escrito aquí que aún no ha llegado a la cuenta no se pisa.
      const local = vivos.current.personajes.find((p) => p.id === fila.id);
      const enCola = cola.pendiente(`ficha:${fila.id}`);
      const extra = { partida_id: fila.partida_id || null, id: fila.id };
      if (local && (enCola || mandaLaCopiaLocal(fila.id, fila.actualizado_en))) {
        const ficha = { ...local, ...extra };
        if (ficha.foto_en_la_cuenta) {
          ficha.avatar = ficha.avatar || fila.datos_ficha?.avatar || null;
          delete ficha.foto_en_la_cuenta;
        }
        if (!enCola) porSubir.push(ficha);
        return ficha;
      }
      if (!enCola) marcarGuardada(fila.id);
      return marcarDeFuera(rehidratarFicha(fila.datos_ficha, extra));
    });
    const borradas = todas ? [] : [...conocidas].filter((id) => !enLaCuenta.has(id));
    borradas.forEach((id) => fechas.current.delete(id));
    if (todas) setPersonajes(fichas);
    else if (fichas.length || borradas.length) {
      setPersonajes((previas) => [
        ...previas.filter((p) => !borradas.includes(p.id)).map((p) => fichas.find((f) => f.id === p.id) || p),
        ...fichas.filter((f) => !previas.some((p) => p.id === f.id)),
      ]);
    }
    porSubir.forEach(guardarFicha);
  }, [usuarioId, avisar, cola, guardarFicha]);

  useEffect(() => {
    fechas.current.clear();
    traerFichas({ todas: true });
  }, [traerFichas]);

  // La misma cuenta puede estar abierta en el móvil y en el ordenador: lo que se
  // cambia en uno aparece en el otro. Al volver a la página se repasa todo.
  useEffect(() => {
    if (!usuarioId) return undefined;
    const repasar = () => {
      traerFichas();
      cargarCampanas({ callado: true });
    };
    const baja = escucharCuenta(usuarioId, ({ tipo }) => {
      if (tipo === 'ficha') traerFichas();
      else if (tipo === 'campanas') cargarCampanas({ callado: true });
      else if (tipo === 'conexion') repasar();
    });
    const alVolver = () => document.visibilityState === 'visible' && repasar();
    document.addEventListener('visibilitychange', alVolver);
    return () => {
      baja();
      document.removeEventListener('visibilitychange', alVolver);
    };
  }, [usuarioId, traerFichas, cargarCampanas]);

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

    if (data && !error && vivos.current.partida?.id === partidaId) {
      setPersonajesPartida(data.map(dbChar =>
        rehidratarFicha(dbChar.datos_ficha, {
          partida_id: dbChar.partida_id || null,
          id: dbChar.id,
          propietario_id: dbChar.usuario_id
        })
      ));
    }
  }, [session, partidaId]);

  useEffect(() => {
    recargarPartida();
  }, [recargarPartida, vista]);
  // Las fichas de una campaña no se quedan en pantalla al abrir otra.
  useEffect(() => setPersonajesPartida([]), [partidaId]);

  // ¿Sigue esta cuenta en la campaña? Quien dirige puede haberla sacado. Se mira
  // en la base de datos y no en las listas de aquí, que pueden ser viejas.
  const comprobarPertenencia = useCallback(async (campanaId) => {
    if (!usuarioId) return;
    const { data, error } = await supabase.from('miembros_partida').select('id').eq('partida_id', campanaId).eq('usuario_id', usuarioId);
    if (error) return;
    if (data.length) {
      // Se ha entrado desde otro dispositivo: falta en la lista de este.
      if (![...vivos.current.misPartidasMaster, ...vivos.current.misPartidasJugador].some((p) => p.id === campanaId)) cargarCampanas();
      return;
    }
    const nombre = vivos.current.misPartidasJugador.find((p) => p.id === campanaId)?.nombre;
    const { error: fallo } = await supabase.from('personajes').update({ partida_id: null }).eq('partida_id', campanaId).eq('usuario_id', usuarioId);
    if (fallo) return;
    cambiosDeCampana.current += 1;
    setPersonajes((prev) => prev.map((p) => (p.partida_id === campanaId ? { ...p, partida_id: null } : p)));
    setMisPartidasJugador((prev) => prev.filter((p) => p.id !== campanaId));
    setPartida((prev) => (prev?.id === campanaId ? null : prev));
    avisar.aviso(`${nombre ? `Ya no estás en «${nombre}»` : 'Ya no estás en una de tus campañas'}: quien la dirige te ha sacado o la ha borrado. Tus personajes siguen siendo tuyos.`);
  }, [usuarioId, avisar, cargarCampanas]);

  // Una ficha que dice estar en una campaña que no sale en las listas.
  const huerfanas = campanasCargadas
    ? [...new Set(personajes.map((p) => p.partida_id).filter((id) => id && ![...misPartidasMaster, ...misPartidasJugador].some((c) => c.id === id)))].join(' ')
    : '';
  useEffect(() => {
    if (huerfanas) huerfanas.split(' ').forEach(comprobarPertenencia);
  }, [huerfanas, comprobarPertenencia]);

  // La vida que se cambia en la iniciativa y la de las fichas van a una.
  const { ajustarVida, recibirAjustes, contarTurno } = useVidaEnMesa({
    session,
    partida,
    campanas: [...misPartidasMaster, ...misPartidasJugador],
    personajes,
    setPersonajes,
    personajesPartida,
    setPersonajesPartida,
    recargarPartida,
    alSerExpulsado: comprobarPertenencia,
    alCambiarCampana: cargarCampanas,
  });
  refRecibir.current = recibirAjustes;

  // Copia en el navegador: respaldo con sesión y único sitio en modo local.
  const sinEspacio = useRef(false);
  useEffect(() => {
    if (guardarLocal('dnd_personajes', personajes)) {
      sinEspacio.current = false;
      return;
    }
    if (session) {
      // Las fichas ya están en la cuenta: el respaldo puede ir sin fotos.
      guardarLocal('dnd_personajes', personajes.map((p) => (p.avatar?.startsWith('data:') ? { ...p, avatar: null, foto_en_la_cuenta: true } : p)));
    } else if (!sinEspacio.current) {
      sinEspacio.current = true;
      avisar.error('Quita alguna foto o borra una ficha que no uses. Hasta entonces, los cambios se perderán al cerrar.', { titulo: 'No queda espacio en este navegador' });
    }
  }, [personajes, session, avisar]);

  // Cada pantalla empieza por arriba: sin router, el navegador conserva el
  // desplazamiento de la anterior y el título queda tapado.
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

  const manejarGuardarPersonaje = useCallback((ficha) => {
    // Se ve al instante y se sube un segundo después. La campaña no viene de la
    // ficha abierta: puede haber cambiado mientras se editaba.
    const aplicar = (lista) => lista.map(p => p.id === editado.id ? { ...editado, partida_id: p.partida_id } : p);
    const editado = conHistorial(vivos.current.personajes.find((p) => p.id === ficha.id), ficha);
    setPersonajes(aplicar);
    // Al cerrar la página no da tiempo a repintar: la copia se escribe ya.
    if (document.visibilityState === 'hidden') guardarLocal('dnd_personajes', aplicar(vivos.current.personajes));
    if (session) guardarFicha(editado);
  }, [session, guardarFicha]);

  // Una ficha recién creada en la cuenta. Puede haber llegado ya en un repaso.
  const ponerNueva = useCallback((ficha) => {
    setPersonajes((previas) => [...previas.filter((p) => p.id !== ficha.id), ficha]);
    avisarCuenta(usuarioId, 'ficha', ficha.id);
  }, [usuarioId]);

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
        ponerNueva(personajeCompleto);
      } else if (error) {
        console.error("Error creating character:", error);
        avisar.error(error.message, { titulo: 'No se ha podido crear el personaje' });
        return false;
      }
    } else {
      setPersonajes(prev => [...prev, personajeCompleto]);
    }
    
    if (session && personajeCompleto.partida_id) avisarMesa(personajeCompleto.partida_id, 'ficha', personajeCompleto.id);
    setVista(origen);
    return true;
  }, [session, avisar, origen, ponerNueva]);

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
    // Los héroes de Tierra Media se dan de alta igual.
    const deTierraMedia = sistemaDeFicha(nuevoHechicero) === SISTEMA_TIERRA_MEDIA;
    const hechiceroCompleto = deTierraMedia
      ? espejoHeroe({ ...crearHeroePorDefecto(), ...nuevoHechicero })
      : sincronizarEspejo({ ...crearHechiceroPorDefecto(), ...nuevoHechicero });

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
      ponerNueva(conId);
      if (conId.partida_id) avisarMesa(conId.partida_id, 'ficha', conId.id);
      return true;
    }
    console.error("Error al registrar hechicero:", error);
    avisar.error(error?.message || 'Inténtalo de nuevo.', { titulo: deTierraMedia ? 'No se ha podido crear el héroe' : 'No se ha podido registrar el hechicero' });
    return false;
  }, [session, avisar, ponerNueva]);

  // Otra ficha igual, suelta: sin campaña y sin lo que ha pasado en la mesa.
  const manejarDuplicarFicha = useCallback(
    (ficha) => {
      const { ficha: copia } = prepararCopia(ficha);
      const nueva = { ...copia, nombre: `${ficha.nombre || 'Sin nombre'} (copia)` };
      return sistemaDeFicha(ficha) !== SISTEMA_DND ? manejarCreacionHechicero(nueva) : manejarImportarPersonaje(nueva);
    },
    [manejarCreacionHechicero, manejarImportarPersonaje]
  );

  const manejarEliminarPersonaje = useCallback(async (id) => {
    const borrado = vivos.current.personajes.find((p) => p.id === id);
    setPersonajes(prev => prev.filter(p => p.id !== id));
    if (!session) return;
    cola.olvidar(`ficha:${id}`);
    const { error } = await supabase.from('personajes').delete().eq('id', id);
    if (!error) {
      marcarGuardada(id);
      avisarCuenta(session.user.id, 'ficha', id);
      return;
    }
    console.error('Error al borrar la ficha:', error);
    if (borrado) setPersonajes(prev => [...prev, borrado]);
    avisar.error('Revisa la conexión e inténtalo otra vez.', { titulo: 'La ficha no se ha borrado' });
  }, [session, avisar, cola]);

  // Saca a una persona de la campaña abierta. Su ficha solo la puede soltar su
  // propia copia de la web, que lo hace en cuanto se entera; aquí deja de salir ya.
  const refMesa = useRef(null);
  const manejarExpulsarJugador = useCallback(async (jugadorId) => {
    const campanaId = vivos.current.partida?.id;
    if (!campanaId || !jugadorId) return false;
    const { error } = await supabase.from('miembros_partida').delete().eq('partida_id', campanaId).eq('usuario_id', jugadorId);
    if (error) {
      console.error('Error al sacar al jugador:', error);
      avisar.error('Revisa la conexión e inténtalo otra vez.', { titulo: 'No se ha podido sacar al jugador' });
      return false;
    }
    avisarMesa(campanaId, 'expulsion', jugadorId);
    refMesa.current?.recargarMiembros();
    return true;
  }, [avisar]);

  // Campaña de otra persona en la que esta ficha es la única que queda propia: si
  // sale la ficha, sale también quien la lleva.
  const campanaSinFichas = useCallback((personajeId) => {
    const { personajes: fichas, misPartidasJugador: jugadas } = vivos.current;
    const campanaId = usuarioId && fichas.find((p) => p.id === personajeId)?.partida_id;
    const campana = campanaId && jugadas.find((c) => c.id === campanaId && c.master_id !== usuarioId);
    return campana && !fichas.some((p) => p.id !== personajeId && p.partida_id === campanaId) ? campana : null;
  }, [usuarioId]);

  const olvidarCampana = useCallback((campanaId) => {
    cambiosDeCampana.current += 1;
    setMisPartidasJugador((prev) => prev.filter((p) => p.id !== campanaId));
    setPartida((prev) => (prev?.id === campanaId ? null : prev));
  }, []);

  // Mete una ficha en una campaña o la saca (sin `partidaId`). Quien dirige
  // también saca las de otras personas; eso lo hace una función de la base de
  // datos, porque al salir de su campaña ya no tiene permiso sobre ellas.
  const manejarAsignacionPartida = useCallback(async (personajeId, partidaId) => {
    if (!personajeId) return false;
    const destino = partidaId || null;
    const propia = vivos.current.personajes.find((p) => p.id === personajeId);
    const origen = (propia ? propia.partida_id : vivos.current.partida?.id) || null;
    const dejada = origen !== destino ? campanaSinFichas(personajeId) : null;
    const poner = (valor) => setPersonajes(prev => prev.map(p => p.id === personajeId ? { ...p, partida_id: valor } : p));

    poner(destino);
    if (!destino) setPersonajesPartida(prev => prev.filter(p => p.id !== personajeId));
    if (!session) return true;

    const { error } = propia
      ? await supabase.from('personajes').update({ partida_id: destino }).eq('id', personajeId)
      : await supabase.rpc('expulsar_personaje', { p_personaje: personajeId });
    // Sin esa función todavía se puede sacar a la persona, y con ella su ficha.
    const dueno = faltaEnLaBase(error) && !propia && vivos.current.personajesPartida.find((p) => p.id === personajeId)?.propietario_id;
    if (dueno && dueno !== usuarioId) {
      if (await manejarExpulsarJugador(dueno)) {
        avisar.info('Quien lleva esa ficha sale también de la campaña. Puede volver a entrar con el código.');
        return true;
      }
      recargarPartida();
      return false;
    }
    if (error) {
      console.error('Error al cambiar la ficha de campaña:', error);
      poner(origen);
      recargarPartida();
      avisar.error(faltaEnLaBase(error) ? 'Falta una actualización en la base de datos de la web.' : 'Revisa la conexión e inténtalo otra vez.', {
        titulo: destino ? 'No se ha podido vincular el personaje' : 'No se ha podido sacar al personaje',
      });
      return false;
    }
    if (origen && origen !== destino) avisarMesa(origen, 'salida', personajeId);
    if (destino) avisarMesa(destino, 'ficha', personajeId);
    if (propia) avisarCuenta(usuarioId, 'ficha', personajeId);
    if (dejada) {
      const { error: fallo } = await supabase.from('miembros_partida').delete().eq('partida_id', dejada.id).eq('usuario_id', usuarioId);
      if (fallo) {
        console.error('Error al salir de la campaña:', fallo);
        avisar.aviso(`Tu ficha ya no está en «${dejada.nombre}», pero tú sigues dentro. Pulsa «Abandonar» en la campaña para salir.`);
      } else {
        avisarMesa(dejada.id, 'miembro', usuarioId);
        olvidarCampana(dejada.id);
        avisarCuenta(usuarioId, 'campanas', dejada.id);
        avisar.info(`No te queda nadie en «${dejada.nombre}», así que has salido de la campaña.`);
      }
    }
    return true;
  }, [session, usuarioId, avisar, recargarPartida, manejarExpulsarJugador, campanaSinFichas, olvidarCampana]);

  // Saca de su campaña una ficha propia, avisando antes de lo que supone.
  const manejarSacarDeCampana = useCallback(async (personajeId) => {
    const { personajes: fichas, misPartidasMaster: dirigidas, misPartidasJugador: jugadas } = vivos.current;
    const ficha = fichas.find((p) => p.id === personajeId);
    if (!ficha?.partida_id) return false;
    const nombre = [...dirigidas, ...jugadas].find((c) => c.id === ficha.partida_id)?.nombre;
    const ultima = campanaSinFichas(personajeId);
    const seguro = await confirmar({
      titulo: `¿Sacar a ${ficha.nombre || 'este personaje'} de ${nombre ? `«${nombre}»` : 'la campaña'}?`,
      mensaje: ultima
        ? 'Es el único que tienes ahí, así que tú también saldrás de la campaña. Para volver necesitarás el código. Si solo quieres cambiar de personaje, añade antes el nuevo. La ficha no se borra.'
        : 'La ficha no se borra.',
      textoConfirmar: ultima ? 'Salir de la campaña' : 'Sacar',
      peligro: Boolean(ultima),
    });
    return seguro && manejarAsignacionPartida(personajeId, null);
  }, [confirmar, campanaSinFichas, manejarAsignacionPartida]);

  // `datos`: { nombre } o además lo que trae el asistente, una copia o un archivo
  // (`dominio/campanaNueva`). La campaña nace marcada con su sistema, el del modo en el
  // que se crea si no se dice otro, para que solo aparezca en él.
  const manejarCrearPartida = async ({ nombre, descripcion = '', notas_master = '', configuracion: suya, bitacora, filas }, { abrir = true } = {}) => {
    const configuracion = { ...configuracionParaSistema(sistema), ...suya };
    const iniciales = bitacora || filas ? filasIniciales({ filas, bitacora }) : [];
    if (!session) {
      const local = {
        ...PARTIDA_DEMO,
        id: `local-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        nombre,
        descripcion,
        notas_master,
        codigo_invitacion: 'SOLO LOCAL',
        configuracion,
        bitacora: bitacora || BITACORA_VACIA,
      };
      if (iniciales.length && !guardarFilasLocales(local.id, iniciales)) avisar.aviso('No queda espacio en este navegador para las notas y las imágenes de la campaña.');
      setMisPartidasMaster((prev) => [...prev, local]);
      setMisPartidasJugador((prev) => [...prev, local]);
      if (abrir) setPartida(local);
      return true;
    }
    const { data, error } = await supabase.from('partidas').insert({
      nombre,
      master_id: session.user.id,
      configuracion,
      ...(descripcion && { descripcion }),
      ...(notas_master && { notas_master }),
      ...(bitacora && { bitacora }),
    }).select().single();
    
    if (data && !error) {
      cambiosDeCampana.current += 1;
      if (iniciales.length) {
        const mesa = await supabase.from('reglas_personalizadas').insert(iniciales.map((f) => ({ ...f, partida_id: data.id, creado_por: session.user.id })));
        if (mesa.error) {
          console.error('Error al guardar lo que ven los jugadores:', mesa.error);
          avisar.aviso('La campaña está creada, pero sus normas y notas no se han guardado. Vuelve a ponerlas desde «Mesa».');
        }
      }
      if (abrir) setPartida(data);
      setMisPartidasMaster(prev => [...prev, data]);
      setMisPartidasJugador(prev => [...prev, data]);
      avisarCuenta(usuarioId, 'campanas', data.id);
      return true;
    }
    console.error(error);
    avisar.error(error?.message || 'Inténtalo de nuevo.', { titulo: 'No se ha podido crear la campaña' });
    return false;
  };

  const manejarDuplicarPartida = async (campana) => {
    try {
      const copia = copiaDeCampana(campana, await leerFilas(campana.id, Boolean(session)));
      const nombre = `${campana.nombre.slice(0, 72)} (copia)`;
      if (await manejarCrearPartida({ ...copia, nombre }, { abrir: false })) avisar.exito('Tiene su historia, su mundo, sus notas y sus normas. Los jugadores y el combate no se copian.', { titulo: `«${nombre}» está en tu lista` });
    } catch (error) {
      console.error('Error al duplicar la campaña:', error);
      avisar.error('Revisa la conexión e inténtalo otra vez.', { titulo: 'No se ha podido duplicar la campaña' });
    }
  };

  // Todo lo de una persona, a un archivo y de vuelta. Recuperarlo añade: lo que ya hay
  // no se toca.
  const manejarDescargarTodo = async () => {
    try {
      await descargarTodo({ fichas: personajes, campanas: misPartidasMaster, conSesion: Boolean(session) });
    } catch (error) {
      console.error('Error al preparar la copia:', error);
      avisar.error('Revisa la conexión e inténtalo otra vez.', { titulo: 'No se ha podido hacer la copia' });
    }
  };
  const manejarRecuperarTodo = async (archivo) => {
    let copia;
    try {
      copia = await leerTodo(archivo);
    } catch (error) {
      avisar.error(error.message, { titulo: 'No se ha podido leer la copia' });
      return;
    }
    const { fichas, campanas } = copia;
    const partes = [fichas.length && (fichas.length === 1 ? '1 ficha' : `${fichas.length} fichas`), campanas.length && (campanas.length === 1 ? '1 campaña' : `${campanas.length} campañas`)].filter(Boolean).join(' y ');
    if (!(await confirmar({ titulo: '¿Recuperar esta copia?', mensaje: `Se añaden ${partes}, cada cosa en su modo. Lo que ya tienes se queda como está, así que algo puede quedar repetido.`, textoConfirmar: 'Recuperar', peligro: false }))) return;
    for (const ficha of fichas) {
      const crear = sistemaDeFicha(ficha) !== SISTEMA_DND ? manejarCreacionHechicero : manejarImportarPersonaje;
      if ((await crear(ficha)) === false) return;
    }
    for (const campana of campanas) {
      if (!(await manejarCrearPartida(campana, { abrir: false }))) return;
    }
    avisar.exito(`${partes} de vuelta.`, { titulo: 'Copia recuperada' });
  };

  const manejarEliminarPartida = async (id) => {
    if (session) {
      // La base de datos suelta sola las fichas y los miembros de la campaña.
      const { error } = await supabase.from('partidas').delete().eq('id', id);
      if (error) {
        console.error('Error al borrar la campaña:', error);
        avisar.error('Revisa la conexión e inténtalo otra vez.', { titulo: 'La campaña no se ha borrado' });
        return;
      }
      avisarMesa(id, 'campana', id);
      avisarCuenta(usuarioId, 'campanas', id);
      cola.olvidar(`descripcion:${id}`);
      cola.olvidar(`notas:${id}`);
      cola.olvidar(`bitacora:${id}`);
    }
    setPersonajes(prev => prev.map(p => p.partida_id === id ? { ...p, partida_id: null } : p));
    if (partida?.id === id) setPartida(null);
    setMisPartidasMaster(prev => prev.filter(p => p.id !== id));
    setMisPartidasJugador(prev => prev.filter(p => p.id !== id));
  };

  const manejarSalirDePartidaJugador = async (partidaId) => {
    const mias = personajes.filter((p) => p.partida_id === partidaId).map((p) => p.id);
    if (session) {
      const fichas = await supabase.from('personajes').update({ partida_id: null }).eq('partida_id', partidaId).eq('usuario_id', session.user.id);
      const { error } = fichas.error ? fichas : await supabase.from('miembros_partida').delete().eq('partida_id', partidaId).eq('usuario_id', session.user.id);
      if (error) {
        console.error('Error al salir de la campaña:', error);
        avisar.error('Revisa la conexión e inténtalo otra vez.', { titulo: 'No has podido salir de la campaña' });
        return;
      }
      cambiosDeCampana.current += 1;
      mias.forEach((id) => avisarMesa(partidaId, 'salida', id));
      avisarMesa(partidaId, 'miembro', session.user.id);
      avisarCuenta(usuarioId, 'campanas', partidaId);
      mias.forEach((id) => avisarCuenta(usuarioId, 'ficha', id));
    }
    setPersonajes(prev => prev.map(p => p.partida_id === partidaId ? { ...p, partida_id: null } : p));
    setPartida(prev => prev?.id === partidaId && session && prev.master_id !== session.user.id ? null : prev);
    // Solo retirar de misPartidasJugador si no es una campaña propia del Master
    setMisPartidasJugador(prev => prev.filter(p => p.id !== partidaId || (session && p.master_id === session.user.id)));
  };

  const manejarGuardarNotasPartida = (notas) => {
    if (!partida) return;
    const { id } = partida;
    cambiarCampana(id, { notas_master: notas });
    if (!session) return;
    cola.programar(`notas:${id}`, async () => {
      const { error } = await supabase.from('partidas').update({ notas_master: notas }).eq('id', id);
      if (error) throw error;
      avisarCuenta(usuarioId, 'campanas', id);
    });
  };

  // Lo que lee quien juega al entrar en la campaña.
  const manejarGuardarDescripcion = (descripcion) => {
    if (!partida) return;
    const { id } = partida;
    cambiarCampana(id, { descripcion });
    if (!session) return;
    cola.programar(`descripcion:${id}`, async () => {
      const { error } = await supabase.from('partidas').update({ descripcion }).eq('id', id);
      if (error) throw error;
      avisarMesa(id, 'campana', id);
      avisarCuenta(usuarioId, 'campanas', id);
    });
  };

  // `cambio` recibe la bitácora como está ahora y devuelve la nueva. Dos cambios
  // seguidos, antes de que la pantalla se repinte, se suman en vez de pisarse.
  const ultimaBitacora = useRef({});
  const cambiarBitacora = useCallback(
    (campana, cambio) => {
      if (!campana) return;
      const { id, bitacora: base } = campana;
      const previa = ultimaBitacora.current;
      const actual = previa.id === id && previa.base === base ? previa.valor : base || BITACORA_VACIA;
      const bitacora = cambio(actual);
      if (bitacora === actual) return;
      ultimaBitacora.current = { id, base, valor: bitacora };
      cambiarCampana(id, { bitacora });
      guardarLocal(`dnd_bitacora_${id}`, bitacora);
      if (usuarioId) subirBitacora(id, bitacora);
    },
    [usuarioId, cambiarCampana, subirBitacora]
  );
  const manejarGuardarBitacora = useCallback((cambio) => cambiarBitacora(vivos.current.partida, cambio), [cambiarBitacora]);

  // Un bicho de la Bichopedia a una campaña que no está abierta. Queda fichado en ella y,
  // si se pide, entra también en la iniciativa.
  const llevarBicho = ({ id }, cromo, cuantos, aIniciativa) => {
    cambiarBitacora(
      vivos.current.misPartidasMaster.find((c) => c.id === id),
      (bitacora) => ({ ...bitacora, fichados: conFichada(bitacora.fichados, cromo) })
    );
    if (aIniciativa) meterEnCombate(id, criaturasDnd([resumenParaCampana(cromo)])[0], cuantos);
  };

  const manejarUnirsePartida = async (personajeId, codigo) => {
    if (!session) {
      avisar.aviso('Inicia sesión para unirte a una campaña con código.');
      return null;
    }

    const limpio = codigo.trim().toUpperCase();
    const propia = misPartidasMaster.find((p) => p.codigo_invitacion === limpio);
    let campana = propia;
    if (!propia) {
      // El código lo comprueba la base de datos: así nadie necesita permiso para
      // leer campañas en las que no está.
      const { data, error } = await supabase.rpc('unirse_a_partida_por_codigo', { p_codigo_invitacion: limpio });
      if (error?.code === 'P0001' || (!error && !data?.id)) {
        avisar.error('No hay ninguna campaña con ese código. Revisa que esté bien escrito.');
        return null;
      }
      if (error) {
        console.error('Error al unirse a la campaña:', error);
        avisar.error('Revisa la conexión e inténtalo otra vez.', { titulo: 'No has podido unirte a la campaña' });
        return null;
      }
      cambiosDeCampana.current += 1;
      campana = sinSecretos(data);
    }
    const yaEstaba = Boolean(propia) || misPartidasJugador.some((p) => p.id === campana.id);

    // Una campaña de Jujutsu no puede jugarse desde D&D ni al revés.
    if (sistemaDeCampana(campana) !== sistema) {
      if (!yaEstaba) await supabase.from('miembros_partida').delete().eq('partida_id', campana.id).eq('usuario_id', session.user.id);
      const donde = { [SISTEMA_JUJUTSU]: 'Jujutsu Mode', [SISTEMA_TIERRA_MEDIA]: 'Tierra Media' }[sistemaDeCampana(campana)] || 'D&D Manager';
      avisar.aviso(`Esa campaña es de ${donde}. Cambia de modo con el logotipo para unirte a ella.`);
      return null;
    }

    // Primero la ficha y después la lista: al aparecer la campaña se abre su
    // canal, y quien dirige recibe el aviso con la ficha ya dentro.
    const vinculada = personajeId ? await manejarAsignacionPartida(personajeId, campana.id) : true;
    if (!yaEstaba) {
      setMisPartidasJugador((prev) => (prev.some((p) => p.id === campana.id) ? prev : [...prev, campana]));
      avisarCuenta(usuarioId, 'campanas', campana.id);
    }
    if (!vinculada) return campana;
    if (propia) avisar.exito(`Personaje vinculado a tu campaña «${campana.nombre}».`);
    else if (yaEstaba) avisar.info(`Ya eras miembro de «${campana.nombre}».${personajeId ? ' Tu personaje queda vinculado.' : ''}`);
    else avisar.exito(`Te has unido a «${campana.nombre}».`);
    return campana;
  };

  // Entra y abre la campaña, sin elegir personaje todavía.
  const manejarEntrarConCodigo = async (codigo) => {
    const campana = await manejarUnirsePartida(null, codigo);
    if (campana) setPartida(campana);
    return campana;
  };

  // Las campañas tampoco se mezclan: una creada en Jujutsu no aparece en D&D.
  const campanasDirigidas = misPartidasMaster.filter(esCampanaDe(sistema));
  const campanasJugador = misPartidasJugador.filter(esCampanaDe(sistema));
  // La campaña activa se guarda una sola vez, así que al cambiar de modo se
  // ignora la del sistema contrario en lugar de arrastrarla.
  const partidaDelSistema = partida && sistemaDeCampana(partida) === sistema ? partida : null;

  // Campaña con la que se comparten las tiradas: la de la ficha abierta o la que
  // hay en pantalla. Fuera de ellas sigue la última, que se puede cambiar en la
  // bandeja de los dados; si solo hay una, no hace falta elegir.
  const fichaAbiertaId = sistema !== SISTEMA_DND ? hechiceroAbiertoId : vista === 'ficha' ? personajeActivo?.id : null;
  const fichaAbierta = personajes.find((p) => p.id === fichaAbiertaId);
  const campanasDelSistema = [...campanasDirigidas, ...campanasJugador.filter((c) => !campanasDirigidas.some((d) => d.id === c.id))];
  const mesaFija = campanasDelSistema.find((c) => c.id === fichaAbierta?.partida_id) || partidaDelSistema;
  const mesaFijaId = mesaFija?.id;
  const campanaDeMesa = mesaFija || campanasDelSistema.find((c) => c.id === ultimaMesa[sistema]) || (campanasDelSistema.length === 1 ? campanasDelSistema[0] : null);
  const elegirMesa = useCallback(
    (id) =>
      setUltimaMesa((previa) => {
        if (previa[sistema] === id) return previa;
        const nueva = { ...previa, [sistema]: id };
        guardarLocal(CLAVE_ULTIMA_MESA, nueva);
        return nueva;
      }),
    [sistema]
  );
  useEffect(() => {
    if (mesaFijaId) elegirMesa(mesaFijaId);
  }, [mesaFijaId, elegirMesa]);
  const opcionesMesa = useMemo(() => {
    const todas = new Map([...misPartidasMaster, ...misPartidasJugador].filter(esCampanaDe(sistema)).map((c) => [c.id, c.nombre]));
    return mesaFijaId || !usuarioId || todas.size < 2 ? [] : [...todas].map(([id, nombre]) => ({ id, nombre }));
  }, [misPartidasMaster, misPartidasJugador, sistema, mesaFijaId, usuarioId]);
  const { id: mesaId, nombre: mesaNombre, master_id: mesaMaster } = campanaDeMesa || {};
  const misFichasEnMesa = personajes.filter((p) => p.partida_id === mesaId);
  // Con qué nombre sale la tirada: el de la ficha abierta o, si se juega con una
  // sola, el de esa. Quien dirige tira como máster.
  const tiraComoFicha = mesaMaster !== usuarioId || comoJugador;
  const mesaFicha = misFichasEnMesa.find((p) => p.id === fichaAbiertaId)?.id || (tiraComoFicha && misFichasEnMesa.length === 1 ? misFichasEnMesa[0].id : null);
  const mesa = useMemo(
    () => (usuarioId && mesaId ? { id: mesaId, nombre: mesaNombre, masterId: mesaMaster, usuarioId, personajeId: mesaFicha } : null),
    [usuarioId, mesaId, mesaNombre, mesaMaster, mesaFicha]
  );
  useEffect(() => conectarMesa({ mesa, opciones: opcionesMesa, elegir: elegirMesa, conSesion: Boolean(usuarioId) }), [mesa, opcionesMesa, elegirMesa, usuarioId, conectarMesa]);

  // Lo que comparte esa campaña: iniciativa, tablón, normas de la casa y jugadores.
  const mesaCampana = useMesaCampana({
    session,
    campana: campanaDeMesa,
    enPantalla: Boolean(campanaDeMesa) && campanaDeMesa.id === partidaDelSistema?.id,
    fichas: personajesPartida,
    recargarFichas: recargarPartida,
    alCambiarCampana: cargarCampanas,
  });
  refMesa.current = mesaCampana;
  useAvisosMesa(mesaCampana, personajes, contarTurno, personajesPartida);
  useAmbienteDeMesa(mesaCampana.ambiente, Boolean(session) || modoLocal);

  // Fichas separadas por sistema: cada modo solo ve las suyas.
  const personajesDnd = personajes.filter(esFichaDe(SISTEMA_DND));
  const hechiceros = personajes.filter(esFichaDe(SISTEMA_JUJUTSU));
  const heroesTM = personajes.filter(esFichaDe(SISTEMA_TIERRA_MEDIA));
  // Sin sesión no hay más jugadores: la mesa son las fichas propias asignadas.
  const fichasDeLaMesa = session
    ? personajesPartida.filter((p) => !mesaCampana.esAjeno(p.propietario_id))
    : personajes.filter((p) => partida && p.partida_id === partida.id);
  const personajesPartidaDnd = fichasDeLaMesa.filter(esFichaDe(SISTEMA_DND));
  const hechicerosPartida = fichasDeLaMesa.filter(esFichaDe(SISTEMA_JUJUTSU));
  const heroesPartidaTM = fichasDeLaMesa.filter(esFichaDe(SISTEMA_TIERRA_MEDIA));

  // Quien llega con un enlace de invitación: primero el modo de esa campaña y,
  // cuando ya se ve la página, la pregunta.
  const [invitacion, setInvitacion] = useState(invitacionPendiente);
  const atenderInvitacion = useRef(null);
  atenderInvitacion.current = async () => {
    if (invitacion.modo !== sistema) {
      cambiarSistema(invitacion.modo);
      return;
    }
    setInvitacion(null);
    olvidarInvitacion();
    const seguro = await confirmar({
      titulo: '¿Unirte a esta campaña?',
      mensaje: `Te han invitado con el código ${invitacion.codigo}.`,
      textoConfirmar: 'Unirme',
      textoCancelar: 'Ahora no',
      peligro: false,
    });
    if (seguro && (await manejarEntrarConCodigo(invitacion.codigo))) {
      setVista('master');
      setSeccionJujutsu({ clave: 'misiones' });
    }
  };
  const invitacionLista = Boolean(invitacion && campanasCargadas && !transicionando);
  useEffect(() => {
    if (invitacionLista) atenderInvitacion.current();
  }, [invitacionLista, sistema]);

  // La guía también se abre con un enlace, y sin cuenta se lee antes de entrar.
  const [guiaPedida, setGuiaPedida] = useState(guiaDelEnlace);
  const [guiaSinCuenta, setGuiaSinCuenta] = useState(false);
  const dentro = Boolean(session) || modoLocal;
  useEffect(() => {
    if (!guiaPedida || loadingAuth) return;
    recordarCapitulo(sistema, guiaPedida.capitulo);
    setGuiaPedida(null);
    if (dentro) {
      setVista('guia');
      setSeccionJujutsu({ clave: 'guia' });
    } else setGuiaSinCuenta(true);
  }, [guiaPedida, loadingAuth, sistema, dentro]);

  const nombreUsuario =
    session?.user?.user_metadata?.display_name ||
    session?.user?.user_metadata?.full_name ||
    session?.user?.user_metadata?.name ||
    session?.user?.email?.replace('@dndmanager.com', '');

  const navegarDnd = (clave) => {
    setCriaturaBuscada('');
    setPestanaPanel('');
    setVista(clave);
    setOrigen('listaPersonajes');
    setPersonajeActivo(null);
    // El DM conserva su partida al volver a su panel; el resto la suelta.
    if (clave !== 'master') setPartida(null);
  };
  const abrirPersonaje = (p) => {
    setPersonajeActivo(p);
    setVista('ficha');
  };
  // La ficha abierta se puede borrar desde otro dispositivo.
  const fichaPerdida = vista === 'ficha' && personajeActivo && !personajes.some((p) => p.id === personajeActivo.id);
  useEffect(() => {
    if (fichaPerdida) setVista(origen);
  }, [fichaPerdida, origen]);
  const crearPersonaje = () => setEligiendoHeroe(true);
  const desdeCampana = (hacer) => (dato) => {
    setOrigen('master');
    hacer(dato);
  };

  // Lo que se puede hacer con las campañas en todos los modos. Jujutsu añade cómo
  // abre y crea sus fichas.
  const accionesCampana = {
    abrir: (campana, { jugando = false } = {}) => {
      setPartida(campana);
      setComoJugador(jugando);
    },
    comoJugador,
    verComoJugador: setComoJugador,
    crear: manejarCrearPartida,
    duplicar: manejarDuplicarPartida,
    entrarConCodigo: manejarEntrarConCodigo,
    eliminar: manejarEliminarPartida,
    abandonar: manejarSalirDePartidaJugador,
    asignar: manejarAsignacionPartida,
    sacar: manejarSacarDeCampana,
    guardarPersonaje: manejarGuardarPersonaje,
    abrirPersonaje: desdeCampana(abrirPersonaje),
    crearPersonaje: desdeCampana(crearPersonaje),
  };

  const ajustes = ajustesAbiertos && (
    <Suspense fallback={null}>
      <Ajustes
        onCerrar={cerrarAjustes}
        session={session}
        nombreUsuario={nombreUsuario}
        personajes={personajes}
        campanas={misPartidasMaster}
        onDescargarTodo={manejarDescargarTodo}
        onRecuperarTodo={manejarRecuperarTodo}
        onCerrarSesion={() => supabase.auth.signOut()}
        onSalirModoLocal={() => setModoLocal(false)}
      />
    </Suspense>
  );

  if (loadingAuth) {
    return (
      <div className="flex min-h-dvh items-center justify-center text-stone-200">
        <TransicionSistema />
        Cargando...
      </div>
    );
  }

  if (!dentro) {
    return (
      <>
        <TransicionSistema />
        {guiaSinCuenta ? (
          <Suspense fallback={null}>
            <Guia key={sistema} onEntrar={() => setGuiaSinCuenta(false)} />
          </Suspense>
        ) : (
          <Login onModoLocal={() => setModoLocal(true)} onVerGuia={() => setGuiaSinCuenta(true)} invitado={Boolean(invitacion)} />
        )}
      </>
    );
  }

  if (sistema === SISTEMA_TIERRA_MEDIA) {
    return (
      <>
        <TransicionSistema />
        <Suspense fallback={<div className="tm-espera"><span className="tm-anillo" aria-hidden="true" /><p role="status">Ensillando los ponis…</p></div>}>
          <AppTierraMedia
            session={session}
            modoLocal={modoLocal}
            onSalirModoLocal={() => setModoLocal(false)}
            usuario={nombreUsuario}
            heroes={heroesTM}
            campanas={campanasJugador}
            campanasDirigidas={campanasDirigidas}
            campanaActiva={partidaDelSistema}
            heroesCampana={heroesPartidaTM}
            mesaCampana={mesaCampana}
            acciones={accionesCampana}
            mando={{ onExpulsarJugador: manejarExpulsarJugador, onGuardarDescripcion: manejarGuardarDescripcion, onGuardarNotas: manejarGuardarNotasPartida, onGuardarBitacora: manejarGuardarBitacora }}
            seccion={seccionJujutsu}
            onAjustarVida={ajustarVida}
            onCrear={manejarCreacionHechicero}
            onGuardar={manejarGuardarPersonaje}
            onDuplicar={manejarDuplicarFicha}
            onEliminar={manejarEliminarPersonaje}
            onVincular={manejarAsignacionPartida}
            onSacar={manejarSacarDeCampana}
            onUnirse={manejarUnirsePartida}
            onSalir={manejarSalirDePartidaJugador}
            onCerrarSesion={() => supabase.auth.signOut()}
            onFichaAbierta={setHechiceroAbiertoId}
            buscador={buscador}
          />
        </Suspense>
        <BandejaDados />
        <VentanaMusica />
        {ajustes}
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
          mesaCampana={mesaCampana}
          acciones={accionesCampana}
          seccion={seccionJujutsu}
          onCrearHechicero={manejarCreacionHechicero}
          onGuardarHechicero={manejarGuardarPersonaje}
          onAjustarVida={ajustarVida}
          onFichaAbierta={setHechiceroAbiertoId}
          onDuplicarHechicero={manejarDuplicarFicha}
          onEliminarHechicero={manejarEliminarPersonaje}
          onAsignarCampana={manejarAsignacionPartida}
          onSacarDeCampana={manejarSacarDeCampana}
          onUnirseCampana={manejarUnirsePartida}
          onSalirCampana={manejarSalirDePartidaJugador}
          onExpulsarJugador={manejarExpulsarJugador}
          onGuardarDescripcion={manejarGuardarDescripcion}
          onGuardarNotasCampana={manejarGuardarNotasPartida}
          onGuardarBitacoraCampana={manejarGuardarBitacora}
          onCerrarSesion={() => supabase.auth.signOut()}
          buscador={buscador}
        />
        </Suspense>
        <BandejaDados />
        <VentanaMusica />
        {ajustes}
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
      <VentanaMusica />
      {ajustes}
      <BuscadorDnd
        abierto={buscador.abierto}
        onCerrar={buscador.cerrar}
        personajes={personajesDnd}
        monstruos={bestiario.todos}
        onNavegar={navegarDnd}
        onAbrirPersonaje={abrirPersonaje}
        dirigidas={campanasDirigidas}
        jugadas={campanasJugador}
        onAbrirCampana={accionesCampana.abrir}
      />

      {vista === 'listaPersonajes' && (
        <div className="px-4 sm:px-6">
          <AvisoGuia onAbrir={() => navegarDnd('guia')} />
        </div>
      )}

      {vista === 'listaPersonajes' && (
        <ListaPersonajes
          personajes={personajesDnd}
          partida={partidaDelSistema}
          misPartidasJugador={campanasJugador}
          misPartidasMaster={campanasDirigidas}
          session={session}
          alSeleccionar={abrirPersonaje}
          onImportar={manejarImportarPersonaje}
          alCrear={crearPersonaje}
          alEliminar={manejarEliminarPersonaje}
          onUnirsePartida={manejarUnirsePartida}
          onAsignarPartida={manejarAsignacionPartida}
          onSacarDePartida={manejarSacarDeCampana}
          onSalirPartidaJugador={manejarSalirDePartidaJugador}
        />
      )}
      
      {eligiendoHeroe && (
        <Suspense fallback={null}>
          <HeroesDnd
            campanaId={partidaDelSistema?.id}
            alGuardar={manejarCreacionPersonaje}
            onPasoAPaso={() => {
              setEligiendoHeroe(false);
              setVista('creadorPersonaje');
            }}
            onCerrar={() => setEligiendoHeroe(false)}
          />
        </Suspense>
      )}

      {vista === 'creadorPersonaje' && (
        <Suspense fallback={null}>
          <CreadorPersonaje
            misPartidasJugador={campanasJugador}
            partidaActual={partidaDelSistema}
            alGuardar={manejarCreacionPersonaje}
            alCancelar={() => setVista(origen)}
          />
        </Suspense>
      )}

      {vista === 'ficha' && personajeActivo && (
        <FichaPersonaje 
          key={personajeActivo.id}
          personajeInicial={personajes.find((p) => p.id === personajeActivo.id) || personajeActivo}
          onGuardar={manejarGuardarPersonaje} 
          onDuplicar={manejarDuplicarFicha}
          onVolver={() => setVista(origen)}
        />
      )}

      {vista === 'master' && (
        <div className="mx-auto max-w-6xl space-y-4 p-4 sm:p-6">
          {!partidaDelSistema && (
            <header>
              <h1 className="font-cinzel text-2xl font-bold text-sangre-100 sm:text-3xl">Campañas</h1>
              <p className="mt-1 text-stone-400">Dirige las tuyas o entra en las de otra persona.</p>
            </header>
          )}
          <ZonaCampanas
            campana={partidaDelSistema}
            mesa={mesaCampana}
            sistema={SISTEMA_DND}
            dirigidas={campanasDirigidas}
            jugadas={campanasJugador}
            personajes={personajesDnd}
            fichas={personajesPartidaDnd}
            resumir={resumenPersonaje}
            palabra="personaje"
            ejemplo="La mina perdida"
            conSesion={Boolean(session)}
            acciones={accionesCampana}
          >
            {partidaDelSistema && (
              <PanelMaster
                key={partidaDelSistema.id}
                partida={partidaDelSistema}
                empezarEn={pestanaPanel || 'mesa'}
                bestiario={bestiario}
                personajes={personajesPartidaDnd}
                mesaCampana={mesaCampana}
                onExpulsarPersonaje={(id) => manejarAsignacionPartida(id, null)}
                onExpulsarJugador={manejarExpulsarJugador}
                onGuardarDescripcion={manejarGuardarDescripcion}
                onGuardarNotas={manejarGuardarNotasPartida}
                onGuardarBitacora={manejarGuardarBitacora}
                onAjustarVida={ajustarVida}
              />
            )}
          </ZonaCampanas>
        </div>
      )}

      {vista === 'normas' && (
        <Suspense fallback={<p className="p-8 text-center text-stone-400">Abriendo el reglamento…</p>}>
          <Normas
            bestiario={bestiario}
            onVerCriatura={(criatura) => {
              navegarDnd('bestiario');
              setCriaturaBuscada(criatura.nombre);
            }}
          />
        </Suspense>
      )}

      {vista === 'guia' && (
        <Suspense fallback={null}>
          <Guia onIr={navegarDnd} />
        </Suspense>
      )}

      {vista === 'bestiario' && (
        <div className="mx-auto max-w-7xl p-4 sm:p-6">
          <Suspense fallback={<p className="p-8 text-center text-stone-400">Abriendo la Bichopedia…</p>}>
            <ZonaBestiario
              key={criaturaBuscada}
              bestiario={bestiario}
              buscada={criaturaBuscada}
              campanas={campanasDirigidas}
              onLlevar={llevarBicho}
              onAbrirCampana={(campana, pestana) => {
                navegarDnd('master');
                setPestanaPanel(pestana);
                accionesCampana.abrir(misPartidasMaster.find((c) => c.id === campana.id));
              }}
              onCrearCampana={() => navegarDnd('master')}
            />
          </Suspense>
        </div>
      )}
    </div>
  );
}
