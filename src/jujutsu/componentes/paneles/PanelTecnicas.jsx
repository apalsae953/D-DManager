import { Repeat } from 'lucide-react';
import { Placa, Campo } from '../ui.jsx';
import { AVANCES } from '../../../datos/jujutsu/reglas.js';
import { ListaRasgos } from '../taller/ListaRasgos.jsx';
import { TallerTecnica } from '../taller/TallerTecnica.jsx';
import { Turnos } from '../../../components/combate/Turnos.jsx';
import { dadosConNumeros } from '../../motor/propias.js';

// Sección de Técnicas Malditas: la innata, la inversa y las que se hayan aprendido
// aparte.
export function PanelTecnicas({ hechicero, derivado, actualizarCampo, usarRasgo, agregarA, actualizarEn, eliminarDe, soloLectura }) {
  const juego = { hechicero, derivado, actualizarCampo, usarRasgo };
  return (
    <div className="space-y-8">
      {!soloLectura && (hechicero.efectos.length > 0 || hechicero.guardados.length > 0) && (
        <Placa className="ec px-4 py-4">
          <Turnos ficha={hechicero} actualizarCampo={actualizarCampo} formula={(dados) => dadosConNumeros(dados, hechicero, derivado)} soloActivo />
        </Placa>
      )}
      {derivado.energiaMaldita.disponible || hechicero.tecnica_innata ? (
        <TallerTecnica juego={juego} enJuego soloLectura={soloLectura} onCambiar={(tecnica) => actualizarCampo('tecnica_innata', tecnica)} />
      ) : (
        <p className="text-sm text-[color:var(--jj-tinta-media)]">Sin energía maldita no hay técnica innata: su fuerza está en el cuerpo y en las herramientas malditas.</p>
      )}

      <PanelInversa hechicero={hechicero} derivado={derivado} actualizarCampo={actualizarCampo} soloLectura={soloLectura} />

      <ListaRasgos
        titulo="Otras técnicas y mejoras"
        vacio="Aquí van las que no son de tu técnica innata: barreras, cortinas, mejoras que te ha dado quien dirige…"
        boton="Añadir técnica"
        coleccion="tecnicas"
        de="extra"
        juego={juego}
        agregarA={agregarA}
        actualizarEn={actualizarEn}
        eliminarDe={eliminarDe}
        soloLectura={soloLectura}
      />
    </div>
  );
}

function PanelInversa({ hechicero, derivado, actualizarCampo, soloLectura }) {
  const tmi = derivado.tecnicaInversa;
  const puedeUsarla = derivado.energiaMaldita.disponible;

  if (!puedeUsarla && !tmi.desbloqueada) return null;

  return (
    <Placa className="px-4 py-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="jj-etiqueta flex items-center gap-1.5">
            <Repeat className="h-3 w-3 text-inversa-400" /> Técnica Maldita Inversa
          </span>
          <p className="mt-1 text-xs text-[color:var(--jj-tinta-tenue)]">{AVANCES.tecnicaInversa.formulaReserva}</p>
        </div>
        {!soloLectura && (
          <label className="flex items-center gap-2 text-xs text-[color:var(--jj-tinta-media)]">
            <input
              type="checkbox"
              checked={tmi.desbloqueada}
              onChange={(e) => actualizarCampo('tecnica_inversa.desbloqueada', e.target.checked)}
              className="h-4 w-4 accent-[#41d3a5]"
            />
            Desbloqueada
          </label>
        )}
      </div>

      {tmi.desbloqueada && (
        <>
          <div className="mt-3 flex items-baseline justify-between gap-2">
            <span className="jj-etiqueta">Reserva de curación</span>
            <span className="font-mincho text-lg font-bold text-inversa-300">
              {tmi.reserva}
              <span className="ml-1 text-xs font-normal text-[color:var(--jj-tinta-tenue)]">/ {tmi.reservaMaxima} PG</span>
            </span>
          </div>
          <div className="jj-barra mt-1.5" role="img" aria-label={`${tmi.reserva} de ${tmi.reservaMaxima} puntos de curación`}>
            <div
              className="jj-barra-relleno"
              style={{
                width: `${tmi.reservaMaxima ? (tmi.reserva / tmi.reservaMaxima) * 100 : 0}%`,
                background: 'linear-gradient(90deg, #128063, #41d3a5 70%, #7ee7c7)',
                boxShadow: '0 0 14px -3px rgba(65,211,165,0.8)',
              }}
            />
          </div>

          {!soloLectura && (
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <label className="jj-etiqueta">Reserva actual</label>
              <input
                type="number"
                min="0"
                max={tmi.reservaMaxima}
                value={tmi.reserva}
                onChange={(e) => actualizarCampo('tecnica_inversa.reserva', Number(e.target.value) || 0)}
                className="jj-input w-28 py-1 text-sm"
              />
              <button
                type="button"
                className="jj-btn px-2 py-1 text-xs"
                onClick={() => actualizarCampo('tecnica_inversa.reserva', null)}
              >
                Rellenar (descanso largo)
              </button>
            </div>
          )}

          <p className="mt-3 text-xs leading-relaxed text-[color:var(--jj-tinta-media)]">
            {AVANCES.tecnicaInversa.texto}
          </p>

          <Campo etiqueta="Reversión de tu técnica" className="mt-4">
            <textarea
              rows={3}
              value={hechicero.tecnica_inversa.reversion || ''}
              onChange={(e) => actualizarCampo('tecnica_inversa.reversion', e.target.value)}
              disabled={soloLectura}
              placeholder="Antigravity System → Gravity System…"
              className="jj-input resize-y"
            />
          </Campo>
        </>
      )}
    </Placa>
  );
}
