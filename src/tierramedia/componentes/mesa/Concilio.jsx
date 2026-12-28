import { useState } from 'react';
import { Crown, HandHeart, Scale, Skull } from 'lucide-react';
import { ACTITUDES, HABILIDADES_CONCILIO, PETICIONES, USOS_CONCILIO, USOS_PRESENTACION } from '../../../datos/tierramedia/aventura.js';
import { HABILIDAD_POR_CLAVE } from '../../../datos/tierramedia/habilidades.js';
import { cerrarConcilio, CONCILIO_NUEVO, estadoConcilio, hablar, porCabeza, presentarse, repetirTirada } from '../../motor/aventura.js';
import { Aviso, Campo, Chip, Marcas, Opcion, Original, Placa } from '../ui.jsx';
import { ElegirHeroe, Tirada } from './Tirada.jsx';

const ENTRADA = {
  'gran-exito': 'Buena presentación: podéis repetir dos tiradas falladas.',
  exito: 'Buena presentación: podéis repetir una tirada fallada.',
  fallo: 'La presentación no cambia nada.',
  desastre: 'Mala presentación: todo lo que digáis va con desventaja.',
};
const FINALES = {
  exito: ['Éxito', 'Success', 'Conseguís lo que os propusisteis al empezar.'],
  coste: ['Éxito con pesar', 'Success with woe', 'Lo conseguís, pero a un precio más alto: mucho menos de lo que pedíais, o uno o más enemigos entre quienes os escuchaban. No hace falta que se note enseguida.'],
  nada: ['Fracaso', 'Failure', 'Os niegan lo que pedíais.'],
  desastre: ['Desastre', 'Disaster', 'Os ven como una amenaza: podéis acabar presos, o atacados.'],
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
      <p className="tm-nota mt-2">{ACTITUDES.find((a) => a.clave === c.actitud)?.texto}</p>
      <p className="tm-nota mt-4">{hacen === 1 ? 'Hace falta 1 éxito' : `Hacen falta ${hacen} éxitos`} contra CD {cd}. Si sale bien, {px} PX a repartir entre todos.</p>
      <div className="tm-acciones mt-4"><button type="button" className="pz-btn es-fuerte" onClick={() => alEmpezar({ ...c, con: c.con.trim() || 'Alguien importante' })}><Crown aria-hidden="true" /> Entrar en la sala</button></div>
    </Placa>
  );
}

function Audiencia({ concilio: c, gente, onCambiar, onCerrar }) {
  const { hacen, cd, fin, faltan, gana, enVilo } = estadoConcilio(c);
  const [quienId, setQuienId] = useState(gente[0]?.heroe.id || null);
  const [habilidad, setHabilidad] = useState('persuasion');
  const [entrada, setEntrada] = useState('persuasion');
  const [discurso, setDiscurso] = useState([]);
  const ultimo = c.diario.at(-1);
  const quien = gente.find((g) => g.heroe.id === quienId);
  const h = HABILIDAD_POR_CLAVE[habilidad];

  return (
    <div className="tm-dos">
      <Placa titulo={c.con}>
        {c.quiere && <p className="tm-texto">Pedís: {c.quiere}</p>}
        <div className="tm-fila mt-3">
          <Chip tono="oro">{c.exitos} de {hacen} {hacen === 1 ? 'éxito' : 'éxitos'}</Chip>
          <Chip>CD {cd}</Chip>
          {c.repeticiones > 0 && <Chip tono="musgo">Repetir: {c.repeticiones}</Chip>}
        </div>

        {fin ? (
          <div className="mt-4"><Aviso Icono={fin === 'desastre' ? Skull : HandHeart} tono={fin === 'desastre' ? 'sombra' : ''}>
            <h3 className="text-xl">{FINALES[fin][0]}</h3>
            <Original>{FINALES[fin][1]}</Original>
            <p>{FINALES[fin][2]} {gana > 0 && `Son ${gana} PX entre todos: ${porCabeza(gana, gente.length)} para cada héroe.`}</p>
          </Aviso></div>
        ) : !c.presentacion ? (
          <div className="tm-pila mt-4">
            <p className="tm-nota">Una persona presenta a la compañía: prueba de Carisma, CD 15.</p>
            <div className="tm-campos">
              <Campo etiqueta="Os presenta"><ElegirHeroe gente={gente} valor={quienId} onCambiar={setQuienId} etiqueta="Quién os presenta" vacio="Alguien" /></Campo>
              <Campo etiqueta="Con" ayuda={USOS_PRESENTACION[entrada]}>
                <select className="pz-campo" value={entrada} onChange={(e) => setEntrada(e.target.value)}>
                  {Object.keys(USOS_PRESENTACION).map((x) => <option key={x} value={x}>{HABILIDAD_POR_CLAVE[x].etiqueta}</option>)}
                </select>
              </Campo>
            </div>
            <Tirada titulo="Presentarse" quien={quien} caracteristica="car" modificador={quien?.derivado.habilidades[entrada].valor || 0} onResultado={(total) => onCambiar(presentarse(c, total))} />
          </div>
        ) : enVilo ? (
          <div className="tm-pila mt-4">
            <Aviso Icono={Scale} tono="brasa"><b>{ultimo.quien} no convence.</b> Un fallo decide el concilio. {ultimo.desastre ? 'Este es un desastre, salvo que repitáis la tirada.' : 'Podéis quedaros sin nada o, si quien dirige lo acepta, conseguirlo a un precio más alto.'}</Aviso>
            <div className="tm-acciones">
              {c.repeticiones > 0 && <button type="button" className="pz-btn es-fuerte" onClick={() => onCambiar(repetirTirada(c))}>Repetir la tirada ({c.repeticiones})</button>}
              {ultimo.desastre ? <button type="button" className="pz-btn" onClick={() => onCambiar(cerrarConcilio(c))}><Skull aria-hidden="true" /> Asumir el desastre</button> : (
                <>
                  <button type="button" className="pz-btn" onClick={() => onCambiar(cerrarConcilio(c, 'coste'))}><Scale aria-hidden="true" /> Éxito con pesar</button>
                  <button type="button" className="pz-btn" onClick={() => onCambiar(cerrarConcilio(c, 'nada'))}>Aceptar el fracaso</button>
                </>
              )}
            </div>
          </div>
        ) : (
          <div className="tm-pila mt-4">
            <p className="tm-nota">{ENTRADA[c.presentacion]} {faltan === 1 ? 'Falta un éxito.' : `Faltan ${faltan} éxitos.`}</p>
            <div className="tm-campos">
              <Campo etiqueta="Habla"><ElegirHeroe gente={gente} valor={quienId} onCambiar={setQuienId} etiqueta="Quién habla" vacio="Alguien" /></Campo>
              <Campo etiqueta="Con" ayuda={USOS_CONCILIO[habilidad]}>
                <select className="pz-campo" value={habilidad} onChange={(e) => setHabilidad(e.target.value)}>
                  {HABILIDADES_CONCILIO.map((x) => <option key={x} value={x}>{HABILIDAD_POR_CLAVE[x].etiqueta}</option>)}
                </select>
              </Campo>
            </div>
            <Marcas etiqueta="Ayudas" opciones={[['discurso', 'El discurso toca lo que les importa: ventaja']]} elegidas={discurso} onCambiar={setDiscurso} />
            <Tirada
              titulo={h.etiqueta}
              quien={quien}
              caracteristica={h.caracteristica}
              modificador={quien?.derivado.habilidades[habilidad].valor || 0}
              extras={[c.presentacion === 'desastre' && { modo: 'desventaja', motivo: 'Mala presentación' }, discurso.length > 0 && { modo: 'ventaja', motivo: 'Buen discurso' }]}
              onResultado={(resultado) => { onCambiar(hablar(c, { resultado, habilidad, quien: quien?.heroe.nombre || 'Alguien' })); setDiscurso([]); }}
            />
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
        ) : <p className="tm-nota">Todavía no ha hablado nadie.</p>}
        <p className="tm-nota mt-4">Un fallo que no se repita acaba el concilio: fracaso, o éxito con pesar si quien dirige lo acepta. Fallar por 10 o más, o por 5 si la petición es escandalosa, es un desastre. <Original>Council</Original></p>
      </Placa>
    </div>
  );
}
