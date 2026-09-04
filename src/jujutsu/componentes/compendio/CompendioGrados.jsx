import { CabeceraSeccion, Placa, Chip } from '../ui.jsx';
import { GRADOS, ASCENSO_DE_GRADO } from '../../../datos/jujutsu/grados.js';

// Escalafón de grados: la misma clasificación se aplica a hechiceros,
// maldiciones, objetos y herramientas malditas.
export function CompendioGrados() {
  return (
    <div className="animate-jj-aparecer mx-auto max-w-5xl px-3 py-4 sm:px-6 sm:py-6">
      <CabeceraSeccion
        titulo="Grados"
        kanji="等級"
        descripcion="El grado clasifica la fuerza de hechiceros, espíritus malditos, objetos y herramientas. Las maldiciones se gradúan por la amenaza que suponen; los hechiceros, por su capacidad de exorcizarlas."
      />

      <ol className="relative space-y-3 pl-6">
        {/* Eje vertical del escalafón */}
        <span
          aria-hidden="true"
          className="absolute bottom-4 left-[7px] top-4 w-px"
          style={{ background: 'linear-gradient(180deg, #8f8ca3, #a855f7, #e11d2e)' }}
        />

        {GRADOS.map((grado) => (
          <li key={grado.clave} className="relative">
            <span
              aria-hidden="true"
              className="absolute -left-6 top-5 h-3.5 w-3.5 rounded-full border-2"
              style={{ borderColor: grado.color, backgroundColor: 'var(--jj-vacio)', boxShadow: `0 0 12px -2px ${grado.color}` }}
            />

            <Placa
              className="relative overflow-hidden px-4 py-4 sm:px-5"
              style={{ borderColor: `${grado.color}2e` }}
            >
              <span
                aria-hidden="true"
                className="jj-kanji absolute -right-3 -top-6 text-[6.5rem] font-bold"
                style={{ color: `${grado.color}10` }}
              >
                {grado.kanji}
              </span>

              <div className="relative flex flex-wrap items-baseline gap-3">
                <h2 className="font-mincho text-2xl font-bold" style={{ color: grado.color }}>
                  {grado.nombre}
                </h2>
                <span className="jj-kanji text-lg" style={{ color: `${grado.color}bb` }}>
                  {grado.kanji}
                </span>
                <Chip>{grado.referencia}</Chip>
                <Chip>{grado.referenciaNivel}</Chip>
                <Chip tono="sello">Herramientas: {grado.rarezaHerramienta}</Chip>
              </div>

              <p className="relative mt-2 text-sm text-[color:var(--jj-tinta-media)]">{grado.descripcion}</p>

              <p
                className="relative mt-3 border-l-2 pl-3 text-sm italic text-[color:var(--jj-tinta-tenue)]"
                style={{ borderColor: `${grado.color}66` }}
              >
                «{grado.benchmark}»
              </p>
            </Placa>
          </li>
        ))}
      </ol>

      <Placa className="mt-6 px-4 py-4 sm:px-5">
        <h2 className="jj-etiqueta mb-3">Ascenso de grado</h2>
        <ol className="space-y-2">
          {ASCENSO_DE_GRADO.map((paso, i) => (
            <li key={paso} className="flex gap-3 text-sm leading-relaxed text-[color:var(--jj-tinta-media)]">
              <span className="shrink-0 font-mincho text-lg font-bold text-maldito-400">{i + 1}</span>
              <span className="min-w-0 pt-0.5">{paso}</span>
            </li>
          ))}
        </ol>
      </Placa>
    </div>
  );
}
