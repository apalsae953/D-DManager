import { useState } from 'react';
import { Dices, Swords } from 'lucide-react';
import { useDados } from '../../contexto/ContextoDados.jsx';
import { ADVERSARIO_POR_CLAVE } from '../../datos/tierramedia/adversarios.js';
import { filaDeTabla } from '../motor/mundo.js';
import { Original } from './ui.jsx';

// Una tabla de d12 del camino: se tira, queda marcada la fila y, en la mesa, los
// adversarios que salgan van a la iniciativa (`onLlevar`).
export function TablaDeCamino({ tabla, onLlevar }) {
  const { tirarDados } = useDados();
  const [salio, setSalio] = useState(null);
  const tirar = () => setSalio(tirarDados({ titulo: tabla.etiqueta, notacion: '1d12' }).total);
  const fila = salio && filaDeTabla(tabla, salio);
  return (
    <div className="pt-2">
      <div className="tm-acciones">
        <button type="button" className="pz-btn es-fuerte" onClick={tirar}><Dices aria-hidden="true" /> {salio ? 'Tirar otra vez' : 'Tirar el d12'}</button>
        <Original>Manual, p. {tabla.pagina}</Original>
      </div>
      <div aria-live="polite">
        {fila && (
          <div key={`${salio}-${fila[1]}`} className="tm-suceso tm-sale mt-3">
            <div><h3 className="text-xl"><span className="tm-dado">{salio}</span> {fila[1]}</h3><Original>{fila[2]}</Original></div>
            <p>{fila[3]}</p>
            {onLlevar && fila[4] && (
              <div className="tm-acciones">
                {fila[4].map((c) => <button key={c} type="button" className="pz-btn" onClick={() => onLlevar(c)}><Swords aria-hidden="true" /> {ADVERSARIO_POR_CLAVE[c].etiqueta} a la iniciativa</button>)}
              </div>
            )}
          </div>
        )}
      </div>
      <ol className="tm-filas-d12 mt-3">
        {tabla.filas.map((f, i) => {
          const desde = (tabla.filas[i - 1]?.[0] || 0) + 1;
          return (
            <li key={f[2]} className={fila === f ? 'es-la-que-sale' : ''}>
              <span>{desde === f[0] ? f[0] : `${desde} a ${f[0]}`}</span>
              <p><b>{f[1]}.</b> <Original>{f[2]}</Original><br />{f[3]} {f[4] && <small>{f[4].map((c) => ADVERSARIO_POR_CLAVE[c].etiqueta).join(', ')}</small>}</p>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
