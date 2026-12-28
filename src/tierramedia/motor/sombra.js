import { resolverValorCaracteristica } from '../../motor/index.js';
import { CAMINOS_SOMBRA } from '../../datos/tierramedia/aventura.js';
import { obtenerVocacion } from '../../datos/tierramedia/vocaciones.js';

// La Sombra de un héroe. `puntos` van y vienen; `cicatrices` se quedan hasta Yule;
// `paso` es cuántos defectos de su camino ha ganado (0 a 4).

const entero = (n) => Math.max(0, Math.floor(Number(n) || 0));
export const PASOS_CAMINO = 4;

export const caminoDe = (h) => CAMINOS_SOMBRA[h.sombra?.camino || obtenerVocacion(h.vocacion)?.caminoSombra];

export function estadoSombra(h) {
  const puntos = entero(h.sombra?.puntos);
  const cicatrices = entero(h.sombra?.cicatrices);
  const maximo = Math.max(1, resolverValorCaracteristica(h.caracteristicas?.sab));
  const total = Math.min(maximo, puntos + cicatrices);
  const mitad = Math.ceil(maximo / 2);
  const paso = Math.min(PASOS_CAMINO, entero(h.sombra?.paso));
  const estado = total >= maximo ? 'angustiado' : total >= mitad ? 'abatido' : 'entero';
  return { puntos, cicatrices, total, maximo, mitad, estado, paso, defectos: (caminoDe(h)?.defectos || []).slice(0, paso), perdido: paso >= PASOS_CAMINO && estado === 'angustiado' };
}

const con = (h, cambios) => ({ ...h, sombra: { ...h.sombra, ...cambios } });

// Lo que se gana tras la salvación: superarla quita 1; por 5 o más, 2.
export function sombraTrasSalvar(puntos, resultado, cd) {
  if (resultado === null || resultado < cd) return puntos;
  return Math.max(0, puntos - (resultado >= cd + 5 ? 2 : 1));
}

export function ganarSombra(h, cuanta) {
  const { puntos, cicatrices, maximo } = estadoSombra(h);
  return con(h, { puntos: Math.min(Math.max(0, maximo - cicatrices), puntos + entero(cuanta)) });
}
export const perderSombra = (h, cuanta) => con(h, { puntos: Math.max(0, entero(h.sombra?.puntos) - entero(cuanta)) });

// Cambiar todos los puntos por una cicatriz. No se puede estando angustiado.
export function templarVoluntad(h) {
  const { puntos, cicatrices, estado } = estadoSombra(h);
  return estado === 'angustiado' || !puntos ? h : con(h, { puntos: 0, cicatrices: cicatrices + 1 });
}

// El arrebato de locura limpia los puntos y da el siguiente defecto.
export function arrebato(h) {
  const { estado, paso } = estadoSombra(h);
  return estado === 'angustiado' && paso < PASOS_CAMINO ? con(h, { puntos: 0, paso: paso + 1 }) : h;
}
export const curarCicatriz = (h) => con(h, { cicatrices: Math.max(0, entero(h.sombra?.cicatrices) - 1) });
