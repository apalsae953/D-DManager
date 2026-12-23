import { Dices, ListOrdered, Minus, Pencil, Plus, Shield, Trash2 } from 'lucide-react';
import { ALINEAMIENTOS, HABILIDADES_INFO, NOMBRE_CARACTERISTICA } from '../../datos/datosCreacion.js';
import { EQUIPO_INICIAL } from '../../datos/equipoInicial.js';
import { CLASES_HEROE, NOMBRES_HEROE, RAZAS_HEROE } from '../../datos/heroes.js';
import { aumentosDeRaza, CARACTERISTICAS, conSigno, cosasDeOpcion, habilidadesDe, modificador, repartir, repartirEstandar } from '../../dominio/creador.js';
import { tirarCaracteristicas, uno } from '../../dominio/heroes.js';
import { Fichas } from './PiezasCreador.jsx';
import { textoAumentos } from './PasosOrigen.jsx';

const NOMBRE_HABILIDAD = Object.fromEntries(HABILIDADES_INFO.map((h) => [h.clave, h.nombre]));

export function PasoIdentidad({ datos, cambiar, raza, campanas }) {
  const alAzar = () => cambiar({ nombre: (NOMBRES_HEROE[raza.clave] || NOMBRES_HEROE.humano).map((lista) => uno(lista)).join(' ') });

  return (
    <>
      <section>
        <label className="fj-etiqueta" htmlFor="fj-nombre">Nombre</label>
        <div className="fj-nombre">
          <input id="fj-nombre" value={datos.nombre} onChange={(e) => cambiar({ nombre: e.target.value })} placeholder="¿Cómo se llama?" autoComplete="off" enterKeyHint="done" />
          <button type="button" className="pz-btn" onClick={alAzar}>
            <Dices aria-hidden="true" /> Al azar
          </button>
        </div>
      </section>

      <section>
        <h3 id="fj-alineamiento">Alineamiento</h3>
        <p className="fj-nota">Su brújula moral: de legal a caótico, y de bueno a malvado.</p>
        <div className="fj-brujula" role="group" aria-labelledby="fj-alineamiento">
          {ALINEAMIENTOS.map((a) => (
            <button key={a} type="button" className="fj-ficha" aria-pressed={datos.alineamiento === a} onClick={() => cambiar({ alineamiento: a })}>
              {a}
            </button>
          ))}
        </div>
      </section>

      {campanas.length > 0 && (
        <section>
          <label className="fj-etiqueta" htmlFor="fj-campana">Campaña</label>
          <select id="fj-campana" className="pz-campo" value={datos.partida_id || ''} onChange={(e) => cambiar({ partida_id: e.target.value })}>
            <option value="">Ninguna por ahora</option>
            {campanas.map((c) => (
              <option key={c.id} value={c.id}>{c.nombre}</option>
            ))}
          </select>
        </section>
      )}

      {datos.avatar && (
        <button type="button" className="pz-btn" onClick={() => cambiar({ avatar: '' })}>
          <Trash2 aria-hidden="true" /> Quitar el retrato
        </button>
      )}
    </>
  );
}

const TOPE = 20;
const encajar = (n) => Math.min(TOPE, Math.max(1, n || 1));

export function PasoCaracteristicas({ datos, cambiar, raza, clase, totales }) {
  const reglas = RAZAS_HEROE[raza.clave];
  const aumentos = datos.sumarRaza ? aumentosDeRaza(raza.clave, datos.subraza, datos.libres) : {};
  const poner = (c, valor) => cambiar({ caracteristicas: { ...datos.caracteristicas, [c]: valor } });

  return (
    <>
      <section>
        <div className="fj-botones">
          <button type="button" className="pz-btn" onClick={() => cambiar({ caracteristicas: repartir(tirarCaracteristicas(6), clase) })}>
            <Dices aria-hidden="true" /> Tirar 4d6 y quitar el menor
          </button>
          <button type="button" className="pz-btn" onClick={() => cambiar({ caracteristicas: repartirEstandar(clase) })}>
            <ListOrdered aria-hidden="true" /> Usar 15, 14, 13, 12, 10 y 8
          </button>
        </div>
        <p className="fj-nota">
          {CLASES_HEROE[clase.clave] ? `Los valores altos van a lo que más usa la clase ${clase.nombre.toLowerCase()}. ` : ''}Después cámbialos como quieras.
        </p>
      </section>

      <ul className="fj-puntuaciones">
        {CARACTERISTICAS.map((c) => (
          <li key={c}>
            <label htmlFor={`fj-${c}`}>{NOMBRE_CARACTERISTICA[c]}</label>
            <div>
              <button type="button" className="pz-icono" onClick={() => poner(c, encajar(datos.caracteristicas[c] - 1))} disabled={datos.caracteristicas[c] <= 1} aria-label={`Bajar ${NOMBRE_CARACTERISTICA[c]}`}>
                <Minus />
              </button>
              <input
                id={`fj-${c}`}
                type="number"
                inputMode="numeric"
                min="1"
                max={TOPE}
                value={datos.caracteristicas[c] || ''}
                onChange={(e) => poner(c, parseInt(e.target.value, 10) || 0)}
                onBlur={() => poner(c, encajar(datos.caracteristicas[c]))}
              />
              <button type="button" className="pz-icono" onClick={() => poner(c, encajar(datos.caracteristicas[c] + 1))} disabled={datos.caracteristicas[c] >= TOPE} aria-label={`Subir ${NOMBRE_CARACTERISTICA[c]}`}>
                <Plus />
              </button>
            </div>
            <p>{aumentos[c] && `${conSigno(aumentos[c])} de tu raza: ${totales[c]}`}</p>
            <strong title="Modificador">{modificador(totales[c])}</strong>
          </li>
        ))}
      </ul>

      {reglas ? (
        <section className="fj-aumentos">
          <label>
            <input type="checkbox" checked={datos.sumarRaza} onChange={(e) => cambiar({ sumarRaza: e.target.checked })} />
            <span>
              Sumar los aumentos de {(datos.subraza || datos.raza).toLowerCase()}: {textoAumentos(raza, datos)}
            </span>
          </label>
          {datos.sumarRaza && reglas.aLibre && (
            <>
              <p className="fj-nota">Pon +1 en otras dos:</p>
              <Fichas
                opciones={CARACTERISTICAS.filter((c) => !reglas.aumentos[c]).map((c) => [c, NOMBRE_CARACTERISTICA[c]])}
                cuantas={reglas.aLibre}
                elegidas={datos.libres}
                onCambiar={(libres) => cambiar({ libres })}
              />
            </>
          )}
          {reglas.subraza && datos.subraza && datos.subraza !== reglas.subraza && <p className="fj-nota">Si «{datos.subraza}» te da algún aumento más, súmalo a mano: no viene en el reglamento libre.</p>}
        </section>
      ) : (
        <p className="fj-nota">Si tu raza da aumentos, súmalos arriba a mano.</p>
      )}
    </>
  );
}

function Cosas({ nombres }) {
  return cosasDeOpcion(nombres).map((cosa) => (
    <span key={cosa.nombre} className="fj-cosa">
      <strong>{cosa.nombre}</strong>
      {cosa.detalle && <small>{cosa.detalle}</small>}
    </span>
  ));
}

export function PasoEquipo({ datos, cambiar, clase }) {
  const equipo = EQUIPO_INICIAL[clase.clave];
  if (!equipo) return <p className="fj-nota">Una clase creada por ti no trae equipo de partida. Se lo pones luego en el inventario.</p>;

  return (
    <>
      {equipo.elecciones.map((eleccion, i) => (
        <section key={eleccion.label}>
          <h3 id={`fj-eleccion-${i}`}>{eleccion.label}</h3>
          <div className="fj-equipo" role="group" aria-labelledby={`fj-eleccion-${i}`}>
            {eleccion.opciones.map((opcion, j) => {
              const mismoNombre = opcion.objetos.length === 1 && opcion.objetos[0] === opcion.nombre;
              return (
                <button key={opcion.nombre} type="button" aria-pressed={(datos.equipo[i] ?? 0) === j} onClick={() => cambiar({ equipo: { ...datos.equipo, [i]: j } })}>
                  {!mismoNombre && <span className="fj-equipo-titulo">{opcion.nombre}</span>}
                  <Cosas nombres={opcion.objetos} />
                </button>
              );
            })}
          </div>
        </section>
      ))}
      {equipo.fijo.length > 0 && (
        <section>
          <h3>Y además, siempre</h3>
          <div className="fj-equipo es-fijo">
            <div>
              <Cosas nombres={equipo.fijo} />
            </div>
          </div>
        </section>
      )}
    </>
  );
}

export function PasoResumen({ datos, raza, clase, totales, objetos, hechizos, porElegir, campanas, irA }) {
  const reglas = CLASES_HEROE[clase.clave];
  const habilidades = habilidadesDe(datos, raza);
  const deOtroLado = habilidadesDe({ ...datos, habilidadesClase: [] }, raza);
  const faltan = (reglas?.eligeHabilidades || 0) - datos.habilidadesClase.filter((h) => !deOtroLado.includes(h)).length;
  const campana = campanas.find((c) => c.id === datos.partida_id)?.nombre;

  const sinSubclase = clase.nivelSubclase === 1 && clase.subclases?.length > 0 && !datos.subclase;
  const pendiente = [
    sinSubclase && `Te falta elegir: ${clase.nombreSubclase}`,
    faltan > 0 && `Te ${faltan > 1 ? 'quedan' : 'queda'} ${faltan} ${faltan > 1 ? 'habilidades' : 'habilidad'} por elegir`,
  ].filter(Boolean).join('. ');

  const filas = [
    ['identidad', 'Identidad', datos.nombre.trim() || 'Aún no tiene nombre', [datos.alineamiento, campana && `en ${campana}`].filter(Boolean).join(', ')],
    ['raza', 'Raza', datos.subraza || datos.raza, datos.subraza ? datos.raza : ''],
    ['clase', 'Clase', `${datos.clase} de nivel 1`, [datos.subclase, pendiente].filter(Boolean).join('. ')],
    ['caracteristicas', 'Características', CARACTERISTICAS.map((c) => `${c.toUpperCase()} ${totales[c]}`).join('  '), datos.sumarRaza && RAZAS_HEROE[raza.clave] ? 'Con los aumentos de tu raza ya sumados' : ''],
    ...(hechizos
      ? [['conjuros', 'Conjuros', hechizos.map((h) => h.nombre).join(', ') || 'Ninguno todavía', porElegir > 0 && `Te ${porElegir > 1 ? 'quedan' : 'queda'} ${porElegir} por elegir`]]
      : []),
    ['trasfondo', 'Trasfondo', datos.trasfondo || 'Ninguno', habilidades.length > 0 && `Se le da bien: ${habilidades.map((h) => NOMBRE_HABILIDAD[h]).join(', ')}`],
    ['equipo', 'Equipo', `${objetos.length} ${objetos.length === 1 ? 'cosa' : 'cosas'}`, objetos.map((o) => (o.cantidad > 1 ? `${o.nombre} (${o.cantidad})` : o.nombre)).join(', ')],
  ];

  return (
    <>
      <ul className="fj-resumen">
        {filas.map(([paso, titulo, valor, detalle]) => (
          <li key={paso}>
            <button type="button" onClick={() => irA(paso)} aria-label={`Cambiar ${titulo.toLowerCase()}: ${valor}`}>
              <span>{titulo}</span>
              <strong>{valor}</strong>
              {detalle && <small>{detalle}</small>}
              <Pencil aria-hidden="true" />
            </button>
          </li>
        ))}
      </ul>
      <p className="fj-aviso">
        <Shield aria-hidden="true" />
        <span>Repásalo bien: la raza, la clase, el trasfondo y las características base no se pueden cambiar después desde la ficha.</span>
      </p>
    </>
  );
}
