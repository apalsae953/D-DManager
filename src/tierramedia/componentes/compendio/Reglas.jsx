import { CONDICIONES_INFO } from '../../../datos/condiciones.js';
import { ACTITUDES, CAMINOS_SOMBRA, OJO, ORIGENES_SOMBRA, PAPELES_VIAJE, PATRONOS, PETICIONES, PX_CONCILIO, PX_VIAJE, RECUPERACION_FASE, REGLAS_PROPIAS, REGLAS_SOMBRA, SUCESOS_VIAJE, TAREAS_COMUNIDAD, TERRENOS, TIERRAS_VIAJE, USOS_CONCILIO, USOS_PRESENTACION } from '../../../datos/tierramedia/aventura.js';
import { nombreHabilidad, NOMBRE_CARACTERISTICA_TM } from '../../../datos/tierramedia/habilidades.js';
import { DIRIGIR, ESTRELLA, EXITO_MAGICO, VARIANTES } from '../../../datos/tierramedia/mundo.js';
import { CD_RUTA } from '../../motor/aventura.js';
import { DetallePatrono } from '../mesa/FaseComunidad.jsx';
import { Cabecera, Chip, Desplegable, Original, Pagina, Placa, TituloConSenda } from '../ui.jsx';

export const INDICE = [['reglas-cambia', 'Lo que cambia'], ['reglas-magico', 'Éxitos mágicos'], ['reglas-sombra', 'La Sombra'], ['reglas-viaje', 'El viaje'], ['reglas-concilio', 'El concilio'], ['reglas-comunidad', 'La Comunidad'], ['reglas-ojo', 'El Ojo'], ['reglas-variantes', 'Variantes'], ['reglas-condiciones', 'Condiciones'], ['reglas-dirigir', 'Para quien dirige']];

export function Reglas() {
  return (
    <Pagina>
      <Cabecera seccion="reglas" titulo="Reglas" />
      <nav className="tm-marcas" aria-label="Apartados">
        {INDICE.map(([id, etiqueta]) => <button key={id} type="button" className="tm-marca-opcion" onClick={() => document.getElementById(id)?.scrollIntoView({ block: 'start', behavior: 'smooth' })}>{etiqueta}</button>)}
      </nav>

      <TituloConSenda id="reglas-cambia">Lo que cambia respecto a 5e</TituloConSenda>
      <div className="tm-rejilla">
        {REGLAS_PROPIAS.map(([etiqueta, nombre, texto]) => <Placa key={nombre} as="article"><h3>{etiqueta}</h3><Original>{nombre}</Original><p className="mt-2">{texto}</p></Placa>)}
      </div>

      <TituloConSenda id="reglas-magico">Hasta dónde llega un éxito mágico</TituloConSenda>
      <Placa>
        <p className="tm-nota mb-3">Ejemplos para hacerse una idea. Lo que sale, lo cuenta quien dirige.</p>
        <dl className="tm-dos-columnas">{EXITO_MAGICO.map(([h, x]) => <div key={h}><dt className="tm-rotulo">{h}</dt><dd>{x}</dd></div>)}</dl>
      </Placa>

      <TituloConSenda id="reglas-sombra">La Sombra</TituloConSenda>
      <div className="tm-dos">
        <Placa titulo="Cómo funciona"><dl className="grid gap-3">{REGLAS_SOMBRA.map(([t, x]) => <div key={t}><dt className="tm-rotulo">{t}</dt><dd>{x}</dd></div>)}</dl></Placa>
        <Placa titulo="De dónde viene">
          {ORIGENES_SOMBRA.map((o) => (
            <Desplegable key={o.clave} titulo={o.etiqueta} original={o.nombre} extra={<Chip>{o.salvacion ? `Salva ${NOMBRE_CARACTERISTICA_TM[o.salvacion]}` : 'No se resiste'}</Chip>}>
              {o.puntos.length > 0 && <ul className="grid gap-1">{o.puntos.map(([n, x]) => <li key={x}><b>{n}</b>: {x}</li>)}</ul>}
              {o.nota && <p className="tm-nota mt-2">{o.nota}</p>}
            </Desplegable>
          ))}
        </Placa>
      </div>
      <h3 className="mb-2 mt-5 text-xl">Los caminos de la Sombra</h3>
      <div className="tm-rejilla">
        {Object.entries(CAMINOS_SOMBRA).map(([c, x]) => <Placa key={c} as="article"><h3>{x.etiqueta}</h3><Original>{x.nombre}</Original><p className="mt-2">{x.texto}</p><dl className="mt-3 grid gap-2">{x.defectos.map(([d, original, que]) => <div key={original}><dt className="tm-rotulo">{d} <Original>{original}</Original></dt><dd>{que}</dd></div>)}</dl></Placa>)}
      </div>

      <TituloConSenda id="reglas-viaje">El viaje</TituloConSenda>
      <div className="tm-dos">
        <Placa titulo="Paso a paso">
          <ol className="tm-diario">
            <li>Repartíos los papeles: una sola guía, y los demás, quien haga falta. Quien lleve varios tira con −5.</li>
            <li>La guía tira Viajar contra CD {CD_RUTA}: si falla avanzáis 2 hexágonos (1 si falla por 5 o más); si acierta, 3 (4 si acierta por 5 o más).</li>
            <li>Si aún no habéis llegado, pasa algo. Un d3 dice a quién le toca y un d20, qué.</li>
            <li>Se repite hasta llegar. Entonces, salvación de Constitución contra CD 10 más la fatiga.</li>
          </ol>
          <p className="tm-nota mt-3">La CD de un suceso es 10 por un camino, 15 en campo abierto y 20 en terreno difícil, y vale también para sus salvaciones; en otoño y en invierno, todo eso va con desventaja. Cruzar un hexágono lleva 1 día, o 2 si es difícil. A marcha forzada se dobla la velocidad, pero cada día se salva Constitución, CD 15, o se gana un nivel de agotamiento.</p>
        </Placa>
        <Placa titulo="Papeles">
          {PAPELES_VIAJE.map((p) => <p key={p.clave} className="mb-2"><b>{p.etiqueta}</b>, {nombreHabilidad(p.habilidad)}. {p.texto} <Original>{p.nombre}</Original></p>)}
        </Placa>
        <Placa titulo="Sucesos">
          {SUCESOS_VIAJE.map((s, i) => (
            <Desplegable key={s.clave} titulo={`${(SUCESOS_VIAJE[i - 1]?.hasta || 0) + 1 === s.hasta ? s.hasta : `${(SUCESOS_VIAJE[i - 1]?.hasta || 0) + 1} a ${s.hasta}`}. ${s.etiqueta}`} original={s.nombre} extra={s.fatiga > 0 && <Chip tono="brasa">Fatiga +{s.fatiga}</Chip>}>
              <p><b>Si falla.</b> {s.falla}</p><p><b>Si acierta.</b> {s.supera}</p>
            </Desplegable>
          ))}
        </Placa>
        <Placa titulo="Experiencia por hexágono">
          <p className="tm-nota mb-2">Se suma todo el camino y se reparte entre los héroes. Solo si hubo riesgo o prisa.</p>
          <table className="tm-tabla">
            <thead><tr><th>Terreno</th>{TIERRAS_VIAJE.map((t) => <th key={t.clave}>{t.etiqueta.replace('Tierra ', '')}</th>)}</tr></thead>
            <tbody>{TERRENOS.map((t) => <tr key={t.clave}><td>{t.etiqueta} (CD {t.cd})</td>{TIERRAS_VIAJE.map((x) => <td key={x.clave}>{PX_VIAJE[t.clave][x.clave]}</td>)}</tr>)}</tbody>
          </table>
        </Placa>
      </div>

      <TituloConSenda id="reglas-concilio">El concilio</TituloConSenda>
      <Placa>
        <p>Primero alguien os presenta con Carisma, CD 15: acertar deja repetir una tirada, y por 5 o más, dos; fallar por 5 o más da desventaja a todo lo que venga. Después hay que juntar éxitos, según lo que pidáis. Si lo que decís toca algo que les importa, la tirada va con ventaja.</p>
        <p className="mt-2">Un fallo que no se repita acaba el concilio: os vais sin nada o, si quien dirige lo acepta, lo conseguís a un precio más alto. Fallar por 10 o más, o por 5 si la petición es escandalosa, es un desastre.</p>
        <div className="tm-dos mt-4">
          <dl className="grid content-start gap-2">{PETICIONES.map((p) => <div key={p.clave}><dt className="tm-rotulo">{p.etiqueta}, {p.exitos} {p.exitos === 1 ? 'éxito' : 'éxitos'} <Original>{p.nombre}</Original></dt><dd>{p.texto}</dd></div>)}</dl>
          <dl className="grid content-start gap-2">{ACTITUDES.map((a) => <div key={a.clave}><dt className="tm-rotulo">{a.etiqueta}, CD {a.cd} <Original>{a.nombre}</Original></dt><dd>{a.texto}</dd></div>)}</dl>
        </div>
        <div className="mt-4">
          <Desplegable titulo="Para qué sirve cada habilidad">
            <div className="tm-dos">
              {[['Al presentarse', USOS_PRESENTACION], ['Al hablar', USOS_CONCILIO]].map(([cuando, usos]) => <div key={cuando}><h3 className="mb-2 text-xl">{cuando}</h3><dl className="grid gap-2">{Object.entries(usos).map(([h, x]) => <div key={h}><dt className="tm-rotulo">{nombreHabilidad(h)}</dt><dd>{x}</dd></div>)}</dl></div>)}
            </div>
          </Desplegable>
        </div>
        <table className="tm-tabla mt-3">
          <thead><tr><th>Actitud</th>{PETICIONES.map((p) => <th key={p.clave}>{p.etiqueta}</th>)}</tr></thead>
          <caption className="tm-nota mb-2 text-left">Entre paréntesis, si es un éxito con pesar.</caption>
          <tbody>{ACTITUDES.map((a) => <tr key={a.clave}><td>{a.etiqueta} (CD {a.cd})</td>{PETICIONES.map((p) => <td key={p.clave}>{PX_CONCILIO[a.clave][p.clave][0]} ({PX_CONCILIO[a.clave][p.clave][1]}) PX</td>)}</tr>)}</tbody>
        </table>
      </Placa>

      <TituloConSenda id="reglas-comunidad">La fase de Comunidad</TituloConSenda>
      <div className="tm-dos">
        <Placa titulo="Qué se puede hacer">{TAREAS_COMUNIDAD.map((t) => <Desplegable key={t.clave} titulo={t.etiqueta} original={t.nombre} extra={t.yule && <Chip tono="luna">Yule</Chip>}><p>{t.texto}</p>{t.gratis && <p className="tm-nota">Gratis con {t.gratis}.</p>}</Desplegable>)}</Placa>
        <div className="tm-pila">
          <Placa titulo="Patronos">{PATRONOS.map((p) => <Desplegable key={p.clave} titulo={p.etiqueta} original={p.nombre} extra={p.comunidad > 0 && <Chip tono="oro">+{p.comunidad}</Chip>}><DetallePatrono patrono={p} /></Desplegable>)}</Placa>
          <Placa titulo="Sombra que se va"><ul className="grid gap-1">{RECUPERACION_FASE.map(([n, x]) => <li key={n}><b>{n}</b>: {x}</li>)}</ul></Placa>
        </div>
      </div>

      <TituloConSenda id="reglas-ojo">El Ojo</TituloConSenda>
      <Placa>
        <p>Regla opcional. La atención del Enemigo sube cuando os hacéis notar; al llegar al límite, pasa algo y vuelve a empezar.</p>
        <p className="tm-fila mt-3">{TIERRAS_VIAJE.map((t) => <Chip key={t.clave}>{t.etiqueta}: {OJO.umbrales[t.clave]}</Chip>)}</p>
        <ul className="tm-nota mt-3 grid gap-1">{OJO.modificadores.map(([c, x, n]) => <li key={c}>{x}: {n > 0 ? '+' : '−'}{Math.abs(n)} al límite</li>)}{OJO.subidas.map(([q, n]) => <li key={q}>{q}: sube {n}</li>)}</ul>
        <div className="mt-4"><Desplegable titulo="Ejemplos de episodios" original="Revelation Episodes" ><ol className="grid gap-2">{OJO.episodios.map(([t, original, x]) => <li key={original}><b>{t}.</b> {x} {original !== t && <Original>{original}</Original>}</li>)}</ol></Desplegable></div>
      </Placa>

      <TituloConSenda id="reglas-variantes">Variantes y casos raros</TituloConSenda>
      <div className="tm-rejilla">
        {VARIANTES.map(([etiqueta, nombre, texto, pagina]) => <Placa key={nombre} as="article"><h3>{etiqueta}</h3><Original>{nombre}, p. {pagina}</Original><p className="mt-2">{texto}</p></Placa>)}
      </div>

      <TituloConSenda id="reglas-condiciones">Condiciones</TituloConSenda>
      <Placa>{Object.entries(CONDICIONES_INFO).map(([n, i]) => <Desplegable key={n} titulo={n}><p>{i.texto}</p></Desplegable>)}</Placa>

      <TituloConSenda id="reglas-dirigir">Para quien dirige</TituloConSenda>
      <div className="tm-dos">
        {DIRIGIR.map((d) => (
          <Placa key={d.clave} titulo={d.etiqueta}>
            <Original>{d.nombre}, p. {d.pagina}</Original>
            <dl className="mt-2 grid gap-2">{d.puntos.map(([t, x]) => <div key={t}><dt className="tm-rotulo">{t}</dt><dd>{x}</dd></div>)}</dl>
          </Placa>
        ))}
        <Placa titulo={ESTRELLA.etiqueta}>
          <Original>{ESTRELLA.nombre}, p. {ESTRELLA.pagina}</Original>
          <p className="mt-2">{ESTRELLA.texto}</p>
          <Desplegable titulo="Sitio por sitio" extra={<Chip tono="brasa">Destripa la aventura</Chip>}>
            <ol className="tm-diario">{ESTRELLA.pasos.map(([t, x, p]) => <li key={t}><b>{t}.</b> {x} <Original>p. {p}</Original></li>)}</ol>
          </Desplegable>
        </Placa>
      </div>

      <div className="tm-legal">
        <p>Herramienta hecha por aficionados, sin ánimo de lucro y sin relación con sus dueños. Las cifras salen de «The Lord of the Rings Roleplaying» para 5e, de Free League Publishing y Sophisticated Games; aquí van con palabras propias y no sustituyen al libro. No son del libro, y así se dice en cada sitio, los héroes ya hechos, tres de las campañas de muestra ni los generadores de pueblos, posadas y ruinas. La Tierra Media, sus personajes y sus lugares son marcas de Middle-earth Enterprises.</p>
      </div>
    </Pagina>
  );
}
