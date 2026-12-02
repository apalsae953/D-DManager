// Aplica el sistema activo antes de pintar, para evitar un parpadeo con el tema
// de D&D cuando el usuario había dejado Jujutsu Mode abierto.
//
// Está en un fichero aparte y no en línea dentro de index.html a propósito: así
// la Content-Security-Policy puede ser `script-src 'self'` sin necesidad de
// 'unsafe-inline' ni de un hash que habría que recalcular a mano cada vez que se
// tocara este código.
try {
  var sistemaGuardado = localStorage.getItem('app_sistema_activo');
  if (sistemaGuardado === 'jujutsu') {
    document.documentElement.dataset.sistema = 'jujutsu';
    document.title = 'Jujutsu Archive';
  }
} catch (e) {
  /* almacenamiento no disponible: se mantiene D&D por defecto */
}
