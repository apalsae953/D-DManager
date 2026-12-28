import { ElegirHeroe } from '../../components/heroes/ElegirHeroe.jsx';
import { CULTURAS, obtenerCultura } from '../../datos/tierramedia/culturas.js';
import { CARACTERISTICAS_TM, nombreHabilidad, SIGLA_CARACTERISTICA } from '../../datos/tierramedia/habilidades.js';
import { HEROES_TM } from '../../datos/tierramedia/heroes.js';
import { obtenerVocacion, VOCACIONES } from '../../datos/tierramedia/vocaciones.js';
import { montarHeroe, planAlAzar } from '../motor/crear.js';
import { recalcularHeroe, virtudesDe } from '../motor/heroe.js';
import { EmblemaVocacion } from './EmblemaVocacion.jsx';
import { enLista } from './ui.jsx';

const linea = ({ cultura, subcultura, vocacion, trasfondo }) => {
  const c = obtenerCultura(cultura);
  return [c.subculturas?.find((s) => s.clave === subcultura)?.etiqueta || c.etiqueta, obtenerVocacion(vocacion).etiqueta.toLowerCase(), c.trasfondos.find((t) => t.clave === trasfondo)?.etiqueta.toLowerCase()].filter(Boolean).join(', ');
};
const listos = HEROES_TM.map((h) => ({ clave: h.clave, nombre: h.nombre, linea: linea(h), texto: h.texto, plan: h }));

function resumir(plan) {
  const heroe = montarHeroe(plan);
  const { puntosVida, claseArmadura } = recalcularHeroe(heroe);
  const virtud = virtudesDe(heroe)[0];
  return {
    nombre: heroe.nombre,
    linea: linea(plan),
    datos: [['PG', puntosVida.maximo], ['CA', claseArmadura.valor], ...CARACTERISTICAS_TM.map(([c]) => [SIGLA_CARACTERISTICA[c], heroe.caracteristicas[c].base])],
    detalle: [
      `Se le da bien: ${enLista(heroe.competencias_habilidad.competente.map(nombreHabilidad))}.`,
      virtud && `Virtud: ${virtud.etiqueta}.`,
      `Lleva: ${heroe.equipo.map((o) => (o.cantidad > 1 ? `${o.nombre} (${o.cantidad})` : o.nombre)).join(', ')}.`,
    ],
  };
}

export function HeroesTierraMedia({ campanaId, alGuardar, onPasoAPaso, onCerrar }) {
  return (
    <ElegirHeroe
      titulo="Un héroe nuevo"
      palabra="héroe"
      listos={listos}
      nota="El manual no trae héroes hechos: estos son de esta web, con sus reglas y sus nombres."
      etiquetas={['Cultura', 'Vocación']}
      razas={CULTURAS.map((c) => ({ clave: c.clave, nombre: c.etiqueta }))}
      clases={VOCACIONES.map((v) => ({ clave: v.clave, nombre: v.etiqueta }))}
      alAzar={planAlAzar}
      resumir={resumir}
      emblema={({ vocacion }) => <EmblemaVocacion vocacion={vocacion} />}
      onElegir={async (plan) => {
        const creado = await alGuardar({ ...montarHeroe(plan), partida_id: campanaId || null });
        if (creado !== false) onCerrar();
        return creado;
      }}
      onPasoAPaso={onPasoAPaso}
      onCerrar={onCerrar}
    />
  );
}
