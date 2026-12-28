// Aplica el sistema activo y los ajustes visuales antes de pintar, para que la
// página no salte de un aspecto a otro mientras carga.
//
// Está en un fichero aparte y no en línea dentro de index.html a propósito: así
// la Content-Security-Policy puede ser `script-src 'self'` sin necesidad de
// 'unsafe-inline' ni de un hash que habría que recalcular a mano cada vez que se
// tocara este código.
//
// Los nombres de los atributos son los de `aplicarAjustes` (src/servicios/ajustes.js).
try {
  var datos = document.documentElement.dataset;
  var ajustes = JSON.parse(localStorage.getItem('ajustes')) || {};
  var titulos = { jujutsu: 'Jujutsu Archive', tierramedia: 'Tierra Media' };
  var modo = ajustes.modoInicial === 'dnd' || titulos[ajustes.modoInicial] ? ajustes.modoInicial : localStorage.getItem('app_sistema_activo');
  if (modo === 'jujutsu' || modo === 'tierramedia') {
    datos.sistema = modo;
    document.title = titulos[modo];
  }
  if (ajustes.ilustraciones === false) datos.ilustraciones = 'no';
  if (ajustes.animaciones === false) datos.animaciones = 'no';
  if (ajustes.letra === 'grande' || ajustes.letra === 'enorme') datos.letra = ajustes.letra;
  if (ajustes.letraSencilla) datos.letraSencilla = 'si';
  if (ajustes.contraste) datos.contraste = 'alto';
  if (ajustes.acento && ajustes.acento !== 'propio') datos.acento = ajustes.acento;
  if (ajustes.botonDados === 'izquierda' || ajustes.botonDados === 'oculto') datos.botonDados = ajustes.botonDados;
} catch (e) {
  /* almacenamiento no disponible: se mantiene D&D por defecto */
}
