import { useRef, useState } from 'react';
import { leerFoco, posicionDe } from '../../dominio/medidasImagen.js';

const PASO = 4;
const FLECHAS = { ArrowLeft: [-PASO, 0], ArrowRight: [PASO, 0], ArrowUp: [0, -PASO], ArrowDown: [0, PASO] };
const encajar = (n) => Math.round(Math.min(100, Math.max(0, n)));

// La imagen entera con una marca en lo que no se puede perder, y al lado cómo queda
// recortada en cada sitio. Se toca la imagen o se arrastra la marca; con el teclado,
// las flechas. `vistas` son [nombre, clase, estilo].
export function Encuadre({ imagen, foco, base, vistas, onFoco, onMedidas, onFallo }) {
  const caja = useRef(null);
  const [enMano, setEnMano] = useState(null); // mientras se arrastra, sin guardar
  const puesto = enMano || leerFoco(foco, base);

  const donde = (e) => {
    const r = caja.current.getBoundingClientRect();
    return { x: encajar(((e.clientX - r.left) / r.width) * 100), y: encajar(((e.clientY - r.top) / r.height) * 100) };
  };
  const soltar = () => {
    if (enMano) onFoco(enMano);
    setEnMano(null);
  };
  const conFlechas = (e) => {
    const paso = FLECHAS[e.key];
    if (!paso) return;
    e.preventDefault();
    onFoco({ x: encajar(puesto.x + paso[0]), y: encajar(puesto.y + paso[1]) });
  };

  return (
    <div className="im-encuadre">
      <div ref={caja} className="im-entera" onClick={(e) => e.target.tagName === 'IMG' && onFoco(donde(e))}>
        <img src={imagen} alt="" draggable={false} onLoad={(e) => onMedidas?.({ ancho: e.target.naturalWidth, alto: e.target.naturalHeight })} onError={onFallo} />
        <button
          type="button"
          className="im-marca"
          style={{ left: `${puesto.x}%`, top: `${puesto.y}%` }}
          aria-label="Centro de la imagen. Muévelo con las flechas."
          onKeyDown={conFlechas}
          onPointerDown={(e) => {
            e.currentTarget.setPointerCapture(e.pointerId);
            setEnMano(puesto);
          }}
          onPointerMove={(e) => enMano && setEnMano(donde(e))}
          onPointerUp={soltar}
          onPointerCancel={() => setEnMano(null)}
        />
      </div>
      <div className="im-vistas">
        {vistas.map(([nombre, clase, estilo]) => (
          <figure key={nombre} className={clase} style={estilo}>
            <img src={imagen} alt="" style={{ objectPosition: posicionDe(puesto, base) }} />
            <figcaption>{nombre}</figcaption>
          </figure>
        ))}
      </div>
    </div>
  );
}
