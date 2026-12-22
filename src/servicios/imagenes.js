// Las fotos se guardan dentro de la ficha, así que van reducidas: la de un móvil
// ocupa varios megas y con una sola se llena el espacio que da el navegador.
const LADO_RETRATO = 800;
const PESO_ADMITIDO = 400_000;
const NO_SE_LEE = 'No se ha podido leer la imagen. Prueba con un JPG o un PNG.';

export const retratoPesado = (retrato) =>
  typeof retrato === 'string' && retrato.startsWith('data:') && retrato.length > PESO_ADMITIDO;

const abrirImagen = (url) =>
  new Promise((resolver, rechazar) => {
    const imagen = new Image();
    imagen.onload = () => resolver(imagen);
    imagen.onerror = () => rechazar(new Error(NO_SE_LEE));
    imagen.src = url;
  });

// Admite un archivo o una imagen ya incrustada y devuelve otra incrustada.
export async function reducirImagen(origen, { lado = LADO_RETRATO, formato = 'image/webp', calidad = 0.82 } = {}) {
  const incrustada = typeof origen === 'string';
  if (!incrustada && !origen?.type?.startsWith('image/')) throw new Error(NO_SE_LEE);
  const url = incrustada ? origen : URL.createObjectURL(origen);
  try {
    const imagen = await abrirImagen(url);
    // Un SVG puede no traer medidas.
    const ancho = imagen.naturalWidth || lado;
    const alto = imagen.naturalHeight || lado;
    const escala = Math.min(1, lado / Math.max(ancho, alto));
    const lienzo = document.createElement('canvas');
    lienzo.width = Math.max(1, Math.round(ancho * escala));
    lienzo.height = Math.max(1, Math.round(alto * escala));
    const pincel = lienzo.getContext('2d');
    pincel.drawImage(imagen, 0, 0, lienzo.width, lienzo.height);
    if (formato !== 'image/jpeg') {
      const salida = lienzo.toDataURL(formato, calidad);
      // Safari no sabe escribir WebP y devuelve un PNG, que pesa mucho más.
      if (salida.startsWith(`data:${formato}`)) return salida;
    }
    // JPEG no tiene transparencia: se rellena por detrás con el fondo de la web.
    pincel.globalCompositeOperation = 'destination-over';
    pincel.fillStyle = '#14100f';
    pincel.fillRect(0, 0, lienzo.width, lienzo.height);
    return lienzo.toDataURL('image/jpeg', calidad);
  } finally {
    if (!incrustada) URL.revokeObjectURL(url);
  }
}
