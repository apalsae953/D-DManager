import { filasDeReglas, leerCampana } from './campanaNueva.js';
import { copiarHistoria, leerHistoria } from './historias.js';
import { mundoDe } from './mundo.js';

// Lo que se comparte con toda la web: historias, campañas y técnicas. Al publicar solo
// sale lo que escribió quien dirige, nunca nada de su grupo; al traerlo se repasa entero,
// porque lo ha escrito otra persona.

export const TIPOS = { historia: 'historia', campana: 'campana', tecnica: 'tecnica' };
// Lo que admite la base de datos.
export const TAMANO_MAXIMO = 390_000;
export const cabe = (contenido) => new TextEncoder().encode(JSON.stringify(contenido)).length <= TAMANO_MAXIMO;

// Las misiones y facciones de una consecuencia son de su campaña y no viajan solas.
const sinReferencias = (historia) => ({
  ...historia,
  escenas: Object.fromEntries(Object.entries(historia.escenas).map(([id, e]) => [id, { ...e, opciones: e.opciones.map((o) => ({ ...o, efectos: (o.efectos || []).filter((x) => x.tipo === 'suceso') })) }])),
});

export const prepararHistoria = (historia) => sinReferencias(copiarHistoria(historia));
export function traerHistoria(contenido) {
  const historia = leerHistoria(contenido);
  return historia && sinReferencias(copiarHistoria(historia));
}

// Una campaña para que la dirija otra persona: su mundo sin estrenar y sus normas. Se
// quedan las notas, la bitácora, el tablón y lo que ya ha pasado en la mesa.
export function prepararCampana(campana, normas = []) {
  const { historias, misiones, pnj, facciones } = mundoDe(campana.bitacora);
  return {
    nombre: campana.nombre,
    descripcion: campana.descripcion || '',
    configuracion: campana.configuracion || {},
    bitacora: {
      historias: historias.map((h) => copiarHistoria(h)),
      misiones: misiones.map((m) => ({ ...m, estado: 'activa' })),
      pnj: pnj.map((p) => ({ ...p, muerto: false, publica: false })),
      facciones,
    },
    filas: filasDeReglas(normas),
  };
}
// Se crea en el modo en el que se está mirando la biblioteca, diga lo que diga ella.
export function traerCampana(contenido, sistema) {
  const campana = leerCampana(contenido);
  return campana && { ...campana, configuracion: { ...campana.configuracion, sistema } };
}
