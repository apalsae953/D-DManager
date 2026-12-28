import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Minus, X } from 'lucide-react';
import { useDados } from '../../contexto/ContextoDados.jsx';
import { useSistema } from '../../contexto/ContextoSistema.jsx';
import { cargarLetra } from '../../dados3d/apariencia.js';
import { EscenaDados } from '../../dados3d/EscenaDados.js';
import { notacionDe, sumarDados, tirarD20 } from '../../motor/dados.js';
import { menosMovimiento } from '../../servicios/ajustes.js';
import { guardarLocal } from '../../servicios/almacen.js';
import { IconoDado } from './IconoDado.jsx';

const DADOS = [4, 6, 8, 10, 12, 20, 100];
const TOPE = 12; // dados físicos que caben en la bandeja
const MODOS = { desventaja: 'Desventaja', normal: 'Normal', ventaja: 'Ventaja' };
const CLAVE = 'dado_en_mano';

// Cuántos dados de cada tipo hay en la mano: { 6: 2, 8: 1 }. El d100 ocupa dos.
const ocupan = (mano) => DADOS.reduce((t, c) => t + (mano[c] || 0) * (c === 100 ? 2 : 1), 0);

const leerMano = () => {
  try {
    const guardado = JSON.parse(localStorage.getItem(CLAVE));
    // Antes se guardaba un único tipo de dado, como un número.
    const mano = DADOS.includes(guardado) ? { [guardado]: 1 } : Object.fromEntries(DADOS.filter((c) => guardado?.[c] > 0).map((c) => [c, Math.floor(guardado[c])]));
    if (ocupan(mano) > 0 && ocupan(mano) <= TOPE) return mano;
  } catch {
    /* sin nada guardado se empieza por el d20 */
  }
  return { 20: 1 };
};

// Sitio que ocupan el resultado y los mandos alrededor de la bandeja. Con el
// móvil tumbado el resultado va a un lado y no encima.
const margenes = (alto, dados, mandos) => {
  const abajo = mandos + 8;
  if (alto <= 520) return { arriba: 12, abajo, lados: 136 };
  if (dados > 6) return { arriba: Math.max(166, Math.min(200, alto * 0.235)), abajo, lados: 6 };
  if (dados > 1) return { arriba: Math.max(146, Math.min(190, alto * 0.22)), abajo, lados: 6 };
  return { arriba: Math.min(150, alto * 0.17), abajo, lados: 6 };
};

// Lo que marca el d20 entra en el mismo motor que el resto de pruebas: en vez de
// azar recibe, por orden, los valores que ya han salido.
const queSalga = (valores) => {
  const cola = [...valores];
  return () => (cola.shift() - 0.5) / 20;
};

// Pantalla para coger los dados con la mano y lanzarlos. Se carga aparte: trae
// el motor gráfico y el de física, que no hacen falta para nada más.
export function MesaDados3D({ onCerrar, onFallo }) {
  const { sistema } = useSistema();
  const { modo, setModo, registrar, mesa, enMesa } = useDados();
  const [mano, setMano] = useState(leerMano);
  const [ventaja, setVentaja] = useState(modo);
  const [estado, setEstado] = useState('cargando');
  const [ultima, setUltima] = useState(null);
  const [marcados, setMarcados] = useState([]);
  const [escogiendo, setEscogiendo] = useState(false);
  const hueco = useRef(null);
  const mandos = useRef(null);
  const escena = useRef(null);
  const botonTirar = useRef(null);

  // Un d20 solo es una prueba y admite ventaja; cualquier otra mezcla se suma.
  const elegidos = [...DADOS].reverse().flatMap((c) => Array(mano[c] || 0).fill(c));
  const prueba = elegidos.length === 1 && elegidos[0] === 20;
  const dados = prueba && ventaja !== 'normal' ? [20, 20] : elegidos;
  const clave = dados.join();
  // Un resultado solo vale para los dados con los que se sacó: al añadir o quitar
  // uno deja de enseñarse en ese mismo pintado.
  const tirada = ultima?.clave === clave ? ultima : null;

  // `repetidos` dice qué dados se han vuelto a lanzar cuando no han sido todos.
  const alResultado = (valores, repetidos) => {
    const resultado = prueba
      ? { tipo: 'd20', ...tirarD20({ modo: ventaja, azar: queSalga(valores) }) }
      : { tipo: 'dados', ...sumarDados(valores.map((valor, i) => ({ caras: dados[i], valor }))) };
    const nombre = prueba || dados.length === 1 ? `d${dados[0]}` : resultado.notacion;
    const titulo = repetidos ? `${nombre}, repite ${notacionDe(repetidos.map((i) => dados[i]))}` : nombre;
    const descartado = prueba && valores.length > 1 ? valores.indexOf(resultado.natural) ^ 1 : -1;
    if (descartado >= 0) escena.current?.descartar(descartado);
    setUltima({ ...registrar({ titulo, ...resultado }, { sinTarjeta: true }), valores, descartado, clave });
    setEstado('quieto');
    if (prueba) setModo('normal'); // la ventaja de la bandeja ya se ha gastado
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
          sinMovimiento: menosMovimiento(),
          margenes: (ancho, alto, n) => margenes(alto, n, mandos.current?.offsetHeight || 150),
          alMarcar: setMarcados,
          alCoger: () => {
            setUltima(null);
            setEscogiendo(false);
            setEstado('mano');
          },
          alLanzar: () => {
            setUltima(null);
            setEscogiendo(false);
            setEstado('rodando');
          },
          alResultado: (valores, repetidos) => avisos.current.alResultado(valores, repetidos),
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
    setUltima(null);
    setEscogiendo(false);
    setEstado('listo');
    escena.current?.poner(clave ? clave.split(',').map(Number) : []);
  }, [lista, clave]);

  const cambiarMano = (caras, cuantos) =>
    setMano((previa) => {
      const nueva = { ...previa, [caras]: Math.max(0, (previa[caras] || 0) + cuantos) };
      return ocupan(nueva) > TOPE ? previa : nueva;
    });
  useEffect(() => {
    if (ocupan(mano)) guardarLocal(CLAVE, mano);
  }, [mano]);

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

  // Pedir ventaja con otros dados en la mano los cambia por un d20.
  const cambiarVentaja = (nueva) => {
    if (!prueba && nueva === 'normal') return;
    const siguientes = nueva === 'normal' ? [20] : [20, 20];
    setVentaja(nueva);
    setMano({ 20: 1 });
    if (siguientes.join() !== clave) return;
    setUltima(null);
    setEscogiendo(false);
    setEstado('listo');
    escena.current?.poner(siguientes);
  };

  const varios = dados.length > 1 || dados[0] === 100;
  const ocupado = estado === 'rodando' || estado === 'mano' || !lista;
  const rotulo = tirada?.critico ? '20 natural' : tirada?.pifia ? '1 natural' : null;
  // Con varios dados ya caídos se puede elegir cuáles se repiten.
  const eligiendo = Boolean(tirada) && estado === 'quieto' && dados.length > 1;
  const todos = marcados.length === dados.length;
  // Mientras se escogen, el botón solo repite lo marcado: al quitar la última
  // marca se apaga en vez de convertirse en «Tirar todos» bajo el dedo.
  const porMarcas = eligiendo && (escogiendo || marcados.length > 0);
  const sinNada = !dados.length || (porMarcas && !marcados.length);
  const dejarDeEscoger = () => {
    setEscogiendo(false);
    escena.current?.marcarTodas(false);
  };

  let nota = mesa && (enMesa.secretas ? 'Tiras en secreto.' : `Lo que saques se ve en «${mesa.nombre}».`);
  if (porMarcas) nota = marcados.length ? 'Arrastra los marcados para lanzarlos, o usa el botón.' : 'Toca los dados que quieras volver a lanzar.';
  else if (eligiendo) nota = 'Repite la tirada entera o elige solo algunos dados.';
  else if (ocupan(mano) >= TOPE) nota = `Caben ${TOPE} dados como mucho.`;
  else if (!nota) nota = 'Toca un dado para añadirlo a la tirada.';

  let boton = 'Tirar';
  if (porMarcas) boton = marcados.length ? `Repetir ${todos ? 'todos' : marcados.length}` : 'Repetir';
  else if (eligiendo && !prueba) boton = 'Tirar todos';

  return createPortal(
    <div ref={raiz} tabIndex={-1} className="mesa3d" role="dialog" aria-modal="true" aria-label="Lanzar los dados">
      <div ref={hueco} className="mesa3d-lienzo" />

      <div className={`mesa3d-resultado ${tirada?.critico ? 'es-critico' : tirada?.pifia ? 'es-pifia' : ''}`}>
        <div role="status">
          {tirada && <strong key={tirada.id}>{tirada.total}</strong>}
          {tirada && dados.length === 1 && <p>{rotulo || `d${dados[0]}`}</p>}
          {tirada && prueba && dados.length > 1 && <p>{[rotulo, MODOS[tirada.modo]].filter(Boolean).join(' · ')}</p>}
          {estado === 'listo' && <p className="mesa3d-pista">{!dados.length ? 'Elige qué dados vas a lanzar' : varios ? 'Coge los dados y lánzalos' : 'Coge el dado y lánzalo'}</p>}
          {!lista && <p className="mesa3d-pista">Sacando los dados…</p>}
        </div>
        {eligiendo && (
          <div className="mesa3d-sueltos" role="group" aria-label="Lo que ha sacado cada dado. Marca los que quieras repetir.">
            {tirada.valores.map((valor, i) => (
              <button
                key={i}
                type="button"
                className={`sin-minimo-tactil ${i === tirada.descartado ? 'es-descartado' : ''}`}
                aria-pressed={marcados.includes(i)}
                aria-label={`Repetir el d${dados[i]} que ha sacado ${valor}`}
                onClick={() => {
                  setEscogiendo(true);
                  escena.current?.marcar(i);
                }}
              >
                <IconoDado caras={dados[i]} valor={valor} />
              </button>
            ))}
          </div>
        )}
      </div>

      <button type="button" onClick={onCerrar} className="mesa3d-cerrar" aria-label="Guardar los dados">
        <X className="h-5 w-5" />
      </button>

      <div ref={mandos} className="mesa3d-mandos">
        <div className="mesa3d-tipos" role="group" aria-label="Dados de la tirada">
          {DADOS.map((n) => (
            <div key={n} className={mano[n] ? 'con-dados' : ''}>
              <button type="button" className="mesa3d-mas" aria-label={`Añadir un d${n}`} disabled={ocupado || ocupan({ ...mano, [n]: (mano[n] || 0) + 1 }) > TOPE} onClick={() => cambiarMano(n, 1)}>
                <IconoDado caras={n} />
                {mano[n] > 0 && <b>{mano[n]}</b>}
              </button>
              <button type="button" className="mesa3d-menos" aria-label={`Quitar un d${n}`} disabled={ocupado || !mano[n]} onClick={() => cambiarMano(n, -1)}>
                <Minus className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>

        <div className="bandeja-modos mesa3d-ventaja" role="radiogroup" aria-label="Ventaja en el d20">
          {Object.entries(MODOS).map(([modoD20, etiqueta]) => (
            <button key={modoD20} type="button" role="radio" aria-checked={(prueba ? ventaja : 'normal') === modoD20} disabled={ocupado} onClick={() => cambiarVentaja(modoD20)}>
              {etiqueta}
            </button>
          ))}
        </div>

        <div className="mesa3d-fila">
          {eligiendo ? (
            <div className="mesa3d-elegir" role="group" aria-label="Qué dados se repiten">
              <button
                type="button"
                onClick={() => {
                  setEscogiendo(true);
                  escena.current?.marcarTodas(!todos);
                }}
              >
                {todos ? 'Quitar marcas' : 'Marcar todos'}
              </button>
              <button type="button" aria-pressed={porMarcas} onClick={() => (porMarcas ? dejarDeEscoger() : setEscogiendo(true))}>
                {porMarcas ? 'Cancelar' : 'Elegir dados'}
              </button>
            </div>
          ) : (
            <div className="mesa3d-resumen">
              <span>{notacionDe(dados) || 'Ningún dado'}</span>
              {dados.length > 1 && (
                <button type="button" disabled={ocupado} onClick={() => setMano({})}>
                  Vaciar
                </button>
              )}
            </div>
          )}
          <button ref={botonTirar} type="button" className="bandeja-tirar" aria-disabled={ocupado || sinNada} onClick={() => !ocupado && !sinNada && escena.current?.tirar()}>
            {boton}
          </button>
        </div>
        <p className="mesa3d-nota">{nota}</p>
      </div>
    </div>,
    document.body
  );
}
