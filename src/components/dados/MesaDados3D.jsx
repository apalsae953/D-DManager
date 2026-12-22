import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Minus, Plus, X } from 'lucide-react';
import { useDados } from '../../contexto/ContextoDados.jsx';
import { useSistema } from '../../contexto/ContextoSistema.jsx';
import { cargarLetra, EscenaDados } from '../../dados3d/EscenaDados.js';
import { tirarD20, tirarNotacion } from '../../motor/dados.js';
import { IconoDado } from './IconoDado.jsx';

const DADOS = [4, 6, 8, 10, 12, 20, 100];
const MAX_JUNTOS = 6;
const MODOS = { desventaja: 'Desventaja', normal: 'Normal', ventaja: 'Ventaja' };
const CLAVE = 'dado_en_mano';

const leerCaras = () => {
  try {
    const n = Number(localStorage.getItem(CLAVE));
    return DADOS.includes(n) ? n : 20;
  } catch {
    return 20;
  }
};

// Lo que marcan los dados entra en el mismo motor que el resto de tiradas: en
// vez de azar recibe, por orden, los valores que ya han salido.
const queSalga = (valores, caras) => {
  const cola = [...valores];
  return () => (cola.shift() - 0.5) / caras;
};

// Pantalla para coger los dados con la mano y lanzarlos. Se carga aparte: trae
// el motor gráfico y el de física, que no hacen falta para nada más.
export function MesaDados3D({ onCerrar, onFallo }) {
  const { sistema } = useSistema();
  const { modo, setModo, registrar, mesa, enMesa } = useDados();
  const [caras, setCaras] = useState(leerCaras);
  const [cantidad, setCantidad] = useState(1);
  const [ventaja, setVentaja] = useState(modo);
  const [estado, setEstado] = useState('cargando');
  const [tirada, setTirada] = useState(null);
  const hueco = useRef(null);
  const mandos = useRef(null);
  const escena = useRef(null);
  const botonTirar = useRef(null);
  const juntos = caras === 20 ? (ventaja === 'normal' ? 1 : 2) : caras === 100 ? 1 : cantidad;

  const alResultado = (valores) => {
    const azar = queSalga(valores, caras);
    const resultado =
      caras === 20
        ? { tipo: 'd20', ...tirarD20({ modo: ventaja, azar }) }
        : { tipo: 'dados', ...tirarNotacion(`${valores.length}d${caras}`, { azar }) };
    const titulo = valores.length > 1 && caras !== 20 ? `${valores.length}d${caras}` : `d${caras}`;
    if (caras === 20 && valores.length > 1) escena.current?.descartar(valores.indexOf(resultado.natural) ^ 1);
    setTirada(registrar({ titulo, ...resultado }, { sinTarjeta: true }));
    setEstado('quieto');
    setModo('normal'); // la ventaja de la bandeja ya se ha gastado
    if (resultado.critico || resultado.pifia) escena.current?.celebrar(resultado.critico);
  };
  // La escena vive más que un pintado: siempre llama a la versión actual.
  const avisos = useRef({});
  avisos.current = { alResultado, onFallo };

  useEffect(() => {
    let viva = true;
    let creada = null;
    const lienzo = document.createElement('canvas');
    hueco.current.append(lienzo);
    cargarLetra(sistema).then(() => {
      if (!viva) return;
      try {
        creada = new EscenaDados({
          lienzo,
          sistema,
          sinMovimiento: window.matchMedia('(prefers-reduced-motion: reduce)').matches,
          margenes: (ancho, alto) => ({ arriba: alto < 520 ? 12 : Math.min(150, alto * 0.17), abajo: (mandos.current?.offsetHeight || 150) + 8 }),
          alCoger: () => {
            setTirada(null);
            setEstado('mano');
          },
          alLanzar: () => {
            setTirada(null);
            setEstado('rodando');
          },
          alResultado: (valores) => avisos.current.alResultado(valores),
        });
        escena.current = creada;
        setEstado('listo');
      } catch (error) {
        console.warn('No se han podido preparar los dados 3D:', error);
        avisos.current.onFallo();
      }
    });
    return () => {
      viva = false;
      escena.current = null;
      creada?.destruir();
      lienzo.remove();
    };
  }, [sistema]);

  const lista = estado !== 'cargando';
  useEffect(() => {
    if (!lista) return;
    setTirada(null);
    setEstado('listo');
    escena.current?.poner(caras, juntos);
  }, [lista, caras, juntos]);

  const elegir = (n) => {
    setCaras(n);
    try {
      localStorage.setItem(CLAVE, n);
    } catch {
      /* sin almacenamiento se empieza por el d20 */
    }
  };

  // Teclado: Escape cierra y el foco no se escapa a la ficha de debajo. Se
  // escucha en todo el documento porque un botón que se desactiva mientras los
  // dados ruedan suelta el foco, y con él las teclas.
  const raiz = useRef(null);
  useEffect(() => {
    const previo = document.activeElement;
    botonTirar.current?.focus({ preventScroll: true });
    return () => previo?.focus?.({ preventScroll: true });
  }, []);
  useEffect(() => {
    const alPulsar = (e) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onCerrar();
      }
      if (e.key !== 'Tab') return;
      const enfocables = [...raiz.current.querySelectorAll('button:not(:disabled)')];
      const [primero, ultimo] = [enfocables[0], enfocables.at(-1)];
      const fuera = !raiz.current.contains(document.activeElement);
      if (fuera || document.activeElement === (e.shiftKey ? primero : ultimo)) {
        e.preventDefault();
        (e.shiftKey ? ultimo : primero).focus();
      }
    };
    document.addEventListener('keydown', alPulsar, true);
    return () => document.removeEventListener('keydown', alPulsar, true);
  }, [onCerrar]);

  const varios = juntos > 1 || caras === 100;
  const ocupado = estado === 'rodando' || estado === 'mano' || !lista;
  const rotulo = tirada?.critico ? '20 natural' : tirada?.pifia ? '1 natural' : null;
  const sueltos = tirada && (tirada.tipo === 'd20' ? tirada.dados : tirada.grupos[0].resultados);

  return createPortal(
    <div ref={raiz} tabIndex={-1} className="mesa3d" role="dialog" aria-modal="true" aria-label="Lanzar los dados">
      <div ref={hueco} className="mesa3d-lienzo" />

      <div className={`mesa3d-resultado ${tirada?.critico ? 'es-critico' : tirada?.pifia ? 'es-pifia' : ''}`} role="status">
        {tirada && (
          <>
            <strong key={tirada.id}>{tirada.total}</strong>
            <p>
              {rotulo || (sueltos.length > 1 && caras !== 20 ? sueltos.join(' + ') : `d${caras}`)}
              {tirada.tipo === 'd20' && sueltos.length > 1 && ` · ${MODOS[tirada.modo]}: ${sueltos.join(' y ')}`}
            </p>
          </>
        )}
        {estado === 'listo' && <p className="mesa3d-pista">{varios ? 'Coge los dados y lánzalos' : 'Coge el dado y lánzalo'}</p>}
        {!lista && <p className="mesa3d-pista">Sacando los dados…</p>}
      </div>

      <button type="button" onClick={onCerrar} className="mesa3d-cerrar" aria-label="Guardar los dados">
        <X className="h-5 w-5" />
      </button>

      <div ref={mandos} className="mesa3d-mandos">
        <div className="mesa3d-tipos" role="radiogroup" aria-label="Tipo de dado">
          {DADOS.map((n) => (
            <button key={n} type="button" role="radio" aria-checked={caras === n} aria-label={`d${n}`} disabled={ocupado} onClick={() => elegir(n)}>
              <IconoDado caras={n} />
            </button>
          ))}
        </div>

        <div className="mesa3d-fila">
          {caras === 20 ? (
            <div className="bandeja-modos" role="radiogroup" aria-label="Ventaja">
              {Object.entries(MODOS).map(([clave, etiqueta]) => (
                <button key={clave} type="button" role="radio" aria-checked={ventaja === clave} disabled={ocupado} onClick={() => setVentaja(clave)}>
                  {etiqueta}
                </button>
              ))}
            </div>
          ) : caras === 100 ? (
            <p className="mesa3d-nota">Un dado da las decenas y el otro las unidades.</p>
          ) : (
            <div className="mesa3d-cantidad">
              <button type="button" aria-label="Un dado menos" disabled={ocupado || cantidad === 1} onClick={() => setCantidad((n) => n - 1)}>
                <Minus className="h-4 w-4" />
              </button>
              <span aria-live="polite">{cantidad === 1 ? '1 dado' : `${cantidad} dados`}</span>
              <button type="button" aria-label="Un dado más" disabled={ocupado || cantidad === MAX_JUNTOS} onClick={() => setCantidad((n) => n + 1)}>
                <Plus className="h-4 w-4" />
              </button>
            </div>
          )}
          <button ref={botonTirar} type="button" className="bandeja-tirar" aria-disabled={ocupado} onClick={() => !ocupado && escena.current?.tirar()}>
            Tirar
          </button>
        </div>
        {mesa && <p className="mesa3d-nota">{enMesa.secretas ? 'Tiras en secreto.' : `Lo que saques se ve en «${mesa.nombre}».`}</p>}
      </div>
    </div>,
    document.body
  );
}
