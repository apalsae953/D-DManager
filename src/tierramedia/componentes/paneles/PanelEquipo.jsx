import { useState } from 'react';
import { Coins, Minus, Plus, Sparkles, Trash2 } from 'lucide-react';
import { useAvisos } from '../../../contexto/ContextoAvisos.jsx';
import { HERRAMIENTAS, nombreHerramienta } from '../../../datos/tierramedia/culturas.js';
import { MONEDAS_TM } from '../../../datos/tierramedia/equipo.js';
import { nombreHabilidad } from '../../../datos/tierramedia/habilidades.js';
import { CUALIDAD_POR_CLAVE } from '../../../datos/tierramedia/tesoro.js';
import { RECOMPENSAS, RECOMPENSA_POR_CLAVE } from '../../../datos/tierramedia/virtudes.js';
import { cualidadesActivas, datosDeArma } from '../../motor/equipo.js';
import { dadoDeBendicion, exitosDeBendicion } from '../../motor/tesoro.js';
import { useTiradasHeroe } from '../../hooks/useTiradasHeroe.js';
import { Campo, Chip, Contador, Marcas, Placa, Vacio } from '../ui.jsx';
import { CatalogoEquipo } from './CatalogoEquipo.jsx';
import '../../../estilos/ficha.css';

const CARGA = ['Vas con holgura', 'Vas cargado: −10 pies y peor aguante en el viaje', 'Vas muy cargado: −20 pies y desventaja con el cuerpo'];
const GRUPOS = [['Arma', 'Armas'], ['Armadura', 'Armaduras'], ['Herramienta', 'Herramientas'], ['Equipo', 'Mochila']];
const grupoDe = (o) => (GRUPOS.some(([t]) => t === o.tipo) ? o.tipo : 'Equipo');
const lb = (n) => `${n.toLocaleString('es-ES', { maximumFractionDigits: 1 })} lb`;

// Lo que lleva encima: puesto, en la mochila, el dinero y las piezas que valen una historia.
export function PanelEquipo({ ficha, soloLectura }) {
  const { heroe, derivado, actualizarCampo, agregarA, actualizarEn, eliminarDe } = ficha;
  const { avisar } = useAvisos();
  const [abierto, setAbierto] = useState(false);
  const { carga } = derivado;

  // Una armadura y un escudo a la vez; armas, las que se quiera.
  const ponerse = (o) => {
    if (o.equipado || o.tipo !== 'Armadura') return actualizarEn('equipo', o.id, { equipado: !o.equipado });
    const igual = (x) => x.tipo === 'Armadura' && (x.subtipo === 'Escudo') === (o.subtipo === 'Escudo');
    return actualizarCampo('equipo', heroe.equipo.map((x) => (x.id === o.id ? { ...x, equipado: true } : igual(x) ? { ...x, equipado: false } : x)));
  };

  return (
    <div className="tm-dos">
      <div className="tm-pila">
        <Placa
          titulo="Equipo"
          acciones={!soloLectura && <button type="button" className="pz-btn es-fuerte" onClick={() => setAbierto(true)}><Plus aria-hidden="true" /> Añadir</button>}
        >
          {!heroe.equipo.length && <Vacio titulo="Las manos vacías">Añade armas, armaduras y lo que quieras llevar en la mochila.</Vacio>}
          {GRUPOS.map(([tipo, titulo]) => {
            const cosas = heroe.equipo.filter((o) => grupoDe(o) === tipo);
            return cosas.length ? (
              <section key={tipo} className="mt-3">
                <h3 className="tm-rotulo">{titulo}</h3>
                {cosas.map((o) => (
                  <Objeto key={o.id} objeto={o} ficha={ficha} soloLectura={soloLectura} onPoner={() => ponerse(o)} onQuitar={() => eliminarDe('equipo', o.id)} />
                ))}
              </section>
            ) : null;
          })}
        </Placa>
      </div>

      <div className="tm-pila">
        <Placa titulo="Dinero">
          <div className="ff-monedas">
            {MONEDAS_TM.map(([clave, nombre]) => (
              <label key={clave} data-moneda={clave}>
                <input
                  type="number"
                  min="0"
                  inputMode="numeric"
                  readOnly={soloLectura}
                  value={Math.max(0, Number(heroe.monedas[clave]) || 0)}
                  onFocus={(e) => e.target.select()}
                  onChange={(e) => actualizarCampo('monedas', { ...heroe.monedas, [clave]: Math.max(0, Math.floor(Number(e.target.value) || 0)) })}
                />
                <span>{nombre}</span>
              </label>
            ))}
          </div>
          {!soloLectura && <Mover monedas={heroe.monedas} onMover={(monedas) => actualizarCampo('monedas', monedas)} avisar={avisar} />}
          <p className="tm-nota mt-2"><Coins className="mr-1 inline h-4 w-4" aria-hidden="true" />Nivel de vida: {derivado.cultura?.nivelVida === 'prospero' ? 'próspero' : derivado.cultura?.nivelVida === 'frugal' ? 'frugal' : 'común'}.</p>
        </Placa>

        <Placa titulo="Carga">
          <div className="tm-barra" role="img" aria-label={`${lb(carga.libras)} de ${lb(carga.tope)}`}>
            <span className="es-mancha" style={{ width: `${Math.min(100, (carga.libras / carga.tope) * 100)}%` }} />
            <i style={{ left: `${(carga.ligera / carga.tope) * 100}%` }} />
            <i style={{ left: `${(carga.pesada / carga.tope) * 100}%` }} />
          </div>
          <p className="mt-2">{lb(carga.libras)} de {lb(carga.tope)}. {CARGA[carga.nivel]}.</p>
          <p className="tm-nota">Las marcas están en {lb(carga.ligera)} y {lb(carga.pesada)}. Lo que lleva la montura no cuenta.</p>
        </Placa>

        <Placa titulo="Competencias">
          <dl className="tm-pila">
            {[
              ['Armas', derivado.competencias.armas.map((x) => ({ sencillas: 'sencillas', marciales: 'marciales' })[x] || x.replace(/-/g, ' '))],
              ['Armaduras', derivado.competencias.armaduras.map((x) => x.toLowerCase())],
              ['Herramientas', derivado.competencias.herramientas.map((x) => `${nombreHerramienta(x)}${derivado.competencias.herramientasDobles.includes(x) ? ' (doble)' : ''}`)],
              ['Idiomas', heroe.idiomas],
            ].map(([titulo, cosas]) => (
              <div key={titulo}>
                <dt className="tm-rotulo">{titulo}</dt>
                <dd>{cosas.join(', ') || 'Ninguna'}</dd>
              </div>
            ))}
          </dl>
          {!soloLectura && (
            <details className="tm-rasgo mt-2">
              <summary><span className="tm-rasgo-nombre tm-nota">Cambiar herramientas e idiomas</span></summary>
              <div>
                <Marcas etiqueta="Herramientas" opciones={Object.entries(HERRAMIENTAS)} elegidas={heroe.herramientas} onCambiar={(x) => actualizarCampo('herramientas', x)} />
                <Campo etiqueta="Idiomas" ayuda="Separados por comas">
                  <input className="pz-campo" defaultValue={heroe.idiomas.join(', ')} onBlur={(e) => actualizarCampo('idiomas', e.target.value.split(',').map((x) => x.trim()).filter(Boolean))} />
                </Campo>
              </div>
            </details>
          )}
        </Placa>
      </div>

      {abierto && (
        <CatalogoEquipo
          onCerrar={() => setAbierto(false)}
          onAnadir={(objeto) => {
            const igual = heroe.equipo.find((o) => o.clave && o.clave === objeto.clave && o.tipo === 'Equipo');
            if (igual) actualizarEn('equipo', igual.id, { cantidad: (igual.cantidad || 1) + (objeto.cantidad || 1) });
            else agregarA('equipo', objeto);
            avisar.exito(`${objeto.nombre}: en tu equipo.`);
          }}
        />
      )}
    </div>
  );
}

// No hay cambio entre monedas: se gana o se gasta de una en una.
function Mover({ monedas, onMover, avisar }) {
  const [cantidad, setCantidad] = useState('');
  const [moneda, setMoneda] = useState('pp');
  const n = Math.max(0, Math.floor(Number(cantidad) || 0));
  const mover = (signo) => {
    const queda = (Number(monedas[moneda]) || 0) + signo * n;
    if (queda < 0) return avisar.aviso('No te llega con esa moneda. El cambio lo decide la mesa.');
    onMover({ ...monedas, [moneda]: queda });
    return setCantidad('');
  };
  return (
    <form className="ff-mover" onSubmit={(e) => { e.preventDefault(); if (n) mover(1); }}>
      <input className="pz-campo" type="number" min="0" inputMode="numeric" value={cantidad} onChange={(e) => setCantidad(e.target.value)} placeholder="0" aria-label="Cantidad" />
      <select className="pz-campo" value={moneda} onChange={(e) => setMoneda(e.target.value)} aria-label="Moneda">
        {MONEDAS_TM.map(([clave, nombre]) => <option key={clave} value={clave}>{nombre}</option>)}
      </select>
      <button type="submit" className="pz-btn" disabled={!n}><Plus aria-hidden="true" /> Ganar</button>
      <button type="button" className="pz-btn" disabled={!n} onClick={() => mover(-1)}><Minus aria-hidden="true" /> Gastar</button>
    </form>
  );
}

const sirvePara = (r, o) => r.a.includes(o.tipo === 'Arma' ? 'arma' : o.subtipo === 'Escudo' ? 'escudo' : 'armadura');
const AZOTE = { elfica: 'élfica', enana: 'enana', numenorea: 'de Oesternesse' };

function Objeto({ objeto: o, ficha, soloLectura, onPoner, onQuitar }) {
  const { heroe, derivado, actualizarEn } = ficha;
  const tiradas = useTiradasHeroe(ficha);
  const arma = o.tipo === 'Arma' && datosDeArma(o, heroe);
  const seLleva = o.tipo === 'Arma' || o.tipo === 'Armadura';
  const recompensas = (o.recompensas || []).map((r) => r.clave || r);
  const cambiar = (cambios) => actualizarEn('equipo', o.id, cambios);
  const activas = cualidadesActivas(heroe.nivel);

  return (
    <div className="tm-objeto">
      <div className="min-w-0">
        <b>{o.nombre}</b>{o.cantidad > 1 && ` × ${o.cantidad}`}
        <span className="tm-fila mt-1">
          {arma && <Chip>{arma.danio} {arma.tipo}</Chip>}
          {o.tipo === 'Armadura' && <Chip>{o.subtipo === 'Escudo' ? `+${o.ca_base} CA` : `CA ${o.ca_base}`}</Chip>}
          {o.famosa && <Chip tono="oro" Icono={Sparkles}>{o.famosa.base}, obra {AZOTE[o.famosa.artesania]}</Chip>}
          {o.bendicion && <Chip tono="luna" Icono={Sparkles}>{o.bendicion.habilidades.map(nombreHabilidad).join(' y ')}</Chip>}
          {recompensas.map((r) => <Chip key={r} tono="musgo">{RECOMPENSA_POR_CLAVE[r]?.etiqueta || r}</Chip>)}
        </span>
      </div>
      <div className="tm-acciones justify-end">
        {seLleva && (
          <button type="button" className="tm-marca-opcion" aria-pressed={Boolean(o.equipado)} disabled={soloLectura} onClick={onPoner}>
            {o.tipo === 'Arma' ? (o.equipado ? 'En la mano' : 'Empuñar') : o.equipado ? 'Puesta' : 'Ponerse'}
          </button>
        )}
        {o.bendicion && (
          <button type="button" className="pz-btn" onClick={() => tiradas.tirarDados({ titulo: `Bendición, ${o.nombre}`, notacion: `1${dadoDeBendicion(derivado.bonoCompetencia.valor)}` })}>
            +1{dadoDeBendicion(derivado.bonoCompetencia.valor)}
          </button>
        )}
      </div>
      <details className="tm-ancho">
        <summary className="tm-nota cursor-pointer">{soloLectura ? 'Detalles' : 'Detalles y cambios'}</summary>
        <div className="tm-pila pt-2">
          {o.famosa && (
            <ul className="tm-pila">
              {o.famosa.cualidades.map((c, i) => (
                <li key={c} className={i < activas ? '' : 'opacity-60'}>
                  <b>{CUALIDAD_POR_CLAVE[c]?.etiqueta || c}</b>{i >= activas && ` (despierta al nivel ${i === 1 ? 5 : 9})`}. {CUALIDAD_POR_CLAVE[c]?.texto}
                </li>
              ))}
              {o.famosa.azotes.length > 0 && <li>Azote de {o.famosa.azotes.join(' y ')}.</li>}
            </ul>
          )}
          {o.bendicion && <p>Éxitos mágicos entre descansos largos: {exitosDeBendicion(o, derivado.bonoCompetencia.valor)}.</p>}
          {soloLectura ? (
            <p className="tm-texto">{o.notas || 'Sin notas.'}</p>
          ) : (
            <>
              {seLleva && !o.famosa && (
                <div className="tm-campo">
                  <span>Recompensas</span>
                  <Marcas etiqueta="Recompensas" opciones={RECOMPENSAS.filter((r) => sirvePara(r, o)).map((r) => [r.clave, r.etiqueta])} elegidas={recompensas} onCambiar={(x) => cambiar({ recompensas: x.map((clave) => ({ clave })) })} />
                </div>
              )}
              <div className="tm-campos">
                <Campo etiqueta="Nombre"><input className="pz-campo" value={o.nombre} onChange={(e) => cambiar({ nombre: e.target.value })} maxLength={120} /></Campo>
                <Campo etiqueta="Peso (libras)"><input className="pz-campo" type="number" min="0" step="0.5" value={o.peso ?? 0} onChange={(e) => cambiar({ peso: Math.max(0, Number(e.target.value) || 0) })} /></Campo>
              </div>
              <Campo etiqueta="Notas"><textarea className="pz-campo" rows={2} value={o.notas || ''} onChange={(e) => cambiar({ notas: e.target.value })} /></Campo>
              <div className="tm-fila es-ancha">
                <span className="tm-fila">Cantidad <Contador etiqueta={o.nombre} valor={o.cantidad || 1} minimo={1} onCambiar={(cantidad) => cambiar({ cantidad })} /></span>
                <button type="button" className="tm-marca-opcion" aria-pressed={Boolean(o.en_montura)} onClick={() => cambiar({ en_montura: !o.en_montura })}>Lo lleva la montura</button>
                <button type="button" className="pz-btn" onClick={onQuitar}><Trash2 aria-hidden="true" /> Quitar</button>
              </div>
            </>
          )}
        </div>
      </details>
    </div>
  );
}
