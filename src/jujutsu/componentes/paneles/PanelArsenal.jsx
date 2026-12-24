import { useMemo, useState } from 'react';
import { Plus, Trash2, Pencil, Search, Swords, PawPrint, Package, BookOpen } from 'lucide-react';
import { Placa, Campo, Chip, InsigniaGrado, ModalJujutsu, EstadoVacio } from '../ui.jsx';
import { HERRAMIENTAS_MALDITAS } from '../../../datos/jujutsu/herramientasMalditas.js';
import { GRADOS } from '../../../datos/jujutsu/grados.js';
import { ARMAS } from '../../../datos/jujutsu/equipo.js';
import { Pestanas } from '../../../components/comunes/Pestanas.jsx';
import { useAvisos } from '../../../contexto/ContextoAvisos.jsx';
import { juntarObjetos } from '../../../dominio/heroes.js';
import { ARMA_PROPIA, ARMA_PROPIA_VACIA, armaDeObjeto, cifrasDeHerramienta, propiedadesDe } from '../../motor/armas.js';
import { analizarNotacion } from '../../../motor/dados.js';
import { herramientaParaFicha } from '../../motor/equipo.js';
import { APARTADOS_EQUIPO, CatalogoEquipo } from '../CatalogoEquipo.jsx';
import { CifrasHerramienta } from '../CifrasHerramienta.jsx';
import { Bolsa } from '../../../components/ficha/Bolsa.jsx';

const HERRAMIENTA_VACIA = {
  nombre: '',
  grado: 'grado-4',
  categoria: 'Arma',
  descripcion: '',
  efectos: '',
  estadisticas: '',
  requisitos: '',
  arma: '',
  bono: 0,
  sintonizacion: false,
  equipada: false,
  notas: '',
};

const SHIKIGAMI_VACIO = {
  nombre: '',
  descripcion: '',
  costeCE: '',
  puntosGolpe: '',
  ca: '',
  acciones: '',
  notas: '',
  activo: false,
};

const EQUIPO_VACIO = { nombre: '', tipo: 'Objeto', subtipo: '', danio: '', ca_base: '', cantidad: 1, notas: '', equipado: false };

// Arsenal del hechicero: herramientas malditas, shikigami y equipo mundano.
export function PanelArsenal({ hechicero, actualizarCampo, agregarA, actualizarEn, eliminarDe, soloLectura }) {
  const { avisar } = useAvisos();
  const [pestania, setPestania] = useState('herramientas');
  const [editando, setEditando] = useState(null);
  const [compendioAbierto, setCompendioAbierto] = useState(false);
  const [catalogoAbierto, setCatalogoAbierto] = useState(false);

  // Lo que se añade del catálogo: cada cosa por su lado, y lo repetido se suma.
  const anadirDelCatalogo = ({ equipo, herramientas }, nombre) => {
    actualizarCampo('equipo', juntarObjetos(hechicero.equipo || [], equipo.map((o) => ({ id: crypto.randomUUID(), ...o }))));
    herramientas.forEach((h) => agregarA('herramientas', h));
    const [regalo] = herramientas;
    avisar.exito(
      equipo.length > 1
        ? `${equipo.length} cosas de «${nombre}» ya están sueltas en tu inventario${regalo ? `, y ${regalo.nombre} en tus herramientas malditas` : ''}.`
        : `${nombre} ya está en tu inventario.`
    );
  };

  const pestanias = [
    { clave: 'herramientas', etiqueta: 'Herramientas Malditas', Icono: Swords, total: hechicero.herramientas?.length || 0 },
    { clave: 'shikigami', etiqueta: 'Shikigami', Icono: PawPrint, total: hechicero.shikigami?.length || 0 },
    { clave: 'equipo', etiqueta: 'Inventario', Icono: Package, total: hechicero.equipo?.length || 0 },
  ];

  const coleccion = pestania;
  const plantilla =
    pestania === 'herramientas' ? HERRAMIENTA_VACIA : pestania === 'shikigami' ? SHIKIGAMI_VACIO : EQUIPO_VACIO;

  const guardar = () => {
    if (!editando.nombre.trim()) return;
    if (editando.id) actualizarEn(coleccion, editando.id, editando);
    else agregarA(coleccion, editando);
    setEditando(null);
  };

  const elementos = hechicero[coleccion] || [];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <nav className="flex flex-wrap gap-1.5" aria-label="Secciones del arsenal">
          {pestanias.map(({ clave, etiqueta, Icono, total }) => (
            <button
              key={clave}
              type="button"
              onClick={() => setPestania(clave)}
              aria-current={pestania === clave ? 'true' : undefined}
              className={`inline-flex items-center gap-2 rounded-md border px-3 py-1.5 font-gotica text-xs font-bold transition-all ${
                pestania === clave
                  ? 'border-maldito-500/50 bg-maldito-500/10 text-maldito-200'
                  : 'border-white/[0.07] text-[color:var(--jj-tinta-tenue)] hover:text-[color:var(--jj-tinta)]'
              }`}
            >
              <Icono className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">{etiqueta}</span>
              <span className="sm:hidden">{etiqueta.split(' ')[0]}</span>
              <span className="opacity-60">{total}</span>
            </button>
          ))}
        </nav>

        <div className="flex gap-2">
          {pestania === 'herramientas' && (
            <button type="button" className="jj-btn" onClick={() => setCompendioAbierto(true)}>
              <BookOpen className="h-4 w-4" /> Compendio
            </button>
          )}
          {pestania === 'equipo' && (
            <button type="button" className="jj-btn" onClick={() => setCatalogoAbierto(true)}>
              <BookOpen className="h-4 w-4" /> Catálogo
            </button>
          )}
          {!soloLectura && (
            <button type="button" className="jj-btn-primario" onClick={() => setEditando({ ...plantilla })}>
              <Plus className="h-4 w-4" /> Añadir
            </button>
          )}
        </div>
      </div>

      {pestania === 'equipo' && <Bolsa ficha={hechicero} deJujutsu actualizarCampo={actualizarCampo} soloLectura={soloLectura} />}

      {elementos.length === 0 ? (
        <EstadoVacio
          kanji={pestania === 'herramientas' ? '呪具' : pestania === 'shikigami' ? '式神' : '荷'}
          titulo={
            pestania === 'herramientas'
              ? 'Sin herramientas malditas'
              : pestania === 'shikigami'
                ? 'Sin shikigami'
                : 'Inventario vacío'
          }
          descripcion={
            pestania === 'herramientas'
              ? 'Las armas normales no dañan a los espíritus malditos: necesitas herramientas imbuidas con energía maldita.'
              : pestania === 'shikigami'
                ? 'Los shikigami se crean canalizando energía maldita a través de un medio y solo pueden comandarse una vez por turno.'
                : 'En el catálogo tienes las armas, armaduras, paquetes y objetos del manual. También puedes apuntar lo tuyo a mano.'
          }
        />
      ) : (
        <div className="grid gap-3 lg:grid-cols-2">
          {elementos.map((elemento) =>
            pestania === 'herramientas' ? (
              <TarjetaHerramienta
                key={elemento.id}
                herramienta={elemento}
                soloLectura={soloLectura}
                onEditar={() => setEditando(elemento)}
                onEliminar={() => eliminarDe('herramientas', elemento.id)}
                onAlternarEquipada={() => actualizarEn('herramientas', elemento.id, { equipada: !elemento.equipada })}
                onElegirArma={(arma) => actualizarEn('herramientas', elemento.id, { arma })}
              />
            ) : pestania === 'shikigami' ? (
              <TarjetaShikigami
                key={elemento.id}
                shikigami={elemento}
                soloLectura={soloLectura}
                onEditar={() => setEditando(elemento)}
                onEliminar={() => eliminarDe('shikigami', elemento.id)}
                onAlternarActivo={() => actualizarEn('shikigami', elemento.id, { activo: !elemento.activo })}
              />
            ) : (
              <TarjetaEquipo
                key={elemento.id}
                objeto={elemento}
                soloLectura={soloLectura}
                onEditar={() => setEditando(elemento)}
                onEliminar={() => eliminarDe('equipo', elemento.id)}
                onAlternarEquipado={() => actualizarEn('equipo', elemento.id, { equipado: !elemento.equipado })}
              />
            )
          )}
        </div>
      )}

      <EditorArsenal
        pestania={pestania}
        editando={editando}
        setEditando={setEditando}
        onGuardar={guardar}
      />

      {catalogoAbierto && <CatalogoModal alCerrar={() => setCatalogoAbierto(false)} onAnadir={soloLectura ? undefined : anadirDelCatalogo} />}

      <CompendioHerramientasModal
        abierto={compendioAbierto}
        alCerrar={() => setCompendioAbierto(false)}
        soloLectura={soloLectura}
        onAnadir={(herramienta) => {
          agregarA('herramientas', herramientaParaFicha(herramienta));
          setCompendioAbierto(false);
        }}
      />
    </div>
  );
}

// Armas de la tabla, para decir cuál es una herramienta que vale para varias.
function ElegirArma({ valor, onCambiar, soloArrojadizas, vacio, conPropia, ...resto }) {
  const lista = soloArrojadizas ? ARMAS.filter((a) => a.arrojadiza) : ARMAS;
  return (
    <select value={valor || ''} onChange={(e) => onCambiar(e.target.value)} className="jj-input" {...resto}>
      <option value="">{vacio}</option>
      {conPropia && <option value={ARMA_PROPIA}>Una que diseño yo…</option>}
      {[...new Set(lista.map((a) => a.grupo))].map((grupo) => (
        <optgroup key={grupo} label={grupo}>
          {lista.filter((a) => a.grupo === grupo).map((a) => (
            <option key={a.nombre} value={a.nombre}>
              {a.etiqueta} ({a.danio})
            </option>
          ))}
        </optgroup>
      ))}
    </select>
  );
}

// Cifras de un arma inventada: con ellas sale su ataque al equiparla.
function ArmaPropia({ valor, onCambiar }) {
  const cambiar = (cambios) => onCambiar({ ...valor, ...cambios });
  const fallo = (dados) => dados && !analizarNotacion(dados) && 'Escribe dados, por ejemplo 1d8.';
  return (
    <>
      <Campo etiqueta="Daño a una mano" ayuda={fallo(valor.danio) || (!valor.danio && 'Hace falta para poder atacar.')}>
        <input value={valor.danio} onChange={(e) => cambiar({ danio: e.target.value })} placeholder="1d8" autoCapitalize="none" className="jj-input" />
      </Campo>
      <Campo etiqueta="A dos manos" ayuda={fallo(valor.dosManos) || 'Déjalo vacío si no cambia.'}>
        <input value={valor.dosManos} onChange={(e) => cambiar({ dosManos: e.target.value })} placeholder="1d10" autoCapitalize="none" className="jj-input" />
      </Campo>
      <Campo etiqueta="Tipo de daño">
        <input value={valor.tipo} onChange={(e) => cambiar({ tipo: e.target.value })} placeholder="cortante" className="jj-input" />
      </Campo>
      <Campo etiqueta="Se usa con">
        <select value={valor.caracteristica} onChange={(e) => cambiar({ caracteristica: e.target.value })} className="jj-input">
          <option value="mejor">Fuerza o Destreza, la mejor</option>
          <option value="fue">Fuerza</option>
          <option value="des">Destreza</option>
          <option value="em">Energía Maldita</option>
        </select>
      </Campo>
      <Campo etiqueta="Alcance">
        <select value={valor.alcance} onChange={(e) => cambiar({ alcance: e.target.value })} className="jj-input">
          <option value="cuerpo">Cuerpo a cuerpo</option>
          <option value="distancia">A distancia</option>
        </select>
      </Campo>
      <label className="flex items-center gap-2 self-end pb-2 text-sm text-[color:var(--jj-tinta-media)]">
        <input type="checkbox" checked={valor.competente} onChange={(e) => cambiar({ competente: e.target.checked })} className="h-4 w-4 accent-maldito-400" />
        Eres competente con ella
      </label>
    </>
  );
}

function TarjetaHerramienta({ herramienta, soloLectura, onEditar, onEliminar, onAlternarEquipada, onElegirArma }) {
  const cifras = cifrasDeHerramienta(herramienta);
  return (
    <Placa className={`group px-4 py-3.5 transition-all ${herramienta.equipada ? 'border-maldito-500/40' : ''}`}>
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <h4 className="texto-entero font-mincho text-base font-bold">{herramienta.nombre}</h4>
          <div className="mt-1.5 flex flex-wrap gap-1.5">
            <InsigniaGrado grado={herramienta.grado} tamano="sm" />
            {herramienta.categoria && <Chip>{herramienta.categoria}</Chip>}
            {herramienta.sintonizacion && <Chip tono="sello">Sintonización</Chip>}
            {herramienta.equipada && <Chip tono="maldito">Equipada</Chip>}
          </div>
        </div>
        <AccionesTarjeta
          soloLectura={soloLectura}
          nombre={herramienta.nombre}
          onEditar={onEditar}
          onEliminar={onEliminar}
        />
      </div>

      <CifrasHerramienta herramienta={herramienta} />
      {cifras?.elegir && !soloLectura && (
        <div className="mt-2.5">
          <ElegirArma
            valor={herramienta.arma}
            onCambiar={onElegirArma}
            soloArrojadizas={cifras.elegir === 'arrojadizas'}
            vacio="¿Qué arma es?"
            aria-label={`Qué arma es ${herramienta.nombre}`}
          />
        </div>
      )}
      {herramienta.descripcion && (
        <p className="mt-2 text-xs leading-relaxed text-[color:var(--jj-tinta-media)]">{herramienta.descripcion}</p>
      )}
      {herramienta.efectos && (
        <p className="mt-1.5 text-xs text-[color:var(--jj-tinta-media)]">
          <span className="jj-etiqueta text-maldito-400">Efectos · </span>
          {herramienta.efectos}
        </p>
      )}
      {herramienta.estadisticas && (
        <p className="mt-1 text-xs text-[color:var(--jj-tinta-media)]">
          <span className="jj-etiqueta">Estadísticas · </span>
          {herramienta.estadisticas}
        </p>
      )}
      {herramienta.requisitos && (
        <p className="mt-1 text-xs text-[color:var(--jj-tinta-media)]">
          <span className="jj-etiqueta">Requisitos · </span>
          {herramienta.requisitos}
        </p>
      )}

      {!soloLectura && (
        <button type="button" onClick={onAlternarEquipada} className="jj-chip mt-3">
          {herramienta.equipada ? 'Guardar' : 'Equipar'}
        </button>
      )}
    </Placa>
  );
}

function TarjetaShikigami({ shikigami, soloLectura, onEditar, onEliminar, onAlternarActivo }) {
  return (
    <Placa className={`group px-4 py-3.5 transition-all ${shikigami.activo ? 'border-maldito-500/40' : ''}`}>
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <h4 className="texto-entero font-mincho text-base font-bold">{shikigami.nombre}</h4>
          <div className="mt-1.5 flex flex-wrap gap-1.5">
            {shikigami.costeCE !== '' && shikigami.costeCE != null && <Chip tono="maldito">{shikigami.costeCE} EM</Chip>}
            {shikigami.puntosGolpe && <Chip>{shikigami.puntosGolpe} PG</Chip>}
            {shikigami.ca && <Chip>CA {shikigami.ca}</Chip>}
            {shikigami.activo && <Chip tono="maldito">Invocado</Chip>}
          </div>
        </div>
        <AccionesTarjeta soloLectura={soloLectura} nombre={shikigami.nombre} onEditar={onEditar} onEliminar={onEliminar} />
      </div>

      {shikigami.descripcion && (
        <p className="mt-2 text-xs leading-relaxed text-[color:var(--jj-tinta-media)]">{shikigami.descripcion}</p>
      )}
      {shikigami.acciones && (
        <p className="mt-1.5 text-xs text-[color:var(--jj-tinta-media)]">
          <span className="jj-etiqueta text-maldito-400">Acciones · </span>
          {shikigami.acciones}
        </p>
      )}

      {!soloLectura && (
        <button type="button" onClick={onAlternarActivo} className="jj-chip mt-3">
          {shikigami.activo ? 'Disipar' : 'Invocar'}
        </button>
      )}
    </Placa>
  );
}

function TarjetaEquipo({ objeto, soloLectura, onEditar, onEliminar, onAlternarEquipado }) {
  const arma = armaDeObjeto(objeto);
  const seEquipa = objeto.equipado || objeto.tipo === 'Arma' || objeto.tipo === 'Armadura';
  return (
    <Placa className={`group px-4 py-3 transition-all ${objeto.equipado ? 'border-maldito-500/40' : ''}`}>
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <h4 className="texto-entero font-gotica text-sm font-bold">
            {objeto.nombre}
            {objeto.cantidad > 1 && (
              <span className="ml-1.5 text-xs font-normal text-[color:var(--jj-tinta-tenue)]">×{objeto.cantidad}</span>
            )}
          </h4>
          <div className="mt-1.5 flex flex-wrap gap-1.5">
            {objeto.tipo && <Chip>{objeto.tipo}</Chip>}
            {objeto.subtipo && <Chip>{objeto.subtipo}</Chip>}
            {objeto.ca_base && <Chip>CA base {objeto.ca_base}</Chip>}
            {objeto.equipado && <Chip tono="maldito">Equipado</Chip>}
          </div>
          {arma && (
            <p className="mt-2 text-sm">
              <b className="text-maldito-200">
                {arma.danio} {arma.tipo}
              </b>
              {propiedadesDe(arma).length > 0 && <span className="text-[color:var(--jj-tinta-media)]"> · {propiedadesDe(arma).join(', ')}</span>}
            </p>
          )}
        </div>
        <AccionesTarjeta soloLectura={soloLectura} nombre={objeto.nombre} onEditar={onEditar} onEliminar={onEliminar} />
      </div>
      {objeto.notas && <p className="mt-2 text-xs text-[color:var(--jj-tinta-media)]">{objeto.notas}</p>}
      {!soloLectura && seEquipa && (
        <button type="button" onClick={onAlternarEquipado} className="jj-chip mt-2.5">
          {objeto.equipado ? 'Desequipar' : 'Equipar'}
        </button>
      )}
    </Placa>
  );
}

function AccionesTarjeta({ soloLectura, nombre, onEditar, onEliminar }) {
  if (soloLectura) return null;
  return (
    <div className="flex shrink-0 gap-1 opacity-0 transition-opacity focus-within:opacity-100 group-hover:opacity-100">
      <button
        type="button"
        onClick={onEditar}
        aria-label={`Editar ${nombre}`}
        className="rounded p-1.5 text-[color:var(--jj-tinta-tenue)] hover:bg-white/5 hover:text-white"
      >
        <Pencil className="h-3.5 w-3.5" />
      </button>
      <button
        type="button"
        onClick={onEliminar}
        aria-label={`Eliminar ${nombre}`}
        className="rounded p-1.5 text-[color:var(--jj-tinta-tenue)] hover:bg-white/5 hover:text-maldicion-400"
      >
        <Trash2 className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}

function EditorArsenal({ pestania, editando, setEditando, onGuardar }) {
  const titulos = {
    herramientas: 'Herramienta Maldita',
    shikigami: 'Shikigami',
    equipo: 'Objeto de inventario',
  };
  const kanjis = { herramientas: '呪具', shikigami: '式神', equipo: '荷' };

  return (
    <ModalJujutsu
      abierto={Boolean(editando)}
      alCerrar={() => setEditando(null)}
      titulo={`${editando?.id ? 'Editar' : 'Nuevo'}: ${titulos[pestania]}`}
      kanji={kanjis[pestania]}
      pie={
        <div className="flex justify-end gap-2">
          <button type="button" className="jj-btn" onClick={() => setEditando(null)}>
            Cancelar
          </button>
          <button type="button" className="jj-btn-primario" onClick={onGuardar} disabled={!editando?.nombre.trim()}>
            Guardar
          </button>
        </div>
      }
    >
      {editando && (
        <div className="space-y-4">
          <Campo etiqueta="Nombre">
            <input
              value={editando.nombre}
              onChange={(e) => setEditando({ ...editando, nombre: e.target.value })}
              className="jj-input"
            />
          </Campo>

          {pestania === 'herramientas' && (
            <>
              <div className="grid gap-4 sm:grid-cols-2">
                <Campo etiqueta="Grado">
                  <select
                    value={editando.grado}
                    onChange={(e) => setEditando({ ...editando, grado: e.target.value })}
                    className="jj-input"
                  >
                    {GRADOS.map((grado) => (
                      <option key={grado.clave} value={grado.clave}>
                        {grado.nombre} — {grado.rarezaHerramienta}
                      </option>
                    ))}
                  </select>
                </Campo>
                <Campo etiqueta="Categoría">
                  <input
                    value={editando.categoria}
                    onChange={(e) => setEditando({ ...editando, categoria: e.target.value })}
                    placeholder="Arma (Katana), Objeto Maldito…"
                    className="jj-input"
                  />
                </Campo>
              </div>
              {!editando.clave && (
                <div className="grid gap-4 sm:grid-cols-2">
                  <Campo etiqueta="Qué arma es" ayuda="Al equiparla sale su ataque, listo para tirar.">
                    <ElegirArma valor={editando.arma} onCambiar={(arma) => setEditando({ ...editando, arma })} vacio="No es un arma" conPropia />
                  </Campo>
                  {editando.arma && (
                    <Campo etiqueta="Bonificador" ayuda="Se suma al ataque y al daño.">
                      <input type="number" value={editando.bono ?? 0} onChange={(e) => setEditando({ ...editando, bono: Number(e.target.value) || 0 })} className="jj-input" />
                    </Campo>
                  )}
                  {editando.arma === ARMA_PROPIA && (
                    <ArmaPropia valor={{ ...ARMA_PROPIA_VACIA, ...editando.arma_propia }} onCambiar={(arma_propia) => setEditando({ ...editando, arma_propia })} />
                  )}
                </div>
              )}
              <Campo etiqueta="Descripción">
                <textarea
                  rows={3}
                  value={editando.descripcion}
                  onChange={(e) => setEditando({ ...editando, descripcion: e.target.value })}
                  className="jj-input resize-y"
                />
              </Campo>
              <Campo etiqueta="Efectos">
                <textarea
                  rows={2}
                  value={editando.efectos}
                  onChange={(e) => setEditando({ ...editando, efectos: e.target.value })}
                  className="jj-input resize-y"
                />
              </Campo>
              <div className="grid gap-4 sm:grid-cols-2">
                <Campo etiqueta="Daño / estadísticas">
                  <input
                    value={editando.estadisticas}
                    onChange={(e) => setEditando({ ...editando, estadisticas: e.target.value })}
                    placeholder="1d8 cortante, +2 a ataque…"
                    className="jj-input"
                  />
                </Campo>
                <Campo etiqueta="Requisitos">
                  <input
                    value={editando.requisitos}
                    onChange={(e) => setEditando({ ...editando, requisitos: e.target.value })}
                    className="jj-input"
                  />
                </Campo>
              </div>
              <label className="flex items-center gap-2 text-sm text-[color:var(--jj-tinta-media)]">
                <input
                  type="checkbox"
                  checked={editando.sintonizacion}
                  onChange={(e) => setEditando({ ...editando, sintonizacion: e.target.checked })}
                  className="h-4 w-4 accent-[#d4b247]"
                />
                Requiere sintonización
              </label>
            </>
          )}

          {pestania === 'shikigami' && (
            <>
              <Campo etiqueta="Descripción">
                <textarea
                  rows={3}
                  value={editando.descripcion}
                  onChange={(e) => setEditando({ ...editando, descripcion: e.target.value })}
                  className="jj-input resize-y"
                />
              </Campo>
              <div className="grid gap-4 sm:grid-cols-3">
                <Campo etiqueta="Coste de EM">
                  <input
                    type="number"
                    min="0"
                    value={editando.costeCE}
                    onChange={(e) => setEditando({ ...editando, costeCE: e.target.value })}
                    className="jj-input"
                  />
                </Campo>
                <Campo etiqueta="Puntos de golpe">
                  <input
                    value={editando.puntosGolpe}
                    onChange={(e) => setEditando({ ...editando, puntosGolpe: e.target.value })}
                    className="jj-input"
                  />
                </Campo>
                <Campo etiqueta="Clase de armadura">
                  <input
                    value={editando.ca}
                    onChange={(e) => setEditando({ ...editando, ca: e.target.value })}
                    className="jj-input"
                  />
                </Campo>
              </div>
              <Campo etiqueta="Acciones">
                <textarea
                  rows={3}
                  value={editando.acciones}
                  onChange={(e) => setEditando({ ...editando, acciones: e.target.value })}
                  className="jj-input resize-y"
                />
              </Campo>
            </>
          )}

          {pestania === 'equipo' && (
            <>
              <div className="grid gap-4 sm:grid-cols-3">
                <Campo etiqueta="Tipo">
                  <select
                    value={editando.tipo}
                    onChange={(e) => setEditando({ ...editando, tipo: e.target.value })}
                    className="jj-input"
                  >
                    <option value="Objeto">Objeto</option>
                    <option value="Arma">Arma</option>
                    <option value="Armadura">Armadura</option>
                    <option value="Consumible">Consumible</option>
                  </select>
                </Campo>
                <Campo etiqueta="Subtipo" ayuda="Para armaduras: Ligera, Media, Pesada o Escudo.">
                  <input
                    value={editando.subtipo}
                    onChange={(e) => setEditando({ ...editando, subtipo: e.target.value })}
                    className="jj-input"
                  />
                </Campo>
                <Campo etiqueta="Cantidad">
                  <input
                    type="number"
                    min="1"
                    value={editando.cantidad}
                    onChange={(e) => setEditando({ ...editando, cantidad: Number(e.target.value) || 1 })}
                    className="jj-input"
                  />
                </Campo>
              </div>
              {editando.tipo === 'Arma' && !editando.clave && (
                <Campo etiqueta="Daño" ayuda="Por ejemplo, 1d8 cortante. Al equiparla sale su ataque, listo para tirar.">
                  <input value={editando.danio || ''} onChange={(e) => setEditando({ ...editando, danio: e.target.value })} placeholder="1d8 cortante" className="jj-input" />
                </Campo>
              )}
              {editando.tipo === 'Armadura' && (
                <Campo etiqueta="CA base" ayuda="Se usa para calcular la Clase de Armadura al equiparla.">
                  <input
                    type="number"
                    value={editando.ca_base}
                    onChange={(e) => setEditando({ ...editando, ca_base: Number(e.target.value) || '' })}
                    className="jj-input"
                  />
                </Campo>
              )}
              <Campo etiqueta="Notas">
                <textarea
                  rows={2}
                  value={editando.notas}
                  onChange={(e) => setEditando({ ...editando, notas: e.target.value })}
                  className="jj-input resize-y"
                />
              </Campo>
            </>
          )}
        </div>
      )}
    </ModalJujutsu>
  );
}

function CatalogoModal({ alCerrar, onAnadir }) {
  const [apartado, setApartado] = useState('armas');
  return (
    <ModalJujutsu abierto alCerrar={alCerrar} titulo="Catálogo de equipo" kanji="荷" ancho="max-w-3xl">
      <div className="mb-4">
        <Pestanas pestanas={APARTADOS_EQUIPO} activa={apartado} onCambiar={setApartado} etiqueta="Apartados del catálogo" />
      </div>
      <CatalogoEquipo key={apartado} apartado={apartado} onAnadir={onAnadir} />
    </ModalJujutsu>
  );
}

function CompendioHerramientasModal({ abierto, alCerrar, onAnadir, soloLectura }) {
  const [busqueda, setBusqueda] = useState('');
  const [grado, setGrado] = useState('todos');

  const resultados = useMemo(() => {
    const termino = busqueda.trim().toLowerCase();
    return HERRAMIENTAS_MALDITAS.filter((h) => {
      if (grado !== 'todos' && h.grado !== grado) return false;
      if (!termino) return true;
      return (
        (h.etiqueta || '').toLowerCase().includes(termino) ||
        h.nombre.toLowerCase().includes(termino) ||
        h.texto.toLowerCase().includes(termino)
      );
    });
  }, [busqueda, grado]);

  return (
    <ModalJujutsu abierto={abierto} alCerrar={alCerrar} titulo="Compendio de Herramientas Malditas" kanji="呪具" ancho="max-w-3xl">
      <div className="mb-4 flex flex-col gap-2 sm:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[color:var(--jj-tinta-tenue)]" />
          <input
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            placeholder="Buscar herramienta…"
            aria-label="Buscar herramienta maldita"
            className="jj-input pl-9"
          />
        </div>
        <select value={grado} onChange={(e) => setGrado(e.target.value)} aria-label="Filtrar por grado" className="jj-input sm:w-52">
          <option value="todos">Todos los grados</option>
          {GRADOS.map((g) => (
            <option key={g.clave} value={g.clave}>
              {g.nombre}
            </option>
          ))}
        </select>
      </div>

      <div className="space-y-2">
        {resultados.map((herramienta) => (
          <div key={herramienta.clave} className="rounded border border-white/[0.06] px-3 py-2.5">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <span className="block texto-entero font-gotica text-sm font-bold">
                  {herramienta.etiqueta || herramienta.nombre}
                </span>
                {herramienta.etiqueta && herramienta.etiqueta !== herramienta.nombre && (
                  <span className="block texto-entero text-[10px] italic text-[color:var(--jj-tinta-tenue)]">
                    {herramienta.nombre}
                  </span>
                )}
                <div className="mt-1 flex flex-wrap gap-1.5">
                  <InsigniaGrado grado={herramienta.grado} tamano="sm" />
                  <Chip>{herramienta.categoriaEtiqueta || herramienta.categoria}</Chip>
                  {herramienta.sintonizacion && <Chip tono="sello">Sintonización</Chip>}
                </div>
              </div>
              {!soloLectura && (
                <button type="button" className="jj-btn shrink-0 px-2 py-1 text-xs" onClick={() => onAnadir(herramienta)}>
                  <Plus className="h-3 w-3" /> Añadir
                </button>
              )}
            </div>
            <CifrasHerramienta herramienta={herramienta} />
            <p className="mt-2 whitespace-pre-line text-xs leading-relaxed text-[color:var(--jj-tinta-media)]">
              {herramienta.texto}
            </p>
          </div>
        ))}
        {resultados.length === 0 && (
          <p className="py-8 text-center text-sm text-[color:var(--jj-tinta-tenue)]">Sin resultados.</p>
        )}
      </div>
    </ModalJujutsu>
  );
}
