import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { ArrowLeft } from 'lucide-react';
import { Pieza3D } from '../../piezas3d/Pieza3D.jsx';
import '../../estilos/starwars.css';

const SALTO = 2.6; // segundos de hiperespacio antes de llegar
const ESPERA_3D = 1900; // si para entonces no han llegado el sable y el planeta en 3D, salen los dibujados
const BANDOS = {
  luz: { frase: 'Que la tirada te acompañe.', cambiar: 'Pasarse al lado oscuro' },
  oscuro: { frase: 'Tu falta de dados resulta molesta.', cambiar: 'Volver al lado luminoso' },
};

const quieto = () => document.documentElement.dataset.animaciones === 'no' || window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// Estrellas en tres dimensiones: salto al hiperespacio, frenazo y deriva lenta.
function Estrellas({ desde }) {
  const lienzo = useRef(null);
  useEffect(() => {
    const canvas = lienzo.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;
    const parado = quieto();
    let ancho = 0;
    let alto = 0;
    const medir = () => {
      const escala = Math.min(window.devicePixelRatio || 1, 1.75);
      ancho = canvas.clientWidth;
      alto = canvas.clientHeight;
      canvas.width = ancho * escala;
      canvas.height = alto * escala;
      ctx.setTransform(escala, 0, 0, escala, 0, 0);
    };
    const nueva = (z = Math.random()) => ({ x: Math.random() * 2 - 1, y: Math.random() * 2 - 1, z: Math.max(0.04, z), tono: Math.random() });
    const estrellas = Array.from({ length: 520 }, () => nueva());

    const pintar = (paso, estela) => {
      ctx.clearRect(0, 0, ancho, alto);
      const foco = Math.max(ancho, alto) * 0.5;
      estrellas.forEach((e, i) => {
        e.z -= paso;
        if (e.z <= 0.03) estrellas[i] = nueva(1);
        const { x, y, z, tono } = estrellas[i];
        const [px, py] = [ancho / 2 + (x / z) * foco, alto * 0.46 + (y / z) * foco];
        if (px < -60 || px > ancho + 60 || py < -60 || py > alto + 60) {
          if (z < 0.5) estrellas[i] = nueva(1);
          return;
        }
        const cerca = 1 - z;
        ctx.globalAlpha = Math.min(1, 0.25 + cerca);
        const color = tono > 0.82 ? '#bcd4ff' : tono < 0.1 ? '#ffe2b8' : '#fff';
        if (estela > 0.002) {
          const atras = z + estela;
          ctx.strokeStyle = tono > 0.45 ? '#a9caff' : '#fff';
          ctx.lineWidth = 0.5 + cerca * 2;
          ctx.beginPath();
          ctx.moveTo(px, py);
          ctx.lineTo(ancho / 2 + (x / atras) * foco, alto * 0.46 + (y / atras) * foco);
          ctx.stroke();
        } else {
          ctx.fillStyle = color;
          ctx.beginPath();
          ctx.arc(px, py, 0.35 + cerca * 1.3, 0, Math.PI * 2);
          ctx.fill();
        }
      });
      ctx.globalAlpha = 1;
    };

    medir();
    let cuadro = 0;
    let antes = performance.now();
    let t = 0;
    const seguir = (ahora) => {
      const dt = Math.min(0.05, (ahora - antes) / 1000);
      antes = ahora;
      t = Math.max(0, (ahora - desde) / 1000);
      // Acelera, corre y frena de golpe al llegar.
      const empuje = t < SALTO ? Math.min(1, t / 1.1) ** 2 : Math.max(0, 1 - (t - SALTO) / 0.55) ** 3;
      pintar(dt * (0.018 + empuje * 0.85), empuje * 0.16);
      cuadro = requestAnimationFrame(seguir);
    };
    if (parado) pintar(0, 0);
    else cuadro = requestAnimationFrame(seguir);
    const alMedir = () => {
      medir();
      if (parado) pintar(0, 0);
    };
    window.addEventListener('resize', alMedir);
    return () => {
      cancelAnimationFrame(cuadro);
      window.removeEventListener('resize', alMedir);
    };
  }, [desde]);
  return <canvas ref={lienzo} className="sw-estrellas" aria-hidden="true" />;
}

// El modo que viene: a pantalla completa y sin nada dentro todavía. Todo lo que se ve es de
// diseño propio. Se sale con el botón, con Escape o con el «atrás» del navegador.
export default function StarWarsProximamente({ onCerrar }) {
  const [bando, setBando] = useState('luz');
  const volver = useRef(null);
  const sable = useRef(null);
  const cerrar = useRef(onCerrar);
  cerrar.current = onCerrar;

  // 'espera' mientras se baja el 3D, 'si' cuando se ve y 'no' si se usa el dibujado.
  const [en3d, setEn3d] = useState('espera');
  const [desde] = useState(() => performance.now());
  const [sitio, setSitio] = useState(null);
  useEffect(() => {
    const id = setTimeout(() => setEn3d((e) => (e === 'espera' ? 'no' : e)), quieto() ? 8000 : ESPERA_3D);
    return () => clearTimeout(id);
  }, []);
  // El sable de verdad se pone donde está su botón.
  useEffect(() => {
    const medir = () => {
      const r = sable.current?.getBoundingClientRect();
      if (r?.width) setSitio({ x: r.left / window.innerWidth, y: (r.top + r.height / 2) / window.innerHeight, ancho: r.width / window.innerWidth });
    };
    medir();
    const vigia = new ResizeObserver(medir);
    [sable.current, sable.current.parentElement, document.documentElement].forEach((e) => vigia.observe(e));
    return () => vigia.disconnect();
  }, []);
  const alListo = useCallback(() => setEn3d((e) => (e === 'espera' ? 'si' : e)), []);
  const alFallo = useCallback(() => setEn3d('no'), []);

  useEffect(() => {
    volver.current?.focus({ preventScroll: true });
    const alPulsar = (e) => {
      if (e.key !== 'Escape') return;
      e.stopPropagation();
      cerrar.current();
    };
    document.addEventListener('keydown', alPulsar);
    document.documentElement.classList.add('con-entrada');
    return () => {
      document.removeEventListener('keydown', alPulsar);
      document.documentElement.classList.remove('con-entrada');
    };
  }, []);

  const { frase, cambiar } = BANDOS[bando];
  return createPortal(
    <div className={`sw es-${bando} ${en3d === 'si' ? 'en-3d' : ''}`} role="dialog" aria-modal="true" aria-label="Star Wars, próximamente">
      <Estrellas desde={desde} />
      <p className="sw-prologo">No hace tanto tiempo, en una mesa muy, muy cercana…</p>
      <p className="sw-fondo">
        <span>Star</span> <span>Wars</span>
      </p>
      <div className="sw-velo" aria-hidden="true" />
      {en3d !== 'no' && sitio && (
        <Pieza3D escena="sable" modo="dnd" entera tope={1.75} orden={{ que: 'poner', datos: { desde, sitio, bando }, vez: `${bando} ${sitio.x} ${sitio.y} ${sitio.ancho}` }} alListo={alListo} alFallo={alFallo} />
      )}
      <div className="sw-planeta" aria-hidden="true" />
      <div className="sw-centro">
        <p className="sw-titulo">Próximamente</p>
        <button ref={sable} type="button" className="sw-sable" onClick={() => setBando((b) => (b === 'luz' ? 'oscuro' : 'luz'))} aria-label={cambiar} title={cambiar}>
          <span className="sw-mango" aria-hidden="true" />
          <span className="sw-hoja" aria-hidden="true" />
        </button>
        <p className="sw-frase" aria-live="polite">
          {frase}
        </p>
        <p className="sw-nota">D&amp;D y Star Wars preparan dos libros oficiales para 2027. Cuando salgan, aquí ya tienen sitio.</p>
      </div>
      <button ref={volver} type="button" className="sw-volver" onClick={onCerrar}>
        <ArrowLeft aria-hidden="true" /> Volver
      </button>
    </div>,
    document.body
  );
}
