// Capítulos de las normas oficiales (`public/normas/`). Lo ya descargado se
// recuerda mientras la página esté abierta.
const descargas = new Map();

export function leerCapitulo(ruta) {
  if (!descargas.has(ruta)) {
    const pedido = fetch(`/normas/${ruta}.json`).then((r) => {
      if (!r.ok) throw new Error(`No se ha podido abrir ${ruta}`);
      return r.json();
    });
    pedido.catch(() => descargas.delete(ruta));
    descargas.set(ruta, pedido);
  }
  return descargas.get(ruta);
}
