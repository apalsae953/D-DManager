import { Check, Copy } from 'lucide-react';
import { MEDIDA_RETRATO, medidaDeEstaPantalla, textoMedida, textoParaEntrada, textoParaRetrato } from '../../dominio/medidasImagen.js';
import { useCopiar } from '../../hooks/useCopiar.js';

// Dibujo de la imagen ideal: dónde va la cara y qué franja enseñan las listas.
function FiguraRetrato() {
  return (
    <svg viewBox="0 0 60 80" aria-hidden="true" className="im-figura">
      <rect x="1" y="17" width="58" height="24" className="es-franja" />
      <circle cx="30" cy="29" r="9.5" className="es-tema" />
      <path d="M10 79c0-18 8-34 20-34s20 16 20 34z" className="es-tema" />
      <rect x="1" y="1" width="58" height="78" rx="4" className="es-marco" />
    </svg>
  );
}

// Y la de una entrada: lo importante arriba y el título, que pone la web, abajo.
function FiguraEntrada({ medida }) {
  const escala = 80 / Math.max(medida.ancho, medida.alto);
  const [w, h] = [medida.ancho * escala, medida.alto * escala];
  return (
    <svg viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="xMidYMin meet" aria-hidden="true" className="im-figura">
      <circle cx={w / 2} cy={h * 0.38} r={Math.min(w, h) * 0.24} className="es-tema" />
      <rect x="1" y={h * 0.7} width={w - 2} height={h * 0.3 - 1} className="es-franja" />
      <rect x={w * 0.28} y={h * 0.8} width={w * 0.44} height="4" rx="2" className="es-titulo" />
      <rect x="1" y="1" width={w - 2} height={h - 2} rx="4" className="es-marco" />
    </svg>
  );
}

function Medidas({ figura, medida, texto, children }) {
  const [copiado, copiar] = useCopiar();
  return (
    <section className="im-medidas" aria-label="Medidas recomendadas">
      {figura}
      <div>
        <p className="im-cifra">
          <b>
            {medida.ancho} × {medida.alto} px
          </b>{' '}
          {medida.forma}, {medida.proporcion}
        </p>
        {children}
        <button type="button" className="pz-btn" onClick={() => copiar(texto)}>
          {copiado ? <Check aria-hidden="true" /> : <Copy aria-hidden="true" />} {copiado ? 'Copiado' : 'Copiar texto para una IA'}
        </button>
      </div>
    </section>
  );
}

export function MedidasRetrato({ sistema, descripcion }) {
  return (
    <Medidas figura={<FiguraRetrato />} medida={MEDIDA_RETRATO} texto={textoParaRetrato(sistema, descripcion)}>
      <p>La cara, centrada y a un tercio de la altura: en las listas solo se ve la franja marcada.</p>
      <p>Sirve cualquier JPG, PNG o WebP. Desde 600 × 800 px se ve nítida, y si es más grande se reduce sola.</p>
    </Medidas>
  );
}

export function MedidasEntrada({ sistema }) {
  const { medida, otra } = medidaDeEstaPantalla();
  return (
    <Medidas figura={<FiguraEntrada medida={medida} />} medida={medida} texto={textoParaEntrada(sistema, medida)}>
      <p>Es lo ideal para esta pantalla. Lo importante, en la mitad de arriba: abajo va el título.</p>
      <p>
        Para {otra.aparato}, {textoMedida(otra)}. Cada aparato recuerda la que elijas en él.
      </p>
    </Medidas>
  );
}
