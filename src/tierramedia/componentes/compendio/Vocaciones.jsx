import { useState } from 'react';
import { CAMINOS_SOMBRA } from '../../../datos/tierramedia/aventura.js';
import { nombreHabilidad, NOMBRE_CARACTERISTICA_TM } from '../../../datos/tierramedia/habilidades.js';
import { ESTILOS, VOCACIONES } from '../../../datos/tierramedia/vocaciones.js';
import { EmblemaVocacion } from '../EmblemaVocacion.jsx';
import { Cabecera, Chip, enLista, Opcion, Original, Pagina, Placa, TituloConSenda } from '../ui.jsx';

const nombres = (claves) => enLista(claves.map((c) => NOMBRE_CARACTERISTICA_TM[c]));

// Rasgos de una vocación o de su senda, ordenados por el nivel en que llegan.
function Rasgos({ de }) {
  return (
    <ol className="tm-diario">
      {de.map((r) => (
        <li key={r.clave}>
          <span className="tm-rotulo">Nivel {r.nivel}</span>
          <p><b className="text-lg">{r.etiqueta}</b> <Original>{r.nombre}</Original></p>
          <p>{r.texto}</p>
          {r.elige && <ul className="mt-1 grid gap-1">{r.elige.map((o) => <li key={o.clave}><b>{o.etiqueta}.</b> {o.texto}</li>)}</ul>}
        </li>
      ))}
    </ol>
  );
}

export function Vocaciones() {
  const [clave, setClave] = useState(VOCACIONES[0].clave);
  const v = VOCACIONES.find((x) => x.clave === clave);
  const camino = CAMINOS_SOMBRA[v.caminoSombra];
  return (
    <Pagina>
      <Cabecera seccion="vocaciones" titulo="Vocaciones" />
      <div className="tm-rejilla" role="radiogroup" aria-label="Elige una vocación">
        {VOCACIONES.map((x) => <Opcion key={x.clave} activa={x.clave === clave} emblema={<EmblemaVocacion vocacion={x.clave} />} titulo={x.etiqueta} original={x.nombre} texto={x.lema} onClick={() => setClave(x.clave)} />)}
      </div>
      <article key={clave} className="tm-aparece">
        <TituloConSenda>{v.etiqueta}</TituloConSenda>
        <p className="tm-texto text-lg">{v.resumen}</p>
        <div className="tm-dos mt-4">
          <Placa titulo="De un vistazo">
            <p className="tm-fila"><Chip tono="oro">d{v.dado} de golpe</Chip><Chip>Lo suyo: {nombres(v.principales)}</Chip></p>
            <dl className="mt-3 grid gap-2">
              <div><dt className="tm-rotulo">Salvaciones</dt><dd>{nombres(v.salvaciones)}</dd></div>
              <div><dt className="tm-rotulo">Armaduras</dt><dd>{v.armaduras?.length ? enLista(v.armaduras) : 'Ninguna'}</dd></div>
              <div><dt className="tm-rotulo">Armas</dt><dd>{enLista((v.armas || []).map((a) => ({ sencillas: 'Sencillas', marciales: 'Marciales' })[a] || a))}</dd></div>
              <div><dt className="tm-rotulo">Elige {v.habilidades.n} habilidades</dt><dd>{enLista(v.habilidades.de.map(nombreHabilidad))}</dd></div>
              {v.estilos?.length > 0 && <div><dt className="tm-rotulo">Estilos de combate</dt><dd>{enLista(v.estilos.map((e) => ESTILOS[e]?.etiqueta || e))}</dd></div>}
            </dl>
          </Placa>
          <Placa titulo="Cómo cae en la Sombra">
            <h3 className="text-xl">{camino.etiqueta}</h3>
            <Original>{camino.nombre}</Original>
            <p className="tm-texto mt-2">{camino.texto}</p>
            <ol className="mt-3 grid gap-2">{camino.defectos.map(([d, original, que]) => <li key={original}><b>{d}.</b> {que} <Original>{original}</Original></li>)}</ol>
          </Placa>
        </div>
        <TituloConSenda>Lo que aprende</TituloConSenda>
        <Placa><Rasgos de={v.rasgos} /></Placa>
        <TituloConSenda>{v.senda.palabra}, a nivel 3</TituloConSenda>
        <div className="tm-dos">
          {v.sendas.map((s) => (
            <Placa key={s.clave} as="article">
              <h3>{s.etiqueta}</h3>
              <Original>{s.nombre}</Original>
              <p className="tm-texto my-3">{s.resumen}</p>
              <Rasgos de={s.rasgos} />
            </Placa>
          ))}
        </div>
      </article>
    </Pagina>
  );
}
