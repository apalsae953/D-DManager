import { useEffect, useMemo, useState } from 'react';
import { ChevronDown, GitBranch, Lock } from 'lucide-react';
import { CLASES } from '../../datos/datosCreacion.js';
import { caminoDeClase, clasesDe, rasgosDeSubclase, textoDe } from '../../dominio/caminoClase.js';
import { claveDe } from '../../motor/index.js';
import { leerCapitulo } from '../../servicios/capitulosNormas.js';
import { NodoNormas } from '../normas/TextoNormas.jsx';
import '../../estilos/ficha.css';

function Camino({ clase, subclase, nivel }) {
  const [nodos, setNodos] = useState(null);
  const [fallo, setFallo] = useState(false);
  const [abierto, setAbierto] = useState(null);
  const datos = CLASES.find((c) => claveDe(c.clave) === clase);
  useEffect(() => {
    let sigue = true;
    setNodos(null);
    setFallo(false);
    leerCapitulo(`2014/${clase}`)
      .then((n) => sigue && setNodos(n))
      .catch(() => sigue && setFallo(true));
    return () => {
      sigue = false;
    };
  }, [clase]);

  // Lo de la subclase va en su propia rama. Si las normas no la traen, queda el hueco.
  const niveles = useMemo(() => {
    if (!nodos) return [];
    const suyos = rasgosDeSubclase(nodos, subclase, datos?.nivelSubclase);
    return caminoDeClase(nodos).map(({ nivel: n, rasgos }) => {
      const deSubclase = suyos.filter((r) => r.nivel === n);
      return { nivel: n, tronco: rasgos.filter((r) => !r.deSubclase), rama: deSubclase.length ? deSubclase : rasgos.filter((r) => r.deSubclase) };
    });
  }, [nodos, subclase, datos]);
  const siguiente = niveles.find((n) => n.nivel > nivel && (n.tronco.length || n.rama.length));

  if (fallo) return <p className="cp-vacio">No se ha podido abrir el reglamento. Revisa la conexión.</p>;
  if (!nodos) return <p className="cp-vacio">Abriendo el reglamento…</p>;

  const pintar = (rasgo, n, i, deRama) => {
    const clave = `${n}-${deRama ? 'r' : 't'}${i}`;
    if (rasgo.nodo === null) {
      return (
        <li key={clave} className={deRama ? 'es-rama' : ''}>
          <span className="ff-rasgo">{deRama ? `${rasgo.nombre} (mira tu ${datos?.nombreSubclase.toLowerCase() || 'subclase'})` : rasgo.nombre}</span>
        </li>
      );
    }
    return (
      <li key={clave} className={deRama ? 'es-rama' : ''}>
        <button type="button" className="ff-rasgo" aria-expanded={abierto === clave} onClick={() => setAbierto(abierto === clave ? null : clave)}>
          {rasgo.nombre} <ChevronDown aria-hidden="true" />
        </button>
        {abierto === clave && (
          <div className="nm-texto">
            {textoDe(nodos, rasgo.nodo).map((nodo) => (
              <NodoNormas key={nodo.i} nodo={nodo} salto={nodos[rasgo.nodo].n - 2} />
            ))}
          </div>
        )}
      </li>
    );
  };

  return (
    <>
      <p className="cp-vacio">
        {siguiente ? `Lo siguiente llega a nivel ${siguiente.nivel}: ${[...siguiente.tronco, ...siguiente.rama].map((r) => r.nombre).join(', ')}.` : 'Ya lo tienes todo.'} Toca un rasgo para leerlo.
      </p>
      <ol className="ff-camino">
        {niveles
          .filter((n) => n.tronco.length || n.rama.length)
          .map((n) => (
            <li key={n.nivel} className={n.nivel > nivel ? 'por-llegar' : ''} aria-current={n === siguiente ? 'step' : undefined}>
              <span className="ff-nivel" aria-label={`Nivel ${n.nivel}${n.nivel > nivel ? ', aún no' : ''}`}>
                {n.nivel}
              </span>
              <ul>
                {n.tronco.map((r, i) => pintar(r, n.nivel, i, false))}
                {n.rama.map((r, i) => pintar(r, n.nivel, i, true))}
              </ul>
              {n.nivel > nivel && <Lock className="ff-candado" aria-hidden="true" />}
            </li>
          ))}
      </ol>
      <p className="ff-fuente">De las normas de 2014 (SRD 5.1), como los cálculos de la ficha.</p>
    </>
  );
}

// El árbol de la clase: lo que ya da y lo que dará en cada nivel, con la subclase en su
// rama. Se abre a petición para no descargar el capítulo sin necesidad.
export function CaminoClase({ personaje }) {
  const [visto, setVisto] = useState(false);
  const clases = clasesDe(personaje);
  if (!clases.length) return null;
  return (
    <details className="ff-arbol" onToggle={(e) => e.currentTarget.open && setVisto(true)}>
      <summary>
        <GitBranch aria-hidden="true" />
        <span>
          <b>Árbol de tu clase</b>
          <small>Lo que ya tienes y lo que ganarás en cada nivel</small>
        </span>
        <ChevronDown aria-hidden="true" />
      </summary>
      {visto &&
        clases.map(({ clase, subclase, nivel }) => (
          <div key={clase}>
            {clases.length > 1 && (
              <h4>
                {CLASES.find((c) => claveDe(c.clave) === clase)?.nombre}, nivel {nivel}
              </h4>
            )}
            <Camino clase={clase} subclase={subclase} nivel={nivel} />
          </div>
        ))}
    </details>
  );
}
