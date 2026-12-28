// Una imagen del modo en su sitio. Las de serie son figuras recortadas: salen de lo negro con
// una luz detrás. La que ponga cada uno en su lugar es una foto y ocupa todo el hueco.
// Quien la usa dice cómo de grande va con una clase (`.portada-jj`, `.tm-cabecera`…).
export function Figura({ foto, mini, className = '' }) {
  const direccion = mini ? foto.mini : foto.imagen;
  if (foto.propia) return <img src={direccion} alt="" draggable={false} className={`escena-foto ${className}`} style={{ objectPosition: foto.foco }} />;
  return (
    <span className={`escena-foto tm-figura es-${foto.clave} ${className}`} aria-hidden="true">
      <span className="tm-figura-cuerpo" style={{ '--forma': `url("${direccion}")` }}>
        <img src={direccion} alt="" draggable={false} />
      </span>
    </span>
  );
}
