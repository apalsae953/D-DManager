import { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Swords, BookOpen, Dices, ChevronLeft, Shield, Package, AlignLeft, RefreshCw, CheckCircle2, Scroll } from 'lucide-react';
import { EmblemaClase, nombreClase, nombreRaza } from '../comunes/EmblemaClase.jsx';
import { useFichaPersonaje } from '../../hooks/useFichaPersonaje.js';
import { useGuardadoAutomatico } from '../../hooks/useGuardadoAutomatico.js';
import { useFichaAlDia } from '../../hooks/useFichaAlDia.js';
import { PanelDatosGenerales } from './PanelDatosGenerales.jsx';
import { PanelCombate } from './PanelCombate.jsx';

import { PanelConjuros } from './PanelConjuros.jsx';
import { PanelHabilidades } from './PanelHabilidades.jsx';
import { PanelInventario } from './PanelInventario.jsx';
import { PanelRasgos } from './PanelRasgos.jsx';
import { MiniBarraXP } from './MiniBarraXP.jsx';
import { FotoRetrato } from '../comunes/FotoRetrato.jsx';
import { VentanaRetrato } from '../comunes/VentanaRetrato.jsx';
import { claveDe, obtenerDadoGolpe } from '../../motor/index.js';
import { useDatosPersonalizados } from '../../hooks/useDatosPersonalizados.js';
import { useRetrato } from '../../contexto/ContextoAjustes.jsx';
import { atributosDe } from '../../dominio/aspecto.js';
import { EfectoVida } from '../ficha/EfectoVida.jsx';
import { FondoFicha } from '../ficha/FondoFicha.jsx';
import { OpcionesFicha } from '../ficha/OpcionesFicha.jsx';

const PESTANIAS = [
  { clave: 'combate', etiqueta: 'Combate', Icono: Swords },
  { clave: 'atributos', etiqueta: 'Atributos', Icono: Shield },
  { clave: 'inventario', etiqueta: 'Inventario', Icono: Package },
  { clave: 'conjuros', etiqueta: 'Conjuros', Icono: BookOpen },
  { clave: 'rasgos', etiqueta: 'Rasgos', Icono: AlignLeft },
  { clave: 'notas', etiqueta: 'Diario', Icono: Scroll },
];

export function FichaPersonaje({ personajeInicial, onGuardar, onVolver, onDuplicar, modoLectura = false }) {
  const verRetrato = useRetrato();
  const { personaje, setPersonaje, derivado, actualizarCampo, alternarAnulacion, subirNivel } = useFichaPersonaje(personajeInicial);
  const { clases } = useDatosPersonalizados();
  const [pestaniaActiva, setPestaniaActiva] = useState('combate');
  const [modalFotoAbierto, setModalFotoAbierto] = useState(false);
  const estadoGuardado = useGuardadoAutomatico(personaje, onGuardar, { espera: 500, activo: !modoLectura, base: personajeInicial });
  useFichaAlDia(personajeInicial, setPersonaje, { soloLectura: modoLectura, estadoGuardado });
  const [entradaNivel, setEntradaNivel] = useState(null);
  const [mostrarModalSubclase, setMostrarModalSubclase] = useState(false);

  // Callbacks protegidos para modo lectura
  const handleActualizarCampo = modoLectura ? () => {} : actualizarCampo;
  const handleAlternarAnulacion = modoLectura ? () => {} : alternarAnulacion;
  const handleSubirNivel = modoLectura ? () => {} : subirNivel;

  const modoSubida = personaje.puntos_vida.modo_subida;
  const claseNormalizada = claveDe(personaje.clase);
  const dadoGolpe = obtenerDadoGolpe(claseNormalizada, personaje.dado_golpe_personalizado);
  const claseSeleccionada = clases.find((c) => claveDe(c.clave) === claseNormalizada);

  const pestaniasVisibles = PESTANIAS.filter(p => !modoLectura || p.clave !== 'notas');

  const confirmarSubidaNivel = () => {
    handleSubirNivel(personaje.nivel + 1, {
      modo: modoSubida,
      valor_tirada: modoSubida === 'tirada' ? entradaNivel.valor : undefined,
      valor_manual: modoSubida === 'manual' ? entradaNivel.valor : undefined,
    });
    setEntradaNivel(null);
  };

  // Efecto para abrir el modal de subclase
  useEffect(() => {
    if (modoLectura) return;
    if (claseSeleccionada && personaje.nivel >= claseSeleccionada.nivelSubclase && !personaje.subclase) {
      setMostrarModalSubclase(true);
    }
  }, [personaje.nivel, personaje.subclase, claseSeleccionada, modoLectura]);

  const elegirSubclaseModal = (sub) => {
    actualizarCampo('subclase', sub.toLowerCase());
    if (!personaje.subclase_original) {
      actualizarCampo('subclase_original', sub.toLowerCase());
    }
    setMostrarModalSubclase(false);
  };

  const opciones = <OpcionesFicha ficha={personaje} historial={personajeInicial?.historial} onCambiar={modoLectura ? null : (aspecto) => actualizarCampo('aspecto', aspecto)} onDuplicar={modoLectura ? null : onDuplicar} />;

  return (
    <>
    <FondoFicha ficha={personaje} />
    <EfectoVida valor={derivado.puntosVida.actual} maximo={derivado.puntosVida.maximo} de={personaje.id} />
    <div className="ff-sobre animate-fade-in mx-auto flex h-full max-w-5xl flex-col p-3 sm:p-6" {...atributosDe(personaje)}>
      {/* Permitimos clics en la cabecera para poder volver y cambiar pestañas */}
      <header className="mb-4 animate-fade-in sm:mb-6">
        <div className="flex items-start gap-3 sm:items-center sm:gap-4">
          <button 
            onClick={onVolver}
            className="flex shrink-0 items-center justify-center rounded-full bg-dndoscuro-400 p-2 text-stone-400 transition-colors hover:bg-white/10 hover:text-white"
            title="Volver"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          
          {/* Avatar con clic para abrir modal ampliado */}
          <button
            type="button"
            onClick={() => setModalFotoAbierto(true)}
            aria-label={modoLectura ? 'Ver el retrato' : 'Ver o cambiar el retrato'}
            className="con-marco group relative h-14 w-14 shrink-0 cursor-pointer overflow-hidden rounded-full border-2 border-sangre-600 shadow-neon transition-transform hover:scale-105 sm:h-16 sm:w-16"
          >
            {verRetrato(personaje.avatar) ? (
              <FotoRetrato de={personaje} />
            ) : (
              <EmblemaClase clase={personaje.clase} tamano="h-1/2 w-1/2" />
            )}
            <div className="sin-tactil absolute inset-0 flex items-center justify-center bg-black/50 opacity-0 transition-opacity group-hover:opacity-100">
              <span className="text-[10px] text-white font-bold">Ver</span>
            </div>
          </button>

          <div className="min-w-0 flex-1">
            <h1 className="flex flex-wrap items-center gap-x-3 gap-y-1 font-cinzel text-xl [overflow-wrap:anywhere] font-bold leading-tight text-sangre-100 drop-shadow-md sm:text-3xl">
              {personaje.nombre || 'Héroe Anónimo'}
              {modoLectura && <span className="text-xs bg-indigo-900/50 text-indigo-300 px-2 py-1 rounded font-sans uppercase tracking-widest border border-indigo-500/30">Modo DM</span>}
            </h1>
            <p className="mt-0.5 font-serif text-xs text-stone-300 sm:text-sm">
              {nombreRaza(personaje.raza) || 'Sin raza'} {nombreClase(personaje.clase) || 'sin clase'}, nivel {personaje.nivel}
            </p>
          </div>
          {modoLectura && opciones}
        </div>
        {!modoLectura && (
          <div className="mt-3 flex flex-col gap-2.5 sm:mt-4 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
            <div className="flex items-center gap-3">
              {estadoGuardado === 'guardando' ? (
                <span className="flex items-center gap-1.5 text-xs font-bold text-sangre-400">
                  <RefreshCw className="h-4 w-4 animate-spin" /> Guardando…
                </span>
              ) : (
                <span className="flex items-center gap-1.5 text-xs font-bold text-emerald-500">
                  <CheckCircle2 className="h-4 w-4" /> Guardado
                </span>
              )}
              {opciones}
            </div>

            <MiniBarraXP
              personaje={personaje}
              actualizarCampo={handleActualizarCampo}
              subirNivel={handleSubirNivel}
              modoSubida={modoSubida}
              setEntradaNivel={setEntradaNivel}
              soloLectura={modoLectura}
            />
          </div>
        )}
      </header>

      <nav className="glass-panel mb-4 grid grid-cols-3 gap-1.5 p-2 sm:mb-6 md:grid-cols-6 lg:flex lg:flex-wrap lg:gap-2">
        {pestaniasVisibles.map(({ clave, etiqueta, Icono }) => (
          <button
            key={clave}
            onClick={() => setPestaniaActiva(clave)}
            className={`flex shrink-0 items-center justify-center gap-1.5 rounded-lg px-2 py-2.5 font-cinzel text-xs font-semibold transition-all lg:justify-start lg:gap-2 lg:px-4 lg:py-2 lg:text-sm ${
              pestaniaActiva === clave ? 'bg-sangre-700 text-white shadow-md' : 'text-stone-400 hover:bg-white/10 hover:text-stone-200'
            }`}
          >
            <Icono className="hidden h-4 w-4 min-[360px]:block" /> {etiqueta}
          </button>
        ))}
      </nav>

      <main className={`glass-panel relative flex min-h-[500px] flex-1 flex-col overflow-hidden p-3 shadow-inner sm:p-6 ${modoLectura ? 'pointer-events-none' : ''}`}>
        {pestaniaActiva === 'combate' && (
          <div className="animate-fade-in relative z-10 flex flex-col gap-6">
            <PanelCombate personaje={personaje} derivado={derivado} actualizarCampo={handleActualizarCampo} />
            <div className="my-2 h-px w-full bg-white/10"></div>
            <PanelDatosGenerales personaje={personaje} actualizarCampo={handleActualizarCampo} soloLectura={modoLectura} />
          </div>
        )}
        {pestaniaActiva === 'atributos' && (
          <div className="animate-fade-in relative z-10">
            <PanelHabilidades personaje={personaje} derivado={derivado} actualizarCampo={handleActualizarCampo} alternarAnulacion={handleAlternarAnulacion} />
          </div>
        )}
        {pestaniaActiva === 'inventario' && (
          <div className="animate-fade-in relative z-10 flex-1 flex flex-col">
            <PanelInventario personaje={personaje} actualizarCampo={handleActualizarCampo} />
          </div>
        )}
        {pestaniaActiva === 'conjuros' && (
          <div className="animate-fade-in relative z-10">
            <PanelConjuros personaje={personaje} derivado={derivado} alternarAnulacion={handleAlternarAnulacion} actualizarCampo={handleActualizarCampo} />
          </div>
        )}
        {pestaniaActiva === 'rasgos' && (
          <div className="animate-fade-in relative z-10 flex-1 flex flex-col">
            <PanelRasgos personaje={personaje} actualizarCampo={handleActualizarCampo} subirNivel={handleSubirNivel} />
          </div>
        )}
        {pestaniaActiva === 'notas' && (
          <div className="animate-fade-in relative z-10 w-full overflow-y-auto pr-2 pb-10">
            <textarea
              value={personaje.notas || ''}
              onChange={(e) => {
                handleActualizarCampo('notas', e.target.value);
                e.target.style.height = 'auto';
                e.target.style.height = (e.target.scrollHeight + 2) + 'px';
              }}
              ref={(el) => {
                if (el) {
                  el.style.height = 'auto';
                  el.style.height = (el.scrollHeight + 2) + 'px';
                }
              }}
              placeholder="Apunta aquí tus misiones, pistas, nombres de PNJs y todo lo que necesites recordar..."
              className="w-full bg-dndoscuro-400/50 text-stone-200 border border-white/10 rounded-lg p-4 resize-none focus:outline-none focus:border-sangre-500/50 transition-colors overflow-hidden min-h-[400px] break-words"
            />
          </div>
        )}
        {/* Decoración de fondo */}
        <div className="absolute top-0 right-0 -mr-20 -mt-20 opacity-5 pointer-events-none z-0">
          <Shield className="w-96 h-96" />
        </div>
      </main>

      {entradaNivel && createPortal(
        <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-fade-in text-stone-200">
          <div className="w-full max-w-sm rounded-2xl border border-amber-500/50 bg-dndoscuro-900 p-6 shadow-2xl animate-scale-in">
            <div className="mb-4 text-center">
              <h2 className="font-cinzel text-xl font-bold text-amber-400 drop-shadow">
                ¡Sube a Nivel {personaje.nivel + 1}!
              </h2>
              <p className="mt-2 text-sm text-stone-300">
                Modo de puntos de vida: <strong className="text-amber-400 capitalize">{modoSubida}</strong>
              </p>
            </div>
            
            <div className="flex flex-col items-center gap-4">
              <div className="flex w-full items-center justify-center gap-2">
                <input
                  type="number"
                  value={entradaNivel.valor}
                  onChange={(evento) => setEntradaNivel({ valor: Number(evento.target.value) })}
                  className="w-24 rounded-lg border border-amber-500/30 bg-dndoscuro-950 px-3 py-2 text-center text-xl font-bold text-amber-100"
                />
                {modoSubida === 'tirada' && (
                  <button
                    onClick={() => setEntradaNivel({ valor: 1 + Math.floor(Math.random() * dadoGolpe) })}
                    className="flex items-center gap-2 rounded-lg border border-amber-500 bg-amber-900/30 px-3 py-2 text-sm font-bold text-amber-400 transition-colors hover:bg-amber-500 hover:text-dndoscuro-900"
                  >
                    <Dices className="h-5 w-5" /> Tirar 1d{dadoGolpe}
                  </button>
                )}
              </div>

              <div className="mt-2 flex w-full gap-2">
                <button 
                  onClick={() => setEntradaNivel(null)} 
                  className="flex-1 rounded-lg border border-white/10 bg-white/5 py-2 text-sm font-bold text-stone-400 hover:bg-white/10 hover:text-white transition-colors"
                >
                  Cancelar
                </button>
                <button 
                  onClick={confirmarSubidaNivel} 
                  className="flex-1 rounded-lg bg-amber-600 py-2 text-sm font-bold text-white shadow-lg shadow-amber-900/50 hover:bg-amber-500 transition-colors"
                >
                  Confirmar
                </button>
              </div>
            </div>
          </div>
        </div>,
        document.body
      )}

      {/* Modal emergente para elegir Subclase */}
      {mostrarModalSubclase && claseSeleccionada?.subclases && createPortal(
        <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-fade-in text-stone-200">
          <div className="w-full max-w-md rounded-2xl border border-sangre-600/60 bg-dndoscuro-900 p-6 shadow-2xl animate-scale-in">
            <div className="mb-6 text-center">
              <h2 className="font-cinzel text-2xl font-bold text-sangre-100 drop-shadow">
                ¡Nivel de Especialización Alcanzado!
              </h2>
              <p className="mt-2 text-sm text-stone-300">
                Tu {claseSeleccionada.nombre} ha alcanzado el nivel necesario para elegir su {claseSeleccionada.nombreSubclase}. Selecciona tu camino:
              </p>
            </div>
            
            <div className="flex flex-col gap-3">
              {claseSeleccionada.subclases.map((sub) => (
                <button
                  key={sub}
                  onClick={() => elegirSubclaseModal(sub)}
                  className="rounded-xl border border-white/10 bg-dndoscuro-950/70 p-3.5 text-left font-bold text-stone-200 transition-all hover:border-sangre-500 hover:bg-sangre-950/40 hover:text-white"
                >
                  {sub}
                </button>
              ))}
            </div>

            <div className="mt-6 flex justify-end">
              <button 
                onClick={() => setMostrarModalSubclase(false)} 
                className="text-xs text-stone-400 hover:text-stone-200 underline"
              >
                Elegir más tarde
              </button>
            </div>
          </div>
        </div>,
        document.body
      )}

      {modalFotoAbierto && (
        <VentanaRetrato
          ficha={personaje}
          onCambiar={modoLectura ? null : (cambios) => Object.entries(cambios).forEach(([campo, valor]) => actualizarCampo(campo, valor))}
          onCerrar={() => setModalFotoAbierto(false)}
        />
      )}
    </div>
    </>
  );
}
