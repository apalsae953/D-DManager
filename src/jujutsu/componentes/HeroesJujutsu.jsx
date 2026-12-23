import { ElegirHeroe } from '../../components/heroes/ElegirHeroe.jsx';
import { HABILIDADES_INFO } from '../../datos/datosCreacion.js';
import { CLASES_JJK, CLASE_POR_CLAVE, RAZAS_JJK, TRASFONDOS_JJK } from '../../datos/jujutsu/creacion.js';
import { HEROES_JJK } from '../../datos/jujutsu/heroes.js';
import { crearHechiceroPorDefecto, sincronizarEspejo } from '../hooks/useFichaHechicero.js';
import { recalcularHechicero } from '../motor/hechicero.js';
import { montarHechicero, nombreDeOrigen, planHechiceroAlAzar, sinEnergia } from '../motor/heroes.js';

const SIGLAS = [['fue', 'FUE'], ['des', 'DES'], ['con', 'CON'], ['int', 'INT'], ['sab', 'SAB'], ['car', 'CAR'], ['em', 'EM']];
const nombreHabilidad = (clave) => HABILIDADES_INFO.find((h) => h.clave === clave).nombre;
const conCantidad = (o) => (o.cantidad > 1 ? `${o.nombre} (${o.cantidad})` : o.nombre);
const linea = (plan) =>
  `${nombreDeOrigen(plan.subraza)}, ${CLASE_POR_CLAVE[plan.clase].etiqueta.toLowerCase()}, ${TRASFONDOS_JJK.find((t) => t.clave === plan.trasfondo).etiqueta.toLowerCase()}`;
const listos = HEROES_JJK.map((h) => ({ clave: h.clave, nombre: h.nombre, linea: linea(h), texto: h.texto, plan: h }));

function resumir(plan) {
  const ficha = sincronizarEspejo({ ...crearHechiceroPorDefecto(), ...montarHechicero(plan) });
  const { puntosVida, claseArmadura } = recalcularHechicero(ficha);
  return {
    nombre: ficha.nombre,
    linea: linea(plan),
    datos: [
      ['PG', puntosVida.maximo],
      ['CA', claseArmadura.valor],
      ...SIGLAS.filter(([c]) => c !== 'em' || !sinEnergia(plan.clase)).map(([c, sigla]) => [sigla, ficha.caracteristicas[c].base]),
    ],
    detalle: [
      ficha.tecnica_innata ? `Técnica innata: ${ficha.tecnica_innata.etiqueta || ficha.tecnica_innata.nombre}.` : 'Sin energía maldita ni técnica innata.',
      `Se le da bien: ${ficha.competencias_habilidad.competente.map(nombreHabilidad).join(', ')}.`,
      `Lleva: ${[...ficha.equipo, ...ficha.herramientas].map(conCantidad).join(', ')}.`,
    ],
  };
}

export function HeroesJujutsu({ campanaId, alGuardar, onPasoAPaso, onCerrar }) {
  return (
    <ElegirHeroe
      titulo="Registrar hechicero"
      palabra="hechicero"
      listos={listos}
      razas={RAZAS_JJK.map((r) => ({ clave: r.clave, nombre: r.etiqueta }))}
      clases={CLASES_JJK.map((c) => ({ clave: c.clave, nombre: c.etiqueta }))}
      alAzar={planHechiceroAlAzar}
      resumir={resumir}
      emblema={({ clase }) => {
        const { kanji } = CLASE_POR_CLAVE[clase];
        return <span className="hr-kanji" style={{ '--letras': kanji.length }}>{kanji}</span>;
      }}
      onElegir={async (plan) => {
        const creado = await alGuardar({ ...montarHechicero(plan), partida_id: campanaId || null });
        if (creado !== false) onCerrar();
        return creado;
      }}
      onPasoAPaso={onPasoAPaso}
      onCerrar={onCerrar}
    />
  );
}
