import { useCallback, useMemo, useState } from 'react';
import { aplicarSubidaNivel } from '../../motor/index.js';
import { recalcularHechicero, gastarEnergia, recuperarEnergia } from '../motor/hechicero.js';
import { SISTEMA_JUJUTSU } from '../../dominio/sistemas.js';
import { claseDe, razaDe, usosTrasDescanso } from '../motor/propias.js';

// Ficha de hechicero en blanco. Comparte con la ficha de D&D la forma de los
// campos heredados de 5e (caracteristicas, puntos_vida, competencias...) para
// poder reutilizar el motor común, y añade los bloques propios de Jujutsu.
export function crearHechiceroPorDefecto() {
  return {
    sistema: SISTEMA_JUJUTSU,

    nombre: '',
    avatar: null,
    raza_jjk: 'human',
    subraza_jjk: '',
    clase_jjk: 'warrior',
    trasfondo_jjk: '',
    // Lo inventado por el jugador cuando la clave de arriba es 'propia'.
    raza_propia: null,
    clase_propia: null,
    trasfondo_propio: null,
    mentalidad: '',
    restriccion_celestial: 'ninguna',
    grado: 'grado-4',
    afiliacion: '',

    // Espejo legible de raza/clase para las columnas obligatorias de `personajes`.
    raza: 'Humano',
    clase: 'Guerrero',
    dado_golpe_personalizado: 10,

    nivel: 1,
    puntos_experiencia: 0,
    // 'hito' o 'experiencia': las dos vías de subida que describe el documento.
    via_progresion: 'hito',
    // Seguimiento de los requisitos de ascenso de grado (claves de REQUISITOS_ASCENSO).
    ascenso_grado: { requisitos: [], notas: '' },

    caracteristicas: {
      fue: { base: 10, anulacion: null },
      des: { base: 10, anulacion: null },
      con: { base: 10, anulacion: null },
      int: { base: 10, anulacion: null },
      sab: { base: 10, anulacion: null },
      car: { base: 10, anulacion: null },
      em: { base: 10, anulacion: null },
    },

    energia_maldita: {
      actual: null,
      temporal: 0,
      // 'propia' usa la puntuación de EM; 'sab' o 'car' la vinculan a esa característica.
      caracteristica_vinculada: 'propia',
      manipulacion: 'basica',
      forzar_sin_em: false,
      anulacion: { activada: false, valor: null },
      anulacion_cd: { activada: false, valor: null },
      anulacion_puntuacion: { activada: false, valor: null },
    },

    puntos_vida: {
      modo_subida: 'fijo',
      por_nivel: [],
      anulacion: { activada: false, valor: null },
      actual: null,
      temporales: 0,
    },
    clase_armadura: { anulacion: { activada: false, valor: null } },
    bono_competencia: { anulacion: { activada: false, valor: null } },
    percepcion_pasiva: { anulacion: { activada: false, valor: null } },
    competencias_salvacion: [],
    competencias_habilidad: { competente: [], pericia: [] },

    tecnica_innata: null,
    tecnicas: [],
    // Usos gastados de cada rasgo limitado, por su identificador.
    usos_rasgos: {},
    tecnica_inversa: { desbloqueada: false, reserva: null, reversion: '' },
    avances: { total: 0, flashes_negros: 0, zona_activa: false, zona_cargas: 0 },
    ataques: [],

    dominio: {
      desbloqueado: false,
      nombre: '',
      descripcion: '',
      efectos: '',
      requisitos: '',
      refinamiento: 0,
      coste_em: null,
      letal: true,
      activo: false,
      puntos_golpe_actual: null,
      registro: [],
    },

    votos_vinculantes: [],
    herramientas: [],
    shikigami: [],
    equipo: [],
    rasgos: [],

    historia: '',
    notas: '',
    condiciones: [],
  };
}

// Normaliza una ficha guardada contra la plantilla actual sin perder datos:
// se usa al cargar desde Supabase o localStorage para tolerar fichas antiguas.
export function normalizarHechicero(ficha) {
  const base = crearHechiceroPorDefecto();
  if (!ficha) return base;

  const caracteristicas = { ...base.caracteristicas };
  for (const clave of Object.keys(base.caracteristicas)) {
    const valor = ficha.caracteristicas?.[clave];
    if (typeof valor === 'number') caracteristicas[clave] = { base: valor, anulacion: null };
    else if (valor?.base !== undefined) caracteristicas[clave] = valor;
  }

  // Se vuelve a sincronizar el espejo al cargar para que las fichas guardadas
  // antes de traducir el catálogo muestren la raza y la clase en español.
  return sincronizarEspejo({
    ...base,
    ...ficha,
    sistema: SISTEMA_JUJUTSU,
    caracteristicas,
    energia_maldita: { ...base.energia_maldita, ...(ficha.energia_maldita || {}) },
    puntos_vida: { ...base.puntos_vida, ...(ficha.puntos_vida || {}) },
    tecnica_inversa: { ...base.tecnica_inversa, ...(ficha.tecnica_inversa || {}) },
    avances: { ...base.avances, ...(ficha.avances || {}) },
    ascenso_grado: { ...base.ascenso_grado, ...(ficha.ascenso_grado || {}) },
    dominio: { ...base.dominio, ...(ficha.dominio || {}) },
    competencias_habilidad: { ...base.competencias_habilidad, ...(ficha.competencias_habilidad || {}) },
    votos_vinculantes: ficha.votos_vinculantes || [],
    herramientas: ficha.herramientas || [],
    shikigami: ficha.shikigami || [],
    tecnicas: ficha.tecnicas || [],
    equipo: ficha.equipo || [],
    rasgos: ficha.rasgos || [],
    usos_rasgos: ficha.usos_rasgos || {},
  });
}

// Mantiene sincronizados los campos espejo que consumen las columnas de la
// tabla `personajes` (que son obligatorias y de texto plano).
export function sincronizarEspejo(hechicero) {
  const clase = claseDe(hechicero);
  const raza = razaDe(hechicero);
  const subraza = raza?.subrazas?.find((s) => s.clave === hechicero.subraza_jjk);

  return {
    ...hechicero,
    raza: subraza ? `${raza.etiqueta} (${subraza.etiqueta})` : raza?.etiqueta || 'Humano',
    clase: clase?.etiqueta || 'Guerrero',
    dado_golpe_personalizado: clase?.dadoGolpe ?? hechicero.dado_golpe_personalizado ?? 8,
  };
}

// Asigna `valor` en `objeto` siguiendo una ruta tipo "dominio.refinamiento",
// devolviendo un objeto nuevo en cada nivel del camino.
function establecerEnRuta(objeto, ruta, valor) {
  const [primeraClave, ...resto] = ruta.split('.');
  if (resto.length === 0) return { ...objeto, [primeraClave]: valor };
  return {
    ...objeto,
    [primeraClave]: establecerEnRuta(objeto[primeraClave] ?? {}, resto.join('.'), valor),
  };
}

export function useFichaHechicero(hechiceroInicial) {
  const [hechicero, setHechicero] = useState(() => normalizarHechicero(hechiceroInicial));

  const derivado = useMemo(() => recalcularHechicero(hechicero), [hechicero]);

  const actualizarCampo = useCallback((ruta, valor) => {
    setHechicero((anterior) => {
      const siguiente = establecerEnRuta(anterior, ruta, valor);
      // Raza y clase cambian los campos espejo y el dado de golpe.
      return /^(clase|raza|subraza)_/.test(ruta)
        ? sincronizarEspejo(siguiente)
        : siguiente;
    });
  }, []);

  const alternarAnulacion = useCallback((ruta, activada, valor) => {
    setHechicero((anterior) => establecerEnRuta(anterior, `${ruta}.anulacion`, { activada, valor: valor ?? null }));
  }, []);

  // --- Energía Maldita -------------------------------------------------------

  const gastarEM = useCallback((coste) => {
    let resultado = { suficiente: false };
    setHechicero((anterior) => {
      const { maximo } = recalcularHechicero(anterior).energiaMaldita;
      const actual = anterior.energia_maldita.actual ?? maximo;
      resultado = gastarEnergia({ ...anterior.energia_maldita, actual }, coste);
      if (!resultado.suficiente) return anterior;
      return {
        ...anterior,
        energia_maldita: { ...anterior.energia_maldita, actual: resultado.actual, temporal: resultado.temporal },
      };
    });
    return resultado;
  }, []);

  const recuperarEM = useCallback((cantidad) => {
    setHechicero((anterior) => {
      const { maximo } = recalcularHechicero(anterior).energiaMaldita;
      const actual = anterior.energia_maldita.actual ?? maximo;
      return {
        ...anterior,
        energia_maldita: {
          ...anterior.energia_maldita,
          actual: recuperarEnergia({ actual }, cantidad, maximo),
        },
      };
    });
  }, []);

  // --- Progresión ------------------------------------------------------------

  // Sube un nivel registrando los puntos de golpe ganados, igual que la ficha de
  // D&D: el motor común guarda la entrada en `puntos_vida.por_nivel`.
  const subirNivel = useCallback((entradaVida) => {
    setHechicero((anterior) => {
      if (anterior.nivel >= 20) return anterior;
      const nuevoNivel = anterior.nivel + 1;
      return aplicarSubidaNivel(anterior, {
        nuevoNivel,
        entradaVida: entradaVida || { modo: anterior.puntos_vida?.modo_subida || 'fijo' },
      }).personaje;
    });
  }, []);

  const bajarNivel = useCallback(() => {
    setHechicero((anterior) => {
      if (anterior.nivel <= 1) return anterior;
      return aplicarSubidaNivel(anterior, { nuevoNivel: anterior.nivel - 1 }).personaje;
    });
  }, []);

  // Marca o desmarca uno de los requisitos de ascenso de grado.
  const alternarRequisitoAscenso = useCallback((clave) => {
    setHechicero((anterior) => {
      const actuales = anterior.ascenso_grado?.requisitos || [];
      const siguiente = actuales.includes(clave)
        ? actuales.filter((c) => c !== clave)
        : [...actuales, clave];
      return { ...anterior, ascenso_grado: { ...anterior.ascenso_grado, requisitos: siguiente } };
    });
  }, []);

  // Asciende de grado y reinicia el seguimiento de requisitos.
  const ascenderGrado = useCallback((nuevoGrado) => {
    setHechicero((anterior) => ({
      ...anterior,
      grado: nuevoGrado,
      ascenso_grado: { ...anterior.ascenso_grado, requisitos: [] },
    }));
  }, []);

  const restaurarEM = useCallback(() => {
    setHechicero((anterior) => ({
      ...anterior,
      energia_maldita: { ...anterior.energia_maldita, actual: null, temporal: 0 },
    }));
  }, []);

  // Un descanso devuelve los usos de los rasgos y, si es largo, toda la EM.
  const descansar = useCallback((largo) => {
    setHechicero((anterior) => ({
      ...anterior,
      usos_rasgos: usosTrasDescanso(anterior, largo),
      ...(largo ? { energia_maldita: { ...anterior.energia_maldita, actual: null, temporal: 0 } } : {}),
    }));
  }, []);

  // Usar un rasgo gasta su EM y, si los tiene contados, uno de sus usos.
  const usarRasgo = useCallback((id, coste) => {
    setHechicero((anterior) => {
      const { maximo } = recalcularHechicero(anterior).energiaMaldita;
      const actual = anterior.energia_maldita.actual ?? maximo;
      const gasto = coste ? gastarEnergia({ ...anterior.energia_maldita, actual }, coste) : null;
      if (gasto && !gasto.suficiente) return anterior;
      return {
        ...anterior,
        ...(gasto ? { energia_maldita: { ...anterior.energia_maldita, actual: gasto.actual, temporal: gasto.temporal } } : {}),
        ...(id ? { usos_rasgos: { ...anterior.usos_rasgos, [id]: (anterior.usos_rasgos?.[id] || 0) + 1 } } : {}),
      };
    });
  }, []);

  // --- Expansión de Dominio --------------------------------------------------

  // Activar el dominio gasta su coste de energía maldita y lo marca como activo.
  const activarDominio = useCallback(() => {
    let resultado = { activado: false, coste: 0 };
    setHechicero((anterior) => {
      const derivadoActual = recalcularHechicero(anterior);
      const { dominio, energiaMaldita } = derivadoActual;
      if (!dominio.desbloqueado || dominio.activo) return anterior;

      const actual = anterior.energia_maldita.actual ?? energiaMaldita.maximo;
      const gasto = gastarEnergia({ ...anterior.energia_maldita, actual }, dominio.costeEM);
      if (!gasto.suficiente) {
        resultado = { activado: false, coste: dominio.costeEM, motivo: 'sin-energia' };
        return anterior;
      }

      resultado = { activado: true, coste: dominio.costeEM };
      return {
        ...anterior,
        energia_maldita: { ...anterior.energia_maldita, actual: gasto.actual, temporal: gasto.temporal },
        dominio: {
          ...anterior.dominio,
          activo: true,
          puntos_golpe_actual: dominio.puntosGolpe.maximo,
          registro: [
            { fecha: new Date().toISOString(), coste: dominio.costeEM, refinamiento: dominio.refinamiento },
            ...(anterior.dominio.registro || []),
          ].slice(0, 10),
        },
      };
    });
    return resultado;
  }, []);

  // Cerrar el dominio provoca el Burnout de técnica descrito en las reglas.
  const cerrarDominio = useCallback(() => {
    setHechicero((anterior) => {
      if (!anterior.dominio.activo) return anterior;
      const beneficios = recalcularHechicero(anterior).dominio.beneficios.map((b) => b.puntos);
      const nivelesAgotamiento = beneficios.includes(700) ? 1 : 2;
      return {
        ...anterior,
        dominio: { ...anterior.dominio, activo: false, puntos_golpe_actual: null },
        burnout: { activo: true, niveles_agotamiento: nivelesAgotamiento, desde: new Date().toISOString() },
      };
    });
  }, []);

  const limpiarBurnout = useCallback(() => {
    setHechicero((anterior) => ({ ...anterior, burnout: { activo: false, niveles_agotamiento: 0 } }));
  }, []);

  // --- Colecciones (votos, herramientas, técnicas, shikigami) ----------------

  const agregarA = useCallback((coleccion, elemento) => {
    setHechicero((anterior) => ({
      ...anterior,
      [coleccion]: [...(anterior[coleccion] || []), { id: crypto.randomUUID(), ...elemento }],
    }));
  }, []);

  const actualizarEn = useCallback((coleccion, id, cambios) => {
    setHechicero((anterior) => ({
      ...anterior,
      [coleccion]: (anterior[coleccion] || []).map((e) => (e.id === id ? { ...e, ...cambios } : e)),
    }));
  }, []);

  const eliminarDe = useCallback((coleccion, id) => {
    setHechicero((anterior) => ({
      ...anterior,
      [coleccion]: (anterior[coleccion] || []).filter((e) => e.id !== id),
    }));
  }, []);

  return {
    hechicero,
    setHechicero,
    derivado,
    actualizarCampo,
    alternarAnulacion,
    gastarEM,
    recuperarEM,
    restaurarEM,
    descansar,
    usarRasgo,
    subirNivel,
    bajarNivel,
    alternarRequisitoAscenso,
    ascenderGrado,
    activarDominio,
    cerrarDominio,
    limpiarBurnout,
    agregarA,
    actualizarEn,
    eliminarDe,
  };
}
