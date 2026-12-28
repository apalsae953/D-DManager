import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Check, Dices, ImagePlus } from 'lucide-react';
import { VentanaRetrato } from '../../components/comunes/VentanaRetrato.jsx';
import { useAvisos } from '../../contexto/ContextoAvisos.jsx';
import { CULTURAS, HERRAMIENTAS, NIVELES_VIDA, nombreHerramienta, obtenerCultura, RASGOS_DISTINTIVOS } from '../../datos/tierramedia/culturas.js';
import { ARMADURA_POR_CLAVE, ARMA_POR_CLAVE, OBJETOS } from '../../datos/tierramedia/equipo.js';
import { CARACTERISTICAS_TM, HABILIDAD_POR_CLAVE, NOMBRE_CARACTERISTICA_TM, nombreHabilidad, TODAS_LAS_HABILIDADES } from '../../datos/tierramedia/habilidades.js';
import { OFICIOS } from '../../datos/tierramedia/oficios.js';
import { VIRTUDES_CULTURALES } from '../../datos/tierramedia/virtudes.js';
import { ENEMIGOS_PREDILECTOS, ESTILOS, obtenerVocacion, TIERRAS_GUARDADAS, VOCACIONES } from '../../datos/tierramedia/vocaciones.js';
import { tirarCaracteristicas } from '../../dominio/heroes.js';
import { ARREGLO_ESTANDAR, COSTES_COMPRA_PUNTOS } from '../../motor/datos/tablasSRD.js';
import { ARMAS_MARCIALES, ARMAS_SENCILLAS, montarHeroe, nombreAlAzar, repartir } from '../motor/crear.js';
import { recalcularHeroe } from '../motor/heroe.js';
import { EmblemaVocacion } from './EmblemaVocacion.jsx';
import { Cabecera, Campo, Chip, conSigno, Contador, Desplegable, enLista, Marcas, Opcion, Pagina, Placa, Retrato, TituloConSenda } from './ui.jsx';
import { DetallesVirtud, eleccionInicial, virtudCompleta } from './paneles/ElegirVirtud.jsx';

const PASOS = [['cultura', 'Cultura'], ['vocacion', 'Vocación'], ['caracteristicas', 'Características'], ['saberes', 'Saberes'], ['equipo', 'Equipo'], ['quien', 'Quién eres']];
const METODOS = [['estandar', 'Los valores estándar'], ['dados', 'Tirar dados'], ['puntos', 'Repartir 27 puntos'], ['libre', 'A mano']];
const CLAVES = CARACTERISTICAS_TM.map(([c]) => c);
const PUNTOS = 27;
const PLAN_NUEVO = {
  nombre: '', cultura: 'hobbits', subcultura: '', trasfondo: '', vocacion: 'buscador', valores: repartir('buscador'), mas: [], habilidades: [], habilidadesCultura: [], herramientas: {}, herramientaTrasfondo: '',
  pericias: [], virtud: null, estilo: '', enemigos: [], tierras: [], oficios: [], equipo: [], armas: {}, edad: '', texto: '', distintivos: null, avatar: null,
  cultura_propia: { etiqueta: '', resumen: '', velocidad: 30, nivelVida: 'comun', subidas: ['', '', ''], habilidades: [], rasgos: [{ etiqueta: '', texto: '' }] },
  trasfondo_propio: null,
};
const sumar = (subidas) => subidas.filter(Boolean).reduce((t, c) => ({ ...t, [c]: (t[c] || 0) + 1 }), {});

// La cultura elegida, del manual o inventada, con la forma que espera el motor.
function culturaDelPlan(plan) {
  if (plan.cultura !== 'propia') return obtenerCultura(plan.cultura);
  const { subidas, rasgos, ...resto } = plan.cultura_propia;
  return { clave: 'propia', tamano: 'Mediano', ...resto, etiqueta: resto.etiqueta.trim() || 'Cultura propia', aumentos: sumar(subidas), idiomas: ['Oestron'], rasgos: rasgos.filter((r) => r.etiqueta.trim()).map((r, i) => ({ ...r, clave: `propio-${i}` })), trasfondos: [] };
}
const VACIO_TRASFONDO = { etiqueta: '', habilidades: [], herramientas: [], rasgos: [], texto: '' };

// Lo que hay que decidir y lo que ya viene dado, a partir del plan.
function resolver(plan) {
  const cultura = culturaDelPlan(plan);
  const vocacion = obtenerVocacion(plan.vocacion);
  const subcultura = cultura.subculturas?.find((s) => s.clave === plan.subcultura);
  const trasfondo = plan.trasfondo_propio || cultura.trasfondos.find((t) => t.clave === plan.trasfondo);
  const dadas = new Set([...(cultura.habilidades || []), ...(subcultura?.habilidades || []), ...(trasfondo?.habilidades || [])]);
  const herramientasDadas = new Set([...(cultura.herramientas || []), ...(subcultura?.herramientas || []), ...(trasfondo?.herramientas.length === 1 ? trasfondo.herramientas : [plan.herramientaTrasfondo].filter(Boolean))]);
  const grupos = [
    cultura.eligeHerramienta && { clave: 'cultura', por: 'Por tu cultura', ...cultura.eligeHerramienta },
    subcultura?.eligeHerramienta && { clave: 'linaje', por: 'Por tu linaje', ...subcultura.eligeHerramienta },
    vocacion.eligeHerramienta && { clave: 'vocacion', por: 'Por tu vocación', ...vocacion.eligeHerramienta },
  ].filter(Boolean);
  return { cultura, vocacion, subcultura, trasfondo, dadas, herramientasDadas, grupos };
}

function faltaEn(paso, plan, r) {
  const { cultura, vocacion, trasfondo, subcultura, grupos } = r;
  if (paso === 'cultura') {
    return [cultura.subculturas && !subcultura && 'el linaje', !trasfondo && 'el trasfondo', trasfondo && trasfondo.herramientas.length > 1 && !plan.trasfondo_propio && !plan.herramientaTrasfondo && 'la herramienta del trasfondo', plan.cultura === 'propia' && !plan.cultura_propia.etiqueta.trim() && 'el nombre de tu cultura'].filter(Boolean);
  }
  if (paso === 'caracteristicas') return [cultura.eleccion && plan.mas.length < cultura.eleccion && 'el punto de tu cultura'].filter(Boolean);
  if (paso === 'saberes') {
    return [
      plan.habilidades.length < vocacion.habilidades.n && 'habilidades de la vocación',
      cultura.eligeHabilidad && plan.habilidadesCultura.length < cultura.eligeHabilidad.n && 'habilidades de la cultura',
      grupos.some((g) => (plan.herramientas[g.clave] || []).length < g.n) && 'herramientas',
      vocacion.pericias.includes(1) && plan.pericias.length < 2 && 'dobles competencias',
      cultura.virtud && !(plan.virtud && virtudCompleta(VIRTUDES_CULTURALES[cultura.clave].find((v) => v.clave === plan.virtud.clave), plan.virtud.eleccion)) && 'una virtud',
      vocacion.nivelEstilo === 1 && !plan.estilo && 'un estilo de combate',
      vocacion.enemigos && !plan.enemigos.length && 'un enemigo predilecto',
      vocacion.tierras && plan.tierras.length < vocacion.tierras[1] && 'tierras guardadas',
      vocacion.espacios && !plan.oficios.length && 'un oficio',
    ].filter(Boolean);
  }
  if (paso === 'quien') return [!plan.nombre.trim() && 'un nombre'].filter(Boolean);
  return [];
}

// El plan que entiende `montarHeroe`.
const paraMontar = (plan, r) => ({
  ...plan,
  cultura_propia: plan.cultura === 'propia' ? r.cultura : null,
  herramientas: Object.values(plan.herramientas).flat(),
  oficios: plan.oficios.map((clave) => ({ clave })),
  armas: Object.fromEntries(Object.entries(plan.armas).filter(([, v]) => v)),
  distintivos: plan.distintivos || undefined,
});

export function CreadorHeroe({ alGuardar, alCancelar, campanaActual }) {
  const { avisar, confirmar } = useAvisos();
  const [plan, setPlan] = useState(PLAN_NUEVO);
  const [paso, setPaso] = useState(0);
  const [visto, setVisto] = useState(0);
  const [guardando, setGuardando] = useState(false);
  const [retrato, setRetrato] = useState(false);
  const r = useMemo(() => resolver(plan), [plan]);
  const heroe = useMemo(() => montarHeroe(paraMontar(plan, r), (() => { let n = 0; return () => `vista-${(n += 1)}`; })()), [plan, r]);
  const derivado = useMemo(() => recalcularHeroe(heroe), [heroe]);
  const [clave] = PASOS[paso];
  const falta = faltaEn(clave, plan, r);
  const cambiar = (cambios) => setPlan((p) => ({ ...p, ...(typeof cambios === 'function' ? cambios(p) : cambios) }));

  const primera = useRef(true);
  useEffect(() => {
    if (primera.current) primera.current = false;
    else window.scrollTo(0, 0);
    setVisto((v) => Math.max(v, paso));
  }, [paso]);

  const cancelar = async () => {
    if (plan === PLAN_NUEVO || (await confirmar({ titulo: '¿Dejarlo aquí?', mensaje: 'Se pierde lo que has elegido para este héroe.', textoConfirmar: 'Salir', textoCancelar: 'Seguir creando' }))) alCancelar();
  };
  const terminar = async () => {
    const pendiente = PASOS.map(([c, etiqueta], i) => [i, etiqueta, faltaEn(c, plan, r)]).find(([, , f]) => f.length);
    if (pendiente?.[1] === 'Quién eres') return avisar.aviso('Ponle un nombre para que la mesa sepa cómo llamarlo.', { titulo: 'Falta el nombre' });
    if (pendiente && !(await confirmar({ titulo: 'Quedan cosas por elegir', mensaje: `En «${pendiente[1]}» falta: ${pendiente[2].join(', ')}. Puedes dejarlo para después: la ficha te lo recordará.`, textoConfirmar: 'Crear así', textoCancelar: 'Volver a mirarlo', peligro: false }))) {
      setPaso(pendiente[0]);
      return undefined;
    }
    setGuardando(true);
    await alGuardar({ ...montarHeroe(paraMontar(plan, r)), avatar: plan.avatar, avatar_foco: plan.avatar_foco || null, avatar_fecha: plan.avatar_fecha || null, partida_id: campanaActual?.id || null });
    setGuardando(false);
    return undefined;
  };

  const Paso = { cultura: PasoCultura, vocacion: PasoVocacion, caracteristicas: PasoCaracteristicas, saberes: PasoSaberes, equipo: PasoEquipo, quien: PasoQuien }[clave];
  const ultimo = paso === PASOS.length - 1;

  return (
    <Pagina>
      <Cabecera seccion="creador" titulo="Un héroe nuevo">
        <button type="button" className="pz-btn" onClick={cancelar}>Salir</button>
      </Cabecera>
      <nav className="tm-etapas" aria-label="Pasos">
        {PASOS.map(([c, etiqueta], i) => {
          const hecha = i !== paso && i <= visto && !faltaEn(c, plan, r).length;
          return (
            <button key={c} type="button" className={hecha ? 'es-hecha' : ''} aria-current={i === paso ? 'step' : undefined} onClick={() => setPaso(i)}>
              {hecha && <Check aria-hidden="true" />} {etiqueta}
            </button>
          );
        })}
      </nav>

      <div className="tm-creador">
        <div key={clave} className="tm-aparece tm-pila">
          <Paso plan={plan} r={r} cambiar={cambiar} heroe={heroe} onRetrato={() => setRetrato(true)} />
          <div className="tm-fila es-ancha mt-2">
            <button type="button" className="pz-btn" onClick={() => (paso ? setPaso(paso - 1) : cancelar())}><ArrowLeft aria-hidden="true" /> {paso ? 'Atrás' : 'Salir'}</button>
            {falta.length > 0 && <p className="tm-nota">Falta: {enLista(falta)}.</p>}
            {ultimo ? (
              <button type="button" className="pz-btn es-fuerte" onClick={terminar} disabled={guardando}><Check aria-hidden="true" /> {guardando ? 'Creando…' : 'Crear héroe'}</button>
            ) : (
              <button type="button" className="pz-btn es-fuerte" onClick={() => setPaso(paso + 1)}>Siguiente <ArrowRight aria-hidden="true" /></button>
            )}
          </div>
        </div>

        <aside className="tm-placa" aria-label="Así va quedando">
          <div className="tm-fila !flex-nowrap">
            <Retrato de={{ ...plan, nombre: plan.nombre || r.vocacion.etiqueta }} />
            <div className="min-w-0">
              <b className="texto-entero text-lg">{plan.nombre || 'Sin nombre'}</b>
              <p className="tm-nota">{[r.subcultura?.etiqueta || r.cultura.etiqueta, r.vocacion.etiqueta.toLowerCase()].join(', ')}</p>
            </div>
          </div>
          <div className="mt-3 grid grid-cols-3 gap-2 text-center">
            {[['PG', derivado.puntosVida.maximo], ['CA', derivado.claseArmadura.valor], ['Pies', derivado.velocidad]].map(([n, v]) => <span key={n} className="tm-cifra"><strong>{v}</strong><span>{n}</span></span>)}
          </div>
          <div className="mt-2 grid grid-cols-6 gap-1 text-center text-sm">
            {CLAVES.map((c) => <span key={c}><span className="tm-nota block !text-xs">{c.toUpperCase()}</span><b>{heroe.caracteristicas[c].base}</b></span>)}
          </div>
          <p className="tm-nota mt-3">{enLista(heroe.competencias_habilidad.competente.map(nombreHabilidad)) || 'Aún sin habilidades'}.</p>
        </aside>
      </div>

      {retrato && <VentanaRetrato ficha={{ ...heroe, ...plan, sistema: heroe.sistema, raza: heroe.raza, clase: heroe.clase }} onCambiar={cambiar} onCerrar={() => setRetrato(false)} />}
    </Pagina>
  );
}

// --- 1. Cultura -----------------------------------------------------------------------

const textoAumentos = (a = {}) => Object.entries(a).map(([c, n]) => `+${n} ${NOMBRE_CARACTERISTICA_TM[c]}`);

function PasoCultura({ plan, r, cambiar }) {
  // Al cambiar de cultura se olvida lo que dependía de la anterior.
  const elegir = (cultura) => cambiar({ cultura, subcultura: '', trasfondo: '', trasfondo_propio: cultura === 'propia' ? plan.trasfondo_propio || VACIO_TRASFONDO : null, herramientaTrasfondo: '', mas: [], habilidadesCultura: [], herramientas: { vocacion: plan.herramientas.vocacion || [] }, virtud: null, distintivos: null });
  const { cultura, trasfondo } = r;
  const propia = plan.cultura_propia;
  const poner = (campo, valor) => cambiar({ cultura_propia: { ...propia, [campo]: valor } });

  return (
    <>
      <div className="tm-rejilla" role="radiogroup" aria-label="Cultura">
        {CULTURAS.map((c) => (
          <Opcion key={c.clave} activa={plan.cultura === c.clave} titulo={c.etiqueta} original={c.nombre} texto={c.resumen} onClick={() => elegir(c.clave)} extra={textoAumentos(c.aumentos).map((t) => <Chip key={t}>{t}</Chip>)} />
        ))}
        <Opcion activa={plan.cultura === 'propia'} titulo="Una cultura propia" texto="Gente que no sale en el manual: beórnidas, hombres del mar o quien se os ocurra. Tú pones los números." onClick={() => elegir('propia')} />
      </div>

      {plan.cultura === 'propia' ? (
        <Placa titulo="Tu cultura">
          <div className="tm-pila">
            <div className="tm-campos">
              <Campo etiqueta="Nombre"><input className="pz-campo" value={propia.etiqueta} maxLength={60} onChange={(e) => poner('etiqueta', e.target.value)} /></Campo>
              <Campo etiqueta="Velocidad (pies)"><input className="pz-campo" type="number" min="10" max="60" step="5" value={propia.velocidad} onChange={(e) => poner('velocidad', Number(e.target.value) || 30)} /></Campo>
              <Campo etiqueta="Nivel de vida">
                <select className="pz-campo" value={propia.nivelVida} onChange={(e) => poner('nivelVida', e.target.value)}>
                  {Object.entries(NIVELES_VIDA).map(([c, n]) => <option key={c} value={c}>{n.etiqueta}</option>)}
                </select>
              </Campo>
            </div>
            <div className="tm-campos">
              {propia.subidas.map((s, i) => (
                <Campo key={i} etiqueta={`Punto ${i + 1}`}>
                  <select className="pz-campo" value={s} onChange={(e) => poner('subidas', Object.assign([...propia.subidas], { [i]: e.target.value }))}>
                    <option value="">Ninguna</option>
                    {CARACTERISTICAS_TM.map(([c, n]) => <option key={c} value={c}>{n}</option>)}
                  </select>
                </Campo>
              ))}
            </div>
            <Campo etiqueta="Cómo son"><textarea className="pz-campo" rows={2} value={propia.resumen} onChange={(e) => poner('resumen', e.target.value)} /></Campo>
            <div className="tm-campo"><span>Habilidades que enseñan (hasta 2)</span><Marcas etiqueta="Habilidades" maximo={2} opciones={TODAS_LAS_HABILIDADES.map((h) => [h, nombreHabilidad(h)])} elegidas={propia.habilidades} onCambiar={(x) => poner('habilidades', x)} /></div>
            <Campo etiqueta="Un rasgo suyo"><input className="pz-campo" value={propia.rasgos[0].etiqueta} placeholder="Nombre del rasgo" maxLength={60} onChange={(e) => poner('rasgos', [{ ...propia.rasgos[0], etiqueta: e.target.value }])} /></Campo>
            <Campo etiqueta="Qué hace el rasgo"><textarea className="pz-campo" rows={2} value={propia.rasgos[0].texto} onChange={(e) => poner('rasgos', [{ ...propia.rasgos[0], texto: e.target.value }])} /></Campo>
          </div>
        </Placa>
      ) : (
        <Placa titulo={cultura.etiqueta}>
          <p className="tm-fila mb-2">
            {[`Tamaño ${cultura.tamano.toLowerCase()}`, `${cultura.velocidad} pies`, `Nivel de vida: ${NIVELES_VIDA[cultura.nivelVida].etiqueta.toLowerCase()}`, ...cultura.idiomas].map((t) => <Chip key={t}>{t}</Chip>)}
            {cultura.virtud && <Chip tono="oro">Una virtud desde el nivel 1</Chip>}
          </p>
          {cultura.rasgos.map((x) => <Desplegable key={x.clave} titulo={x.etiqueta} original={x.nombre}><p className="tm-texto">{x.texto}</p></Desplegable>)}
        </Placa>
      )}

      {cultura.subculturas && (
        <section>
          <TituloConSenda>Linaje</TituloConSenda>
          <div className="tm-rejilla" role="radiogroup" aria-label="Linaje">
            {cultura.subculturas.map((s) => (
              <Opcion key={s.clave} activa={plan.subcultura === s.clave} titulo={s.etiqueta} original={s.nombre} texto={s.texto} onClick={() => cambiar({ subcultura: s.clave, herramientas: { ...plan.herramientas, linaje: [] } })} extra={textoAumentos(s.aumentos).map((t) => <Chip key={t}>{t}</Chip>)} />
            ))}
          </div>
        </section>
      )}

      <section>
        <TituloConSenda>Trasfondo</TituloConSenda>
        <div className="tm-rejilla" role="radiogroup" aria-label="Trasfondo">
          {cultura.trasfondos.map((t) => (
            <Opcion key={t.clave} activa={!plan.trasfondo_propio && plan.trasfondo === t.clave} titulo={t.etiqueta} original={t.nombre} texto={t.texto} onClick={() => cambiar({ trasfondo: t.clave, trasfondo_propio: null, herramientaTrasfondo: t.herramientas.length === 1 ? t.herramientas[0] : '', distintivos: null })} extra={t.habilidades.map((h) => <Chip key={h}>{nombreHabilidad(h)}</Chip>)} />
          ))}
          <Opcion activa={Boolean(plan.trasfondo_propio)} titulo="Un trasfondo propio" texto="Escribe tú de dónde vienes y elige dos habilidades y una herramienta." onClick={() => !plan.trasfondo_propio && cambiar({ trasfondo: '', trasfondo_propio: VACIO_TRASFONDO, herramientaTrasfondo: '', distintivos: null })} />
        </div>
        {plan.trasfondo_propio && (
          <Placa className="mt-3" titulo="Tu trasfondo">
            <TrasfondoPropio valor={plan.trasfondo_propio} onCambiar={(trasfondo_propio) => cambiar({ trasfondo_propio, herramientaTrasfondo: trasfondo_propio.herramientas[0] || '' })} />
          </Placa>
        )}
        {!plan.trasfondo_propio && trasfondo?.herramientas.length > 1 && (
          <Placa className="mt-3" titulo="Herramienta del trasfondo">
            <Marcas etiqueta="Herramienta del trasfondo" maximo={1} opciones={trasfondo.herramientas.map((h) => [h, nombreHerramienta(h)])} elegidas={[plan.herramientaTrasfondo].filter(Boolean)} onCambiar={([x]) => cambiar({ herramientaTrasfondo: x || '' })} />
          </Placa>
        )}
      </section>
    </>
  );
}

function TrasfondoPropio({ valor, onCambiar }) {
  const poner = (campo) => (x) => onCambiar({ ...valor, [campo]: x });
  return (
    <div className="tm-pila">
      <Campo etiqueta="Nombre"><input className="pz-campo" value={valor.etiqueta} maxLength={60} onChange={(e) => poner('etiqueta')(e.target.value)} /></Campo>
      <Campo etiqueta="Qué te ha pasado"><textarea className="pz-campo" rows={2} value={valor.texto} onChange={(e) => poner('texto')(e.target.value)} /></Campo>
      <div className="tm-campo"><span>Dos habilidades</span><Marcas etiqueta="Habilidades" maximo={2} opciones={TODAS_LAS_HABILIDADES.map((h) => [h, nombreHabilidad(h)])} elegidas={valor.habilidades} onCambiar={poner('habilidades')} /></div>
      <div className="tm-campo"><span>Una herramienta</span><Marcas etiqueta="Herramienta" maximo={1} opciones={Object.entries(HERRAMIENTAS)} elegidas={valor.herramientas} onCambiar={poner('herramientas')} /></div>
    </div>
  );
}

// --- 2. Vocación --------------------------------------------------------------------------

function PasoVocacion({ plan, r, cambiar }) {
  const { vocacion } = r;
  const elegir = (clave) =>
    cambiar({ vocacion: clave, valores: plan.metodo && plan.metodo !== 'estandar' ? plan.valores : repartir(clave), habilidades: [], herramientas: { ...plan.herramientas, vocacion: [] }, pericias: [], estilo: '', enemigos: [], tierras: [], oficios: [], equipo: [], armas: {} });
  return (
    <>
      <div className="tm-rejilla" role="radiogroup" aria-label="Vocación">
        {VOCACIONES.map((v) => (
          <Opcion key={v.clave} activa={plan.vocacion === v.clave} emblema={<EmblemaVocacion vocacion={v.clave} />} titulo={v.etiqueta} original={v.nombre} texto={v.resumen} onClick={() => elegir(v.clave)} extra={<><Chip>d{v.dado} de golpe</Chip><Chip>{enLista(v.principales.map((c) => NOMBRE_CARACTERISTICA_TM[c]))}</Chip></>} />
        ))}
      </div>
      <Placa titulo={vocacion.etiqueta}>
        <p className="tm-texto mb-2">{vocacion.lema}.</p>
        <p className="tm-nota mb-2">Salva con {enLista(vocacion.salvaciones.map((c) => NOMBRE_CARACTERISTICA_TM[c]))}. {vocacion.armaduras.length ? `Lleva ${enLista(vocacion.armaduras.map((a) => (a === 'Escudo' ? 'escudo' : `armadura ${a.toLowerCase()}`)))}.` : ''}</p>
        {vocacion.rasgos.filter((x) => x.nivel <= 3).map((x) => <Desplegable key={x.clave} titulo={x.etiqueta} original={x.nombre} extra={x.nivel > 1 && <Chip>Nivel {x.nivel}</Chip>}><p className="tm-texto">{x.texto}</p></Desplegable>)}
        <p className="tm-nota mt-2">Al nivel 3 eliges tu {vocacion.senda.palabra.toLowerCase()}: {enLista(vocacion.sendas.map((s) => s.etiqueta))}.</p>
      </Placa>
    </>
  );
}

// --- 3. Características ----------------------------------------------------------------------

function PasoCaracteristicas({ plan, r, cambiar, heroe }) {
  const metodo = plan.metodo || 'estandar';
  const { cultura, subcultura, vocacion } = r;
  const gastados = CLAVES.reduce((t, c) => t + (COSTES_COMPRA_PUNTOS[plan.valores[c]] ?? 0), 0);
  const cambiarMetodo = ([m]) => {
    if (!m || m === metodo) return;
    const valores = m === 'estandar' ? repartir(plan.vocacion) : m === 'dados' ? repartir(plan.vocacion, tirarCaracteristicas(6)) : m === 'puntos' ? Object.fromEntries(CLAVES.map((c) => [c, 8])) : plan.valores;
    cambiar({ metodo: m, valores });
  };
  // Cambiar un valor por otro que ya está puesto los intercambia.
  const intercambiar = (c, valor) => {
    const otra = CLAVES.find((x) => x !== c && plan.valores[x] === valor);
    cambiar({ valores: { ...plan.valores, [c]: valor, ...(otra ? { [otra]: plan.valores[c] } : {}) } });
  };
  const disponibles = [...new Set(metodo === 'estandar' ? ARREGLO_ESTANDAR : Object.values(plan.valores))].sort((a, b) => b - a);

  return (
    <Placa titulo="Características">
      <Marcas etiqueta="Método" maximo={1} opciones={METODOS} elegidas={[metodo]} onCambiar={cambiarMetodo} />
      <p className="tm-nota my-3">
        A {vocacion.etiqueta.toLowerCase()} le vienen bien {enLista(vocacion.principales.map((c) => NOMBRE_CARACTERISTICA_TM[c]))}.
        {metodo === 'puntos' && ` Llevas ${gastados} de ${PUNTOS} puntos.`}
      </p>
      <div className="tm-reparto">
        {CARACTERISTICAS_TM.map(([c, nombre]) => {
          const extra = (cultura.aumentos?.[c] || 0) + (subcultura?.aumentos?.[c] || 0) + plan.mas.filter((x) => x === c).length;
          const total = heroe.caracteristicas[c].base;
          const valor = plan.valores[c];
          const poner = (n) => cambiar({ valores: { ...plan.valores, [c]: n } });
          return (
            <div key={c}>
              <b>{nombre}</b>
              <strong>{total}</strong>
              <small className="tm-nota">{conSigno(Math.floor((total - 10) / 2))}{extra ? `, con +${extra} de cultura` : ''}</small>
              {metodo === 'estandar' || metodo === 'dados' ? (
                <select className="pz-campo" value={valor} onChange={(e) => intercambiar(c, Number(e.target.value))} aria-label={`Valor de ${nombre}`}>
                  {disponibles.map((n) => <option key={n} value={n}>{n}</option>)}
                </select>
              ) : metodo === 'puntos' ? (
                <Contador etiqueta={nombre} valor={valor} minimo={8} maximo={valor < 15 && gastados - COSTES_COMPRA_PUNTOS[valor] + COSTES_COMPRA_PUNTOS[valor + 1] <= PUNTOS ? 15 : valor} onCambiar={poner} />
              ) : (
                <Contador etiqueta={nombre} valor={valor} minimo={3} maximo={18} onCambiar={poner} />
              )}
            </div>
          );
        })}
      </div>
      {metodo === 'dados' && <button type="button" className="pz-btn mt-3" onClick={() => cambiar({ valores: repartir(plan.vocacion, tirarCaracteristicas(6)) })}><Dices aria-hidden="true" /> Volver a tirar</button>}
      {cultura.eleccion && (
        <div className="tm-campo mt-4">
          <span>Tu cultura da +1 a otra característica</span>
          <Marcas etiqueta="Punto de cultura" maximo={cultura.eleccion} opciones={CARACTERISTICAS_TM} elegidas={plan.mas} deshabilitadas={Object.keys(cultura.aumentos)} onCambiar={(mas) => cambiar({ mas })} />
        </div>
      )}
    </Placa>
  );
}

// --- 4. Saberes ---------------------------------------------------------------------------

function PasoSaberes({ plan, r, cambiar }) {
  const { cultura, vocacion, dadas, herramientasDadas, grupos } = r;
  const virtudes = cultura.virtud ? VIRTUDES_CULTURALES[cultura.clave] : null;
  const virtud = virtudes?.find((v) => v.clave === plan.virtud?.clave);
  const sabidas = [...new Set([...dadas, ...plan.habilidadesCultura, ...plan.habilidades])];
  const herramientas = [...new Set([...herramientasDadas, ...Object.values(plan.herramientas).flat()])];
  const quitarPericias = (quedan) => plan.pericias.filter((x) => quedan.includes(x) || herramientas.includes(x));
  const conTexto = (h) => [h, `${nombreHabilidad(h)} (${HABILIDAD_POR_CLAVE[h].caracteristica.toUpperCase()})`];

  return (
    <>
      <Placa titulo="Habilidades">
        {dadas.size > 0 && <p className="mb-3">Ya sabes {enLista([...dadas].map(nombreHabilidad))}, por tu cultura y tu trasfondo.</p>}
        {cultura.eligeHabilidad && (
          <div className="tm-campo mb-4">
            <span>Por tu cultura, elige {cultura.eligeHabilidad.n}</span>
            <Marcas etiqueta="Habilidades de la cultura" maximo={cultura.eligeHabilidad.n} opciones={cultura.eligeHabilidad.de.map(conTexto)} deshabilitadas={[...dadas, ...plan.habilidades]} elegidas={plan.habilidadesCultura} onCambiar={(x) => cambiar({ habilidadesCultura: x })} />
          </div>
        )}
        <div className="tm-campo">
          <span>Por tu vocación, elige {vocacion.habilidades.n}</span>
          <Marcas etiqueta="Habilidades de la vocación" maximo={vocacion.habilidades.n} opciones={vocacion.habilidades.de.map(conTexto)} deshabilitadas={[...dadas, ...plan.habilidadesCultura]} elegidas={plan.habilidades} onCambiar={(x) => cambiar({ habilidades: x, pericias: quitarPericias([...dadas, ...plan.habilidadesCultura, ...x]) })} />
        </div>
      </Placa>

      {grupos.length > 0 && (
        <Placa titulo="Herramientas">
          <div className="tm-pila">
            {grupos.map((g) => (
              <div key={g.clave} className="tm-campo">
                <span>{g.por}, elige {g.n}</span>
                <Marcas etiqueta={g.por} maximo={g.n} opciones={(g.de || Object.keys(HERRAMIENTAS)).map((h) => [h, nombreHerramienta(h)])} deshabilitadas={[...herramientasDadas, ...Object.entries(plan.herramientas).filter(([k]) => k !== g.clave).flatMap(([, x]) => x)]} elegidas={plan.herramientas[g.clave] || []} onCambiar={(x) => cambiar({ herramientas: { ...plan.herramientas, [g.clave]: x } })} />
              </div>
            ))}
          </div>
        </Placa>
      )}

      {vocacion.pericias.includes(1) && (
        <Placa titulo="Dobles competencias">
          <p className="tm-nota mb-2">Elige 2 de lo que ya sabes: suman el doble.</p>
          <Marcas etiqueta="Dobles competencias" maximo={2} opciones={[...sabidas.map((h) => [h, nombreHabilidad(h)]), ...herramientas.map((h) => [h, nombreHerramienta(h)])]} elegidas={plan.pericias} onCambiar={(pericias) => cambiar({ pericias })} />
        </Placa>
      )}

      {virtudes && (
        <Placa titulo="Tu primera virtud">
          <div className="tm-rejilla" role="radiogroup" aria-label="Virtud">
            {virtudes.map((v) => <Opcion key={v.clave} activa={virtud?.clave === v.clave} titulo={v.etiqueta} original={v.nombre} texto={v.texto} onClick={() => cambiar({ virtud: { clave: v.clave, eleccion: eleccionInicial(v) } })} />)}
          </div>
          {virtud && <div className="mt-4"><DetallesVirtud virtud={virtud} eleccion={plan.virtud.eleccion} onCambiar={(eleccion) => cambiar({ virtud: { clave: virtud.clave, eleccion } })} /></div>}
        </Placa>
      )}

      {vocacion.nivelEstilo === 1 && (
        <Placa titulo="Estilo de combate">
          <div className="tm-rejilla" role="radiogroup" aria-label="Estilo de combate">
            {vocacion.estilos.map((e) => <Opcion key={e} activa={plan.estilo === e} titulo={ESTILOS[e].etiqueta} original={ESTILOS[e].nombre} texto={ESTILOS[e].texto} onClick={() => cambiar({ estilo: e })} />)}
          </div>
        </Placa>
      )}
      {vocacion.enemigos && <Placa titulo="Enemigo predilecto"><Marcas etiqueta="Enemigo predilecto" maximo={1} opciones={ENEMIGOS_PREDILECTOS.map(([c, t]) => [c, t])} elegidas={plan.enemigos} onCambiar={(enemigos) => cambiar({ enemigos })} /></Placa>}
      {vocacion.tierras && <Placa titulo={`Tierras guardadas (${vocacion.tierras[1]})`}><Marcas etiqueta="Tierras guardadas" maximo={vocacion.tierras[1]} opciones={TIERRAS_GUARDADAS.map(([c, t]) => [c, t])} elegidas={plan.tierras} onCambiar={(tierras) => cambiar({ tierras })} /></Placa>}
      {vocacion.espacios && (
        <Placa titulo="Tu oficio">
          <div className="tm-rejilla" role="radiogroup" aria-label="Oficio">
            {OFICIOS.map((o) => <Opcion key={o.clave} activa={plan.oficios.includes(o.clave)} titulo={o.etiqueta} original={o.nombre} texto={o.texto} onClick={() => cambiar({ oficios: [o.clave] })} />)}
          </div>
        </Placa>
      )}
    </>
  );
}

// --- 5. Equipo ----------------------------------------------------------------------------

const GENERICAS = { sencilla: 'un arma sencilla', marcial: 'un arma marcial', 'herramientas-ladron': 'herramientas de ladrón' };
const decirPieza = (c) => GENERICAS[c] || (ARMA_POR_CLAVE[c] || ARMADURA_POR_CLAVE[c] || OBJETOS.find((o) => o.clave === c))?.etiqueta.toLowerCase() || c;
const mayuscula = (t) => t.charAt(0).toUpperCase() + t.slice(1);

function PasoEquipo({ plan, r, cambiar, heroe }) {
  const { vocacion } = r;
  const elegidas = vocacion.equipo.flatMap((linea, i) => linea[plan.equipo[i] ?? 0]);
  const poner = (i, n) => cambiar({ equipo: vocacion.equipo.map((_, j) => (j === i ? n : plan.equipo[j] ?? 0)) });
  return (
    <>
      <Placa titulo="Lo que traes de casa">
        <div className="tm-pila">
          {vocacion.equipo.map((linea, i) =>
            linea.length > 1 ? (
              <div key={i} className="tm-marcas" role="radiogroup" aria-label={`Elección ${i + 1}`}>
                {linea.map((piezas, n) => (
                  <button key={n} type="button" role="radio" aria-checked={(plan.equipo[i] ?? 0) === n} className="tm-marca-opcion" onClick={() => poner(i, n)}>{mayuscula(enLista(piezas.map(decirPieza)))}</button>
                ))}
              </div>
            ) : (
              <p key={i}>{mayuscula(enLista(linea[0].map(decirPieza)))}.</p>
            )
          )}
          <div className="tm-campos">
            {[['sencilla', 'Arma sencilla', ARMAS_SENCILLAS], ['marcial', 'Arma marcial', ARMAS_MARCIALES]].filter(([c]) => elegidas.includes(c)).map(([c, etiqueta, armas]) => (
              <Campo key={c} etiqueta={etiqueta}>
                <select className="pz-campo" value={plan.armas[c] || ''} onChange={(e) => cambiar({ armas: { ...plan.armas, [c]: e.target.value } })}>
                  <option value="">La que mejor te vaya</option>
                  {armas.map((a) => <option key={a.clave} value={a.clave}>{a.etiqueta} ({a.dano})</option>)}
                </select>
              </Campo>
            ))}
          </div>
        </div>
      </Placa>
      <Placa titulo="Tu mochila">
        <ul className="tm-marcas">{heroe.equipo.map((o) => <li key={o.id}><Chip tono={o.equipado ? 'oro' : ''}>{o.nombre}{o.cantidad > 1 && ` × ${o.cantidad}`}</Chip></li>)}</ul>
        <p className="tm-nota mt-3">Llevas {heroe.monedas.pp} de plata. Lo dorado va puesto; se cambia en la ficha.</p>
      </Placa>
    </>
  );
}

// --- 6. Quién eres ----------------------------------------------------------------------------

function PasoQuien({ plan, r, cambiar, onRetrato }) {
  const distintivos = plan.distintivos || r.trasfondo?.rasgos || [];
  return (
    <>
      <Placa titulo="Quién eres">
        <div className="tm-pila">
          <Campo etiqueta="Nombre"><input className="pz-campo" value={plan.nombre} maxLength={80} onChange={(e) => cambiar({ nombre: e.target.value })} /></Campo>
          <div className="tm-acciones">
            {plan.cultura !== 'propia' && <button type="button" className="pz-btn" onClick={() => cambiar({ nombre: nombreAlAzar(plan.cultura) })}><Dices aria-hidden="true" /> Un nombre al azar</button>}
            <button type="button" className="pz-btn" onClick={onRetrato}><ImagePlus aria-hidden="true" /> {plan.avatar ? 'Cambiar el retrato' : 'Poner un retrato'}</button>
          </div>
          <Campo etiqueta="Edad" ayuda={r.cultura.edad && `Suelen salir de casa entre los ${r.cultura.edad[0]} y los ${r.cultura.edad[1]} años.`}><input className="pz-campo !w-40" value={plan.edad} maxLength={30} onChange={(e) => cambiar({ edad: e.target.value })} /></Campo>
          <Campo etiqueta="Su historia"><textarea className="pz-campo" rows={5} value={plan.texto} onChange={(e) => cambiar({ texto: e.target.value })} /></Campo>
        </div>
      </Placa>
      <Placa titulo="Dos rasgos distintivos">
        <p className="tm-nota mb-3">Actuar según ellos da inspiración. Tu trasfondo propone los suyos, pero puedes cambiarlos.</p>
        <Marcas etiqueta="Rasgos distintivos" maximo={2} opciones={RASGOS_DISTINTIVOS.map((x) => [x.etiqueta, x.etiqueta])} elegidas={distintivos} onCambiar={(x) => cambiar({ distintivos: x })} />
        {distintivos.map((d) => <p key={d} className="mt-2"><b>{d}.</b> {RASGOS_DISTINTIVOS.find((x) => x.etiqueta === d)?.texto}</p>)}
      </Placa>
    </>
  );
}
