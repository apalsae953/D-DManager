import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useSistema } from '../../contexto/ContextoSistema.jsx';
import { SISTEMA_DND, SISTEMA_JUJUTSU, SISTEMA_TIERRA_MEDIA } from '../../dominio/sistemas.js';
import { entradaDnd, ESCENAS_DND } from '../../escenasDnd/preferencia.js';
import { cargarJujutsu } from '../../jujutsu/cargar.js';
import { Escena, LienzoEscena } from '../../jujutsu/escenas/LienzoEscena.jsx';
import { entradaJujutsu, ESCENAS } from '../../jujutsu/escenas/preferencia.js';
import { ENTRADAS_3D } from '../../piezas3d/entradas.js';
import { Pieza3D } from '../../piezas3d/Pieza3D.jsx';
import { cargarTierraMedia } from '../../tierramedia/cargar.js';
import { entradaTierraMedia, ESCENAS as ESCENAS_TM } from '../../tierramedia/escenas/preferencia.js';

const DURACION = 3000;
const SALIDA = 520;
const ESPERA_3D = 2600; // si la versión en 3D no ha llegado, se ve la dibujada

const MODOS = {
  [SISTEMA_JUJUTSU]: { titulo: 'Jujutsu Archive', escenas: ESCENAS, preferencia: entradaJujutsu, cargar: cargarJujutsu },
  [SISTEMA_DND]: { titulo: 'D&D Manager', escenas: ESCENAS_DND, preferencia: entradaDnd, cargar: () => Promise.resolve() },
  [SISTEMA_TIERRA_MEDIA]: { titulo: 'Tierra Media', escenas: ESCENAS_TM, preferencia: entradaTierraMedia, cargar: cargarTierraMedia },
};

// Entrada de cada modo: tapa la carga con una escena y se retira cuando ha
// terminado y el módulo está listo. Un toque o cualquier tecla la salta.
export function EntradaSistema() {
  const { entradaVisible, terminarEntrada } = useSistema();
  return entradaVisible ? createPortal(<Entrada {...entradaVisible} alTerminar={terminarEntrada} />, document.body) : null;
}

function Entrada({ origen, modo, alTerminar }) {
  const { titulo, escenas, preferencia, cargar } = MODOS[modo];
  const [saliendo, setSaliendo] = useState(false);
  const [leida] = useState(preferencia.leer); // la misma hasta que se retire
  const { escena, imagen } = preferencia.useEscena(leida);
  const pieza = ENTRADAS_3D[escena];
  // 'espera' mientras se baja la de 3D, 'si' cuando se ve y 'no' si se usa la dibujada.
  const [en3d, setEn3d] = useState(pieza ? 'espera' : 'no');
  const empezada = en3d !== 'espera';
  const refTerminar = useRef(alTerminar);
  refTerminar.current = alTerminar;

  useEffect(() => {
    if (empezada) return undefined;
    const id = setTimeout(() => setEn3d('no'), ESPERA_3D);
    return () => clearTimeout(id);
  }, [empezada]);

  // El reloj corre desde que se ve algo.
  useEffect(() => {
    if (!empezada) return undefined;
    let vivo = true;
    const espera = new Promise((listo) => setTimeout(listo, DURACION));
    // Si la descarga falla, la entrada se va igual y <App> enseña el error.
    Promise.all([espera, cargar().catch(() => null)]).then(() => vivo && setSaliendo(true));
    return () => {
      vivo = false;
    };
  }, [cargar, empezada]);
  useEffect(() => {
    const saltar = () => setSaliendo(true);
    window.addEventListener('keydown', saltar);
    return () => window.removeEventListener('keydown', saltar);
  }, []);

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
    <div className={`entrada-modo de-${modo} desde-${origen} ${en3d === 'si' ? `en-3d-${escena}` : ''} ${saliendo ? 'esta-saliendo' : ''}`} onPointerDown={() => setSaliendo(true)} role="status">
      <div className="entrada-modo-escena">
        {en3d !== 'no' && <Pieza3D escena={pieza} modo={modo} entera tope={1.75} alListo={() => setEn3d((e) => (e === 'espera' ? 'si' : e))} alFallo={() => setEn3d('no')} />}
        {en3d === 'no' && <Escena escena={escena} imagen={imagen} encuadre={leida.encuadre} entrada={DURACION / 1000} />}
        {modo === SISTEMA_TIERRA_MEDIA && <LienzoEscena escena="pavesas" className="entrada-modo-pavesas" />}
      </div>
      {empezada && (
        <div className="entrada-modo-rotulo">
          <p className="entrada-modo-titulo">{titulo}</p>
          {nombre && <p className="entrada-modo-nombre">{nombre}</p>}
        </div>
      )}
      <p className="entrada-modo-saltar">Toca para saltar</p>
    </div>
  );
}
