import { Axe, BookOpen, Cross, Eye, Flame, Hand, Leaf, Music, Shield, Swords, Target, User, VenetianMask } from 'lucide-react';
import { claveDe } from '../../motor/claves.js';
import { CLASES, RAZAS } from '../../datos/datosCreacion.js';

// Emblema y color de cada clase: ocupan el sitio del retrato cuando el
// personaje todavía no tiene uno, para distinguirlos de un vistazo.
const EMBLEMAS = {
  barbaro: [Axe, '#a8421f'],
  guerrero: [Swords, '#7d6a5a'],
  paladin: [Shield, '#b0892f'],
  explorador: [Target, '#4f7a3a'],
  bardo: [Music, '#a13a72'],
  clerigo: [Cross, '#8f8a78'],
  druida: [Leaf, '#5c7f2e'],
  monje: [Hand, '#3b7f8c'],
  picaro: [VenetianMask, '#54586b'],
  brujo: [Eye, '#6a3a9c'],
  hechicero: [Flame, '#b3352c'],
  mago: [BookOpen, '#33589c'],
};

const buscarNombre = (lista, clave) => lista.find((x) => x.clave === claveDe(clave))?.nombre || clave;
export const nombreClase = (clave) => buscarNombre(CLASES, clave);
export const nombreRaza = (clave) => buscarNombre(RAZAS, clave);

export function EmblemaClase({ clase, posicion = 'items-center justify-center', tamano = 'h-20 w-20', tinta = 'text-white/80' }) {
  const [Icono, color] = EMBLEMAS[claveDe(clase)] || [User, '#57534e'];
  return (
    <div className={`flex h-full w-full ${posicion}`} style={{ background: `radial-gradient(circle at 72% 30%, ${color}, color-mix(in srgb, ${color} 22%, #0c0b0a) 78%)` }}>
      <Icono className={`${tamano} ${tinta}`} strokeWidth={1.25} />
    </div>
  );
}
