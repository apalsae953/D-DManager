import { useState } from 'react';
import { Dices, PencilRuler, RefreshCw } from 'lucide-react';
import { Ventana } from '../comunes/Ventana.jsx';
import { Pestanas } from '../comunes/Pestanas.jsx';

// Cómo empezar un personaje, en todos los modos: paso a paso, uno ya hecho o uno al
// azar. Cada modo pasa sus listas y sabe montar la ficha a partir del plan:
//   listos:  [{ clave, nombre, linea, texto, plan }]
//   razas, clases: [{ clave, nombre }]
//   alAzar({ raza, clase, tirarDados }) → plan
//   resumir(plan) → { nombre, linea, datos: [[nombre, valor]], detalle: [texto] }
//   emblema(plan) → dibujo de su clase
//   onElegir(plan) → promesa
//   nota: de dónde salen los ya hechos, si hace falta decirlo
export function ElegirHeroe({ titulo, palabra, listos, razas, clases, alAzar, resumir, emblema, onElegir, onPasoAPaso, onCerrar, etiquetas = ['Raza', 'Clase'], nota }) {
  const [pestana, setPestana] = useState('listos');
  const [elegido, setElegido] = useState(null);
  const [filtros, setFiltros] = useState({ raza: '', clase: '', tirarDados: false });
  const [creando, setCreando] = useState(false);

  const tirar = (nuevos = filtros) => setElegido(alAzar({ raza: nuevos.raza || undefined, clase: nuevos.clase || undefined, tirarDados: nuevos.tirarDados }));
  const cambiarFiltro = (cambio) => {
    const nuevos = { ...filtros, ...cambio };
    setFiltros(nuevos);
    tirar(nuevos);
  };
  const cambiarPestana = (clave) => {
    setPestana(clave);
    if (clave === 'azar') tirar();
    else setElegido(null);
  };
  const crear = async () => {
    setCreando(true);
    // Si falla, la ventana sigue abierta: el aviso ya explica qué ha pasado.
    if ((await onElegir(elegido)) === false) setCreando(false);
  };

  const resumen = elegido && resumir(elegido);
  const pie = (
    <>
      <button type="button" className="pz-btn" onClick={onPasoAPaso} disabled={creando}>
        <PencilRuler aria-hidden="true" /> Crearlo paso a paso
      </button>
      {resumen && (
        <button type="button" className="pz-btn es-fuerte" onClick={crear} disabled={creando}>
          {creando ? 'Creando…' : `Quedarme con ${resumen.nombre}`}
        </button>
      )}
    </>
  );

  return (
    <Ventana titulo={titulo} onCerrar={onCerrar} ancho="es-ancha" pie={pie} className="hr">
      <Pestanas
        etiqueta="Formas de empezar"
        activa={pestana}
        onCambiar={cambiarPestana}
        pestanas={[
          { clave: 'listos', etiqueta: 'Ya hechos' },
          { clave: 'azar', etiqueta: 'Al azar', Icono: Dices },
        ]}
      />

      {pestana === 'listos' && (
        <>
          <p className="hr-nota">Todos empiezan a nivel 1, completos. Después puedes cambiar lo que quieras en su ficha. {nota}</p>
          <div className="hr-lista">
            {listos.map((h) => (
              <button key={h.clave} type="button" className="hr-heroe" aria-pressed={elegido === h.plan} onClick={() => setElegido(elegido === h.plan ? null : h.plan)}>
                <span className="hr-emblema" aria-hidden="true">{emblema(h.plan)}</span>
                <span className="hr-nombre"><b>{h.nombre}</b><small>{h.linea}</small></span>
                <span className="hr-texto">{h.texto}</span>
                {elegido === h.plan && <Datos resumen={resumen} />}
              </button>
            ))}
          </div>
        </>
      )}

      {pestana === 'azar' && (
        <>
          <div className="hr-azar">
            <label>
              {etiquetas[0]}
              <select className="pz-campo" value={filtros.raza} onChange={(e) => cambiarFiltro({ raza: e.target.value })}>
                <option value="">La que salga</option>
                {razas.map((r) => <option key={r.clave} value={r.clave}>{r.nombre}</option>)}
              </select>
            </label>
            <label>
              {etiquetas[1]}
              <select className="pz-campo" value={filtros.clase} onChange={(e) => cambiarFiltro({ clase: e.target.value })}>
                <option value="">La que salga</option>
                {clases.map((c) => <option key={c.clave} value={c.clave}>{c.nombre}</option>)}
              </select>
            </label>
            <label>
              Características
              <select className="pz-campo" value={filtros.tirarDados ? 'dados' : 'fijas'} onChange={(e) => cambiarFiltro({ tirarDados: e.target.value === 'dados' })}>
                <option value="fijas">Las estándar</option>
                <option value="dados">Tiradas con dados</option>
              </select>
            </label>
            <button type="button" className="pz-btn" onClick={() => tirar()}>
              <RefreshCw aria-hidden="true" /> Otro {palabra}
            </button>
          </div>
          {resumen && (
            <article className="hr-heroe es-unico" aria-live="polite">
              <span className="hr-emblema" aria-hidden="true">{emblema(elegido)}</span>
              <span className="hr-nombre"><b>{resumen.nombre}</b><small>{resumen.linea}</small></span>
              <Datos resumen={resumen} />
            </article>
          )}
        </>
      )}
    </Ventana>
  );
}

function Datos({ resumen }) {
  return (
    <span className="hr-datos">
      <span className="hr-cifras">
        {resumen.datos.map(([nombre, valor]) => (
          <span key={nombre}><small>{nombre}</small> <strong>{valor}</strong></span>
        ))}
      </span>
      {resumen.detalle.filter(Boolean).map((linea) => <span key={linea}>{linea}</span>)}
    </span>
  );
}
