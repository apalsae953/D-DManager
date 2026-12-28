import { Minus, Plus } from 'lucide-react';
import { VEREDICTOS, comoDeDuro, peleaJusta } from '../../dominio/bichopedia.js';

export function Contador({ etiqueta, valor, min = 1, max = 20, onCambiar }) {
  return (
    <div className="bp-contador" role="group" aria-label={etiqueta}>
      <span>{etiqueta}</span>
      <button type="button" disabled={valor <= min} onClick={() => onCambiar(valor - 1)} aria-label={`${etiqueta}: uno menos`}>
        <Minus aria-hidden="true" />
      </button>
      <output>{valor}</output>
      <button type="button" disabled={valor >= max} onClick={() => onCambiar(valor + 1)} aria-label={`${etiqueta}: uno más`}>
        <Plus aria-hidden="true" />
      </button>
    </div>
  );
}

const CLAVES = Object.keys(VEREDICTOS);

// Si el grupo puede con tantos bichos como se digan, y con cuántos sería una pelea justa.
export function PodemosConEl({ px, grupo, onGrupo, cuantos, onCuantos }) {
  const { heroes, nivel } = grupo;
  const clave = comoDeDuro({ px, heroes, nivel, cuantos });
  const { etiqueta, texto } = VEREDICTOS[clave];
  const justa = peleaJusta({ px, heroes, nivel });
  return (
    <section className={`bp-podemos es-${clave}`} aria-labelledby="bp-podemos">
      <h3 id="bp-podemos">¿Podemos con {cuantos > 1 ? 'ellos' : 'él'}?</h3>
      <div className="bp-contadores">
        <Contador etiqueta="Héroes" valor={heroes} max={10} onCambiar={(n) => onGrupo({ ...grupo, heroes: n })} />
        <Contador etiqueta="Nivel" valor={nivel} onCambiar={(n) => onGrupo({ ...grupo, nivel: n })} />
        <Contador etiqueta="Bichos" valor={cuantos} onCambiar={onCuantos} />
      </div>
      <div className="bp-medidor" aria-hidden="true">
        {CLAVES.map((c, i) => (
          <i key={c} className={i <= CLAVES.indexOf(clave) ? 'esta-lleno' : ''} />
        ))}
      </div>
      <p aria-live="polite">
        <b>{etiqueta}.</b> {texto}
      </p>
      {justa?.cuantos && justa.cuantos !== cuantos && (
        <button type="button" className="bp-propuesta" onClick={() => onCuantos(justa.cuantos)}>
          Para una pelea justa, {justa.cuantos === 1 ? 'con uno basta' : `pon ${justa.cuantos}`}
        </button>
      )}
      {justa?.nivel && <p className="bp-menor">Uno solo sería una pelea justa a nivel {justa.nivel}.</p>}
      {!justa && clave === 'mortal' && <p className="bp-menor">Ni a nivel 20 sería una pelea justa. Pensad en huir con estilo.</p>}
    </section>
  );
}
