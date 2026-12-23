import { useEffect, useState } from 'react';
import { guardarLocal } from './almacen.js';
import { reducirImagen } from './imagenes.js';

const LADO_MAXIMO = 1400;

const leerLocal = (clave) => {
  try {
    return localStorage.getItem(clave);
  } catch {
    return null;
  }
};

// Qué escena abre cada modo y si se enseña. Se guarda solo en este navegador,
// igual que la imagen propia: nunca se sube a ningún sitio.
// `prefijo` separa los dos modos; `alAzar` son las claves que entran en el sorteo.
export function crearPreferenciaEscena(prefijo, alAzar) {
  const CLAVE = { escena: `${prefijo}_escena`, entrada: `${prefijo}_entrada`, ultima: `${prefijo}_escena_ultima`, imagen: `${prefijo}_escena_imagen` };
  const AVISO = `${prefijo}-escena`;

  // Al azar sale una distinta de la de la última visita, y es la misma en todas
  // partes mientras dure la pestaña.
  const candidatas = alAzar.filter((clave) => clave !== leerLocal(CLAVE.ultima));
  const sorteada = candidatas[Math.floor(Math.random() * candidatas.length)];
  guardarLocal(CLAVE.ultima, sorteada);

  const leer = () => {
    const imagen = leerLocal(CLAVE.imagen);
    const elegida = leerLocal(CLAVE.escena) || 'azar';
    return { elegida: elegida === 'imagen' && !imagen ? 'azar' : elegida, imagen, entrada: leerLocal(CLAVE.entrada) !== 'no' };
  };
  const resolver = ({ elegida }) => (elegida === 'azar' ? sorteada : elegida);
  const guardar = (clave, valor) => {
    const guardado = guardarLocal(clave, valor);
    window.dispatchEvent(new Event(AVISO));
    return guardado;
  };
  const guardarEscena = (clave) => guardar(CLAVE.escena, clave);

  return {
    leer,
    resolver,
    guardarEscena,
    guardarEntrada: (mostrar) => guardar(CLAVE.entrada, mostrar ? 'si' : 'no'),
    // La foto se reduce antes de guardarla: el navegador da unos 5 MB en total.
    async guardarImagen(archivo) {
      const imagen = await reducirImagen(archivo, { lado: LADO_MAXIMO });
      if (!guardar(CLAVE.imagen, imagen)) throw new Error('No queda espacio en este navegador para guardarla. Prueba con una más pequeña.');
      guardarEscena('imagen');
    },
    borrarImagen() {
      guardar(CLAVE.imagen, null);
      if (leerLocal(CLAVE.escena) === 'imagen') guardarEscena('azar');
    },
    usePreferencia() {
      const [preferencia, setPreferencia] = useState(leer);
      useEffect(() => {
        const alCambiar = () => setPreferencia(leer());
        window.addEventListener(AVISO, alCambiar);
        return () => window.removeEventListener(AVISO, alCambiar);
      }, []);
      return { ...preferencia, escena: resolver(preferencia) };
    },
  };
}
