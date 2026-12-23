import { useCallback, useEffect, useRef, useState } from 'react';
import { Eye, EyeOff, Trash2, X } from 'lucide-react';
import { useDados } from '../../contexto/ContextoDados.jsx';
import { useAvisos } from '../../contexto/ContextoAvisos.jsx';
import { useAjustes } from '../../contexto/ContextoAjustes.jsx';
import { IconoD20 } from './IconoD20.jsx';
import { IconoDado } from './IconoDado.jsx';
import { FilaTirada } from './FilaTirada.jsx';

const DADOS = [4, 6, 8, 10, 12, 20, 100];
const MODOS = [
  { clave: 'desventaja', etiqueta: 'Desventaja' },
  { clave: 'normal', etiqueta: 'Normal' },
  { clave: 'ventaja', etiqueta: 'Ventaja' },
];

const traerMesa3D = () => import('./MesaDados3D.jsx');

// Botón flotante con la bandeja de dados: ventaja para la próxima tirada,
// dados rápidos, notación libre e historial. Está en todas las pantallas.
export function BandejaDados() {
  const { modo, setModo, historial, tirarPrueba, tirarDados, limpiarHistorial, mesa, opcionesMesa, elegirMesa, conSesion, enMesa } = useDados();
  const { avisar } = useAvisos();
  const { dados3D } = useAjustes().ajustes;
  const [abierta, setAbierta] = useState(false);
  const [notacion, setNotacion] = useState('');
  const [viendoMesa, setViendoMesa] = useState(true);
  const deLaMesa = Boolean(mesa) && viendoMesa;
  const lista = deLaMesa ? enMesa.tiradas : historial;
  // Pantalla de lanzar con la mano: null, 'cargando' o el componente ya traído.
  const [Mesa3D, setMesa3D] = useState(null);
  const panel = useRef(null);
  const boton = useRef(null);

  useEffect(() => {
    if (!abierta) return undefined;
    const alPulsar = (e) => {
      if (e.key === 'Escape') {
        setAbierta(false);
        boton.current?.focus();
      }
    };
    const alClic = (e) => {
      if (!panel.current?.contains(e.target) && !boton.current?.contains(e.target)) setAbierta(false);
    };
    document.addEventListener('keydown', alPulsar);
    document.addEventListener('pointerdown', alClic);
    return () => {
      document.removeEventListener('keydown', alPulsar);
      document.removeEventListener('pointerdown', alClic);
    };
  }, [abierta]);

  // Con la bandeja a la vista ya se va trayendo, para que al pulsar esté lista.
  useEffect(() => {
    if (abierta && dados3D) traerMesa3D().catch(() => {});
  }, [abierta, dados3D]);

  const guardarDados = useCallback(() => setMesa3D(null), []);
  const lanzarConLaMano = async () => {
    setMesa3D('cargando');
    try {
      const { MesaDados3D } = await traerMesa3D();
      setAbierta(false);
      setMesa3D(() => MesaDados3D);
    } catch {
      setMesa3D(null);
      avisar.error('Revisa la conexión y vuelve a probar.', { titulo: 'No se han podido cargar los dados' });
    }
  };
  const sinGraficos = () => {
    setMesa3D(null);
    avisar.error('Este navegador no puede mostrar gráficos 3D. Usa los botones de la bandeja.', { titulo: 'Los dados 3D no funcionan aquí' });
  };

  const tirarLibre = (e) => {
    e.preventDefault();
    if (!notacion.trim()) return;
    if (!tirarDados({ titulo: 'Tirada libre', notacion })) avisar.aviso('Escribe algo como 2d6+3 o 1d8 + 1d4.');
  };

  return (
    <>
      <button
        ref={boton}
        type="button"
        onClick={() => setAbierta((v) => !v)}
        aria-expanded={abierta}
        aria-label="Bandeja de dados"
        title="Dados"
        className={`bandeja-boton ${modo !== 'normal' ? `con-${modo}` : ''}`}
      >
        <IconoD20 className="h-8 w-8" />
      </button>

      {abierta && (
        <section ref={panel} className="bandeja" aria-label="Bandeja de dados">
          <header className="flex items-center justify-between">
            <h2 className="bandeja-titulo">Dados</h2>
            <button type="button" onClick={() => setAbierta(false)} aria-label="Cerrar la bandeja" className="tirada-cerrar">
              <X className="h-4 w-4" />
            </button>
          </header>

          {dados3D && <button type="button" className="bandeja-mano" onClick={lanzarConLaMano} aria-busy={Mesa3D === 'cargando'}>
            <span aria-hidden="true">
              <IconoDado caras={6} />
              <IconoDado caras={20} />
              <IconoDado caras={8} />
            </span>
            {Mesa3D === 'cargando' ? 'Sacando los dados…' : 'Lanzar con la mano'}
          </button>}

          <div className="bandeja-modos" role="radiogroup" aria-label="Próxima tirada de d20">
            {MODOS.map((m) => (
              <button key={m.clave} type="button" role="radio" aria-checked={modo === m.clave} onClick={() => setModo(m.clave)}>
                {m.etiqueta}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-4 gap-1.5">
            {DADOS.map((caras) => (
              <button
                key={caras}
                type="button"
                className="bandeja-dado"
                onClick={() => (caras === 20 ? tirarPrueba({ titulo: 'd20' }) : tirarDados({ titulo: `d${caras}`, notacion: `1d${caras}` }))}
              >
                d{caras}
              </button>
            ))}
          </div>

          <form onSubmit={tirarLibre} className="flex gap-1.5">
            <input
              value={notacion}
              onChange={(e) => setNotacion(e.target.value)}
              placeholder="2d6+3"
              aria-label="Notación de dados"
              className="bandeja-campo"
            />
            <button type="submit" className="bandeja-tirar">
              Tirar
            </button>
          </form>

          {conSesion && !mesa && !opcionesMesa.length && <p className="bandeja-nota">Estas tiradas solo las ves tú. Entra en una campaña y las verá toda la mesa.</p>}
          {opcionesMesa.length > 0 && (
            <label className="bandeja-elegir-mesa">
              {mesa ? 'Campaña' : 'Estas tiradas solo las ves tú. ¿Quién más las ve?'}
              <select className="bandeja-campo" value={mesa?.id || ''} onChange={(e) => elegirMesa(e.target.value)}>
                {!mesa && <option value="">Elige una campaña</option>}
                {opcionesMesa.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.nombre}
                  </option>
                ))}
              </select>
            </label>
          )}
          {mesa && (
            <div className="bandeja-mesa">
              <div className="bandeja-modos" role="radiogroup" aria-label="Qué tiradas se ven">
                <button type="button" role="radio" aria-checked={viendoMesa} onClick={() => setViendoMesa(true)}>
                  Mesa
                </button>
                <button type="button" role="radio" aria-checked={!viendoMesa} onClick={() => setViendoMesa(false)}>
                  Mías
                </button>
              </div>
              <button type="button" className="bandeja-secreta" aria-pressed={enMesa.secretas} onClick={() => enMesa.cambiarSecretas(!enMesa.secretas)}>
                {enMesa.secretas ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                {enMesa.secretas ? 'Tiras en secreto' : `Se ven en «${mesa.nombre}»`}
              </button>
              {enMesa.fallo && <p className="bandeja-fallo">No hay conexión con la mesa: tus tiradas no les llegan.</p>}
            </div>
          )}

          <div className="bandeja-historial">
            {lista.length === 0 ? (
              <p className="bandeja-vacio">
                {deLaMesa ? 'Nadie ha tirado todavía. Aquí saldrán las tiradas de toda la mesa.' : 'Aquí verás tus tiradas. También puedes tirar tocando los bonos de la ficha.'}
              </p>
            ) : (
              lista.map((t) => <FilaTirada key={t.id} tirada={t} conQuien={deLaMesa} />)
            )}
          </div>

          {!deLaMesa && historial.length > 0 && (
            <button type="button" onClick={limpiarHistorial} className="bandeja-limpiar">
              <Trash2 className="h-3.5 w-3.5" /> Vaciar historial
            </button>
          )}
        </section>
      )}
      {typeof Mesa3D === 'function' && <Mesa3D onCerrar={guardarDados} onFallo={sinGraficos} />}
    </>
  );
}
