import { ESTADOS_MISION, TIPOS_FACCION, TIPOS_MISION, tratoDe } from '../../dominio/mundo.js';
import { BarraReputacion } from './Facciones.jsx';
import '../../estilos/mundo.css';

// Lo que quien dirige ha ido enseñando de su mundo. Cada parte sale cuando tiene algo.
export function MundoJugador({ mesa }) {
  const { misiones, pnj, facciones, sucesos } = mesa;
  const abiertas = misiones.filter((m) => m.estado === 'activa').sort((a, b) => (a.tipo === b.tipo ? 0 : a.tipo === 'principal' ? -1 : 1));
  const cerradas = misiones.filter((m) => m.estado !== 'activa');
  return (
    <>
      {misiones.length > 0 && (
        <section className="cp-caja">
          <h2>Misiones</h2>
          <ul className="mu-vistas">
            {abiertas.map((m) => (
              <li key={m.id} className={m.tipo === 'principal' ? 'es-principal' : ''}>
                <b>{m.titulo}</b>
                <small>{[TIPOS_MISION[m.tipo], m.recompensa && `Recompensa: ${m.recompensa}`].filter(Boolean).join('. ')}</small>
                {m.texto && <p>{m.texto}</p>}
              </li>
            ))}
          </ul>
          {!abiertas.length && <p className="cp-vacio">Ahora mismo no tenéis ninguna pendiente.</p>}
          {cerradas.length > 0 && (
            <details className="ht-mas">
              <summary>Las que ya acabaron ({cerradas.length})</summary>
              <ul className="mu-vistas">
                {cerradas.map((m) => (
                  <li key={m.id} className="es-pasada">
                    <b>{m.titulo}</b>
                    <small>{ESTADOS_MISION[m.estado]}</small>
                  </li>
                ))}
              </ul>
            </details>
          )}
        </section>
      )}
      {pnj.length > 0 && (
        <section className="cp-caja">
          <h2>Gente que conocéis</h2>
          <ul className="mu-vistas">
            {pnj.map((p) => (
              <li key={p.id} className={p.muerto ? 'es-pasada' : ''}>
                <b>{p.titulo}</b>
                <small>{[p.papel, p.muerto && 'Ha muerto'].filter(Boolean).join('. ')}</small>
                {p.texto && <p>{p.texto}</p>}
              </li>
            ))}
          </ul>
        </section>
      )}
      {facciones.length > 0 && (
        <section className="cp-caja">
          <h2>Vuestra reputación</h2>
          <ul className="mu-vistas">
            {facciones.map((f) => (
              <li key={f.id}>
                <b>{f.titulo}</b>
                <small>
                  {TIPOS_FACCION[f.tipo]}. {tratoDe(f.reputacion)}
                </small>
                <BarraReputacion nombre={f.titulo} reputacion={f.reputacion} />
                {f.texto && <p>{f.texto}</p>}
              </li>
            ))}
          </ul>
        </section>
      )}
      {sucesos.length > 0 && (
        <section className="cp-caja">
          <h2>Lo que ha pasado</h2>
          <ol className="ht-vivido">
            {sucesos.map((s) => (
              <li key={s.id}>
                {s.fecha && <span>{s.fecha}</span>}
                <b>{s.titulo}</b>
                {s.texto && <span>{s.texto}</span>}
              </li>
            ))}
          </ol>
        </section>
      )}
    </>
  );
}
