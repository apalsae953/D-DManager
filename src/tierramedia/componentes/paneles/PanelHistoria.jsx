import { CampoVivo } from '../../../components/comunes/CampoVivo.jsx';
import { RASGOS_DISTINTIVOS } from '../../../datos/tierramedia/culturas.js';
import { trasfondoDe } from '../../motor/heroe.js';
import { Campo, Marcas, Original, Placa } from '../ui.jsx';

// Quién es: de dónde viene, qué lo distingue, su historia y quién seguirá sus pasos.
export function PanelHistoria({ ficha, soloLectura }) {
  const { heroe, derivado, actualizarCampo } = ficha;
  const trasfondo = trasfondoDe(heroe);
  const rasgos = RASGOS_DISTINTIVOS.filter((r) => heroe.distintivos.includes(r.etiqueta));
  return (
    <div className="tm-dos es-igual">
      <div className="tm-pila">
        <Placa titulo="De dónde viene">
          <p><b>{derivado.subcultura?.etiqueta || derivado.cultura?.etiqueta}</b>. {derivado.subcultura?.resumen || derivado.cultura?.resumen}</p>
          {trasfondo && <p className="mt-3"><b>{trasfondo.etiqueta}</b> <Original>{trasfondo.nombre}</Original><br /><span className="tm-nota">{trasfondo.texto}</span></p>}
          <div className="tm-campos mt-3">
            <Campo etiqueta="Edad"><input className="pz-campo" value={heroe.edad} readOnly={soloLectura} maxLength={30} onChange={(e) => actualizarCampo('edad', e.target.value)} /></Campo>
          </div>
        </Placa>
        <Placa titulo="Rasgos distintivos">
          <p className="tm-nota mb-2">Actuar según ellos, sobre todo cuando no conviene, es la mejor forma de ganar inspiración.</p>
          {rasgos.map((r) => <p key={r.etiqueta} className="mb-1"><b>{r.etiqueta}.</b> {r.texto}</p>)}
          {!soloLectura && (
            <details className="tm-rasgo">
              <summary><span className="tm-rasgo-nombre tm-nota">Cambiar los dos rasgos</span></summary>
              <div><Marcas etiqueta="Rasgos distintivos" maximo={2} opciones={RASGOS_DISTINTIVOS.map((r) => [r.etiqueta, r.etiqueta])} elegidas={heroe.distintivos} onCambiar={(x) => actualizarCampo('distintivos', x)} /></div>
            </details>
          )}
        </Placa>
        <Placa titulo="Heredero">
          <p className="tm-nota mb-3">Se prepara en Yule, gastando plata. Si este héroe falta, el heredero toma el relevo con parte de su experiencia.</p>
          <div className="tm-campos">
            <Campo etiqueta="Nombre"><input className="pz-campo" value={heroe.heredero.nombre} readOnly={soloLectura} maxLength={80} onChange={(e) => actualizarCampo('heredero.nombre', e.target.value)} /></Campo>
            <Campo etiqueta="Plata invertida"><input className="pz-campo" type="number" min="0" value={heroe.heredero.plata} readOnly={soloLectura} onChange={(e) => actualizarCampo('heredero.plata', Math.max(0, Number(e.target.value) || 0))} /></Campo>
          </div>
        </Placa>
      </div>
      <div className="tm-pila">
        <Placa titulo="Su historia">
          <CampoVivo etiqueta="Historia" oculta valor={heroe.historia} filas={6} readOnly={soloLectura} onCambiar={(v) => actualizarCampo('historia', v)} />
        </Placa>
        <Placa titulo="Notas">
          <CampoVivo etiqueta="Notas" oculta valor={heroe.notas} filas={8} readOnly={soloLectura} onCambiar={(v) => actualizarCampo('notas', v)} />
        </Placa>
      </div>
    </div>
  );
}
