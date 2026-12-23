import { RASGOS_CLASE } from '../../datos/jujutsu/rasgosClase.js';
import { completarRasgo, describirEscalon, nivelesDeTecnica } from './propias.js';

// Los rasgos que da la clase salen solos de la clase y del nivel: no se guardan en
// la ficha. Solo se guarda lo que se elige (`elecciones_clase`) y los usos gastados.

const idDe = (clase, clave) => `clase-${clase}-${clave}`;

const completas = new Map();
function rasgosCompletos(clase) {
  if (!completas.has(clase)) {
    completas.set(
      clase,
      (RASGOS_CLASE[clase] || []).map((r) => {
        const rasgo = completarRasgo(r);
        return {
          ...rasgo,
          id: idDe(clase, r.clave),
          origen: 'clase',
          accion: r.accion || 'Pasiva',
          original: r.nombre,
          elige: r.elige,
          si: r.si,
          opciones: rasgo.opciones.map((o, i) => ({ ...o, original: r.opciones[i].original, grupo: r.opciones[i].grupo, puntos: r.opciones[i].puntos, requisito: r.opciones[i].requisito })),
        };
      })
    );
  }
  return completas.get(clase);
}

export const elegidasDe = (rasgo, hechicero) => hechicero.elecciones_clase?.[rasgo.id] || [];

// Todos los de su clase, de menor a mayor nivel, menos los que piden haber elegido
// otra cosa (los del ideal contrario, por ejemplo).
export function rasgosDeClase(hechicero) {
  const clase = hechicero?.clase_jjk;
  return rasgosCompletos(clase)
    .filter((r) => !r.si || (hechicero.elecciones_clase?.[idDe(clase, r.si[0])] || []).includes(r.si[1]))
    .sort((a, b) => a.nivel - b.nivel);
}

// Cuánto se puede elegir en un nivel y cuánto se lleva elegido.
export const cupoDe = (rasgo, nivel) => {
  if (rasgo.elige === 'puntos') return nivel >= rasgo.nivel ? nivel : 0;
  return (rasgo.elige || []).filter(([n]) => n <= nivel).at(-1)?.[1] || 0;
};
export const gastadoEn = (rasgo, elegidas) =>
  rasgo.opciones.filter((o) => elegidas.includes(o.id)).reduce((suma, o) => suma + (rasgo.elige === 'puntos' ? o.puntos : 1), 0);

export const pendientesDe = (rasgo, hechicero) =>
  rasgo.elige && hechicero.nivel >= rasgo.nivel ? Math.max(0, cupoDe(rasgo, hechicero.nivel) - gastadoEn(rasgo, elegidasDe(rasgo, hechicero))) : 0;

// Todo lo que tiene la ficha, venga de donde venga.
export function todosLosRasgos(hechicero) {
  const sueltos = [...(hechicero.tecnicas || []), ...(hechicero.rasgos || [])].map((r) => ({ ...completarRasgo(r), id: r.id }));
  return [...nivelesDeTecnica(hechicero.tecnica_innata, 20).flatMap((g) => g.rasgos), ...rasgosDeClase(hechicero), ...sueltos];
}

// Lo que llega al subir a un nivel: rasgos nuevos y lo que mejora de los que ya se
// tenían.
export function novedadesDelNivel(hechicero, nivel) {
  const cuentan = todosLosRasgos(hechicero).filter((r) => r.estado !== 'apartado');
  const mejoras = [];
  for (const r of cuentan) {
    if ((r.nivel || 1) >= nivel) continue;
    const cambios = r.escalado.filter((e) => e.nivel === nivel).map(describirEscalon);
    for (const o of r.opciones) {
      if (o.nivel === nivel) cambios.push(`Nueva opción: ${o.nombre}.`);
      cambios.push(...o.escalado.filter((e) => e.nivel === nivel).map((e) => `${o.nombre}: ${describirEscalon(e)}`));
    }
    const mas = r.elige ? cupoDe(r, nivel) - cupoDe(r, nivel - 1) : 0;
    if (mas > 0) cambios.push(r.elige === 'puntos' ? `Tienes ${mas} punto más para gastar.` : 'Puedes elegir una opción más.');
    if (cambios.length) mejoras.push({ id: r.id, nombre: r.nombre, texto: cambios.join(' ') });
  }
  return { nuevos: cuentan.filter((r) => Number(r.nivel) === nivel), mejoras };
}
