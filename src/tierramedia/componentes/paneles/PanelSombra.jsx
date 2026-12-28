import { useState } from 'react';
import { Flame, HeartCrack, Moon, ShieldAlert, Skull } from 'lucide-react';
import { useAvisos } from '../../../contexto/ContextoAvisos.jsx';
import { useDados } from '../../../contexto/ContextoDados.jsx';
import { CAMINOS_SOMBRA, ESTADOS_SOMBRA, ORIGENES_SOMBRA, REGLAS_SOMBRA } from '../../../datos/tierramedia/aventura.js';
import { NOMBRE_CARACTERISTICA_TM } from '../../../datos/tierramedia/habilidades.js';
import { useTiradasHeroe } from '../../hooks/useTiradasHeroe.js';
import { arrebato, caminoDe, curarCicatriz, ganarSombra, perderSombra, sombraTrasSalvar, templarVoluntad } from '../../motor/sombra.js';
import { Aviso, Campo, Chip, Contador, Desplegable, Luna, Marcas, Original, Placa, Velas } from '../ui.jsx';

// La Sombra que le pesa y la Comunidad que lo sostiene.
export function PanelSombra({ ficha, comunidad, soloLectura }) {
  const { heroe, derivado, cambiar, actualizarCampo } = ficha;
  const { sombra } = derivado;
  const { avisar, confirmar } = useAvisos();
  const camino = caminoDe(heroe);
  const estado = ESTADOS_SOMBRA[sombra.estado];
  const libres = (n) => `${(n / sombra.maximo) * 100}%`;

  return (
    <div className="tm-dos">
      <div className="tm-pila">
        <Placa titulo="La Sombra">
          <div className="tm-sombra">
            <Luna parte={sombra.total / sombra.maximo} />
            <div className="tm-pila">
              <div className="tm-fila es-ancha">
                <b className="text-lg">{sombra.total} de {sombra.maximo}</b>
                <Chip tono={sombra.estado === 'entero' ? 'musgo' : 'sombra'}>{estado.etiqueta}</Chip>
              </div>
              <div className="tm-barra" role="img" aria-label={`Sombra: ${sombra.total} de ${sombra.maximo}. A partir de ${sombra.mitad}, abatido`}>
                <span className="es-cicatriz" style={{ width: libres(sombra.cicatrices) }} />
                <span style={{ width: libres(Math.min(sombra.puntos, sombra.maximo - sombra.cicatrices)) }} />
                <i style={{ left: libres(sombra.mitad) }} />
              </div>
              <p className="tm-nota">
                {[`${sombra.puntos} de Sombra`, sombra.cicatrices && `${sombra.cicatrices} ${sombra.cicatrices === 1 ? 'cicatriz' : 'cicatrices'}`].filter(Boolean).join(', ')}. {estado.texto}
              </p>
            </div>
          </div>

          {sombra.perdido && <Aviso Icono={Skull} tono="sombra">Ya tenía los cuatro defectos y su Sombra ha vuelto a igualar su Sabiduría: sucumbe y sale del juego. Los detalles se deciden entre quien lo lleva y quien dirige.</Aviso>}

          {!soloLectura && (
            <>
              <div className="tm-fila mt-4">
                <Contador etiqueta="Sombra" valor={sombra.puntos} maximo={sombra.maximo - sombra.cicatrices} onCambiar={(n) => cambiar((h) => (n > sombra.puntos ? ganarSombra(h, n - sombra.puntos) : perderSombra(h, sombra.puntos - n)))} />
                <button type="button" className="pz-btn" disabled={sombra.estado === 'angustiado' || !sombra.puntos} onClick={() => cambiar(templarVoluntad)} title="Todos los puntos, por una cicatriz">
                  <ShieldAlert aria-hidden="true" /> Templar la voluntad
                </button>
                <button
                  type="button"
                  className="pz-btn"
                  disabled={sombra.estado !== 'angustiado' || sombra.paso >= 4}
                  onClick={async () => {
                    const [siguiente] = camino.defectos[sombra.paso] || [];
                    if (await confirmar({ titulo: '¿Arrebato de locura?', mensaje: `Cuentas cómo pierdes el control y haces algo que lamentarás: traición, miedo, ansia o rabia. Después borras tus puntos de Sombra y ganas un defecto para siempre: ${siguiente}.`, textoConfirmar: 'Que pase' })) cambiar(arrebato);
                  }}
                >
                  <HeartCrack aria-hidden="true" /> Arrebato de locura
                </button>
              </div>
              {sombra.cicatrices > 0 && (
                <p className="tm-fila mt-3">
                  <span className="tm-nota">Las cicatrices se curan en Yule, durante la fase de Comunidad.</span>
                  <button type="button" className="pz-btn" onClick={() => cambiar(curarCicatriz)}>Curar una cicatriz</button>
                </p>
              )}
            </>
          )}
        </Placa>

        {!soloLectura && <Resistir ficha={ficha} avisar={avisar} />}
      </div>

      <div className="tm-pila">
        <Placa titulo="Comunidad">
          {comunidad ? (
            <>
              <Velas maximo={comunidad.maximo} quedan={comunidad.quedan} />
              <p className="mt-2">Quedan <b>{comunidad.quedan}</b> de {comunidad.maximo}. {comunidad.mios > 0 && `Tú has gastado ${comunidad.mios} en esta fase.`}</p>
              <p className="tm-nota">{comunidad.desglose.map(([n, v]) => `${n} ${v}`).join(', ')}.</p>
              {!soloLectura && (
                <div className="tm-acciones mt-3">
                  <button type="button" className="pz-btn es-fuerte" disabled={!comunidad.quedan} onClick={comunidad.gastar}><Flame aria-hidden="true" /> Gastar 1: ventaja</button>
                  {comunidad.mios > 0 && <button type="button" className="pz-btn" onClick={comunidad.devolver}>Devolver 1</button>}
                </div>
              )}
              {comunidad.nota && <p className="tm-nota mt-2">{comunidad.nota}</p>}
            </>
          ) : (
            <p className="tm-nota">La Comunidad es de toda la compañía. Une el héroe a una campaña y aparecerá aquí.</p>
          )}
        </Placa>

        <Placa titulo="Camino de la Sombra">
          <p><b>{camino?.etiqueta}</b> <Original>{camino?.nombre}</Original></p>
          <p className="tm-nota mb-3">{camino?.texto}</p>
          <div className="tm-pasos">
            {camino?.defectos.map(([defecto, original], i) => (
              <span key={defecto} className={`tm-paso ${i < sombra.paso ? 'es-ganado' : ''}`} title={original}>{defecto}</span>
            ))}
          </div>
          <dl className="mt-3 grid gap-2">
            {camino?.defectos.map(([defecto, original, que]) => <div key={original}><dt className="tm-rotulo">{defecto} <Original>{original}</Original></dt><dd>{que}</dd></div>)}
          </dl>
          {!soloLectura && (
            <details className="tm-rasgo mt-3">
              <summary><span className="tm-rasgo-nombre tm-nota">Corregir a mano</span></summary>
              <div>
                <Campo etiqueta="Camino">
                  <select className="pz-campo" value={heroe.sombra.camino || ''} onChange={(e) => actualizarCampo('sombra.camino', e.target.value)}>
                    <option value="">El de su vocación</option>
                    {Object.entries(CAMINOS_SOMBRA).map(([clave, c]) => <option key={clave} value={clave}>{c.etiqueta}</option>)}
                  </select>
                </Campo>
                <div className="tm-fila">Defectos <Contador etiqueta="defectos" valor={sombra.paso} maximo={4} onCambiar={(n) => actualizarCampo('sombra.paso', n)} /></div>
                <div className="tm-fila">Cicatrices <Contador etiqueta="cicatrices" valor={sombra.cicatrices} maximo={sombra.maximo} onCambiar={(n) => actualizarCampo('sombra.cicatrices', n)} /></div>
              </div>
            </details>
          )}
        </Placa>

        <Placa titulo="Cómo funciona">
          {REGLAS_SOMBRA.map(([titulo, texto]) => <Desplegable key={titulo} titulo={titulo}><p className="tm-texto">{texto}</p></Desplegable>)}
        </Placa>
      </div>
    </div>
  );
}

// Ganar Sombra con su salvación. La CD la pone quien dirige; 15 es lo normal. Los puntos
// de cada causa pueden ser fijos o una tirada, y alguna fechoría deja además una cicatriz.
function Resistir({ ficha, avisar }) {
  const { cambiar } = ficha;
  const { tirarDados } = useDados();
  const tiradas = useTiradasHeroe(ficha);
  const [origen, setOrigen] = useState(ORIGENES_SOMBRA[0]);
  const [cual, setCual] = useState(0);
  const [libre, setLibre] = useState(1);
  const [cd, setCd] = useState(15);
  const [sinSaberlo, setSinSaberlo] = useState([]);
  const [cuantos, , cicatrices = 0] = origen.libre ? [libre] : origen.puntos[cual];
  // Una fechoría hecha sin saberlo, si se intenta reparar, sí se puede resistir.
  const salva = origen.salvacion || (sinSaberlo.length ? 'sab' : null);

  const aplicar = (cuanta, detalle, conCicatriz = 0) => {
    cambiar((h) => {
      const nuevo = ganarSombra(h, cuanta);
      return conCicatriz ? { ...nuevo, sombra: { ...nuevo.sombra, cicatrices: (Number(nuevo.sombra?.cicatrices) || 0) + conCicatriz } } : nuevo;
    });
    const gana = [cuanta && `${cuanta} de Sombra`, conCicatriz && '1 cicatriz'].filter(Boolean).join(' y ');
    if (gana) avisar.aviso(detalle, { titulo: `Ganas ${gana}` });
    else avisar.exito(detalle, { titulo: 'La Sombra no te alcanza' });
  };
  const resistir = () => {
    const puntos = typeof cuantos === 'string' ? tirarDados({ titulo: origen.etiqueta, notacion: cuantos }).total : cuantos;
    if (!salva) return aplicar(puntos, 'Una fechoría no se resiste.', cicatrices);
    const { total } = tiradas.salvacion(NOMBRE_CARACTERISTICA_TM[salva], salva);
    return aplicar(sombraTrasSalvar(puntos, total, cd), `Eran ${puntos}. Sacas ${total} contra CD ${cd}.`, cicatrices);
  };

  return (
    <Placa titulo="Algo os pone a prueba">
      <div className="tm-marcas" role="radiogroup" aria-label="Qué la causa">
        {ORIGENES_SOMBRA.map((o) => (
          <button key={o.clave} type="button" role="radio" aria-checked={origen.clave === o.clave} className="tm-marca-opcion" onClick={() => { setOrigen(o); setCual(0); setSinSaberlo([]); }}>{o.etiqueta}</button>
        ))}
      </div>
      {origen.nota && <p className="tm-nota mt-2">{origen.nota}</p>}
      {origen.libre ? (
        <div className="tm-fila mt-3">Puntos <Contador etiqueta="puntos de Sombra" valor={libre} minimo={1} maximo={20} onCambiar={setLibre} /></div>
      ) : (
        <div className="mt-3 grid gap-1" role="radiogroup" aria-label="Cuánta Sombra">
          {origen.puntos.map(([n, texto], i) => (
            <button key={texto} type="button" role="radio" aria-checked={cual === i} className="tm-marca-opcion !rounded-lg !justify-start" onClick={() => setCual(i)}>
              <b className="min-w-5 shrink-0 text-center">{n}</b> {texto}
            </button>
          ))}
        </div>
      )}
      {!origen.salvacion && <div className="mt-2"><Marcas etiqueta="Excepción" opciones={[['sin-saberlo', 'La hizo sin saberlo y quiere repararla']]} elegidas={sinSaberlo} onCambiar={setSinSaberlo} /></div>}
      <div className="tm-fila mt-3">
        {salva && (
          <label className="tm-fila">CD <input className="pz-campo !w-20" type="number" min="5" max="30" value={cd} onChange={(e) => setCd(Number(e.target.value) || 0)} /></label>
        )}
        <button type="button" className="pz-btn es-fuerte" onClick={resistir}>
          <Moon aria-hidden="true" /> {salva ? `Salvar con ${NOMBRE_CARACTERISTICA_TM[salva]}` : `Ganar ${cuantos} de Sombra${cicatrices ? ' y 1 cicatriz' : ''}`}
        </button>
      </div>
      <p className="tm-nota mt-2">{salva ? 'Superarla quita 1 punto; por 5 o más, 2.' : 'Las fechorías no se resisten: la Sombra entra entera.'}</p>
    </Placa>
  );
}
