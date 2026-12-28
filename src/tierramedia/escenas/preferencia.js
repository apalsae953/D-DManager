import { crearPreferenciaEscena } from '../../servicios/preferenciaEscena.js';
import { ESCENAS } from './fotos.js';

export { ESCENAS };
const claves = ESCENAS.map((e) => e.clave);
export const entradaTierraMedia = crearPreferenciaEscena('tierramedia', claves, claves);
export const usePreferenciaEscena = () => entradaTierraMedia.usePreferencia();
