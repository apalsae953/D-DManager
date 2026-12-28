import { useEffect, useState } from 'react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { Ventana } from '../../../components/comunes/Ventana.jsx';
import { useAvisos } from '../../../contexto/ContextoAvisos.jsx';
import { Campo, Chip, Placa, TituloConSenda, Vacio } from '../ui.jsx';

const hoy = () => new Date().toISOString().split('T')[0];
const RESULTADOS = ['Victoria', 'Huida', 'Tregua', 'Derrota'];
const TIPOS = {
  sesiones: {
    titulo: 'El relato', nuevo: 'Nueva jornada', editar: 'Editar la jornada', id: 'sesion', nombre: 'titulo',
    vacia: (n) => ({ titulo: `Jornada ${n + 1}`, fecha: hoy(), resumen: '', botin: '', npcs: '', proximosPasos: '' }),
    sin: ['El libro está en blanco', 'Apunta cada sesión: qué pasó, a quién conocisteis y por dónde sigue el camino.'],
    campos: [['titulo', 'Título', 'texto'], ['fecha', 'Fecha', 'date'], ['resumen', 'Qué pasó', 'largo'], ['npcs', 'A quién conocieron', 'texto'], ['botin', 'Qué se llevaron', 'texto'], ['proximosPasos', 'Por dónde sigue', 'largo']],
  },
  combates: {
    titulo: 'Las batallas', nuevo: 'Nueva batalla', editar: 'Editar la batalla', id: 'combate', nombre: 'nombreEncuentro',
    vacia: () => ({ nombreEncuentro: '', fecha: hoy(), rondas: 3, enemigos: '', pxTotal: 0, resultado: 'Victoria', notas: '' }),
    sin: ['Ninguna batalla que cantar', 'Cuando la haya, apunta contra quién fue y cómo acabó.'],
    campos: [['nombreEncuentro', 'Nombre', 'texto'], ['fecha', 'Fecha', 'date'], ['enemigos', 'Contra quién', 'texto'], ['rondas', 'Rondas', 'number'], ['pxTotal', 'PX en total', 'number'], ['resultado', 'Cómo acabó', RESULTADOS], ['notas', 'Notas', 'largo']],
  },
};

function leer(campana) {
  if (campana.bitacora) return campana.bitacora;
  try {
    return JSON.parse(localStorage.getItem(`dnd_bitacora_${campana.id}`)) || {};
  } catch {
    return {};
  }
}

// La bitácora de la campaña. Se guarda como en los otros modos: { sesiones, combates }.
export function Cronica({ campana, onGuardarBitacora }) {
  const { confirmar } = useAvisos();
  const [libro, setLibro] = useState(() => leer(campana));
  const [abierta, setAbierta] = useState(null); // { tipo, datos }
  useEffect(() => setLibro(leer(campana)), [campana.id, campana.bitacora]); // eslint-disable-line react-hooks/exhaustive-deps

  const guardar = (tipo, lista) => {
    setLibro((l) => ({ ...l, [tipo]: lista }));
    // Solo lo suyo: en la bitácora viven también las historias, el mundo y el Ojo.
    onGuardarBitacora((previa) => ({ sesiones: [], combates: [], ...previa, [tipo]: lista }));
  };
  const borrar = async (tipo, id) => {
    if (await confirmar({ titulo: '¿Arrancar esta página?', mensaje: 'Se borra de la bitácora.', textoConfirmar: 'Borrar', peligro: true })) guardar(tipo, (libro[tipo] || []).filter((x) => x.id !== id));
  };

  return (
    <div className="tm-pila">
      {Object.entries(TIPOS).map(([tipo, t]) => {
        const lista = libro[tipo] || [];
        return (
          <section key={tipo}>
            <TituloConSenda>{t.titulo}</TituloConSenda>
            <div className="tm-acciones mb-3"><button type="button" className="pz-btn" onClick={() => setAbierta({ tipo, datos: t.vacia(lista.length) })}><Plus aria-hidden="true" /> {t.nuevo}</button></div>
            {!lista.length && <Vacio titulo={t.sin[0]}>{t.sin[1]}</Vacio>}
            <div className="tm-pila">
              {lista.map((x) => (
                <Placa key={x.id} as="article">
                  <div className="tm-fila es-ancha">
                    <h3 className="text-xl">{x[t.nombre]}</h3>
                    <span className="tm-acciones">
                      <button type="button" className="pz-btn" onClick={() => setAbierta({ tipo, datos: x })} aria-label={`Editar ${x[t.nombre]}`}><Pencil aria-hidden="true" /></button>
                      <button type="button" className="pz-btn" onClick={() => borrar(tipo, x.id)} aria-label={`Borrar ${x[t.nombre]}`}><Trash2 aria-hidden="true" /></button>
                    </span>
                  </div>
                  <p className="tm-fila mt-1">
                    {x.fecha && <Chip>{new Date(`${x.fecha}T12:00`).toLocaleDateString('es-ES', { day: 'numeric', month: 'long', year: 'numeric' })}</Chip>}
                    {x.resultado && <Chip tono={x.resultado === 'Derrota' ? 'sombra' : 'musgo'}>{x.resultado}</Chip>}
                    {tipo === 'combates' && <Chip>{x.rondas} rondas</Chip>}
                    {Number(x.pxTotal) > 0 && <Chip tono="oro">{Number(x.pxTotal).toLocaleString('es-ES')} PX</Chip>}
                  </p>
                  {(x.resumen || x.notas) && <p className="tm-texto mt-3">{x.resumen || x.notas}</p>}
                  {x.enemigos && <p className="mt-2"><b>Contra:</b> {x.enemigos}</p>}
                  {x.npcs && <p className="mt-2"><b>Conocieron a:</b> {x.npcs}</p>}
                  {x.botin && <p className="mt-2"><b>Se llevaron:</b> {x.botin}</p>}
                  {x.proximosPasos && <p className="mt-2"><b>Por dónde sigue:</b> {x.proximosPasos}</p>}
                </Placa>
              ))}
            </div>
          </section>
        );
      })}
      {abierta && (
        <Pagina
          {...abierta}
          onCerrar={() => setAbierta(null)}
          onGuardar={(datos) => {
            const lista = libro[abierta.tipo] || [];
            guardar(abierta.tipo, datos.id ? lista.map((x) => (x.id === datos.id ? datos : x)) : [{ ...datos, id: `${TIPOS[abierta.tipo].id}-${Date.now()}`, creado_en: new Date().toISOString() }, ...lista]);
            setAbierta(null);
          }}
        />
      )}
    </div>
  );
}

function Pagina({ tipo, datos: inicial, onCerrar, onGuardar }) {
  const t = TIPOS[tipo];
  const [datos, setDatos] = useState({ ...t.vacia(0), ...inicial });
  const poner = (campo) => (e) => setDatos((d) => ({ ...d, [campo]: e.target.value }));
  return (
    <Ventana titulo={inicial.id ? t.editar : t.nuevo} onCerrar={onCerrar}>
      <form className="tm-pila" onSubmit={(e) => { e.preventDefault(); if (datos[t.nombre].trim()) onGuardar(datos); }}>
        {t.campos.map(([campo, etiqueta, clase]) => (
          <Campo key={campo} etiqueta={etiqueta}>
            {clase === 'largo' ? <textarea className="pz-campo" rows={4} value={datos[campo]} onChange={poner(campo)} />
              : Array.isArray(clase) ? <select className="pz-campo" value={datos[campo]} onChange={poner(campo)}>{clase.map((o) => <option key={o}>{o}</option>)}</select>
                : <input className="pz-campo" type={clase === 'texto' ? 'text' : clase} min={clase === 'number' ? 0 : undefined} value={datos[campo]} onChange={poner(campo)} required={campo === t.nombre} />}
          </Campo>
        ))}
        <div className="tm-acciones"><button type="submit" className="pz-btn es-fuerte">Guardar</button><button type="button" className="pz-btn" onClick={onCerrar}>Cancelar</button></div>
      </form>
    </Ventana>
  );
}
