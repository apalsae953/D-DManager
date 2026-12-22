import { HABILIDADES_INFO, NOMBRE_CARACTERISTICA } from '../../datos/datosCreacion.js';
import { useTiradasFicha } from '../../hooks/useTiradasFicha.js';

const ORDEN_CARACTERISTICAS = ['fue', 'des', 'con', 'int', 'sab', 'car'];

function formatoBono(valor) {
  return valor >= 0 ? `+${valor}` : `${valor}`;
}

export function PanelHabilidades({ personaje, derivado, actualizarCampo }) {
  const { prueba, salvacion } = useTiradasFicha(personaje);
  const competencias = personaje.competencias_habilidad || { competente: [], pericia: [] };

  const alternarCompetencia = (clave, lista) => {
    const competenteSet = new Set(competencias.competente || []);
    const periciaSet = new Set(competencias.pericia || []);

    if (lista === 'competente') {
      if (competenteSet.has(clave)) {
        competenteSet.delete(clave);
        periciaSet.delete(clave); // Si se quita competencia, también se quita pericia
      } else {
        competenteSet.add(clave);
      }
    } else if (lista === 'pericia') {
      if (periciaSet.has(clave)) {
        periciaSet.delete(clave);
      } else {
        competenteSet.add(clave); // Pericia requiere ser competente
        periciaSet.add(clave);
      }
    }

    actualizarCampo('competencias_habilidad', {
      competente: Array.from(competenteSet),
      pericia: Array.from(periciaSet)
    });
  };

  const alternarSalvacion = (caracteristica) => {
    const conjunto = new Set(personaje.competencias_salvacion || []);
    if (conjunto.has(caracteristica)) conjunto.delete(caracteristica);
    else conjunto.add(caracteristica);
    actualizarCampo('competencias_salvacion', Array.from(conjunto));
  };

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Puntuaciones de Característica */}
      <div>
        <h2 className="text-xl sm:text-2xl font-cinzel text-sangre-100 border-b-2 border-sangre-800/50 pb-2 mb-4">Puntuaciones de Característica</h2>
        
        <div className="bg-dndoscuro-400/50 rounded-lg overflow-hidden border border-white/5">
          <div className="grid grid-cols-[2.6rem_1fr_2.6rem_3rem] items-center gap-1 border-b border-white/10 bg-dndoscuro-300 p-2 text-center text-[10px] font-bold uppercase leading-tight tracking-wider text-stone-400 sm:grid-cols-[1fr_3fr_1.5fr_1.5fr] sm:text-xs">
            <div>Valor</div>
            <div className="pl-2 text-left">
              Característica<span className="hidden sm:inline"> (✔ Salvación)</span>
            </div>
            <div>Mod</div>
            <div>
              Salv<span className="hidden sm:inline">ación</span>
            </div>
          </div>
          
          <div className="divide-y divide-white/5">
            {ORDEN_CARACTERISTICAS.map((car) => {
              const objCar = personaje.caracteristicas[car] || {};
              const valor = objCar.anulacion?.activada ? objCar.anulacion.valor : objCar.base;
              const mod = derivado.modificadoresCaracteristicas[car];
              const bonoSalvacion = derivado.salvaciones[car];
              const esCompetenteSalvacion = (personaje.competencias_salvacion || []).includes(car);

              return (
                <div key={car} className="group grid grid-cols-[2.6rem_1fr_2.6rem_3rem] items-center gap-1 p-2 text-sm transition-colors hover:bg-white/5 sm:grid-cols-[1fr_3fr_1.5fr_1.5fr]">
                  <div className="text-center font-bold text-stone-200 bg-white/5 py-1 rounded">{valor}</div>
                  
                  <label className="flex min-w-0 cursor-pointer select-none items-center gap-1.5 text-left min-[360px]:gap-2 min-[360px]:pl-2 font-bold text-stone-300">
                    <input 
                      type="checkbox" 
                      title="Competencia en Tirada de Salvación"
                      checked={esCompetenteSalvacion} 
                      onChange={() => alternarSalvacion(car)} 
                      className="accent-sangre-600 w-4 h-4 shrink-0 cursor-pointer rounded" 
                    />
                    <span className="texto-entero text-[13px] min-[360px]:text-sm">{NOMBRE_CARACTERISTICA[car]}</span>
                  </label>
                  
                  <button type="button" onClick={() => prueba(`Prueba de ${NOMBRE_CARACTERISTICA[car]}`, mod)} className="tirable text-center font-mono text-stone-300" title={`Tirar prueba de ${NOMBRE_CARACTERISTICA[car]}`}>
                    {formatoBono(mod)}
                  </button>
                  <button
                    type="button"
                    onClick={() => salvacion(`Salvación de ${NOMBRE_CARACTERISTICA[car]}`, bonoSalvacion, car)}
                    title={`Tirar salvación de ${NOMBRE_CARACTERISTICA[car]}`}
                    className={`tirable text-center font-mono font-bold ${esCompetenteSalvacion ? 'text-sangre-300' : 'text-stone-300'}`}
                  >
                    {formatoBono(bonoSalvacion)}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Habilidades */}
      <div>
        <h2 className="text-xl sm:text-2xl font-cinzel text-sangre-100 border-b-2 border-sangre-800/50 pb-2 mb-4">Habilidades</h2>
        
        <div className="bg-dndoscuro-400/50 rounded-lg overflow-hidden border border-white/5">
          <div className="grid grid-cols-[3rem_1fr] gap-1 p-2 border-b sm:grid-cols-[1.5fr_4fr] border-white/10 text-[10px] sm:text-xs font-bold text-stone-400 uppercase text-center tracking-wider bg-dndoscuro-300">
            <div>Bono</div>
            <div className="text-left pl-2">Habilidad (C: competente, P: pericia)</div>
          </div>
          
          <div className="divide-y divide-white/5">
            {HABILIDADES_INFO.map((hab) => {
              const bono = derivado.habilidades[hab.clave];
              const esCompetente = (competencias.competente || []).includes(hab.clave);
              const tienePericia = esCompetente && (competencias.pericia || []).includes(hab.clave);

              return (
                <div key={hab.clave} className="grid grid-cols-[3rem_1fr] gap-1 p-2 items-center text-sm sm:grid-cols-[1.5fr_4fr] hover:bg-white/5 transition-colors group">
                  <button
                    type="button"
                    onClick={() => prueba(hab.nombre, bono)}
                    title={`Tirar ${hab.nombre}`}
                    className={`tirable rounded bg-white/5 py-1 text-center font-mono font-bold ${tienePericia ? 'text-indigo-300' : esCompetente ? 'text-sangre-300' : 'text-stone-200'}`}
                  >
                    {formatoBono(bono)}
                  </button>
                  
                  <div className="text-left pl-2 flex items-center gap-2">
                    <div className="flex items-center gap-1.5 shrink-0">
                      <label className="flex items-center gap-1 cursor-pointer" title="Competente (*)">
                        <input
                          type="checkbox"
                          checked={esCompetente}
                          onChange={() => alternarCompetencia(hab.clave, 'competente')}
                          className="accent-sangre-600 w-3.5 h-3.5 cursor-pointer rounded"
                        />
                        <span className="text-[10px] font-bold text-stone-500">C</span>
                      </label>

                      <label className="flex items-center gap-1 cursor-pointer" title="Pericia (**)">
                        <input
                          type="checkbox"
                          disabled={!esCompetente}
                          checked={tienePericia}
                          onChange={() => alternarCompetencia(hab.clave, 'pericia')}
                          className="accent-indigo-600 w-3.5 h-3.5 cursor-pointer disabled:opacity-20 rounded"
                        />
                        <span className="text-[10px] font-bold text-stone-500">P</span>
                      </label>
                    </div>
                    
                    <span className={`font-bold transition-colors ${tienePericia ? 'text-indigo-300' : esCompetente ? 'text-sangre-300' : 'text-stone-300'}`}>
                      {hab.nombre} <span className="text-xs font-normal text-stone-500">({hab.caracteristica.toUpperCase()})</span>
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
