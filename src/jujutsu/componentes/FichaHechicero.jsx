import { useEffect, useState } from 'react';
import {
  ChevronLeft,
  User,
  Gauge,
  Sparkles,
  Link2,
  Swords,
  ScrollText,
  TrendingUp,
  Check,
  Loader2,
  Camera,
} from 'lucide-react';
import { useFichaHechicero } from '../hooks/useFichaHechicero.js';
import { useGuardadoAutomatico } from '../../hooks/useGuardadoAutomatico.js';
import { conAjustes } from '../../dominio/vidaFicha.js';
import { reducirImagen } from '../../servicios/imagenes.js';
import { useAvisos } from '../../contexto/ContextoAvisos.jsx';
import { Placa, Chip, InsigniaGrado, ModalJujutsu } from './ui.jsx';
import { PanelEstadisticas } from './paneles/PanelEstadisticas.jsx';
import { PanelTecnicas } from './paneles/PanelTecnicas.jsx';
import { PanelDominio } from './paneles/PanelDominio.jsx';
import { PanelVotos } from './paneles/PanelVotos.jsx';
import { PanelArsenal } from './paneles/PanelArsenal.jsx';
import { PanelExpediente } from './paneles/PanelExpediente.jsx';
import { PanelProgresion } from './paneles/PanelProgresion.jsx';
import { BarraEnergiaMaldita } from './paneles/BarraEnergiaMaldita.jsx';
import { useRetrato } from '../../contexto/ContextoAjustes.jsx';

const PESTANIAS = [
  { clave: 'estadisticas', etiqueta: 'Estadísticas', kanji: '能力', Icono: Gauge },
  { clave: 'tecnicas', etiqueta: 'Técnicas', kanji: '術式', Icono: Sparkles },
  { clave: 'dominio', etiqueta: 'Dominio', kanji: '領域', Icono: Sparkles },
  { clave: 'votos', etiqueta: 'Votos', kanji: '束縛', Icono: Link2 },
  { clave: 'arsenal', etiqueta: 'Arsenal', kanji: '呪具', Icono: Swords },
  { clave: 'progresion', etiqueta: 'Progresión', kanji: '成長', Icono: TrendingUp },
  { clave: 'expediente', etiqueta: 'Expediente', kanji: '記録', Icono: ScrollText },
];

// Ficha de hechicero: cabecera de expediente con retrato, grado y energía
// maldita, más las seis secciones del sistema. La navegación por pestañas
// mantiene los datos en memoria y guarda con retardo, igual que la ficha de D&D.
export function FichaHechicero({ hechiceroInicial, onGuardar, onVolver, soloLectura = false }) {
  const verRetrato = useRetrato();
  const ficha = useFichaHechicero(hechiceroInicial);
  const { hechicero, setHechicero, derivado } = ficha;
  const [pestania, setPestania] = useState('estadisticas');
  const estadoGuardado = useGuardadoAutomatico(hechicero, onGuardar, { espera: 600, activo: !soloLectura });
  const [retratoAbierto, setRetratoAbierto] = useState(false);

  // Lo que cambia quien dirige llega con la ficha ya abierta: en la propia se
  // suma encima de lo que haya sin guardar; al inspeccionar se ve tal cual.
  useEffect(() => {
    setHechicero((actual) => (soloLectura ? hechiceroInicial : conAjustes(actual, hechiceroInicial.ajustes_mesa)));
  }, [hechiceroInicial, soloLectura, setHechicero]);

  // La pestaña de dominio solo se ofrece si el personaje puede tener uno.
  const pestaniasVisibles = PESTANIAS.filter((p) => {
    if (p.clave === 'dominio' && !derivado.energiaMaldita.disponible) return false;
    if (p.clave === 'votos' && soloLectura && (hechicero.votos_vinculantes || []).length === 0) return false;
    return true;
  });

  return (
    <div className="animate-jj-aparecer mx-auto max-w-6xl px-3 py-4 sm:px-6 sm:py-6">
      {/* --- Cabecera del expediente ------------------------------------------ */}
      <Placa energia className="relative mb-5 overflow-hidden px-4 py-4 sm:px-6 sm:py-5">
        <div className="jj-trama-olas pointer-events-none absolute inset-0 opacity-50" />
        <span aria-hidden="true" className="jj-kanji absolute -right-4 -top-10 text-[9rem] font-bold text-white/[0.03]">
          呪術師
        </span>

        <div className="relative flex flex-col gap-4 lg:flex-row lg:items-start">
          <div className="flex min-w-0 flex-1 items-start gap-3 sm:gap-4">
            <button
              type="button"
              onClick={onVolver}
              aria-label="Volver al archivo"
              className="mt-1 shrink-0 rounded-md border border-white/[0.08] p-2 text-[color:var(--jj-tinta-tenue)] transition-colors hover:border-maldito-500/40 hover:text-white"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={() => setRetratoAbierto(true)}
              aria-label="Ver o cambiar el retrato"
              className="group relative h-14 w-14 shrink-0 overflow-hidden rounded-md border border-maldito-500/35 sm:h-20 sm:w-20"
            >
              {verRetrato(hechicero.avatar) ? (
                <img src={hechicero.avatar} alt="" className="h-full w-full object-cover" />
              ) : (
                <span className="flex h-full w-full items-center justify-center bg-vacio-400">
                  <User className="h-7 w-7 text-[color:var(--jj-tinta-tenue)]" />
                </span>
              )}
              <span className="sin-tactil absolute inset-0 flex items-center justify-center bg-black/60 opacity-0 transition-opacity group-hover:opacity-100">
                <Camera className="h-4 w-4 text-white" />
              </span>
            </button>

            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <InsigniaGrado grado={hechicero.grado} />
                {soloLectura && <Chip tono="sello">Modo DM</Chip>}
                {hechicero.dominio?.activo && (
                  <Chip tono="maldito" className="animate-jj-pulso">
                    Dominio activo
                  </Chip>
                )}
              </div>
              {soloLectura ? (
                <h1 className="jj-titulo mt-1.5 texto-entero text-xl min-[380px]:text-2xl sm:text-3xl">{hechicero.nombre || 'Hechicero anónimo'}</h1>
              ) : (
                <div className="titulo-editable mt-1.5 font-mincho text-xl font-bold min-[380px]:text-2xl sm:text-3xl" data-valor={hechicero.nombre || 'Hechicero anónimo'}>
                  <textarea
                    rows={1}
                    value={hechicero.nombre}
                    onChange={(e) => ficha.actualizarCampo('nombre', e.target.value.replace(/\n/g, ' '))}
                    onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), e.currentTarget.blur())}
                    placeholder="Hechicero anónimo"
                    aria-label="Nombre del hechicero"
                    className="text-xl min-[380px]:text-2xl sm:text-3xl"
                  />
                </div>
              )}
              <p className="mt-0.5 text-sm text-[color:var(--jj-tinta-media)]">
                Nivel {hechicero.nivel} · {hechicero.raza} · {derivado.clase?.etiqueta || hechicero.clase}
              </p>
            </div>
          </div>

          <div className="lg:w-[23rem] lg:shrink-0 lg:pl-4 xl:w-[27rem]">
            <BarraEnergiaMaldita
              energiaMaldita={derivado.energiaMaldita}
              onGastar={ficha.gastarEM}
              onRecuperar={ficha.recuperarEM}
              onRestaurar={ficha.restaurarEM}
              soloLectura={soloLectura}
              compacta
            />
          </div>

          {!soloLectura && (
            <div className="flex shrink-0 items-center gap-1.5 text-[10px] uppercase tracking-widest text-[color:var(--jj-tinta-tenue)] lg:self-start">
              {estadoGuardado === 'guardando' ? (
                <>
                  <Loader2 className="h-3 w-3 animate-spin" /> Guardando
                </>
              ) : (
                <>
                  <Check className="h-3 w-3 text-inversa-400" /> Guardado
                </>
              )}
            </div>
          )}
        </div>
      </Placa>

      {/* --- Pestañas ---------------------------------------------------------- */}
      <nav
        className="mb-4 grid grid-cols-4 gap-1.5 sm:mb-5 md:grid-cols-7 xl:flex xl:flex-wrap"
        aria-label="Secciones de la ficha"
      >
        {pestaniasVisibles.map(({ clave, etiqueta, kanji, Icono }) => (
          <button
            key={clave}
            type="button"
            onClick={() => setPestania(clave)}
            aria-current={pestania === clave ? 'page' : undefined}
            className={`group relative flex shrink-0 flex-col items-center justify-center gap-1 rounded-md border px-1 py-2 text-center font-gotica text-[10px] font-bold leading-tight tracking-wide transition-all sm:flex-row sm:gap-2 sm:px-4 sm:text-xs ${
              pestania === clave
                ? 'border-maldito-500/50 bg-maldito-500/10 text-maldito-200 shadow-maldito-sm'
                : 'border-white/[0.06] text-[color:var(--jj-tinta-tenue)] hover:border-white/[0.14] hover:text-[color:var(--jj-tinta)]'
            }`}
          >
            <Icono className="h-4 w-4 shrink-0 sm:h-3.5 sm:w-3.5" />
            {etiqueta}
            <span aria-hidden="true" className="jj-kanji ml-0.5 hidden text-[10px] opacity-40 xl:inline">
              {kanji}
            </span>
          </button>
        ))}
      </nav>

      {/* --- Contenido ---------------------------------------------------------- */}
      <div key={pestania} className="animate-jj-aparecer">
        {pestania === 'estadisticas' && (
          <PanelEstadisticas
            hechicero={hechicero}
            derivado={derivado}
            actualizarCampo={ficha.actualizarCampo}
            alternarAnulacion={ficha.alternarAnulacion}
            gastarEM={ficha.gastarEM}
            recuperarEM={ficha.recuperarEM}
            restaurarEM={ficha.restaurarEM}
            agregarA={ficha.agregarA}
            actualizarEn={ficha.actualizarEn}
            eliminarDe={ficha.eliminarDe}
            soloLectura={soloLectura}
          />
        )}
        {pestania === 'tecnicas' && (
          <PanelTecnicas
            hechicero={hechicero}
            derivado={derivado}
            actualizarCampo={ficha.actualizarCampo}
            agregarA={ficha.agregarA}
            actualizarEn={ficha.actualizarEn}
            eliminarDe={ficha.eliminarDe}
            soloLectura={soloLectura}
          />
        )}
        {pestania === 'dominio' && (
          <PanelDominio
            hechicero={hechicero}
            derivado={derivado}
            actualizarCampo={ficha.actualizarCampo}
            activarDominio={ficha.activarDominio}
            cerrarDominio={ficha.cerrarDominio}
            soloLectura={soloLectura}
          />
        )}
        {pestania === 'votos' && (
          <PanelVotos
            hechicero={hechicero}
            derivado={derivado}
            agregarA={ficha.agregarA}
            actualizarEn={ficha.actualizarEn}
            eliminarDe={ficha.eliminarDe}
            soloLectura={soloLectura}
          />
        )}
        {pestania === 'arsenal' && (
          <PanelArsenal
            hechicero={hechicero}
            agregarA={ficha.agregarA}
            actualizarEn={ficha.actualizarEn}
            eliminarDe={ficha.eliminarDe}
            soloLectura={soloLectura}
          />
        )}
        {pestania === 'progresion' && (
          <PanelProgresion
            hechicero={hechicero}
            derivado={derivado}
            actualizarCampo={ficha.actualizarCampo}
            subirNivel={ficha.subirNivel}
            bajarNivel={ficha.bajarNivel}
            alternarRequisitoAscenso={ficha.alternarRequisitoAscenso}
            ascenderGrado={ficha.ascenderGrado}
            soloLectura={soloLectura}
          />
        )}
        {pestania === 'expediente' && (
          <PanelExpediente
            hechicero={hechicero}
            derivado={derivado}
            actualizarCampo={ficha.actualizarCampo}
            agregarA={ficha.agregarA}
            actualizarEn={ficha.actualizarEn}
            eliminarDe={ficha.eliminarDe}
            soloLectura={soloLectura}
          />
        )}
      </div>

      <ModalRetrato
        abierto={retratoAbierto}
        alCerrar={() => setRetratoAbierto(false)}
        avatar={hechicero.avatar}
        nombre={hechicero.nombre}
        soloLectura={soloLectura}
        onCambiar={(valor) => ficha.actualizarCampo('avatar', valor)}
      />
    </div>
  );
}

function ModalRetrato({ abierto, alCerrar, avatar, nombre, soloLectura, onCambiar }) {
  const { avisar } = useAvisos();
  const [url, setUrl] = useState(avatar || '');

  useEffect(() => {
    if (abierto) setUrl(avatar || '');
  }, [abierto, avatar]);

  const cargarArchivo = async ({ target }) => {
    const archivo = target.files?.[0];
    target.value = '';
    if (!archivo) return;
    try {
      onCambiar(await reducirImagen(archivo));
      alCerrar();
    } catch (error) {
      avisar.error(error.message, { titulo: 'No se ha podido usar esa foto' });
    }
  };

  return (
    <ModalJujutsu abierto={abierto} alCerrar={alCerrar} titulo="Retrato del hechicero" kanji="肖像" ancho="max-w-lg">
      <div className="mb-4 flex justify-center">
        <div className="relative h-56 w-56 overflow-hidden rounded-md border border-maldito-500/30">
          {avatar ? (
            <img src={avatar} alt={nombre || 'Retrato'} className="h-full w-full object-cover" />
          ) : (
            <span className="flex h-full w-full items-center justify-center bg-vacio-400">
              <User className="h-16 w-16 text-[color:var(--jj-tinta-tenue)]" />
            </span>
          )}
        </div>
      </div>

      {!soloLectura && (
        <div className="space-y-3">
          <label className="block">
            <span className="jj-etiqueta mb-1.5 block">URL de la imagen</span>
            <div className="flex gap-2">
              <input value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://…" className="jj-input" />
              <button type="button" className="jj-btn shrink-0" onClick={() => onCambiar(url || null)}>
                Aplicar
              </button>
            </div>
          </label>

          <label className="block">
            <span className="jj-etiqueta mb-1.5 block">O subir un archivo</span>
            <input
              type="file"
              accept="image/*"
              onChange={cargarArchivo}
              className="jj-input file:mr-3 file:rounded file:border-0 file:bg-maldito-600 file:px-3 file:py-1 file:text-xs file:font-bold file:text-white"
            />
          </label>

          {avatar && (
            <button
              type="button"
              className="jj-btn w-full"
              onClick={() => {
                onCambiar(null);
                alCerrar();
              }}
            >
              Quitar retrato
            </button>
          )}
        </div>
      )}
    </ModalJujutsu>
  );
}
