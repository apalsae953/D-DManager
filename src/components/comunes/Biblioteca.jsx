import { useEffect, useState } from 'react';
import { Search, Share2, Trash2 } from 'lucide-react';
import { useAvisos } from '../../contexto/ContextoAvisos.jsx';
import { cabe } from '../../dominio/biblioteca.js';
import { listarBiblioteca, pedirContenido, publicar, retirar } from '../../servicios/biblioteca.js';
import { Ventana } from './Ventana.jsx';
import '../../estilos/mundo.css';
import '../../estilos/charla.css';

const TEXTOS = {
  historia: { titulo: 'Historias compartidas', una: 'esta historia', usar: 'Usarla en mi campaña', viaja: 'Va el árbol entero, con tus notas de cada escena.' },
  campana: { titulo: 'Campañas compartidas', una: 'esta campaña', usar: 'Dirigirla', viaja: 'Van la historia, las misiones, los personajes no jugadores, las facciones y las normas, con sus notas. No va nada de tus jugadores, ni la bitácora, ni el tablón, ni tus notas sueltas.' },
  tecnica: { titulo: 'Técnicas compartidas', una: 'esta técnica', usar: 'Usarla', viaja: 'Va la técnica entera. Tu ficha no.' },
};
const sinTildes = (t) => (t || '').normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
const fecha = (f) => new Date(f).toLocaleDateString('es-ES', { day: 'numeric', month: 'long', year: 'numeric' });

// Lo que ha compartido la gente, para usarlo, y lo propio, para compartirlo.
// `propias` es [{ clave, titulo, descripcion, preparar }] y `leer` revisa lo que llega:
// devuelve null si no vale. `onUsar` recibe lo leído; si devuelve false, no se cierra.
export function Biblioteca({ sistema, tipo, propias, leer, onUsar, onCerrar }) {
  const { avisar, confirmar } = useAvisos();
  const textos = TEXTOS[tipo];
  const [lista, setLista] = useState(null);
  const [fallo, setFallo] = useState(false);
  const [busqueda, setBusqueda] = useState('');
  const [ocupado, setOcupado] = useState(false);
  const [vez, setVez] = useState(0);

  useEffect(() => {
    let vivo = true;
    listarBiblioteca(sistema, tipo).then(
      (datos) => vivo && (setLista(datos), setFallo(false)),
      () => vivo && setFallo(true)
    );
    return () => {
      vivo = false;
    };
  }, [sistema, tipo, vez]);

  const ocupar = async (hacer, alFallar) => {
    if (ocupado) return;
    setOcupado(true);
    try {
      await hacer();
    } catch (error) {
      console.error('Biblioteca:', error);
      avisar.error('Revisa la conexión e inténtalo otra vez.', { titulo: alFallar });
    }
    setOcupado(false);
  };
  const usar = (cosa) =>
    ocupar(async () => {
      const contenido = await pedirContenido(cosa.id);
      const leida = contenido && leer(contenido);
      if (!leida) {
        avisar.error(contenido ? 'Está dañada y no se puede abrir.' : 'Ya no está en la biblioteca.', { titulo: `No se ha podido traer «${cosa.titulo}»` });
        return;
      }
      if ((await onUsar(leida)) !== false) onCerrar();
    }, 'No se ha podido traer');
  const quitar = async (cosa) => {
    if (!(await confirmar({ titulo: `¿Retirar «${cosa.titulo}» de la biblioteca?`, mensaje: 'Nadie más podrá usarla. Quien ya la tenga se queda con su copia, y la tuya no se toca.', textoConfirmar: 'Retirar' }))) return;
    ocupar(async () => {
      await retirar(cosa.id);
      setLista((l) => l.filter((c) => c.id !== cosa.id));
    }, 'No se ha podido retirar');
  };

  const termino = sinTildes(busqueda.trim());
  const visibles = (lista || []).filter((c) => sinTildes(`${c.titulo} ${c.descripcion} ${c.autor}`).includes(termino));

  return (
    <Ventana titulo={textos.titulo} onCerrar={onCerrar} ancho="es-ancha">
      {lista?.length > 5 && (
        <label className="bi-buscar">
          <Search aria-hidden="true" />
          <input className="pz-campo" type="search" value={busqueda} onChange={(e) => setBusqueda(e.target.value)} placeholder="Título, de qué va o quién" aria-label="Buscar en la biblioteca" />
        </label>
      )}
      {fallo && <p className="cp-aviso">No se ha podido abrir la biblioteca. Cierra e inténtalo otra vez.</p>}
      {!lista && !fallo && <p className="cp-vacio">Abriendo la biblioteca…</p>}
      {lista?.length === 0 && <p className="cp-vacio">Todavía no hay ninguna. Comparte {textos.una.replace('esta', 'tu')} y será la primera.</p>}
      {lista?.length > 0 && !visibles.length && <p className="cp-vacio">Nada coincide con «{busqueda}».</p>}
      <ul className="bi-lista">
        {visibles.map((c) => (
          <li key={c.id}>
            <b>{c.titulo}</b>
            {c.descripcion && <p>{c.descripcion}</p>}
            <small>
              {c.mia ? 'La compartiste tú' : `De ${c.autor}`}, {fecha(c.fecha)}
            </small>
            <div className="cp-botones">
              <button type="button" className="pz-btn es-fuerte" disabled={ocupado} onClick={() => usar(c)}>
                {textos.usar}
              </button>
              {c.mia && (
                <button type="button" className="pz-btn" disabled={ocupado} onClick={() => quitar(c)}>
                  <Trash2 aria-hidden="true" /> Retirarla
                </button>
              )}
            </div>
          </li>
        ))}
      </ul>
      {propias.length > 0 && (
        <Compartir
          propias={propias}
          viaja={textos.viaja}
          ocupado={ocupado}
          onCompartir={(datos, contenido) =>
            ocupar(async () => {
              if (!cabe(contenido)) {
                avisar.error('Ocupa demasiado para la biblioteca. Prueba a compartir solo una parte.', { titulo: 'No cabe' });
                return;
              }
              await publicar({ sistema, tipo, contenido, ...datos });
              avisar.exito('Ya la puede usar cualquiera con cuenta en la web.', { titulo: `Has compartido «${datos.titulo}»` });
              setVez((v) => v + 1);
            }, 'No se ha podido compartir')
          }
        />
      )}
    </Ventana>
  );
}

function Compartir({ propias, viaja, ocupado, onCompartir }) {
  const [clave, setClave] = useState(propias[0].clave);
  const elegida = propias.find((p) => p.clave === clave) || propias[0];
  const [titulo, setTitulo] = useState(elegida.titulo);
  const [descripcion, setDescripcion] = useState((elegida.descripcion || '').slice(0, 400));
  const elegir = (nueva) => {
    const cosa = propias.find((p) => p.clave === nueva);
    setClave(nueva);
    setTitulo(cosa.titulo);
    setDescripcion((cosa.descripcion || '').slice(0, 400));
  };
  return (
    <form
      className="bi-compartir"
      onSubmit={async (e) => {
        e.preventDefault();
        if (titulo.trim()) onCompartir({ titulo: titulo.trim(), descripcion: descripcion.trim() }, await elegida.preparar());
      }}
    >
      <h3>Compartir lo tuyo</h3>
      {propias.length > 1 && (
        <label className="mu-campo">
          <span className="mu-rotulo">Cuál</span>
          <select className="pz-campo" value={elegida.clave} onChange={(e) => elegir(e.target.value)}>
            {propias.map((p) => (
              <option key={p.clave} value={p.clave}>
                {p.titulo || 'Sin título'}
              </option>
            ))}
          </select>
        </label>
      )}
      <label className="mu-campo">
        <span className="mu-rotulo">Título</span>
        <input className="pz-campo" value={titulo} onChange={(e) => setTitulo(e.target.value)} maxLength={80} />
      </label>
      <label className="mu-campo">
        <span className="mu-rotulo">De qué va</span>
        <textarea className="pz-campo crece" rows={3} value={descripcion} onChange={(e) => setDescripcion(e.target.value)} maxLength={400} />
      </label>
      <p className="mu-pista">
        La verá cualquiera que tenga cuenta en la web, con tu nombre en la web. {viaja}
      </p>
      <div className="cp-botones">
        <button type="submit" className="pz-btn" disabled={ocupado || !titulo.trim()}>
          <Share2 aria-hidden="true" /> Compartir
        </button>
      </div>
    </form>
  );
}
