import { Crosshair, Flame, Star, Swords } from 'lucide-react';
import { EstadoCombate } from '../../../components/combate/EstadoCombate.jsx';
import { CARACTERISTICAS_TM, HABILIDADES_TM, SIGLA_CARACTERISTICA } from '../../../datos/tierramedia/habilidades.js';
import { useTiradasHeroe } from '../../hooks/useTiradasHeroe.js';
import { ataquesDe, estorboDe, golpesPorTurno } from '../../motor/equipo.js';
import { habilidadesCompetentes, rasgosDeHeroe } from '../../motor/heroe.js';
import { CifraFijable, Chip, conSigno, Placa, Vacio } from '../ui.jsx';
import { Rasgo } from './Rasgo.jsx';

const VECES = ['Sin competencia', 'Competente', 'Doble competencia'];

// Lo que hace falta en la mesa: vida, cifras, pruebas, ataques y lo que se gasta.
export function PanelHeroe({ ficha, comunidad, soloLectura, irA }) {
  const { heroe, derivado, actualizarCampo, alternarAnulacion, descansar, cambiar, apoyo, setApoyo } = ficha;
  const tiradas = useTiradasHeroe(ficha);
  const ataques = ataquesDe(heroe);
  const golpes = golpesPorTurno(heroe);
  const conUsos = rasgosDeHeroe(heroe).flatMap((g) => g.rasgos).filter((r) => r.usos);
  const base = heroe.competencias_habilidad;
  const { competente, pericia } = habilidadesCompetentes(heroe);
  const estorbo = estorboDe(heroe);

  // Ninguna, competente, doble y vuelta a empezar.
  const alternarHabilidad = (clave) => {
    const estaba = base.competente.includes(clave);
    const doble = base.pericia.includes(clave);
    actualizarCampo('competencias_habilidad', {
      competente: estaba && doble ? base.competente.filter((x) => x !== clave) : estaba ? base.competente : [...base.competente, clave],
      pericia: estaba && !doble ? [...base.pericia, clave] : base.pericia.filter((x) => x !== clave),
    });
  };
  const alternarSalvacion = (c) => actualizarCampo('competencias_salvacion', heroe.competencias_salvacion.includes(c) ? heroe.competencias_salvacion.filter((x) => x !== c) : [...heroe.competencias_salvacion, c]);

  return (
    <div className="tm-pila">
      <div className="tm-cifras">
        <CifraFijable etiqueta="Clase de armadura" valor={derivado.claseArmadura.valor} detalle={derivado.claseArmadura.desglose.map(([n, v]) => `${n} ${v}`).join(' + ')} anulacion={heroe.clase_armadura?.anulacion} onFijar={!soloLectura && ((si, n) => alternarAnulacion('clase_armadura', si, n))} />
        <CifraFijable etiqueta="Iniciativa" valor={derivado.modificadorIniciativa} prefijo="+" onTirar={() => tiradas.prueba('Iniciativa', derivado.modificadorIniciativa, 'des')} />
        <CifraFijable etiqueta="Velocidad (pies)" valor={derivado.velocidad} detalle={derivado.carga.frena ? `La carga te quita ${derivado.carga.frena} pies` : undefined} />
        <CifraFijable etiqueta="Competencia" valor={derivado.bonoCompetencia.valor} prefijo="+" anulacion={heroe.bono_competencia?.anulacion} onFijar={!soloLectura && ((si, n) => alternarAnulacion('bono_competencia', si, n))} />
        <CifraFijable etiqueta="Percepción pasiva" valor={derivado.percepcionPasiva.valor} anulacion={heroe.percepcion_pasiva?.anulacion} onFijar={!soloLectura && ((si, n) => alternarAnulacion('percepcion_pasiva', si, n))} />
      </div>

      <div className="tm-dos">
        <div className="tm-pila">
          <Placa titulo="Características">
            <div className="tm-puertas">
              {CARACTERISTICAS_TM.map(([c, nombre]) => {
                const { valor, competente: domina, ventaja } = derivado.salvaciones[c];
                return (
                  <div key={c} className="tm-puerta">
                    <button type="button" onClick={() => tiradas.prueba(nombre, derivado.modificadores[c], c)} aria-label={`Tirar ${nombre}: ${conSigno(derivado.modificadores[c])}`}>
                      <strong>{conSigno(derivado.modificadores[c])}</strong>
                      <small>{derivado.modificadores[c] === undefined ? '' : (heroe.caracteristicas[c].anulacion ?? heroe.caracteristicas[c].base)}</small>
                    </button>
                    <b>{nombre}</b>
                    <button type="button" className={`tm-salva ${domina ? 'es-competente' : ''}`} onClick={() => tiradas.salvacion(nombre, c)} title={ventaja ? `Con ventaja: ${ventaja}` : `Salvación de ${nombre}`} aria-label={`Salvación de ${nombre}: ${conSigno(valor)}`}>
                      Salva {conSigno(valor)}
                    </button>
                  </div>
                );
              })}
            </div>
            {!soloLectura && (
              <details className="tm-rasgo mt-3">
                <summary>
                  <span className="tm-rasgo-nombre tm-nota">Cambiar puntuaciones y salvaciones</span>
                </summary>
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                  {CARACTERISTICAS_TM.map(([c, nombre]) => (
                    <div key={c} className="tm-campo">
                      <span>{nombre}</span>
                      <input className="pz-campo" type="number" min="1" max="30" value={heroe.caracteristicas[c].base} onChange={(e) => actualizarCampo(`caracteristicas.${c}`, { base: Math.min(30, Math.max(1, Number(e.target.value) || 1)), anulacion: null })} aria-label={nombre} />
                      <button type="button" className="tm-marca-opcion" aria-pressed={heroe.competencias_salvacion.includes(c)} onClick={() => alternarSalvacion(c)}>
                        Salvación
                      </button>
                    </div>
                  ))}
                </div>
              </details>
            )}
          </Placa>

          <Placa titulo="Habilidades">
            <div className="tm-habilidades">
              {HABILIDADES_TM.map((h) => {
                const { valor, veces } = derivado.habilidades[h.clave];
                // Lo que da la senda o una virtud no se quita desde aquí.
                const deFuera = (competente.has(h.clave) && !base.competente.includes(h.clave)) || (pericia.has(h.clave) && !base.pericia.includes(h.clave));
                return (
                  <div key={h.clave} className="tm-habilidad">
                    <button type="button" className="tm-punto sin-minimo-tactil" data-veces={veces} disabled={soloLectura || deFuera} onClick={() => alternarHabilidad(h.clave)} aria-label={`${h.etiqueta}: ${VECES[veces]}. ${deFuera ? 'La da tu senda o una virtud' : 'Cambiar'}`} title={VECES[veces]} />
                    <button type="button" onClick={() => tiradas.habilidad(h)} title={h.texto}>
                      <span>{h.etiqueta}</span>
                      <small>{SIGLA_CARACTERISTICA[h.caracteristica]}{h.clave === 'sigilo' && estorbo.sigilo ? ', estorba' : ''}</small>
                      <strong>{conSigno(valor)}</strong>
                    </button>
                  </div>
                );
              })}
            </div>
          </Placa>
        </div>

        <div className="tm-pila">
          <Placa titulo="Estado">
            {soloLectura ? (
              <p>
                {derivado.puntosVida.actual} de {derivado.puntosVida.maximo} puntos de golpe{heroe.condiciones.length ? `. ${heroe.condiciones.join(', ')}` : ''}.
              </p>
            ) : (
              <EstadoCombate
                ficha={heroe}
                derivado={derivado}
                actualizarCampo={actualizarCampo}
                modCon={derivado.modificadores.con}
                salvacionCon={derivado.salvaciones.con.valor}
                alDescansoLargo={() => descansar(true)}
                alDescansoCorto={() => descansar(false)}
                textoDescansoLargo="Solo se descansa así en un refugio seguro. Recuperas toda la vida, la mitad de los dados de golpe, los usos de tus rasgos, los oficios y un nivel de agotamiento."
              />
            )}
          </Placa>

          <Placa titulo="Ataques" acciones={golpes > 1 && <Chip tono="oro">{golpes} por turno</Chip>}>
            {ataques.length === 0 && (
              <Vacio titulo="Sin armas en la mano" accion={irA && <button type="button" className="pz-btn" onClick={() => irA('equipo')}>Ir al equipo</button>}>
                Empuña un arma en tu equipo y saldrá aquí lista para tirar.
              </Vacio>
            )}
            {ataques.map((a) => (
              <div key={a.id} className="tm-ataque">
                <div className="min-w-0">
                  <b className="texto-entero">{a.nombre}</b>
                  <p className="tm-nota">
                    {[a.tipo, a.alcance, a.critico < 20 && `crítico con ${a.critico} o más`, a.furtivo && `furtivo ${a.furtivo}`, !a.competente && 'sin competencia'].filter(Boolean).join(', ')}
                  </p>
                </div>
                <button type="button" className="pz-btn es-fuerte" onClick={() => tiradas.atacar(a)}>
                  <Swords aria-hidden="true" /> {conSigno(a.ataque)}
                </button>
                <span className="tm-acciones">
                  <button type="button" className="pz-btn" onClick={() => tiradas.tirarDados({ titulo: `Daño, ${a.nombre}`, notacion: a.danio })}>
                    {a.danio}
                  </button>
                  {a.dosManos && (
                    <button type="button" className="pz-btn" title="A dos manos" onClick={() => tiradas.atacar(a, { dosManos: true })}>
                      2 manos: {a.dosManos}
                    </button>
                  )}
                </span>
              </div>
            ))}
            {derivado.furtivo && (
              <p className="tm-nota mt-2">
                <Crosshair className="mr-1 inline h-4 w-4" aria-hidden="true" />
                Ataque furtivo: {derivado.furtivo} una vez por turno, con armas sutiles o a distancia.
              </p>
            )}
          </Placa>

          <Placa titulo="Ventajas a mano">
            <div className="tm-acciones">
              <button type="button" className="tm-marca-opcion" aria-pressed={heroe.inspiracion} disabled={soloLectura} onClick={() => actualizarCampo('inspiracion', !heroe.inspiracion)}>
                <Star className="h-4 w-4" aria-hidden="true" /> {heroe.inspiracion ? 'Tienes inspiración' : 'Sin inspiración'}
              </button>
              {heroe.inspiracion && !soloLectura && !apoyo && (
                <button type="button" className="tm-marca-opcion" onClick={() => { actualizarCampo('inspiracion', false); setApoyo('Inspiración'); }}>
                  Usarla en la próxima tirada
                </button>
              )}
              {comunidad && !soloLectura && (
                <button type="button" className="tm-marca-opcion" disabled={!comunidad.quedan} onClick={comunidad.gastar} title="Antes de tirar: ventaja en la tirada">
                  <Flame className="h-4 w-4" aria-hidden="true" /> Gastar 1 de Comunidad ({comunidad.quedan})
                </button>
              )}
            </div>
            {apoyo && <p className="tm-nota mt-2" role="status">Tu próxima tirada va con ventaja: {apoyo.toLowerCase()}. <button type="button" className="underline" onClick={() => setApoyo(null)}>Dejarlo</button></p>}
            {conUsos.length > 0 && (
              <div className="mt-2">
                {conUsos.map((r) => (
                  <Rasgo key={r.id} rasgo={r} heroe={heroe} derivado={derivado} cambiar={soloLectura ? null : cambiar} />
                ))}
              </div>
            )}
          </Placa>
        </div>
      </div>
    </div>
  );
}
