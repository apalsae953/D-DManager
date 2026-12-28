// Avisos de que ha pasado algo grande: cualquiera lo lanza y <Momentos> lo pinta.
//   'combate'  empieza el combate
//   'critico'  un ataque ha sido crítico
//   'descanso' termina un descanso largo
const oyentes = new Set();
const avisar = (aviso) => oyentes.forEach((f) => f(aviso));
export const lanzarMomento = (nombre, texto) => avisar({ nombre, texto });
// Para lo que se sabe un poco antes: así la escena ya está bajada cuando toque.
export const prepararMomento = (nombre) => avisar({ nombre, preparar: true });
export const escucharMomentos = (f) => {
  oyentes.add(f);
  return () => oyentes.delete(f);
};
