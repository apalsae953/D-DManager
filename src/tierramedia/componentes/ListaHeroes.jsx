import { useMemo, useState } from 'react';
import { Download, Link as LinkIcon, Plus, Search, Trash2 } from 'lucide-react';
import { BotonImportar } from '../../components/comunes/BotonImportar.jsx';
import { useAvisos } from '../../contexto/ContextoAvisos.jsx';
import { atributosDe } from '../../dominio/aspecto.js';
import { descargarFicha } from '../../dominio/copiaFicha.js';
import { SISTEMA_TIERRA_MEDIA } from '../../dominio/sistemas.js';
import { VOCACIONES } from '../../datos/tierramedia/vocaciones.js';
import { normalizarHeroe } from '../motor/crear.js';
import { recalcularHeroe } from '../motor/heroe.js';
import { Cabecera, Chip, Pagina, Retrato, Vacio } from './ui.jsx';
import { VincularCampana } from './VincularCampana.jsx';
import '../../estilos/ficha.css';

const sinTildes = (t) => t.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
const comprobar = (ficha) => recalcularHeroe(normalizarHeroe(ficha));

export function ListaHeroes({ heroes, campanas, session, onAbrir, onCrear, onImportar, onEliminar, onVincular, onSacar, onUnirse, onSalir }) {
  const { confirmar } = useAvisos();
  const [busqueda, setBusqueda] = useState('');
  const [vocacion, setVocacion] = useState('');
  const [vinculando, setVinculando] = useState(null);
  const fichas = useMemo(() => heroes.map((ficha) => ({ ficha, heroe: normalizarHeroe(ficha) })).map((x) => ({ ...x, derivado: recalcularHeroe(x.heroe) })), [heroes]);
  const visibles = fichas.filter(({ heroe }) => (!vocacion || heroe.vocacion === vocacion) && sinTildes(`${heroe.nombre} ${heroe.raza} ${heroe.clase}`).includes(sinTildes(busqueda.trim())));
  const borrar = async ({ id, nombre }) => {
    if (await confirmar({ titulo: `¿Eliminar a ${nombre || 'este héroe'}?`, mensaje: 'Se borra la ficha entera y no podrás recuperarla.', textoConfirmar: 'Eliminar' })) onEliminar(id);
  };

  return (
    <Pagina>
      <Cabecera seccion="heroes" titulo="Héroes">
        <button type="button" className="pz-btn es-fuerte" onClick={onCrear}><Plus aria-hidden="true" /> Crear héroe</button>
      </Cabecera>
      {fichas.length > 4 && (
        <div className="mb-4 flex flex-wrap gap-2">
          <label className="relative min-w-[12rem] flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 opacity-60" aria-hidden="true" />
            <input className="pz-campo !pl-9" type="search" value={busqueda} onChange={(e) => setBusqueda(e.target.value)} placeholder="Nombre, cultura o vocación" aria-label="Buscar un héroe" />
          </label>
          <select className="pz-campo !w-auto" value={vocacion} onChange={(e) => setVocacion(e.target.value)} aria-label="Filtrar por vocación">
            <option value="">Todas las vocaciones</option>
            {VOCACIONES.map((v) => <option key={v.clave} value={v.clave}>{v.etiqueta}</option>)}
          </select>
        </div>
      )}
      {!fichas.length && (
        <Vacio titulo="La compañía está vacía" accion={<button type="button" className="pz-btn" onClick={onCrear}><Plus aria-hidden="true" /> Llamar a alguien</button>}>
          Hay doce héroes esperando en la posada, uno al azar que pasaba por allí o el que tú inventes paso a paso.
        </Vacio>
      )}
      {fichas.length > 0 && !visibles.length && <Vacio titulo="Nadie responde a ese nombre">Prueba con otra búsqueda.</Vacio>}
      <div className="tm-rejilla">
        {visibles.map(({ ficha, heroe, derivado }) => {
          const campana = campanas.find((c) => c.id === ficha.partida_id);
          const { puntosVida: v, sombra } = derivado;
          return (
            <article key={ficha.id} className="tm-placa con-marco flex flex-col gap-3" {...atributosDe(heroe)}>
              <button type="button" className="flex w-full items-center gap-3 text-left" onClick={() => onAbrir(ficha)} aria-label={`Abrir la ficha de ${heroe.nombre || 'un héroe sin nombre'}`}>
                <Retrato de={heroe} grande />
                <span className="min-w-0">
                  <b className="texto-entero block font-[family-name:var(--pz-titular)] text-xl leading-tight">{heroe.nombre || 'Sin nombre'}</b>
                  <span className="tm-nota">{derivado.subcultura?.etiqueta || heroe.raza}, {heroe.clase.toLowerCase()} de nivel {heroe.nivel}</span>
                </span>
              </button>
              <div>
                <div className="tm-barra" role="img" aria-label={`${v.actual} de ${v.maximo} puntos de golpe`}><span style={{ width: `${v.maximo ? Math.min(100, (v.actual / v.maximo) * 100) : 0}%`, background: 'linear-gradient(90deg,#5f7d4e,#8fae7d)' }} /></div>
                <p className="tm-nota mt-1">{v.actual} de {v.maximo} PG, CA {derivado.claseArmadura.valor}</p>
              </div>
              <div className="tm-fila">
                <Chip tono={sombra.estado === 'entero' ? '' : 'sombra'}>Sombra {sombra.total}/{sombra.maximo}</Chip>
                {campana && <Chip tono="oro">{campana.nombre}</Chip>}
              </div>
              <div className="tm-acciones mt-auto">
                <button type="button" className="pz-btn" onClick={() => setVinculando(ficha)}><LinkIcon aria-hidden="true" /> Campaña</button>
                <button type="button" className="pz-btn" onClick={() => descargarFicha(ficha)} aria-label={`Descargar la ficha de ${heroe.nombre}`} title="Descargar la ficha"><Download aria-hidden="true" /></button>
                <button type="button" className="pz-btn" onClick={() => borrar(ficha)} aria-label={`Eliminar a ${heroe.nombre}`} title="Eliminar"><Trash2 aria-hidden="true" /></button>
              </div>
            </article>
          );
        })}
      </div>
      <div className="tm-al-fondo">
        <BotonImportar sistema={SISTEMA_TIERRA_MEDIA} comprobar={comprobar} onImportar={onImportar} className="tm-enlace" texto="Traer una ficha descargada" />
      </div>
      {vinculando && <VincularCampana heroe={vinculando} campanas={campanas} session={session} onCerrar={() => setVinculando(null)} onVincular={onVincular} onSacar={onSacar} onUnirse={onUnirse} onSalir={onSalir} />}
    </Pagina>
  );
}
