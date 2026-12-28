import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useSistema } from '../contexto/ContextoSistema.jsx';
import { SISTEMA_JUJUTSU } from '../dominio/sistemas.js';
import { menosMovimiento, sinIlustraciones } from '../servicios/ajustes.js';
import { escucharMomentos } from './momentos.js';
import { Pieza3D, precargar } from './Pieza3D.jsx';

const ESPERA = 1300; // si tarda más en estar lista, el momento ya ha pasado

// `tapa`: ocupa la pantalla entera y se quita con un toque. Las demás se ven sobre la página,
// que sigue funcionando debajo.
const ESPADAS = { escena: 'espadas', que: 'chocar', dura: 1750, texto: 'Empieza el combate' };
const MOMENTOS = {
  combate: (jujutsu) => (jujutsu ? { escena: 'campana', que: 'golpe', dura: 2500, texto: 'Empieza el combate', tapa: true } : ESPADAS),
  critico: (jujutsu) => (jujutsu ? null : { escena: 'espadas', que: 'tajo', dura: 950, texto: '¡Crítico!' }),
  descanso: (jujutsu) => (jujutsu ? null : { escena: 'hoguera', que: 'amanecer', dura: 3300, texto: 'Descanso largo', tapa: true }),
};
let cuenta = 0;

export function Momentos() {
  const { sistema } = useSistema();
  const [momento, setMomento] = useState(null);

  useEffect(
    () =>
      escucharMomentos(({ nombre, texto, preparar }) => {
        if (menosMovimiento() || sinIlustraciones()) return;
        const receta = MOMENTOS[nombre]?.(sistema === SISTEMA_JUJUTSU);
        if (preparar && receta) precargar(receta.escena);
        else if (receta) setMomento({ ...receta, texto: texto || receta.texto, vez: ++cuenta });
      }),
    [sistema]
  );
  useEffect(() => setMomento(null), [sistema]);

  const terminar = useCallback(() => setMomento(null), []);
  return momento ? createPortal(<Momento key={momento.vez} {...momento} alTerminar={terminar} />, document.body) : null;
}

function Momento({ escena, que, dura, texto, tapa, vez, alTerminar }) {
  const [lista, setLista] = useState(false);
  const [saliendo, setSaliendo] = useState(false);
  const orden = useRef({ que, vez }).current;
  const alListo = useCallback(() => setLista(true), []);

  useEffect(() => {
    const id = setTimeout(lista ? () => setSaliendo(true) : alTerminar, lista ? dura : ESPERA);
    return () => clearTimeout(id);
  }, [lista, dura, alTerminar]);
  useEffect(() => {
    if (!saliendo) return undefined;
    const id = setTimeout(alTerminar, 380);
    return () => clearTimeout(id);
  }, [saliendo, alTerminar]);
  useEffect(() => {
    if (!tapa) return undefined;
    const saltar = () => setSaliendo(true);
    window.addEventListener('keydown', saltar);
    return () => window.removeEventListener('keydown', saltar);
  }, [tapa]);

  return (
    <div className={`momento de-${que} ${tapa ? 'es-tapa' : ''} ${lista ? 'esta-lista' : ''} ${saliendo ? 'esta-saliendo' : ''}`} onPointerDown={tapa ? () => setSaliendo(true) : undefined} aria-hidden="true">
      <Pieza3D escena={escena} orden={orden} entera tope={1.5} alListo={alListo} alFallo={alTerminar} />
      {lista && <p>{texto}</p>}
    </div>
  );
}
