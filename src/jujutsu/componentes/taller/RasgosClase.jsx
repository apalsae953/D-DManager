import { useState } from 'react';
import { Check, ChevronDown, ListChecks } from 'lucide-react';
import { ModalJujutsu } from '../ui.jsx';
import { cupoDe, elegidasDe, gastadoEn, pendientesDe, rasgosDeClase } from '../../motor/clase.js';
import { Rasgo } from './Rasgo.jsx';

// Los rasgos que da la clase del manual: salen solos al subir de nivel. Los que dan a
// elegir enseñan solo lo elegido, con un botón para cambiarlo.
export function RasgosClase({ juego, clase, soloLectura }) {
  const [eligiendo, setEligiendo] = useState(null);
  const { hechicero } = juego;
  const todos = rasgosDeClase(hechicero);
  if (!todos.length) return null;
  const tiene = todos.filter((r) => r.nivel <= hechicero.nivel);
  const vendran = todos.filter((r) => r.nivel > hechicero.nivel);

  const tarjeta = (r, bloqueado = false) => {
    const elegidas = elegidasDe(r, hechicero);
    const faltan = pendientesDe(r, hechicero);
    return (
      <Rasgo
        key={r.id}
        rasgo={r.elige && !bloqueado ? { ...r, opciones: r.opciones.filter((o) => elegidas.includes(o.id)) } : r}
        juego={juego}
        soloVer={soloLectura}
        bloqueado={bloqueado}
        etiqueta={bloqueado ? `Nivel ${r.nivel}` : faltan ? `Por elegir: ${faltan}` : undefined}
        abiertoAlEmpezar={faltan > 0 && !soloLectura}
      >
        {r.elige && !bloqueado && !soloLectura && (
          <button type="button" className={`${faltan ? 'jj-btn-primario' : 'jj-btn'} tl-elegir`} onClick={() => setEligiendo(r)}>
            <ListChecks aria-hidden="true" /> {elegidas.length ? 'Cambiar lo elegido' : 'Elegir'}
          </button>
        )}
      </Rasgo>
    );
  };

  return (
    <section>
      <h3 className="jj-titulo mb-1 text-lg">Rasgos de {clase.etiqueta}</h3>
      <p className="mb-3 max-w-prose text-sm text-[color:var(--jj-tinta-media)]">Los da tu clase y aparecen solos al subir de nivel.</p>
      <div className="tl-rasgos">{tiene.map((r) => tarjeta(r))}</div>
      {vendran.length > 0 && (
        <details className="tl-pliegue mt-3">
          <summary>
            <ChevronDown aria-hidden="true" className="tl-flecha" />
            <b>Lo que vendrá</b>
            <span>Hasta el nivel 20</span>
          </summary>
          <div className="tl-rasgos">{vendran.map((r) => tarjeta(r, true))}</div>
        </details>
      )}
      {eligiendo && (
        <ElegirOpciones
          rasgo={eligiendo}
          hechicero={hechicero}
          alCerrar={() => setEligiendo(null)}
          onGuardar={(ids) => {
            juego.actualizarCampo('elecciones_clase', { ...hechicero.elecciones_clase, [eligiendo.id]: ids });
            setEligiendo(null);
          }}
        />
      )}
    </section>
  );
}

function ElegirOpciones({ rasgo, hechicero, onGuardar, alCerrar }) {
  const [elegidas, setElegidas] = useState(() => elegidasDe(rasgo, hechicero));
  const cupo = cupoDe(rasgo, hechicero.nivel);
  const gastado = gastadoEn(rasgo, elegidas);
  const porPuntos = rasgo.elige === 'puntos';
  const grupos = [...new Set(rasgo.opciones.map((o) => o.grupo || ''))];

  // De una sola se cambia tocando otra; si se pueden varias, cada una se marca aparte.
  const alternar = (id) => {
    if (elegidas.includes(id)) setElegidas(elegidas.filter((x) => x !== id));
    else setElegidas(cupo === 1 && !porPuntos ? [id] : [...elegidas, id]);
  };

  return (
    <ModalJujutsu
      abierto
      alCerrar={alCerrar}
      titulo={rasgo.nombre}
      kanji="選択"
      ancho="max-w-4xl"
      pie={
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-sm" role="status">
            {porPuntos ? `Llevas ${gastado} de ${cupo} ${cupo === 1 ? 'punto' : 'puntos'}` : `Llevas ${gastado} de ${cupo}`}
            {gastado > cupo && ': te pasas de lo que da el manual en tu nivel'}
          </p>
          <div className="flex gap-2">
            <button type="button" className="jj-btn" onClick={alCerrar}>
              Cancelar
            </button>
            <button type="button" className="jj-btn-primario" onClick={() => onGuardar(elegidas)}>
              Guardar
            </button>
          </div>
        </div>
      }
    >
      <p className="tl-texto mb-4">{rasgo.texto}</p>
      {grupos.map((grupo) => (
        <div key={grupo} className="mb-4">
          {grupo && <h4 className="jj-titulo mb-2 text-base">{grupo}</h4>}
          <div className="tl-lista es-entera">
            {rasgo.opciones
              .filter((o) => (o.grupo || '') === grupo)
              .map((o) => (
                <button key={o.id} type="button" aria-pressed={elegidas.includes(o.id)} onClick={() => alternar(o.id)}>
                  <b>
                    {o.nombre} {elegidas.includes(o.id) && <Check aria-hidden="true" />}
                  </b>
                  {o.original && <i>{o.original}</i>}
                  {o.texto && <span>{o.texto}</span>}
                  {(o.requisito || porPuntos) && (
                    <small>
                      {porPuntos && `Cuesta ${o.puntos} ${o.puntos === 1 ? 'punto' : 'puntos'}. `}
                      {o.requisito && `Pide: ${o.requisito}.`}
                    </small>
                  )}
                </button>
              ))}
          </div>
        </div>
      ))}
    </ModalJujutsu>
  );
}
