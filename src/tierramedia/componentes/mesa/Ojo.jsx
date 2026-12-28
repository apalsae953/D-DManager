import { useState } from 'react';
import { Eye } from 'lucide-react';
import { OJO, TIERRAS_VIAJE } from '../../../datos/tierramedia/aventura.js';
import { d, ojoInicial, umbralDelOjo } from '../../motor/aventura.js';
import { Aviso, Contador, Desplegable, Marcas, Original, Placa } from '../ui.jsx';

// La atención del Enemigo. Es una regla opcional y solo la ve quien dirige.
export function Ojo({ ojo, heroes, cambiar }) {
  const base = ojoInicial(heroes);
  const { valor = base, tierra = 'salvaje', marcas = [] } = ojo || {};
  const poner = (cambios) => cambiar({ ojo: { valor, tierra, marcas, ...cambios } });
  const umbral = umbralDelOjo(tierra, marcas);
  const mira = valor >= umbral;
  const [episodio, setEpisodio] = useState(null);
  return (
    <div className="tm-dos">
      <Placa titulo="El Ojo">
        <div className="tm-ojo" style={{ '--parte': Math.min(1, valor / umbral) }}>
          <svg viewBox="0 0 200 100" aria-hidden="true">
            <path className="tm-ojo-fuego" d="M4 50C40 8 72 2 100 2s60 6 96 48c-36 42-68 48-96 48S40 92 4 50z" />
            <path className="tm-ojo-iris" d="M100 8c22 0 38 19 38 42s-16 42-38 42-38-19-38-42 16-42 38-42z" />
            <path d="M100 8c6 14 8 27 8 42s-2 28-8 42c-6-14-8-27-8-42s2-28 8-42z" fill="#070403" />
          </svg>
          <p><b className="text-3xl">{valor}</b> de {umbral}</p>
        </div>
        <div className="tm-fila mt-4 justify-center">
          <Contador etiqueta="Atención del Ojo" valor={valor} onCambiar={(n) => poner({ valor: n })} />
          <button type="button" className="pz-btn" onClick={() => { poner({ valor: base }); setEpisodio(null); }}>Volver a {base}</button>
        </div>
        {mira && (
          <Aviso Icono={Eye} tono="sombra">
            <b>Os ha encontrado.</b> Algo pasa, y luego la cuenta vuelve al principio.
            <div className="tm-acciones mt-2"><button type="button" className="pz-btn es-fuerte" onClick={() => { setEpisodio(OJO.episodios[d(OJO.episodios.length) - 1]); poner({ valor: base }); }}>Que pase algo</button></div>
          </Aviso>
        )}
        {episodio && <div className="tm-suceso mt-4" aria-live="polite"><div><h3 className="text-xl">{episodio[0]}</h3><Original>{episodio[1]}</Original></div><p className="tm-texto">{episodio[2]}</p></div>}
      </Placa>
      <Placa titulo="Dónde estáis">
        <Marcas etiqueta="Tierra" maximo={1} opciones={TIERRAS_VIAJE.map((t) => [t.clave, `${t.etiqueta}, ${OJO.umbrales[t.clave]}`])} elegidas={[tierra]} onCambiar={([t]) => t && poner({ tierra: t })} />
        <h3 className="mt-5 text-xl">Qué lo cambia</h3>
        <div className="mt-2"><Marcas etiqueta="Qué lo cambia" opciones={OJO.modificadores.map(([clave, texto, n]) => [clave, `${texto} (${n > 0 ? '+' : '−'}${Math.abs(n)})`])} elegidas={marcas} onCambiar={(m) => poner({ marcas: m })} /></div>
        <h3 className="mt-5 text-xl">Qué lo hace subir</h3>
        <ul className="tm-nota mt-1 grid gap-1">{OJO.subidas.map(([que, cuanto]) => <li key={que}>{que}: <b>{cuanto}</b></li>)}</ul>
        <div className="mt-4"><Desplegable titulo="Ejemplos del manual" original="Revelation Episodes"><dl className="grid gap-2">{OJO.episodios.map(([t, , x]) => <div key={t}><dt className="tm-rotulo">{t}</dt><dd>{x}</dd></div>)}</dl></Desplegable></div>
        <p className="tm-nota mt-3">Empieza en {base} por la cultura que más llama la atención, los veteranos y las armas famosas. Es una regla opcional: si no la usáis, olvidad esta pestaña.</p>
      </Placa>
    </div>
  );
}
