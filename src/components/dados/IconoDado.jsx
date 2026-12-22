// Silueta de cada dado con su número dentro: sus caras o lo que ha sacado.
const SILUETAS = {
  4: { d: 'M20 4 37 34H3Z', y: 27 },
  6: { d: 'M6 6h28v28H6Z', y: 20 },
  8: { d: 'M20 2 36 20 20 38 4 20Z', y: 20 },
  10: { d: 'M20 2 37 23 20 38 3 23Z', y: 21 },
  12: { d: 'M20 3 37.5 15.7 30.8 36H9.2L2.5 15.7Z', y: 21.5 },
  20: { d: 'M20 2 35.6 11v18L20 38 4.4 29V11Z', y: 20 },
  100: { d: 'M23 2 39 20 23 38 7 20ZM15 4 1 20l14 16', x: 23, y: 20 },
};

export function IconoDado({ caras, valor = caras, className = '' }) {
  const { d, x = 20, y } = SILUETAS[caras];
  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden="true">
      <path d={d} fill="currentColor" fillOpacity="0.14" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
      <text x={x} y={y} textAnchor="middle" dominantBaseline="central" fill="currentColor" fontSize={valor > 99 ? 10.5 : 13} fontWeight="700">
        {valor}
      </text>
    </svg>
  );
}
