// Búsqueda por texto sin tildes ni mayúsculas, compartida por todos los modos.

export const normalizar = (texto) =>
  String(texto ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();

// Más puntos cuanto antes aparece lo buscado; 0 si no coincide.
function puntuar(elemento, palabras, frase) {
  const titulo = normalizar(elemento.titulo);
  const resto = normalizar(`${elemento.subtitulo || ''} ${elemento.claves || ''}`);
  if (!palabras.every((p) => titulo.includes(p) || resto.includes(p))) return 0;
  if (titulo === frase) return 100;
  if (titulo.startsWith(frase)) return 80;
  if (titulo.split(/\s+/).some((t) => t.startsWith(palabras[0]))) return 60;
  return titulo.includes(palabras[0]) ? 40 : 15;
}

// `elementos`: [{ id, grupo, titulo, subtitulo, claves }]. Devuelve grupos ya
// ordenados: el que tiene la mejor coincidencia va primero.
export function buscar(elementos, consulta, porGrupo = 6) {
  const frase = normalizar(consulta);
  if (!frase) return [];
  const palabras = frase.split(/\s+/);
  const grupos = new Map();
  for (const elemento of elementos) {
    const puntos = puntuar(elemento, palabras, frase);
    if (!puntos) continue;
    if (!grupos.has(elemento.grupo)) grupos.set(elemento.grupo, []);
    grupos.get(elemento.grupo).push({ elemento, puntos });
  }
  return [...grupos.entries()]
    .map(([grupo, lista]) => {
      lista.sort((a, b) => b.puntos - a.puntos || a.elemento.titulo.localeCompare(b.elemento.titulo, 'es'));
      return { grupo, mejor: lista[0].puntos, total: lista.length, elementos: lista.slice(0, porGrupo).map((x) => x.elemento) };
    })
    .sort((a, b) => b.mejor - a.mejor);
}

// Las campañas de una persona como elementos del buscador. Una que dirige y en la que
// también juega sale una sola vez, como suya.
export function campanasParaBuscar(dirigidas = [], jugadas = [], Icono, abrir) {
  const suyas = new Set(dirigidas.map((c) => c.id));
  const elemento = (jugando) => (c) => ({
    id: `campana-${c.id}`,
    grupo: 'Campañas',
    titulo: c.nombre || 'Sin nombre',
    subtitulo: jugando ? 'Juegas en ella' : 'La diriges',
    Icono,
    alElegir: () => abrir(c, { jugando }),
  });
  return [...dirigidas.map(elemento(false)), ...jugadas.filter((c) => !suyas.has(c.id)).map(elemento(true))];
}
