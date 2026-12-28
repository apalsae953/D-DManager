import { useEffect, useRef, useState } from 'react';
import { useSistema } from '../contexto/ContextoSistema.jsx';
import { menosMovimiento } from '../servicios/ajustes.js';
import { useAjustes } from '../contexto/ContextoAjustes.jsx';

// El motor y cada escena se bajan la primera vez que hacen falta.
const ESCENAS = import.meta.glob('./escenas/{cofre,sellada,brujula,hoguera,espadas,puerta,campana,dado,sable,ojo,errante,sellos}.js');
const cargar = (escena) => Promise.all([import('./Motor.js'), ESCENAS[`./escenas/${escena}.js`]()]);
export const precargar = (escena) => cargar(escena).catch(() => null);

// Una escena 3D dentro de la página. Solo adorna: si el navegador no puede con ella, no se
// pinta nada y todo sigue funcionando.
//  - `orden`: { que, datos, vez }; cada `vez` nueva se le manda a la escena.
//  - `entera`: sin marco, para las que van a pantalla completa.
//  - `modo`: el que manda en los colores, si no es el de la página.
export function Pieza3D({ escena, orden, modo, entera = false, className = '', alListo, alFallo, tope = 2 }) {
  const { sistema: actual } = useSistema();
  const sistema = modo || actual;
  const { ilustraciones } = useAjustes().ajustes;
  const [estado, setEstado] = useState('cargando');
  const hueco = useRef(null);
  const motor = useRef(null);
  const ultima = useRef({});
  ultima.current = { orden, alListo, alFallo };
  const fuera = !ilustraciones || estado === 'fallo';

  useEffect(() => {
    if (!ilustraciones) {
      ultima.current.alFallo?.();
      return undefined;
    }
    let vivo = true;
    // Un lienzo que ha perdido su contexto no se puede volver a usar: cada montaje trae el suyo.
    const lienzo = document.createElement('canvas');
    hueco.current?.append(lienzo);
    setEstado('cargando');
    let creado = null;
    cargar(escena)
      .then(async ([{ Motor }, { default: receta }]) => {
        if (!vivo) return;
        creado = new Motor({ lienzo, sistema, quieta: menosMovimiento(), tope });
        if (!(await creado.montar(receta)) || !vivo) return;
        motor.current = creado;
        const { orden: pendiente } = ultima.current;
        if (pendiente) creado.orden(pendiente.que, pendiente.datos);
        creado.despertar();
        setEstado('lista');
        ultima.current.alListo?.();
      })
      .catch((error) => {
        console.warn(`No se ha podido preparar la escena «${escena}»:`, error);
        if (!vivo) return;
        setEstado('fallo');
        ultima.current.alFallo?.();
      });
    return () => {
      vivo = false;
      motor.current = null;
      creado?.destruir();
      lienzo.remove();
    };
  }, [escena, sistema, ilustraciones, tope]);

  const vez = orden?.vez;
  useEffect(() => {
    const { orden: nueva } = ultima.current;
    if (nueva) motor.current?.orden(nueva.que, nueva.datos);
  }, [vez]);

  if (fuera) return null;
  return <div ref={hueco} aria-hidden="true" className={`p3 ${entera ? 'es-entera' : ''} ${estado === 'lista' ? 'esta-lista' : ''} ${className}`} />;
}
