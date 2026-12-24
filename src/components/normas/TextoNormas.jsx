import { Fragment, createElement } from 'react';
import { marcar } from '../../dominio/normas.js';

// El reglamento solo trae negritas y cursivas. Se leen una a una en vez de meter
// HTML en la página, y de paso se resalta lo buscado.
function Texto({ html, palabras }) {
  const partes = String(html ?? '').split(/(<\/?[bi]>)/);
  let negrita = false;
  let cursiva = false;
  return partes.map((parte, i) => {
    if (/^<\/?[bi]>$/.test(parte)) {
      if (parte.includes('b')) negrita = !parte.includes('/');
      else cursiva = !parte.includes('/');
      return null;
    }
    if (!parte) return null;
    let nodo = marcar(parte, palabras).map((t, j) => (t.marcado ? <mark key={j}>{t.texto}</mark> : t.texto));
    if (cursiva) nodo = <i>{nodo}</i>;
    if (negrita) nodo = <b>{nodo}</b>;
    return <Fragment key={i}>{nodo}</Fragment>;
  });
}

function Tabla({ tabla, palabras }) {
  const { n: columnas, r: filas, c: titulo, h: cabecera, s: encima } = tabla;
  const superior = [];
  for (let i = 0; encima && i < columnas; ) {
    const zona = encima.find(([de]) => de === i);
    superior.push(zona ? <th key={i} colSpan={zona[1] - zona[0] + 1} scope="colgroup">{zona[2]}</th> : <td key={i} />);
    i = zona ? zona[1] + 1 : i + 1;
  }
  return (
    <div className="nm-tabla" tabIndex={0} role="group" aria-label={titulo || 'Tabla'}>
      <table>
        {titulo && <caption>{titulo}</caption>}
        {cabecera && (
          <thead>
            {encima && <tr>{superior}</tr>}
            <tr>
              {cabecera.map((c, i) => (
                <th key={i} scope="col">
                  <Texto html={c} palabras={palabras} />
                </th>
              ))}
            </tr>
          </thead>
        )}
        <tbody>
          {filas.map((fila, i) =>
            typeof fila === 'string' ? (
              <tr key={i} className="es-grupo">
                <th colSpan={columnas}>
                  <Texto html={fila} palabras={palabras} />
                </th>
              </tr>
            ) : (
              <tr key={i}>
                {fila.map((celda, j) => (
                  <td key={j}>
                    <Texto html={celda} palabras={palabras} />
                  </td>
                ))}
              </tr>
            )
          )}
        </tbody>
      </table>
    </div>
  );
}

function Bloque({ bloque, palabras }) {
  const [tipo, dato, extra] = bloque;
  const texto = (html) => <Texto html={html} palabras={palabras} />;
  switch (tipo) {
    case 'm':
      return <p className="es-meta">{texto(dato)}</p>;
    case 'a':
      return <p className="es-etiqueta">{texto(dato)}</p>;
    case 'f':
      return <p className="es-formula">{texto(dato)}</p>;
    case 'h':
      return <h5>{texto(dato)}</h5>;
    case 's':
      return (
        <p>
          <b>{texto(dato)}</b>
        </p>
      );
    case 'q':
      return (
        <aside>
          {extra && <h5>{texto(extra)}</h5>}
          {dato.map((p, i) => (
            <p key={i}>{texto(p)}</p>
          ))}
        </aside>
      );
    case 'g':
      return (
        <div className="nm-rejilla" style={{ gridTemplateColumns: `repeat(${dato}, minmax(0, 1fr))` }}>
          {extra.map((celda, i) => (
            <span key={i}>{texto(celda)}</span>
          ))}
        </div>
      );
    case 'c':
      return (
        <div className="nm-puntuaciones">
          {dato.map(([nombre, valor, mod, salvacion]) => (
            <div key={nombre}>
              <b>{nombre}</b>
              <span>
                {valor} ({mod})
              </span>
              {salvacion && <small>Salv. {salvacion}</small>}
            </div>
          ))}
        </div>
      );
    case 't':
      return <Tabla tabla={dato} palabras={palabras} />;
    default:
      return <p>{texto(dato)}</p>;
  }
}

// Un nodo del reglamento. `salto` es el nivel del primero que se enseña, para que
// los títulos empiecen siempre en el mismo tamaño. `tras` va bajo su título.
export function NodoNormas({ nodo, salto, palabras = [], tras }) {
  const bloques = [];
  for (const [i, bloque] of nodo.b.entries()) {
    if (bloque[0] !== 'l') bloques.push(<Bloque key={i} bloque={bloque} palabras={palabras} />);
    else {
      const anterior = nodo.b[i - 1];
      if (anterior?.[0] === 'l') continue;
      let fin = i;
      while (nodo.b[fin]?.[0] === 'l') fin++;
      bloques.push(
        <ul key={i}>
          {nodo.b.slice(i, fin).map((punto, j) => (
            <li key={j}>
              <Texto html={punto[1]} palabras={palabras} />
            </li>
          ))}
        </ul>
      );
    }
  }
  return (
    <section id={`norma-${nodo.i}`}>
      <span className="nm-pagina">Pág. {nodo.p}</span>
      {createElement(`h${Math.min(5, 2 + nodo.n - salto)}`, null, <Texto html={nodo.t} palabras={palabras} />)}
      {tras}
      {bloques}
    </section>
  );
}
