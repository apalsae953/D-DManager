import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';
import { IconoD20 } from './IconoD20.jsx';
import { menosMovimiento as sinMovimiento } from '../../servicios/ajustes.js';
import { useAjustes } from '../../contexto/ContextoAjustes.jsx';
import { lanzarMomento, prepararMomento } from '../../piezas3d/momentos.js';

const GIRO_MS = 620;
const ROTULO_MODO = { ventaja: 'Ventaja', desventaja: 'Desventaja' };

// Tarjeta con el resultado de la última tirada. El número gira un instante y se
// planta; si la tirada ofrece continuación (tirar el daño, por ejemplo), la
// tarjeta espera más antes de irse para dar tiempo a pulsarla.
export function ResultadoTirada({ tirada, onCerrar }) {
  const { resultado } = useAjustes().ajustes;
  const [girando, setGirando] = useState(() => !sinMovimiento());
  const [cara, setCara] = useState(tirada.total);
  const [pausado, setPausado] = useState(false);
  const acciones = tirada.acciones || [];

  useEffect(() => {
    if (!girando) return undefined;
    const tope = tirada.tipo === 'd20' ? 20 : Math.max(6, tirada.total);
    const giro = setInterval(() => setCara(1 + Math.floor(Math.random() * tope)), 55);
    const fin = setTimeout(() => {
      clearInterval(giro);
      setCara(tirada.total);
      setGirando(false);
    }, GIRO_MS);
    return () => {
      clearInterval(giro);
      clearTimeout(fin);
    };
  }, [girando, tirada]);

  // Un ataque crítico se celebra a lo grande, justo cuando el dado se para.
  const celebra = Boolean(tirada.critico && tirada.esAtaque);
  useEffect(() => {
    if (!celebra) return;
    if (girando) prepararMomento('critico');
    else lanzarMomento('critico', tirada.rotuloCritico);
  }, [celebra, girando, tirada.rotuloCritico]);

  useEffect(() => {
    if (girando || pausado) return undefined;
    if (resultado === 'fijo') return undefined;
    const id = setTimeout(onCerrar, (acciones.length ? 14000 : 6500) * (resultado === 'corto' ? 0.5 : 1));
    return () => clearTimeout(id);
  }, [girando, pausado, acciones.length, onCerrar, resultado]);

  const estado = girando ? 'girando' : tirada.critico ? 'critico' : tirada.pifia ? 'pifia' : 'normal';
  // En 5e solo los ataques tienen crítico y pifia; en el resto es un dato más.
  const rotulo = tirada.critico
    ? tirada.rotuloCritico || (tirada.esAtaque ? '¡Crítico!' : '20 natural')
    : tirada.pifia
      ? tirada.esAtaque ? 'Pifia' : '1 natural'
      : tirada.etiqueta;

  return createPortal(
    <div
      className={`tirada tirada-${estado}`}
      role="status"
      aria-live="polite"
      onMouseEnter={() => setPausado(true)}
      onMouseLeave={() => setPausado(false)}
    >
      <div className="tirada-dado">
        <IconoD20 className="tirada-poligono" />
        <span className="tirada-total">{cara}</span>
      </div>

      <div className="min-w-0 flex-1">
        <p className="tirada-titulo">{tirada.titulo || 'Tirada'}</p>
        <p className="tirada-detalle">
          {tirada.notacion}
          {!girando && <DadosSueltos tirada={tirada} />}
        </p>
        {!girando && (rotulo || ROTULO_MODO[tirada.modo] || tirada.motivo) && (
          <p className="tirada-rotulo">
            {[rotulo, ROTULO_MODO[tirada.modo], tirada.motivo].filter(Boolean).join(' · ')}
          </p>
        )}
        {!girando && acciones.length > 0 && (
          <div className="mt-2 flex flex-wrap gap-1.5">
            {acciones.map((accion) => (
              <button key={accion.etiqueta} type="button" onClick={accion.alPulsar} className={`tirada-accion ${accion.destacada ? 'es-destacada' : ''}`}>
                {accion.etiqueta}
              </button>
            ))}
          </div>
        )}
      </div>

      <button type="button" onClick={onCerrar} aria-label="Cerrar resultado" className="tirada-cerrar">
        <X className="h-4 w-4" />
      </button>
    </div>,
    document.body
  );
}

// Dados individuales. Con ventaja o desventaja se tacha el que no cuenta.
export function DadosSueltos({ tirada }) {
  if (tirada.tipo === 'd20') {
    const descartado = tirada.dados.length > 1 ? tirada.dados.indexOf(tirada.natural) ^ 1 : -1;
    return (
      <span className="tirada-sueltos">
        {tirada.dados.map((d, i) => (
          <span key={i} className={i === descartado ? 'line-through opacity-45' : ''}>
            {d}
          </span>
        ))}
      </span>
    );
  }
  return (
    <span className="tirada-sueltos">
      {(tirada.grupos || []).flatMap((g, i) => g.resultados.map((r, j) => <span key={`${i}-${j}`}>{r}</span>))}
    </span>
  );
}
