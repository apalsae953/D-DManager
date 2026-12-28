import { Bird, BookMarked, Cog, Droplets, Drama, Flame, Ghost, Leaf, Mountain, PawPrint, Skull, Sparkles, Sun, User, Wind } from 'lucide-react';
import { modificadorCaracteristica } from '../../motor/caracteristicas.js';
import { COLABORACION } from '../../datos/bichopedia/colaboraciones.js';
import { normalizar } from '../../dominio/busqueda.js';
import { FICHADAS } from '../../dominio/participantes.js';

// Cómo se enseña cada tipo de criatura de 5e. La clave va sin tildes.
const TIPOS = {
  aberracion: ['Aberración', Drama, '#7c5cbf'],
  bestia: ['Bestia', PawPrint, '#8a6a3f'],
  celestial: ['Celestial', Sun, '#c9a53a'],
  cieno: ['Cieno', Droplets, '#6d8f3a'],
  constructo: ['Constructo', Cog, '#7d8590'],
  dragon: ['Dragón', Flame, '#c2412d'],
  elemental: ['Elemental', Wind, '#3a8fa8'],
  feerico: ['Feérico', Sparkles, '#b0569b'],
  gigante: ['Gigante', Mountain, '#8f7766'],
  humanoide: ['Humanoide', User, '#9a7b52'],
  infernal: ['Infernal', Flame, '#a8322f'],
  monstruosidad: ['Monstruosidad', Bird, '#5f7f4f'],
  'no-muerto': ['Muerto viviente', Skull, '#6f7f8f'],
  planta: ['Planta', Leaf, '#4f8a45'],
};
const SIN_TIPO = ['Otras', Ghost, '#6f6a66'];
const OTROS_NOMBRES = { hada: 'feerico', 'muerto-viviente': 'no-muerto' };
export const claveTipo = (tipo) => {
  const clave = normalizar(tipo || '').trim().replace(/\s+/g, '-');
  return clave in TIPOS ? clave : OTROS_NOMBRES[clave] || 'otras';
};
const valorDe = (dato, campo) => Number(dato && typeof dato === 'object' ? dato[campo] : dato) || 10;

// Las criaturas de las reglas de 2024 pueden traer su propia iniciativa entre los rasgos.
export const iniciativaDe = (m) => {
  if (Number.isFinite(m.iniciativa)) return m.iniciativa;
  const propia = /^[+−-]\d+/.exec(m.habilidades_especiales?.find((h) => h.nombre === 'Iniciativa')?.descripcion || '')?.[0];
  return propia ? Number(propia.replace('−', '-')) : modificadorCaracteristica(m.caracteristicas?.des ?? 10);
};

export const etiquetaTipo = (tipo) => TIPOS[claveTipo(tipo)]?.[0] || tipo || '';

export function criaturasDnd(monstruos, usuarioId) {
  return monstruos.map((m) => {
    const grupo = claveTipo(m.tipo);
    const [etiqueta, Icono, color] = TIPOS[grupo] || [m.tipo || SIN_TIPO[0], ...SIN_TIPO.slice(1)];
    return {
      id: m.id || m.nombre,
      nombre: m.nombre,
      detalle: [etiqueta, m.tamano?.toLowerCase(), COLABORACION[m.colab]?.nombre].filter(Boolean).join(', '),
      grupo,
      desafio: Number(m.nivel_desafio) || 0,
      vida: valorDe(m.puntos_vida, 'promedio'),
      armadura: valorDe(m.clase_armadura, 'valor'),
      iniciativa: iniciativaDe(m),
      fichada: Boolean(m.colab),
      propia: Boolean(usuarioId) && m.propietario_id === usuarioId,
      color,
      Icono,
      extra: { monstruo_id: m.id || null },
    };
  });
}

export function gruposDnd(criaturas) {
  const hay = new Set(criaturas.map((c) => c.grupo));
  const grupos = Object.entries(TIPOS).filter(([clave]) => hay.has(clave)).map(([clave, [etiqueta, Icono]]) => [clave, etiqueta, Icono]);
  if (criaturas.some((c) => c.fichada)) grupos.unshift([FICHADAS, 'Fichadas en la Bichopedia', BookMarked]);
  return hay.has('otras') ? [...grupos, ['otras', SIN_TIPO[0], SIN_TIPO[1]]] : grupos;
}
