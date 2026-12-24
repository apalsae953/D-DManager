import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import '../../estilos/ficha.css';

// Se espera un momento a que la cifra se quede quieta: al escribirla cambia varias veces.
const QUIETA = 280;
const DURA = 1300;

// Lo que acaba de subir o bajar una cifra de vida. `de` dice de quién es: si cambia, no
// ha pasado nada.
export function useGolpe(valor, de) {
  const visto = useRef({ valor, de });
  const [golpe, setGolpe] = useState(null);
  useEffect(() => {
    if (visto.current.de !== de) visto.current = { valor, de };
    if (valor === visto.current.valor || !Number.isFinite(valor)) return undefined;
    const id = setTimeout(() => {
      const cuanto = valor - visto.current.valor;
      visto.current = { valor, de };
      if (cuanto) setGolpe({ cuanto, id: Date.now() });
    }, QUIETA);
    return () => clearTimeout(id);
  }, [valor, de]);
  useEffect(() => {
    if (!golpe) return undefined;
    const id = setTimeout(() => setGolpe(null), DURA);
    return () => clearTimeout(id);
  }, [golpe]);
  return golpe;
}

const decir = (n) => (n > 0 ? `+${n}` : `−${-n}`);

// La cifra que salta encima de la barra de vida de una fila.
export function Golpe({ valor, de }) {
  const golpe = useGolpe(valor, de);
  return (
    golpe && (
      <span key={golpe.id} className={`ff-golpe ${golpe.cuanto > 0 ? 'es-cura' : 'es-danio'}`} aria-hidden="true">
        {decir(golpe.cuanto)}
      </span>
    )
  );
}

// En la propia ficha se nota en toda la pantalla: un destello en los bordes y la cifra.
export function EfectoVida({ valor, maximo, de }) {
  const golpe = useGolpe(valor, de);
  if (!golpe) return null;
  const fuerza = maximo > 0 ? Math.min(1, 0.35 + Math.abs(golpe.cuanto) / maximo) : 0.5;
  return createPortal(
    <div key={golpe.id} className={`ff-efecto ${golpe.cuanto > 0 ? 'es-cura' : 'es-danio'}`} style={{ '--ff-fuerza': fuerza }} aria-hidden="true">
      <b>{decir(golpe.cuanto)}</b>
    </div>,
    document.body
  );
}
