import { useEffect, useMemo, useRef } from 'react';
import { createPortal } from 'react-dom';
import { hojaDe } from '../../dominio/hoja.js';
import { nombreClase, nombreRaza } from '../comunes/EmblemaClase.jsx';
import { posicionDe } from '../../dominio/medidasImagen.js';
import '../../estilos/ficha.css';

// La ficha en papel. Se monta, abre la ventana de imprimir del navegador (que también
// guarda en PDF) y al cerrarla avisa para desmontarse. En pantalla no se ve.
export function HojaImprimible({ ficha, deJujutsu, onAcabar }) {
  const hoja = useMemo(() => hojaDe(ficha, deJujutsu, { nombreRaza, nombreClase }), [ficha, deJujutsu]);
  const caja = useRef(null);
  const acabar = useRef(onAcabar);
  acabar.current = onAcabar;

  useEffect(() => {
    let sigue = true;
    const titulo = document.title;
    const alAcabar = () => acabar.current();
    window.addEventListener('afterprint', alAcabar);
    const fotos = [...caja.current.querySelectorAll('img')].map((i) => i.decode().catch(() => {}));
    Promise.all([document.fonts?.ready, ...fotos]).then(() => {
      if (!sigue) return;
      // El navegador propone el título de la página como nombre del archivo.
      document.title = hoja.nombre;
      window.print();
    });
    return () => {
      sigue = false;
      document.title = titulo;
      window.removeEventListener('afterprint', alAcabar);
    };
  }, [hoja]);

  return createPortal(
    <article className="hoja" ref={caja}>
      <header>
        {ficha.avatar && <img src={ficha.avatar} alt="" style={{ objectPosition: posicionDe(ficha.avatar_foco) }} />}
        <div>
          <h1>{hoja.nombre}</h1>
          <p>{hoja.linea}</p>
        </div>
      </header>
      <dl className="hoja-cifras">
        {hoja.cifras.map(([nombre, valor]) => (
          <div key={nombre}>
            <dt>{nombre}</dt>
            <dd>{valor}</dd>
          </div>
        ))}
      </dl>
      <div className="hoja-lados">
        <table>
          <thead>
            <tr>
              <th>Característica</th>
              <th>Punt.</th>
              <th>Mod.</th>
              <th>Salv.</th>
            </tr>
          </thead>
          <tbody>
            {hoja.caracteristicas.map((c) => (
              <tr key={c.nombre} className={c.sabe ? 'se-sabe' : ''}>
                <td>{c.nombre}</td>
                <td>{c.puntos}</td>
                <td>{c.mod}</td>
                <td>{c.salvacion ?? ''}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <ul className="hoja-habilidades">
          {hoja.habilidades.map((h) => (
            <li key={h.nombre} className={h.sabe ? 'se-sabe' : ''}>
              {h.nombre} <b>{h.bono}</b>
            </li>
          ))}
        </ul>
      </div>
      {hoja.ataques.length > 0 && (
        <table>
          <thead>
            <tr>
              <th>Ataque</th>
              <th>Bono</th>
              <th>Daño</th>
            </tr>
          </thead>
          <tbody>
            {hoja.ataques.map((a, i) => (
              <tr key={i}>
                <td>{a.nombre}</td>
                <td>{a.bono}</td>
                <td>{a.danio}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      {hoja.apartados.map((a, i) => (
        <section key={i} className={a.enLinea ? 'es-lista' : ''}>
          <h2>{a.titulo}</h2>
          {a.texto && <p>{a.texto}</p>}
          {a.cosas.map((c, j) => (
            <div key={j}>
              {c.nombre && <b>{c.nombre}</b>}
              {c.nota && <i>{c.nota}</i>}
              {c.texto && !a.enLinea && <p>{c.texto}</p>}
            </div>
          ))}
        </section>
      ))}
    </article>,
    document.body
  );
}
