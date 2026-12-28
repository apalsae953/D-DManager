import { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { Ventana } from '../../../components/comunes/Ventana.jsx';
import { CULTURAS, HERRAMIENTAS } from '../../../datos/tierramedia/culturas.js';
import { ARMAS } from '../../../datos/tierramedia/equipo.js';
import { CARACTERISTICAS_TM, NOMBRE_CARACTERISTICA_TM, TODAS_LAS_HABILIDADES, nombreHabilidad } from '../../../datos/tierramedia/habilidades.js';
import { TODAS_LAS_VIRTUDES } from '../../../datos/tierramedia/virtudes.js';
import { competenciasDe, habilidadesCompetentes, tieneVirtud } from '../../motor/heroe.js';
import { Campo, Marcas, Opcion } from '../ui.jsx';

const nombreDeGrupo = (clave) => (clave === 'comun' ? 'Para cualquiera' : CULTURAS.find((c) => c.clave === clave)?.etiqueta || clave);

// Lo que pide elegir una virtud, ya relleno con lo único posible si no hay más.
export const eleccionInicial = (v) => ({
  ...(v.aumento ? { aumento: v.aumento.de.length === 1 ? Array(v.aumento.n || 1).fill(v.aumento.de[0]) : [] } : {}),
  ...(v.salvacion?.length === 1 ? { salvacion: v.salvacion[0] } : {}),
});
export const virtudCompleta = (v, e) =>
  (!v.aumento || (e.aumento || []).length >= (v.aumento.n || 1)) && (!v.salvacion || e.salvacion) && (!v.habilidad || e.habilidad) && (!v.herramienta || e.herramienta) && (!v.arma || e.arma) && (!v.pericia || e.pericia || e.periciaHerramienta) && (!v.aprende || e.habilidad || e.herramienta || e.arma);

const lista = (campo, todas) => (Array.isArray(campo) ? campo : campo?.de || todas);

// Una lista que mezcla habilidades, herramientas y armas: cada grupo rellena su campo de la
// elección y vacía los demás.
function Mezcla({ etiqueta, ayuda, grupos, eleccion, onCambiar }) {
  const puesto = grupos.find(([campo]) => eleccion[campo]);
  return (
    <Campo etiqueta={etiqueta} ayuda={ayuda}>
      <select
        className="pz-campo"
        value={puesto ? `${puesto[0]}:${eleccion[puesto[0]]}` : ''}
        onChange={(e) => {
          const [campo, clave] = e.target.value.split(':');
          const limpia = Object.fromEntries(Object.entries(eleccion).filter(([c]) => !grupos.some(([g]) => g === c)));
          onCambiar(clave ? { ...limpia, [campo]: clave } : limpia);
        }}
      >
        <option value="">Elige</option>
        {grupos.filter(([, , opciones]) => opciones.length).map(([campo, nombre, opciones]) => (
          <optgroup key={campo} label={nombre}>
            {opciones.map(([clave, texto]) => <option key={clave} value={`${campo}:${clave}`}>{texto}</option>)}
          </optgroup>
        ))}
      </select>
    </Campo>
  );
}
const comoHabilidad = (c) => [c, nombreHabilidad(c)];
const comoHerramienta = (c) => [c, HERRAMIENTAS[c]];

// «Maestría»: algo nuevo que aprender y una competencia propia que se duplica.
function DetallesMaestria({ heroe, eleccion, onCambiar }) {
  const sabe = habilidadesCompetentes(heroe);
  const maneja = competenciasDe(heroe);
  const nueva = eleccion.habilidad || eleccion.herramienta;
  const cambiar = (e) => {
    // Si se cambia lo aprendido, no puede seguir duplicado lo que ya no se tiene.
    const pierde = nueva && nueva !== (e.habilidad || e.herramienta) && [e.pericia, e.periciaHerramienta].includes(nueva);
    onCambiar(pierde ? { ...e, pericia: undefined, periciaHerramienta: undefined } : e);
  };
  return (
    <>
      <Mezcla
        etiqueta="Aprendes"
        eleccion={eleccion}
        onCambiar={cambiar}
        grupos={[
          ['habilidad', 'Habilidades', TODAS_LAS_HABILIDADES.filter((c) => !sabe.competente.has(c)).map(comoHabilidad)],
          ['herramienta', 'Herramientas', Object.keys(HERRAMIENTAS).filter((c) => !maneja.herramientas.includes(c)).map(comoHerramienta)],
          ['arma', 'Armas', ARMAS.filter((a) => !maneja.armas.includes(a.clave) && !maneja.armas.includes(a.grupo)).map((a) => [a.clave, a.etiqueta])],
        ]}
      />
      <Mezcla
        etiqueta="Doble competencia"
        ayuda="En una habilidad o herramienta que ya domines, o en la que acabas de aprender."
        eleccion={eleccion}
        onCambiar={onCambiar}
        grupos={[
          ['pericia', 'Habilidades', TODAS_LAS_HABILIDADES.filter((c) => (sabe.competente.has(c) && !sabe.pericia.has(c)) || c === eleccion.habilidad).map(comoHabilidad)],
          ['periciaHerramienta', 'Herramientas', Object.keys(HERRAMIENTAS).filter((c) => (maneja.herramientas.includes(c) && !maneja.herramientasDobles.includes(c)) || c === eleccion.herramienta).map(comoHerramienta)],
        ]}
      />
    </>
  );
}

// Las decisiones de una virtud concreta. Sirve también en el creador.
export function DetallesVirtud({ virtud, eleccion, onCambiar, heroe }) {
  const poner = (campo) => (valor) => onCambiar({ ...eleccion, [campo]: valor });
  const suelto = (campo, etiqueta, opciones) => (
    <Campo etiqueta={etiqueta}>
      <select className="pz-campo" value={eleccion[campo] || ''} onChange={(e) => poner(campo)(e.target.value)}>
        <option value="">Elige</option>
        {opciones.map(([clave, texto]) => (
          <option key={clave} value={clave}>{texto}</option>
        ))}
      </select>
    </Campo>
  );
  const n = virtud.aumento?.n || 1;
  return (
    <div className="tm-pila">
      {virtud.aumento && (virtud.aumento.de.length > 1 || n > 1) && (
        <div className="tm-campo">
          <span>{n > 1 ? `Reparte ${n} puntos` : 'Sube 1 punto'}</span>
          {n > 1 ? (
            <div className="tm-campos">
              {Array.from({ length: n }, (_, i) => (
                <select key={i} className="pz-campo" aria-label={`Punto ${i + 1}`} value={eleccion.aumento?.[i] || ''} onChange={(e) => poner('aumento')(Object.assign([...(eleccion.aumento || [])], { [i]: e.target.value }).filter(Boolean))}>
                  <option value="">Elige</option>
                  {virtud.aumento.de.map((c) => <option key={c} value={c}>{NOMBRE_CARACTERISTICA_TM[c]}</option>)}
                </select>
              ))}
            </div>
          ) : (
            <Marcas etiqueta="Característica" opciones={virtud.aumento.de.map((c) => [c, NOMBRE_CARACTERISTICA_TM[c]])} elegidas={eleccion.aumento || []} maximo={1} onCambiar={poner('aumento')} />
          )}
        </div>
      )}
      {virtud.salvacion && virtud.salvacion.length !== 1 && suelto('salvacion', 'Salvación', (Array.isArray(virtud.salvacion) ? virtud.salvacion : CARACTERISTICAS_TM.map(([c]) => c)).map((c) => [c, NOMBRE_CARACTERISTICA_TM[c]]))}
      {virtud.habilidad && suelto('habilidad', 'Habilidad', lista(virtud.habilidad, TODAS_LAS_HABILIDADES).map((c) => [c, nombreHabilidad(c)]))}
      {virtud.herramienta && suelto('herramienta', 'Herramienta', lista(virtud.herramienta, Object.keys(HERRAMIENTAS)).map((c) => [c, HERRAMIENTAS[c]]))}
      {virtud.arma && suelto('arma', 'Arma', ARMAS.map((a) => [a.clave, a.etiqueta]))}
      {virtud.aprende && <DetallesMaestria heroe={heroe} eleccion={eleccion} onCambiar={onCambiar} />}
      {virtud.pericia && !virtud.aprende && suelto('pericia', 'Doble competencia', lista(virtud.pericia, TODAS_LAS_HABILIDADES).map((c) => [c, nombreHabilidad(c)]))}
    </div>
  );
}

export function ElegirVirtud({ heroe, onElegir, onCerrar }) {
  const [busqueda, setBusqueda] = useState('');
  const [elegida, setElegida] = useState(null);
  const [eleccion, setEleccion] = useState({});
  const [propia, setPropia] = useState(null);

  const grupos = useMemo(() => {
    const termino = busqueda.trim().toLowerCase();
    const orden = [heroe.cultura, 'comun', ...CULTURAS.map((c) => c.clave)];
    return [...new Set(orden)]
      .map((grupo) => [grupo, TODAS_LAS_VIRTUDES.filter((v) => v.grupo === grupo && !tieneVirtud(heroe, v.clave) && (!termino || `${v.etiqueta} ${v.nombre} ${v.texto}`.toLowerCase().includes(termino)))])
      .filter(([, virtudes]) => virtudes.length);
  }, [busqueda, heroe]);

  const elegir = (v) => {
    setElegida(v);
    setEleccion(eleccionInicial(v));
  };
  const lista = propia ? Boolean(propia.etiqueta.trim()) : elegida && virtudCompleta(elegida, eleccion);

  return (
    <Ventana
      titulo="Elegir una virtud"
      onCerrar={onCerrar}
      ancho="es-ancha"
      pie={
        <>
          {elegida && !propia && !lista && <p className="mr-auto self-center text-sm">Completa lo que da a elegir.</p>}
          <button type="button" className="pz-btn" onClick={() => setPropia(propia ? null : { etiqueta: '', texto: '' })}>
            {propia ? 'Volver a la lista' : 'Inventar una'}
          </button>
          <button type="button" className="pz-btn es-fuerte" disabled={!lista} onClick={() => onElegir(propia ? { propia: { etiqueta: propia.etiqueta.trim(), texto: propia.texto } } : { clave: elegida.clave, eleccion })}>
            Añadir virtud
          </button>
        </>
      }
    >
      {propia ? (
        <div className="tm-pila">
          <Campo etiqueta="Nombre">
            <input className="pz-campo" value={propia.etiqueta} onChange={(e) => setPropia({ ...propia, etiqueta: e.target.value })} autoFocus maxLength={80} />
          </Campo>
          <Campo etiqueta="Qué hace" ayuda="Lo que suba una cifra se cambia a mano en la ficha.">
            <textarea className="pz-campo" rows={5} value={propia.texto} onChange={(e) => setPropia({ ...propia, texto: e.target.value })} />
          </Campo>
        </div>
      ) : (
        <div className="tm-pila">
          {elegida && (
            <section className="tm-aviso">
              <div className="tm-pila w-full">
                <h3 className="text-xl">{elegida.etiqueta}</h3>
                <p className="tm-texto">{elegida.texto}</p>
                <DetallesVirtud virtud={elegida} eleccion={eleccion} onCambiar={setEleccion} heroe={heroe} />
              </div>
            </section>
          )}
          <label className="relative block">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 opacity-60" aria-hidden="true" />
            <input className="pz-campo !pl-9" value={busqueda} onChange={(e) => setBusqueda(e.target.value)} placeholder="Buscar virtud" aria-label="Buscar virtud" />
          </label>
          {grupos.map(([grupo, virtudes]) => (
            <section key={grupo}>
              <h3 className="mb-2 text-xl">{nombreDeGrupo(grupo)}</h3>
              <div className="tm-rejilla" role="radiogroup" aria-label={nombreDeGrupo(grupo)}>
                {virtudes.map((v) => (
                  <Opcion key={v.clave} activa={elegida?.clave === v.clave} titulo={v.etiqueta} original={v.nombre} texto={v.texto} onClick={() => elegir(v)} />
                ))}
              </div>
            </section>
          ))}
          {!grupos.length && <p>Ninguna virtud coincide con «{busqueda}».</p>}
        </div>
      )}
    </Ventana>
  );
}
