import { BookOpenText, Flag, Footprints, KeyRound, Swords, Trees } from 'lucide-react';

const ICONOS = { capitan: Flag, campeon: Swords, mensajero: Footprints, erudito: BookOpenText, buscador: KeyRound, guardian: Trees };

// Medallón de cada vocación, para reconocerla de un vistazo.
export function EmblemaVocacion({ vocacion }) {
  const Icono = ICONOS[vocacion] || Footprints;
  return <span className="tm-medallon" aria-hidden="true"><Icono /></span>;
}
