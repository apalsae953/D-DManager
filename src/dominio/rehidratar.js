import { conTildes } from '../datos/datosCreacion.js';
import { crearPersonajePorDefecto } from '../hooks/useFichaPersonaje.js';
import { normalizarHechicero } from '../jujutsu/hooks/useFichaHechicero.js';
import { normalizarHeroe } from '../tierramedia/motor/crear.js';
import { SISTEMA_JUJUTSU, SISTEMA_TIERRA_MEDIA, sistemaDeFicha } from './sistemas.js';

// Una ficha guardada se rehidrata contra la plantilla de su propio sistema:
// las de D&D contra `crearPersonajePorDefecto` y las de Jujutsu contra
// `normalizarHechicero`. Así ninguno de los dos hereda campos del otro.
export function rehidratarFicha(datosFicha, extra = {}) {
  if (sistemaDeFicha(datosFicha) === SISTEMA_JUJUTSU) {
    return { ...normalizarHechicero(datosFicha), ...extra };
  }
  if (sistemaDeFicha(datosFicha) === SISTEMA_TIERRA_MEDIA) return { ...normalizarHeroe(datosFicha), ...extra };
  const ficha = { ...crearPersonajePorDefecto(), ...(datosFicha || {}), ...extra };
  return { ...ficha, subraza: conTildes(ficha.subraza), trasfondo: conTildes(ficha.trasfondo), alineamiento: conTildes(ficha.alineamiento) };
}
