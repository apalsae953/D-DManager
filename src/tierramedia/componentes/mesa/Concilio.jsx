import { useState } from 'react';
import { Crown, HandHeart, Scale, Skull } from 'lucide-react';
import { ACTITUDES, HABILIDADES_CONCILIO, PETICIONES } from '../../../datos/tierramedia/aventura.js';
import { HABILIDAD_POR_CLAVE } from '../../../datos/tierramedia/habilidades.js';
import { CONCILIO_NUEVO, estadoConcilio, hablar, porCabeza, presentarse } from '../../motor/aventura.js';
import { Aviso, Campo, Chip, Marcas, Opcion, Original, Placa } from '../ui.jsx';
import { ElegirHeroe, Tirada } from './Tirada.jsx';

const ENTRADA = {
  'gran-exito': 'Os han escuchado con ganas: podéis repetir dos tiradas.',
  exito: 'Buena entrada: podéis repetir una tirada.',
  fallo: 'Os dejan hablar, que ya es algo.',
  desastre: 'Mal empiezo: todo lo que digáis va con desventaja.',
};
const FINALES = {
  exito: ['Lo habéis conseguido', 'Os dan lo que pedíais.'],
  coste: ['Sí, pero', 'Os lo dan a medias o con una condición. Decididla en la mesa.'],
  nada: ['Os vais como vinisteis', 'Esta vez no ha podido ser.'],
  desastre: ['La puerta se cierra', 'Se acabó la audiencia, y os recordarán.'],
};

// Pedir algo a alguien importante. Solo lo ve quien dirige.
export function Concilio({ concilio, gente, cambiar }) {
  if (!concilio) return <Preparar alEmpezar={(c) => cambiar({ concilio: c })} />;
  const poner = (c) => cambiar({ concilio: c });
  return <Audiencia concilio={concilio} gente={gente} onCambiar={poner} onCerrar={() => poner(null)} />;
}

function Preparar({ alEmpezar }) {
  const [c, setC] = useState(CONCILIO_NUEVO);
  const poner = (campo, valor) => setC((x) => ({ ...x, [campo]: valor }));
  const { hacen, cd, px } = estadoConcilio(c);
  return (
    <Placa titulo="Pedir audiencia">
      <div className="tm-campos">
        <Campo etiqueta="¿Con quién habláis?"><input className="pz-campo" value={c.con} onChange={(e) => poner('con', e.target.value)} maxLength={80} placeholder="El señor del valle" /></Campo>
        <Campo etiqueta="¿Qué le pedís?"><input className="pz-campo" value={c.quiere} onChange={(e) => poner('quiere', e.target.value)} maxLength={160} placeholder="Cobijo para el invierno" /></Campo>
      </div>
      <h3 className="mt-5 text-xl">Cuánto pedís</h3>
      <div className="tm-rejilla es-menuda mt-2" role="radiogroup" aria-label="Cuánto pedís">
        {PETICIONES.map((p) => <Opcion key={p.clave} activa={c.peticion === p.clave} titulo={p.etiqueta} original={p.nombre} texto={p.texto} onClick={() => poner('peticion', p.clave)} />)}
      </div>
      <h3 className="mt-5 text-xl">Cómo os recibe</h3>
      <div className="mt-2"><Marcas etiqueta="Actitud" maximo={1} opciones={ACTITUDES.map((a) => [a.clave, `${a.etiqueta} (CD ${a.cd})`])} elegidas={[c.actitud]} onCambiar={([a]) => a && poner('actitud', a)} /></div>
      <p className="tm-nota mt-4">{hacen === 1 ? 'Hace falta 1 éxito' : `Hacen falta ${hacen} éxitos`} contra CD {cd}. Si sale bien, {px} PX a repartir entre todos.</p>
      <div className="tm-acciones mt-4"><button type="button" className="pz-btn es-fuerte" onClick={() => alEmpezar({ ...c, con: c.con.trim() || 'Alguien importante' })}><Crown aria-hidden="true" /> Entrar en la sala</button></div>
    </Placa>
  );
}

function Audiencia({ concilio: c, gente, onCambiar, onCerrar }) {
  const { hacen, cd, fin, faltan, gana } = estadoConcilio(c);
  const [quienId, setQuienId] = useState(gente[0]?.heroe.id || null);
  const [habilidad, setHabilidad] = useState('persuasion');
  const quien = gente.find((g) => g.heroe.id === quienId);
  const h = HABILIDAD_POR_CLAVE[habilidad];

  return (
    <div className="tm-dos">
      <Placa titulo={c.con}>
        {c.quiere && <p className="tm-texto">Pedís: {c.quiere}</p>}
        <div className="tm-fila mt-3">
          <Chip tono="oro">{c.exitos} de {hacen} {hacen === 1 ? 'éxito' : 'éxitos'}</Chip>
          <Chip tono={c.fallos ? 'sombra' : ''}>{c.fallos} {c.fallos === 1 ? 'fallo' : 'fallos'}</Chip>
          <Chip>CD {cd}</Chip>
          {c.repeticiones > 0 && <Chip tono="musgo">Repetir: {c.repeticiones}</Chip>}
        </div>

        {fin ? (
          <div className="mt-4"><Aviso Icono={fin === 'desastre' ? Skull : HandHeart} tono={fin === 'desastre' ? 'sombra' : ''}>
            <h3 className="text-xl">{FINALES[fin][0]}</h3>
            <p>{FINALES[fin][1]} {gana > 0 && `Son ${gana} PX entre todos: ${porCabeza(gana, gente.length)} para cada héroe.`}</p>
          </Aviso></div>
        ) : !c.presentacion ? (
          <div className="tm-pila mt-4">
            <p className="tm-nota">Alguien os presenta: prueba de Carisma, CD 15. Vale cualquier habilidad que pegue.</p>
            <ElegirHeroe gente={gente} valor={quienId} onCambiar={setQuienId} etiqueta="Quién os presenta" vacio="Alguien" />
            <Tirada titulo="Presentarse" quien={quien} caracteristica="car" modificador={quien?.derivado.habilidades.persuasion.valor || 0} onResultado={(total) => onCambiar(presentarse(c, total))} />
          </div>
        ) : (
          <div className="tm-pila mt-4">
            <p className="tm-nota">{ENTRADA[c.presentacion]} {faltan === 1 ? 'Falta un éxito.' : `Faltan ${faltan} éxitos.`} Que hable quien no haya hablado todavía.</p>
            <div className="tm-campos">
              <Campo etiqueta="Habla"><ElegirHeroe gente={gente} valor={quienId} onCambiar={setQuienId} etiqueta="Quién habla" vacio="Alguien" /></Campo>
              <Campo etiqueta="Con">
                <select className="pz-campo" value={habilidad} onChange={(e) => setHabilidad(e.target.value)}>
                  {HABILIDADES_CONCILIO.map((x) => <option key={x} value={x}>{HABILIDAD_POR_CLAVE[x].etiqueta}</option>)}
                </select>
              </Campo>
            </div>
            <Tirada
              titulo={h.etiqueta}
              quien={quien}
              caracteristica={h.caracteristica}
              modificador={quien?.derivado.habilidades[habilidad].valor || 0}
              extras={c.presentacion === 'desastre' ? [{ modo: 'desventaja', motivo: 'Mala entrada' }] : []}
              onResultado={(resultado) => onCambiar(hablar(c, { resultado, habilidad, quien: quien?.heroe.nombre || 'Alguien' }))}
            />
            <div className="tm-acciones">
              {c.repeticiones > 0 && c.fallos > 0 && c.diario.at(-1)?.superado === false && (
                <button type="button" className="pz-btn" onClick={() => onCambiar({ ...c, fallos: c.fallos - 1, repeticiones: c.repeticiones - 1, diario: c.diario.slice(0, -1) })}>Borrar el último fallo y repetir</button>
              )}
              <button type="button" className="pz-btn" onClick={() => onCambiar({ ...c, cerrado: 'coste' })}><Scale aria-hidden="true" /> Aceptar lo que ofrezcan</button>
              <button type="button" className="pz-btn" onClick={() => onCambiar({ ...c, cerrado: 'nada' })}>Irse sin nada</button>
            </div>
          </div>
        )}
        <div className="tm-acciones mt-4"><button type="button" className={`pz-btn ${fin ? 'es-fuerte' : ''}`} onClick={onCerrar}>{fin ? 'Cerrar la audiencia' : 'Dejarlo'}</button></div>
      </Placa>
      <Placa titulo="Lo dicho en la sala">
        {c.diario.length ? (
          <ol className="tm-diario">
            {[...c.diario].reverse().map((d, i) => d.tipo === 'presentacion'
              ? <li key={i} className={d.resultado >= 15 ? 'es-bueno' : 'es-malo'}>Os presentáis con un {d.resultado}. {ENTRADA[d.presentacion]}</li>
              : <li key={i} className={d.superado ? 'es-bueno' : 'es-malo'}><b>{d.quien}</b>, {HABILIDAD_POR_CLAVE[d.habilidad]?.etiqueta}: {d.resultado}. {d.superado ? 'Convence.' : 'No convence.'}</li>)}
          </ol>
        ) : <p className="tm-nota">Todavía nadie ha abierto la boca.</p>}
        <p className="tm-nota mt-4">Fallar por 10 o más acaba con la audiencia; si pedís algo desmesurado, basta con 5. <Original>Council</Original></p>
      </Placa>
    </div>
  );
}
