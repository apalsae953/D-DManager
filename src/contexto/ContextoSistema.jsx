import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { CLAVE_STORAGE_SISTEMA, SISTEMAS, SISTEMA_DND, SISTEMA_JUJUTSU, SISTEMA_TIERRA_MEDIA, leerSistema, otrosSistemas } from '../dominio/sistemas.js';
import { entradaDnd } from '../escenasDnd/preferencia.js';
import { entradaJujutsu } from '../jujutsu/escenas/preferencia.js';
import { leerAjustes, menosMovimiento, sinIlustraciones } from '../servicios/ajustes.js';
import { guiaDelEnlace } from '../servicios/guia.js';
import { entradaTierraMedia } from '../tierramedia/escenas/preferencia.js';

const ContextoSistema = createContext(null);

// Duración total de la transición cinematográfica entre sistemas.
// Se reparte en: velo (0-350 ms), sello y onda (350-800 ms), revelado (800-1100 ms).
export const DURACION_TRANSICION = 1100;
const MOMENTO_CAMBIO = 520; // instante en el que la interfaz de debajo ya ha cambiado
const VELO_ENTRADA = 380; // lo que tarda la entrada de un modo en tapar la pantalla

function leerSistemaGuardado() {
  if (guiaDelEnlace?.modo) return guiaDelEnlace.modo;
  try {
    const { modoInicial } = leerAjustes();
    const guardado = modoInicial !== 'ultimo' ? modoInicial : localStorage.getItem(CLAVE_STORAGE_SISTEMA);
    return leerSistema(guardado);
  } catch {
    return SISTEMA_DND;
  }
}

const ENTRADAS = { [SISTEMA_DND]: entradaDnd, [SISTEMA_JUJUTSU]: entradaJujutsu, [SISTEMA_TIERRA_MEDIA]: entradaTierraMedia };
const TITULOS = { [SISTEMA_DND]: 'Gestor D&D', [SISTEMA_JUJUTSU]: 'Jujutsu Archive', [SISTEMA_TIERRA_MEDIA]: 'Tierra Media' };
const conEntrada = (modo) => !menosMovimiento() && !sinIlustraciones() && ENTRADAS[modo].leer().entrada;

export function ProveedorSistema({ children }) {
  const [sistema, setSistema] = useState(leerSistemaGuardado);
  // Entrada de un modo: null o { modo, origen }, con origen 'carga' (al abrir la
  // página) o 'cambio' (al venir de otro modo).
  const [entradaVisible, setEntradaVisible] = useState(() => (conEntrada(sistema) ? { modo: sistema, origen: 'carga' } : null));
  const terminarEntrada = useCallback(() => setEntradaVisible(null), []);
  // 'inactiva' | 'cerrando' | 'abriendo': controla qué fase pinta la transición.
  const [faseTransicion, setFaseTransicion] = useState('inactiva');
  const [sistemaDestino, setSistemaDestino] = useState(null);
  const temporizadores = useRef([]);

  const limpiarTemporizadores = useCallback(() => {
    temporizadores.current.forEach(clearTimeout);
    temporizadores.current = [];
  }, []);

  useEffect(() => limpiarTemporizadores, [limpiarTemporizadores]);

  // El atributo en <html> es el que activa toda la hoja de estilos del sistema.
  useEffect(() => {
    document.documentElement.dataset.sistema = sistema;
    document.title = TITULOS[sistema];
    try {
      localStorage.setItem(CLAVE_STORAGE_SISTEMA, sistema);
    } catch {
      /* almacenamiento no disponible: el modo simplemente no se recuerda */
    }
  }, [sistema]);

  const cambiarSistema = useCallback(
    (siguiente) => {
      if (!SISTEMAS[siguiente] || siguiente === sistema || faseTransicion !== 'inactiva' || entradaVisible) return;

      // Sin animación: el cambio es inmediato y accesible.
      if (menosMovimiento()) {
        setSistema(siguiente);
        return;
      }

      limpiarTemporizadores();
      if (conEntrada(siguiente)) {
        setEntradaVisible({ modo: siguiente, origen: 'cambio' });
        temporizadores.current.push(setTimeout(() => setSistema(siguiente), VELO_ENTRADA));
        return;
      }
      setSistemaDestino(siguiente);
      setFaseTransicion('cerrando');

      temporizadores.current.push(
        setTimeout(() => {
          setSistema(siguiente);
          setFaseTransicion('abriendo');
        }, MOMENTO_CAMBIO),
        setTimeout(() => {
          setFaseTransicion('inactiva');
          setSistemaDestino(null);
        }, DURACION_TRANSICION)
      );
    },
    [sistema, faseTransicion, entradaVisible, limpiarTemporizadores]
  );

  const valor = useMemo(
    () => ({
      sistema,
      identidad: SISTEMAS[sistema],
      otros: otrosSistemas(sistema),
      esJujutsu: sistema === SISTEMA_JUJUTSU,
      esDnd: sistema === SISTEMA_DND,
      esTierraMedia: sistema === SISTEMA_TIERRA_MEDIA,
      cambiarSistema,
      faseTransicion,
      transicionando: faseTransicion !== 'inactiva' || Boolean(entradaVisible),
      entradaVisible,
      terminarEntrada,
      sistemaDestino,
    }),
    [sistema, cambiarSistema, faseTransicion, sistemaDestino, entradaVisible, terminarEntrada]
  );

  return <ContextoSistema.Provider value={valor}>{children}</ContextoSistema.Provider>;
}

export function useSistema() {
  const contexto = useContext(ContextoSistema);
  if (!contexto) throw new Error('useSistema debe usarse dentro de <ProveedorSistema>');
  return contexto;
}
