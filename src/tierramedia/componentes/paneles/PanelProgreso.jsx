import { useState } from 'react';
import { ChevronDown, TrendingUp } from 'lucide-react';
import { EXPERIENCIA, NIVEL_MAXIMO, NIVELES_RECOMPENSA } from '../../../datos/tierramedia/vocaciones.js';
import { CULTURAS } from '../../../datos/tierramedia/culturas.js';
import { VOCACIONES } from '../../../datos/tierramedia/vocaciones.js';
import { cuposDe, mejorasPosibles, vocacionDe } from '../../motor/heroe.js';
import { tiradaPromedioDadoGolpe } from '../../../motor/puntosDeVida.js';
import { Campo, Chip, Contador, Desplegable, Marcas, Placa } from '../ui.jsx';

// Página 68: cada mejora se elige una sola vez, menos el dado de golpe y la recompensa.
const MEJORAS = [['oficio', 'Un oficio'], ['estilo', 'Un estilo de combate'], ['dado', 'Un dado de golpe', true], ['recompensa', 'Una recompensa', true], ['furtivo', '1d6 de ataque furtivo'], ['virtud', 'Una virtud']];
const num = (n) => n.toLocaleString('es-ES');

// Lo que trae un nivel: rasgos nuevos y cosas que se eligen.
export function novedadesDe(heroe, nivel) {
  const vocacion = vocacionDe(heroe);
  if (!vocacion || nivel > NIVEL_MAXIMO) return { rasgos: [], elegir: [] };
  const senda = vocacion.sendas.find((s) => s.clave === heroe.senda);
  const [antes, despues] = [cuposDe({ ...heroe, nivel: nivel - 1, oficios: [] }), cuposDe({ ...heroe, nivel, oficios: [] })];
  const mas = (campo, uno, varios) => {
    const n = (despues[campo] || 0) - (antes[campo] || 0);
    return n > 0 ? [n === 1 ? uno : `${n} ${varios}`] : [];
  };
  return {
    rasgos: [...vocacion.rasgos, ...(senda?.rasgos || [])].filter((r) => r.nivel === nivel),
    elegir: [
      ...(nivel === 3 ? [`tu ${vocacion.senda.palabra.toLowerCase()}`] : []),
      ...mas('virtudes', vocacion.oficioOVirtud?.includes(nivel) ? 'una virtud o un oficio' : 'una virtud', 'virtudes'),
      ...(vocacion.espacios ? mas('oficios', 'un oficio', 'oficios') : []),
      ...(NIVELES_RECOMPENSA.includes(nivel) ? ['una recompensa para tu equipo'] : []),
      ...mas('estilos', 'un estilo de combate', 'estilos de combate'),
      ...mas('enemigos', 'un enemigo predilecto', 'enemigos predilectos'),
      ...mas('tierras', 'una tierra guardada', 'tierras guardadas'),
      ...mas('pericias', 'una doble competencia', 'dobles competencias'),
    ],
  };
}

export function PanelProgreso({ ficha, soloLectura }) {
  const { heroe, derivado, actualizarCampo, subirNivel, bajarNivel } = ficha;
  const [modo, setModo] = useState('fijo');
  const [tirada, setTirada] = useState('');
  const px = Number(heroe.puntos_experiencia) || 0;
  const siguiente = heroe.nivel + 1;
  const meta = EXPERIENCIA[heroe.nivel];
  const desde = EXPERIENCIA[heroe.nivel - 1];
  const dado = derivado.puntosVida.tamanoDadoGolpe;
  const porExperiencia = heroe.via_progresion === 'experiencia';
  const { rasgos, elegir } = novedadesDe(heroe, siguiente);
  const posibles = mejorasPosibles(heroe);
  const con = derivado.modificadores.con;

  const subir = () => {
    subirNivel(modo === 'tirada' ? { modo, valor_tirada: Math.min(dado, Math.max(1, Number(tirada) || 1)) } : { modo: 'fijo' });
    setTirada('');
  };

  return (
    <div className="tm-dos">
      <div className="tm-pila">
        <Placa titulo={`Nivel ${heroe.nivel}`} acciones={heroe.nivel >= NIVEL_MAXIMO && <Chip tono="oro">El más alto</Chip>}>
          {!soloLectura && (
            <Marcas etiqueta="Cómo se sube" maximo={1} opciones={[['hito', 'Cuando lo diga quien dirige'], ['experiencia', 'Con experiencia']]} elegidas={[heroe.via_progresion]} onCambiar={([v]) => v && actualizarCampo('via_progresion', v)} />
          )}
          {(porExperiencia || heroe.nivel >= NIVEL_MAXIMO) && (
            <div className="tm-pila mt-3">
              <Campo etiqueta="Puntos de experiencia">
                <input className="pz-campo" type="number" min="0" inputMode="numeric" value={px} readOnly={soloLectura} onChange={(e) => actualizarCampo('puntos_experiencia', Math.max(0, Math.floor(Number(e.target.value) || 0)))} />
              </Campo>
              {meta && (
                <>
                  <div className="tm-barra" role="img" aria-label={`${num(px)} de ${num(meta)}`}><span className="es-mancha" style={{ width: `${Math.min(100, Math.max(0, ((px - desde) / (meta - desde)) * 100))}%` }} /></div>
                  <p className="tm-nota">{px >= meta ? `Ya puedes subir al nivel ${siguiente}.` : `Faltan ${num(meta - px)} para el nivel ${siguiente}.`}</p>
                </>
              )}
            </div>
          )}
          {!soloLectura && heroe.nivel < NIVEL_MAXIMO && (
            <div className="tm-pila mt-4">
              <div className="tm-campo">
                <span>Puntos de golpe del nivel {siguiente}</span>
                <Marcas etiqueta="Puntos de golpe" maximo={1} opciones={[['fijo', `${tiradaPromedioDadoGolpe(dado) + con} fijos`], ['tirada', `Tirar 1d${dado}`]]} elegidas={[modo]} onCambiar={([v]) => v && setModo(v)} />
              </div>
              {modo === 'tirada' && (
                <Campo etiqueta={`Resultado del d${dado}`}><input className="pz-campo !w-28" type="number" min="1" max={dado} value={tirada} onChange={(e) => setTirada(e.target.value)} /></Campo>
              )}
              <div className="tm-acciones">
                <button type="button" className="pz-btn es-fuerte" disabled={modo === 'tirada' && !Number(tirada)} onClick={subir}><TrendingUp aria-hidden="true" /> Subir al nivel {siguiente}</button>
                {heroe.nivel > 1 && <button type="button" className="pz-btn" onClick={bajarNivel}><ChevronDown aria-hidden="true" /> Bajar uno</button>}
              </div>
            </div>
          )}
          {!soloLectura && heroe.nivel >= NIVEL_MAXIMO && (
            <button type="button" className="pz-btn mt-3" onClick={bajarNivel}><ChevronDown aria-hidden="true" /> Bajar uno</button>
          )}
        </Placa>

        {heroe.nivel >= NIVEL_MAXIMO && (
          <Placa titulo="Más allá del nivel 10">
            <p className="tm-nota mb-3">Cada 10.000 puntos por encima de 64.000 dan una mejora. Te {posibles === 1 ? 'toca 1' : `tocan ${posibles}`}. Solo el dado de golpe y la recompensa se pueden repetir: el primer dado de más es un d12 y los siguientes, d6.</p>
            {MEJORAS.map(([tipo, texto, repetir]) => {
              const veces = heroe.mejoras.filter((m) => m.tipo === tipo).length;
              return (
                <div key={tipo} className="tm-fila es-ancha py-1">
                  {texto}
                  <Contador
                    etiqueta={texto}
                    valor={veces}
                    maximo={repetir ? Infinity : 1}
                    soloLectura={soloLectura}
                    onCambiar={(n) => {
                      const otras = heroe.mejoras.filter((m) => m.tipo !== tipo);
                      const suyas = heroe.mejoras.filter((m) => m.tipo === tipo);
                      actualizarCampo('mejoras', n > veces ? [...heroe.mejoras, { id: crypto.randomUUID(), tipo }] : [...otras, ...suyas.slice(0, -1)]);
                    }}
                  />
                </div>
              );
            })}
          </Placa>
        )}

        {!soloLectura && (
          <Placa titulo="Cambiar de origen">
            <p className="tm-nota mb-3">No mueve las puntuaciones ni las competencias que ya tienes. Revísalas después.</p>
            <div className="tm-campos">
              <Campo etiqueta="Vocación">
                <select className="pz-campo" value={heroe.vocacion} onChange={(e) => ficha.cambiar((h) => ({ ...h, vocacion: e.target.value, senda: '', clase: VOCACIONES.find((v) => v.clave === e.target.value).etiqueta }))}>
                  {VOCACIONES.map((v) => <option key={v.clave} value={v.clave}>{v.etiqueta}</option>)}
                </select>
              </Campo>
              <Campo etiqueta="Cultura">
                <select className="pz-campo" value={heroe.cultura} onChange={(e) => { actualizarCampo('subcultura', ''); actualizarCampo('cultura', e.target.value); }}>
                  {CULTURAS.map((c) => <option key={c.clave} value={c.clave}>{c.etiqueta}</option>)}
                  <option value="propia">Una propia</option>
                </select>
              </Campo>
              {derivado.cultura?.subculturas && (
                <Campo etiqueta="Linaje">
                  <select className="pz-campo" value={heroe.subcultura} onChange={(e) => actualizarCampo('subcultura', e.target.value)}>
                    <option value="">Elige</option>
                    {derivado.cultura.subculturas.map((s) => <option key={s.clave} value={s.clave}>{s.etiqueta}</option>)}
                  </select>
                </Campo>
              )}
              {heroe.cultura === 'propia' && (
                <Campo etiqueta="Nombre de la cultura"><input className="pz-campo" value={heroe.cultura_propia?.etiqueta || ''} onChange={(e) => actualizarCampo('cultura_propia', { ...heroe.cultura_propia, etiqueta: e.target.value })} maxLength={60} /></Campo>
              )}
            </div>
          </Placa>
        )}
      </div>

      <div className="tm-pila">
        {heroe.nivel < NIVEL_MAXIMO && (
          <Placa titulo={`Qué trae el nivel ${siguiente}`}>
            {elegir.length > 0 && <p className="mb-2">Eliges {elegir.join(', ')}.</p>}
            {rasgos.map((r) => <Desplegable key={r.clave} titulo={r.etiqueta} original={r.nombre}><p className="tm-texto">{r.texto}</p></Desplegable>)}
            {!rasgos.length && !elegir.length && <p className="tm-nota">Más puntos de golpe{Math.ceil(siguiente / 4) > Math.ceil(heroe.nivel / 4) ? ' y +1 al bono de competencia' : ''}.</p>}
          </Placa>
        )}
        <Placa titulo="El camino entero">
          {Array.from({ length: NIVEL_MAXIMO }, (_, i) => i + 1).map((n) => {
            const de = n === 1 ? { rasgos: (vocacionDe(heroe)?.rasgos || []).filter((r) => r.nivel === 1), elegir: [] } : novedadesDe(heroe, n);
            return (
              <div key={n} className={`flex gap-3 border-b border-white/5 py-2 ${n > heroe.nivel ? 'opacity-65' : ''}`}>
                <b className="w-6 shrink-0 text-right">{n}</b>
                <span className="min-w-0">{[...de.rasgos.map((r) => r.etiqueta), ...de.elegir].join(', ') || 'Puntos de golpe'}</span>
              </div>
            );
          })}
        </Placa>
      </div>
    </div>
  );
}
