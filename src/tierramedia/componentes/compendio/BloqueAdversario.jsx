import { SIGLA_CARACTERISTICA } from '../../../datos/tierramedia/habilidades.js';
import { modificadorCaracteristica } from '../../../motor/caracteristicas.js';
import { pxDe, rasgosDeCriatura } from '../../motor/criaturas.js';
import { conSigno, Original } from '../ui.jsx';

const DEFENSAS = [['salvaciones', 'Salva mejor'], ['habilidades', 'Se le da bien'], ['vulnerabilidades', 'Vulnerable a'], ['resistencias', 'Resiste'], ['inmunidades', 'Inmune a']];

// Todo lo que hace falta para llevar a un adversario en la mesa.
export function BloqueAdversario({ de: c }) {
  const rasgos = rasgosDeCriatura(c);
  return (
    <div className="tm-criatura tm-pila">
      {c.texto && <p className="tm-texto">{c.texto}</p>}
      <dl className="tm-cifras">
        {[['Armadura', c.ca], ['Vida', c.vida], ['Desafío', c.desafio], ['Percepción', c.percepcion]].map(([k, v]) => (
          <div key={k} className="tm-cifra"><strong>{v}</strong><span>{k}</span></div>
        ))}
      </dl>
      <p className="tm-nota">
        {[c.tipo, c.tamano, c.velocidad && `velocidad ${c.velocidad}`, c.dados && `${c.dados} de vida`, `${pxDe(c).toLocaleString('es-ES')} PX`, c.sentidos, c.estados && `inmune a ${c.estados}`].filter(Boolean).map((x) => x[0].toUpperCase() + x.slice(1)).join('. ')}.
      </p>
      <div className="tm-criatura-car">
        {Object.values(SIGLA_CARACTERISTICA).map((sigla, i) => (
          <div key={sigla}><b>{sigla}</b>{c.car[i]} ({conSigno(modificadorCaracteristica(Number(c.car[i]) || 10))})</div>
        ))}
      </div>
      {DEFENSAS.some(([clave]) => c[clave]) && (
        <dl className="tm-nota grid gap-1">
          {DEFENSAS.filter(([clave]) => c[clave]).map(([clave, etiqueta]) => <div key={clave}><dt className="inline font-bold">{etiqueta}: </dt><dd className="inline">{c[clave]}</dd></div>)}
        </dl>
      )}
      {c.ataques?.length > 0 && (
        <div>
          <h3>Ataques</h3>
          {c.golpes > 1 && <p className="tm-nota">Hace {c.golpes} ataques en su turno.</p>}
          <ul className="mt-1 grid gap-1.5">
            {c.ataques.map(([nombre, bono, danio, tipo, alcance, texto], i) => (
              <li key={i}><b>{nombre}.</b> {conSigno(Number(bono) || 0)} para dar, {danio} {tipo && `de daño ${tipo}`}{alcance && `, ${alcance}`}{texto && `; ${texto}`}.</li>
            ))}
          </ul>
        </div>
      )}
      {rasgos.length > 0 && (
        <div>
          <h3>Rasgos</h3>
          <ul className="mt-1 grid gap-1.5">{rasgos.map((r, i) => <li key={i}><b>{r.etiqueta}.</b> {r.texto} <Original>{r.nombre}</Original></li>)}</ul>
        </div>
      )}
      {c.acciones?.length > 0 && (
        <div>
          <h3>Acciones</h3>
          <ul className="mt-1 grid gap-1.5">{c.acciones.map(([nombre, texto], i) => <li key={i}><b>{nombre}.</b> {texto}</li>)}</ul>
        </div>
      )}
    </div>
  );
}
