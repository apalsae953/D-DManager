import { useState } from 'react';
import { Flag, Footprints, Map, Mountain, Route, Tent, TriangleAlert } from 'lucide-react';
import { useAvisos } from '../../../contexto/ContextoAvisos.jsx';
import { useDados } from '../../../contexto/ContextoDados.jsx';
import { ESTACIONES, ideasDeSuceso, PAPELES_VIAJE, SUCESOS_VIAJE, TERRENOS, TIERRAS_VIAJE } from '../../../datos/tierramedia/aventura.js';
import { uno } from '../../../dominio/heroes.js';
import { combinarModos } from '../../../motor/dados.js';
import { agotamientoAlLlegar, avanzar, CD_RUTA, cdDeFatiga, entrarEnZona, frioDeViaje, porCabeza, quedanHexagonos, resolverSuceso, VIAJE_NUEVO } from '../../motor/aventura.js';
import { tieneVirtud } from '../../motor/heroe.js';
import { Pieza3D } from '../../../piezas3d/Pieza3D.jsx';
import { Aviso, Campo, Chip, Contador, Marcas, Original, Placa, Vacio } from '../ui.jsx';
import { ElegirHeroe, Tirada } from './Tirada.jsx';

const papel = (clave) => PAPELES_VIAJE.find((p) => p.clave === clave);
const sucesoPorClave = (clave) => SUCESOS_VIAJE.find((s) => s.clave === clave);
const cuantos = (n, uno1, varios) => `${n} ${n === 1 ? uno1 : varios}`;

// Quien lleva dos papeles va peor en los dos, salvo quien sabe andar por lo salvaje.
function castigoPorPapeles(viaje, quien) {
  if (!quien) return 0;
  const lleva = Object.values(viaje.papeles || {}).filter((id) => id === quien.heroe.id).length;
  return lleva > 1 && !tieneVirtud(quien.heroe, 'sendas-salvajes') ? -5 : 0;
}

// El viaje de la compañía. Lo prepara y lo lleva quien dirige; los jugadores ven por
// dónde van. `gente`: [{ heroe, derivado }].
export function Viaje({ viaje, gente, cambiar }) {
  const { confirmar } = useAvisos();
  if (!viaje) return <Preparar gente={gente} alSalir={(nuevo) => cambiar({ viaje: nuevo })} />;
  const poner = (nuevo) => cambiar({ viaje: nuevo });
  const abandonar = async () => {
    if (await confirmar({ titulo: '¿Dejar este viaje?', mensaje: 'Se borra el rastro y el diario. Los héroes no pierden nada.', textoConfirmar: 'Dejarlo' })) poner(null);
  };
  return (
    <div className="tm-dos es-viaje">
      <div className="tm-pila">
        <Rastro viaje={viaje} cuantosSois={gente.length} />
        {viaje.estado === 'llegada' ? <Llegada viaje={viaje} gente={gente} onTerminar={() => poner(null)} /> : viaje.pendiente ? <Suceso viaje={viaje} gente={gente} onCambiar={poner} /> : <Ruta viaje={viaje} gente={gente} onCambiar={poner} />}
      </div>
      <div className="tm-pila">
        <Placa titulo="Quién hace qué">
          <Papeles viaje={viaje} gente={gente} onCambiar={(papeles) => poner({ ...viaje, papeles })} />
        </Placa>
        <Placa titulo="El tramo que viene" acciones={<button type="button" className="pz-btn" onClick={abandonar}>Dejar el viaje</button>}>
          <Tramo viaje={viaje} onCambiar={poner} />
          {viaje.estado === 'camino' && !viaje.pendiente && <ZonaPeligrosa onEntrar={(grado) => poner(entrarEnZona(viaje, grado))} />}
        </Placa>
      </div>
    </div>
  );
}

function Tramo({ viaje, onCambiar }) {
  return (
    <div className="tm-pila">
      <Campo etiqueta="Tierra">
        <select className="pz-campo" value={viaje.tierra} onChange={(e) => onCambiar({ ...viaje, tierra: e.target.value })}>
          {TIERRAS_VIAJE.map((t) => <option key={t.clave} value={t.clave}>{t.etiqueta}</option>)}
        </select>
      </Campo>
      <p className="tm-nota">{TIERRAS_VIAJE.find((t) => t.clave === viaje.tierra)?.texto}</p>
      <Campo etiqueta="Terreno">
        <select className="pz-campo" value={viaje.terreno} onChange={(e) => onCambiar({ ...viaje, terreno: e.target.value })}>
          {TERRENOS.map((t) => <option key={t.clave} value={t.clave}>{`${t.etiqueta} (CD ${t.cd})`}</option>)}
        </select>
      </Campo>
    </div>
  );
}

// Un pantano, un paso de montaña… Lo decide quien dirige mirando el mapa.
function ZonaPeligrosa({ onEntrar }) {
  const [grado, setGrado] = useState(2);
  return (
    <div className="mt-4">
      <span className="tm-rotulo">Zona peligrosa</span>
      <p className="tm-nota">Os para al entrar: hay que resolver tantos sucesos como su grado antes de salir. Cuenta como otros tantos hexágonos.</p>
      <div className="tm-fila mt-2">
        <Contador etiqueta="Grado de peligro" valor={grado} minimo={1} maximo={6} onCambiar={setGrado} />
        <button type="button" className="pz-btn" onClick={() => onEntrar(grado)}><TriangleAlert aria-hidden="true" /> Entrar</button>
      </div>
    </div>
  );
}

function Papeles({ viaje, gente, onCambiar }) {
  return (
    <div className="tm-pila">
      {PAPELES_VIAJE.map((p) => (
        <Campo key={p.clave} etiqueta={p.etiqueta} ayuda={p.texto}>
          <ElegirHeroe gente={gente} valor={viaje.papeles?.[p.clave]} etiqueta={p.etiqueta} onCambiar={(id) => onCambiar({ ...viaje.papeles, [p.clave]: id })} />
        </Campo>
      ))}
      <p className="tm-nota">La guía es una sola; los demás papeles puede llevarlos más de una persona. Quien lleva varios tira con −5, también en su Percepción pasiva.</p>
    </div>
  );
}

// Cada papel, a quien mejor se le dé de entre los que menos llevan: así nadie carga
// con dos si hay gente de sobra.
function repartir(gente) {
  const cuantos = {};
  return Object.fromEntries(
    PAPELES_VIAJE.map((p) => {
      const [mejor] = [...gente].sort((a, b) => (cuantos[a.heroe.id] || 0) - (cuantos[b.heroe.id] || 0) || b.derivado.habilidades[p.habilidad].valor - a.derivado.habilidades[p.habilidad].valor);
      if (mejor) cuantos[mejor.heroe.id] = (cuantos[mejor.heroe.id] || 0) + 1;
      return [p.clave, mejor?.heroe.id || null];
    }),
  );
}

function Preparar({ gente, alSalir }) {
  const [viaje, setViaje] = useState(() => ({
    ...VIAJE_NUEVO,
    papeles: repartir(gente),
    velocidad: Math.min(30, ...gente.map((g) => g.derivado.velocidad)),
  }));
  const poner = (campo, valor) => setViaje((v) => ({ ...v, [campo]: valor }));
  return (
    <Placa titulo="Preparar un viaje">
      <Pieza3D escena="brujula" orden={{ que: 'rumbo', datos: { vuelta: viaje.total / 20 }, vez: viaje.total }} />
      <div className="tm-campos">
        <Campo etiqueta="¿A dónde vais?">
          <input className="pz-campo" value={viaje.destino} onChange={(e) => poner('destino', e.target.value)} maxLength={80} placeholder="La última casa habitada" />
        </Campo>
        <Campo etiqueta="Estación" ayuda="En otoño y en invierno, los sucesos del camino y sus salvaciones van con desventaja.">
          <select className="pz-campo" value={viaje.estacion} onChange={(e) => poner('estacion', e.target.value)}>
            {ESTACIONES.map(([clave, etiqueta]) => <option key={clave} value={clave}>{etiqueta}</option>)}
          </select>
        </Campo>
        <div className="tm-campo">
          <span>Hexágonos</span>
          <Contador etiqueta="Hexágonos de camino" valor={viaje.total} minimo={1} maximo={20} onCambiar={(n) => poner('total', n)} />
          <small>Más de 20 es más de un viaje: parte el camino en etapas.</small>
        </div>
        <Campo etiqueta="Velocidad, en pies" ayuda="La de quien vaya más lento. Con 50 o más se cruzan dos hexágonos al día y con 70 o más, tres. Por terreno difícil no se puede ir a caballo.">
          <input className="pz-campo" type="number" inputMode="numeric" min={5} max={120} step={5} value={viaje.velocidad} onChange={(e) => poner('velocidad', Math.max(5, Number(e.target.value) || 30))} />
        </Campo>
      </div>
      <h3 className="mt-5 text-xl">Quién hace qué</h3>
      <div className="mt-2"><Papeles viaje={viaje} gente={gente} onCambiar={(papeles) => poner('papeles', papeles)} /></div>
      <h3 className="mt-5 text-xl">Por dónde empieza</h3>
      <div className="mt-2"><Tramo viaje={viaje} onCambiar={setViaje} /></div>
      <div className="tm-acciones mt-5">
        <button type="button" className="pz-btn es-fuerte" onClick={() => alSalir({ ...viaje, destino: viaje.destino.trim() || 'Más allá' })}>
          <Footprints aria-hidden="true" /> Salir de viaje
        </button>
      </div>
      {!gente.length && <p className="tm-nota mt-3">Aún no hay héroes en la campaña: puedes viajar igual y escribir los resultados a mano.</p>}
    </Placa>
  );
}

// Un hexágono por cada paso del mapa; en brasa, donde pasó algo.
export function Rastro({ viaje, cuantosSois = 1 }) {
  const paradas = new Set((viaje.diario || []).filter((d) => d.tipo === 'ruta' && d.hechos < viaje.total).map((d) => d.hechos));
  // La aguja va del punto de salida al de llegada; un suceso la sacude y en tierra oscura no
  // hay quien la calme.
  const rumbo = { vuelta: viaje.hechos / viaje.total, brusco: Boolean(viaje.pendiente), perdida: viaje.tierra === 'oscura' && viaje.estado !== 'llegada' };
  return (
    <Placa titulo={viaje.destino || 'De camino'}>
      <Pieza3D escena="brujula" orden={{ que: 'rumbo', datos: rumbo, vez: Object.values(rumbo).join() }} />
      <ol className="tm-rastro" aria-label={`${viaje.hechos} de ${viaje.total} hexágonos`}>
        {Array.from({ length: viaje.total }, (_, i) => (
          <li key={i} className={paradas.has(i + 1) ? 'es-suceso' : i < viaje.hechos ? 'es-hecho' : ''}>{i + 1}</li>
        ))}
      </ol>
      <div className="tm-fila mt-3">
        <Chip Icono={Route}>{viaje.hechos} de {viaje.total}</Chip>
        <Chip>{cuantos(viaje.dias, 'día', 'días')}</Chip>
        <Chip tono={viaje.fatiga ? 'brasa' : ''}>Fatiga {viaje.fatiga}</Chip>
        <Chip>{ESTACIONES.find(([c]) => c === viaje.estacion)?.[1]}</Chip>
        {viaje.zona && <Chip tono="brasa" Icono={TriangleAlert}>Zona peligrosa: {viaje.zona.quedan ? `${viaje.zona.quedan === 1 ? 'queda' : 'quedan'} ${cuantos(viaje.zona.quedan, 'suceso', 'sucesos')} más` : 'el último suceso'}</Chip>}
        {viaje.px > 0 && <Chip tono="oro">{porCabeza(viaje.px, cuantosSois)} PX por cabeza</Chip>}
      </div>
      <Diario viaje={viaje} />
    </Placa>
  );
}

function Diario({ viaje }) {
  if (!viaje.diario?.length) return null;
  return (
    <ol className="tm-diario mt-4">
      {[...viaje.diario].reverse().map((d, i) => {
        if (d.tipo === 'ruta') return <li key={i}>La guía saca {d.resultado}: {cuantos(d.avanza, 'hexágono', 'hexágonos')} más. {d.forzados > 0 && `Vais a marcha forzada ${cuantos(d.forzados, 'día', 'días')}: cada héroe salva Constitución, CD 15, al acabar cada uno, o gana un nivel de agotamiento.`}</li>;
        if (d.tipo === 'zona') return <li key={i}>Entráis en una zona peligrosa de grado {d.grado}.</li>;
        const s = sucesoPorClave(d.suceso);
        return (
          <li key={i} className={d.superado ? 'es-bueno' : 'es-malo'}>
            <b>{s.etiqueta}</b>, a cargo de {papel(d.papel).etiqueta.toLowerCase()}. {d.superado ? s.supera : s.falla} {d.nota}
          </li>
        );
      })}
    </ol>
  );
}

// Con un mapa, o por mar, la guía puede fiarse de sus útiles en vez de Viajar.
const CON_QUE = [['cartografo', 'Con un mapa: útiles de cartógrafo'], ['navegante', 'Por mar: instrumentos de navegante']];

function conUtiles({ derivado }, util) {
  const { herramientas, herramientasDobles } = derivado.competencias;
  if (!herramientas.includes(util)) return null;
  return derivado.modificadores.sab + derivado.bonoCompetencia.valor * (herramientasDobles.includes(util) ? 2 : 1);
}

function Ruta({ viaje, gente, onCambiar }) {
  const guia = gente.find((g) => g.heroe.id === viaje.papeles?.guia);
  const [mapas, setMapas] = useState([]);
  const [util, setUtil] = useState('');
  const utiles = guia ? CON_QUE.filter(([clave]) => conUtiles(guia, clave) !== null) : [];
  const base = guia ? (util && conUtiles(guia, util)) || guia.derivado.habilidades.viajar.valor : 0;
  return (
    <Placa titulo="Marcar la ruta">
      <p className="tm-nota">{guia ? guia.heroe.nombre : 'Quien haga de guía'} tira Viajar contra CD {CD_RUTA}. Cuanto mejor, más lejos llegáis antes de que pase algo. Quedan {quedanHexagonos(viaje)}.</p>
      <div className="mt-3"><Marcas etiqueta="Ayudas" opciones={[['mapas', 'Estudiasteis mapas: ventaja']]} elegidas={mapas} onCambiar={setMapas} /></div>
      <div className="mt-2"><Marcas etiqueta="Ritmo" opciones={[['forzada', 'Marcha forzada: el doble de velocidad']]} elegidas={viaje.forzada ? ['forzada'] : []} onCambiar={(x) => onCambiar({ ...viaje, forzada: x.length > 0 })} /></div>
      {viaje.forzada && <p className="tm-nota mt-2">Al acabar cada día, cada héroe salva Constitución, CD 15, o gana un nivel de agotamiento.</p>}
      {utiles.length > 0 && <div className="mt-2"><Marcas etiqueta="En vez de Viajar" opciones={utiles} elegidas={util ? [util] : []} onCambiar={(x) => setUtil(x.at(-1) || '')} /></div>}
      <div className="mt-3">
        <Tirada
          titulo="Marcar la ruta"
          quien={guia}
          caracteristica="sab"
          modificador={base + castigoPorPapeles(viaje, guia)}
          extras={mapas.length ? [{ modo: 'ventaja', motivo: 'Mapas antiguos' }] : []}
          onResultado={(total) => onCambiar(avanzar(viaje, total))}
        />
      </div>
    </Placa>
  );
}

function Suceso({ viaje, gente, onCambiar }) {
  const { pendiente } = viaje;
  const suceso = sucesoPorClave(pendiente.suceso);
  const quienHace = papel(pendiente.papel);
  const quien = gente.find((g) => g.heroe.id === viaje.papeles?.[pendiente.papel]);
  const ideas = ideasDeSuceso(pendiente.suceso, pendiente.papel);
  const [idea, setIdea] = useState(() => uno(ideas));
  const [ayuda, setAyuda] = useState([]);
  return (
    <div className="tm-suceso">
      <div>
        <h2 className="text-2xl">{suceso.etiqueta}</h2>
        <Original>{suceso.nombre}</Original>
      </div>
      <p className="tm-texto">{idea}</p>
      {ideas.length > 1 && <button type="button" className="tm-enlace justify-self-start !px-0" onClick={() => setIdea(uno(ideas.filter((x) => x !== idea)))}>Otra idea del manual</button>}
      <p>
        Le toca a {quien ? <b>{quien.heroe.nombre}</b> : 'quien vaya'}, de {quienHace.etiqueta.toLowerCase()}: CD {pendiente.cd}.
      </p>
      <Marcas etiqueta="Ayudas" opciones={[['ayuda', 'Le ayuda alguien del mismo papel: ventaja']]} elegidas={ayuda} onCambiar={setAyuda} />
      <Tirada
        titulo={quienHace.etiqueta}
        quien={quien}
        caracteristica="sab"
        modificador={(quien?.derivado.habilidades[quienHace.habilidad].valor || 0) + castigoPorPapeles(viaje, quien)}
        extras={[ayuda.length > 0 && { modo: 'ventaja', motivo: 'Ayuda' }, frioDeViaje(viaje) && { modo: 'desventaja', motivo: 'Mal tiempo' }]}
        onResultado={(total) => onCambiar(resolverSuceso(viaje, total >= pendiente.cd, idea))}
      />
      <dl className="tm-nota grid gap-1">
        <div><dt className="inline font-bold">Si lo supera: </dt><dd className="inline">{suceso.supera}</dd></div>
        <div><dt className="inline font-bold">Si falla: </dt><dd className="inline">{suceso.falla}</dd></div>
        {suceso.fatiga > 0 && <div>La fatiga sube {suceso.fatiga}.</div>}
        <div>Si pide una salvación, su CD también es {pendiente.cd}{frioDeViaje(viaje) && ', con desventaja por la estación'}. Lo que le pase a quien tira le pasa también a quien ayudó.</div>
      </dl>
    </div>
  );
}

// Al llegar, cada uno salva contra lo que se ha ido acumulando.
function Llegada({ viaje, gente, onTerminar }) {
  const { tirarPrueba } = useDados();
  const [salidas, setSalidas] = useState({});
  const [monturas, setMonturas] = useState({});
  const [cancion, setCancion] = useState([]);
  const cd = cdDeFatiga(viaje);
  const salvar = ({ heroe, derivado }) => {
    const pesa = derivado.carga.nivel > 0;
    const modos = [pesa && ['desventaja', 'Va cargado'], cancion.length > 0 && ['ventaja', 'Canción de camino']].filter(Boolean);
    const { total } = tirarPrueba({ titulo: `Fatiga del viaje, ${heroe.nombre}`, modificador: derivado.salvaciones.con.valor + (Number(monturas[heroe.id]) || 0), modo: combinarModos(...modos.map(([m]) => m)), motivo: modos.map(([, x]) => x).join(', ') || undefined });
    setSalidas((s) => ({ ...s, [heroe.id]: total }));
  };
  return (
    <Placa titulo="Habéis llegado">
      <p className="tm-texto">{cuantos(viaje.dias, 'día', 'días')} de camino. {viaje.fatiga ? `El viaje se cobra lo suyo: salvación de Constitución, CD ${cd}.` : 'Nadie trae fatiga que salvar.'}</p>
      {viaje.fatiga > 0 && gente.length > 0 && (
        <div className="tm-pila my-3">
          <Marcas etiqueta="Ayudas" opciones={[['cancion', 'Canción de camino: ventaja']]} elegidas={cancion} onCambiar={setCancion} />
          <p className="tm-nota">Quien haya ido montado al menos la mitad de los días suma el modificador de Constitución de su montura.</p>
        </div>
      )}
      {viaje.fatiga > 0 && gente.map((g) => {
        const total = salidas[g.heroe.id];
        const niveles = total === undefined ? null : agotamientoAlLlegar(total, cd);
        return (
          <div key={g.heroe.id} className="tm-objeto">
            <span><b>{g.heroe.nombre}</b><br />{niveles === null ? <span className="tm-nota">Aún no ha tirado</span> : niveles ? <Chip tono="sombra">{cuantos(niveles, 'nivel', 'niveles')} de agotamiento</Chip> : <Chip tono="musgo">Llega entero</Chip>}</span>
            <Contador etiqueta={`Montura de ${g.heroe.nombre}`} valor={Number(monturas[g.heroe.id]) || 0} texto={`Montura +${Number(monturas[g.heroe.id]) || 0}`} minimo={0} maximo={5} onCambiar={(n) => setMonturas((m) => ({ ...m, [g.heroe.id]: n }))} />
            <button type="button" className="pz-btn" onClick={() => salvar(g)}>{total === undefined ? 'Salvar' : `Repetir (${total})`}</button>
          </div>
        );
      })}
      {viaje.px > 0 && <Aviso Icono={Mountain}>{viaje.px} puntos de experiencia entre todos: {porCabeza(viaje.px, gente.length)} para cada héroe. Cada cual los apunta en su ficha, y también su agotamiento.</Aviso>}
      <div className="tm-acciones mt-4"><button type="button" className="pz-btn es-fuerte" onClick={onTerminar}><Tent aria-hidden="true" /> Dejar las mochilas</button></div>
    </Placa>
  );
}

// Lo que ve un jugador del viaje en curso.
export function ViajeDeJugador({ viaje, nombres, cuantosSois }) {
  if (!viaje) return <Vacio titulo="Ahora no estáis de viaje">Cuando quien dirige os ponga en marcha, aquí veréis el camino.</Vacio>;
  const s = viaje.pendiente && sucesoPorClave(viaje.pendiente.suceso);
  return (
    <div className="tm-pila">
      {s && <Aviso Icono={Map} tono="brasa"><b>Algo pasa en el camino.</b> Le toca a {nombres[viaje.papeles?.[viaje.pendiente.papel]] || 'alguien'}, de {papel(viaje.pendiente.papel).etiqueta.toLowerCase()}: tira {papel(viaje.pendiente.papel).habilidad === 'percepcion' ? 'Percepción' : papel(viaje.pendiente.papel).habilidad === 'cazar' ? 'Cazar' : 'Explorar'}.</Aviso>}
      {viaje.estado === 'llegada' && <Aviso Icono={Flag}><b>Habéis llegado.</b> {viaje.fatiga ? `Salvación de Constitución, CD ${cdDeFatiga(viaje)}.` : 'Sin fatiga.'} {viaje.px > 0 && `Apunta ${porCabeza(viaje.px, cuantosSois)} PX.`}</Aviso>}
      <Rastro viaje={viaje} cuantosSois={cuantosSois} />
      <ul className="tm-fila">
        {PAPELES_VIAJE.map((p) => <li key={p.clave}><Chip tono="oro">{p.etiqueta}: {nombres[viaje.papeles?.[p.clave]] || 'nadie'}</Chip></li>)}
      </ul>
    </div>
  );
}
