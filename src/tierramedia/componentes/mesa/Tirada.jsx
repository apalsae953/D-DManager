import { useState } from 'react';
import { Dices } from 'lucide-react';
import { useDados } from '../../../contexto/ContextoDados.jsx';
import { efectoEnTirada } from '../../../datos/condiciones.js';
import { combinarModos } from '../../../motor/dados.js';
import { conSigno } from '../ui.jsx';

// Una prueba de un héroe, desde la mesa de quien dirige: se tira aquí o se escribe lo
// que haya salido en los dados de verdad. `extras`: [{ modo, motivo }].
export function Tirada({ titulo, quien, modificador = 0, caracteristica, tipo = 'pruebas', extras = [], onResultado }) {
  const { tirarPrueba } = useDados();
  const [escrito, setEscrito] = useState('');
  const total = escrito.trim() === '' ? NaN : Number(escrito);

  const tirar = () => {
    const { heroe, derivado } = quien || {};
    const { modos = [], motivos = [] } = heroe ? efectoEnTirada(heroe, tipo, caracteristica) : {};
    const estado = derivado?.sombra.estado;
    const activos = [...extras.filter((e) => e?.modo), ...(estado === 'angustiado' ? [{ modo: 'desventaja', motivo: 'Angustiado' }] : [])];
    const tirada = tirarPrueba({
      titulo: heroe ? `${titulo}, ${heroe.nombre}` : titulo,
      modificador,
      modo: combinarModos(...modos, ...activos.map((e) => e.modo)),
      motivo: [...motivos, ...activos.map((e) => e.motivo)].filter(Boolean).join(', ') || undefined,
    });
    // Abatido o angustiado, un 1 o un 2 en el dado falla siempre.
    onResultado(estado && estado !== 'entero' && tirada.natural <= 2 ? 0 : tirada.total, tirada);
  };

  return (
    <form
      className="tm-tirada"
      onSubmit={(e) => {
        e.preventDefault();
        if (!Number.isFinite(total)) return;
        onResultado(total);
        setEscrito('');
      }}
    >
      <button type="button" className="pz-btn es-fuerte" onClick={tirar}>
        <Dices aria-hidden="true" /> Tirar {conSigno(modificador)}
      </button>
      <span className="tm-tirada-o">o</span>
      <input className="pz-campo" type="number" inputMode="numeric" value={escrito} onChange={(e) => setEscrito(e.target.value)} placeholder="Ha sacado" aria-label={`Resultado de ${titulo}`} />
      <button type="submit" className="pz-btn" disabled={!Number.isFinite(total)}>Usar</button>
    </form>
  );
}

export function ElegirHeroe({ gente, valor, onCambiar, vacio = 'Nadie', etiqueta }) {
  return (
    <select className="pz-campo" value={valor || ''} onChange={(e) => onCambiar(e.target.value || null)} aria-label={etiqueta}>
      <option value="">{vacio}</option>
      {gente.map(({ heroe }) => (
        <option key={heroe.id} value={heroe.id}>{heroe.nombre || 'Sin nombre'}</option>
      ))}
    </select>
  );
}
