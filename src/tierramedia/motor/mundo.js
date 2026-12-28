// La fila que toca con ese resultado del d12.
export const filaDeTabla = (tabla, resultado) => tabla.filas.find(([hasta]) => resultado <= hasta) || tabla.filas.at(-1);
