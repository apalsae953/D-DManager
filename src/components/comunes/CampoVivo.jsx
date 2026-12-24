import { useEffect, useId, useRef, useState } from 'react';

const ESPERA = 350;

// Campo que guarda solo lo que se escribe, sin repintar media página con cada letra.
// Con `filas` es un texto largo que crece con lo que lleva dentro.
export function CampoVivo({ etiqueta, ayuda, valor, onCambiar, filas, className = '', oculta = false, ...resto }) {
  const id = useId();
  const [texto, setTexto] = useState(valor ?? '');
  const caja = useRef(null);
  const reloj = useRef(null);
  const vivo = useRef({});
  vivo.current = { onCambiar, texto, valor: valor ?? '' };

  const guardar = () => {
    clearTimeout(reloj.current);
    reloj.current = null;
    if (vivo.current.texto !== vivo.current.valor) vivo.current.onCambiar(vivo.current.texto);
  };
  // Lo que llega de otro dispositivo, si aquí no se está escribiendo.
  useEffect(() => {
    if (!reloj.current) setTexto(valor ?? '');
  }, [valor]);
  // Al cerrar la pantalla sale lo que quedara por guardar.
  useEffect(() => () => reloj.current && guardar(), []);
  useEffect(() => {
    const el = caja.current;
    if (!filas || !el) return undefined;
    const medir = () => {
      el.style.height = 'auto';
      el.style.height = `${el.scrollHeight + 2}px`;
    };
    medir();
    // Con otro ancho (al girar el móvil, por ejemplo) el mismo texto ocupa otras líneas.
    let ancho = el.clientWidth;
    let cuadro;
    const vigia = new ResizeObserver(() => {
      if (el.clientWidth === ancho) return;
      ancho = el.clientWidth;
      cuadro = requestAnimationFrame(medir);
    });
    vigia.observe(el);
    return () => {
      cancelAnimationFrame(cuadro);
      vigia.disconnect();
    };
  }, [texto, filas]);

  const Etiqueta = filas ? 'textarea' : 'input';
  return (
    <div className={`mu-campo ${className}`}>
      <label htmlFor={id} className={oculta ? 'sr-only' : undefined}>
        {etiqueta}
      </label>
      {ayuda && <small id={`${id}-ayuda`}>{ayuda}</small>}
      <Etiqueta
        ref={caja}
        id={id}
        rows={filas}
        className="pz-campo"
        value={texto}
        aria-describedby={ayuda ? `${id}-ayuda` : undefined}
        onChange={(e) => {
          setTexto(e.target.value);
          clearTimeout(reloj.current);
          reloj.current = setTimeout(guardar, ESPERA);
        }}
        onBlur={guardar}
        {...resto}
      />
    </div>
  );
}
