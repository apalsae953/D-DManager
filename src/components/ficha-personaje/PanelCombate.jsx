import { Sparkles } from 'lucide-react';
import { EstadoCombate } from '../combate/EstadoCombate.jsx';
import { useTiradasFicha } from '../../hooks/useTiradasFicha.js';
import { analizarNotacion } from '../../motor/dados.js';

const conSigno = (valor) => (valor >= 0 ? `+${valor}` : `${valor}`);

export function PanelCombate({ personaje, derivado, actualizarCampo }) {
  const { claseArmadura, bonoCompetencia, percepcionPasiva, modificadorIniciativa } = derivado;
  const { prueba, ataque } = useTiradasFicha(personaje);

  const velocidad = personaje.velocidad || 30;
  const inspiracion = Number(personaje.inspiracion) || 0;

  const equipo = personaje.equipo || [];
  const esArma = (item) => item.tipo && item.tipo.toLowerCase().includes('arma') && !item.tipo.toLowerCase().includes('armadura');
  const armasEquipadas = equipo.filter(item => item.equipado && esArma(item));
  const armasDesequipadas = equipo.filter(item => !item.equipado && esArma(item));
  const municion = equipo.filter(item => item.tipo && (item.tipo.toLowerCase().includes('munici') || item.subtipo?.toLowerCase().includes('munici')));

  // Característica que usa cada arma: sutil elige la mejor, a distancia va con
  // Destreza y el resto con Fuerza. El daño solo se muestra si hay dado.
  const datosArma = (arma) => {
    const { fue, des } = derivado.modificadoresCaracteristicas;
    const props = (arma.propiedades || '').toLowerCase();
    const sub = (arma.subtipo || '').toLowerCase();
    const aDistancia = sub.includes('distancia') || props.includes('munición');
    const mod = props.includes('sutil') ? Math.max(fue, des) : aDistancia ? des : fue;
    const dado = arma.daño?.match(/\d*d\d+/i)?.[0];
    const tipo = arma.daño?.replace(/\d*d\d+/i, '').trim();
    return {
      bono: mod + bonoCompetencia.valor,
      danio: dado ? `${dado}${mod ? conSigno(mod) : ''}` : null,
      tipo,
    };
  };

  const filaArma = (arma) => {
    const { bono, danio, tipo } = datosArma(arma);
    return (
      <button
        key={arma.id_instancia}
        type="button"
        onClick={() => ataque({ nombre: arma.nombre, bono, danio: analizarNotacion(danio) ? danio : null })}
        className="grid w-full grid-cols-[minmax(0,1fr)_auto_auto] items-center gap-3 px-3 py-2.5 text-left transition-colors hover:bg-white/5"
      >
        <span className="break-words font-bold leading-snug text-stone-100">{arma.nombre}</span>
        <span className="min-w-[2.6rem] rounded bg-sangre-700/70 px-2 py-1 text-center font-bold tabular-nums text-white">{conSigno(bono)}</span>
        <span className="text-right text-sm text-stone-300 sm:min-w-[6.5rem]">
          {danio || '—'} <span className="text-stone-500">{tipo}</span>
        </span>
      </button>
    );
  };

  return (
    <div className="space-y-6 animate-fade-in">
      
      <EstadoCombate
        ficha={personaje}
        derivado={derivado}
        actualizarCampo={actualizarCampo}
        modCon={derivado.modificadoresCaracteristicas.con}
        salvacionCon={derivado.salvaciones.con}
      />

      <div>
        <h2 className="mb-3 border-b border-white/10 pb-2 font-cinzel text-xl text-sangre-100">Estadísticas</h2>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          <CajaStat titulo="Clase de Armadura" valor={claseArmadura.valor} />
          <CajaStat titulo="Iniciativa" valor={conSigno(modificadorIniciativa)} alPulsar={() => prueba('Iniciativa', modificadorIniciativa)} />
          <CajaStat titulo="Velocidad" valor={`${velocidad} pies`} />
          <CajaStat titulo="Percepción Pasiva" valor={percepcionPasiva.valor} />
          <CajaStat titulo="Competencia" valor={`+${bonoCompetencia.valor}`} />
          <CajaStat
            titulo="Inspiración"
            valor={<Sparkles className={`h-6 w-6 ${inspiracion ? 'fill-amber-400 text-amber-400' : 'text-stone-600'}`} />}
            presionada={inspiracion > 0}
            alPulsar={() => actualizarCampo('inspiracion', inspiracion ? 0 : 1)}
          />
        </div>
      </div>

      <div>
        <h2 className="mb-3 border-b border-white/10 pb-2 font-cinzel text-xl text-sangre-100">Ataques</h2>
        <div className="mb-6 divide-y divide-white/5 overflow-hidden rounded-lg border border-white/10 bg-dndoscuro-400/50">
          {armasEquipadas.length > 0 ? (
            armasEquipadas.map(filaArma)
          ) : (
            <p className="p-4 text-sm text-stone-400">Equipa un arma en el inventario para atacar desde aquí.</p>
          )}
        </div>

        {armasDesequipadas.length > 0 && (
          <>
            <h3 className="mb-2 font-cinzel text-base text-stone-300">Sin equipar</h3>
            <div className="mb-6 divide-y divide-white/5 overflow-hidden rounded-lg border border-white/5 opacity-70">{armasDesequipadas.map(filaArma)}</div>
          </>
        )}

        {/* AMMUNITION */}
        <h3 className="mb-2 font-cinzel text-base text-stone-300">Munición</h3>
        <div className="flex flex-wrap gap-2">
          {municion.length > 0 ? municion.map((mun) => (
            <div key={mun.id_instancia} className="bg-dndoscuro-400/50 border border-white/10 rounded-lg p-2 text-center min-w-[100px]">
              <div className="text-[10px] text-stone-500 uppercase tracking-wider mb-1 texto-entero max-w-[120px]">{mun.nombre}</div>
              <div className="text-xl font-bold text-stone-200 bg-white/5 rounded py-1">{mun.cantidad || 1}</div>
            </div>
          )) : (
            <p className="text-sm text-stone-500">No llevas munición.</p>
          )}
        </div>
      </div>
    </div>
  );
}

// Con `alPulsar` la caja entera es un botón: tira el dado o cambia de estado.
function CajaStat({ titulo, valor, alPulsar, presionada }) {
  const Etiqueta = alPulsar ? 'button' : 'div';
  return (
    <Etiqueta
      {...(alPulsar ? { type: 'button', onClick: alPulsar, 'aria-pressed': presionada } : {})}
      className={`flex flex-col overflow-hidden rounded-md border border-white/10 bg-dndoscuro-400/30 ${alPulsar ? 'transition-colors hover:border-sangre-500/70' : ''}`}
    >
      <span className="flex min-h-[2.4rem] w-full items-center justify-center bg-dndoscuro-400/60 px-1.5 py-1 text-center text-xs font-semibold leading-tight text-stone-400 sm:min-h-[1.9rem]">
        {titulo}
      </span>
      <span className="flex w-full flex-1 items-center justify-center bg-white/5 p-2 text-lg font-bold text-stone-100 sm:text-xl">{valor}</span>
    </Etiqueta>
  );
}
