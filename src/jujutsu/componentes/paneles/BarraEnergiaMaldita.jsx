import { useEffect, useRef, useState } from 'react';
import { Minus, Plus, RotateCcw, Zap, ShieldOff } from 'lucide-react';

// Visualización de la Energía Maldita: barra continua con "fantasma" del valor
// anterior (para que se lea el gasto) y una fila de segmentos cuando la reserva
// es pequeña, que es lo habitual en niveles bajos (nivel + mod. de EM).
//
// Si el personaje no puede usar energía maldita (Heavenly Restriction o una
// Restricción Celestial completa) no se pinta ninguna barra: se muestra la
// condición en su lugar, como pide la ficha dinámica.
export function BarraEnergiaMaldita({
  energiaMaldita,
  onGastar,
  onRecuperar,
  onRestaurar,
  soloLectura = false,
  compacta = false,
}) {
  const { maximo, actual, temporal, disponible } = energiaMaldita;
  const [fantasma, setFantasma] = useState(actual);
  const [destello, setDestello] = useState(null); // 'gasto' | 'recuperacion'
  const anterior = useRef(actual);

  useEffect(() => {
    if (actual === anterior.current) return undefined;
    setDestello(actual < anterior.current ? 'gasto' : 'recuperacion');
    const previo = anterior.current;
    anterior.current = actual;

    // El fantasma se mantiene en el valor previo un instante y luego alcanza al real.
    const idFantasma = setTimeout(() => setFantasma(actual), 420);
    const idDestello = setTimeout(() => setDestello(null), 620);
    setFantasma(previo);
    return () => {
      clearTimeout(idFantasma);
      clearTimeout(idDestello);
    };
  }, [actual]);

  if (!disponible) {
    return (
      <div className="jj-placa flex items-center gap-3 px-4 py-3">
        <ShieldOff className="h-5 w-5 shrink-0 text-[color:var(--jj-tinta-tenue)]" />
        <div className="min-w-0">
          <p className="jj-etiqueta">Sin Energía Maldita</p>
          <p className="mt-0.5 text-sm text-[color:var(--jj-tinta-media)]">
            Restricción Celestial: este cuerpo no genera ni manipula energía maldita.
          </p>
        </div>
      </div>
    );
  }

  const total = Math.max(1, maximo);
  const porcentaje = Math.min(100, (actual / total) * 100);
  const porcentajeFantasma = Math.min(100, (fantasma / total) * 100);
  const porcentajeTemporal = Math.min(100 - porcentaje, (temporal / total) * 100);
  const usarSegmentos = maximo <= 20;

  return (
    <div className={`jj-placa jj-placa-energia relative overflow-hidden ${compacta ? 'px-3 py-2.5' : 'px-4 py-3.5'}`}>
      <div className="mb-2 flex flex-wrap items-baseline justify-between gap-2">
        <span className="jj-etiqueta flex items-center gap-1.5">
          <Zap className={`h-3 w-3 ${destello === 'gasto' ? 'text-maldicion-400' : 'text-maldito-400'}`} />
          Energía Maldita
        </span>
        <span className="font-mincho text-lg font-bold leading-none">
          <span
            className={`transition-colors duration-300 ${
              destello === 'gasto'
                ? 'text-maldicion-300'
                : destello === 'recuperacion'
                  ? 'text-inversa-300'
                  : 'jj-texto-energia'
            }`}
          >
            {actual}
          </span>
          {temporal > 0 && <span className="ml-1 text-sm text-inversa-300">+{temporal}</span>}
          <span className="ml-1 text-xs font-normal text-[color:var(--jj-tinta-tenue)]">/ {maximo} EM</span>
        </span>
      </div>

      {usarSegmentos ? (
        <div className="jj-segmentos" role="img" aria-label={`${actual} de ${maximo} puntos de energía maldita`}>
          {Array.from({ length: maximo }, (_, i) => {
            const lleno = i < actual;
            const esTemporal = !lleno && i < actual + temporal;
            return (
              <span
                key={i}
                className="jj-segmento"
                style={
                  lleno
                    ? {
                        background: 'linear-gradient(180deg, rgb(var(--maldito-300)), rgb(var(--maldito-500)))',
                        boxShadow: '0 0 8px -1px rgb(var(--maldito-400)/0.75)',
                      }
                    : esTemporal
                      ? { background: 'linear-gradient(180deg, #7ee7c7, #1fae83)' }
                      : undefined
                }
              />
            );
          })}
        </div>
      ) : (
        <div
          className="jj-barra h-3"
          role="img"
          aria-label={`${actual} de ${maximo} puntos de energía maldita`}
        >
          {/* Rastro del valor anterior: hace visible el gasto sin efectos pesados */}
          <div
            className="jj-barra-relleno opacity-40"
            style={{
              width: `${Math.max(porcentaje, porcentajeFantasma)}%`,
              background: destello === 'gasto' ? '#e5323d' : '#41d3a5',
            }}
          />
          <div
            className="jj-barra-relleno"
            style={{
              width: `${porcentaje}%`,
              background: 'linear-gradient(90deg, rgb(var(--maldito-600)), rgb(var(--maldito-400)) 60%, rgb(var(--maldito-200)))',
              boxShadow: '0 0 14px -2px rgb(var(--maldito-400)/0.85)',
            }}
          />
          {temporal > 0 && (
            <div
              className="jj-barra-relleno"
              style={{
                left: `${porcentaje}%`,
                width: `${porcentajeTemporal}%`,
                background: 'linear-gradient(90deg, #1fae83, #7ee7c7)',
              }}
            />
          )}
        </div>
      )}

      {!soloLectura && (
        <div className="mt-3 flex flex-wrap items-center gap-1.5">
          {[1, 2, 5].map((cantidad) => (
            <button
              key={`gasto-${cantidad}`}
              type="button"
              onClick={() => onGastar?.(cantidad)}
              disabled={actual + temporal < cantidad}
              className="jj-btn px-2 py-1 text-xs"
              aria-label={`Gastar ${cantidad} de energía maldita`}
            >
              <Minus className="h-3 w-3" />
              {cantidad}
            </button>
          ))}
          <span className="mx-1 h-4 w-px bg-white/10" />
          {[1, 5].map((cantidad) => (
            <button
              key={`recup-${cantidad}`}
              type="button"
              onClick={() => onRecuperar?.(cantidad)}
              disabled={actual >= maximo}
              className="jj-btn px-2 py-1 text-xs"
              aria-label={`Recuperar ${cantidad} de energía maldita`}
            >
              <Plus className="h-3 w-3" />
              {cantidad}
            </button>
          ))}
          <button
            type="button"
            onClick={onRestaurar}
            className="jj-btn ml-auto px-2 py-1 text-xs"
            title="Recupera toda la energía maldita gastada"
          >
            <RotateCcw className="h-3 w-3" />
            Llenar
          </button>
        </div>
      )}
    </div>
  );
}
