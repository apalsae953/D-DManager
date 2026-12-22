// Traducción entre una tirada de la aplicación y una fila de `tiradas_dados`,
// la tabla que comparten todos los miembros de una campaña.

export function tiradaAFila(tirada, { usuarioId, partidaId, personajeId }) {
  const resultados = tirada.tipo === 'd20' ? tirada.dados : (tirada.grupos || []).flatMap((g) => g.resultados);
  return {
    id: tirada.id,
    usuario_id: usuarioId,
    partida_id: partidaId,
    personaje_id: personajeId || null,
    notacion: tirada.notacion,
    resultados,
    modificador: tirada.modificador || 0,
    total: tirada.total,
    etiqueta: (tirada.titulo || 'Tirada').slice(0, 120),
  };
}

// La tabla no guarda si hubo ventaja, pero se deduce: dos d20 y cuál cuenta.
// `fila` puede traer unidos su perfil y su personaje, de donde sale el nombre.
export function filaATirada(fila, { usuarioId, masterId } = {}) {
  const propia = fila.usuario_id === usuarioId;
  const quien = propia
    ? 'Tú'
    : fila.personajes?.nombre || (fila.usuario_id === masterId ? 'Máster' : fila.perfiles?.nombre_visible) || 'Alguien de la mesa';
  const comun = {
    id: fila.id,
    titulo: fila.etiqueta || 'Tirada',
    notacion: fila.notacion,
    modificador: fila.modificador,
    total: fila.total,
    momento: Date.parse(fila.creado_en) || Date.now(),
    quien,
    propia,
  };
  const resultados = fila.resultados || [];
  if (!/^1d20(?!\d)(?!.*d\d)/.test(fila.notacion || '')) {
    return { ...comun, tipo: 'dados', grupos: [{ resultados }] };
  }
  const natural = fila.total - fila.modificador;
  const modo = resultados.length < 2 ? 'normal' : natural === Math.max(...resultados) ? 'ventaja' : 'desventaja';
  return { ...comun, tipo: 'd20', dados: resultados, natural, modo, critico: natural === 20, pifia: natural === 1 };
}
