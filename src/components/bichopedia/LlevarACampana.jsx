import { useState } from 'react';
import { BookmarkPlus, Check, Swords } from 'lucide-react';
import { Ventana } from '../comunes/Ventana.jsx';
import { Cromo } from './Cromo.jsx';
import { Contador } from './PodemosConEl.jsx';

const plural = (n, nombre) => (n === 1 ? nombre : `${n} × ${nombre}`);

// Elegir a qué campaña de las que se dirigen va un bicho, cuántos y si entra ya en la
// iniciativa o se queda fichado. `onLlevar(campana, cromo, cuantos, aIniciativa)`.
export function LlevarACampana({ cromo, campanas, cuantos, onCuantos, onLlevar, onAbrirCampana, onCrearCampana, onCerrar }) {
  const [elegida, setElegida] = useState(campanas.length === 1 ? campanas[0].id : null);
  const [hecho, setHecho] = useState(null); // { texto, pestana }: qué ha pasado y dónde verlo
  const campana = campanas.find((c) => c.id === elegida);

  const llevar = (aIniciativa) => {
    onLlevar(campana, cromo, cuantos, aIniciativa);
    setHecho(
      aIniciativa
        ? { pestana: 'combate', texto: `${plural(cuantos, cromo.nombre)} en la iniciativa de «${campana.nombre}». Los jugadores no ven nada hasta que tú quieras.` }
        : { pestana: 'bestiario', texto: `${cromo.nombre} queda fichado en «${campana.nombre}». Lo tienes en su bestiario y al añadir a la iniciativa.` }
    );
  };

  let pie;
  if (hecho) {
    pie = (
      <>
        <button type="button" className="pz-btn" onClick={onCerrar}>
          Seguir mirando bichos
        </button>
        <button type="button" className="pz-btn es-fuerte" onClick={() => onAbrirCampana(campana, hecho.pestana)}>
          Abrir la campaña
        </button>
      </>
    );
  } else if (campanas.length) {
    pie = (
      <>
        <button type="button" className="pz-btn" disabled={!campana} onClick={() => llevar(false)}>
          <BookmarkPlus aria-hidden="true" /> Solo ficharlo para luego
        </button>
        <button type="button" className="pz-btn es-fuerte" disabled={!campana} onClick={() => llevar(true)}>
          <Swords aria-hidden="true" /> Meterlo en la iniciativa
        </button>
      </>
    );
  } else {
    pie = (
      <button type="button" className="pz-btn es-fuerte" onClick={onCrearCampana}>
        Crear una campaña
      </button>
    );
  }

  return (
    <Ventana titulo={hecho ? '¡Hecho!' : `Llevar a ${cromo.nombre}`} onCerrar={onCerrar} className="bp-ventana" pie={pie}>
      <div className="bp-llevar">
        <Cromo cromo={cromo} fichado={Boolean(hecho)} />
        <div>
          {hecho && <p aria-live="polite">{hecho.texto}</p>}
          {!hecho && !campanas.length && <p>Todavía no diriges ninguna campaña de D&amp;D. Crea una y vuelve a por este bicho: no se va a mover.</p>}
          {!hecho && campanas.length > 0 && (
            <>
              <p>¿A qué campaña?</p>
              <ul className="bp-campanas">
                {campanas.map((c) => (
                  <li key={c.id}>
                    <button type="button" aria-pressed={c.id === elegida} onClick={() => setElegida(c.id)}>
                      {c.id === elegida && <Check aria-hidden="true" />}
                      {c.nombre}
                    </button>
                  </li>
                ))}
              </ul>
              <Contador etiqueta="¿Cuántos?" valor={cuantos} onCambiar={onCuantos} />
            </>
          )}
        </div>
      </div>
    </Ventana>
  );
}
