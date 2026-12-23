import { CLASES_JJK, CLASE_POR_CLAVE, MENTALIDADES_JJK, RAZA_POR_CLAVE, RESTRICCIONES_CELESTIALES } from '../../datos/jujutsu/creacion.js';
import { APELLIDOS_JJK, CLASES_HEROE_JJK, HABILIDADES_TRASFONDO_JJK, NOMBRES_JJK, RAZAS_HEROE_JJK } from '../../datos/jujutsu/heroes.js';
import { TECNICAS_INNATAS } from '../../datos/jujutsu/tecnicasInnatas.js';
import { HABILIDADES_INFO } from '../../datos/datosCreacion.js';
import { objetosIniciales, tirarCaracteristicas, uno, varios } from '../../dominio/heroes.js';
import { ARREGLO_ESTANDAR } from '../../motor/datos/tablasSRD.js';

// Hechiceros de nivel 1 completos, ya hechos o al azar. Un `plan` dice qué se ha
// elegido y `montarHechicero` saca de él la ficha.

const FISICAS = ['fue', 'des', 'con'];
export const sinEnergia = (clase) => Boolean(CLASE_POR_CLAVE[clase]?.sinEnergiaMaldita);

function caracteristicasDe({ subraza, clase, valores = ARREGLO_ESTANDAR, em }) {
  const { orden, aumentos = {} } = CLASES_HEROE_JJK[clase];
  const { mejores = [], resto = 0, fisicas, em: deRaza = 0 } = RAZAS_HEROE_JJK[subraza];
  const mejorFisica = orden.find((c) => FISICAS.includes(c));
  const deSubraza = (c) => (fisicas ? (FISICAS.includes(c) ? (c === mejorFisica ? 2 : 1) : 0) : (mejores[orden.indexOf(c)] ?? resto));
  // Nadie pasa de 20, salvo la Restricción Celestial, que llega a 25.
  const tope = sinEnergia(clase) ? 25 : 20;
  const puntos = Object.fromEntries(orden.map((c, i) => [c, Math.min(tope, valores[i] + deSubraza(c) + (aumentos[c] || 0))]));
  puntos.em = sinEnergia(clase) ? 0 : Math.min(20, em + deRaza + (fisicas ? 0 : resto));
  return Object.fromEntries(Object.entries(puntos).map(([c, base]) => [c, { base, anulacion: null }]));
}

// Los objetos del catálogo, con los campos del inventario de Jujutsu.
function equipoDe(nombres, nuevoId) {
  const objetos = objetosIniciales(nombres, nuevoId);
  const arma = objetos.find((o) => o.tipo === 'Arma');
  return objetos.map((o) => ({
    id: o.id_instancia,
    nombre: o.nombre,
    tipo: ['Arma', 'Armadura'].includes(o.tipo) ? o.tipo : 'Objeto',
    subtipo: o.subtipo || '',
    cantidad: o.cantidad,
    ca_base: o.ca_base || '',
    equipado: o === arma || o.tipo === 'Armadura',
    notas: [o.daño, o.propiedades !== '—' && o.propiedades, o.descripcion].filter(Boolean).join('. '),
  }));
}

// Un ataque por arma, más el golpe sin armas (1 + Fuerza, como en las normas de 5e).
function ataquesDe(nombres, caracteristicas, nuevoId) {
  const mejorDes = caracteristicas.des.base > caracteristicas.fue.base;
  return objetosIniciales(nombres, nuevoId)
    .filter((o) => o.tipo === 'Arma')
    .map((o) => ({
      id: nuevoId(),
      nombre: o.nombre,
      caracteristica: /sutil/i.test(o.propiedades) && mejorDes ? 'des' : 'fue',
      competente: true,
      danio: o.daño.match(/\d+d\d+/)[0],
      alcance: /distancia/i.test(o.subtipo) ? 'distancia' : 'cuerpo',
      bono: 0,
    }));
}

export function montarHechicero(plan, nuevoId = () => crypto.randomUUID()) {
  const clase = CLASES_HEROE_JJK[plan.clase];
  const subraza = RAZAS_HEROE_JJK[plan.subraza];
  const sinEM = sinEnergia(plan.clase);
  const caracteristicas = caracteristicasDe(plan);
  const competente = [...new Set([...HABILIDADES_TRASFONDO_JJK[plan.trasfondo], ...(subraza.habilidad ? [subraza.habilidad] : []), ...plan.habilidades, ...(plan.habilidadesLibres || [])])];
  return {
    nombre: plan.nombre,
    raza_jjk: subraza.raza,
    subraza_jjk: plan.subraza,
    clase_jjk: plan.clase,
    trasfondo_jjk: plan.trasfondo,
    mentalidad: plan.mentalidad,
    restriccion_celestial: sinEM ? RESTRICCIONES_CELESTIALES.find((r) => r.sinEnergiaMaldita).clave : 'ninguna',
    caracteristicas,
    puntos_vida: { modo_subida: 'fijo', por_nivel: [], anulacion: { activada: false, valor: null }, actual: null, temporales: 0, extra_por_nivel: subraza.vidaPorNivel || 0 },
    competencias_salvacion: CLASE_POR_CLAVE[plan.clase].salvaciones,
    competencias_habilidad: { competente, pericia: [] },
    tecnica_innata: sinEM ? null : TECNICAS_INNATAS.find((t) => t.clave === plan.tecnica) || null,
    equipo: equipoDe(clase.equipo, nuevoId),
    ataques: ataquesDe(clase.equipo, caracteristicas, nuevoId),
    historia: plan.texto || '',
  };
}

export function planHechiceroAlAzar({ raza, clase, tirarDados = false, azar = Math.random } = {}) {
  const c = clase || uno(CLASES_JJK, azar).clave;
  const subrazas = Object.keys(RAZAS_HEROE_JJK).filter((s) => !raza || RAZAS_HEROE_JJK[s].raza === raza);
  const subraza = uno(subrazas, azar);
  const trasfondo = uno(Object.keys(HABILIDADES_TRASFONDO_JJK), azar);
  const yaTiene = new Set([...HABILIDADES_TRASFONDO_JJK[trasfondo], RAZAS_HEROE_JJK[subraza].habilidad]);
  const habilidades = varios(CLASES_HEROE_JJK[c].habilidades.filter((h) => !yaTiene.has(h)), 2, azar);
  habilidades.forEach((h) => yaTiene.add(h));
  return {
    subraza,
    clase: c,
    trasfondo,
    nombre: `${uno(NOMBRES_JJK, azar)} ${uno(APELLIDOS_JJK, azar)}`,
    mentalidad: uno(MENTALIDADES_JJK, azar).clave,
    tecnica: sinEnergia(c) ? null : uno(TECNICAS_INNATAS, azar).clave,
    valores: tirarDados ? tirarCaracteristicas(6, azar) : ARREGLO_ESTANDAR,
    em: tirarCaracteristicas(1, azar)[0],
    habilidades,
    habilidadesLibres: varios(HABILIDADES_INFO.map((h) => h.clave).filter((h) => !yaTiene.has(h)), RAZAS_HEROE_JJK[subraza].habilidadesLibres || 0, azar),
  };
}

export const nombreDeOrigen = (subraza) => {
  const raza = RAZA_POR_CLAVE[RAZAS_HEROE_JJK[subraza].raza];
  return raza.subrazas.find((s) => s.clave === subraza).etiqueta;
};
