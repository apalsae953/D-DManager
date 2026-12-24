import { useState } from 'react';
import { Coins, Minus, Plus } from 'lucide-react';
import { useAvisos } from '../../contexto/ContextoAvisos.jsx';
import { gastar, MONEDAS, totalEnOro } from '../../dominio/objetos.js';
import '../../estilos/ficha.css';

const entero = (v) => Math.max(0, Math.floor(Number(v) || 0));

// El dinero de una ficha: monedas en D&D y dólares en Jujutsu. Las cifras se pueden
// escribir; debajo se gana o se gasta una cantidad, dando cambio si hace falta.
export function Bolsa({ ficha, deJujutsu = false, actualizarCampo, soloLectura = false }) {
  const { avisar } = useAvisos();
  const [cantidad, setCantidad] = useState('');
  const [moneda, setMoneda] = useState('po');
  const n = entero(cantidad);
  const monedas = ficha.monedas || {};

  const mover = (signo) => {
    if (!n) return;
    if (deJujutsu) {
      const queda = entero(ficha.dinero) + signo * n;
      if (queda < 0) return avisar.aviso(`Te faltan ${(-queda).toLocaleString('es-ES')} $.`);
      actualizarCampo('dinero', queda);
    } else {
      const nuevas = signo > 0 ? { ...monedas, [moneda]: entero(monedas[moneda]) + n } : gastar(monedas, moneda, n);
      if (!nuevas) return avisar.aviso('No te llega ni juntando todas las monedas.');
      actualizarCampo('monedas', nuevas);
    }
    return setCantidad('');
  };

  return (
    <section className="ff-bolsa" aria-label="Dinero">
      <h3>
        <Coins aria-hidden="true" /> Dinero
        {!deJujutsu && <small>{totalEnOro(monedas).toLocaleString('es-ES', { maximumFractionDigits: 2 })} po en total</small>}
      </h3>
      <div className="ff-monedas">
        {(deJujutsu ? [['dinero', 'Dólares']] : MONEDAS).map(([clave, nombre]) => (
          <label key={clave} data-moneda={clave}>
            <input
              type="number"
              min="0"
              inputMode="numeric"
              value={entero(deJujutsu ? ficha.dinero : monedas[clave])}
              readOnly={soloLectura}
              onFocus={(e) => e.target.select()}
              onChange={(e) => (deJujutsu ? actualizarCampo('dinero', entero(e.target.value)) : actualizarCampo('monedas', { ...monedas, [clave]: entero(e.target.value) }))}
            />
            <span>{nombre}</span>
          </label>
        ))}
      </div>
      {!soloLectura && (
        <form
          className="ff-mover"
          onSubmit={(e) => {
            e.preventDefault();
            mover(1);
          }}
        >
          <input className="pz-campo" type="number" min="0" inputMode="numeric" value={cantidad} onChange={(e) => setCantidad(e.target.value)} placeholder="0" aria-label="Cantidad" />
          {!deJujutsu && (
            <select className="pz-campo" value={moneda} onChange={(e) => setMoneda(e.target.value)} aria-label="Moneda">
              {MONEDAS.map(([clave, nombre]) => (
                <option key={clave} value={clave}>
                  {nombre}
                </option>
              ))}
            </select>
          )}
          <button type="submit" className="pz-btn" disabled={!n}>
            <Plus aria-hidden="true" /> Ganar
          </button>
          <button type="button" className="pz-btn" disabled={!n} onClick={() => mover(-1)}>
            <Minus aria-hidden="true" /> Gastar
          </button>
        </form>
      )}
    </section>
  );
}
