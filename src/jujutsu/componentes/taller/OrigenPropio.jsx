import { Campo } from '../ui.jsx';
import { FORMULAS_EM } from '../../../datos/jujutsu/creacion.js';
import { HABILIDADES_INFO } from '../../../datos/datosCreacion.js';
import { CLASE_VACIA, DEFENSAS_PROPIAS, RAZA_VACIA, TRASFONDO_VACIO } from '../../motor/propias.js';
import { Varias } from './EditorRasgo.jsx';
import '../../../estilos/taller.css';

const CARACTERISTICAS = ['fue', 'des', 'con', 'int', 'sab', 'car'].map((c) => ({ clave: c, etiqueta: c.toUpperCase() }));
const ARMAS = [
  { clave: 'sencilla', etiqueta: 'Sencillas' },
  { clave: 'marcial', etiqueta: 'Marciales' },
];

// Formularios de la raza, la clase y el trasfondo inventados. `valor` es lo que
// guarda la ficha y `onCambiar` recibe el objeto entero.
export function RazaPropia({ valor, onCambiar }) {
  const r = { ...RAZA_VACIA, ...valor };
  const cambiar = (cambios) => onCambiar({ ...r, ...cambios });
  return (
    <div className="tl-propio">
      <Campo etiqueta="Nombre de tu raza">
        <input value={r.nombre} onChange={(e) => cambiar({ nombre: e.target.value })} className="jj-input" />
      </Campo>
      <Campo etiqueta="Cómo es">
        <textarea rows={2} value={r.descripcion} onChange={(e) => cambiar({ descripcion: e.target.value })} className="jj-input resize-y leading-relaxed" />
      </Campo>
      <Campo etiqueta="Rasgos" ayuda="Uno por línea. Los aumentos de características súmalos tú en el siguiente paso.">
        <textarea rows={4} value={r.rasgos} onChange={(e) => cambiar({ rasgos: e.target.value })} className="jj-input resize-y leading-relaxed" />
      </Campo>
    </div>
  );
}

export function ClasePropia({ valor, onCambiar }) {
  const c = { ...CLASE_VACIA, ...valor };
  const cambiar = (cambios) => onCambiar({ ...c, ...cambios });
  return (
    <div className="tl-propio">
      <Campo etiqueta="Nombre de tu clase">
        <input value={c.nombre} onChange={(e) => cambiar({ nombre: e.target.value })} className="jj-input" />
      </Campo>
      <Campo etiqueta="Cómo es">
        <textarea rows={2} value={c.descripcion} onChange={(e) => cambiar({ descripcion: e.target.value })} className="jj-input resize-y leading-relaxed" />
      </Campo>
      <div className="grid gap-4 sm:grid-cols-3">
        <Campo etiqueta="Dado de golpe">
          <select value={c.dadoGolpe} onChange={(e) => cambiar({ dadoGolpe: Number(e.target.value) })} className="jj-input">
            {[6, 8, 10, 12].map((d) => (
              <option key={d} value={d}>
                d{d}
              </option>
            ))}
          </select>
        </Campo>
        <Campo etiqueta="Energía maldita">
          <select value={c.formulaEM} onChange={(e) => cambiar({ formulaEM: e.target.value })} className="jj-input">
            {Object.entries(FORMULAS_EM).map(([clave, f]) => (
              <option key={clave} value={clave}>
                {f.etiqueta.charAt(0).toUpperCase() + f.etiqueta.slice(1)}
              </option>
            ))}
          </select>
        </Campo>
        <Campo etiqueta="Defensa sin armadura">
          <select value={c.defensa} onChange={(e) => cambiar({ defensa: e.target.value })} className="jj-input">
            {DEFENSAS_PROPIAS.map((d) => (
              <option key={d.clave} value={d.clave}>
                {d.etiqueta}
              </option>
            ))}
          </select>
        </Campo>
      </div>
      <div className="flex flex-wrap gap-x-8 gap-y-4">
        <Varias etiqueta="Salvaciones competentes" opciones={CARACTERISTICAS} valor={c.salvaciones} onCambiar={(salvaciones) => cambiar({ salvaciones })} />
        <Varias etiqueta="Armas que domina" opciones={ARMAS} valor={c.armas} onCambiar={(armas) => cambiar({ armas })} />
      </div>
      <Campo etiqueta="Armaduras">
        <input value={c.armaduras} onChange={(e) => cambiar({ armaduras: e.target.value })} placeholder="Ligeras y escudos" className="jj-input" />
      </Campo>
      <Campo etiqueta="Rasgos de clase" ayuda="Uno por línea, con su nivel. Los que se gastan o se tiran puedes añadirlos luego en el Expediente, con su botón.">
        <textarea rows={4} value={c.rasgos} onChange={(e) => cambiar({ rasgos: e.target.value })} placeholder={'Nivel 1: golpes rápidos\nNivel 5: ataque adicional'} className="jj-input resize-y leading-relaxed" />
      </Campo>
    </div>
  );
}

export function TrasfondoPropio({ valor, onCambiar }) {
  const t = { ...TRASFONDO_VACIO, ...valor };
  const cambiar = (cambios) => onCambiar({ ...t, ...cambios });
  return (
    <div className="tl-propio">
      <Campo etiqueta="Nombre de tu trasfondo">
        <input value={t.nombre} onChange={(e) => cambiar({ nombre: e.target.value })} className="jj-input" />
      </Campo>
      <Campo etiqueta="Qué ha vivido">
        <textarea rows={3} value={t.descripcion} onChange={(e) => cambiar({ descripcion: e.target.value })} className="jj-input resize-y leading-relaxed" />
      </Campo>
      <Varias
        etiqueta="Habilidades que da (el manual da dos)"
        opciones={HABILIDADES_INFO.map((h) => ({ clave: h.clave, etiqueta: h.nombre }))}
        valor={t.habilidades}
        onCambiar={(habilidades) => cambiar({ habilidades })}
      />
      <Campo etiqueta="Dote">
        <input value={t.dote} onChange={(e) => cambiar({ dote: e.target.value })} className="jj-input" />
      </Campo>
      <Campo etiqueta="Rasgo">
        <textarea rows={2} value={t.rasgo} onChange={(e) => cambiar({ rasgo: e.target.value })} className="jj-input resize-y leading-relaxed" />
      </Campo>
    </div>
  );
}
