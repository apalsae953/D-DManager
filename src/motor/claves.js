// La misma clase puede llegar como «Clérigo» (asistente) o «clerigo» (desplegable
// de la ficha). Las tablas del motor usan la segunda forma: sin tildes ni mayúsculas.
export const claveDe = (nombre) =>
  String(nombre ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
