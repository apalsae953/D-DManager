// Qué medidas conviene que tenga cada imagen, qué parte se ve de la que ya hay y el
// texto para pedírsela a una IA.

export const MEDIDA_RETRATO = { ancho: 1200, alto: 1600, proporcion: '3:4', forma: 'vertical' };

const ORDENADOR = { ancho: 1920, alto: 1080, proporcion: '16:9', forma: 'horizontal' };
const MOVIL = { ancho: 1080, alto: 1920, proporcion: '9:16', forma: 'vertical' };
// `desde` es la proporción (ancho entre alto) de pantalla a partir de la que se usa.
const PANTALLAS = [
  { desde: 2, medida: { ancho: 2520, alto: 1080, proporcion: '21:9', forma: 'muy horizontal' } },
  { desde: 1.45, medida: ORDENADOR },
  { desde: 1, medida: { ancho: 1600, alto: 1200, proporcion: '4:3', forma: 'horizontal' } },
  { desde: 0.65, medida: MEDIDA_RETRATO },
  { desde: 0, medida: MOVIL },
];

// La medida para llenar esta pantalla y la del otro tipo de aparato: en cada uno se
// elige la suya. Un móvil cuenta como vertical aunque esté tumbado.
export function medidasEntrada({ ancho, alto }) {
  const corto = Math.min(ancho, alto);
  const proporcion = corto < 600 ? corto / Math.max(ancho, alto) : ancho / alto;
  const { medida } = PANTALLAS.find((p) => proporcion >= p.desde) || PANTALLAS[1];
  return { medida, otra: proporcion >= 1 ? { aparato: 'el móvil', ...MOVIL } : { aparato: 'el ordenador', ...ORDENADOR } };
}

export const medidaDeEstaPantalla = () => medidasEntrada({ ancho: window.screen.width, alto: window.screen.height });

export const textoMedida = ({ ancho, alto, proporcion, forma }) => `${ancho} × ${alto} px, ${forma} (${proporcion})`;

// Qué parte de la imagen queda a la vista al llenar un marco, de 0 a 1.
export function parteVisible(imagen, marco) {
  const a = imagen.ancho / imagen.alto;
  const b = marco.ancho / marco.alto;
  return Math.min(a / b, b / a);
}

// Lo que hay que saber de una imagen ya puesta. `lado` es lo mínimo que tiene que
// medir su lado largo para no verse borrosa.
export function revisarImagen(imagen, marco, lado) {
  if (Math.max(imagen.ancho, imagen.alto) < lado) {
    return { bien: false, texto: `Es pequeña (${imagen.ancho} × ${imagen.alto} px): en grande se verá borrosa.` };
  }
  const visible = parteVisible(imagen, marco);
  if (visible >= 0.7) return { bien: true, texto: 'Tiene buena forma: se ve casi entera.' };
  const ancha = imagen.ancho / imagen.alto > marco.ancho / marco.alto;
  return { bien: false, texto: `Es demasiado ${ancha ? 'ancha' : 'alta'}: ${ancha ? 'se recortan los lados' : 'se recorta por arriba y por abajo'} y solo se ve el ${Math.round(visible * 100)} %.` };
}

// --- Encuadre ----------------------------------------------------------------

// El punto de la imagen que no se puede perder al recortarla, en tantos por ciento.
export const FOCO_RETRATO = { x: 50, y: 30 }; // donde suele estar la cara
export const FOCO_ENTRADA = { x: 50, y: 50 };

const entre0y100 = (n) => Math.min(100, Math.max(0, n));
const EMPUJE = 1.45;

export function leerFoco(foco, base) {
  const [x, y] = [foco?.x, foco?.y].map(Number);
  return foco && Number.isFinite(x) && Number.isFinite(y) ? { x: entre0y100(x), y: entre0y100(y) } : base;
}

// `object-position` que deja ese punto hacia el centro del marco. Con el tanto por
// ciento tal cual, una cara cerca del borde saldría cortada en las franjas estrechas.
export function posicionDe(foco, base = FOCO_RETRATO) {
  const { x, y } = leerFoco(foco, base);
  const llevar = (n) => Math.round(entre0y100(50 + (n - 50) * EMPUJE));
  return `${llevar(x)}% ${llevar(y)}%`;
}

// --- Texto para una IA -------------------------------------------------------

const ESTILOS = { dnd: 'fantasía épica, pintura digital', jujutsu: 'anime oscuro, con energía maldita', tierramedia: 'fantasía épica realista, luz natural y paisajes de montaña' };
const medidasEnPalabras = ({ ancho, alto, proporcion, forma }) => `${forma} en proporción ${proporcion} (${ancho} × ${alto} píxeles)`;

export function textoParaRetrato(sistema, descripcion) {
  return [
    `Retrato ${medidasEnPalabras(MEDIDA_RETRATO)}.`,
    'Un solo personaje, de frente o de tres cuartos, de cintura para arriba.',
    'La cara entera, centrada y a un tercio de la altura, con aire por encima de la cabeza.',
    'Fondo sencillo. Sin texto, marcos, bordes ni marcas de agua.',
    `Personaje: ${descripcion ? `${descripcion}. ` : ''}[describe aquí su aspecto].`,
    `Estilo: ${ESTILOS[sistema] || ESTILOS.dnd}.`,
  ].join('\n');
}

export function textoParaEntrada(sistema, medida) {
  return [
    `Ilustración ${medidasEnPalabras(medida)} para llenar una pantalla.`,
    'Lo importante, centrado y en la mitad de arriba.',
    'La parte de abajo, oscura y despejada, porque encima va un título.',
    'Sin texto, marcos, bordes ni marcas de agua.',
    'Escena: [describe aquí lo que quieres ver].',
    `Estilo: ${ESTILOS[sistema] || ESTILOS.dnd}.`,
  ].join('\n');
}
