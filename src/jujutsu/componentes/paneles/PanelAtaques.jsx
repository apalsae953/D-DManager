import { useRef, useState } from 'react';
import { Minus, Pencil, Plus, Trash2, Zap } from 'lucide-react';
import { Placa, Campo, ModalJujutsu } from '../ui.jsx';
import { FlashNegro } from '../efectos/FlashNegro.jsx';
import { useTiradasFicha } from '../../../hooks/useTiradasFicha.js';
import { useAvisos } from '../../../contexto/ContextoAvisos.jsx';
import { modificadorCaracteristica, resolverValorCaracteristica } from '../../../motor/index.js';
import { analizarNotacion } from '../../../motor/dados.js';
import { ataquesDeArmas } from '../../motor/armas.js';
import { efectosZona, golpeMaldito, registrarFlashNegro } from '../../motor/ataques.js';

const VACIO = { nombre: '', caracteristica: 'fue', competente: true, danio: '1d6', alcance: 'cuerpo', bono: 0 };
const CARACTERISTICAS = [
  { clave: 'fue', etiqueta: 'Fuerza' },
  { clave: 'des', etiqueta: 'Destreza' },
  { clave: 'em', etiqueta: 'Energía Maldita' },
];
const conSigno = (v) => (v >= 0 ? `+${v}` : `${v}`);

// Ataques del hechicero, listos para tirar. El Golpe Maldito añade sus dados y
// gasta la EM al tirar el daño, y un crítico cuerpo a cuerpo abre la puerta al
// Flash Negro.
export function PanelAtaques({ hechicero, derivado, actualizarCampo, gastarEM, agregarA, actualizarEn, eliminarDe }) {
  const { ataque, tirarDados, tirarPrueba } = useTiradasFicha(hechicero);
  const { avisar, confirmar } = useAvisos();
  const [editando, setEditando] = useState(null);
  const [puntosEM, setPuntosEM] = useState(0);
  const [flash, setFlash] = useState(false);

  const em = derivado.energiaMaldita;
  const zona = efectosZona(hechicero.avances);
  const maldito = em.disponible
    ? golpeMaldito({
        manipulacion: hechicero.energia_maldita.manipulacion,
        bonoCompetencia: derivado.bonoCompetencia.valor,
        modificadorEM: em.modificador,
        energiaActual: em.actual,
      })
    : null;
  const puntos = maldito ? Math.min(puntosEM, maldito.maximo) : 0;
  // Las acciones de la tarjeta se pulsan más tarde: leen el valor de entonces.
  const puntosRef = useRef(puntos);
  puntosRef.current = puntos;

  const modificador = (a) =>
    a.caracteristica === 'em' ? em.modificador : modificadorCaracteristica(resolverValorCaracteristica(hechicero.caracteristicas[a.caracteristica]));
  const bonoAtaque = (a) => modificador(a) + (a.competente ? derivado.bonoCompetencia.valor : 0) + (Number(a.bono) || 0);

  const tirarDanio = (a, opciones = {}) => {
    const { danio = a.danio, ...resto } = opciones;
    const mod = modificador(a) + (Number(a.bono) || 0) + (a.danioPorAtaque || 0) * bonoAtaque(a);
    const usaMaldito = a.alcance === 'cuerpo' ? puntosRef.current : 0;
    const extraMaldito = maldito?.notacion(usaMaldito);
    tirarDados({ titulo: `Daño · ${a.nombre}`, notacion: [danio, extraMaldito].filter(Boolean).join(' + '), extra: mod, ...resto });
    if (usaMaldito) {
      gastarEM(usaMaldito);
      setPuntosEM(0);
    }
  };

  // Maneras de hacer el daño: la normal, a dos manos y con lo que se añade una vez por turno.
  const danios = (a, opciones = {}) => [
    { etiqueta: opciones.critico ? 'Daño crítico' : 'Tirar daño', destacada: !opciones.critico, alPulsar: () => tirarDanio(a, opciones) },
    ...(a.dosManos ? [{ etiqueta: 'A dos manos', alPulsar: () => tirarDanio(a, { ...opciones, danio: a.dosManos }) }] : []),
    ...(a.extra ? [{ etiqueta: `Con +${a.extra.danio} (${a.extra.cuando})`, alPulsar: () => tirarDanio(a, { ...opciones, danio: `${a.danio} + ${a.extra.danio}` }) }] : []),
  ];

  const buscarFlash = (a) => {
    const resultado = tirarPrueba({
      titulo: 'Flash Negro',
      motivo: `Necesitas ${zona.rangoFlash === 20 ? '20 natural' : `${zona.rangoFlash} o más`}`,
      rangoCritico: zona.rangoFlash,
      sinVentaja: true,
      rotuloCritico: '¡Flash Negro!',
      acciones: (r) => [
        r.critico
          ? { etiqueta: 'Daño ×3', destacada: true, alPulsar: () => tirarDanio(a, { multiplicadorDados: 3 }) }
          : { etiqueta: 'Daño crítico', destacada: true, alPulsar: () => tirarDanio(a, { critico: true }) },
      ],
    });
    if (!resultado.critico) return;
    // Se deja ver el dado antes de que estalle la pantalla.
    setTimeout(() => setFlash(true), 650);
    actualizarCampo('avances', registrarFlashNegro(hechicero.avances));
    avisar.exito('Triple de dados e ignora resistencias. Entras en La Zona.', { titulo: 'Flash Negro' });
  };

  const atacar = (a) =>
    ataque({
      nombre: a.nombre,
      bono: bonoAtaque(a),
      rangoCritico: zona.rangoCritico,
      extras: [zona.ventaja && { modo: 'ventaja', motivo: 'La Zona' }],
      danio: null,
      alCritico: () => [
        ...(a.alcance === 'cuerpo' && em.disponible ? [{ etiqueta: 'Buscar Flash Negro', destacada: true, alPulsar: () => buscarFlash(a) }] : []),
        ...danios(a, { critico: true }),
      ],
      alAcertar: () => danios(a),
    });

  const guardar = () => {
    const { id, ...datos } = editando;
    if (!datos.nombre.trim()) return avisar.aviso('Ponle nombre al ataque.');
    if (!analizarNotacion(datos.danio)) return avisar.aviso('El daño necesita al menos un dado, por ejemplo 1d8.');
    if (id) actualizarEn('ataques', id, datos);
    else agregarA('ataques', datos);
    return setEditando(null);
  };

  const ataques = [...ataquesDeArmas(hechicero), ...(hechicero.ataques || [])];
  // Un ataque de arma se personaliza guardándolo como uno propio con su nombre.
  const editar = (a) => {
    if (!a.deArma) return setEditando(a);
    const { nombre, caracteristica, competente, danio, alcance, bono } = a;
    return setEditando({ nombre, caracteristica, competente, danio, alcance, bono });
  };
  const cambiar = (campo, valor) => setEditando((a) => ({ ...a, [campo]: valor }));

  return (
    <Placa className="px-4 py-4">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
        <h4 className="font-mincho text-lg font-bold">Ataques</h4>
        {maldito && (
          <div className="flex items-center gap-2 text-sm text-[color:var(--jj-tinta-media)]">
            <Zap className="h-4 w-4 text-maldito-300" />
            Golpe Maldito
            <button type="button" aria-label="Menos EM" className="jj-btn px-2 py-1" disabled={!puntos} onClick={() => setPuntosEM(puntos - 1)}>
              <Minus className="h-3.5 w-3.5" />
            </button>
            <span className="min-w-[4.5rem] text-center font-bold tabular-nums text-[color:var(--jj-tinta)]">
              {puntos ? `+${maldito.notacion(puntos)}` : '0 EM'}
            </span>
            <button type="button" aria-label="Más EM" className="jj-btn px-2 py-1" disabled={puntos >= maldito.maximo} onClick={() => setPuntosEM(puntos + 1)}>
              <Plus className="h-3.5 w-3.5" />
            </button>
          </div>
        )}
      </div>

      {ataques.length === 0 ? (
        <p className="text-sm text-[color:var(--jj-tinta-media)]">Equipa un arma en el arsenal y su ataque saldrá aquí. También puedes añadir tus golpes a mano.</p>
      ) : (
        <ul className="divide-y divide-white/[0.06]">
          {ataques.map((a) => (
            <li key={a.id} className="flex items-center gap-1">
              <button type="button" onClick={() => atacar(a)} className="flex min-w-0 flex-1 items-center gap-3 rounded px-2 py-2.5 text-left transition-colors hover:bg-white/[0.05]">
                <span className="min-w-0 flex-1">
                  <span className="texto-entero block font-semibold">{a.nombre}</span>
                  {a.deArma && (
                    <span className="texto-entero block text-xs text-[color:var(--jj-tinta-media)]">
                      {[a.tipoDanio, ...a.propiedades, !a.competente && 'sin competencia'].filter(Boolean).join(' · ')}
                    </span>
                  )}
                </span>
                <span className="rounded bg-maldito-600/60 px-2 py-0.5 font-bold tabular-nums">{conSigno(bonoAtaque(a))}</span>
                <span className="min-w-[4.5rem] text-right text-sm text-[color:var(--jj-tinta-media)]">{a.danio}</span>
              </button>
              <button type="button" aria-label={`Editar ${a.nombre}`} onClick={() => editar(a)} className="p-2 text-[color:var(--jj-tinta-tenue)] hover:text-maldito-200">
                <Pencil className="h-4 w-4" />
              </button>
              {!a.deArma && (
                <button
                  type="button"
                  aria-label={`Eliminar ${a.nombre}`}
                  onClick={async () => {
                    if (await confirmar({ titulo: `¿Eliminar ${a.nombre}?`, textoConfirmar: 'Eliminar' })) eliminarDe('ataques', a.id);
                  }}
                  className="p-2 text-[color:var(--jj-tinta-tenue)] hover:text-maldicion-300"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              )}
            </li>
          ))}
        </ul>
      )}

      <button type="button" className="jj-btn mt-3" onClick={() => setEditando(VACIO)}>
        <Plus className="h-4 w-4" /> Añadir ataque
      </button>

      <ModalJujutsu
        abierto={Boolean(editando)}
        alCerrar={() => setEditando(null)}
        titulo={editando?.id ? 'Editar ataque' : 'Nuevo ataque'}
        kanji="打撃"
        ancho="max-w-md"
        pie={
          <div className="flex justify-end gap-2">
            <button type="button" className="jj-btn" onClick={() => setEditando(null)}>
              Cancelar
            </button>
            <button type="button" className="jj-btn-primario" onClick={guardar}>
              Guardar
            </button>
          </div>
        }
      >
        {editando && (
          <div className="space-y-4">
            <Campo etiqueta="Nombre">
              <input value={editando.nombre} onChange={(e) => cambiar('nombre', e.target.value)} placeholder="Golpe de palma" className="jj-input" autoFocus />
            </Campo>
            <div className="grid gap-3 min-[380px]:grid-cols-2">
              <Campo etiqueta="Característica">
                <select value={editando.caracteristica} onChange={(e) => cambiar('caracteristica', e.target.value)} className="jj-input">
                  {CARACTERISTICAS.filter((c) => c.clave !== 'em' || em.disponible).map((c) => (
                    <option key={c.clave} value={c.clave}>
                      {c.etiqueta}
                    </option>
                  ))}
                </select>
              </Campo>
              <Campo etiqueta="Alcance">
                <select value={editando.alcance} onChange={(e) => cambiar('alcance', e.target.value)} className="jj-input">
                  <option value="cuerpo">Cuerpo a cuerpo</option>
                  <option value="distancia">A distancia</option>
                </select>
              </Campo>
              <Campo etiqueta="Daño">
                <input value={editando.danio} onChange={(e) => cambiar('danio', e.target.value)} placeholder="1d8" className="jj-input" />
              </Campo>
              <Campo etiqueta="Bono mágico">
                <input type="number" value={editando.bono} onChange={(e) => cambiar('bono', Number(e.target.value) || 0)} className="jj-input" />
              </Campo>
            </div>
            <label className="flex items-center gap-2 text-sm text-[color:var(--jj-tinta-media)]">
              <input type="checkbox" checked={editando.competente} onChange={(e) => cambiar('competente', e.target.checked)} className="h-4 w-4 accent-maldito-400" />
              Sumar el bono de competencia
            </label>
          </div>
        )}
      </ModalJujutsu>

      {flash && <FlashNegro alTerminar={() => setFlash(false)} />}
    </Placa>
  );
}
