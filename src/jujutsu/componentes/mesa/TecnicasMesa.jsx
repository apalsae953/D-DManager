import { useState } from 'react';
import { Check, Download, Eye, MessageSquareWarning, Send, Undo2 } from 'lucide-react';
import { useAvisos } from '../../../contexto/ContextoAvisos.jsx';
import { descargarJson } from '../../../dominio/copiaFicha.js';
import { ModalJujutsu } from '../ui.jsx';
import { normalizarHechicero } from '../../hooks/useFichaHechicero.js';
import { recalcularHechicero } from '../../motor/hechicero.js';
import { prepararTecnica } from '../../motor/propias.js';
import { ESTADOS_TECNICA, claveDeTecnica, porRevisar, tecnicaDeFicha } from '../../motor/tecnicaCompartida.js';
import { TallerTecnica } from '../taller/TallerTecnica.jsx';
import '../../../estilos/taller.css';

const nombreDe = (tecnica) => tecnica.nombre || 'Técnica sin nombre';

// Las técnicas propias que se comparten en la campaña. Quien juega decide si enseña
// la suya; quien dirige la aprueba o pide cambios. Que no esté aprobada no impide
// usarla: es para ponerse de acuerdo.
export function TecnicasMesa({ mesa, mias = [], fichas, onGuardar }) {
  const { avisar } = useAvisos();
  const [viendoId, setViendoId] = useState(null);
  const [pidiendo, setPidiendo] = useState(null); // { id, nota } mientras se escribe qué cambiar

  const compartidas = [...mias, ...fichas].map((f) => tecnicaDeFicha(f, mesa.tecnicas)).filter(Boolean);
  const sinCompartir = mias.filter((f) => f.tecnica_innata?.propia && !f.tecnica_compartida);
  const viendo = compartidas.find((t) => t.ficha.id === viendoId);
  const esMia = (id) => mias.some((f) => f.id === id);

  const contestar = async (t, estado, nota = '') => {
    const hecho = await mesa.guardar(claveDeTecnica(t.ficha.id), { titulo: nombreDe(t.tecnica), texto: nota, valor: { estado, huella: t.huella } });
    if (!hecho) return;
    setPidiendo(null);
    avisar.exito(estado === 'aprobada' ? 'Toda la mesa verá que está aprobada.' : 'Le llegará lo que has escrito.', { titulo: nombreDe(t.tecnica) });
  };

  if (!compartidas.length && !sinCompartir.length && !mesa.dirijo) return null;

  return (
    <section className="cp-caja">
      <h2>Técnicas de la mesa</h2>
      {!compartidas.length && !sinCompartir.length && <p className="cp-vacio">Cuando alguien comparta la técnica que se ha inventado, la verás aquí y podrás aprobarla o pedir cambios.</p>}

      {sinCompartir.map((f) => (
        <div key={f.id} className="tl-compartir">
          <p>
            <b>{nombreDe(f.tecnica_innata)}</b>, de {f.nombre || 'tu hechicero'}, solo la ves tú y quien dirige. Compártela para que la vea el grupo y te la aprueben.
          </p>
          <button type="button" className="pz-btn es-fuerte" onClick={() => onGuardar({ ...f, tecnica_compartida: true })}>
            <Send aria-hidden="true" /> Compartirla
          </button>
        </div>
      ))}

      {compartidas.length > 0 && (
        <ul className="cp-notas">
          {compartidas.map((t) => (
            <li key={t.ficha.id}>
              <div className="tl-compartida">
                <b>{nombreDe(t.tecnica)}</b>
                <small>De {t.ficha.nombre || 'un hechicero sin nombre'}</small>
                <span data-estado={t.estado}>{ESTADOS_TECNICA[t.estado]}</span>
              </div>
              {t.nota && t.estado !== 'aprobada' && <p className="cp-texto">«{t.nota}»</p>}
              {pidiendo?.id === t.ficha.id ? (
                <form
                  className="cp-form"
                  onSubmit={(e) => {
                    e.preventDefault();
                    contestar(t, 'cambios', pidiendo.nota.trim());
                  }}
                >
                  <textarea className="pz-campo" rows={3} maxLength={1000} autoFocus value={pidiendo.nota} onChange={(e) => setPidiendo({ ...pidiendo, nota: e.target.value })} placeholder="Qué habría que cambiar" aria-label={`Qué habría que cambiar en ${nombreDe(t.tecnica)}`} />
                  <div className="cp-botones">
                    <button type="button" className="pz-btn" onClick={() => setPidiendo(null)}>
                      Cancelar
                    </button>
                    <button type="submit" className="pz-btn es-fuerte" disabled={!pidiendo.nota.trim()}>
                      Enviar
                    </button>
                  </div>
                </form>
              ) : (
                <div className="cp-botones">
                  <button type="button" className="pz-btn" onClick={() => setViendoId(t.ficha.id)}>
                    <Eye aria-hidden="true" /> Verla
                  </button>
                  <button type="button" className="pz-btn" onClick={() => descargarJson(prepararTecnica(t.tecnica), `Técnica ${nombreDe(t.tecnica)}`)}>
                    <Download aria-hidden="true" /> Guardar una copia
                  </button>
                  {esMia(t.ficha.id) && !mesa.dirijo && (
                    <button type="button" className="pz-btn" onClick={() => onGuardar({ ...t.ficha, tecnica_compartida: false })}>
                      <Undo2 aria-hidden="true" /> Dejar de compartir
                    </button>
                  )}
                  {mesa.dirijo && (
                    <button type="button" className="pz-btn" onClick={() => setPidiendo({ id: t.ficha.id, nota: t.estado === 'cambios' ? t.nota : '' })}>
                      <MessageSquareWarning aria-hidden="true" /> Pedir cambios
                    </button>
                  )}
                  {mesa.dirijo && t.estado !== 'aprobada' && (
                    <button type="button" className={`pz-btn ${porRevisar(t.estado) ? 'es-fuerte' : ''}`} onClick={() => contestar(t, 'aprobada')}>
                      <Check aria-hidden="true" /> Aprobar
                    </button>
                  )}
                </div>
              )}
            </li>
          ))}
        </ul>
      )}

      {viendo && <VerTecnica t={viendo} alCerrar={() => setViendoId(null)} conRepaso={mesa.dirijo} />}
    </section>
  );
}

function VerTecnica({ t, alCerrar, conRepaso }) {
  const hechicero = normalizarHechicero(t.ficha);
  return (
    <ModalJujutsu abierto alCerrar={alCerrar} titulo={`Técnica de ${hechicero.nombre || 'un hechicero'}`} kanji="術式" ancho="max-w-4xl">
      <TallerTecnica juego={{ hechicero, derivado: recalcularHechicero(hechicero) }} soloLectura conRepaso={conRepaso} />
    </ModalJujutsu>
  );
}
