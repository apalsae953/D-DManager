import { useEffect, useState } from 'react';

const leerLocal = (clave) => {
  try {
    return localStorage.getItem(clave);
  } catch {
    return null;
  }
};
const escribirLocal = (clave, valor) => {
  try {
    localStorage.setItem(clave, valor);
  } catch {
    /* sin almacenamiento la elección dura lo que la pestaña */
  }
};

// Qué escena abre cada modo y si se enseña. Se guarda solo en este navegador.
// `prefijo` separa los dos modos; `alAzar` son las claves que entran en el sorteo.
export function crearPreferenciaEscena(prefijo, alAzar) {
  const CLAVE = { escena: `${prefijo}_escena`, entrada: `${prefijo}_entrada`, ultima: `${prefijo}_escena_ultima` };
  const AVISO = `${prefijo}-escena`;

  // Al azar sale una distinta de la de la última visita, y es la misma en todas
  // partes mientras dure la pestaña.
  const candidatas = alAzar.filter((clave) => clave !== leerLocal(CLAVE.ultima));
  const sorteada = candidatas[Math.floor(Math.random() * candidatas.length)];
  escribirLocal(CLAVE.ultima, sorteada);

  const avisar = () => window.dispatchEvent(new Event(AVISO));
  const leer = () => ({ elegida: leerLocal(CLAVE.escena) || 'azar', entrada: leerLocal(CLAVE.entrada) !== 'no' });
  const resolver = ({ elegida }) => (elegida === 'azar' ? sorteada : elegida);

  return {
    leer,
    resolver,
    avisar,
    guardarEscena(clave) {
      escribirLocal(CLAVE.escena, clave);
      avisar();
    },
    guardarEntrada(mostrar) {
      escribirLocal(CLAVE.entrada, mostrar ? 'si' : 'no');
      avisar();
    },
    // `leerTodo` permite a un modo añadir lo suyo (Jujutsu, la imagen propia).
    usePreferencia(leerTodo = leer) {
      const [preferencia, setPreferencia] = useState(leerTodo);
      useEffect(() => {
        const alCambiar = () => setPreferencia(leerTodo());
        window.addEventListener(AVISO, alCambiar);
        return () => window.removeEventListener(AVISO, alCambiar);
      }, [leerTodo]);
      return { ...preferencia, escena: resolver(preferencia) };
    },
  };
}
