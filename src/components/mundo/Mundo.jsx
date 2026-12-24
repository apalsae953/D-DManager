import { useState } from 'react';
import { Flag, Handshake, History, UsersRound } from 'lucide-react';
import { Pestanas } from '../comunes/Pestanas.jsx';
import { Facciones } from './Facciones.jsx';
import { LineaTemporal } from './LineaTemporal.jsx';
import { Misiones } from './Misiones.jsx';
import { Pnjs } from './Pnjs.jsx';
import '../../estilos/mundo.css';

const PARTES = [
  { clave: 'misiones', etiqueta: 'Misiones', Icono: Flag, Parte: Misiones },
  { clave: 'pnj', etiqueta: 'Personajes', Icono: UsersRound, Parte: Pnjs },
  { clave: 'facciones', etiqueta: 'Reputación', Icono: Handshake, Parte: Facciones },
  { clave: 'sucesos', etiqueta: 'Línea temporal', Icono: History, Parte: LineaTemporal },
];

// Todo lo que rodea a la historia. Es privado hasta que quien dirige pulsa el ojo.
export function Mundo(props) {
  const [activa, setActiva] = useState('misiones');
  const { Parte } = PARTES.find((p) => p.clave === activa);
  return (
    <div className="mu">
      <Pestanas pestanas={PARTES} activa={activa} onCambiar={setActiva} etiqueta="Partes del mundo" />
      <Parte {...props} />
    </div>
  );
}
