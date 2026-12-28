import { useState } from 'react';
import { Coins, Gem, Skull } from 'lucide-react';
import { ElegirQuien, useEntregar } from '../../../components/mundo/Entregar.jsx';
import { TESOROS } from '../../../datos/tierramedia/tesoro.js';
import { Pieza3D } from '../../../piezas3d/Pieza3D.jsx';
import { useRevelar } from '../../../piezas3d/useRevelar.js';
import { maldicionAlAzar, tirarTesoro } from '../../motor/tesoro.js';
import { Aviso, Chip, Opcion, Original, Placa } from '../ui.jsx';
import { DetalleTesoro } from './DetalleTesoro.jsx';

// Cuánto rebosa el cofre.
const CUANTO_BRILLA = { menor: 0.3, mayor: 0.65, maravilloso: 1 };

// Un tesoro al azar que se reparte desde aquí mismo. `mesa` falta en el compendio, donde
// solo se mira.
export function Tesoro({ mesa, fichas = [] }) {
  const entregar = useEntregar(mesa, fichas);
  const [clave, setClave] = useState('menor');
  const [salio, setSalio] = useState(null);
  const [dados, setDados] = useState([]);
  const [maldicion, setMaldicion] = useState(null);
  const { orden, abriendo, abrir } = useRevelar(1000);
  const tirar = () => {
    const nuevo = tirarTesoro(clave);
    setSalio(null);
    abrir({ cuanto: CUANTO_BRILLA[clave] }, () => setSalio(nuevo));
    setDados([]);
    setMaldicion(null);
  };
  const dar = async (que, para, cosas) => {
    if (await entregar(para, cosas)) setDados((d) => [...d, que]);
  };

  return (
    <Placa titulo="Abrir un tesoro">
      <div className="tm-rejilla es-menuda" role="radiogroup" aria-label="Tamaño del tesoro">
        {TESOROS.map((t) => <Opcion key={t.clave} activa={clave === t.clave} titulo={t.etiqueta} original={t.nombre} texto={`${t.oro} de oro y ${t.tiradas} ${t.tiradas === 1 ? 'hallazgo' : 'hallazgos'}. ${t.ejemplos}`} onClick={() => setClave(t.clave)} />)}
      </div>
      <p className="tm-nota mt-3">Por fase de aventuras, como mucho uno menor y uno mayor, o uno solo de los maravillosos.</p>
      <Pieza3D escena="cofre" orden={orden} className="mt-4" />
      <div className="tm-acciones mt-3"><button type="button" className="pz-btn es-fuerte" disabled={abriendo} onClick={tirar}><Gem aria-hidden="true" /> {orden ? 'Abrir otro' : 'Levantar la tapa'}</button></div>

      {salio && (
        <div className="tm-pila mt-5" aria-live="polite">
          <div className="tm-objeto">
            <span><b className="text-xl"><Coins className="mr-1 inline h-5 w-5" aria-hidden="true" /> {salio.oro} monedas de oro</b><br /><span className="tm-nota">Una parte viene en alhajas: {[...new Set(salio.preciosos)].map((p) => p[0].toLowerCase() + p.slice(1)).join('; ')}.</span></span>
            {mesa && (dados.includes('oro') ? <Chip tono="musgo">Entregado</Chip> : <ElegirQuien fichas={fichas} onElegir={(para) => dar('oro', para, { objetos: [], monedas: { po: salio.oro } })} />)}
          </div>
          {salio.hallazgos.map(({ d20, objeto }, i) => (
            <div key={i} className="tm-objeto">
              {objeto ? (
                <>
                  <span><b className="text-xl">{objeto.nombre}</b><DetalleTesoro objeto={objeto} />{objeto.famosa && <span className="tm-nota block">Ese nombre es una sugerencia con los ejemplos del manual: ponedle el que queráis.</span>}</span>
                  {mesa && (dados.includes(i) ? <Chip tono="musgo">Entregado</Chip> : <ElegirQuien fichas={fichas} onElegir={(para) => dar(i, para, { objetos: [{ lista: 'equipo', objeto }] })} />)}
                </>
              ) : <span className="tm-nota">Sale un {d20} en el d20: es bonito, pero no es mágico.</span>}
            </div>
          ))}
          {salio.sombra > 0 ? (
            <Aviso Icono={Skull} tono="sombra">Este oro está manchado: quien lo toque gana {salio.sombra} de Sombra por Codicia. Se resiste con Sabiduría, CD {salio.codicia}, desde la pestaña de la Sombra de cada ficha.</Aviso>
          ) : <p className="tm-nota">Está limpio: nadie gana Sombra.</p>}
          {salio.hallazgos.some((x) => x.objeto) && (
            <div>
              <button type="button" className="tm-enlace !px-0" onClick={() => setMaldicion(maldicionAlAzar())}>{maldicion ? 'Otra maldición' : '¿Y si algo está maldito?'}</button>
              {maldicion && <p><b>{maldicion[0]}.</b> {maldicion[2]} <Original>{maldicion[1]}</Original></p>}
            </div>
          )}
        </div>
      )}
    </Placa>
  );
}
