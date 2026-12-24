import { useMemo } from 'react';
import { CornerDownRight, Eye, Plus } from 'lucide-react';
import { arbolDe, huellasDe, TIPOS_ESCENA, tituloDe } from '../../dominio/historias.js';
import { ICONO_ESCENA } from './piezas.js';

// El mismo árbol escrito como un esquema: cabe en un móvil sin moverlo de lado.
export function ListaHistoria({ historia, elegida, onElegir, onEscribirDestino }) {
  const tronco = useMemo(() => arbolDe(historia), [historia]);
  const huellas = useMemo(() => huellasDe(historia), [historia]);
  if (!tronco) return null;

  const pintar = (n) => {
    const decision = n.opcion && <small>{n.opcion.texto || 'Decisión sin escribir'}</small>;
    if (n.tipo === 'pendiente') {
      return (
        <li key={n.clave}>
          <button type="button" className="ht-fila es-pendiente" onClick={() => onEscribirDestino(n.de, n.opcion.id)}>
            <Plus aria-hidden="true" />
            <span>
              {decision}
              <b>Escribir qué pasa</b>
            </span>
          </button>
        </li>
      );
    }
    const enlace = n.tipo === 'enlace';
    const escena = historia.escenas[n.id];
    const Icono = enlace ? CornerDownRight : ICONO_ESCENA[escena.tipo] || ICONO_ESCENA.escena;
    const actual = !enlace && historia.actual === n.id;
    return (
      <li key={n.clave}>
        <button
          type="button"
          className={`ht-fila ${enlace ? 'es-enlace' : actual ? 'es-actual' : huellas.escenas.has(n.id) ? 'es-andada' : ''}`}
          data-tipo={escena.tipo}
          aria-current={(!enlace && elegida === n.id) || undefined}
          onClick={() => onElegir(n.id)}
        >
          <Icono aria-hidden="true" />
          <span>
            {decision}
            <b>
              {!enlace && <span className="sr-only">{TIPOS_ESCENA[escena.tipo]}: </span>}
              {tituloDe(historia, n.id)}
            </b>
          </span>
          {!enlace && historia.enPantalla === n.id && <Eye className="ht-ojo" aria-label="La están viendo los jugadores" />}
        </button>
        {n.hijos.length > 0 && <ul>{n.hijos.map(pintar)}</ul>}
      </li>
    );
  };
  return <ul className="ht-lista">{pintar(tronco)}</ul>;
}
