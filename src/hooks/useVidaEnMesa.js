import { useCallback, useEffect, useRef } from 'react';
import { supabase } from '../supabaseClient.js';
import { useAvisos } from '../contexto/ContextoAvisos.jsx';
import { ajustesPendientes, crearAjuste, crearTurno } from '../dominio/ajustesMesa.js';
import { rehidratarFicha } from '../dominio/rehidratar.js';
import { conAjustes } from '../dominio/vidaFicha.js';
import { avisosDeFin, hayTurnos, pasarTurno } from '../motor/efectos.js';
import { cdConcentracion } from '../motor/estadoCombate.js';
import { avisarMesa, escucharMesa } from '../servicios/canalMesa.js';

// Lo que quien dirige necesita ver cambiar al momento. No se pide la ficha
// entera porque lleva el retrato dentro y pesa mucho.
const CAMPOS_VIVOS = [
  ...['nombre', 'clase', 'subclase', 'clase_jjk', 'grado', 'nivel', 'caracteristicas', 'clase_armadura'],
  ...['puntos_vida', 'condiciones', 'ajustes_mesa', 'salvaciones_muerte', 'concentracion', 'energia_maldita', 'asistencia', 'tecnica_compartida'],
  'avatar_foco', 'avatar_fecha', 'voto', 'ofrece', 'recogidos',
  // Tierra Media: de aquí salen la Comunidad y lo que ve quien dirige.
  ...['sistema', 'vocacion', 'senda', 'cultura', 'subcultura', 'virtudes', 'equipo', 'sombra', 'comunidad'],
];
const SELECCION_VIVA = ['id', ...CAMPOS_VIVOS.map((c) => `${c}:datos_ficha->${c}`)].join(',');
const INTENTOS = 5;

const TEXTOS = {
  danio: (n) => ['aviso', `El máster te ha hecho ${n} de daño.`],
  cura: (n) => ['exito', `El máster te ha curado ${n} puntos de vida.`],
  fijar: (n) => ['info', `El máster ha dejado tu vida en ${n}.`],
};

// Escribe el ajuste sobre la versión más reciente de la ficha. Si el jugador
// guarda en ese mismo instante, la condición sobre `actualizado_en` falla y se
// repite con lo nuevo, de forma que no se pisa ningún cambio suyo.
async function escribirAjuste(id, ajuste) {
  for (let i = 0; i < INTENTOS; i += 1) {
    const { data, error } = await supabase.from('personajes').select('datos_ficha, actualizado_en, partida_id').eq('id', id).single();
    if (error) throw error;
    const previa = rehidratarFicha(data.datos_ficha);
    const completa = conAjustes(previa, [ajuste]);
    if (completa === previa) return; // ya lo había puesto otro dispositivo
    const { data: escritas, error: fallo } = await supabase
      .from('personajes')
      .update({ datos_ficha: completa })
      .eq('id', id)
      .eq('actualizado_en', data.actualizado_en)
      .select('id');
    if (fallo) throw fallo;
    if (escritas.length) {
      avisarMesa(data.partida_id, 'ficha', id);
      return;
    }
  }
  throw new Error('La ficha está cambiando demasiado deprisa. Vuelve a intentarlo.');
}

const soloVivos = (fila) => Object.fromEntries(CAMPOS_VIVOS.filter((c) => fila[c] !== null && fila[c] !== undefined).map((c) => [c, fila[c]]));

// Une la vida de la iniciativa con la de las fichas, en los dos sentidos: el
// daño del máster baja a la ficha del jugador y lo que el jugador se apunta
// sube a la mesa. `campanas` son las que hay que escuchar.
export function useVidaEnMesa({ session, partida, campanas, personajes, setPersonajes, personajesPartida, setPersonajesPartida, recargarPartida, alSerExpulsado, alCambiarCampana }) {
  const { avisar } = useAvisos();
  const colas = useRef(new Map());
  const notificados = useRef(new Set());
  const vivo = useRef({});
  vivo.current = { personajes, personajesPartida, partidaId: partida?.id, recargarPartida, alSerExpulsado, alCambiarCampana };

  // Ajustes que han llegado para una ficha propia.
  const recibirAjustes = useCallback(
    (id, ajustes) => {
      const ficha = vivo.current.personajes.find((p) => p.id === id);
      const nuevos = ficha ? ajustesPendientes(ficha, ajustes) : [];
      if (!nuevos.length) return;
      setPersonajes((previos) => previos.map((p) => (p.id === id ? conAjustes(p, nuevos) : p)));
      nuevos.forEach((a) => {
        if (a.tipo === 'turno' || notificados.current.has(a.id)) return;
        notificados.current.add(a.id);
        const [tono, texto] = (TEXTOS[a.tipo] || TEXTOS.fijar)(a.cantidad);
        const concentrado = a.tipo === 'danio' && a.cantidad > 0 && ficha.concentracion;
        const extra = concentrado ? ` Estabas concentrado en ${ficha.concentracion}: salvación de Constitución, CD ${cdConcentracion(a.cantidad)}.` : '';
        avisar[tono](texto + extra, { titulo: ficha.nombre, duracion: concentrado ? 12000 : undefined });
      });
    },
    [avisar, setPersonajes]
  );

  // Pone al día una ficha concreta, sea propia o de la mesa que se dirige.
  const refrescar = useCallback(
    async (ids) => {
      const { personajes: propias, personajesPartida: dirigidas } = vivo.current;
      const conocidas = ids.filter((id) => propias.some((p) => p.id === id) || dirigidas.some((p) => p.id === id));
      if (conocidas.length < ids.length) vivo.current.recargarPartida?.();
      if (!conocidas.length) return;
      const { data } = await supabase.from('personajes').select(SELECCION_VIVA).in('id', conocidas);
      // La técnica y la foto pesan: una se trae si se comparte con la mesa y la otra
      // si ha cambiado.
      const enMesa = (data || []).map((f) => [f, dirigidas.find((p) => p.id === f.id)]).filter(([, p]) => p);
      const traer = async (campo, ids) => (ids.length ? (await supabase.from('personajes').select(`id, ${campo}:datos_ficha->${campo}`).in('id', ids)).data : null);
      const [tecnicas, fotos] = await Promise.all([
        traer('tecnica_innata', enMesa.filter(([f]) => f.tecnica_compartida).map(([f]) => f.id)),
        traer('avatar', enMesa.filter(([f, p]) => f.avatar_fecha && f.avatar_fecha !== p.avatar_fecha).map(([f]) => f.id)),
      ]);
      (data || []).forEach((fila) => {
        const tecnica = tecnicas?.find((t) => t.id === fila.id)?.tecnica_innata;
        const foto = fotos?.find((f) => f.id === fila.id);
        const vivos = { ...soloVivos(fila), avatar_foco: fila.avatar_foco ?? null, ...(tecnica && { tecnica_innata: tecnica }), ...(foto && { avatar: foto.avatar }) };
        // Si la foto no ha llegado, su fecha tampoco se apunta: se pedirá otra vez.
        if (!foto) delete vivos.avatar_fecha;
        recibirAjustes(fila.id, fila.ajustes_mesa);
        // Mientras quede un golpe por escribir, la mesa ya enseña lo correcto.
        if (colas.current.has(fila.id)) return;
        setPersonajesPartida((previos) => previos.map((p) => (p.id === fila.id ? { ...p, ...vivos } : p)));
      });
    },
    [recibirAjustes, setPersonajesPartida]
  );

  // Alguien ha salido de la mesa. Si es una ficha propia, la ha sacado quien dirige.
  const alSalir = useCallback(
    async (idCampana, id) => {
      if (idCampana === vivo.current.partidaId) vivo.current.recargarPartida?.();
      const ficha = vivo.current.personajes.find((p) => p.id === id && p.partida_id === idCampana);
      if (!ficha) return;
      const { data } = await supabase.from('personajes').select('partida_id').eq('id', id).maybeSingle();
      if (!data || data.partida_id) return;
      setPersonajes((previos) => previos.map((p) => (p.id === id ? { ...p, partida_id: null } : p)));
      avisar.aviso(`${ficha.nombre || 'Tu personaje'} ya no está en la campaña: el máster ha sacado su ficha.`);
    },
    [avisar, setPersonajes]
  );

  const usuarioId = session?.user?.id;
  const idsCampanas = session ? [...new Set(campanas.map((c) => c.id))].sort().join(' ') : '';
  useEffect(() => {
    if (!idsCampanas) return undefined;
    const propiasEnMesa = () => vivo.current.personajes.filter((p) => p.partida_id).map((p) => p.id);
    const bajas = idsCampanas.split(' ').map((id) =>
      escucharMesa(id, (aviso) => {
        if (aviso.tipo === 'ficha') refrescar([aviso.id]);
        if (aviso.tipo === 'salida') alSalir(id, aviso.id);
        // De la que está abierta ya se encarga `useMesaCampana`.
        if (aviso.tipo === 'campana' && id !== vivo.current.partidaId) vivo.current.alCambiarCampana?.();
        if (aviso.tipo === 'expulsion' && aviso.id === usuarioId) vivo.current.alSerExpulsado?.(id);
        if (aviso.tipo === 'conexion') {
          if (id === vivo.current.partidaId) vivo.current.recargarPartida?.();
          const propias = vivo.current.personajes.filter((p) => p.partida_id === id).map((p) => p.id);
          if (propias.length) refrescar(propias);
          // Quien dirige se entera de quién ha entrado y de que su ficha ya está.
          avisarMesa(id, 'miembro', usuarioId);
          propias.forEach((propia) => avisarMesa(id, 'ficha', propia));
        }
      })
    );
    // El móvil corta la conexión con la pantalla apagada: al volver se repasa.
    const alVolver = () => {
      const propias = propiasEnMesa();
      if (document.visibilityState === 'visible' && propias.length) refrescar(propias);
    };
    document.addEventListener('visibilitychange', alVolver);
    return () => {
      bajas.forEach((baja) => baja());
      document.removeEventListener('visibilitychange', alVolver);
    };
  }, [idsCampanas, usuarioId, refrescar, alSalir]);

  // Se ve al instante y se escribe en orden, un cambio detrás de otro.
  const ajustar = useCallback(
    (id, ajuste, siFalla) => {
      const aplicar = (previos) => (previos.some((p) => p.id === id) ? previos.map((p) => (p.id === id ? conAjustes(p, [ajuste]) : p)) : previos);
      setPersonajes(aplicar);
      if (!session) return;
      setPersonajesPartida(aplicar);

      const anterior = colas.current.get(id) || Promise.resolve();
      const turno = anterior
        .then(() => escribirAjuste(id, ajuste))
        .catch((error) => {
          console.error('Error al ajustar la ficha:', error);
          avisar.error(error.message, { titulo: siFalla });
        })
        .then(() => {
          if (colas.current.get(id) !== turno) return;
          colas.current.delete(id);
          refrescar([id]);
        });
      colas.current.set(id, turno);
    },
    [session, setPersonajes, setPersonajesPartida, avisar, refrescar]
  );

  // Daño, cura o cifra exacta desde la iniciativa.
  const ajustarVida = useCallback((id, tipo, cantidad) => ajustar(id, crearAjuste(tipo, cantidad), 'El cambio de vida no se ha guardado'), [ajustar]);

  // Le toca a una ficha propia: baja un turno lo que tenga en marcha. `clave` dice
  // qué turno es, para no contarlo dos veces.
  const contarTurno = useCallback(
    (id, clave) => {
      const ficha = vivo.current.personajes.find((p) => p.id === id);
      const ajuste = crearTurno(clave);
      if (!ficha || !hayTurnos(ficha) || !ajustesPendientes(ficha, [ajuste]).length) return;
      avisosDeFin(pasarTurno(ficha)).forEach(([texto, titulo]) => avisar.aviso(texto, { titulo }));
      ajustar(id, ajuste, 'El turno no se ha contado en la ficha');
    },
    [ajustar, avisar]
  );

  return { ajustarVida, recibirAjustes, contarTurno };
}
