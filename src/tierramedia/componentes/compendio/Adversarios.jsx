import { useMemo, useState } from 'react';
import { Copy, Dices, Pencil, Plus, Swords, Trash2 } from 'lucide-react';
import { Ventana } from '../../../components/comunes/Ventana.jsx';
import { useAvisos } from '../../../contexto/ContextoAvisos.jsx';
import { GRUPOS_ADVERSARIO } from '../../../datos/tierramedia/adversarios.js';
import { sinNombre } from '../../motor/criaturas.js';
import { Cabecera, Chip, Contador, Marcas, Original, Pagina, Placa, TituloConSenda, Vacio } from '../ui.jsx';
import { BloqueAdversario } from './BloqueAdversario.jsx';
import { EditorAdversario } from './EditorAdversario.jsx';

const GRUPOS = [{ clave: 'propios', etiqueta: 'Los vuestros', texto: 'Los que habéis inventado vosotros.' }, ...GRUPOS_ADVERSARIO];
const llano = (t) => String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

export function Adversarios({ registro, conSesion }) {
  const [editando, setEditando] = useState(null);
  return (
    <Pagina>
      <Cabecera seccion="adversarios" titulo="Adversarios">
        <button type="button" className="pz-btn es-fuerte" onClick={() => setEditando({})}><Plus aria-hidden="true" /> Inventar uno</button>
      </Cabecera>
      <ListaAdversarios registro={registro} onEditar={setEditando} />
      <SinNombre onGuardar={registro.crear} />
      {!conSesion && <p className="tm-nota mt-4">Los que inventes se guardan en este navegador; con cuenta, te siguen a cualquier sitio.</p>}
      {editando && <EditorAdversario inicial={editando.etiqueta ? editando : null} onCerrar={() => setEditando(null)} onGuardar={(a) => (editando.id ? registro.actualizar(editando.id, a) : registro.crear(a))} />}
    </Pagina>
  );
}

// La lista con su buscador. En la mesa, `onLlevar` manda a uno a la iniciativa.
export function ListaAdversarios({ registro, onEditar, onLlevar }) {
  const { confirmar } = useAvisos();
  const [busca, setBusca] = useState('');
  const [grupo, setGrupo] = useState([]);
  const [viendo, setViendo] = useState(null);
  const visto = registro.todos.find((a) => (a.id || a.clave) === viendo);
  const filtrados = useMemo(() => {
    const t = llano(busca.trim());
    return registro.todos.filter((a) => (!grupo.length || grupo.includes(a.propio ? 'propios' : a.grupo)) && (!t || llano(`${a.etiqueta} ${a.nombre} ${a.tipo}`).includes(t)));
  }, [registro.todos, busca, grupo]);
  const hay = GRUPOS.filter((g) => registro.todos.some((a) => (a.propio ? 'propios' : a.grupo) === g.clave));

  return (
    <div>
      <div className="tm-pila">
        <input className="pz-campo" type="search" value={busca} onChange={(e) => setBusca(e.target.value)} placeholder="Busca un orco, un trol, un tumulario…" aria-label="Buscar adversario" />
        <Marcas etiqueta="Grupo" opciones={hay.map((g) => [g.clave, g.etiqueta])} elegidas={grupo} onCambiar={setGrupo} />
      </div>
      {!filtrados.length && <div className="mt-4"><Vacio titulo="Ni rastro">Prueba con otro nombre o quita el filtro.</Vacio></div>}
      {hay.map((g) => {
        const suyos = filtrados.filter((a) => (a.propio ? 'propios' : a.grupo) === g.clave);
        if (!suyos.length) return null;
        return (
          <section key={g.clave}>
            <TituloConSenda>{g.etiqueta}</TituloConSenda>
            <p className="tm-texto mb-3">{g.texto}</p>
            {g.regla && <p className="tm-nota mb-3"><b>{g.regla[0]}.</b> {g.regla[2]} <Original>{g.regla[1]}</Original></p>}
            <div className="tm-rejilla">
              {suyos.map((a) => (
                <button key={a.id || a.clave} type="button" className="tm-tarjeta" onClick={() => setViendo(a.id || a.clave)}>
                  <span><b>{a.etiqueta}</b>{a.nombre && <><br /><Original>{a.nombre}</Original></>}</span>
                  <span className="tm-fila"><Chip tono="brasa">Desafío {a.desafio}</Chip><Chip>CA {a.ca}</Chip><Chip>{a.vida} PG</Chip></span>
                </button>
              ))}
            </div>
          </section>
        );
      })}
      {visto && (
        <Ventana titulo={visto.etiqueta} onCerrar={() => setViendo(null)} ancho="es-ancha">
          <Original>{visto.nombre}</Original>
          <BloqueAdversario de={visto} />
          <div className="tm-acciones mt-4">
            {onLlevar && <button type="button" className="pz-btn es-fuerte" onClick={() => { onLlevar(visto); setViendo(null); }}><Swords aria-hidden="true" /> A la iniciativa</button>}
            {onEditar && visto.propio && <button type="button" className="pz-btn" onClick={() => { setViendo(null); onEditar(visto); }}><Pencil aria-hidden="true" /> Editar</button>}
            {onEditar && <button type="button" className="pz-btn" onClick={() => { const { id, clave, ...copia } = visto; setViendo(null); onEditar({ ...copia, etiqueta: `${visto.etiqueta} (otro)` }); }}><Copy aria-hidden="true" /> Copiar y cambiar</button>}
            {onEditar && visto.propio && (
              <button
                type="button"
                className="pz-btn"
                onClick={async () => {
                  if (await confirmar({ titulo: `¿Borrar a ${visto.etiqueta}?`, mensaje: 'No se puede deshacer.', textoConfirmar: 'Borrar', peligro: true })) { setViendo(null); registro.eliminar(visto.id); }
                }}
              >
                <Trash2 aria-hidden="true" /> Borrar
              </button>
            )}
          </div>
        </Ventana>
      )}
    </div>
  );
}

// Las Cosas sin Nombre, con las ocho tablas del manual.
function SinNombre({ onGuardar }) {
  const { avisar } = useAvisos();
  const [cuantos, setCuantos] = useState(2);
  const [bicho, setBicho] = useState(null);
  return (
    <section>
      <TituloConSenda>Las Cosas sin Nombre</TituloConSenda>
      <Placa>
        <p className="tm-texto">Seres más viejos que Sauron, que ni él conoce, en lo más hondo de la tierra y de los lagos. No hay dos iguales: se sacan tirando en las ocho tablas del manual. Cada rasgo sube 1 su desafío. <Original>Nameless Things, p. 164</Original></p>
        <div className="tm-fila mt-3">
          <span className="tm-nota">Rasgos</span><Contador etiqueta="Rasgos" valor={cuantos} minimo={1} maximo={4} onCambiar={setCuantos} />
          <button type="button" className="pz-btn es-fuerte" onClick={() => setBicho(sinNombre({ rasgos: cuantos }))}><Dices aria-hidden="true" /> Despertar algo</button>
        </div>
        {bicho && (
          <div className="mt-5" aria-live="polite">
            <h3 className="mb-2 text-2xl">{bicho.etiqueta}</h3>
            <BloqueAdversario de={bicho} />
            <div className="tm-acciones mt-4"><button type="button" className="pz-btn" onClick={async () => { const { id, clave, ...resto } = bicho; if (await onGuardar(resto)) avisar.exito('Está en «Los vuestros».', { titulo: 'Guardado' }); }}>Guardarlo con los vuestros</button></div>
          </div>
        )}
      </Placa>
    </section>
  );
}
