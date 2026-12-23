import { useDeferredValue, useMemo, useState } from 'react';
import { Backpack, Package, Plus, Search, Shield, Sword } from 'lucide-react';
import { Chip, EstadoVacio, InsigniaGrado, Placa } from './ui.jsx';
import { ARMADURAS, ARMAS, ARMA_IMPROVISADA, PAQUETES, PROPIEDADES_ARMA } from '../../datos/jujutsu/equipo.js';
import { propiedadesDe } from '../motor/armas.js';
import { cosasDePaquete, herramientaDePaquete, OBJETOS, objetoCorriente, objetoDeArma, objetoDeArmadura, precio } from '../motor/equipo.js';

export const APARTADOS_EQUIPO = [
  { clave: 'armas', etiqueta: 'Armas', Icono: Sword },
  { clave: 'armaduras', etiqueta: 'Armaduras', Icono: Shield },
  { clave: 'paquetes', etiqueta: 'Paquetes', Icono: Backpack },
  { clave: 'objetos', etiqueta: 'Objetos', Icono: Package },
];

const sinTildes = (t) => t.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
const coincide = (termino, ...textos) => !termino || sinTildes(textos.filter(Boolean).join(' ')).includes(termino);
const enGrupos = (lista, campo) => [...new Set(lista.map((x) => x[campo]))].map((clave) => [clave, lista.filter((x) => x[campo] === clave)]);
const cuantos = ([nombre, cantidad]) => (cantidad > 1 ? `${nombre} ×${cantidad}` : nombre);
const suelto = (objeto) => ({ equipo: [objeto], herramientas: [] });

const TITULO_ARMADURA = { Ligera: 'Armadura ligera', Media: 'Armadura media', Pesada: 'Armadura pesada', Escudo: 'Escudos' };
const DESTREZA = { Ligera: ' + Destreza', Media: ' + Destreza (máximo +2)', Pesada: '' };

function Ficha({ titulo, original, coste, destacado, onAnadir, children }) {
  return (
    <Placa className="flex flex-col px-4 py-3">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h4 className="texto-entero font-mincho text-base font-bold">{titulo}</h4>
          {original && <p className="texto-entero text-[11px] italic text-[color:var(--jj-tinta-tenue)]">{original}</p>}
          {destacado && <p className="mt-0.5 font-bold text-maldito-200">{destacado}</p>}
        </div>
        {onAnadir && (
          <button type="button" className="jj-btn shrink-0" onClick={onAnadir} aria-label={`Añadir ${titulo}`}>
            <Plus className="h-4 w-4" /> Añadir
          </button>
        )}
      </div>
      {children}
      <p className="mt-auto pt-2 text-xs text-[color:var(--jj-tinta-tenue)]">{precio(coste)}</p>
    </Placa>
  );
}

function Grupo({ titulo, children }) {
  return (
    <section>
      <h3 className="jj-etiqueta mb-2">{titulo}</h3>
      <div className="grid gap-2.5 sm:grid-cols-2">{children}</div>
    </section>
  );
}

// Equipo del manual. Con `onAnadir` cada cosa se puede llevar al inventario: recibe
// lo que se añade ({ equipo, herramientas }) y su nombre.
export function CatalogoEquipo({ apartado, onAnadir }) {
  const [busqueda, setBusqueda] = useState('');
  const termino = sinTildes(useDeferredValue(busqueda).trim());
  const alAnadir = (cosas, nombre) => (onAnadir ? () => onAnadir(cosas, nombre) : undefined);

  const armas = useMemo(() => ARMAS.map((a) => ({ ...a, propiedades: propiedadesDe(a) })), []);
  const grupos = {
    armas: () =>
      enGrupos(armas.filter((a) => coincide(termino, a.etiqueta, a.nombre, a.tipo, a.grupo, ...a.propiedades)), 'grupo').map(([grupo, lista]) => (
        <Grupo key={grupo} titulo={grupo}>
          {lista.map((a) => (
            <Ficha key={a.nombre} titulo={a.etiqueta} original={a.nombre} coste={a.precio} destacado={`${a.danio} ${a.tipo}`} onAnadir={alAnadir(suelto(objetoDeArma(a)), a.etiqueta)}>
              {a.propiedades.length > 0 && (
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {a.propiedades.map((p) => (
                    <Chip key={p}>{p}</Chip>
                  ))}
                </div>
              )}
              {a.especial && <p className="mt-2 text-xs leading-relaxed text-[color:var(--jj-tinta-media)]">{a.especial}</p>}
            </Ficha>
          ))}
        </Grupo>
      )),
    armaduras: () =>
      enGrupos(ARMADURAS.filter((a) => coincide(termino, a.etiqueta, a.nombre, a.subtipo, a.texto)), 'subtipo').map(([subtipo, lista]) => (
        <Grupo key={subtipo} titulo={TITULO_ARMADURA[subtipo]}>
          {lista.map((a) => (
            <Ficha
              key={a.nombre}
              titulo={a.etiqueta}
              original={a.nombre}
              coste={a.precio}
              destacado={subtipo === 'Escudo' ? `+${a.ca} a la CA` : `CA ${a.ca}${DESTREZA[subtipo]}`}
              onAnadir={alAnadir(suelto(objetoDeArmadura(a)), a.etiqueta)}
            >
              <p className="mt-2 text-xs leading-relaxed text-[color:var(--jj-tinta-media)]">
                {a.texto} {a.ruidosa && <b className="text-maldicion-300">Desventaja en Sigilo.</b>}
              </p>
            </Ficha>
          ))}
        </Grupo>
      )),
    paquetes: () => {
      const lista = PAQUETES.filter((p) => coincide(termino, p.etiqueta, p.nombre, herramientaDePaquete(p)?.etiqueta, ...p.contenido.map(([n]) => n)));
      return lista.length === 0 ? [] : [
        <Grupo key="paquetes" titulo="Cada cosa se añade suelta">
          {lista.map((p) => {
            const herramienta = herramientaDePaquete(p);
            return (
              <Ficha key={p.nombre} titulo={p.etiqueta} original={p.nombre} coste={p.precio} onAnadir={alAnadir(cosasDePaquete(p), p.etiqueta)}>
                <p className="mt-2 text-sm leading-relaxed text-[color:var(--jj-tinta-media)]">{p.contenido.map(cuantos).join(', ')}.</p>
                {herramienta && (
                  <p className="mt-2 flex flex-wrap items-center gap-2 text-sm">
                    Trae: <b className="text-maldito-200">{herramienta.etiqueta || herramienta.nombre}</b> <InsigniaGrado grado={herramienta.grado} tamano="sm" />
                  </p>
                )}
                {p.contenido.filter(([, , texto]) => texto).map(([nombre, , texto]) => (
                  <p key={nombre} className="mt-2 text-sm">
                    <b className="text-maldito-200">{nombre}.</b> {texto}
                  </p>
                ))}
              </Ficha>
            );
          })}
        </Grupo>,
      ];
    },
    objetos: () =>
      enGrupos(OBJETOS.filter((o) => coincide(termino, o.nombre, o.texto)), 'grupo').map(([grupo, lista]) => (
        <Grupo key={grupo} titulo={grupo}>
          {lista.map((o) => (
            <Ficha key={o.nombre} titulo={o.nombre} coste={o.precio} onAnadir={alAnadir(suelto(objetoCorriente(o)), o.nombre)}>
              {o.texto && <p className="mt-1.5 text-xs leading-relaxed text-[color:var(--jj-tinta-media)]">{o.texto}</p>}
            </Ficha>
          ))}
        </Grupo>
      )),
  }[apartado]();

  return (
    <div className="space-y-5">
      <div className="relative">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[color:var(--jj-tinta-tenue)]" />
        <input value={busqueda} onChange={(e) => setBusqueda(e.target.value)} placeholder="Buscar…" aria-label="Buscar en el equipo" className="jj-input pl-9" />
      </div>

      {apartado === 'armas' && (
        <details className="rounded border border-white/[0.08] px-4 py-2 text-sm">
          <summary className="cursor-pointer py-1.5 font-bold">Qué hace cada propiedad</summary>
          <dl className="grid gap-x-6 gap-y-2 pb-2 pt-1 text-[color:var(--jj-tinta-media)] sm:grid-cols-2">
            {[...Object.values(PROPIEDADES_ARMA), { etiqueta: 'Arma improvisada', texto: ARMA_IMPROVISADA }].map((p) => (
              <div key={p.etiqueta}>
                <dt className="font-bold text-[color:var(--jj-tinta)]">{p.etiqueta}</dt>
                <dd>{p.texto}</dd>
              </div>
            ))}
          </dl>
        </details>
      )}
      {apartado === 'objetos' && <p className="text-sm text-[color:var(--jj-tinta-media)]">El manual usa el resto del equipo de 5e, con sus precios en dólares.</p>}

      {grupos.length ? grupos : <EstadoVacio kanji="無" titulo="Sin coincidencias" descripcion="Prueba con otra palabra." />}
    </div>
  );
}
