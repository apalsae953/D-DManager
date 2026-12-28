import { Shuffle } from 'lucide-react';
import { Escena } from '../../jujutsu/escenas/LienzoEscena.jsx';
import { miniaturaDe } from '../../piezas3d/entradas.js';
import { MedidasEntrada } from './MedidasImagen.jsx';
import { MisImagenes } from './MisImagenes.jsx';

// Elección de la escena que abre un modo, entre las de la web y las propias, y si se
// quiere ver.
export function ElegirEscena({ preferencia, escenas, alAzar, sistema }) {
  const { elegida, entrada } = preferencia.usePreferencia();
  return (
    <>
      <MisImagenes preferencia={preferencia} />

      <h3 className="mis-imagenes-titulo">Escenas de la web</h3>
      <div className={`grid gap-3 sm:grid-cols-2 ${escenas.length === 4 ? '' : 'lg:grid-cols-3'}`}>
        {escenas.map((escena) => (
          <button key={escena.clave} type="button" aria-pressed={elegida === escena.clave} onClick={() => preferencia.guardarEscena(escena.clave)} className="selector-escena">
            {miniaturaDe(escena.clave) ? <img src={miniaturaDe(escena.clave)} alt="" width="640" height="360" loading="lazy" className="escena-foto" /> : <Escena escena={escena.clave} quieta />}
            <span>
              <strong>{escena.nombre}</strong>
              {escena.texto}
            </span>
          </button>
        ))}
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <button type="button" className="pz-btn" aria-pressed={elegida === 'azar'} onClick={() => preferencia.guardarEscena('azar')}>
          <Shuffle aria-hidden="true" /> {alAzar}
        </button>
        <label className="flex items-center gap-2 py-2 text-sm sm:ml-auto">
          <input type="checkbox" checked={entrada} onChange={(e) => preferencia.guardarEntrada(e.target.checked)} className="h-4 w-4" style={{ accentColor: 'var(--pz-acento)' }} />
          Mostrarla al abrir el modo
        </label>
      </div>

      <MedidasEntrada sistema={sistema} />
    </>
  );
}
