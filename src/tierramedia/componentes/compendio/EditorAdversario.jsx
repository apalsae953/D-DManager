import { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { Ventana } from '../../../components/comunes/Ventana.jsx';
import { GRUPOS_ADVERSARIO } from '../../../datos/tierramedia/adversarios.js';
import { SIGLA_CARACTERISTICA } from '../../../datos/tierramedia/habilidades.js';
import { ADVERSARIO_VACIO, rasgosDeCriatura } from '../../motor/criaturas.js';
import { Campo } from '../ui.jsx';

const TAMANOS = ['Diminuto', 'Pequeño', 'Mediano', 'Grande', 'Enorme', 'Gargantuesco'];
const DESAFIOS = ['0', '1/8', '1/4', '1/2', ...Array.from({ length: 24 }, (_, i) => String(i + 1))];

// Crear o cambiar un adversario propio. Los del libro se copian y se cambia la copia.
export function EditorAdversario({ inicial, onCerrar, onGuardar }) {
  const [a, setA] = useState(() => ({ ...ADVERSARIO_VACIO, ...inicial, rasgos: rasgosDeCriatura(inicial || {}).map(({ etiqueta, nombre, texto }) => ({ etiqueta, nombre, texto })) }));
  const [guardando, setGuardando] = useState(false);
  const poner = (campo, valor) => setA((x) => ({ ...x, [campo]: valor }));
  const cambiarEn = (lista, i, valor) => poner(lista, a[lista].map((x, j) => (j === i ? valor : x)));
  const quitarDe = (lista, i) => poner(lista, a[lista].filter((_, j) => j !== i));
  const texto = (campo, etiqueta, extra = {}) => (
    <Campo etiqueta={etiqueta}><input className="pz-campo" value={a[campo] ?? ''} onChange={(e) => poner(campo, e.target.value)} {...extra} /></Campo>
  );
  const numero = (campo, etiqueta) => (
    <Campo etiqueta={etiqueta}><input className="pz-campo" type="number" inputMode="numeric" min={0} value={a[campo] ?? ''} onChange={(e) => poner(campo, e.target.value === '' ? '' : Number(e.target.value))} /></Campo>
  );

  const guardar = async (e) => {
    e.preventDefault();
    if (!a.etiqueta.trim() || guardando) return;
    setGuardando(true);
    const limpio = { ...a, etiqueta: a.etiqueta.trim(), px: a.desafio === inicial?.desafio ? inicial?.px : undefined, car: a.car.map((n) => Number(n) || 10), rasgos: a.rasgos.filter((r) => r.etiqueta?.trim()), ataques: a.ataques.filter(([n]) => n?.trim()), acciones: (a.acciones || []).filter(([n]) => n?.trim()) };
    if (await onGuardar(limpio)) onCerrar();
    else setGuardando(false);
  };

  return (
    <Ventana titulo={inicial?.id ? 'Editar adversario' : 'Un adversario nuevo'} onCerrar={onCerrar} ancho="es-ancha">
      <form className="tm-pila" onSubmit={guardar}>
        <div className="tm-campos">
          {texto('etiqueta', 'Nombre', { required: true, maxLength: 80, placeholder: 'El que espera en el vado' })}
          <Campo etiqueta="Grupo">
            <select className="pz-campo" value={a.grupo} onChange={(e) => poner('grupo', e.target.value)}>
              <option value="propios">Propios</option>
              {GRUPOS_ADVERSARIO.map((g) => <option key={g.clave} value={g.clave}>{g.etiqueta}</option>)}
            </select>
          </Campo>
          <Campo etiqueta="Tamaño"><select className="pz-campo" value={a.tamano} onChange={(e) => poner('tamano', e.target.value)}>{TAMANOS.map((t) => <option key={t}>{t}</option>)}</select></Campo>
          {texto('tipo', 'Qué es', { maxLength: 60, placeholder: 'Orco, bestia, espectro…' })}
        </div>
        <div className="tm-campos">
          {numero('ca', 'Clase de armadura')}
          {numero('vida', 'Puntos de golpe')}
          <Campo etiqueta="Desafío"><select className="pz-campo" value={String(a.desafio)} onChange={(e) => poner('desafio', e.target.value)}>{DESAFIOS.map((d) => <option key={d}>{d}</option>)}</select></Campo>
          {texto('velocidad', 'Velocidad')}
          {numero('percepcion', 'Percepción pasiva')}
          {numero('golpes', 'Ataques por turno')}
        </div>
        <div className="tm-criatura-car">
          {Object.values(SIGLA_CARACTERISTICA).map((sigla, i) => (
            <label key={sigla} className="grid justify-items-center gap-1"><b>{sigla}</b><input className="pz-campo es-corto" type="number" inputMode="numeric" min={1} max={30} value={a.car[i]} onChange={(e) => cambiarEn('car', i, e.target.value)} /></label>
          ))}
        </div>

        <h3 className="text-xl">Ataques</h3>
        {a.ataques.map((x, i) => (
          <fieldset key={i} className="tm-suceso">
            <div className="tm-campos">
              {[['Nombre', 'Garras'], ['Para dar', '5'], ['Daño', '2d6+3'], ['Tipo', 'cortante'], ['Alcance', '5 pies'], ['Además', 'agarra']].map(([etiqueta, ejemplo], j) => (
                <Campo key={etiqueta} etiqueta={etiqueta}><input className="pz-campo" value={x[j] ?? ''} placeholder={ejemplo} onChange={(e) => cambiarEn('ataques', i, Object.assign([...x], { [j]: j === 1 ? Number(e.target.value.replace(/[^\d-]/g, '')) || 0 : e.target.value }))} /></Campo>
              ))}
            </div>
            <button type="button" className="pz-btn justify-self-start" onClick={() => quitarDe('ataques', i)}><Trash2 aria-hidden="true" /> Quitar</button>
          </fieldset>
        ))}
        <button type="button" className="pz-btn justify-self-start" onClick={() => poner('ataques', [...a.ataques, ['', 3, '1d6+1', '', '5 pies', '']])}><Plus aria-hidden="true" /> Añadir un ataque</button>

        <h3 className="text-xl">Rasgos</h3>
        {a.rasgos.map((r, i) => (
          <fieldset key={i} className="tm-suceso">
            <Campo etiqueta="Nombre"><input className="pz-campo" value={r.etiqueta} onChange={(e) => cambiarEn('rasgos', i, { ...r, etiqueta: e.target.value })} /></Campo>
            <Campo etiqueta="Qué hace"><textarea className="pz-campo" rows={2} value={r.texto} onChange={(e) => cambiarEn('rasgos', i, { ...r, texto: e.target.value })} /></Campo>
            <button type="button" className="pz-btn justify-self-start" onClick={() => quitarDe('rasgos', i)}><Trash2 aria-hidden="true" /> Quitar</button>
          </fieldset>
        ))}
        <button type="button" className="pz-btn justify-self-start" onClick={() => poner('rasgos', [...a.rasgos, { etiqueta: '', nombre: '', texto: '' }])}><Plus aria-hidden="true" /> Añadir un rasgo</button>

        <Campo etiqueta="Cómo es"><textarea className="pz-campo" rows={3} value={a.texto} onChange={(e) => poner('texto', e.target.value)} placeholder="Qué se ve, qué se oye y qué quiere." /></Campo>
        <div className="tm-acciones"><button type="submit" className="pz-btn es-fuerte" disabled={guardando}>Guardar</button><button type="button" className="pz-btn" onClick={onCerrar}>Cancelar</button></div>
      </form>
    </Ventana>
  );
}
