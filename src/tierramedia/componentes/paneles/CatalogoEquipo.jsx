import { useMemo, useState } from 'react';
import { Plus, Search } from 'lucide-react';
import { Pestanas } from '../../../components/comunes/Pestanas.jsx';
import { Ventana } from '../../../components/comunes/Ventana.jsx';
import { nombreHerramienta } from '../../../datos/tierramedia/culturas.js';
import { ARMADURAS, ARMAS, decirPrecio, INSTRUMENTOS, OBJETOS, PRECIO_HERRAMIENTAS, propiedadesDe } from '../../../datos/tierramedia/equipo.js';
import { herramientaEnMochila } from '../../motor/crear.js';
import { objetoDeCatalogo } from '../../motor/equipo.js';
import { Campo, Marcas, Original } from '../ui.jsx';

const SECCIONES = [
  { clave: 'armas', etiqueta: 'Armas' },
  { clave: 'armaduras', etiqueta: 'Armaduras' },
  { clave: 'cosas', etiqueta: 'Equipo' },
  { clave: 'utiles', etiqueta: 'Herramientas' },
  { clave: 'propio', etiqueta: 'Inventar' },
];
const VACIO = { nombre: '', tipo: 'Equipo', cantidad: 1, peso: 0, danio: '1d8', tipo_danio: 'cortante', subtipo: 'Ligera', ca_base: 11, props: [], notas: '' };
const PROPIEDADES = [['sutil', 'Sutil'], ['ligera', 'Ligera'], ['pesada', 'Pesada'], ['dosManos', 'A dos manos'], ['alcance', 'Alcance'], ['distancia', 'A distancia']];

// Todo lo que se puede llevar, del manual o inventado.
export function CatalogoEquipo({ onAnadir, onCerrar }) {
  const [seccion, setSeccion] = useState('armas');
  const [busqueda, setBusqueda] = useState('');
  const [propio, setPropio] = useState(VACIO);
  const poner = (campo) => (e) => setPropio((p) => ({ ...p, [campo]: e.target.value }));

  const filas = useMemo(() => {
    const termino = busqueda.trim().toLowerCase();
    const todas = {
      armas: ARMAS.map((a) => ({ ...a, linea: `${a.dano} ${a.tipo}`, detalle: propiedadesDe(a), crear: () => objetoDeCatalogo(a.clave) })),
      armaduras: ARMADURAS.map((a) => ({ ...a, linea: a.subtipo === 'Escudo' ? '+2 CA' : `CA ${a.ca}`, detalle: [a.subtipo, a.estorba && 'estorba al Sigilo'].filter(Boolean).join(', '), crear: () => objetoDeCatalogo(a.clave) })),
      cosas: OBJETOS.map((o) => ({ ...o, linea: '', detalle: o.texto || '', crear: () => objetoDeCatalogo(o.clave || o.etiqueta) })),
      utiles: [
        ...PRECIO_HERRAMIENTAS.map(([clave, precio, peso]) => ({ clave, etiqueta: nombreHerramienta(clave), precio, peso, linea: '', detalle: '', crear: () => herramientaEnMochila(clave) })),
        ...INSTRUMENTOS.map(([etiqueta, nombre, precio, peso]) => ({ clave: etiqueta, etiqueta, nombre, precio, peso, linea: '', detalle: 'Instrumento', crear: () => ({ ...herramientaEnMochila('instrumento'), nombre: etiqueta, peso }) })),
      ],
    }[seccion] || [];
    return termino ? todas.filter((f) => `${f.etiqueta} ${f.nombre || ''} ${f.detalle}`.toLowerCase().includes(termino)) : todas;
  }, [seccion, busqueda]);

  const crearPropio = () => {
    const base = { id: crypto.randomUUID(), nombre: propio.nombre.trim(), tipo: propio.tipo, cantidad: Math.max(1, Number(propio.cantidad) || 1), peso: Math.max(0, Number(propio.peso) || 0), equipado: false, notas: propio.notas };
    const marca = Object.fromEntries(propio.props.map((p) => [p, p === 'distancia' ? '80/320' : true]));
    onAnadir({
      ...base,
      ...(propio.tipo === 'Arma' ? { danio: propio.danio, tipo_danio: propio.tipo_danio, competente: true, arma: marca } : {}),
      ...(propio.tipo === 'Armadura' ? { subtipo: propio.subtipo, ca_base: Number(propio.ca_base) || 10 } : {}),
    });
    setPropio(VACIO);
  };

  return (
    <Ventana titulo="Añadir equipo" onCerrar={onCerrar} ancho="es-ancha">
      <Pestanas pestanas={SECCIONES} activa={seccion} onCambiar={setSeccion} etiqueta="Tipo de equipo" />
      {seccion === 'propio' ? (
        <form
          className="tm-pila"
          onSubmit={(e) => {
            e.preventDefault();
            if (propio.nombre.trim()) crearPropio();
          }}
        >
          <Campo etiqueta="Nombre"><input className="pz-campo" value={propio.nombre} onChange={poner('nombre')} maxLength={120} /></Campo>
          <div className="tm-campos">
            <Campo etiqueta="Qué es">
              <select className="pz-campo" value={propio.tipo} onChange={poner('tipo')}>
                {['Equipo', 'Arma', 'Armadura', 'Herramienta'].map((t) => <option key={t}>{t}</option>)}
              </select>
            </Campo>
            <Campo etiqueta="Cantidad"><input className="pz-campo" type="number" min="1" value={propio.cantidad} onChange={poner('cantidad')} /></Campo>
            <Campo etiqueta="Peso (libras)"><input className="pz-campo" type="number" min="0" step="0.5" value={propio.peso} onChange={poner('peso')} /></Campo>
            {propio.tipo === 'Arma' && (
              <>
                <Campo etiqueta="Daño" ayuda="Por ejemplo, 1d8"><input className="pz-campo" value={propio.danio} onChange={poner('danio')} maxLength={12} /></Campo>
                <Campo etiqueta="Tipo de daño"><input className="pz-campo" value={propio.tipo_danio} onChange={poner('tipo_danio')} maxLength={30} /></Campo>
              </>
            )}
            {propio.tipo === 'Armadura' && (
              <>
                <Campo etiqueta="Clase">
                  <select className="pz-campo" value={propio.subtipo} onChange={poner('subtipo')}>
                    {['Ligera', 'Media', 'Pesada', 'Escudo'].map((t) => <option key={t}>{t}</option>)}
                  </select>
                </Campo>
                <Campo etiqueta="CA" ayuda="En un escudo, lo que suma"><input className="pz-campo" type="number" min="0" value={propio.ca_base} onChange={poner('ca_base')} /></Campo>
              </>
            )}
          </div>
          {propio.tipo === 'Arma' && <Marcas etiqueta="Propiedades" opciones={PROPIEDADES} elegidas={propio.props} onCambiar={(props) => setPropio((p) => ({ ...p, props }))} />}
          <Campo etiqueta="Notas"><textarea className="pz-campo" rows={2} value={propio.notas} onChange={poner('notas')} /></Campo>
          <button type="submit" className="pz-btn es-fuerte justify-self-start" disabled={!propio.nombre.trim()}><Plus aria-hidden="true" /> Añadir</button>
        </form>
      ) : (
        <>
          <label className="relative block">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 opacity-60" aria-hidden="true" />
            <input className="pz-campo !pl-9" value={busqueda} onChange={(e) => setBusqueda(e.target.value)} placeholder="Buscar" aria-label="Buscar equipo" />
          </label>
          <div className="mt-2">
            {filas.map((f) => (
              <div key={f.clave || f.etiqueta} className="tm-objeto">
                <div className="min-w-0">
                  <b>{f.etiqueta}</b> {f.linea && <span>{f.linea}</span>}
                  <p className="tm-nota">
                    {[decirPrecio(f.precio), f.peso ? `${f.peso} lb` : '', f.detalle].filter(Boolean).join(', ')}{' '}
                    <Original>{f.nombre}</Original>
                  </p>
                </div>
                <button type="button" className="pz-btn" onClick={() => onAnadir(f.crear())} aria-label={`Añadir ${f.etiqueta}`}><Plus aria-hidden="true" /> Añadir</button>
              </div>
            ))}
            {!filas.length && <p className="tm-nota py-4">Nada coincide con «{busqueda}».</p>}
          </div>
        </>
      )}
    </Ventana>
  );
}
