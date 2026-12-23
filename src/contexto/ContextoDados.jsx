import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { combinarModos, tirarD20, tirarNotacion } from '../motor/dados.js';
import { useSistema } from './ContextoSistema.jsx';
import { useAjustes } from './ContextoAjustes.jsx';
import { useTiradasMesa } from '../hooks/useTiradasMesa.js';
import { ResultadoTirada } from '../components/dados/ResultadoTirada.jsx';
import { TiradasAjenas } from '../components/dados/TiradasAjenas.jsx';

// Tiradas desde cualquier punto de la aplicación. Las fichas piden una tirada
// con su título y su bono; aquí se aplica la ventaja elegida en la bandeja, se
// enseña el resultado, se guarda en el historial de cada modo y, si se está en
// una campaña, se comparte con el resto de la mesa.

const ContextoDados = createContext(null);
const MAX_HISTORIAL = 60;
const SIN_MESA = { mesa: null, opciones: [], elegir: null, conSesion: false };
const claveHistorial = (sistema) => `historial_dados_${sistema}`;

function leerHistorial(sistema) {
  try {
    const guardado = JSON.parse(localStorage.getItem(claveHistorial(sistema)) || '[]');
    return Array.isArray(guardado) ? guardado : [];
  } catch {
    return [];
  }
}

export function useDados() {
  const contexto = useContext(ContextoDados);
  if (!contexto) throw new Error('useDados debe usarse dentro de <ProveedorDados>');
  return contexto;
}

export function ProveedorDados({ children }) {
  const { sistema } = useSistema();
  const { tiradasAjenas } = useAjustes().ajustes;
  const [modo, setModo] = useState('normal');
  const [historial, setHistorial] = useState(() => leerHistorial(sistema));
  const [actual, setActual] = useState(null);
  const modoRef = useRef(modo);
  modoRef.current = modo;
  // Campaña con la que se comparten las tiradas; la decide <App>. `opciones` son
  // las que se pueden elegir cuando no la fija lo que hay en pantalla.
  const [{ mesa, opciones, elegir, conSesion }, conectarMesa] = useState(SIN_MESA);
  const enMesa = useTiradasMesa(mesa);
  const { compartir, secretas } = enMesa;

  useEffect(() => {
    setHistorial(leerHistorial(sistema));
    setActual(null);
  }, [sistema]);

  const registrar = useCallback(
    (tirada, { sinTarjeta = false } = {}) => {
      const entrada = { id: crypto.randomUUID(), momento: Date.now(), ...tirada };
      if (!sinTarjeta) setActual(entrada);
      if (!secretas) compartir(entrada);
      setHistorial((previo) => {
        // Las acciones son funciones: solo valen para la tarjeta en pantalla.
        const { acciones, ...guardable } = entrada;
        const siguiente = [guardable, ...previo].slice(0, MAX_HISTORIAL);
        try {
          localStorage.setItem(claveHistorial(sistema), JSON.stringify(siguiente));
        } catch {
          /* sin almacenamiento el historial dura lo que la pestaña */
        }
        return siguiente;
      });
      return entrada;
    },
    [sistema, secretas, compartir]
  );

  // Prueba, salvación o ataque con d20. La ventaja de la bandeja se gasta con
  // la tirada: dejarla puesta sin querer es el error más habitual en mesa.
  const tirarPrueba = useCallback(
    ({ titulo, modificador = 0, modo: modoPropio = 'normal', motivo, rangoCritico, acciones, sinVentaja = false, esAtaque = false, rotuloCritico }) => {
      const modoFinal = sinVentaja ? 'normal' : combinarModos(modoRef.current, modoPropio);
      const resultado = tirarD20({ modificador, modo: modoFinal, rangoCritico });
      if (!sinVentaja) setModo('normal');
      registrar({ tipo: 'd20', titulo, motivo, esAtaque, rotuloCritico, ...resultado, acciones: acciones?.(resultado) || [] });
      return resultado;
    },
    [registrar]
  );

  const tirarDados = useCallback(
    ({ titulo, notacion, acciones, ...opciones }) => {
      const resultado = tirarNotacion(notacion, opciones);
      if (!resultado) return null;
      registrar({
        tipo: 'dados',
        titulo,
        ...resultado,
        etiqueta: opciones.multiplicadorDados ? `Dados ×${opciones.multiplicadorDados}` : opciones.critico ? 'Daño crítico' : null,
        acciones: acciones?.(resultado) || [],
      });
      return resultado;
    },
    [registrar]
  );

  const limpiarHistorial = useCallback(() => {
    setHistorial([]);
    try {
      localStorage.removeItem(claveHistorial(sistema));
    } catch {
      /* nada que limpiar */
    }
  }, [sistema]);

  const valor = useMemo(
    () => ({ modo, setModo, historial, registrar, tirarPrueba, tirarDados, limpiarHistorial, mesa, opcionesMesa: opciones, elegirMesa: elegir, conSesion, conectarMesa, enMesa }),
    // `enMesa` se recrea en cada pintado: aquí cuentan sus datos.
    [modo, historial, registrar, tirarPrueba, tirarDados, limpiarHistorial, mesa, opciones, elegir, conSesion, enMesa.tiradas, enMesa.secretas, enMesa.fallo]
  );

  return (
    <ContextoDados.Provider value={valor}>
      {children}
      {tiradasAjenas && <TiradasAjenas tiradas={enMesa.ajenas} />}
      {actual && <ResultadoTirada key={actual.id} tirada={actual} onCerrar={() => setActual(null)} />}
    </ContextoDados.Provider>
  );
}
