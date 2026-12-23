import { Skull, User } from 'lucide-react';
import { TEXTO_ESTADO } from '../../dominio/mesaCampana.js';

// Iniciativa tal como la ve quien juega. Solo se enseña: la lleva quien dirige.
export function IniciativaEnVivo({ combate, mios }) {
  const { lista, turno, iniciado, ronda } = combate;
  const activo = lista.find((p) => p.id === turno);
  const esMio = (p) => Boolean(p.personaje) && mios.has(p.personaje);
  const letrero = !iniciado
    ? 'El combate está a punto de empezar.'
    : !activo
      ? 'Le toca a alguien que no ves.'
      : esMio(activo)
        ? `¡Te toca, ${activo.nombre}!`
        : `Le toca a ${activo.nombre}.`;

  return (
    <section className={`cp-caja cp-combate ${activo && esMio(activo) ? 'es-mi-turno' : ''}`}>
      <h2>Combate{iniciado ? `, ronda ${ronda}` : ''}</h2>
      <p className="cp-letrero" role="status">
        {letrero}
      </p>
      <ol className="cp-orden">
        {lista.map((p) => (
          <li key={p.id} aria-current={p.id === turno ? 'true' : undefined} className={p.estado === 'caido' ? 'esta-caido' : ''}>
            <span className="cp-iniciativa">{p.iniciativa}</span>
            {p.personaje ? <User aria-hidden="true" /> : <Skull aria-hidden="true" />}
            <span className="cp-quien">
              <b>{p.nombre}</b>
              {p.condiciones.length > 0 && <small>{p.condiciones.join(', ')}</small>}
            </span>
            <span className={`cp-estado es-${p.estado}`}>{TEXTO_ESTADO[p.estado]}</span>
          </li>
        ))}
      </ol>
    </section>
  );
}
