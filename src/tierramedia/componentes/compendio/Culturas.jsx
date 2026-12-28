import { useRef, useState } from 'react';
import { CULTURAS, nombreHerramienta, NIVELES_VIDA } from '../../../datos/tierramedia/culturas.js';
import { nombreHabilidad, NOMBRE_CARACTERISTICA_TM } from '../../../datos/tierramedia/habilidades.js';
import { VIRTUDES_CULTURALES } from '../../../datos/tierramedia/virtudes.js';
import { Cabecera, Chip, Desplegable, enLista, Original, Pagina, Placa, TituloConSenda } from '../ui.jsx';

const aumentos = (a) => Object.entries(a || {}).map(([c, n]) => `${NOMBRE_CARACTERISTICA_TM[c]} +${n}`);

export function Culturas() {
  const [clave, setClave] = useState(CULTURAS[0].clave);
  const detalle = useRef(null);
  const c = CULTURAS.find((x) => x.clave === clave);
  return (
    <Pagina>
      <Cabecera seccion="culturas" titulo="Culturas" />
      <div className="tm-tierras" role="radiogroup" aria-label="Elige una cultura">
        {CULTURAS.map((x) => (
          <button
            key={x.clave}
            type="button"
            role="radio"
            aria-checked={x.clave === clave}
            onClick={() => {
              setClave(x.clave);
              detalle.current?.scrollIntoView({ block: 'start', behavior: 'smooth' });
            }}
          >
            <b>{x.etiqueta}</b>
            <Original>{x.nombre}</Original>
          </button>
        ))}
      </div>

      <article ref={detalle} key={clave} className="tm-aparece scroll-mt-20">
        <div className="tm-panorama">
          <h2>{c.etiqueta}</h2>
          <p className="tm-frase">{c.lema}</p>
        </div>
        <p className="tm-texto text-lg">{c.resumen}</p>
        <div className="tm-dos mt-4">
          <Placa titulo="Lo que traes de casa">
            <p className="tm-fila">{aumentos(c.aumentos).map((x) => <Chip key={x} tono="oro">{x}</Chip>)}<Chip>{c.tamano}</Chip><Chip>{c.velocidad} pies</Chip><Chip>Nivel de vida: {NIVELES_VIDA[c.nivelVida].etiqueta.toLowerCase()}</Chip></p>
            <dl className="mt-3 grid gap-2">
              {c.habilidades?.length > 0 && <div><dt className="tm-rotulo">Se le da bien</dt><dd>{enLista(c.habilidades.map(nombreHabilidad))}</dd></div>}
              {c.eligeHabilidad && <div><dt className="tm-rotulo">Elige {c.eligeHabilidad.n}</dt><dd>{enLista(c.eligeHabilidad.de.map(nombreHabilidad))}</dd></div>}
              {c.herramientas?.length > 0 && <div><dt className="tm-rotulo">Maneja</dt><dd>{enLista(c.herramientas.map(nombreHerramienta))}</dd></div>}
              {c.idiomas?.length > 0 && <div><dt className="tm-rotulo">Habla</dt><dd>{enLista(c.idiomas)}</dd></div>}
              {c.edad && <div><dt className="tm-rotulo">Edad</dt><dd>Suelen salir de casa entre los {c.edad[0]} y los {c.edad[1]} años.</dd></div>}
            </dl>
          </Placa>
          <Placa titulo="Rasgos">
            {c.rasgos.map((r) => <Desplegable key={r.clave} titulo={r.etiqueta} original={r.nombre} abierto><p>{r.texto}</p></Desplegable>)}
          </Placa>
        </div>
        {c.subculturas?.length > 0 && (
          <>
            <TituloConSenda>De dónde exactamente</TituloConSenda>
            <div className="tm-rejilla">
              {c.subculturas.map((s) => (
                <Placa key={s.clave} as="article">
                  <h3>{s.etiqueta}</h3>
                  <p className="tm-nota">{s.texto}</p>
                  {s.aumentos && <p className="tm-fila mt-2">{aumentos(s.aumentos).map((x) => <Chip key={x} tono="oro">{x}</Chip>)}</p>}
                  {s.rasgos?.map((r) => <p key={r.clave} className="mt-2"><b>{r.etiqueta}.</b> {r.texto} <Original>{r.nombre}</Original></p>)}
                </Placa>
              ))}
            </div>
          </>
        )}
        <TituloConSenda>Trasfondos</TituloConSenda>
        <div className="tm-rejilla">
          {c.trasfondos.map((t) => (
            <Placa key={t.clave} as="article">
              <h3>{t.etiqueta}</h3>
              <Original>{t.nombre}</Original>
              <p className="mt-2">{t.texto}</p>
              <p className="tm-nota mt-2">{enLista([...t.habilidades.map(nombreHabilidad), ...(t.herramientas || []).map(nombreHerramienta)])}.</p>
              {t.rasgos?.length > 0 && <p className="tm-fila mt-2">{t.rasgos.map((r) => <Chip key={r}>{r}</Chip>)}</p>}
            </Placa>
          ))}
        </div>
        {VIRTUDES_CULTURALES[clave]?.length > 0 && (
          <>
            <TituloConSenda>Virtudes de su gente</TituloConSenda>
            <Placa>{VIRTUDES_CULTURALES[clave].map((v) => <Desplegable key={v.clave} titulo={v.etiqueta} original={v.nombre}><p>{v.texto}</p></Desplegable>)}</Placa>
          </>
        )}
      </article>
    </Pagina>
  );
}
