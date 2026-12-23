import { useMemo } from 'react';
import { ElegirHeroe } from './ElegirHeroe.jsx';
import { EmblemaClase, nombreClase, nombreRaza } from '../comunes/EmblemaClase.jsx';
import { CLASES, HABILIDADES_INFO, RAZAS } from '../../datos/datosCreacion.js';
import { HEROES, RAZAS_HEROE } from '../../datos/heroes.js';
import { montarHeroe, planAlAzar, rasgosOficiales } from '../../dominio/heroes.js';
import { recalcularPersonaje } from '../../motor/index.js';
import { leerCapitulo } from '../../servicios/capitulosNormas.js';

const SIGLAS = [['fue', 'FUE'], ['des', 'DES'], ['con', 'CON'], ['int', 'INT'], ['sab', 'SAB'], ['car', 'CAR']];
const nombreHabilidad = (clave) => HABILIDADES_INFO.find((h) => h.clave === clave).nombre;
const conCantidad = (o) => (o.cantidad > 1 ? `${o.nombre} (${o.cantidad})` : o.nombre);
const linea = (plan) => `${nombreRaza(plan.raza)}, ${nombreClase(plan.clase).toLowerCase()}, ${plan.trasfondo.toLowerCase()}`;
const listos = HEROES.map((h) => ({ clave: h.clave, nombre: h.nombre, linea: linea(h), texto: h.texto, plan: h }));

function resumir(plan) {
  const ficha = montarHeroe(plan);
  const { puntosVida, claseArmadura } = recalcularPersonaje(ficha);
  return {
    nombre: ficha.nombre,
    linea: linea(plan),
    datos: [['PG', puntosVida.maximo], ['CA', claseArmadura.valor], ...SIGLAS.map(([c, sigla]) => [sigla, ficha.caracteristicas[c].base])],
    detalle: [
      `Se le da bien: ${ficha.competencias_habilidad.competente.map(nombreHabilidad).join(', ')}.`,
      ficha.hechizos.length > 0 && `Conjuros: ${ficha.hechizos.map((h) => h.nombre).join(', ')}.`,
      `Lleva: ${ficha.equipo.map(conCantidad).join(', ')}.`,
    ],
  };
}

export function HeroesDnd({ campanaId, alGuardar, onPasoAPaso, onCerrar }) {
  const razas = useMemo(() => RAZAS.filter((r) => RAZAS_HEROE[r.clave]), []);

  const guardar = async (plan) => {
    const ficha = montarHeroe(plan);
    try {
      ficha.rasgos = { ...ficha.rasgos, ...(await rasgosOficiales(plan, (capitulo) => leerCapitulo(`2014/${capitulo}`))) };
    } catch (error) {
      // Sin conexión con las normas el personaje se crea igual, sin esos textos.
      console.error('No se han podido leer los rasgos:', error);
    }
    const creado = await alGuardar({ ...ficha, id: crypto.randomUUID(), partida_id: campanaId || null });
    if (creado !== false) onCerrar();
    return creado;
  };

  return (
    <ElegirHeroe
      titulo="Nuevo personaje"
      palabra="héroe"
      listos={listos}
      razas={razas}
      clases={CLASES}
      alAzar={planAlAzar}
      resumir={resumir}
      emblema={(plan) => <EmblemaClase clase={plan.clase} tamano="h-1/2 w-1/2" />}
      onElegir={guardar}
      onPasoAPaso={onPasoAPaso}
      onCerrar={onCerrar}
    />
  );
}
