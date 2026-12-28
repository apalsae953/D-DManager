import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { BedDouble, Brain, Coffee, Heart, Minus, Plus, Shield, Skull, Swords } from 'lucide-react';
import { useAvisos } from '../../contexto/ContextoAvisos.jsx';
import { useTiradasFicha } from '../../hooks/useTiradasFicha.js';
import { CONDICIONES } from '../../datos/datosCreacion.js';
import { CONDICIONES_INFO, NIVELES_AGOTAMIENTO } from '../../datos/condiciones.js';
import {
  aplicarDanio, cdConcentracion, curar, descansoCorto, descansoLargo, ganarTemporales, resolverSalvacionMuerte, SALVACIONES_MUERTE_VACIAS,
} from '../../motor/estadoCombate.js';
import { lanzarMomento } from '../../piezas3d/momentos.js';
import { Turnos } from './Turnos.jsx';

// Todo lo que cambia durante una partida: vida, muerte, condiciones,
// concentración y descansos. Lo comparten las fichas de los tres modos, que
// solo aportan lo suyo (`alDescansoLargo`, `alDescansoCorto`, `recursoCorto`,
// `textoDescansoLargo`, `accesosTurnos` y `formula`, que pone los números de la ficha en unos dados).
export function EstadoCombate({ ficha, derivado, actualizarCampo, modCon = 0, salvacionCon = 0, alDescansoLargo, alDescansoCorto, textoDescansoLargo, recursoCorto, accesosTurnos, formula }) {
  const { avisar, confirmar } = useAvisos();
  const { salvacion, tirarPrueba } = useTiradasFicha(ficha);
  const [cantidad, setCantidad] = useState('');
  const [cdPendiente, setCdPendiente] = useState(null);
  const [descansando, setDescansando] = useState(false);

  const vida = derivado.puntosVida;
  const muerte = { ...SALVACIONES_MUERTE_VACIAS, ...ficha.salvaciones_muerte };
  const condiciones = ficha.condiciones || [];
  const agotamiento = Number(ficha.agotamiento) || 0;
  const porcentaje = vida.maximo ? (vida.actual / vida.maximo) * 100 : 0;
  const moribundo = vida.actual === 0;

  const guardar = (cambios) => Object.entries(cambios).forEach(([clave, valor]) => actualizarCampo(clave, valor));
  const guardarVida = (cambios) => actualizarCampo('puntos_vida', { ...ficha.puntos_vida, ...cambios });
  const cifra = Math.max(0, Math.floor(Number(cantidad) || 0));

  const recibirDanio = () => {
    if (!cifra) return;
    // A 0 puntos de golpe, recibir daño cuenta como una salvación fallida.
    if (moribundo && !vida.temporales) {
      actualizarCampo('salvaciones_muerte', { ...muerte, fallos: Math.min(3, muerte.fallos + 1) });
      setCantidad('');
      return;
    }
    const resultado = aplicarDanio({ actual: vida.actual, temporales: vida.temporales }, cifra);
    guardarVida({ actual: resultado.actual, temporales: resultado.temporales });
    setCantidad('');
    if (resultado.actual === 0) {
      const instantanea = resultado.exceso >= vida.maximo;
      actualizarCampo('salvaciones_muerte', instantanea ? { exitos: 0, fallos: 3 } : { ...SALVACIONES_MUERTE_VACIAS });
      if (ficha.concentracion) actualizarCampo('concentracion', '');
      setCdPendiente(null);
      avisar.error(
        instantanea ? 'El daño sobrante iguala tu máximo: muerte instantánea.' : 'Has caído a 0. Empiezan las salvaciones de muerte.'
      );
    } else if (ficha.concentracion) {
      setCdPendiente(cdConcentracion(cifra));
    }
  };

  const recibirCura = () => {
    if (!cifra) return;
    guardarVida({ actual: curar(vida, cifra) });
    if (moribundo) actualizarCampo('salvaciones_muerte', { ...SALVACIONES_MUERTE_VACIAS });
    setCantidad('');
  };

  const recibirTemporales = () => {
    if (!cifra) return;
    guardarVida({ temporales: ganarTemporales(vida.temporales, cifra) });
    setCantidad('');
  };

  const tirarMuerte = () => {
    const { natural } = tirarPrueba({ titulo: 'Salvación de muerte' });
    const { desenlace, ...nuevas } = resolverSalvacionMuerte(muerte, natural);
    actualizarCampo('salvaciones_muerte', nuevas);
    if (desenlace === 'recupera') {
      guardarVida({ actual: 1 });
      avisar.exito('¡20 natural! Recuperas 1 punto de golpe y vuelves en ti.');
    } else if (desenlace === 'estable') avisar.exito('Tres éxitos: estás estable.');
    else if (desenlace === 'muere') avisar.error('Tres fallos.', { titulo: 'Has muerto' });
  };

  const mantenerConcentracion = () => {
    const cd = cdPendiente;
    const { total } = salvacion(`Concentración · CD ${cd}`, salvacionCon, 'con');
    setCdPendiente(null);
    if (total >= cd) avisar.exito(`Mantienes la concentración en ${ficha.concentracion}.`);
    else {
      actualizarCampo('concentracion', '');
      avisar.aviso(`Pierdes la concentración en ${ficha.concentracion}.`);
    }
  };

  const descansarLargo = async () => {
    const seguir = await confirmar({
      titulo: '¿Descanso largo?',
      mensaje: textoDescansoLargo || `Recuperas toda la vida, la mitad de los dados de golpe, ${alDescansoLargo ? 'la energía maldita, los usos de tus rasgos' : 'los espacios de conjuro'} y un nivel de agotamiento.`,
      textoConfirmar: 'Descansar',
      peligro: false,
    });
    if (!seguir) return;
    guardar(descansoLargo(ficha));
    alDescansoLargo?.();
    setCdPendiente(null);
    lanzarMomento('descanso');
    avisar.exito('Descanso largo completado.');
  };

  const alternarCondicion = (nombre) =>
    actualizarCampo('condiciones', condiciones.includes(nombre) ? condiciones.filter((c) => c !== nombre) : [...condiciones, nombre]);

  return (
    <div className="ec">
      {/* --- Vida ------------------------------------------------------------- */}
      <section>
        <div className="flex items-end justify-between gap-3">
          <p className="ec-vida">
            <strong>{vida.actual}</strong>
            <span>/ {vida.maximo}</span>
            {vida.temporales > 0 && <em title="Puntos de golpe temporales">+{vida.temporales} temporales</em>}
          </p>
          <p className="ec-dg" title="Dados de golpe disponibles">
            {vida.dadosGolpe.total - vida.dadosGolpe.usados}/{vida.dadosGolpe.total} d{vida.tamanoDadoGolpe}
          </p>
        </div>

        <div className="ec-barra" role="meter" aria-label="Puntos de golpe" aria-valuemin={0} aria-valuemax={vida.maximo} aria-valuenow={vida.actual}>
          <span className={porcentaje <= 25 ? 'es-critica' : porcentaje <= 50 ? 'es-baja' : ''} style={{ transform: `scaleX(${porcentaje / 100})` }} />
        </div>

        <form
          className="ec-acciones"
          onSubmit={(e) => {
            e.preventDefault();
            recibirDanio();
          }}
        >
          <input
            type="number"
            min="0"
            inputMode="numeric"
            value={cantidad}
            onChange={(e) => setCantidad(e.target.value)}
            placeholder="0"
            aria-label="Cantidad de puntos de golpe"
          />
          <button type="submit" className="es-danio" disabled={!cifra}>
            <Swords className="h-4 w-4" /> Daño
          </button>
          <button type="button" className="es-cura" disabled={!cifra} onClick={recibirCura}>
            <Heart className="h-4 w-4" /> Curar
          </button>
          <button type="button" disabled={!cifra} onClick={recibirTemporales}>
            <Shield className="h-4 w-4" /> Temporal
          </button>
        </form>
      </section>

      {/* --- A las puertas de la muerte ---------------------------------------- */}
      {moribundo && (
        <section className="ec-muerte">
          <Skull className="h-6 w-6 shrink-0" />
          <div className="flex flex-1 flex-wrap items-center gap-x-6 gap-y-2">
            <Marcas etiqueta="Éxitos" total={muerte.exitos} onCambiar={(n) => actualizarCampo('salvaciones_muerte', { ...muerte, exitos: n })} />
            <Marcas etiqueta="Fallos" total={muerte.fallos} esFallo onCambiar={(n) => actualizarCampo('salvaciones_muerte', { ...muerte, fallos: n })} />
          </div>
          <button type="button" onClick={tirarMuerte} disabled={muerte.fallos >= 3 || muerte.exitos >= 3}>
            Tirar salvación
          </button>
        </section>
      )}

      <Turnos ficha={ficha} actualizarCampo={actualizarCampo} formula={formula}>
        {accesosTurnos}
      </Turnos>

      {/* --- Concentración ----------------------------------------------------- */}
      <section className="ec-linea">
        <label className="ec-concentracion">
          <Brain className="h-4 w-4 shrink-0" />
          <input
            value={ficha.concentracion || ''}
            onChange={(e) => actualizarCampo('concentracion', e.target.value)}
            placeholder="Concentrado en…"
            aria-label="Efecto en el que te concentras"
          />
        </label>
        {cdPendiente && ficha.concentracion && (
          <button type="button" className="es-aviso" onClick={mantenerConcentracion}>
            Salvar CD {cdPendiente}
          </button>
        )}
        <button type="button" onClick={() => setDescansando(true)}>
          <Coffee className="h-4 w-4" /> Descanso corto
        </button>
        <button type="button" onClick={descansarLargo}>
          <BedDouble className="h-4 w-4" /> Descanso largo
        </button>
      </section>

      {/* --- Condiciones ------------------------------------------------------- */}
      <section>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="ec-titulo">Condiciones</h3>
          <div className="ec-agotamiento" title={NIVELES_AGOTAMIENTO[agotamiento]}>
            Agotamiento
            <button type="button" aria-label="Menos agotamiento" disabled={agotamiento === 0} onClick={() => actualizarCampo('agotamiento', agotamiento - 1)}>
              <Minus className="h-3.5 w-3.5" />
            </button>
            <strong>{agotamiento}</strong>
            <button type="button" aria-label="Más agotamiento" disabled={agotamiento === 6} onClick={() => actualizarCampo('agotamiento', agotamiento + 1)}>
              <Plus className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
        <div className="ec-condiciones">
          {CONDICIONES.map((nombre) => (
            <button key={nombre} type="button" aria-pressed={condiciones.includes(nombre)} title={CONDICIONES_INFO[nombre]?.texto} onClick={() => alternarCondicion(nombre)}>
              {nombre}
            </button>
          ))}
        </div>
        {(condiciones.length > 0 || agotamiento > 0) && (
          <ul className="ec-efectos">
            {condiciones.map((nombre) => (
              <li key={nombre}>
                <strong>{nombre}.</strong> {CONDICIONES_INFO[nombre]?.texto}
              </li>
            ))}
            {agotamiento > 0 && (
              <li>
                <strong>Agotamiento {agotamiento}.</strong> {NIVELES_AGOTAMIENTO.slice(1, agotamiento + 1).join(' ')}
              </li>
            )}
          </ul>
        )}
      </section>

      {descansando && (
        <DescansoCorto
          ficha={ficha}
          vida={vida}
          modCon={modCon}
          recurso={recursoCorto}
          guardar={guardar}
          alTerminar={alDescansoCorto}
          onCerrar={() => setDescansando(false)}
        />
      )}
    </div>
  );
}

function Marcas({ etiqueta, total, esFallo = false, onCambiar }) {
  return (
    <div className="flex items-center gap-2">
      <span className="text-sm font-semibold">{etiqueta}</span>
      {[1, 2, 3].map((n) => (
        <button
          key={n}
          type="button"
          aria-label={`${etiqueta}: ${n}`}
          aria-pressed={total >= n}
          onClick={() => onCambiar(total === n ? n - 1 : n)}
          className={`ec-marca sin-minimo-tactil ${esFallo ? 'es-fallo' : ''}`}
        />
      ))}
    </div>
  );
}

// Descanso corto: cada dado de golpe se tira y se aplica al momento, como en la
// mesa. Al terminar vuelve la Magia de Pacto de quien la tenga.
function DescansoCorto({ ficha, vida, modCon, recurso, guardar, alTerminar, onCerrar }) {
  const { tirarDados } = useTiradasFicha(ficha);
  const libres = vida.dadosGolpe.total - vida.dadosGolpe.usados;
  const lleno = vida.actual >= vida.maximo;

  useEffect(() => {
    const alPulsar = (e) => e.key === 'Escape' && onCerrar();
    document.addEventListener('keydown', alPulsar);
    return () => document.removeEventListener('keydown', alPulsar);
  }, [onCerrar]);

  const gastarDado = () => {
    const tirada = tirarDados({ titulo: 'Dado de golpe', notacion: `1d${vida.tamanoDadoGolpe}`, extra: modCon });
    const { puntos_vida } = descansoCorto(ficha, { dadosGastados: 1, curacion: Math.max(0, tirada.total), vida });
    guardar({ puntos_vida });
  };

  const terminar = () => {
    guardar(descansoCorto(ficha, { vida }));
    alTerminar?.();
    onCerrar();
  };

  return createPortal(
    <div className="ec-velo" onClick={onCerrar}>
      <div role="dialog" aria-modal="true" aria-labelledby="titulo-descanso" className="ec-dialogo" onClick={(e) => e.stopPropagation()}>
        <h2 id="titulo-descanso" className="ec-titulo text-lg">
          Descanso corto
        </h2>
        <p className="mt-1 text-sm opacity-80">
          Vida {vida.actual}/{vida.maximo}. Te quedan {libres} dados de golpe.
        </p>
        <div className="mt-4 grid gap-2">
          <button type="button" className="es-cura" onClick={gastarDado} disabled={!libres || lleno} autoFocus>
            <Heart className="h-4 w-4" /> {lleno ? 'Ya estás al máximo' : `Gastar 1d${vida.tamanoDadoGolpe} para curar`}
          </button>
          {recurso && (
            <button type="button" onClick={recurso.alUsar} disabled={!libres || recurso.agotado}>
              {recurso.etiqueta}
            </button>
          )}
          <button type="button" onClick={terminar}>
            Terminar descanso
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}
