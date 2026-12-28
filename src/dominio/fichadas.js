import { COLABORACION } from '../datos/bichopedia/colaboraciones.js';

// Las criaturas de la Bichopedia que se han fichado en una campaña. Van en su bitácora
// (`partidas.bitacora.fichados`), que los jugadores no reciben.

export const esDeBichopedia = (id) => typeof id === 'string' && id.split(':')[0] in COLABORACION;

// Lo que se guarda en la campaña de una criatura fichada: basta para la iniciativa, y el
// resto se busca por `id`. Tiene la forma que espera `criaturasDnd`.
export const resumenParaCampana = (cromo) => ({
  id: cromo.id,
  nombre: cromo.nombre,
  tipo: cromo.tipo,
  tamano: cromo.tamano,
  nivel_desafio: cromo.nd,
  px: cromo.px,
  puntos_vida: { promedio: cromo.pv },
  clase_armadura: { valor: cromo.ca },
  caracteristicas: { des: cromo.des },
  ...(Number.isFinite(cromo.iniciativa) && { iniciativa: cromo.iniciativa }),
  colab: cromo.colab,
});

const TOPE_FICHADAS = 300;
const texto = (v, largo = 120) => (typeof v === 'string' ? v.slice(0, largo) : '');
const entero = (v, si = 0) => (Number.isFinite(Number(v)) ? Number(v) : si);

// Lo que venga de la cuenta o de un archivo, con la forma justa.
export function leerFichadas(lista) {
  if (!Array.isArray(lista)) return [];
  const vistas = new Set();
  return lista
    .filter((f) => f && typeof f === 'object' && texto(f.id) && texto(f.nombre) && !vistas.has(f.id) && vistas.add(f.id))
    .slice(0, TOPE_FICHADAS)
    .map((f) => ({
      id: texto(f.id),
      nombre: texto(f.nombre),
      tipo: texto(f.tipo, 40),
      tamano: texto(f.tamano, 20),
      nivel_desafio: entero(f.nivel_desafio),
      px: entero(f.px),
      puntos_vida: { promedio: Math.max(1, entero(f.puntos_vida?.promedio, 1)) },
      clase_armadura: { valor: entero(f.clase_armadura?.valor, 10) },
      caracteristicas: { des: entero(f.caracteristicas?.des, 10) },
      ...(Number.isFinite(f.iniciativa) && { iniciativa: f.iniciativa }),
      colab: f.colab in COLABORACION ? f.colab : 'propias',
    }));
}
export const conFichada = (lista, cromo) => leerFichadas([...leerFichadas(lista).filter((f) => f.id !== cromo.id), resumenParaCampana(cromo)]);
