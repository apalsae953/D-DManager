import { useEffect, useState } from 'react';
import { eleccionValida, MIAS, propiaElegida, sortear } from '../dominio/imagenesEntrada.js';
import { FOCO_ENTRADA, posicionDe } from '../dominio/medidasImagen.js';
import { guardarLocal } from './almacen.js';
import { escucharImagenes, imagenesDe, useImagenPropia } from './imagenesEntrada.js';

const leerLocal = (clave) => {
  try {
    return localStorage.getItem(clave);
  } catch {
    return null;
  }
};

// Qué escena abre cada modo y si se enseña. La elección es de cada navegador.
// `sistema` separa los modos; `alAzar` son las claves que entran en el sorteo y `escenas`,
// todas las que se pueden elegir, por si se retira alguna.
export function crearPreferenciaEscena(sistema, alAzar, escenas) {
  const CLAVE = { escena: `${sistema}_escena`, entrada: `${sistema}_entrada`, ultima: `${sistema}_escena_ultima`, ultimaPropia: `${sistema}_escena_ultima_propia`, antigua: `${sistema}_escena_imagen` };
  const AVISO = `${sistema}-escena`;

  // Al azar sale una distinta de la de la última visita, y es la misma en todas
  // partes mientras dure la pestaña. Con las imágenes propias, igual.
  const sorteada = sortear(alAzar, leerLocal(CLAVE.ultima));
  guardarLocal(CLAVE.ultima, sorteada);
  let propiaDeHoy = null;
  const sortearPropia = (propias) => {
    if (!propias.some((p) => p.id === propiaDeHoy)) {
      propiaDeHoy = sortear(propias.map((p) => p.id), leerLocal(CLAVE.ultimaPropia));
      guardarLocal(CLAVE.ultimaPropia, propiaDeHoy);
    }
    return propias.find((p) => p.id === propiaDeHoy);
  };

  const leer = () => {
    const propias = imagenesDe(sistema);
    const antigua = leerLocal(CLAVE.antigua);
    const elegida = eleccionValida(leerLocal(CLAVE.escena), propias, Boolean(antigua), escenas);
    const propia = elegida === MIAS ? sortearPropia(propias) : propiaElegida(elegida, propias);
    return {
      elegida,
      propias,
      propia,
      antigua: elegida === 'imagen' ? antigua : null,
      encuadre: posicionDe(propia?.foco, FOCO_ENTRADA),
      entrada: leerLocal(CLAVE.entrada) !== 'no',
    };
  };
  const guardar = (clave, valor) => {
    guardarLocal(clave, valor);
    window.dispatchEvent(new Event(AVISO));
  };

  // La escena que toca y, si es una imagen propia, su dirección en cuanto se abre.
  const useEscena = ({ elegida, propia, antigua }) => {
    const direcciones = useImagenPropia(propia?.id);
    if (antigua) return { escena: 'imagen', imagen: antigua };
    // El navegador puede haber borrado la imagen: entonces, una escena cualquiera.
    if (propia && direcciones !== null) return { escena: 'imagen', imagen: direcciones?.imagen };
    return { escena: propia || elegida === 'azar' ? sorteada : elegida, imagen: null };
  };

  return {
    sistema,
    leer,
    useEscena,
    guardarEscena: (clave) => guardar(CLAVE.escena, clave),
    guardarEntrada: (mostrar) => guardar(CLAVE.entrada, mostrar ? 'si' : 'no'),
    usePreferencia() {
      const [preferencia, setPreferencia] = useState(leer);
      useEffect(() => {
        const alCambiar = () => setPreferencia(leer());
        alCambiar();
        window.addEventListener(AVISO, alCambiar);
        const dejar = escucharImagenes(alCambiar);
        return () => {
          window.removeEventListener(AVISO, alCambiar);
          dejar();
        };
      }, []);
      return { ...preferencia, ...useEscena(preferencia) };
    },
  };
}
