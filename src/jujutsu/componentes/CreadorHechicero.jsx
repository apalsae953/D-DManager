import { useEffect, useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Check, Search, Dices, User, Sparkles, Gauge, ScrollText, ImagePlus, Trash2 } from 'lucide-react';
import { useAvisos } from '../../contexto/ContextoAvisos.jsx';
import { reducirImagen } from '../../servicios/imagenes.js';
import { CabeceraSeccion, Placa, Campo, Chip, InsigniaGrado } from './ui.jsx';
import { crearHechiceroPorDefecto, sincronizarEspejo } from '../hooks/useFichaHechicero.js';
import { recalcularHechicero } from '../motor/hechicero.js';
import {
  RAZAS_JJK,
  RAZA_POR_CLAVE,
  CLASES_JJK,
  CLASE_POR_CLAVE,
  TRASFONDOS_JJK,
  MENTALIDADES_JJK,
  RESTRICCIONES_CELESTIALES,
} from '../../datos/jujutsu/creacion.js';
import { HABILIDADES_TRASFONDO_JJK } from '../../datos/jujutsu/heroes.js';
import { TECNICAS_INNATAS } from '../../datos/jujutsu/tecnicasInnatas.js';
import { gradoSugeridoPorNivel } from '../../datos/jujutsu/grados.js';

const PASOS = [
  { clave: 'identidad', etiqueta: 'Identidad', kanji: '身元', Icono: User },
  { clave: 'origen', etiqueta: 'Origen', kanji: '出自', Icono: ScrollText },
  { clave: 'caracteristicas', etiqueta: 'Características', kanji: '能力', Icono: Gauge },
  { clave: 'tecnica', etiqueta: 'Técnica Innata', kanji: '術式', Icono: Sparkles },
];

const CARACTERISTICAS = [
  { clave: 'fue', nombre: 'Fuerza', corto: 'FUE' },
  { clave: 'des', nombre: 'Destreza', corto: 'DES' },
  { clave: 'con', nombre: 'Constitución', corto: 'CON' },
  { clave: 'int', nombre: 'Inteligencia', corto: 'INT' },
  { clave: 'sab', nombre: 'Sabiduría', corto: 'SAB' },
  { clave: 'car', nombre: 'Carisma', corto: 'CAR' },
  { clave: 'em', nombre: 'Energía Maldita', corto: 'EM' },
];

const ARREGLO_ESTANDAR = [15, 14, 13, 12, 10, 8];

function tirar4d6QuitarMenor() {
  const dados = Array.from({ length: 4 }, () => 1 + Math.floor(Math.random() * 6)).sort((a, b) => b - a);
  return dados[0] + dados[1] + dados[2];
}

// Asistente de registro de hechiceros: cuatro pasos con vista previa en vivo
// de las estadísticas derivadas (PV, CA, energía maldita y CD).
export function CreadorHechicero({ alGuardar, alCancelar, campanas = [], campanaActual }) {
  const { avisar, confirmar } = useAvisos();
  const [paso, setPaso] = useState(0);
  const [visto, setVisto] = useState(0); // hasta qué paso se ha llegado
  const [guardando, setGuardando] = useState(false);
  useEffect(() => {
    window.scrollTo(0, 0);
    setVisto((antes) => Math.max(antes, paso));
  }, [paso]);
  const [borrador, setBorrador] = useState(() => ({
    ...crearHechiceroPorDefecto(),
    partida_id: campanaActual?.id || null,
  }));

  const derivado = useMemo(() => recalcularHechicero(borrador), [borrador]);
  const raza = RAZA_POR_CLAVE[borrador.raza_jjk];
  const clase = CLASE_POR_CLAVE[borrador.clase_jjk];

  const actualizar = (cambios) => setBorrador((anterior) => sincronizarEspejo({ ...anterior, ...cambios }));

  const actualizarCaracteristica = (clave, valor) =>
    setBorrador((anterior) => ({
      ...anterior,
      caracteristicas: { ...anterior.caracteristicas, [clave]: { base: valor, anulacion: null } },
    }));

  const esUltimo = paso === PASOS.length - 1;

  const cancelar = async () => {
    const hayAlgo = visto > 0 || borrador.nombre.trim() || borrador.avatar;
    if (hayAlgo && !(await confirmar({ titulo: '¿Dejar este hechicero?', mensaje: 'Se pierde lo que llevas hecho.', textoConfirmar: 'Dejarlo', textoCancelar: 'Seguir' }))) return;
    alCancelar();
  };

  const finalizar = async () => {
    if (!borrador.nombre.trim()) {
      setPaso(0);
      avisar.aviso('Escríbelo y ya lo puedes registrar.', { titulo: 'Le falta el nombre' });
      return;
    }
    const grado = borrador.grado || gradoSugeridoPorNivel(borrador.nivel);
    const trasfondo = HABILIDADES_TRASFONDO_JJK[borrador.trasfondo_jjk] || [];
    setGuardando(true);
    try {
      await alGuardar(
        sincronizarEspejo({
          ...borrador,
          grado,
          competencias_salvacion: clase?.salvaciones || [],
          competencias_habilidad: { competente: trasfondo, pericia: [] },
        })
      );
    } finally {
      setGuardando(false);
    }
  };

  return (
    <div className="animate-jj-aparecer mx-auto max-w-5xl px-3 py-4 sm:px-6 sm:py-6">
      <CabeceraSeccion
        titulo="Registro de hechicero"
        kanji="登録"
        descripcion="Alta de un nuevo expediente en el archivo de jujutsu."
        acciones={
          <button type="button" className="jj-btn" onClick={cancelar}>
            Cancelar
          </button>
        }
      />

      {/* --- Progreso --------------------------------------------------------- */}
      <nav aria-label="Pasos del registro" className="mb-5 flex flex-wrap gap-1.5">
        {PASOS.map((p, i) => (
          <button
            key={p.clave}
            type="button"
            onClick={() => setPaso(i)}
            aria-current={paso === i ? 'step' : undefined}
            className={`flex shrink-0 items-center gap-2 rounded-md border px-3 py-2 font-gotica text-xs font-bold transition-all ${
              paso === i
                ? 'border-maldito-500/50 bg-maldito-500/10 text-maldito-200'
                : i <= visto
                  ? 'border-inversa-500/30 text-inversa-300'
                  : 'border-white/[0.06] text-[color:var(--jj-tinta-tenue)]'
            }`}
          >
            {i < visto && i !== paso ? <Check className="h-3.5 w-3.5" /> : <p.Icono className="h-3.5 w-3.5" />}
            {p.etiqueta}
          </button>
        ))}
      </nav>

      <div className="grid gap-5 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <div className="space-y-4">
          {paso === 0 && <PasoIdentidad borrador={borrador} actualizar={actualizar} />}
          {paso === 1 && <PasoOrigen borrador={borrador} actualizar={actualizar} raza={raza} clase={clase} />}
          {paso === 2 && (
            <PasoCaracteristicas
              borrador={borrador}
              actualizar={actualizar}
              actualizarCaracteristica={actualizarCaracteristica}
              sinEM={!derivado.energiaMaldita.disponible}
            />
          )}
          {paso === 3 && <PasoTecnica borrador={borrador} actualizar={actualizar} />}

          <div className="flex items-center justify-between gap-2 pt-2">
            <button
              type="button"
              className="jj-btn"
              onClick={() => (paso === 0 ? cancelar() : setPaso(paso - 1))}
            >
              <ChevronLeft className="h-4 w-4" /> {paso === 0 ? 'Cancelar' : 'Atrás'}
            </button>
            {esUltimo ? (
              <button type="button" className="jj-btn-primario" onClick={finalizar} disabled={guardando}>
                <Check className="h-4 w-4" /> {guardando ? 'Registrando…' : 'Registrar hechicero'}
              </button>
            ) : (
              <button type="button" className="jj-btn-primario" onClick={() => setPaso(paso + 1)}>
                Siguiente <ChevronRight className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>

        <VistaPrevia borrador={borrador} derivado={derivado} campanas={campanas} actualizar={actualizar} />
      </div>
    </div>
  );
}

function PasoIdentidad({ borrador, actualizar }) {
  const { avisar } = useAvisos();
  const deArchivo = String(borrador.avatar || '').startsWith('data:');

  const elegirFoto = async ({ target }) => {
    const archivo = target.files[0];
    target.value = '';
    if (!archivo) return;
    try {
      actualizar({ avatar: await reducirImagen(archivo) });
    } catch (error) {
      avisar.error(error.message, { titulo: 'No se ha podido usar esa foto' });
    }
  };

  return (
    <Placa className="px-4 py-4 sm:px-5">
      <h3 className="jj-titulo mb-4 text-lg">Identidad</h3>
      <div className="grid gap-4 sm:grid-cols-2">
        <Campo etiqueta="Nombre del hechicero" className="sm:col-span-2">
          <input
            value={borrador.nombre}
            onChange={(e) => actualizar({ nombre: e.target.value })}
            placeholder="Nombre y apellido"
            className="jj-input"
          />
        </Campo>
        <Campo etiqueta="Nivel">
          <input
            type="number"
            min="1"
            max="20"
            value={borrador.nivel}
            onChange={(e) => actualizar({ nivel: Math.min(20, Math.max(1, Number(e.target.value) || 1)) })}
            className="jj-input"
          />
        </Campo>
        <Campo etiqueta="Afiliación" ayuda="Clan, escuela u organización a la que pertenece.">
          <input
            value={borrador.afiliacion || ''}
            onChange={(e) => actualizar({ afiliacion: e.target.value })}
            placeholder="Escuela de Jujutsu de Tokio"
            className="jj-input"
          />
        </Campo>
        <div className="sm:col-span-2">
          <span className="jj-etiqueta mb-1.5 block">Retrato</span>
          <div className="flex flex-wrap items-center gap-2">
            <label className="jj-btn relative cursor-pointer">
              <ImagePlus className="h-4 w-4" /> {borrador.avatar ? 'Cambiar foto' : 'Subir foto'}
              <input type="file" accept="image/*" onChange={elegirFoto} className="absolute inset-0 h-full w-full cursor-pointer opacity-0" />
            </label>
            {borrador.avatar && (
              <button type="button" className="jj-btn" onClick={() => actualizar({ avatar: null })}>
                <Trash2 className="h-4 w-4" /> Quitar
              </button>
            )}
            {!deArchivo && (
              <input
                value={borrador.avatar || ''}
                onChange={(e) => actualizar({ avatar: e.target.value || null })}
                placeholder="o pega la dirección: https://…"
                aria-label="Dirección de la imagen"
                className="jj-input min-w-0 flex-1 basis-56"
              />
            )}
          </div>
        </div>
      </div>
    </Placa>
  );
}

function PasoOrigen({ borrador, actualizar, raza, clase }) {
  return (
    <div className="space-y-4">
      <Placa className="px-4 py-4 sm:px-5">
        <h3 className="jj-titulo mb-4 text-lg">Raza</h3>
        <div className="grid gap-2 sm:grid-cols-2">
          {RAZAS_JJK.map((r) => (
            <OpcionTarjeta
              key={r.clave}
              activa={borrador.raza_jjk === r.clave}
              titulo={r.etiqueta}
              subtitulo={r.nombre}
              kanji={r.kanji}
              descripcion={r.descripcion}
              onClick={() => actualizar({ raza_jjk: r.clave, subraza_jjk: '' })}
            />
          ))}
        </div>

        {raza?.subrazas?.length > 0 && (
          <>
            <h4 className="jj-etiqueta mb-2 mt-4">Subraza</h4>
            <div className="grid gap-2 sm:grid-cols-2">
              {raza.subrazas.map((s) => (
                <OpcionTarjeta
                  key={s.clave}
                  activa={borrador.subraza_jjk === s.clave}
                  titulo={s.etiqueta}
                  subtitulo={s.nombre}
                  descripcion={s.descripcion}
                  onClick={() => actualizar({ subraza_jjk: s.clave })}
                />
              ))}
            </div>
          </>
        )}
      </Placa>

      <Placa className="px-4 py-4 sm:px-5">
        <h3 className="jj-titulo mb-4 text-lg">Clase</h3>
        <div className="grid gap-2 sm:grid-cols-2">
          {CLASES_JJK.map((c) => (
            <OpcionTarjeta
              key={c.clave}
              activa={borrador.clase_jjk === c.clave}
              titulo={c.etiqueta}
              subtitulo={c.nombre}
              kanji={c.kanji}
              descripcion={c.descripcion}
              extra={
                <>
                  <Chip>d{c.dadoGolpe}</Chip>
                  <Chip tono={c.sinEnergiaMaldita ? 'maldicion' : 'maldito'}>
                    {c.sinEnergiaMaldita ? 'Sin EM' : c.formulaEM === 'nivel-mod-comp' ? 'EM ampliada' : 'EM estándar'}
                  </Chip>
                </>
              }
              onClick={() => actualizar({ clase_jjk: c.clave })}
            />
          ))}
        </div>
        {clase && (
          <p className="mt-3 text-xs text-[color:var(--jj-tinta-tenue)]">
            Salvaciones: {clase.salvaciones.map((s) => s.toUpperCase()).join(' y ')} · Armaduras: {clase.armaduras}
          </p>
        )}
      </Placa>

      <div className="grid gap-4 sm:grid-cols-2">
        <Placa className="px-4 py-4">
          <Campo etiqueta="Trasfondo">
            <select
              value={borrador.trasfondo_jjk}
              onChange={(e) => actualizar({ trasfondo_jjk: e.target.value })}
              className="jj-input"
            >
              <option value="">— Sin trasfondo —</option>
              {TRASFONDOS_JJK.map((t) => (
                <option key={t.clave} value={t.clave}>
                  {t.etiqueta} · {t.nombre}
                </option>
              ))}
            </select>
          </Campo>
          {(() => {
            const t = TRASFONDOS_JJK.find((x) => x.clave === borrador.trasfondo_jjk);
            return t ? <p className="mt-2 text-xs leading-relaxed text-[color:var(--jj-tinta-media)]">{t.descripcion}</p> : null;
          })()}
        </Placa>

        <Placa className="px-4 py-4">
          <Campo etiqueta="Mentalidad" ayuda="Alternativa al sistema de inspiración.">
            <select
              value={borrador.mentalidad}
              onChange={(e) => actualizar({ mentalidad: e.target.value })}
              className="jj-input"
            >
              <option value="">— Sin mentalidad —</option>
              {MENTALIDADES_JJK.map((m) => (
                <option key={m.clave} value={m.clave}>
                  {m.etiqueta} · {m.nombre}
                </option>
              ))}
            </select>
          </Campo>
          {(() => {
            const m = MENTALIDADES_JJK.find((x) => x.clave === borrador.mentalidad);
            return m ? <p className="mt-2 text-xs leading-relaxed text-[color:var(--jj-tinta-media)]">{m.efecto}</p> : null;
          })()}
        </Placa>
      </div>

      <Placa className="px-4 py-4">
        <Campo etiqueta="Restricción Celestial">
          <select
            value={borrador.restriccion_celestial}
            onChange={(e) => {
              const elegida = RESTRICCIONES_CELESTIALES.find((r) => r.clave === e.target.value);
              actualizar({
                restriccion_celestial: e.target.value,
                energia_maldita: { ...borrador.energia_maldita, forzar_sin_em: Boolean(elegida?.sinEnergiaMaldita) },
              });
            }}
            className="jj-input"
          >
            {RESTRICCIONES_CELESTIALES.map((r) => (
              <option key={r.clave} value={r.clave}>
                {r.nombre}
              </option>
            ))}
          </select>
        </Campo>
        {(() => {
          const r = RESTRICCIONES_CELESTIALES.find((x) => x.clave === borrador.restriccion_celestial);
          return r && r.clave !== 'ninguna' ? (
            <p className="mt-2 text-xs leading-relaxed text-sello-300">{r.descripcion}</p>
          ) : null;
        })()}
      </Placa>
    </div>
  );
}

function PasoCaracteristicas({ borrador, actualizar, actualizarCaracteristica, sinEM }) {
  const aplicarArregloEstandar = () => {
    const nuevas = { ...borrador.caracteristicas };
    CARACTERISTICAS.slice(0, 6).forEach((car, i) => {
      nuevas[car.clave] = { base: ARREGLO_ESTANDAR[i], anulacion: null };
    });
    actualizar({ caracteristicas: nuevas });
  };

  const tirarTodas = () => {
    const nuevas = { ...borrador.caracteristicas };
    CARACTERISTICAS.forEach((car) => {
      if (car.clave === 'em' && sinEM) return;
      nuevas[car.clave] = { base: tirar4d6QuitarMenor(), anulacion: null };
    });
    actualizar({ caracteristicas: nuevas });
  };

  return (
    <Placa className="px-4 py-4 sm:px-5">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <h3 className="jj-titulo text-lg">Características</h3>
        <div className="flex gap-2">
          <button type="button" className="jj-btn px-2 py-1 text-xs" onClick={aplicarArregloEstandar}>
            Arreglo estándar
          </button>
          <button type="button" className="jj-btn px-2 py-1 text-xs" onClick={tirarTodas}>
            <Dices className="h-3 w-3" /> Tirar 4d6
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {CARACTERISTICAS.map((car) => {
          const desactivada = car.clave === 'em' && sinEM;
          return (
            <div
              key={car.clave}
              className={`rounded border px-3 py-2.5 text-center ${
                car.clave === 'em'
                  ? 'border-maldito-500/35 bg-maldito-500/[0.07]'
                  : 'border-white/[0.07]'
              } ${desactivada ? 'opacity-40' : ''}`}
            >
              <span className={`jj-etiqueta block ${car.clave === 'em' ? 'text-maldito-400' : ''}`}>{car.corto}</span>
              <input
                type="number"
                min="1"
                max={car.clave === 'em' ? 20 : 30}
                value={borrador.caracteristicas[car.clave]?.base ?? 10}
                onChange={(e) => actualizarCaracteristica(car.clave, Number(e.target.value) || 0)}
                disabled={desactivada}
                aria-label={car.nombre}
                className="jj-input mt-1.5 text-center font-mincho text-xl font-bold"
              />
              <span className="mt-1 block text-[10px] text-[color:var(--jj-tinta-tenue)]">{car.nombre}</span>
            </div>
          );
        })}
      </div>

      {!sinEM && (
        <Campo etiqueta="Puntuación de Energía Maldita" className="mt-4" ayuda="Puede ser propia o vincularse a Sabiduría o Carisma.">
          <select
            value={borrador.energia_maldita.caracteristica_vinculada}
            onChange={(e) =>
              actualizar({
                energia_maldita: { ...borrador.energia_maldita, caracteristica_vinculada: e.target.value },
              })
            }
            className="jj-input"
          >
            <option value="propia">Puntuación de EM propia</option>
            <option value="sab">Vinculada a Sabiduría</option>
            <option value="car">Vinculada a Carisma</option>
          </select>
        </Campo>
      )}

      {sinEM && (
        <p className="mt-4 rounded border border-sello-500/30 bg-sello-500/[0.07] px-3 py-2 text-xs text-sello-300">
          Este personaje no genera energía maldita, así que su puntuación de EM no se utiliza.
        </p>
      )}
    </Placa>
  );
}

function PasoTecnica({ borrador, actualizar }) {
  const [busqueda, setBusqueda] = useState('');
  const sinEM = borrador.clase_jjk === 'heavenly-restriction' || borrador.energia_maldita.forzar_sin_em;

  const resultados = useMemo(() => {
    const termino = busqueda.trim().toLowerCase();
    if (!termino) return TECNICAS_INNATAS.slice(0, 24);
    return TECNICAS_INNATAS.filter(
      (t) =>
        (t.etiqueta || '').toLowerCase().includes(termino) ||
        t.nombre.toLowerCase().includes(termino) ||
        (t.dominio?.etiqueta || '').toLowerCase().includes(termino) ||
        (t.dominio?.nombre || '').toLowerCase().includes(termino)
    );
  }, [busqueda]);

  if (sinEM) {
    return (
      <Placa className="px-4 py-6 text-center sm:px-5">
        <span aria-hidden="true" className="jj-kanji mb-3 block text-5xl font-bold text-white/[0.07]">
          天与呪縛
        </span>
        <h3 className="jj-titulo text-lg">Sin técnica innata</h3>
        <p className="mx-auto mt-2 max-w-md text-sm text-[color:var(--jj-tinta-media)]">
          Un cuerpo bajo Restricción Celestial no posee energía maldita y, por tanto, tampoco técnica innata. Su fuerza
          está en el cuerpo y en las herramientas malditas.
        </p>
      </Placa>
    );
  }

  return (
    <Placa className="px-4 py-4 sm:px-5">
      <h3 className="jj-titulo mb-1 text-lg">Técnica Innata</h3>
      <p className="mb-4 text-xs text-[color:var(--jj-tinta-tenue)]">
        Puedes elegir una de las {TECNICAS_INNATAS.length} técnicas del compendio o dejarlo en blanco y crear la tuya
        más adelante desde la ficha.
      </p>

      <div className="relative mb-3">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[color:var(--jj-tinta-tenue)]" />
        <input
          value={busqueda}
          onChange={(e) => setBusqueda(e.target.value)}
          placeholder="Buscar técnica o dominio…"
          aria-label="Buscar técnica innata"
          className="jj-input pl-9"
        />
      </div>

      <div className="jj-scroll grid max-h-[420px] gap-2 overflow-y-auto pr-1 sm:grid-cols-2">
        <button
          type="button"
          onClick={() => actualizar({ tecnica_innata: null })}
          className={`rounded border px-3 py-2.5 text-left transition-all ${
            !borrador.tecnica_innata ? 'border-maldito-500/60 bg-maldito-500/10' : 'border-white/[0.07] hover:border-white/[0.16]'
          }`}
        >
          <span className="block font-gotica text-sm font-bold">Sin técnica por ahora</span>
          <span className="mt-1 block text-xs text-[color:var(--jj-tinta-tenue)]">
            La definirás desde la ficha del hechicero.
          </span>
        </button>

        {resultados.map((tecnica) => (
          <button
            key={tecnica.clave}
            type="button"
            onClick={() => actualizar({ tecnica_innata: tecnica })}
            className={`rounded border px-3 py-2.5 text-left transition-all ${
              borrador.tecnica_innata?.clave === tecnica.clave
                ? 'border-maldito-500/60 bg-maldito-500/10'
                : 'border-white/[0.07] hover:border-maldito-500/40 hover:bg-maldito-500/[0.06]'
            }`}
          >
            <span className="block texto-entero font-gotica text-sm font-bold">
              {tecnica.etiqueta || tecnica.nombre}
            </span>
            {tecnica.etiqueta && tecnica.etiqueta !== tecnica.nombre && (
              <span className="block texto-entero text-[10px] italic text-[color:var(--jj-tinta-tenue)]">
                {tecnica.nombre}
              </span>
            )}
            {tecnica.dominio && (
              <span className="mt-1 block texto-entero text-[10px] uppercase tracking-widest text-maldito-400">
                {tecnica.dominio.etiqueta || tecnica.dominio.nombre}
              </span>
            )}
            {tecnica.descripcion && (
              <span className="mt-1 block line-clamp-2 text-xs text-[color:var(--jj-tinta-tenue)]">
                {tecnica.descripcion}
              </span>
            )}
          </button>
        ))}
      </div>
    </Placa>
  );
}

function OpcionTarjeta({ activa, titulo, subtitulo, kanji, descripcion, extra, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={activa}
      className={`relative overflow-hidden rounded border px-3 py-3 text-left transition-all ${
        activa
          ? 'border-maldito-500/60 bg-maldito-500/10 shadow-maldito-sm'
          : 'border-white/[0.07] hover:border-maldito-500/40 hover:bg-maldito-500/[0.06]'
      }`}
    >
      {kanji && (
        <span aria-hidden="true" className="jj-kanji absolute -right-1 -top-2 text-4xl font-bold text-white/[0.04]">
          {kanji}
        </span>
      )}
      <span className="relative block font-gotica text-sm font-bold">{titulo}</span>
      {subtitulo && (
        <span className="relative mt-0.5 block text-[10px] uppercase tracking-[0.2em] text-maldito-400">{subtitulo}</span>
      )}
      {descripcion && (
        <span className="relative mt-1.5 block text-xs leading-relaxed text-[color:var(--jj-tinta-tenue)]">
          {descripcion}
        </span>
      )}
      {extra && <span className="relative mt-2 flex flex-wrap gap-1.5">{extra}</span>}
    </button>
  );
}

function VistaPrevia({ borrador, derivado, campanas, actualizar }) {
  const em = derivado.energiaMaldita;
  return (
    <aside className="lg:sticky lg:top-24 lg:self-start">
      <Placa energia className="relative overflow-hidden px-4 py-4">
        <span aria-hidden="true" className="jj-kanji absolute -right-2 -top-6 text-7xl font-bold text-white/[0.035]">
          記録
        </span>
        <h3 className="jj-etiqueta relative">Vista previa del expediente</h3>

        <div className="relative mt-3 flex items-center gap-3">
          <div className="h-14 w-14 shrink-0 overflow-hidden rounded border border-maldito-500/30">
            {borrador.avatar ? (
              <img src={borrador.avatar} alt="" className="h-full w-full object-cover" />
            ) : (
              <span className="flex h-full w-full items-center justify-center bg-vacio-400">
                <User className="h-6 w-6 text-[color:var(--jj-tinta-tenue)]" />
              </span>
            )}
          </div>
          <div className="min-w-0">
            <p className="texto-entero font-mincho text-lg font-bold">{borrador.nombre || 'Sin nombre'}</p>
            <p className="texto-entero text-xs text-[color:var(--jj-tinta-media)]">
              Nivel {borrador.nivel} · {borrador.raza} · {borrador.clase}
            </p>
          </div>
        </div>

        <div className="relative mt-3">
          <InsigniaGrado grado={gradoSugeridoPorNivel(borrador.nivel)} tamano="sm" />
        </div>

        <dl className="relative mt-4 grid grid-cols-2 gap-2 text-sm">
          <ResumenValor etiqueta="Puntos de vida" valor={derivado.puntosVida.maximo} />
          <ResumenValor etiqueta="Clase de armadura" valor={derivado.claseArmadura.valor} />
          <ResumenValor
            etiqueta="Energía maldita"
            valor={em.disponible ? em.maximo : '—'}
            tono={em.disponible ? 'maldito' : 'neutro'}
          />
          <ResumenValor etiqueta="CD de EM" valor={em.disponible ? em.cd.valor : '—'} />
        </dl>

        {borrador.tecnica_innata && (
          <div className="relative mt-4 rounded border border-maldito-500/25 bg-maldito-500/[0.07] px-3 py-2">
            <span className="jj-etiqueta text-maldito-400">Técnica innata</span>
            <p className="mt-0.5 texto-entero font-gotica text-sm font-bold">
              {borrador.tecnica_innata.etiqueta || borrador.tecnica_innata.nombre}
            </p>
            {borrador.tecnica_innata.dominio && (
              <p className="mt-0.5 texto-entero text-[11px] text-[color:var(--jj-tinta-tenue)]">
                Dominio: {borrador.tecnica_innata.dominio.etiqueta || borrador.tecnica_innata.dominio.nombre}
              </p>
            )}
          </div>
        )}

        {campanas.length > 0 && (
          <Campo etiqueta="Asignar a campaña" className="relative mt-4">
            <select
              value={borrador.partida_id || ''}
              onChange={(e) => actualizar({ partida_id: e.target.value || null })}
              className="jj-input"
            >
              <option value="">— Sin campaña —</option>
              {campanas.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.nombre}
                </option>
              ))}
            </select>
          </Campo>
        )}
      </Placa>
    </aside>
  );
}

function ResumenValor({ etiqueta, valor, tono = 'neutro' }) {
  return (
    <div className="rounded border border-white/[0.06] px-2.5 py-2">
      <dt className="jj-etiqueta texto-entero">{etiqueta}</dt>
      <dd className={`mt-0.5 font-mincho text-xl font-bold ${tono === 'maldito' ? 'jj-texto-energia' : ''}`}>{valor}</dd>
    </div>
  );
}
