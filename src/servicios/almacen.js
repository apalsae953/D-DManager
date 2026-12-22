// Guarda en el navegador sin romper nada si no hay sitio o está desactivado.
// Un error aquí dentro de un efecto de React deja la página entera en blanco.
export function guardarLocal(clave, valor) {
  try {
    if (valor === null || valor === undefined) localStorage.removeItem(clave);
    else localStorage.setItem(clave, typeof valor === 'string' ? valor : JSON.stringify(valor));
    return true;
  } catch {
    return false;
  }
}
