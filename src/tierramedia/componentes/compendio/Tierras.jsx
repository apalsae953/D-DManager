import { useEffect, useRef, useState } from 'react';
import { Swords } from 'lucide-react';
import { Ventana } from '../../../components/comunes/Ventana.jsx';
import { ADVERSARIO_POR_CLAVE } from '../../../datos/tierramedia/adversarios.js';
import { ANIOS, GENTE_POR_CLAVE, TABLA_POR_CLAVE, TIERRAS } from '../../../datos/tierramedia/mundo.js';
import { TablaDeCamino } from '../TablaDeCamino.jsx';
import { Cabecera, Chip, Desplegable, Original, Pagina, Placa, TituloConSenda } from '../ui.jsx';
import { BloqueAdversario } from './BloqueAdversario.jsx';

// La última que se miró. El buscador la cambia con `abrirTierra`, esté o no la página.
const mirada = { clave: TIERRAS[0].clave };
export const abrirTierra = (clave) => {
  mirada.clave = clave;
  window.dispatchEvent(new Event('tm-tierra'));
};

// Eriador, tierra a tierra. Lo que estropearía la sorpresa va plegado, para quien dirige.
export function Tierras() {
  const [clave, setClave] = useState(mirada.clave);
  const detalle = useRef(null);
  const t = TIERRAS.find((x) => x.clave === clave);
  useEffect(() => {
    const cambiar = () => setClave(mirada.clave);
    window.addEventListener('tm-tierra', cambiar);
    return () => window.removeEventListener('tm-tierra', cambiar);
  }, []);
  const elegir = (c) => {
    abrirTierra(c);
    detalle.current?.scrollIntoView({ block: 'start', behavior: 'smooth' });
  };
  return (
    <Pagina>
      <Cabecera seccion="tierras" titulo="Tierras" />
      <div className="tm-tierras es-mapa" role="radiogroup" aria-label="Elige una tierra">
        {TIERRAS.map((x) => (
          <button key={x.clave} type="button" role="radio" aria-checked={x.clave === clave} onClick={() => elegir(x.clave)}>
            <b>{x.etiqueta}</b>
            <Original>{x.nombre}</Original>
          </button>
        ))}
      </div>

      <article ref={detalle} id="tierra" key={clave} className="tm-aparece scroll-mt-20">
        <div className="tm-panorama">
          <h2>{t.etiqueta}</h2>
          <p className="tm-frase">{t.gancho}</p>
        </div>
        <p className="tm-texto text-lg">{t.texto} <Original>Manual, p. {t.pagina}</Original></p>
        {t.ademas && <p className="tm-texto mt-3">{t.ademas}</p>}
        {t.lugares.length > 0 && (
          <>
            <TituloConSenda>Sitios que tienen nombre</TituloConSenda>
            <div className="tm-rejilla">
              {t.lugares.map(([etiqueta, nombre, nota, , pagina]) => (
                <Placa key={nombre} as="article"><h3>{etiqueta}</h3><Original>{nombre}, p. {pagina}</Original><p className="mt-2">{nota}</p></Placa>
              ))}
            </div>
          </>
        )}
        <ParaQuienDirige tierra={t} />
      </article>

      <TituloConSenda>Lo que se cuenta en 2965</TituloConSenda>
      <Placa>
        <ol className="tm-anios">{ANIOS.map(([a, x]) => <li key={a}><b>{a}</b><span>{x}</span></li>)}</ol>
        <p className="tm-nota mt-3">Años de la Tercera Edad. Las campañas del manual empiezan en 2965.</p>
      </Placa>
    </Pagina>
  );
}

function ParaQuienDirige({ tierra: t }) {
  const [viendo, setViendo] = useState(null);
  const conRegla = t.lugares.filter(([, , , regla]) => regla);
  const gente = (t.gente || []).map((c) => GENTE_POR_CLAVE[c]);
  const tabla = TABLA_POR_CLAVE[t.tabla];
  if (!conRegla.length && !gente.length && !tabla) return null;
  const adversario = viendo && ADVERSARIO_POR_CLAVE[viendo];
  return (
    <div className="mt-6">
      <Placa titulo="Solo si diriges">
        <p className="tm-nota mb-2">Si vas a jugar por aquí, no lo abras.</p>
        {conRegla.length > 0 && (
          <Desplegable titulo="Qué se tira en cada sitio">
            <dl className="grid gap-2">{conRegla.map(([etiqueta, , , regla]) => <div key={etiqueta}><dt className="tm-rotulo">{etiqueta}</dt><dd>{regla}</dd></div>)}</dl>
          </Desplegable>
        )}
        {gente.length > 0 && (
          <Desplegable titulo="Quién vive aquí">
            <div className="tm-pila">
              {gente.map((g) => (
                <div key={g.clave}>
                  <h3 className="text-xl">{g.etiqueta}</h3>
                  {g.nombre !== g.etiqueta && <Original>{g.nombre}</Original>}
                  <p className="tm-fila mt-1"><Chip tono="oro">{g.oficio}</Chip>{g.rasgos.map((r) => <Chip key={r}>{r}</Chip>)}</p>
                  <p className="mt-1">{g.texto}</p>
                  {g.habilidades && <p className="tm-nota">{g.habilidades}. Manual, p. {g.pagina}.</p>}
                  {g.adversario && <button type="button" className="tm-enlace !px-0" onClick={() => setViendo(g.adversario)}><Swords aria-hidden="true" className="mr-1 inline h-4 w-4" />Ver sus cifras</button>}
                </div>
              ))}
            </div>
          </Desplegable>
        )}
        {tabla && <Desplegable titulo={tabla.etiqueta} original={tabla.nombre} extra={<Chip>d12</Chip>}><TablaDeCamino tabla={tabla} /></Desplegable>}
      </Placa>
      {adversario && <Ventana titulo={adversario.etiqueta} onCerrar={() => setViendo(null)}><BloqueAdversario de={adversario} /></Ventana>}
    </div>
  );
}
