import { useMemo, useState } from 'react';
import { CULTURAS } from '../../../datos/tierramedia/culturas.js';
import { NOMBRE_CARACTERISTICA_TM } from '../../../datos/tierramedia/habilidades.js';
import { OFICIOS } from '../../../datos/tierramedia/oficios.js';
import { RECOMPENSAS, VIRTUDES_COMUNES, VIRTUDES_CULTURALES } from '../../../datos/tierramedia/virtudes.js';
import { Cabecera, Chip, Desplegable, enLista, Marcas, Pagina, Placa, TituloConSenda, Vacio } from '../ui.jsx';

const llano = (t) => String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const GRUPOS = [
  { clave: 'comunes', etiqueta: 'De cualquiera', de: VIRTUDES_COMUNES },
  ...CULTURAS.filter((c) => VIRTUDES_CULTURALES[c.clave]).map((c) => ({ clave: c.clave, etiqueta: c.etiqueta, de: VIRTUDES_CULTURALES[c.clave] })),
];
const PIEZA = { armadura: 'armaduras', escudo: 'escudos', arma: 'armas', cuerpo: 'armas cuerpo a cuerpo', distancia: 'armas a distancia' };

export function Virtudes() {
  const [busca, setBusca] = useState('');
  const [grupo, setGrupo] = useState([]);
  const grupos = useMemo(() => {
    const t = llano(busca.trim());
    return GRUPOS.filter((g) => !grupo.length || grupo.includes(g.clave))
      .map((g) => ({ ...g, de: g.de.filter((v) => !t || llano(`${v.etiqueta} ${v.nombre} ${v.texto}`).includes(t)) }))
      .filter((g) => g.de.length);
  }, [busca, grupo]);
  return (
    <Pagina>
      <Cabecera seccion="virtudes" titulo="Virtudes" />
      <div className="tm-pila">
        <input className="pz-campo" type="search" value={busca} onChange={(e) => setBusca(e.target.value)} placeholder="Busca una virtud" aria-label="Buscar virtud" />
        <Marcas etiqueta="De quién" opciones={GRUPOS.map((g) => [g.clave, g.etiqueta])} elegidas={grupo} onCambiar={setGrupo} />
      </div>
      {!grupos.length && <div className="mt-4"><Vacio titulo="Ninguna con ese nombre">Prueba con otra palabra.</Vacio></div>}
      {grupos.map((g) => (
        <section key={g.clave}>
          <TituloConSenda>{g.etiqueta}</TituloConSenda>
          <Placa>
            {g.de.map((v) => (
              <Desplegable key={v.clave} titulo={v.etiqueta} original={v.nombre} extra={v.aumento && <Chip tono="oro">{v.aumento.de.length > 5 ? 'Una a elegir' : enLista(v.aumento.de.map((c) => NOMBRE_CARACTERISTICA_TM[c].slice(0, 3)), 'o')} +{v.aumento.n}</Chip>}>
                <p>{v.texto}</p>
                {v.requisito && <p className="tm-nota">Hace falta: {typeof v.requisito === 'string' ? v.requisito : v.requisito.texto}</p>}
              </Desplegable>
            ))}
          </Placa>
        </section>
      ))}
      <TituloConSenda>Oficios</TituloConSenda>
      <Placa>
        <p className="tm-texto mb-2">Lo más parecido a la magia que sabe hacer una persona. Los eruditos aprenden varios.</p>
        {OFICIOS.map((o) => (
          <Desplegable key={o.clave} titulo={o.etiqueta} original={o.nombre} extra={o.accion && <Chip>{o.accion}</Chip>}>
            {o.siempre && <p><b>Siempre.</b> {o.siempre}</p>}
            <p>{o.texto}</p>
            {o.mejoras && <ul className="tm-nota grid gap-1">{Object.entries(o.mejoras).map(([n, t]) => <li key={n}><b>Nivel {n}.</b> {t}</li>)}</ul>}
          </Desplegable>
        ))}
      </Placa>
      <TituloConSenda>Recompensas</TituloConSenda>
      <Placa>
        <p className="tm-texto mb-2">Una mejora para siempre en algo que ya llevas. No se vende ni se pone dos veces en la misma pieza.</p>
        {RECOMPENSAS.map((r) => <Desplegable key={r.clave} titulo={r.etiqueta} original={r.nombre}><p>{r.texto}</p><p className="tm-nota">Para {enLista((r.a || []).map((x) => PIEZA[x] || x))}.</p></Desplegable>)}
      </Placa>
    </Pagina>
  );
}
