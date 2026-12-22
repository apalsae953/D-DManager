import { useState } from 'react';
import { Zap, Sparkles, Link2, Flame, Repeat, HeartCrack } from 'lucide-react';
import { CabeceraSeccion, Placa, Chip } from '../ui.jsx';
import {
  ENERGIA_MALDITA,
  MANIPULACION_EM,
  AVANCES,
  DOMINIO,
  REFINAMIENTO_DOMINIO,
  METODOS_REFINAMIENTO,
  CHOQUE_DOMINIOS,
  VOTOS_VINCULANTES,
  MAXIMO_RENDIMIENTO,
  DANO_MIEMBROS,
} from '../../../datos/jujutsu/reglas.js';

const SECCIONES = [
  { clave: 'energia', etiqueta: 'Energía Maldita', kanji: '呪力', Icono: Zap },
  { clave: 'avances', etiqueta: 'Avances', kanji: '覚醒', Icono: Repeat },
  { clave: 'dominio', etiqueta: 'Expansión de Dominio', kanji: '領域', Icono: Sparkles },
  { clave: 'votos', etiqueta: 'Votos Vinculantes', kanji: '束縛', Icono: Link2 },
  { clave: 'maximo', etiqueta: 'Máximo Rendimiento', kanji: '最大', Icono: Flame },
  { clave: 'miembros', etiqueta: 'Daño de Miembros', kanji: '四肢', Icono: HeartCrack },
];

// Compendio de reglas del sistema. Es material de consulta: reproduce las
// reglas del documento sin reinterpretarlas.
export function CompendioReglas() {
  const [seccion, setSeccion] = useState('energia');

  return (
    <div className="animate-jj-aparecer mx-auto max-w-5xl px-3 py-4 sm:px-6 sm:py-6">
      <CabeceraSeccion
        titulo="Compendio"
        personaje="higuruma"
        ladoPersonaje="izquierda"
        kanji="呪術理論"
        descripcion="Los entresijos de la hechicería: energía maldita, avances, dominios, votos y sus consecuencias."
      />

      <nav className="mb-5 flex flex-wrap gap-1.5" aria-label="Secciones del compendio">
        {SECCIONES.map(({ clave, etiqueta, kanji, Icono }) => (
          <button
            key={clave}
            type="button"
            onClick={() => setSeccion(clave)}
            aria-current={seccion === clave ? 'page' : undefined}
            className={`flex shrink-0 items-center gap-2 rounded-md border px-3 py-2.5 font-gotica text-xs font-bold transition-all sm:py-2 ${
              seccion === clave
                ? 'border-maldito-500/50 bg-maldito-500/10 text-maldito-200'
                : 'border-white/[0.06] text-[color:var(--jj-tinta-tenue)] hover:text-[color:var(--jj-tinta)]'
            }`}
          >
            <Icono className="h-3.5 w-3.5" />
            {etiqueta}
            <span aria-hidden="true" className="jj-kanji opacity-40">
              {kanji}
            </span>
          </button>
        ))}
      </nav>

      <div key={seccion} className="animate-jj-aparecer space-y-4">
        {seccion === 'energia' && <SeccionEnergia />}
        {seccion === 'avances' && <SeccionAvances />}
        {seccion === 'dominio' && <SeccionDominio />}
        {seccion === 'votos' && <SeccionVotos />}
        {seccion === 'maximo' && <SeccionMaximo />}
        {seccion === 'miembros' && <SeccionMiembros />}
      </div>
    </div>
  );
}

function Bloque({ titulo, kanji, children }) {
  return (
    <Placa className="relative overflow-hidden px-4 py-4 sm:px-5">
      {kanji && (
        <span aria-hidden="true" className="jj-kanji absolute -right-2 -top-5 text-6xl font-bold text-white/[0.035]">
          {kanji}
        </span>
      )}
      <div className="relative">
        {titulo && <h2 className="jj-titulo mb-3 text-lg">{titulo}</h2>}
        {children}
      </div>
    </Placa>
  );
}

function Lista({ items }) {
  return (
    <ul className="space-y-1.5">
      {items.map((item) => (
        <li key={item} className="flex gap-2 text-sm leading-relaxed text-[color:var(--jj-tinta-media)]">
          <span aria-hidden="true" className="mt-2 h-1 w-1 shrink-0 rounded-full bg-maldito-500" />
          {item}
        </li>
      ))}
    </ul>
  );
}

function SeccionEnergia() {
  return (
    <>
      <Bloque titulo="Energía Maldita" kanji="呪力">
        <p className="text-sm leading-relaxed text-[color:var(--jj-tinta-media)]">{ENERGIA_MALDITA.resumen}</p>
        <div className="mt-3 grid gap-2 sm:grid-cols-2">
          <div className="rounded border border-maldito-500/25 bg-maldito-500/[0.07] px-3 py-2.5">
            <span className="jj-etiqueta text-maldito-400">CD de Energía Maldita</span>
            <p className="mt-1 font-mincho text-sm font-bold">{ENERGIA_MALDITA.formulaCD}</p>
          </div>
          <div className="rounded border border-maldito-500/25 bg-maldito-500/[0.07] px-3 py-2.5">
            <span className="jj-etiqueta text-maldito-400">Ataque de Energía Maldita</span>
            <p className="mt-1 font-mincho text-sm font-bold">{ENERGIA_MALDITA.formulaAtaque}</p>
          </div>
        </div>

        <h3 className="jj-etiqueta mb-2 mt-5">Manipulación básica</h3>
        <div className="space-y-2">
          {ENERGIA_MALDITA.manipulacionBasica.map((m) => (
            <div key={m.nombre} className="rounded border border-white/[0.06] px-3 py-2.5">
              <p className="font-gotica text-sm font-bold">
                {m.etiqueta} <span className="font-normal text-[color:var(--jj-tinta-tenue)]">· {m.nombre}</span>
              </p>
              <p className="mt-1 text-xs leading-relaxed text-[color:var(--jj-tinta-media)]">{m.texto}</p>
            </div>
          ))}
        </div>

        <h3 className="jj-etiqueta mb-2 mt-5">Recuperación</h3>
        <Lista items={ENERGIA_MALDITA.recuperacion} />
      </Bloque>

      <Bloque titulo="Niveles de manipulación" kanji="操作">
        <div className="space-y-2">
          {MANIPULACION_EM.map((nivel) => (
            <div key={nivel.clave} className="rounded border border-white/[0.06] px-3 py-2.5">
              <div className="flex flex-wrap items-baseline gap-2">
                <span className="font-gotica text-sm font-bold text-maldito-200">{nivel.etiqueta}</span>
                <span className="text-[10px] text-[color:var(--jj-tinta-tenue)]">{nivel.nombre}</span>
                <Chip tono="sello">{nivel.requisito}</Chip>
              </div>
              <ul className="mt-2 space-y-1">
                {nivel.efectos.map((efecto) => (
                  <li key={efecto} className="flex gap-2 text-xs leading-relaxed text-[color:var(--jj-tinta-media)]">
                    <span aria-hidden="true" className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-maldito-500" />
                    {efecto}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </Bloque>
    </>
  );
}

function SeccionAvances() {
  return (
    <>
      <Bloque titulo="Avances" kanji="覚醒">
        <p className="text-sm leading-relaxed text-[color:var(--jj-tinta-media)]">{AVANCES.resumen}</p>
      </Bloque>

      <Bloque titulo={AVANCES.flashNegro.etiqueta} kanji="黒閃">
        <p className="text-sm leading-relaxed text-[color:var(--jj-tinta-media)]">{AVANCES.flashNegro.texto}</p>
        <p className="mt-3 rounded border border-maldicion-500/30 bg-maldicion-500/[0.07] px-3 py-2 text-sm text-maldicion-200">
          {AVANCES.flashNegro.efecto}
        </p>
      </Bloque>

      <Bloque titulo={AVANCES.tecnicaInversa.etiqueta} kanji="反転術式">
        <Chip tono="inversa" className="mb-3">
          {AVANCES.tecnicaInversa.formulaReserva}
        </Chip>
        <p className="text-sm leading-relaxed text-[color:var(--jj-tinta-media)]">{AVANCES.tecnicaInversa.obtencion}</p>
        <p className="mt-3 text-sm leading-relaxed text-[color:var(--jj-tinta-media)]">{AVANCES.tecnicaInversa.texto}</p>
        <p className="mt-3 text-sm leading-relaxed text-[color:var(--jj-tinta-media)]">
          {AVANCES.tecnicaInversa.agotamiento}
        </p>
      </Bloque>

      <Bloque titulo={AVANCES.zona.etiqueta} kanji="没入">
        <p className="text-sm leading-relaxed text-[color:var(--jj-tinta-media)]">{AVANCES.zona.texto}</p>
        <div className="mt-3 flex flex-wrap gap-1.5">
          {AVANCES.zona.beneficios.map((b) => (
            <Chip key={b} tono="maldito">
              {b}
            </Chip>
          ))}
        </div>
      </Bloque>
    </>
  );
}

function SeccionDominio() {
  return (
    <>
      <Bloque titulo="Expansión de Dominio" kanji="領域展開">
        <p className="text-sm leading-relaxed text-[color:var(--jj-tinta-media)]">{DOMINIO.resumen}</p>
        <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
          <DatoDominio etiqueta="Coste base" valor={`${DOMINIO.costeBase} EM`} />
          <DatoDominio etiqueta="Radio" valor={`${DOMINIO.radioPies} pies`} />
          <DatoDominio etiqueta="Duración" valor={DOMINIO.duracionBase} />
          <DatoDominio etiqueta="Acción" valor={DOMINIO.accionBase} />
        </div>
        <h3 className="jj-etiqueta mb-2 mt-5">Reglas básicas</h3>
        <Lista items={DOMINIO.reglasBase} />
        <p className="mt-4 rounded border border-maldicion-500/30 bg-maldicion-500/[0.07] px-3 py-2 text-xs leading-relaxed text-maldicion-200">
          <span className="font-bold">{DOMINIO.burnout.etiqueta}: </span>
          {DOMINIO.burnout.texto}
        </p>
      </Bloque>

      <Bloque titulo="Dominios letales y no letales" kanji="必中">
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="rounded border border-maldicion-500/25 bg-maldicion-500/[0.06] px-3 py-2.5">
            <p className="font-gotica text-sm font-bold text-maldicion-200">{DOMINIO.letal.etiqueta}</p>
            <p className="mt-1 text-xs leading-relaxed text-[color:var(--jj-tinta-media)]">{DOMINIO.letal.texto}</p>
          </div>
          <div className="rounded border border-inversa-500/25 bg-inversa-500/[0.06] px-3 py-2.5">
            <p className="font-gotica text-sm font-bold text-inversa-300">{DOMINIO.noLetal.etiqueta}</p>
            <p className="mt-1 text-xs leading-relaxed text-[color:var(--jj-tinta-media)]">{DOMINIO.noLetal.texto}</p>
            <ul className="mt-2 space-y-1">
              {DOMINIO.noLetal.opciones.map((opcion) => (
                <li key={opcion} className="flex gap-2 text-xs leading-relaxed text-[color:var(--jj-tinta-media)]">
                  <span aria-hidden="true" className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-inversa-500" />
                  {opcion}
                </li>
              ))}
            </ul>
          </div>
        </div>
        <h3 className="jj-etiqueta mb-2 mt-5">Puntos débiles</h3>
        <Lista items={DOMINIO.puntosDebiles} />
        <p className="mt-3 text-xs leading-relaxed text-[color:var(--jj-tinta-media)]">{DOMINIO.simple}</p>
      </Bloque>

      <Bloque titulo="Refinamiento" kanji="錬度">
        <div className="space-y-2">
          {REFINAMIENTO_DOMINIO.map((b) => (
            <div key={b.puntos} className="rounded border border-white/[0.06] px-3 py-2.5">
              <div className="flex items-baseline justify-between gap-2">
                <span className="font-gotica text-sm font-bold">
                  {b.etiqueta}
                  <span className="ml-2 font-normal text-[color:var(--jj-tinta-tenue)]">{b.nombre}</span>
                </span>
                <span className="shrink-0 font-mono text-[10px] text-maldito-400">{b.puntos} pts</span>
              </div>
              <p className="mt-1 text-xs leading-relaxed text-[color:var(--jj-tinta-media)]">{b.descripcion}</p>
            </div>
          ))}
        </div>

        <h3 className="jj-etiqueta mb-2 mt-5">Métodos de refinamiento</h3>
        <div className="space-y-2">
          {METODOS_REFINAMIENTO.map((m) => (
            <div key={m.nombre} className="rounded border border-white/[0.06] px-3 py-2.5">
              <div className="flex items-baseline justify-between gap-2">
                <span className="font-gotica text-sm font-bold">{m.etiqueta}</span>
                <span className="shrink-0 text-[10px] text-sello-300">{m.recompensa}</span>
              </div>
              <p className="mt-1 text-xs leading-relaxed text-[color:var(--jj-tinta-media)]">{m.descripcion}</p>
            </div>
          ))}
        </div>

        <h3 className="jj-etiqueta mb-2 mt-5">Choque de dominios</h3>
        <p className="mb-2 text-xs text-[color:var(--jj-tinta-media)]">
          Rondas necesarias para destruir el dominio rival según la ventaja en puntos de refinamiento.
        </p>
        <div className="jj-scroll overflow-x-auto">
          <table className="w-full min-w-[420px] text-xs">
            <thead>
              <tr className="border-b border-white/[0.08] text-left">
                <th className="jj-etiqueta py-1.5">Ventaja</th>
                {CHOQUE_DOMINIOS.map((c) => (
                  <th key={c.ventaja} className="py-1.5 text-center font-mono text-[color:var(--jj-tinta-media)]">
                    {c.ventaja === 100 ? '100+' : c.ventaja}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              <tr>
                <td className="jj-etiqueta py-1.5">Rondas</td>
                {CHOQUE_DOMINIOS.map((c) => (
                  <td key={c.ventaja} className="py-1.5 text-center font-mono font-bold text-maldito-300">
                    {c.rondas}
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      </Bloque>
    </>
  );
}

function DatoDominio({ etiqueta, valor }) {
  return (
    <div className="rounded border border-white/[0.06] px-2.5 py-2 text-center">
      <span className="jj-etiqueta block truncate">{etiqueta}</span>
      <span className="mt-0.5 block font-mincho text-sm font-bold">{valor}</span>
    </div>
  );
}

function SeccionVotos() {
  return (
    <>
      <Bloque titulo="Votos Vinculantes" kanji="束縛">
        <p className="text-sm leading-relaxed text-[color:var(--jj-tinta-media)]">{VOTOS_VINCULANTES.resumen}</p>
        <p className="mt-2 text-xs text-[color:var(--jj-tinta-tenue)]">{VOTOS_VINCULANTES.limite}</p>
        <p className="mt-3 border-l-2 border-maldicion-500/60 pl-3 text-sm italic text-maldicion-200">
          {VOTOS_VINCULANTES.regla}
        </p>
      </Bloque>

      <Bloque titulo="Ejemplos" kanji="契約">
        <h3 className="jj-etiqueta mb-2">Votos personales</h3>
        <div className="space-y-2">
          {VOTOS_VINCULANTES.ejemplosSolo.map((e) => (
            <TarjetaEjemploVoto key={e.nombre} ejemplo={e} />
          ))}
        </div>
        <h3 className="jj-etiqueta mb-2 mt-5">Votos múltiples</h3>
        <div className="space-y-2">
          {VOTOS_VINCULANTES.ejemplosMulti.map((e) => (
            <TarjetaEjemploVoto key={e.nombre} ejemplo={e} />
          ))}
        </div>
      </Bloque>

      <Bloque titulo="Romper un voto" kanji="破約">
        <p className="text-sm leading-relaxed text-[color:var(--jj-tinta-media)]">
          {VOTOS_VINCULANTES.consecuencias.texto}
        </p>
        <div className="mt-3 overflow-hidden rounded border border-maldicion-500/25">
          {VOTOS_VINCULANTES.consecuencias.tabla.map((fila) => (
            <div
              key={fila.tirada}
              className="flex gap-3 border-b border-white/[0.05] bg-maldicion-500/[0.04] px-3 py-2 text-sm last:border-0"
            >
              <span className="w-6 shrink-0 font-mono font-bold text-maldicion-400">{fila.tirada}</span>
              <span className="text-[color:var(--jj-tinta-media)]">{fila.desgracia}</span>
            </div>
          ))}
        </div>

        <h3 className="jj-etiqueta mb-2 mt-5">Avisos al crear tus propios votos</h3>
        <Lista items={VOTOS_VINCULANTES.avisos} />
      </Bloque>
    </>
  );
}

function TarjetaEjemploVoto({ ejemplo }) {
  return (
    <div className="rounded border border-white/[0.06] px-3 py-2.5">
      <div className="flex flex-wrap items-baseline gap-2">
        <span className="font-gotica text-sm font-bold">{ejemplo.etiqueta}</span>
        <span className="text-[10px] text-[color:var(--jj-tinta-tenue)]">{ejemplo.nombre}</span>
        {ejemplo.requisito && <Chip tono="sello">{ejemplo.requisito}</Chip>}
      </div>
      <p className="mt-1.5 text-xs leading-relaxed text-[color:var(--jj-tinta-media)]">
        <span className="jj-etiqueta">Condición · </span>
        {ejemplo.condicion}
      </p>
      <p className="mt-1 text-xs leading-relaxed text-[color:var(--jj-tinta-media)]">
        <span className="jj-etiqueta text-maldito-400">Beneficio · </span>
        {ejemplo.beneficio}
      </p>
      {ejemplo.penalizacion && (
        <p className="mt-1 text-xs leading-relaxed text-[color:var(--jj-tinta-media)]">
          <span className="jj-etiqueta text-maldicion-400">Penalización · </span>
          {ejemplo.penalizacion}
        </p>
      )}
    </div>
  );
}

function SeccionMaximo() {
  return (
    <Bloque titulo={MAXIMO_RENDIMIENTO.etiqueta} kanji="最大出力">
      <Chip tono="sello" className="mb-3">
        {MAXIMO_RENDIMIENTO.requisito}
      </Chip>
      <p className="text-sm leading-relaxed text-[color:var(--jj-tinta-media)]">{MAXIMO_RENDIMIENTO.texto}</p>
      <div className="mt-3">
        <Lista items={MAXIMO_RENDIMIENTO.opciones} />
      </div>

      <h3 className="jj-etiqueta mb-2 mt-5">Con técnicas de invocación de shikigami</h3>
      <p className="mb-2 text-xs text-[color:var(--jj-tinta-tenue)]">{MAXIMO_RENDIMIENTO.shikigami.requisito}</p>
      <Lista items={MAXIMO_RENDIMIENTO.shikigami.opciones} />
    </Bloque>
  );
}

function SeccionMiembros() {
  return (
    <Bloque titulo="Tabla de Daño de Miembros" kanji="四肢損傷">
      <p className="mb-4 text-xs italic text-[color:var(--jj-tinta-tenue)]">{DANO_MIEMBROS.nota}</p>
      <div className="jj-scroll overflow-x-auto">
        <table className="w-full min-w-[640px] text-left text-xs">
          <thead>
            <tr className="border-b border-white/[0.08]">
              <th className="jj-etiqueta py-2 pr-3">Tirada</th>
              <th className="jj-etiqueta py-2 pr-3">Parte</th>
              <th className="jj-etiqueta py-2 pr-3">Daño requerido</th>
              <th className="jj-etiqueta py-2 pr-3">Roto</th>
              <th className="jj-etiqueta py-2">Perdido</th>
            </tr>
          </thead>
          <tbody>
            {DANO_MIEMBROS.tabla.map((fila) => (
              <tr key={fila.tirada} className="border-b border-white/[0.05] last:border-0">
                <td className="py-2 pr-3 font-mono font-bold text-maldicion-400">{fila.tirada}</td>
                <td className="py-2 pr-3 font-gotica font-bold">{fila.parte}</td>
                <td className="py-2 pr-3 font-mono text-[color:var(--jj-tinta-media)]">{fila.danoRequerido}</td>
                <td className="py-2 pr-3 text-[color:var(--jj-tinta-media)]">{fila.roto}</td>
                <td className="py-2 text-[color:var(--jj-tinta-media)]">{fila.perdido}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Bloque>
  );
}
