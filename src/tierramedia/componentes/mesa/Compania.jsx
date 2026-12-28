import { useMemo, useState } from 'react';
import { Crown, Eye, Flame, Gem, Route } from 'lucide-react';
import { Pestanas } from '../../../components/comunes/Pestanas.jsx';
import { COMPANIA_VACIA } from '../../motor/aventura.js';
import { useCompania } from '../../hooks/useCompania.js';
import { Desplegable } from '../ui.jsx';
import { Concilio } from './Concilio.jsx';
import { FaseComunidad } from './FaseComunidad.jsx';
import { Ojo } from './Ojo.jsx';
import { Tesoro } from './Tesoro.jsx';
import { Viaje, ViajeDeJugador } from './Viaje.jsx';

const PARTES = [
  { clave: 'comunidad', etiqueta: 'Comunidad', Icono: Flame },
  { clave: 'viaje', etiqueta: 'Viaje', Icono: Route },
  { clave: 'concilio', etiqueta: 'Concilio', Icono: Crown },
  { clave: 'tesoro', etiqueta: 'Tesoro', Icono: Gem },
  { clave: 'ojo', etiqueta: 'El Ojo', Icono: Eye },
];

// Lo propio de este manual para quien dirige. `gente`: [{ heroe, derivado }].
export function Compania({ campana, mesa, fichas, gente, onGuardarBitacora }) {
  const [parte, setParte] = useState('comunidad');
  const { publica, privada, cambiar, cambiarPrivado } = useCompania({ campana, mesa, onGuardarBitacora });
  const heroes = useMemo(() => gente.map((g) => g.heroe), [gente]);
  return (
    <div className="tm-pila">
      <Pestanas pestanas={PARTES} activa={parte} onCambiar={setParte} etiqueta="La compañía" />
      {parte === 'comunidad' && <FaseComunidad compania={publica} heroes={heroes} cambiar={cambiar} />}
      {parte === 'viaje' && <Viaje viaje={publica.viaje} gente={gente} cambiar={cambiar} />}
      {parte === 'concilio' && <Concilio concilio={privada.concilio} gente={gente} cambiar={cambiarPrivado} />}
      {parte === 'tesoro' && <Tesoro mesa={mesa} fichas={fichas} />}
      {parte === 'ojo' && <Ojo ojo={privada.ojo} heroes={heroes} cambiar={cambiarPrivado} />}
    </div>
  );
}

// Lo mismo en la sala de un jugador: solo lo que saben todos.
export function CompaniaDeJugador({ mesa, heroes }) {
  const compania = { ...COMPANIA_VACIA, ...mesa.compania };
  const nombres = Object.fromEntries(heroes.map((h) => [h.id, h.nombre]));
  return (
    <section className="tm-pila">
      <Desplegable titulo="El viaje" abierto={Boolean(compania.viaje)}><ViajeDeJugador viaje={compania.viaje} nombres={nombres} cuantosSois={heroes.length} /></Desplegable>
      <Desplegable titulo="La Comunidad" abierto><FaseComunidad compania={compania} heroes={heroes} /></Desplegable>
    </section>
  );
}
