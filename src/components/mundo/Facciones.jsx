import { Minus, Plus } from 'lucide-react';
import { cambiarEn, LIMITE_REPUTACION, moverEn, nuevaFaccion, poner, quitarDe, TIPOS_FACCION, tratoDe } from '../../dominio/mundo.js';
import { CampoVivo } from '../comunes/CampoVivo.jsx';
import { BotonPublico, Entrada, PieEntrada, useAbierta } from './piezas.jsx';

// De enemistad (izquierda) a alianza (derecha), con el neutral en el centro.
export function BarraReputacion({ nombre, reputacion }) {
  const parte = Math.abs(reputacion) / LIMITE_REPUTACION;
  return (
    <div className="mu-reputacion" role="meter" aria-label={`Reputación con ${nombre}`} aria-valuemin={-LIMITE_REPUTACION} aria-valuemax={LIMITE_REPUTACION} aria-valuenow={reputacion} aria-valuetext={tratoDe(reputacion)}>
      <span className={reputacion < 0 ? 'es-mala' : 'es-buena'} style={{ transform: `scaleX(${parte})` }} />
    </div>
  );
}

export function Facciones({ mundo, cambiar }) {
  const [abierta, alternar, abrir] = useAbierta();
  const { facciones } = mundo;
  const poner1 = (id, cambios) => cambiar((m) => cambiarEn(m, 'facciones', id, cambios));
  const sumar = (f, n) => poner1(f.id, (x) => ({ reputacion: Math.max(-LIMITE_REPUTACION, Math.min(LIMITE_REPUTACION, x.reputacion + n)) }));
  const crear = () => {
    const nueva = nuevaFaccion({});
    cambiar((m) => poner(m, 'facciones', nueva));
    abrir(nueva.id);
  };

  return (
    <section className="cp-caja">
      <div className="mu-cabeza">
        <h2>Reputación</h2>
        <button type="button" className="pz-btn es-fuerte" onClick={crear}>
          <Plus aria-hidden="true" /> Añadir
        </button>
      </div>
      {!facciones.length && <p className="cp-vacio">Cómo se lleva el grupo con cada facción, ciudad o personaje, de −10 a +10. Las decisiones de tus historias pueden cambiarla solas.</p>}
      <ul className="mu-lista">
        {facciones.map((f) => (
          <Entrada
            key={f.id}
            abierta={abierta === f.id}
            onAbrir={() => alternar(f.id)}
            titulo={f.nombre || 'Sin nombre'}
            detalle={
              <>
                {tratoDe(f.reputacion)} ({f.reputacion > 0 ? `+${f.reputacion}` : f.reputacion < 0 ? `−${-f.reputacion}` : 0})
                <BarraReputacion nombre={f.nombre} reputacion={f.reputacion} />
              </>
            }
            acciones={
              <>
                <button type="button" className="pz-icono" onClick={() => sumar(f, -1)} disabled={f.reputacion <= -LIMITE_REPUTACION} aria-label={`Baja la reputación con ${f.nombre}`} title="Baja">
                  <Minus />
                </button>
                <button type="button" className="pz-icono" onClick={() => sumar(f, 1)} disabled={f.reputacion >= LIMITE_REPUTACION} aria-label={`Sube la reputación con ${f.nombre}`} title="Sube">
                  <Plus />
                </button>
                <BotonPublico publica={f.publica} onCambiar={(publica) => poner1(f.id, { publica })} que={f.nombre} />
              </>
            }
          >
            <div className="mu-dos">
              <CampoVivo etiqueta="Nombre" valor={f.nombre} onCambiar={(nombre) => poner1(f.id, { nombre })} maxLength={80} />
              <label className="mu-campo">
                <span className="mu-rotulo">Qué es</span>
                <select className="pz-campo" value={f.tipo} onChange={(e) => poner1(f.id, { tipo: e.target.value })}>
                  {Object.entries(TIPOS_FACCION).map(([clave, texto]) => (
                    <option key={clave} value={clave}>
                      {texto}
                    </option>
                  ))}
                </select>
              </label>
            </div>
            <CampoVivo etiqueta="Qué saben los jugadores" valor={f.texto} onCambiar={(texto) => poner1(f.id, { texto })} filas={1} maxLength={1000} />
            <CampoVivo etiqueta="Solo para ti" valor={f.notas} onCambiar={(notas) => poner1(f.id, { notas })} filas={2} maxLength={3000} />
            <PieEntrada nombre={f.nombre || 'Sin nombre'} onMover={(pasos) => cambiar((m) => moverEn(m, 'facciones', f.id, pasos))} onBorrar={() => cambiar((m) => quitarDe(m, 'facciones', f.id))} />
          </Entrada>
        ))}
      </ul>
    </section>
  );
}
