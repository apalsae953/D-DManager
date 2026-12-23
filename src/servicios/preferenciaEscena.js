import { useEffect, useState } from 'react';
import { FOCO_ENTRADA, posicionDe } from '../dominio/medidasImagen.js';
import { guardarLocal } from './almacen.js';
import { reducirImagen } from './imagenes.js';

// Lado mayor con el que se guarda la imagen propia. Si no cabe en el navegador, se
// prueba con el siguiente.
const LADOS = [1920, 1400, 1000];

const leerLocal = (clave) => {
  try {
    return localStorage.getItem(clave);
  } catch {
    return null;
  }
};
const leerFocoLocal = (clave) => {
  try {
    return JSON.parse(leerLocal(clave));
  } catch {
    return null;
  }
};

// Qué escena abre cada modo y si se enseña. Se guarda solo en este navegador,
// igual que la imagen propia: nunca se sube a ningún sitio.
// `prefijo` separa los dos modos; `alAzar` son las claves que entran en el sorteo.
export function crearPreferenciaEscena(prefijo, alAzar) {
  const CLAVE = { escena: `${prefijo}_escena`, entrada: `${prefijo}_entrada`, ultima: `${prefijo}_escena_ultima`, imagen: `${prefijo}_escena_imagen`, foco: `${prefijo}_escena_foco` };
  const AVISO = `${prefijo}-escena`;

  // Al azar sale una distinta de la de la última visita, y es la misma en todas
  // partes mientras dure la pestaña.
  const candidatas = alAzar.filter((clave) => clave !== leerLocal(CLAVE.ultima));
  const sorteada = candidatas[Math.floor(Math.random() * candidatas.length)];
  guardarLocal(CLAVE.ultima, sorteada);

  const leer = () => {
    const imagen = leerLocal(CLAVE.imagen);
    const elegida = leerLocal(CLAVE.escena) || 'azar';
    const foco = leerFocoLocal(CLAVE.foco);
    return { elegida: elegida === 'imagen' && !imagen ? 'azar' : elegida, imagen, foco, encuadre: posicionDe(foco, FOCO_ENTRADA), entrada: leerLocal(CLAVE.entrada) !== 'no' };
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
      for (const lado of LADOS) {
        const imagen = await reducirImagen(archivo, { lado });
        if (guardarLocal(CLAVE.imagen, imagen)) {
          guardarLocal(CLAVE.foco, null);
          guardarEscena('imagen');
          return;
        }
      }
      throw new Error('No queda espacio en este navegador para guardarla. Prueba con una más pequeña.');
    },
    guardarFoco: (foco) => guardar(CLAVE.foco, JSON.stringify(foco)),
    borrarImagen() {
      guardarLocal(CLAVE.foco, null);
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
