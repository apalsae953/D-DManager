// Un cajón de IndexedDB, el almacén grande del navegador: caben fotos y audios, que en
// `localStorage` no. Cada cosa que se guarda lleva su `id`.
export function crearCajon(base, cajon) {
  let conexion = null;
  const abrir = () => {
    if (conexion) return conexion;
    const intento = new Promise((bien, mal) => {
      const peticion = indexedDB.open(base, 1);
      peticion.onupgradeneeded = () => peticion.result.createObjectStore(cajon, { keyPath: 'id' });
      peticion.onsuccess = () => {
        // El móvil puede cerrarla con la página en segundo plano: la próxima vez se abre otra.
        peticion.result.onclose = () => {
          conexion = null;
        };
        bien(peticion.result);
      };
      peticion.onerror = () => mal(peticion.error);
    });
    conexion = intento;
    intento.catch(() => {
      conexion = null;
    });
    return intento;
  };

  return async function hacer(modo, tarea) {
    const abierta = await abrir();
    return new Promise((bien, mal) => {
      const paso = abierta.transaction(cajon, modo);
      const peticion = tarea(paso.objectStore(cajon));
      paso.oncomplete = () => bien(peticion.result);
      paso.onabort = () => mal(paso.error || peticion.error);
    });
  };
}

// Pide que el navegador no borre lo guardado por su cuenta cuando ande justo de sitio.
export const pedirQueSeQuede = () => navigator.storage?.persist?.().catch(() => {});
