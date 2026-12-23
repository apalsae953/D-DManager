import { Heart, Shield, Zap } from 'lucide-react';
import { modificadorCaracteristica } from '../../../motor/caracteristicas.js';
import { PX_POR_NIVEL_DESAFIO } from '../../../motor/datos/tablasEncuentro.js';
import { desafioNumerico } from '../../motor/maldiciones.js';

const CARACTERISTICAS = ['FUE', 'DES', 'CON', 'INT', 'SAB', 'CAR'];
const conSigno = (n) => (n < 0 ? `−${-n}` : `+${n}`);

// «Ataque de arma…:» e «Impacto:» van en cursiva, como en la ficha original.
const MARCAS = /(Ataque de (?:arma|conjuro)[^:.]*:|Impacto:)/;

// Ficha de combate completa de una maldición del documento, con el mismo orden
// que la original.
export function FichaMaldicion({ ficha }) {
  const px = PX_POR_NIVEL_DESAFIO[desafioNumerico(ficha.desafio)] ?? 0;
  const lineas = [
    ['Velocidad', ficha.velocidad],
    ['Tiradas de salvación', ficha.salvaciones],
    ['Habilidades', ficha.habilidades],
    ['Vulnerable al daño', ficha.vulnerabilidades],
    ['Resistente al daño', ficha.resistencias],
    ['Inmune al daño', ficha.inmunidades],
    ['Inmune a los estados', ficha.inmunidadesEstado],
    ['Sentidos', ficha.sentidos],
    ['Idiomas', '—'],
    ['Desafío', `${ficha.desafio} (${px.toLocaleString('es-ES')} PX)`],
  ].filter(([, valor]) => valor);

  return (
    <div className="mt-4 space-y-5">
      <p className="text-sm italic text-[color:var(--jj-tinta-media)]">{ficha.tipo}</p>

      <div className="grid grid-cols-3 gap-2">
        <ValorFicha etiqueta="Puntos de vida" valor={ficha.pv} nota={ficha.formulaPv} />
        <ValorFicha etiqueta="Clase de armadura" valor={ficha.ca} nota={ficha.notaCa} />
        <ValorFicha etiqueta="Energía maldita" valor={ficha.em ?? '—'} />
      </div>

      <div className="grid grid-cols-6 gap-1 sm:gap-2">
        {ficha.car.map((valor, i) => (
          <div key={CARACTERISTICAS[i]} className="rounded border border-white/[0.06] py-2 text-center">
            <span className="jj-etiqueta block" style={{ letterSpacing: '0.04em' }}>{CARACTERISTICAS[i]}</span>
            <span className="mt-0.5 block font-mincho text-lg font-bold leading-tight">{valor}</span>
            <span className="block text-xs text-maldito-300">{conSigno(modificadorCaracteristica(valor))}</span>
          </div>
        ))}
      </div>

      <dl className="space-y-1.5 text-sm leading-relaxed">
        {lineas.map(([etiqueta, valor]) => (
          <div key={etiqueta}>
            <dt className="inline font-bold">{etiqueta}: </dt>
            <dd className="inline text-[color:var(--jj-tinta-media)]">{valor}</dd>
          </div>
        ))}
      </dl>

      <Apartado titulo="Rasgos" rasgos={ficha.rasgos} />
      <Apartado titulo="Acciones" rasgos={ficha.acciones} />
      <Apartado titulo="Acciones adicionales" rasgos={ficha.accionesAdicionales} />
      <Apartado titulo="Reacciones" rasgos={ficha.reacciones} />
      <Apartado titulo="Acciones legendarias" intro={ficha.introLegendarias} rasgos={ficha.accionesLegendarias} />
    </div>
  );
}

// Vida, armadura y energía en una línea, para las tarjetas.
export function CifrasMaldicion({ maldicion }) {
  const { puntosGolpe, claseArmadura, energiaMaldita } = maldicion;
  if (!puntosGolpe && !claseArmadura && !energiaMaldita) return null;
  return (
    <span className="mt-2.5 flex flex-wrap gap-x-3 gap-y-1 text-xs text-[color:var(--jj-tinta-media)]">
      {puntosGolpe && (
        <span className="inline-flex items-center gap-1">
          <Heart className="h-3 w-3 text-maldicion-400" /> {puntosGolpe} PV
        </span>
      )}
      {claseArmadura && (
        <span className="inline-flex items-center gap-1">
          <Shield className="h-3 w-3" /> CA {claseArmadura}
        </span>
      )}
      {energiaMaldita && (
        <span className="inline-flex items-center gap-1">
          <Zap className="h-3 w-3 text-maldito-400" /> {energiaMaldita} EM
        </span>
      )}
    </span>
  );
}

export function ValorFicha({ etiqueta, valor, nota }) {
  return (
    <div className="rounded border border-white/[0.06] px-2.5 py-2 text-center">
      <span className="jj-etiqueta block texto-entero">{etiqueta}</span>
      <span className="mt-0.5 block font-mincho text-lg font-bold">{valor}</span>
      {nota && <span className="block text-[11px] text-[color:var(--jj-tinta-tenue)]">{nota}</span>}
    </div>
  );
}

function Apartado({ titulo, intro, rasgos }) {
  if (!rasgos?.length) return null;
  return (
    <section>
      <h4 className="jj-etiqueta border-b border-white/[0.08] pb-1.5">{titulo}</h4>
      {intro && <p className="mt-2 text-sm leading-relaxed text-[color:var(--jj-tinta-media)]">{intro}</p>}
      <dl className="mt-2.5 space-y-3">
        {rasgos.map((r) => (
          <div key={r.nombre}>
            <dt className="text-sm font-bold">
              {r.etiqueta} <span className="text-[11px] font-normal italic text-[color:var(--jj-tinta-tenue)]">{r.nombre}</span>
            </dt>
            <dd className="mt-0.5 whitespace-pre-line text-sm leading-relaxed text-[color:var(--jj-tinta-media)]">
              {r.texto.split(MARCAS).map((trozo, i) => (i % 2 ? <em key={i}>{trozo}</em> : trozo))}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
