import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, Check, ChevronDown, ChevronLeft, ChevronRight, Eye, EyeOff, Heart, LayoutGrid, Link2, LogIn, ScrollText, Skull, Trash2, User } from 'lucide-react';
import { LogoSistema } from '../comunes/LogoSistema.jsx';
import { Ventana } from '../comunes/Ventana.jsx';
import { useAjustes } from '../../contexto/ContextoAjustes.jsx';
import { useSistema } from '../../contexto/ContextoSistema.jsx';
import { useCopiar } from '../../hooks/useCopiar.js';
import { usePantalla } from '../../hooks/usePantalla.js';
import { gruposDeGuia } from '../../datos/guia.js';
import IMAGENES from '../../datos/guiaImagenes.json';
import { capituloAbierto, enlaceGuia, marcarGuiaVista, recordarCapitulo } from '../../servicios/guia.js';
import '../../estilos/guia.css';

// Los nombres de lo que se ve en pantalla van «así» en los datos y en negrita aquí.
const Texto = ({ children }) => children.split(/«([^»]+)»/).map((t, i) => (i % 2 ? <b key={i}>{t}</b> : t));

// Los iconos que explican las leyendas, los mismos que salen en pantalla.
const ICONOS = { vida: Heart, enemigo: Skull, jugador: User, ficha: ScrollText, visible: Eye, oculto: EyeOff, quitar: Trash2 };

// Qué significa cada icono, sigla o nombre de una pantalla.
function Leyenda({ intro, filas }) {
  return (
    <div className="gu-leyenda">
      <p>
        <Texto>{intro}</Texto>
      </p>
      <ul className="gu-senas">
        {filas.map(({ icono, nombre, texto }) => {
          const Icono = ICONOS[icono];
          return (
            <li key={texto} className={Icono ? '' : 'es-sin-icono'}>
              {Icono && <Icono aria-hidden="true" />}
              <span>
                {nombre && <b>{nombre}. </b>}
                <Texto>{texto}</Texto>
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

const rutaDe = (modo, toma, variante) => `/guia/${modo}/${toma}-${variante}.webp`;

// Captura con números y, debajo, lo que hace cada uno. En pantallas estrechas se
// enseña la del móvil, que es la que coincide con lo que se tiene delante.
function Captura({ modo, toma, titulo, senas = [], pie }) {
  const variante = usePantalla('(max-width: 639px)') ? 'm' : 'e';
  const [activa, setActiva] = useState(null);
  const [ampliada, setAmpliada] = useState(false);
  const datos = IMAGENES[modo]?.[toma]?.[variante];
  if (!datos) return null;
  const { w, h, pines = [] } = datos;
  // Lo que en esta captura no se ve se explica igual, sin número.
  const explicadas = senas.map((texto, i) => ({ texto, pin: pines[i] })).filter((s) => s.texto);
  const numeradas = explicadas.filter((s) => s.pin);
  const sueltas = explicadas.filter((s) => !s.pin);
  const foto = (
    <>
      <img src={rutaDe(modo, toma, variante)} width={w} height={h} loading="lazy" decoding="async" alt={`Captura de pantalla: ${titulo}`} />
      {numeradas.map(({ pin: [x, y] }, i) => (
        <span key={i} aria-hidden="true" className={`gu-pin ${activa === i ? 'esta-activo' : ''}`} style={{ left: `${x}%`, top: `${y}%` }}>
          {i + 1}
        </span>
      ))}
    </>
  );
  return (
    <figure className="gu-captura">
      <button type="button" className="gu-foto" style={{ maxWidth: w }} onClick={() => setAmpliada(true)} aria-label={`Ampliar la captura: ${titulo}`}>
        {foto}
      </button>
      {(pie || explicadas.length > 0) && (
        <figcaption>
          {pie && (
            <p>
              <Texto>{pie}</Texto>
            </p>
          )}
          {numeradas.length > 0 && (
            <ol className="gu-senas">
              {numeradas.map((s, i) => (
                <li key={i} onPointerEnter={() => setActiva(i)} onPointerLeave={() => setActiva(null)}>
                  <span className="gu-numero" aria-hidden="true">
                    {i + 1}
                  </span>
                  <span>
                    <Texto>{s.texto}</Texto>
                  </span>
                </li>
              ))}
            </ol>
          )}
          {sueltas.length > 0 && (
            <ul className="gu-senas">
              {sueltas.map((s) => (
                <li key={s.texto}>
                  <span className="gu-numero es-suelta" aria-hidden="true" />
                  <span>
                    <Texto>{s.texto}</Texto>
                  </span>
                </li>
              ))}
            </ul>
          )}
        </figcaption>
      )}
      {ampliada && (
        <Ventana titulo={titulo} onCerrar={() => setAmpliada(false)} className="gu-ampliada">
          <div className="gu-foto" style={{ '--ancho': w }}>
            {foto}
          </div>
        </Ventana>
      )}
    </figure>
  );
}

function Parte({ modo, parte }) {
  const { titulo, textos = [], lista, toma, senas, pie, leyenda, ejemplo } = parte;
  return (
    <section>
      <h2>{titulo}</h2>
      {textos.map((t) => (
        <p key={t}>
          <Texto>{t}</Texto>
        </p>
      ))}
      {lista && (
        <ul>
          {lista.map((t) => (
            <li key={t}>
              <Texto>{t}</Texto>
            </li>
          ))}
        </ul>
      )}
      {toma && <Captura modo={modo} toma={toma} titulo={titulo} senas={senas} pie={pie} />}
      {leyenda && <Leyenda {...leyenda} />}
      {ejemplo && (
        <aside className="gu-ejemplo">
          <h3>Ejemplo</h3>
          <p>
            <Texto>{ejemplo}</Texto>
          </p>
        </aside>
      )}
    </section>
  );
}

// Página de un capítulo, con el botón que lleva a esa parte de la web.
function Capitulo({ modo, capitulo, antes, despues, onAbrir, accion }) {
  const titulo = useRef(null);
  useEffect(() => titulo.current?.focus({ preventScroll: true }), [capitulo.clave]);
  return (
    <article className="nm-hoja">
      <div className="gu-texto">
        <h1 ref={titulo} tabIndex={-1}>
          {capitulo.titulo}
        </h1>
        <p className="gu-entradilla">{capitulo.resumen}</p>
        {capitulo.partes.map((p) => (
          <Parte key={p.titulo} modo={modo} parte={p} />
        ))}
      </div>
      {accion}
      <nav className="nm-pasar" aria-label="Más capítulos">
        {antes && (
          <button type="button" className="pz-btn" onClick={() => onAbrir(antes.clave)}>
            <ChevronLeft aria-hidden="true" /> {antes.titulo}
          </button>
        )}
        {despues && (
          <button type="button" className="pz-btn" onClick={() => onAbrir(despues.clave)}>
            {despues.titulo} <ChevronRight aria-hidden="true" />
          </button>
        )}
      </nav>
    </article>
  );
}

function Portada({ modo, grupos, onAbrir }) {
  return grupos.map((g) => (
    <section key={g.titulo} className="gu-grupo">
      <h2>{g.titulo}</h2>
      <ul>
        {g.capitulos.map((c) => (
          <li key={c.clave}>
            <button type="button" className="gu-tarjeta" onClick={() => onAbrir(c.clave)}>
              <img src={rutaDe(modo, c.foto, 'e')} alt="" loading="lazy" decoding="async" />
              <b>{c.titulo}</b>
              <span>{c.resumen}</span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  ));
}

// Guía de uso, en todos los modos. Sin cuenta también se puede leer (`onEntrar`): ahí
// no hay secciones a las que ir, solo la invitación a entrar.
export default function Guia({ onIr, onEntrar }) {
  const { sistema } = useSistema();
  const { abrir: abrirAjustes } = useAjustes();
  const [copiado, copiar] = useCopiar();
  const [clave, setClave] = useState(() => capituloAbierto(sistema));
  const [indiceAbierto, setIndiceAbierto] = useState(false);
  const grupos = useMemo(() => gruposDeGuia(sistema), [sistema]);
  const capitulos = useMemo(() => grupos.flatMap((g) => g.capitulos), [grupos]);
  const orden = capitulos.findIndex((c) => c.clave === clave);
  const actual = capitulos[orden];

  useEffect(() => {
    marcarGuiaVista();
  }, []);

  const abrir = (cual) => {
    recordarCapitulo(sistema, cual);
    setClave(cual);
    setIndiceAbierto(false);
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const accion = onEntrar ? (
    <button type="button" className="pz-btn es-fuerte gu-ir" onClick={onEntrar}>
      <LogIn aria-hidden="true" /> Entrar y probarlo
    </button>
  ) : (
    actual?.ir && (
      <button type="button" className="pz-btn es-fuerte gu-ir" onClick={() => (actual.ir.ajustes ? abrirAjustes() : onIr(actual.ir.vista))}>
        {actual.ir.texto} <ArrowRight aria-hidden="true" />
      </button>
    )
  );
  const compartir = (
    <button type="button" className="pz-btn" onClick={() => copiar(enlaceGuia(sistema, actual?.clave))}>
      {copiado ? <Check aria-hidden="true" /> : <Link2 aria-hidden="true" />} {copiado ? 'Copiado' : 'Copiar enlace'}
    </button>
  );

  return (
    <>
      {onEntrar && (
        <header className="gu-barra">
          <LogoSistema />
          <button type="button" className="pz-btn es-fuerte" onClick={onEntrar}>
            <LogIn aria-hidden="true" /> Entrar
          </button>
        </header>
      )}
      <div className="nm gu">
        {actual ? (
          <div className="nm-cuerpo">
            <nav className={`nm-indice ${indiceAbierto ? '' : 'esta-cerrado'}`} aria-label="Capítulos de la guía">
              <button type="button" className="pz-btn" aria-expanded={indiceAbierto} onClick={() => setIndiceAbierto((v) => !v)}>
                {actual.titulo} <ChevronDown aria-hidden="true" />
              </button>
              <div className="nm-capitulos">
                <button type="button" onClick={() => abrir(null)}>
                  Toda la guía <LayoutGrid aria-hidden="true" />
                </button>
                {grupos.map((g) => (
                  <div key={g.titulo} className="gu-capitulos">
                    <h2>{g.titulo}</h2>
                    <ul>
                      {g.capitulos.map((c) => (
                        <li key={c.clave}>
                          <button type="button" aria-current={c === actual ? 'page' : undefined} onClick={() => abrir(c.clave)}>
                            {c.titulo}
                          </button>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </nav>
            <Capitulo
              key={actual.clave}
              modo={sistema}
              capitulo={actual}
              antes={capitulos[orden - 1]}
              despues={capitulos[orden + 1]}
              onAbrir={abrir}
              accion={
                <div className="gu-acciones">
                  {accion}
                  {compartir}
                </div>
              }
            />
          </div>
        ) : (
          <>
            <header className="nm-cabecera">
              <div>
                <h1>Guía</h1>
                <p>Todo lo que puedes hacer aquí, explicado con imágenes y ejemplos. Empieza por el principio o ve directamente a lo que te interese.</p>
              </div>
              {compartir}
            </header>
            <Portada modo={sistema} grupos={grupos} onAbrir={abrir} />
          </>
        )}
      </div>
    </>
  );
}
