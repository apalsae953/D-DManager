import { useEffect, useMemo, useState } from 'react';
import { Gift, HandCoins } from 'lucide-react';
import { useAvisos } from '../../contexto/ContextoAvisos.jsx';
import { decirCosas, esperandoA, hayCosas, limpiarOfertas, monedasDe, objetosDe, ofrecer, recoger, retirarOferta } from '../../dominio/objetos.js';
import { SISTEMA_JUJUTSU } from '../../dominio/sistemas.js';
import '../../estilos/mundo.css';

// Lo que me han dado y lo que doy yo. Las cosas salen de una mochila y entran en otra:
// quien lo recibe tiene que cogerlo.
export function Reparto({ mesa, sistema, mios, ajenas, onGuardar }) {
  const { avisar } = useAvisos();
  const espera = useMemo(() => esperandoA(mios, mesa.regalos, ajenas), [mios, mesa.regalos, ajenas]);
  const [abierto, setAbierto] = useState(false);

  // Lo que ya han cogido los demás deja de estar ofrecido.
  useEffect(() => {
    mios.forEach((f) => {
      const limpia = limpiarOfertas(f, [...ajenas, ...mios]);
      if (limpia !== f) onGuardar(limpia);
    });
  }, [mios, ajenas, onGuardar]);

  const coger = (cosa) => {
    const ficha = mios.find((f) => f.id === cosa.para);
    onGuardar(recoger(ficha, cosa));
    avisar.exito(`${decirCosas(cosa.cosas)}. Ya está en tu inventario.`, { titulo: ficha.nombre });
  };
  const ofrecidas = mios.flatMap((f) => (f.ofrece || []).map((o) => ({ ...o, ficha: f })));
  const nombreDe = (id) => [...ajenas, ...mios].find((f) => f.id === id)?.nombre || 'alguien que ya no está';
  const hayAQuien = ajenas.length > 0 || mios.length > 1;
  if (!mios.length || (!espera.length && !ofrecidas.length && !hayAQuien)) return null;

  return (
    <section className={`cp-caja ${espera.length ? 'mu-espera' : ''}`}>
      <h2>{espera.length ? 'Tienes algo esperando' : 'Compartir objetos'}</h2>
      {espera.length > 0 && (
        <ul className="mu-vistas">
          {espera.map((x) => (
            <li key={x.id}>
              <b>{decirCosas(x.cosas)}</b>
              <small>
                {x.de ? `Te lo da ${x.de}` : 'De quien dirige'}
                {mios.length > 1 && `, para ${nombreDe(x.para)}`}
                {x.nota && `. ${x.nota}`}
              </small>
              <button type="button" className="pz-btn es-fuerte" onClick={() => coger(x)}>
                <Gift aria-hidden="true" /> Coger
              </button>
            </li>
          ))}
        </ul>
      )}
      {ofrecidas.length > 0 && (
        <ul className="mu-vistas">
          {ofrecidas.map((o) => (
            <li key={o.id}>
              <b>{decirCosas(o.cosas)}</b>
              <small>Esperando a que lo coja {nombreDe(o.para)}</small>
              <button type="button" className="pz-btn" onClick={() => onGuardar(retirarOferta(o.ficha, o.id))}>
                Recuperarlo
              </button>
            </li>
          ))}
        </ul>
      )}
      {hayAQuien &&
        (abierto ? (
          <Dar mios={mios} ajenas={ajenas} sistema={sistema} onGuardar={onGuardar} onCerrar={() => setAbierto(false)} />
        ) : (
          <button type="button" className="pz-btn" onClick={() => setAbierto(true)}>
            <HandCoins aria-hidden="true" /> Dar algo a un compañero
          </button>
        ))}
    </section>
  );
}

function Dar({ mios, ajenas, sistema, onGuardar, onCerrar }) {
  const { avisar } = useAvisos();
  const jujutsu = sistema === SISTEMA_JUJUTSU;
  const [deId, setDeId] = useState(mios[0].id);
  const [clave, setClave] = useState('');
  const [cantidad, setCantidad] = useState(1);
  const [dinero, setDinero] = useState('');
  const [moneda, setMoneda] = useState('po');
  const [para, setPara] = useState('');
  const mia = mios.find((f) => f.id === deId) || mios[0];
  const cosas = objetosDe(mia, sistema);
  const libres = cosas.filter((o) => !o.puesto);
  const elegido = libres.find((o) => o.clave === clave);
  const suma = Math.max(0, Math.floor(Number(dinero) || 0));
  const destinos = [...ajenas, ...mios.filter((f) => f.id !== mia.id)];
  const lote = {
    objetos: elegido ? [{ lista: elegido.lista, objeto: { ...elegido.objeto, ...(elegido.lista === 'equipo' && { cantidad: Math.min(elegido.cantidad, Math.max(1, Math.floor(Number(cantidad) || 1))) }) } }] : [],
    ...(jujutsu ? { dinero: suma } : { monedas: suma ? { [moneda]: suma } : {} }),
  };
  const dar = (e) => {
    e.preventDefault();
    const nueva = ofrecer(mia, para, lote);
    if (!nueva) {
      avisar.aviso('No llevas tanto encima.');
      return;
    }
    onGuardar(nueva);
    avisar.exito(`${decirCosas(lote)}. Le espera en la campaña.`, { titulo: `Para ${destinos.find((f) => f.id === para)?.nombre}` });
    onCerrar();
  };
  return (
    <form className="mu-dar" onSubmit={dar}>
      {mios.length > 1 && (
        <label className="mu-campo">
          <span className="mu-rotulo">De</span>
          <select className="pz-campo" value={mia.id} onChange={(e) => { setDeId(e.target.value); setClave(''); }}>
            {mios.map((f) => (
              <option key={f.id} value={f.id}>
                {f.nombre}
              </option>
            ))}
          </select>
        </label>
      )}
      <label className="mu-campo">
        <span className="mu-rotulo">Qué le das</span>
        <select className="pz-campo" value={clave} onChange={(e) => { setClave(e.target.value); setCantidad(1); }}>
          <option value="">Solo dinero</option>
          {libres.map((o) => (
            <option key={o.clave} value={o.clave}>
              {o.nombre}
              {o.cantidad > 1 ? ` (tienes ${o.cantidad})` : ''}
            </option>
          ))}
        </select>
        {cosas.length > libres.length && <small>Lo que llevas equipado no sale: quítatelo antes en tu ficha.</small>}
      </label>
      <div className="mu-cifras">
        {elegido?.cantidad > 1 && (
          <label className="mu-campo">
            <span className="mu-rotulo">Cuántos</span>
            <input className="pz-campo" type="number" min="1" max={elegido.cantidad} inputMode="numeric" value={cantidad} onChange={(e) => setCantidad(e.target.value)} />
          </label>
        )}
        <label className="mu-campo">
          <span className="mu-rotulo">{jujutsu ? `Dinero (tienes ${mia.dinero || 0} $)` : `Monedas (tienes ${mia.monedas?.[moneda] || 0})`}</span>
          <input className="pz-campo" type="number" min="0" inputMode="numeric" value={dinero} onChange={(e) => setDinero(e.target.value)} placeholder="0" />
        </label>
        {!jujutsu && (
          <label className="mu-campo">
            <span className="mu-rotulo">De</span>
            <select className="pz-campo" value={moneda} onChange={(e) => setMoneda(e.target.value)}>
              {monedasDe(sistema).map(([m, etiqueta]) => (
                <option key={m} value={m}>
                  {etiqueta.toLowerCase()}
                </option>
              ))}
            </select>
          </label>
        )}
      </div>
      <label className="mu-campo">
        <span className="mu-rotulo">Para quién</span>
        <select className="pz-campo" value={para} onChange={(e) => setPara(e.target.value)}>
          <option value="">Elige</option>
          {destinos.map((f) => (
            <option key={f.id} value={f.id}>
              {f.nombre || 'Sin nombre'}
            </option>
          ))}
        </select>
      </label>
      <div className="cp-botones">
        <button type="button" className="pz-btn" onClick={onCerrar}>
          Cancelar
        </button>
        <button type="submit" className="pz-btn es-fuerte" disabled={!para || !hayCosas(lote)}>
          Dárselo
        </button>
      </div>
    </form>
  );
}
