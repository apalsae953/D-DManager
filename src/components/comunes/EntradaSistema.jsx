import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useSistema } from '../../contexto/ContextoSistema.jsx';
import { SISTEMA_DND, SISTEMA_JUJUTSU } from '../../dominio/sistemas.js';
import { ESCENAS_DND, leerPreferenciaDnd, resolverEscenaDnd } from '../../escenasDnd/preferencia.js';
import { cargarJujutsu } from '../../jujutsu/cargar.js';
import { Escena } from '../../jujutsu/escenas/LienzoEscena.jsx';
import { ESCENAS, leerPreferencia, resolverEscena } from '../../jujutsu/escenas/preferencia.js';

const DURACION = 3000;
const SALIDA = 520;

const MODOS = {
  [SISTEMA_JUJUTSU]: { titulo: 'Jujutsu Archive', escenas: ESCENAS, leer: leerPreferencia, resolver: resolverEscena, cargar: cargarJujutsu },
  [SISTEMA_DND]: { titulo: 'D&D Manager', escenas: ESCENAS_DND, leer: leerPreferenciaDnd, resolver: resolverEscenaDnd, cargar: () => Promise.resolve() },
};

// Entrada de cada modo: tapa la carga con una escena y se retira cuando ha
// terminado y el módulo está listo. Un toque o cualquier tecla la salta.
export function EntradaSistema() {
  const { entradaVisible, terminarEntrada } = useSistema();
  return entradaVisible ? createPortal(<Entrada {...entradaVisible} alTerminar={terminarEntrada} />, document.body) : null;
}

function Entrada({ origen, modo, alTerminar }) {
  const { titulo, escenas, leer, resolver, cargar } = MODOS[modo];
  const [saliendo, setSaliendo] = useState(false);
  const [{ escena, imagen }] = useState(() => {
    const preferencia = leer();
    return { escena: resolver(preferencia), imagen: preferencia.imagen };
  });
  const refTerminar = useRef(alTerminar);
  refTerminar.current = alTerminar;

  useEffect(() => {
    let vivo = true;
    const espera = new Promise((listo) => setTimeout(listo, DURACION));
    // Si la descarga falla, la entrada se va igual y <App> enseña el error.
    Promise.all([espera, cargar().catch(() => null)]).then(() => vivo && setSaliendo(true));
    const saltar = () => setSaliendo(true);
    window.addEventListener('keydown', saltar);
    return () => {
      vivo = false;
      window.removeEventListener('keydown', saltar);
    };
  }, [cargar]);

  // Mientras tapa la pantalla, la página de debajo no se desplaza ni enseña su
  // barra lateral. Vuelve al empezar a retirarse, cuando aún no se ve.
  useEffect(() => {
    if (saliendo) return undefined;
    document.documentElement.classList.add('con-entrada');
    return () => document.documentElement.classList.remove('con-entrada');
  }, [saliendo]);

  useEffect(() => {
    if (!saliendo) return undefined;
    const id = setTimeout(() => refTerminar.current(), SALIDA);
    return () => clearTimeout(id);
  }, [saliendo]);

  const nombre = escenas.find((e) => e.clave === escena)?.nombre;

  return (
    <div className={`entrada-modo de-${modo} desde-${origen} ${saliendo ? 'esta-saliendo' : ''}`} onPointerDown={() => setSaliendo(true)} role="status">
      <div className="entrada-modo-escena">
        <Escena escena={escena} imagen={imagen} entrada={DURACION / 1000} />
      </div>
      <div className="entrada-modo-rotulo">
        <p className="entrada-modo-titulo">{titulo}</p>
        {nombre && <p className="entrada-modo-nombre">{nombre}</p>}
      </div>
      <p className="entrada-modo-saltar">Toca para saltar</p>
    </div>
  );
}
