import { useState } from 'react';
import { Heart, Plus, Swords } from 'lucide-react';
import { CONDICIONES } from '../../datos/datosCreacion.js';
import { CONDICIONES_INFO } from '../../datos/condiciones.js';

// Piezas comunes a los rastreadores de iniciativa de D&D y Jujutsu.

// Barra de vida con daño y curación de un toque: quien dirige escribe la
// cantidad y no tiene que restar de cabeza. `onAjustar` recibe 'danio' o 'cura'.
export function VidaRapida({ nombre, actual, maximo, onAjustar }) {
  const [cantidad, setCantidad] = useState('');
  const puntos = Math.max(0, Math.floor(Number(cantidad)) || 0);
  const parte = maximo > 0 ? Math.min(1, Math.max(0, actual / maximo)) : 0;
  const tono = parte > 0.5 ? '' : parte > 0.25 ? 'es-baja' : 'es-critica';

  const aplicar = (tipo) => {
    if (!puntos) return;
    onAjustar(tipo, puntos);
    setCantidad('');
  };

  return (
    <div className="vr">
      <div className="ec-barra vr-barra" role="meter" aria-label={`Vida de ${nombre}`} aria-valuemin={0} aria-valuemax={maximo} aria-valuenow={actual}>
        <span className={tono} style={{ transform: `scaleX(${parte})` }} />
      </div>
      <input
        type="number"
        min="0"
        inputMode="numeric"
        placeholder="0"
        value={cantidad}
        onChange={(e) => setCantidad(e.target.value)}
        onKeyDown={(e) => e.key === 'Enter' && aplicar('danio')}
        aria-label={`Cantidad de daño o curación para ${nombre}`}
      />
      <button type="button" className="es-danio" disabled={!puntos} onClick={() => aplicar('danio')}>
        <Swords className="h-3.5 w-3.5" /> Daño
      </button>
      <button type="button" className="es-cura" disabled={!puntos} onClick={() => aplicar('cura')}>
        <Heart className="h-3.5 w-3.5" /> Curar
      </button>
    </div>
  );
}

// Vida escrita a mano. Se confirma al salir o con Intro: si no, cada cifra
// tecleada llegaría por separado a la ficha del jugador.
export function CampoVida({ nombre, valor, onFijar, className = '' }) {
  const [borrador, setBorrador] = useState(null);
  const confirmar = () => {
    if (borrador !== null && borrador !== '' && Number(borrador) !== valor) onFijar(Number(borrador));
    setBorrador(null);
  };
  return (
    <input
      type="number"
      min="0"
      inputMode="numeric"
      value={borrador ?? valor}
      onChange={(e) => setBorrador(e.target.value)}
      onBlur={confirmar}
      onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()}
      aria-label={`Puntos de vida de ${nombre}`}
      title="PV actuales"
      className={className}
    />
  );
}

// Solo se ven las condiciones activas; el resto se despliega para añadirlas.
export function CondicionesRapidas({ nombre, activas = [], onCambiar }) {
  const [abierto, setAbierto] = useState(false);
  const alternar = (c) => onCambiar(activas.includes(c) ? activas.filter((x) => x !== c) : [...activas, c]);

  return (
    <div className="cr">
      {(abierto ? CONDICIONES : activas).map((c) => (
        <button key={c} type="button" aria-pressed={activas.includes(c)} title={CONDICIONES_INFO[c]?.texto} onClick={() => alternar(c)}>
          {c}
        </button>
      ))}
      <button type="button" className="cr-mas" aria-expanded={abierto} aria-label={`${abierto ? 'Ocultar' : 'Añadir'} condiciones de ${nombre}`} onClick={() => setAbierto(!abierto)}>
        {abierto ? 'Listo' : <><Plus className="h-3 w-3" /> Condición</>}
      </button>
    </div>
  );
}
