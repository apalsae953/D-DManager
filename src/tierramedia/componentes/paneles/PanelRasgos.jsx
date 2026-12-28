import { useState } from 'react';
import { ListChecks, Plus, Trash2 } from 'lucide-react';
import { HERRAMIENTAS } from '../../../datos/tierramedia/culturas.js';
import { ARMAS } from '../../../datos/tierramedia/equipo.js';
import { TODAS_LAS_HABILIDADES, nombreHabilidad } from '../../../datos/tierramedia/habilidades.js';
import { OFICIOS, OFICIO_POR_CLAVE } from '../../../datos/tierramedia/oficios.js';
import { ENEMIGOS_PREDILECTOS, ESTILOS, TIERRAS_GUARDADAS } from '../../../datos/tierramedia/vocaciones.js';
import { cuposDe, estilosPosibles, habilidadesCompetentes, ponerVirtud, quitarVirtud, rasgosDeHeroe, repasoDe, vocacionDe } from '../../motor/heroe.js';
import { Aviso, Campo, Chip, Contador, Desplegable, Marcas, Opcion, Placa } from '../ui.jsx';
import { ElegirVirtud } from './ElegirVirtud.jsx';
import { Rasgo } from './Rasgo.jsx';

const DE_LO_QUE_CUESTA = { fase: 'El espacio queda ocupado hasta la próxima fase de Comunidad.' };

// Lo que sabe hacer: vocación, senda, virtudes, oficios y lo que queda por elegir.
export function PanelRasgos({ ficha, soloLectura }) {
  const { heroe, derivado, cambiar, actualizarCampo, agregarA, actualizarEn, eliminarDe } = ficha;
  const [eligiendo, setEligiendo] = useState(false);
  const [nuevo, setNuevo] = useState(null); // rasgo propio a medio escribir
  const vocacion = vocacionDe(heroe);
  const cupos = cuposDe(heroe);
  const avisos = soloLectura ? [] : repasoDe(heroe);
  const grupos = Object.fromEntries(rasgosDeHeroe(heroe).map((g) => [g.clave, g]));
  const poner = soloLectura ? null : cambiar;
  const { competente } = habilidadesCompetentes(heroe);
  const conEleccion = (vocacion?.sendas.find((s) => s.clave === heroe.senda && heroe.nivel >= 3)?.rasgos || []).filter((r) => r.elige && r.nivel <= heroe.nivel);

  return (
    <div className="tm-pila">
      {avisos.length > 0 && (
        <Aviso Icono={ListChecks}>
          <ul>{avisos.map((a) => <li key={a.clave}>{a.texto}</li>)}</ul>
        </Aviso>
      )}

      <div className="tm-dos es-igual">
        <div className="tm-pila">
          <Placa titulo={vocacion?.etiqueta || 'Vocación'}>
            {derivado.dadoSaber && <p className="mb-2"><Chip tono="oro">Dado de saber: {derivado.dadoSaber}</Chip></p>}
            {(grupos.vocacion?.rasgos || []).map((r) => (
              <Rasgo key={r.id} rasgo={r} heroe={heroe} derivado={derivado} cambiar={poner} />
            ))}
          </Placa>

          {vocacion && heroe.nivel >= 3 && !soloLectura && (
            <Placa titulo={vocacion.senda.palabra}>
              <div className="tm-pila">
                <div className="tm-rejilla" role="radiogroup" aria-label={vocacion.senda.palabra}>
                  {vocacion.sendas.map((s) => (
                    <Opcion key={s.clave} activa={heroe.senda === s.clave} titulo={s.etiqueta} original={s.nombre} texto={s.resumen} onClick={() => actualizarCampo('senda', s.clave)} />
                  ))}
                </div>
                {conEleccion.map((r) => (
                  <div key={r.clave} className="tm-campo">
                    <span>{r.etiqueta}</span>
                    <Marcas etiqueta={r.etiqueta} maximo={1} opciones={r.elige.map((o) => [o.clave, o.etiqueta])} elegidas={[heroe.elecciones[r.clave]].filter(Boolean)} onCambiar={([x]) => actualizarCampo(`elecciones.${r.clave}`, x || '')} />
                  </div>
                ))}
                {derivado.senda?.eligeHabilidad && (
                  <div className="tm-campo">
                    <span>Habilidades de tu senda ({derivado.senda.eligeHabilidad.n})</span>
                    <Marcas etiqueta="Habilidades de tu senda" maximo={derivado.senda.eligeHabilidad.n} opciones={derivado.senda.eligeHabilidad.de.map((x) => [x, nombreHabilidad(x)])} elegidas={heroe.elecciones[`${derivado.senda.clave}-habilidades`] || []} onCambiar={(x) => actualizarCampo(`elecciones.${derivado.senda.clave}-habilidades`, x)} />
                  </div>
                )}
              </div>
            </Placa>
          )}

          {(cupos.estilos > 0 || heroe.estilos.length > 0) && (
            <Placa titulo="Estilo de combate">
              {(grupos.estilos?.rasgos || []).map((r) => <Rasgo key={r.id} rasgo={r} heroe={heroe} derivado={derivado} />)}
              {!soloLectura && (
                <Marcas etiqueta="Estilo de combate" maximo={Math.max(cupos.estilos, heroe.estilos.length, 1)} opciones={estilosPosibles(heroe).map((e) => [e, ESTILOS[e].etiqueta])} elegidas={heroe.estilos} onCambiar={(x) => actualizarCampo('estilos', x)} />
              )}
            </Placa>
          )}

          {(cupos.enemigos > 0 || heroe.enemigos.length > 0) && (
            <Placa titulo="Enemigos predilectos">
              {soloLectura ? (
                <p>{heroe.enemigos.map((c) => ENEMIGOS_PREDILECTOS.find(([x]) => x === c)?.[1] || c).join(', ')}</p>
              ) : (
                <Marcas etiqueta="Enemigos predilectos" maximo={Math.max(cupos.enemigos, heroe.enemigos.length)} opciones={ENEMIGOS_PREDILECTOS.map(([c, t]) => [c, t])} elegidas={heroe.enemigos} onCambiar={(x) => actualizarCampo('enemigos', x)} />
              )}
            </Placa>
          )}
          {(cupos.tierras > 0 || heroe.tierras.length > 0) && (
            <Placa titulo="Tierras guardadas">
              {soloLectura ? (
                <p>{heroe.tierras.map((c) => TIERRAS_GUARDADAS.find(([x]) => x === c)?.[1] || c).join(', ')}</p>
              ) : (
                <Marcas etiqueta="Tierras guardadas" maximo={Math.max(cupos.tierras, heroe.tierras.length)} opciones={TIERRAS_GUARDADAS.map(([c, t]) => [c, t])} elegidas={heroe.tierras} onCambiar={(x) => actualizarCampo('tierras', x)} />
              )}
            </Placa>
          )}
        </div>

        <div className="tm-pila">
          <Placa
            titulo="Virtudes"
            acciones={
              <>
                <Chip>{heroe.virtudes.length} de {cupos.virtudes}</Chip>
                {!soloLectura && <button type="button" className="pz-btn" onClick={() => setEligiendo(true)}><Plus aria-hidden="true" /> Virtud</button>}
              </>
            }
          >
            {(grupos.virtudes?.rasgos || []).map((v) => (
              <Rasgo key={v.id} rasgo={v} heroe={heroe} derivado={derivado} cambiar={poner}>
                {!soloLectura && (
                  <button type="button" className="pz-btn justify-self-start" onClick={() => cambiar((h) => quitarVirtud(h, heroe.virtudes.find((x) => `virtud:${x.id || x.clave}` === v.id)?.id))}>
                    <Trash2 aria-hidden="true" /> Quitar
                  </button>
                )}
              </Rasgo>
            ))}
            {!grupos.virtudes && <p className="tm-nota">{cupos.virtudes ? 'Todavía no has elegido ninguna.' : `La primera llega al nivel ${vocacion?.virtud?.[0] || 4}.`}</p>}
          </Placa>

          {(cupos.oficiosPosibles > 0 || heroe.oficios.length > 0) && <Oficios ficha={ficha} cupos={cupos} soloLectura={soloLectura} />}

          {!soloLectura && cupos.pericias > 0 && (
            <Placa titulo="Dobles competencias">
              <p className="tm-nota mb-2">Tocan {cupos.pericias}. Suman el doble de tu bono de competencia.</p>
              <Marcas
                etiqueta="Dobles competencias"
                opciones={[...TODAS_LAS_HABILIDADES.filter((x) => competente.has(x)).map((x) => [x, nombreHabilidad(x)]), ...heroe.herramientas.map((x) => [x, HERRAMIENTAS[x] || x])]}
                elegidas={[...heroe.competencias_habilidad.pericia, ...heroe.herramientas_doble]}
                onCambiar={(todas) =>
                  cambiar((h) => ({
                    ...h,
                    competencias_habilidad: { competente: [...new Set([...h.competencias_habilidad.competente, ...todas.filter((x) => TODAS_LAS_HABILIDADES.includes(x))])], pericia: todas.filter((x) => TODAS_LAS_HABILIDADES.includes(x)) },
                    herramientas_doble: todas.filter((x) => !TODAS_LAS_HABILIDADES.includes(x)),
                  }))
                }
              />
            </Placa>
          )}

          <Placa titulo={grupos.cultura?.etiqueta || 'Cultura'}>
            {(grupos.cultura?.rasgos || []).map((r) => <Rasgo key={r.id} rasgo={r} heroe={heroe} derivado={derivado} cambiar={poner} />)}
            {!grupos.cultura && <p className="tm-nota">Tu cultura no trae rasgos.</p>}
          </Placa>

          <Placa titulo="Otros rasgos" acciones={!soloLectura && !nuevo && <button type="button" className="pz-btn" onClick={() => setNuevo({ etiqueta: '', texto: '', usos: '', descanso: 'largo' })}><Plus aria-hidden="true" /> Rasgo propio</button>}>
            {(grupos.propios?.rasgos || []).map((r) => (
              <Rasgo key={r.id} rasgo={r} heroe={heroe} derivado={derivado} cambiar={poner}>
                {!soloLectura && (
                  <div className="tm-pila">
                    <textarea className="pz-campo" rows={3} value={r.texto || ''} onChange={(e) => actualizarEn('rasgos', r.id, { texto: e.target.value })} aria-label={`Descripción de ${r.etiqueta}`} />
                    <button type="button" className="pz-btn justify-self-start" onClick={() => eliminarDe('rasgos', r.id)}><Trash2 aria-hidden="true" /> Quitar</button>
                  </div>
                )}
              </Rasgo>
            ))}
            {!grupos.propios && !nuevo && <p className="tm-nota">Apunta aquí lo que ganes en la mesa y no esté en el manual.</p>}
            {nuevo && (
              <form
                className="tm-pila"
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!nuevo.etiqueta.trim()) return;
                  const usos = Math.max(0, Math.floor(Number(nuevo.usos) || 0));
                  agregarA('rasgos', { etiqueta: nuevo.etiqueta.trim(), texto: nuevo.texto, ...(usos ? { usos: { de: usos, descanso: nuevo.descanso } } : {}) });
                  setNuevo(null);
                }}
              >
                <Campo etiqueta="Nombre"><input className="pz-campo" value={nuevo.etiqueta} onChange={(e) => setNuevo({ ...nuevo, etiqueta: e.target.value })} autoFocus maxLength={80} /></Campo>
                <Campo etiqueta="Qué hace"><textarea className="pz-campo" rows={3} value={nuevo.texto} onChange={(e) => setNuevo({ ...nuevo, texto: e.target.value })} /></Campo>
                <div className="tm-campos">
                  <Campo etiqueta="Usos" ayuda="Vacío si no se gasta"><input className="pz-campo" type="number" min="0" max="20" value={nuevo.usos} onChange={(e) => setNuevo({ ...nuevo, usos: e.target.value })} /></Campo>
                  <Campo etiqueta="Vuelven tras">
                    <select className="pz-campo" value={nuevo.descanso} onChange={(e) => setNuevo({ ...nuevo, descanso: e.target.value })}>
                      <option value="corto">Un descanso</option>
                      <option value="largo">Un descanso largo</option>
                    </select>
                  </Campo>
                </div>
                <div className="tm-acciones">
                  <button type="submit" className="pz-btn es-fuerte" disabled={!nuevo.etiqueta.trim()}>Guardar rasgo</button>
                  <button type="button" className="pz-btn" onClick={() => setNuevo(null)}>Cancelar</button>
                </div>
              </form>
            )}
          </Placa>
        </div>
      </div>

      {eligiendo && (
        <ElegirVirtud
          heroe={heroe}
          onCerrar={() => setEligiendo(false)}
          onElegir={({ clave, eleccion, propia }) => {
            cambiar((h) => (propia ? { ...h, virtudes: [...h.virtudes, { id: crypto.randomUUID(), clave: 'propia', ...propia }] } : ponerVirtud(h, clave, eleccion)));
            setEligiendo(false);
          }}
        />
      )}
    </div>
  );
}

function Oficios({ ficha, cupos, soloLectura }) {
  const { heroe, derivado, actualizarCampo, agregarA, actualizarEn, eliminarDe } = ficha;
  const { espacios, gastados } = derivado.oficios;
  const [anadiendo, setAnadiendo] = useState(false);
  const libres = OFICIOS.filter((o) => !heroe.oficios.some((x) => x.clave === o.clave) && !o.fuera?.includes(heroe.vocacion));
  const quedan = espacios - gastados;
  const gastar = (n, ocupa) => actualizarCampo('espacios_oficio', { gastados: Math.min(espacios, Math.max(0, gastados + n)), ocupados: Math.max(0, (heroe.espacios_oficio.ocupados || 0) + (ocupa ? n : 0)) });

  return (
    <Placa
      titulo="Oficios"
      acciones={
        <>
          <Chip>{heroe.oficios.length} de {cupos.oficiosPosibles}</Chip>
          {!soloLectura && libres.length > 0 && <button type="button" className="pz-btn" onClick={() => setAnadiendo(!anadiendo)}><Plus aria-hidden="true" /> Oficio</button>}
        </>
      }
    >
      {espacios > 0 && (
        <div className="tm-fila es-ancha mb-2">
          <span>Espacios de oficio</span>
          <Contador etiqueta="espacios libres" valor={quedan} maximo={espacios} texto={`${quedan} de ${espacios}`} soloLectura={soloLectura} onCambiar={(n) => gastar(quedan - n)} />
        </div>
      )}
      {anadiendo && (
        <div className="mb-3">
          <Marcas etiqueta="Oficio nuevo" maximo={1} elegidas={[]} opciones={libres.map((o) => [o.clave, o.etiqueta])} onCambiar={([clave]) => { agregarA('oficios', { clave, eleccion: '' }); setAnadiendo(false); }} />
        </div>
      )}
      {heroe.oficios.map((o) => {
        const oficio = OFICIO_POR_CLAVE[o.clave];
        if (!oficio) return null;
        const mejoras = Object.entries(oficio.mejoras || {}).filter(([nivel]) => heroe.nivel >= nivel);
        return (
          <Desplegable key={o.id} titulo={oficio.etiqueta} original={oficio.nombre} extra={<Chip tono="luna">{oficio.accion}</Chip>}>
            <p className="tm-texto">{oficio.siempre}</p>
            <p className="tm-texto">{oficio.texto}</p>
            {mejoras.map(([nivel, texto]) => <p key={nivel} className="tm-texto"><b>Nivel {nivel}.</b> {texto}</p>)}
            {oficio.bloquea && <p className="tm-nota">{DE_LO_QUE_CUESTA[oficio.bloquea] || 'El espacio queda ocupado mientras dure.'}</p>}
            {o.clave === 'armas' && (
              <Campo etiqueta="Arma que dominas">
                <select className="pz-campo" value={o.eleccion || ''} disabled={soloLectura} onChange={(e) => actualizarEn('oficios', o.id, { eleccion: e.target.value })}>
                  <option value="">Elige</option>
                  {ARMAS.map((a) => <option key={a.clave} value={a.clave}>{a.etiqueta}</option>)}
                </select>
              </Campo>
            )}
            {!soloLectura && (
              <div className="tm-acciones">
                <button type="button" className="pz-btn es-fuerte" disabled={!quedan} onClick={() => gastar(1, oficio.bloquea)}>{quedan ? 'Gastar un espacio' : 'Sin espacios'}</button>
                <button type="button" className="pz-btn" onClick={() => eliminarDe('oficios', o.id)}><Trash2 aria-hidden="true" /> Quitar</button>
              </div>
            )}
          </Desplegable>
        );
      })}
      {(heroe.espacios_oficio.ocupados || 0) > 0 && (
        <p className="tm-fila es-ancha mt-2">
          <span className="tm-nota">{heroe.espacios_oficio.ocupados === 1 ? '1 espacio ocupado' : `${heroe.espacios_oficio.ocupados} espacios ocupados`}: no vuelven al descansar.</span>
          {!soloLectura && <button type="button" className="pz-btn" onClick={() => actualizarCampo('espacios_oficio', { gastados: Math.max(0, gastados - heroe.espacios_oficio.ocupados), ocupados: 0 })}>Liberar</button>}
        </p>
      )}
    </Placa>
  );
}
