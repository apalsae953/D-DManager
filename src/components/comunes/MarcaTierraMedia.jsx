// Sello del modo Tierra Media: una montaña, una estrella y el camino que sube.
export function SelloTierraMedia({ className = '' }) {
  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden="true" fill="none" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="20" cy="20" r="17.5" fill="#1b231d" stroke="#c9a24b" strokeWidth="1.3" />
      <circle cx="20" cy="20" r="14.8" stroke="#c9a24b" strokeWidth="0.5" opacity="0.55" />
      <path d="M8.5 27.5 16 14.5l4 6.2 3.4-4.4 8.1 11.2" stroke="#ece3cd" strokeWidth="1.5" />
      <path d="M14 18l2 1.6 2-1.9" stroke="#ece3cd" strokeWidth="1" />
      <path d="M20 33.5c-3.4-2 3.8-2.8.6-5 -2.6-1.8 1.8-2.6.6-4.6" stroke="#c9a24b" strokeWidth="1.2" strokeDasharray="0.1 2.1" />
      <path className="sello-estrella" d="M25 6.6l.8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8z" fill="#f0d48a" />
    </svg>
  );
}
