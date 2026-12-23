import { cifrasDeHerramienta } from '../motor/armas.js';
import { Chip } from './ui.jsx';

const ELEGIR = { todas: 'El del arma que elijas', arrojadizas: 'El del arma arrojadiza que elijas' };

// Daño, bonificadores y propiedades de una herramienta maldita. No pinta nada si
// el manual no le da cifras.
export function CifrasHerramienta({ herramienta }) {
  const c = cifrasDeHerramienta(herramienta);
  if (!c) return null;
  const { arma, bono, extra, ca, sinArmadura, escudo } = c;
  const danio = arma ? `${arma.danio} ${arma.tipo}` : ELEGIR[c.elegir];
  const armadura = sinArmadura
    ? `CA ${sinArmadura.base}${sinArmadura.tope === 0 ? '' : ` + Destreza${sinArmadura.tope ? ` (máximo +${sinArmadura.tope})` : ''}`} sin armadura`
    : [escudo && 'Escudo: +2 a la CA', ca && `+${ca} a la CA`].filter(Boolean).join('. ');

  return (
    <div className="mt-2.5 space-y-1.5 rounded border border-white/[0.08] bg-black/20 px-3 py-2 text-sm">
      {danio && (
        <p>
          <span className="jj-etiqueta">Daño </span>
          <b className="text-maldito-200">{danio}</b>
          {extra && (
            <b className="text-maldicion-300">
              {' '}
              + {extra.danio} {extra.tipo}
              {extra.cuando ? ` (${extra.cuando})` : ''}
            </b>
          )}
        </p>
      )}
      {bono > 0 && (
        <p>
          <span className="jj-etiqueta">Bonificador </span>
          <b>+{bono}</b> al ataque y al daño
        </p>
      )}
      {armadura && <p className="font-bold">{armadura}</p>}
      {(c.otros || []).map((o) => (
        <p key={o.nombre} className="text-[color:var(--jj-tinta-media)]">
          {o.nombre}: <b className="text-[color:var(--jj-tinta)]">{o.danio}</b> {o.tipo}
          {o.detalle ? `, ${o.detalle}` : ''}
        </p>
      ))}
      {(c.nota || c.especial) && <p className="text-xs text-[color:var(--jj-tinta-media)]">{[c.nota, c.especial].filter(Boolean).join(' ')}</p>}
      {c.propiedades.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {c.propiedades.map((p) => (
            <Chip key={p}>{p}</Chip>
          ))}
        </div>
      )}
    </div>
  );
}
