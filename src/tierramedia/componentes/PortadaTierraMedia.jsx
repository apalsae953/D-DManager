import { useMemo, useState } from 'react';
import { ChevronRight, Image as ImageIcon, Plus } from 'lucide-react';
import { Escena, LienzoEscena } from '../../jujutsu/escenas/LienzoEscena.jsx';
import { useAjustes } from '../../contexto/ContextoAjustes.jsx';
import { alAzar, FRASES_PORTADA } from '../../datos/tierramedia/frases.js';
import { usePreferenciaEscena } from '../escenas/preferencia.js';
import { recalcularHeroe, repasoDe } from '../motor/heroe.js';
import { normalizarHeroe } from '../motor/crear.js';
import { Chip, Pagina, Placa, Retrato, TituloConSenda, Vacio } from './ui.jsx';
import { SelectorEscena } from './SelectorEscena.jsx';

const CONSULTAS = [
  ['culturas', 'Los seis pueblos', 'De dónde puede venir un héroe, con sus rasgos y sus trasfondos.'],
  ['vocaciones', 'Las seis vocaciones', 'Qué sabe hacer cada una y qué gana en cada nivel.'],
  ['virtudes', 'Virtudes y oficios', 'Lo que se aprende con los años y con las manos.'],
  ['adversarios', 'Lo que hay ahí fuera', 'Orcos, trols, lobos, no muertos y las Cosas sin Nombre.'],
  ['equipo', 'Equipo y tesoros', 'Precios, armas, cualidades y objetos que se ganan un nombre.'],
  ['reglas', 'Reglas del camino', 'Viajes, concilios, Comunidad, Sombra y la mirada del Enemigo.'],
];

export function PortadaTierraMedia({ usuario, heroes, campanaActiva, onIrA, onAbrirHeroe, onCrear }) {
  const { escena, imagen, encuadre } = usePreferenciaEscena();
  const { ilustraciones } = useAjustes().ajustes;
  const [eligiendo, setEligiendo] = useState(false);
  const [frase] = useState(() => alAzar(FRASES_PORTADA));
  const fichas = useMemo(
    () =>
      heroes
        .map((ficha) => {
          const heroe = normalizarHeroe(ficha);
          return { ficha, heroe, derivado: recalcularHeroe(heroe), faltan: repasoDe(heroe).filter((a) => a.falta).length };
        })
        .sort((a, b) => b.heroe.nivel - a.heroe.nivel)
        .slice(0, 6),
    [heroes]
  );

  return (
    <Pagina>
      <header className="portada-jj">
        <Escena escena={escena} imagen={imagen} encuadre={encuadre} />
        {ilustraciones && escena !== 'imagen' && <LienzoEscena escena="pavesas" fps={30} className="tm-pavesas" />}
        <div className="portada-jj-texto">
          <h1>{usuario ? `El camino te espera, ${usuario}` : 'El camino te espera'}</h1>
          <p className="tm-frase">{frase}</p>
          <div className="tm-acciones">
            <button type="button" className="pz-btn es-fuerte" onClick={fichas.length ? () => onAbrirHeroe(fichas[0].ficha) : onCrear}>{fichas.length ? `Seguir con ${fichas[0].heroe.nombre || 'tu héroe'}` : 'Ponerse en camino'}</button>
            <button type="button" className="pz-btn" onClick={() => setEligiendo(true)}><ImageIcon aria-hidden="true" /> Cambiar escena</button>
          </div>
        </div>
      </header>
      {eligiendo && <SelectorEscena onCerrar={() => setEligiendo(false)} />}

      <TituloConSenda>Tu compañía</TituloConSenda>
      {fichas.length ? (
        <div className="tm-rejilla">
          {fichas.map(({ ficha, heroe, derivado, faltan }) => (
            <button key={ficha.id} type="button" className="tm-tarjeta" onClick={() => onAbrirHeroe(ficha)}>
              <span className="flex items-center gap-3">
                <Retrato de={heroe} />
                <span className="min-w-0">
                  <b className="texto-entero">{heroe.nombre || 'Sin nombre'}</b>
                  <span className="tm-nota block">{heroe.raza}, {heroe.clase.toLowerCase()} de nivel {heroe.nivel}</span>
                </span>
              </span>
              <span className="tm-fila">
                <Chip>{derivado.puntosVida.actual}/{derivado.puntosVida.maximo} PG</Chip>
                <Chip tono={derivado.sombra.estado === 'entero' ? '' : 'sombra'}>Sombra {derivado.sombra.total}/{derivado.sombra.maximo}</Chip>
                {faltan > 0 && <Chip tono="brasa">{faltan === 1 ? 'Falta 1 elección' : `Faltan ${faltan} elecciones`}</Chip>}
              </span>
            </button>
          ))}
          <button type="button" className="tm-tarjeta items-center justify-center text-center" onClick={onCrear}>
            <Plus className="h-6 w-6" aria-hidden="true" />
            <b>Otro héroe</b>
          </button>
        </div>
      ) : (
        <Vacio titulo="Todavía no hay nadie junto al fuego" accion={<button type="button" className="pz-btn" onClick={onCrear}><Plus aria-hidden="true" /> Crear un héroe</button>}>
          Elige uno ya hecho, saca uno al azar o hazlo paso a paso.
        </Vacio>
      )}

      <Placa titulo={campanaActiva ? campanaActiva.nombre : 'Campañas'} className="mt-5" acciones={<button type="button" className="pz-btn" onClick={() => onIrA('campanas')}>{campanaActiva ? 'Seguir la campaña' : 'Ver campañas'} <ChevronRight aria-hidden="true" /></button>}>
        <p className="tm-nota">{campanaActiva ? 'La última que abriste.' : 'Dirige la tuya o entra en la de otra persona con su código.'} Viajes, concilios, Comunidad y combates se llevan desde ahí.</p>
      </Placa>

      <TituloConSenda>Para consultar</TituloConSenda>
      <div className="tm-rejilla">
        {CONSULTAS.map(([clave, titulo, texto]) => (
          <button key={clave} type="button" className="tm-tarjeta" onClick={() => onIrA(clave)}><b>{titulo}</b><p>{texto}</p></button>
        ))}
      </div>
    </Pagina>
  );
}
