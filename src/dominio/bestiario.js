// Las criaturas propias de los otros modos comparten tabla con las de D&D, pero no
// salen en su bestiario.
export const FUENTE_JUJUTSU = 'jujutsu';
export const FUENTE_TIERRA_MEDIA = 'tierramedia';
const DE_OTROS_MODOS = [FUENTE_JUJUTSU, FUENTE_TIERRA_MEDIA];
export const esDeDnd = (fila) => Boolean(fila?.nombre) && !DE_OTROS_MODOS.includes(fila.fuente);

const clave = (m) => m.nombre.trim().toLowerCase();

// Une las criaturas oficiales con las creadas por la gente. Cada una se
// distingue por su `id`: dos personas pueden llamar igual a la suya y se ven las
// dos. Solo con las oficiales manda el nombre: la versión propia sustituye a la
// oficial y la de otra persona no la tapa.
export function bestiarioCompleto(oficiales, creadas, usuarioId) {
  const nombresOficiales = new Set(oficiales.map(clave));
  const propias = creadas.filter((m) => m.propietario_id === usuarioId);
  const nombresPropios = new Set(propias.map(clave));
  return [
    ...oficiales.filter((m) => !nombresPropios.has(clave(m))),
    ...creadas.filter((m) => m.propietario_id === usuarioId || !nombresOficiales.has(clave(m))),
  ];
}
