import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useSistema } from '../../contexto/ContextoSistema.jsx';
import { cargarJujutsu } from '../cargar.js';
import { Escena } from './LienzoEscena.jsx';
import { ESCENAS, leerPreferencia, resolverEscena } from './preferencia.js';

const DURACION = 3000;
const SALIDA = 520;

// Entrada de Jujutsu Mode: tapa la carga con una escena y se retira cuando ha
// terminado y el módulo está listo. Un toque o cualquier tecla la salta.
export function EntradaJujutsu() {
  const { entradaVisible, terminarEntrada } = useSistema();
  return entradaVisible ? createPortal(<Entrada origen={entradaVisible} alTerminar={terminarEntrada} />, document.body) : null;
}

function Entrada({ origen, alTerminar }) {
  const [saliendo, setSaliendo] = useState(false);
  const [{ escena, imagen }] = useState(() => {
    const preferencia = leerPreferencia();
    return { escena: resolverEscena(preferencia), imagen: preferencia.imagen };
  });
  const refTerminar = useRef(alTerminar);
  refTerminar.current = alTerminar;

  useEffect(() => {
    let vivo = true;
    const espera = new Promise((listo) => setTimeout(listo, DURACION));
    // Si la descarga falla, la entrada se va igual y <App> enseña el error.
    Promise.all([espera, cargarJujutsu().catch(() => null)]).then(() => vivo && setSaliendo(true));
    const saltar = () => setSaliendo(true);
    window.addEventListener('keydown', saltar);
    return () => {
      vivo = false;
      window.removeEventListener('keydown', saltar);
    };
  }, []);

  useEffect(() => {
    if (!saliendo) return undefined;
    const id = setTimeout(() => refTerminar.current(), SALIDA);
    return () => clearTimeout(id);
  }, [saliendo]);

  const nombre = ESCENAS.find((e) => e.clave === escena)?.nombre;

  return (
    <div className={`entrada-jj desde-${origen} ${saliendo ? 'esta-saliendo' : ''}`} onPointerDown={() => setSaliendo(true)} role="status">
      <div className="entrada-jj-escena">
        <Escena escena={escena} imagen={imagen} entrada={DURACION / 1000} />
      </div>
      <div className="entrada-jj-rotulo">
        <p className="entrada-jj-titulo">Jujutsu Archive</p>
        {nombre && <p className="entrada-jj-nombre">{nombre}</p>}
      </div>
      <p className="entrada-jj-saltar">Toca para saltar</p>
    </div>
  );
}
