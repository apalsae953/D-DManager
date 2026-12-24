import { Shield, Heart, Zap, Target, Eye, Swords, Gauge, Flame } from 'lucide-react';
import { Placa, Estadistica, CampoCalculado, Chip } from '../ui.jsx';
import { modificadorCaracteristica, resolverValorCaracteristica, SRD } from '../../../motor/index.js';
import { MANIPULACION_EM, AVANCES } from '../../../datos/jujutsu/reglas.js';
import { EstadoCombate } from '../../../components/combate/EstadoCombate.jsx';
import { useTiradasFicha } from '../../../hooks/useTiradasFicha.js';
import { dadosConNumeros } from '../../motor/propias.js';
import { AccesosTurnos } from '../taller/Usar.jsx';
import { PanelAtaques } from './PanelAtaques.jsx';

const CARACTERISTICAS_JJK = [
  { clave: 'fue', nombre: 'Fuerza', corto: 'FUE' },
  { clave: 'des', nombre: 'Destreza', corto: 'DES' },
  { clave: 'con', nombre: 'Constitución', corto: 'CON' },
  { clave: 'int', nombre: 'Inteligencia', corto: 'INT' },
  { clave: 'sab', nombre: 'Sabiduría', corto: 'SAB' },
  { clave: 'car', nombre: 'Carisma', corto: 'CAR' },
];

const NOMBRES_HABILIDAD = {
  acrobacias: 'Acrobacias',
  trato_con_animales: 'Trato con Animales',
  arcanos: 'Arcanos',
  atletismo: 'Atletismo',
  engano: 'Engaño',
  historia: 'Historia',
  perspicacia: 'Perspicacia',
  intimidacion: 'Intimidación',
  investigacion: 'Investigación',
  medicina: 'Medicina',
  naturaleza: 'Naturaleza',
  percepcion: 'Percepción',
  interpretacion: 'Interpretación',
  persuasion: 'Persuasión',
  religion: 'Religión',
  juego_de_manos: 'Juego de Manos',
  sigilo: 'Sigilo',
  supervivencia: 'Supervivencia',
};

const conSigno = (valor) => (valor >= 0 ? `+${valor}` : `${valor}`);

// Panel de características, energía maldita, defensas y habilidades.
export function PanelEstadisticas({
  hechicero,
  derivado,
  actualizarCampo,
  alternarAnulacion,
  gastarEM,
  recuperarEM,
  descansar,
  usarRasgo,
  agregarA,
  actualizarEn,
  eliminarDe,
  soloLectura,
}) {
  const em = derivado.energiaMaldita;
  const { prueba, salvacion } = useTiradasFicha(hechicero);

  // Un toque en el punto recorre: sin competencia → competente → pericia.
  const ciclarCompetencia = (clave) => {
    const { competente = [], pericia = [] } = hechicero.competencias_habilidad || {};
    const sin = (lista) => lista.filter((c) => c !== clave);
    if (pericia.includes(clave)) actualizarCampo('competencias_habilidad', { competente: sin(competente), pericia: sin(pericia) });
    else if (competente.includes(clave)) actualizarCampo('competencias_habilidad', { competente, pericia: [...pericia, clave] });
    else actualizarCampo('competencias_habilidad', { competente: [...competente, clave], pericia });
  };

  return (
    <div className="space-y-5">
      {/* --- Estado durante la partida ---------------------------------------- */}
      {!soloLectura && (
        <Placa className="px-4 py-4">
          <EstadoCombate
            ficha={hechicero}
            derivado={derivado}
            actualizarCampo={actualizarCampo}
            modCon={modificadorCaracteristica(resolverValorCaracteristica(hechicero.caracteristicas.con))}
            salvacionCon={derivado.salvaciones.con}
            alDescansoLargo={() => descansar(true)}
            alDescansoCorto={() => descansar(false)}
            accesosTurnos={<AccesosTurnos juego={{ hechicero, derivado, usarRasgo }} />}
            formula={(dados) => dadosConNumeros(dados, hechicero, derivado)}
            // El manual deja cambiar dados de golpe por EM en un descanso corto,
            // uno por punto y como mucho la mitad de los que tengas.
            recursoCorto={
              em.disponible
                ? {
                    etiqueta: 'Gastar 1 dado de golpe para recuperar 1 EM',
                    agotado: em.actual >= em.maximo || derivado.puntosVida.dadosGolpe.usados >= Math.max(1, Math.floor(hechicero.nivel / 2)),
                    alUsar: () => {
                      recuperarEM(1);
                      actualizarCampo('puntos_vida', {
                        ...hechicero.puntos_vida,
                        dados_golpe_usados: derivado.puntosVida.dadosGolpe.usados + 1,
                      });
                    },
                  }
                : null
            }
          />
        </Placa>
      )}

      {/* --- Defensas y combate ------------------------------------------------ */}
      <div className={`grid grid-cols-2 gap-3 ${em.disponible ? 'lg:grid-cols-4' : 'sm:grid-cols-3'}`}>
        <CampoCalculado
          etiqueta="Vida"
          Icono={Heart}
          valorCalculado={derivado.puntosVida.maximo}
          anulacion={hechicero.puntos_vida?.anulacion}
          onCambiar={(activada, valor) => alternarAnulacion('puntos_vida', activada, valor)}
          detalle={`${derivado.puntosVida.actual} actuales · d${derivado.puntosVida.tamanoDadoGolpe}`}
        />
        <CampoCalculado
          etiqueta="Armadura"
          Icono={Shield}
          valorCalculado={derivado.claseArmadura.valor}
          anulacion={hechicero.clase_armadura?.anulacion}
          onCambiar={(activada, valor) => alternarAnulacion('clase_armadura', activada, valor)}
          detalle={derivado.claseArmadura.desglose}
        />
        <CampoCalculado
          etiqueta="Competencia"
          Icono={Gauge}
          valorCalculado={derivado.bonoCompetencia.valor}
          anulacion={hechicero.bono_competencia?.anulacion}
          onCambiar={(activada, valor) => alternarAnulacion('bono_competencia', activada, valor)}
        />
        <Estadistica etiqueta="Iniciativa" valor={conSigno(derivado.modificadorIniciativa)} Icono={Zap} />
        <CampoCalculado
          etiqueta="Percepción"
          Icono={Eye}
          valorCalculado={derivado.percepcionPasiva.valor}
          anulacion={hechicero.percepcion_pasiva?.anulacion}
          onCambiar={(activada, valor) => alternarAnulacion('percepcion_pasiva', activada, valor)}
        />
        <Estadistica
          etiqueta="Dados de golpe"
          valor={`${hechicero.nivel}d${derivado.puntosVida.tamanoDadoGolpe}`}
          Icono={Swords}
          detalle={derivado.clase?.etiqueta}
        />
        {em.disponible && (
          <>
            <Estadistica etiqueta="CD de EM" valor={em.cd.valor} Icono={Target} tono="maldito" detalle="8 + mod. EM + competencia" />
            <Estadistica etiqueta="Ataque de EM" valor={conSigno(em.ataque)} Icono={Swords} tono="maldito" detalle="mod. EM + competencia" />
          </>
        )}
      </div>

      {/* --- Ataques ------------------------------------------------------------- */}
      {!soloLectura && (
        <PanelAtaques
          hechicero={hechicero}
          derivado={derivado}
          actualizarCampo={actualizarCampo}
          gastarEM={gastarEM}
          agregarA={agregarA}
          actualizarEn={actualizarEn}
          eliminarDe={eliminarDe}
        />
      )}

      {/* --- Características --------------------------------------------------- */}
      <Placa className="px-4 py-4">
        <h4 className="jj-etiqueta mb-3">Características</h4>
        <div className="grid grid-cols-3 gap-2 sm:grid-cols-4 lg:grid-cols-7">
          {CARACTERISTICAS_JJK.map((car) => (
            <BloqueCaracteristica
              key={car.clave}
              caracteristica={car}
              entrada={hechicero.caracteristicas[car.clave]}
              salvacion={derivado.salvaciones[car.clave]}
              competente={(hechicero.competencias_salvacion || []).includes(car.clave)}
              soloLectura={soloLectura}
              onPrueba={(mod) => prueba(`Prueba de ${car.nombre}`, mod)}
              onSalvacion={() => salvacion(`Salvación de ${car.nombre}`, derivado.salvaciones[car.clave], car.clave)}
              onCambiar={(valor) => actualizarCampo(`caracteristicas.${car.clave}.base`, valor)}
              onAlternarSalvacion={() => {
                if (soloLectura) return;
                const actual = hechicero.competencias_salvacion || [];
                actualizarCampo(
                  'competencias_salvacion',
                  actual.includes(car.clave) ? actual.filter((c) => c !== car.clave) : [...actual, car.clave]
                );
              }}
            />
          ))}

          {/* La Energía Maldita se presenta como séptima puntuación */}
          <BloqueEnergiaMaldita
            hechicero={hechicero}
            derivado={derivado}
            soloLectura={soloLectura}
            onCambiar={(valor) => actualizarCampo('caracteristicas.em.base', valor)}
            onCambiarVinculo={(valor) => actualizarCampo('energia_maldita.caracteristica_vinculada', valor)}
          />
        </div>

        {em.disponible && em.maximoRendimiento && (
          <p className="mt-3 flex items-center gap-2 rounded border border-sello-500/35 bg-sello-500/[0.08] px-3 py-2 text-xs text-sello-300">
            <Flame className="h-3.5 w-3.5 shrink-0" />
            Puntuación de EM 20: tienes acceso a Máximo Rendimiento.
          </p>
        )}
      </Placa>

      {/* --- Habilidades -------------------------------------------------------- */}
      <Placa className="px-4 py-4">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h4 className="jj-etiqueta">Habilidades</h4>
          {!soloLectura && (
            <span className="text-[10px] text-[color:var(--jj-tinta-tenue)]">
              Toca una habilidad para tirarla y su punto para cambiar la competencia
            </span>
          )}
        </div>
        <div className="grid gap-1 sm:grid-cols-2 lg:grid-cols-3">
          {Object.keys(SRD.HABILIDAD_POR_CARACTERISTICA).map((clave) => {
            const competente = hechicero.competencias_habilidad?.competente?.includes(clave);
            const pericia = hechicero.competencias_habilidad?.pericia?.includes(clave);
            return (
              <div key={clave} className="flex items-center rounded transition-colors hover:bg-white/[0.04]">
                <button
                  type="button"
                  disabled={soloLectura}
                  onClick={() => ciclarCompetencia(clave)}
                  aria-label={`${NOMBRES_HABILIDAD[clave]}: ${pericia ? 'pericia' : competente ? 'competente' : 'sin competencia'}. Cambiar`}
                  className="grid h-9 w-9 shrink-0 place-items-center"
                >
                  <span
                    aria-hidden="true"
                    className={`h-2.5 w-2.5 rounded-full ${
                      pericia ? 'bg-sello-400 ring-2 ring-sello-400/30' : competente ? 'bg-maldito-400' : 'bg-white/20'
                    }`}
                  />
                </button>
                <button
                  type="button"
                  onClick={() => prueba(NOMBRES_HABILIDAD[clave], derivado.habilidades[clave])}
                  className="flex min-w-0 flex-1 items-center gap-2 py-1.5 pr-2 text-left text-sm"
                >
                <span className="min-w-0 flex-1 texto-entero text-[color:var(--jj-tinta-media)]">
                  {NOMBRES_HABILIDAD[clave]}
                </span>
                <span className="shrink-0 font-mono text-xs text-[color:var(--jj-tinta)]">
                  {conSigno(derivado.habilidades[clave])}
                </span>
                <span className="w-8 shrink-0 text-right text-[10px] uppercase text-[color:var(--jj-tinta-tenue)]">
                  {SRD.HABILIDAD_POR_CARACTERISTICA[clave]}
                </span>
                </button>
              </div>
            );
          })}
        </div>
      </Placa>

      {/* --- Manipulación de energía y avances ---------------------------------- */}
      {em.disponible && (
        <Placa className="px-4 py-4">
          <h4 className="jj-etiqueta mb-3">Manipulación de Energía Maldita y Avances</h4>

          <div className="mb-4 flex flex-wrap gap-2">
            {MANIPULACION_EM.map((nivel) => {
              const activo = hechicero.energia_maldita.manipulacion === nivel.clave;
              return (
                <button
                  key={nivel.clave}
                  type="button"
                  disabled={soloLectura}
                  onClick={() => actualizarCampo('energia_maldita.manipulacion', nivel.clave)}
                  className={`jj-chip transition-colors ${
                    activo ? 'border-maldito-500/60 bg-maldito-500/15 text-maldito-200' : ''
                  }`}
                  title={nivel.requisito}
                >
                  {nivel.etiqueta}
                </button>
              );
            })}
          </div>

          {(() => {
            const nivel = MANIPULACION_EM.find((n) => n.clave === hechicero.energia_maldita.manipulacion);
            if (!nivel) return null;
            return (
              <div className="rounded border border-maldito-500/20 bg-maldito-500/[0.06] px-3 py-2.5">
                <p className="text-[10px] uppercase tracking-widest text-[color:var(--jj-tinta-tenue)]">
                  Requisito: {nivel.requisito}
                </p>
                <ul className="mt-2 space-y-1 text-xs leading-relaxed text-[color:var(--jj-tinta-media)]">
                  {nivel.efectos.map((efecto) => (
                    <li key={efecto} className="flex gap-2">
                      <span aria-hidden="true" className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-maldito-500" />
                      {efecto}
                    </li>
                  ))}
                </ul>
              </div>
            );
          })()}

          <div className="mt-4 grid gap-3 sm:grid-cols-3">
            <ContadorAvance
              etiqueta="Avances"
              valor={hechicero.avances.total}
              soloLectura={soloLectura}
              onCambiar={(v) => actualizarCampo('avances.total', v)}
            />
            <ContadorAvance
              etiqueta="Flashes Negros"
              valor={hechicero.avances.flashes_negros}
              soloLectura={soloLectura}
              onCambiar={(v) => actualizarCampo('avances.flashes_negros', v)}
            />
            <Placa className="flex items-center justify-between gap-2 px-3 py-2.5">
              <span className="jj-etiqueta">La Zona</span>
              <label className="flex items-center gap-2 text-xs text-[color:var(--jj-tinta-media)]">
                <input
                  type="checkbox"
                  checked={hechicero.avances.zona_activa}
                  disabled={soloLectura}
                  onChange={(e) => actualizarCampo('avances', { ...hechicero.avances, zona_activa: e.target.checked, zona_cargas: e.target.checked ? 1 : 0 })}
                  className="h-4 w-4 accent-maldito-400"
                />
                Activa
              </label>
            </Placa>
          </div>

          {hechicero.avances.zona_activa && (
            <div className="mt-3 flex flex-wrap gap-1.5">
              {AVANCES.zona.beneficios.map((beneficio) => (
                <Chip key={beneficio} tono="maldito">
                  {beneficio}
                </Chip>
              ))}
            </div>
          )}
        </Placa>
      )}
    </div>
  );
}

function BloqueCaracteristica({ caracteristica, entrada, salvacion, competente, soloLectura, onPrueba, onSalvacion, onCambiar, onAlternarSalvacion }) {
  const valor = resolverValorCaracteristica(entrada);
  const modificador = modificadorCaracteristica(valor);

  return (
    <Placa className="px-2 py-2.5 text-center">
      <span className="jj-etiqueta block">{caracteristica.corto}</span>
      <button
        type="button"
        onClick={() => onPrueba(modificador)}
        title={`Tirar prueba de ${caracteristica.nombre}`}
        className="tirable sin-minimo-tactil mt-1 px-2 font-mincho text-2xl font-bold leading-tight"
      >
        {conSigno(modificador)}
      </button>
      {soloLectura ? (
        <div className="mt-1 text-xs text-[color:var(--jj-tinta-tenue)]">{valor}</div>
      ) : (
        <input
          type="number"
          min="1"
          max="40"
          value={entrada?.base ?? 10}
          onChange={(e) => onCambiar(Number(e.target.value) || 0)}
          aria-label={caracteristica.nombre}
          className="jj-input mt-1 px-1 py-0.5 text-center text-xs"
        />
      )}
      <div className="mt-1.5 flex items-center justify-center">
        <button
          type="button"
          disabled={soloLectura}
          onClick={onAlternarSalvacion}
          aria-label={`Salvación de ${caracteristica.nombre}: ${competente ? 'competente' : 'sin competencia'}. Cambiar`}
          className="grid h-9 w-8 shrink-0 place-items-center"
        >
          <span aria-hidden="true" className={`h-2 w-2 rounded-full ${competente ? 'bg-maldito-400' : 'bg-white/20'}`} />
        </button>
        <button
          type="button"
          onClick={onSalvacion}
          title={`Tirar salvación de ${caracteristica.nombre}`}
          className={`tirable px-1 text-[11px] font-semibold ${competente ? 'text-maldito-200' : 'text-[color:var(--jj-tinta-media)]'}`}
        >
          Salv {conSigno(salvacion)}
        </button>
      </div>
    </Placa>
  );
}

function BloqueEnergiaMaldita({ hechicero, derivado, soloLectura, onCambiar, onCambiarVinculo }) {
  const em = derivado.energiaMaldita;
  const vinculo = hechicero.energia_maldita.caracteristica_vinculada;

  return (
    <Placa
      className={`px-2 py-2.5 text-center ${em.disponible ? 'border-maldito-500/35 bg-maldito-500/[0.07]' : 'opacity-60'}`}
    >
      <span className="jj-etiqueta block text-maldito-400">EM</span>
      <div className={`mt-1 font-mincho text-2xl font-bold leading-none ${em.disponible ? 'jj-texto-energia' : ''}`}>
        {em.disponible ? conSigno(em.modificador) : '—'}
      </div>
      {soloLectura || vinculo !== 'propia' ? (
        <div className="mt-1 text-xs text-[color:var(--jj-tinta-tenue)]">{em.disponible ? em.puntuacion : 'N/A'}</div>
      ) : (
        <input
          type="number"
          min="1"
          max="20"
          value={hechicero.caracteristicas.em?.base ?? 10}
          onChange={(e) => onCambiar(Number(e.target.value) || 0)}
          aria-label="Puntuación de Energía Maldita"
          className="jj-input mt-1 px-1 py-0.5 text-center text-xs"
        />
      )}
      {!soloLectura && (
        <select
          value={vinculo}
          onChange={(e) => onCambiarVinculo(e.target.value)}
          aria-label="Característica vinculada a la Energía Maldita"
          className="jj-input mt-1.5 appearance-none px-1 py-0.5 text-center text-[10px]"
        >
          <option value="propia">Propia</option>
          <option value="sab">SAB</option>
          <option value="car">CAR</option>
        </select>
      )}
    </Placa>
  );
}

function ContadorAvance({ etiqueta, valor, soloLectura, onCambiar }) {
  return (
    <Placa className="flex items-center justify-between gap-2 px-3 py-2.5">
      <span className="jj-etiqueta">{etiqueta}</span>
      {soloLectura ? (
        <span className="font-mincho text-lg font-bold">{valor}</span>
      ) : (
        <input
          type="number"
          min="0"
          value={valor}
          onChange={(e) => onCambiar(Number(e.target.value) || 0)}
          aria-label={etiqueta}
          className="jj-input w-20 py-0.5 text-center text-sm"
        />
      )}
    </Placa>
  );
}
