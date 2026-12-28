import { useMemo } from 'react';
import { Backpack, BookOpen, CircleHelp, Compass, Flag, Hammer, Map, Mountain, Skull, Sparkles, TriangleAlert, User } from 'lucide-react';
import { Buscador } from '../../components/comunes/Buscador.jsx';
import { CONDICIONES_INFO } from '../../datos/condiciones.js';
import { CAMINOS_SOMBRA, PATRONOS, REGLAS_PROPIAS, REGLAS_SOMBRA, TAREAS_COMUNIDAD } from '../../datos/tierramedia/aventura.js';
import { CULTURAS } from '../../datos/tierramedia/culturas.js';
import { ARMADURAS, ARMAS, decirPrecio, OBJETOS, propiedadesDe } from '../../datos/tierramedia/equipo.js';
import { SIGLA_CARACTERISTICA } from '../../datos/tierramedia/habilidades.js';
import { DE_PATRONO, GENTE, TABLAS, TIERRAS, VARIANTES } from '../../datos/tierramedia/mundo.js';
import { OFICIOS } from '../../datos/tierramedia/oficios.js';
import { RECOMPENSAS, TODAS_LAS_VIRTUDES } from '../../datos/tierramedia/virtudes.js';
import { VOCACIONES } from '../../datos/tierramedia/vocaciones.js';
import { campanasParaBuscar } from '../../dominio/busqueda.js';
import { rasgosDeCriatura } from '../motor/criaturas.js';
import { INDICE } from './compendio/Reglas.jsx';
import { abrirTierra } from './compendio/Tierras.jsx';
import { VISTAS_TM } from './NavTierraMedia.jsx';

const rasgo = (r) => ({ titulo: r.etiqueta, nota: r.nivel ? `Nivel ${r.nivel}` : '', texto: r.texto });
const simple = (grupo, Icono) => (x) => ({ id: `${grupo}-${x.clave || x.nombre}`, grupo, titulo: x.etiqueta, claves: x.nombre, Icono, detalle: () => ({ original: x.nombre, texto: x.texto }) });
const deEquipo = (tipo, datos) => (x, i) => ({ id: `equipo-${tipo}-${i}`, grupo: 'Equipo', titulo: x.etiqueta, subtitulo: tipo, claves: x.nombre, Icono: Backpack, detalle: () => ({ original: x.nombre, datos: [...datos(x), ['Precio', decirPrecio(x.precio)]], texto: x.texto }) });

const FIJOS = [
  ...CULTURAS.map((c) => ({ id: `cultura-${c.clave}`, grupo: 'Culturas', titulo: c.etiqueta, subtitulo: c.lema, claves: c.nombre, Icono: Mountain, detalle: () => ({ original: c.nombre, texto: c.resumen, secciones: c.rasgos.map(rasgo) }) })),
  ...VOCACIONES.map((v) => ({ id: `vocacion-${v.clave}`, grupo: 'Vocaciones', titulo: v.etiqueta, subtitulo: v.lema, claves: `${v.nombre} ${v.sendas.map((s) => `${s.etiqueta} ${s.nombre}`).join(' ')}`, Icono: Compass, detalle: () => ({ original: v.nombre, texto: v.resumen, secciones: [...v.rasgos.map(rasgo), ...v.sendas.map((s) => ({ titulo: s.etiqueta, nota: v.senda.palabra, texto: s.resumen }))] }) })),
  ...TODAS_LAS_VIRTUDES.map(simple('Virtudes', Sparkles)),
  ...OFICIOS.map(simple('Oficios', Hammer)),
  ...RECOMPENSAS.map(simple('Recompensas', Hammer)),
  ...ARMAS.map(deEquipo('Arma', (a) => [['Daño', `${a.dano} ${a.tipo}`], ['Propiedades', [propiedadesDe(a)].flat().join(', ')]])),
  ...ARMADURAS.map(deEquipo('Armadura', (a) => [['Tipo', a.subtipo], ['Clase de armadura', a.ca]])),
  ...OBJETOS.map(deEquipo('Objeto', () => [])),
  ...REGLAS_PROPIAS.map(([etiqueta, nombre, texto]) => simple('Reglas', BookOpen)({ etiqueta, nombre, texto })),
  ...REGLAS_SOMBRA.map(([etiqueta, texto]) => ({ ...simple('Reglas', BookOpen)({ clave: `sombra-${etiqueta}`, etiqueta, texto }), subtitulo: 'La Sombra', claves: 'sombra' })),
  ...Object.entries(CAMINOS_SOMBRA).map(([clave, c]) => ({ ...simple('Caminos de la Sombra', BookOpen)({ ...c, clave, texto: `${c.texto} Defectos: ${c.defectos.map(([d]) => d.toLowerCase()).join(', ')}.` }), claves: `sombra ${c.nombre} ${c.defectos.map(([d]) => d).join(' ')}` })),
  ...TAREAS_COMUNIDAD.map(simple('Fase de Comunidad', BookOpen)),
  ...VARIANTES.map(([etiqueta, nombre, texto]) => simple('Reglas', BookOpen)({ etiqueta, nombre, texto })),
  ...PATRONOS.map((p) => ({ id: `patrono-${p.clave}`, grupo: 'Patronos', titulo: p.etiqueta, subtitulo: DE_PATRONO[p.clave].oficio, claves: `patrono ${p.nombre}`, Icono: User, detalle: () => ({ original: p.nombre, datos: [['Dónde está', DE_PATRONO[p.clave].donde], ['Qué pide', DE_PATRONO[p.clave].pide]], texto: p.ventaja }) })),
  ...Object.entries(CONDICIONES_INFO).map(([n, i]) => ({ id: `condicion-${n}`, grupo: 'Condiciones', titulo: n, Icono: TriangleAlert, detalle: () => ({ texto: i.texto }) })),
];

const deAdversario = (a) => ({
  id: `adversario-${a.id || a.clave}`,
  grupo: 'Adversarios',
  titulo: a.etiqueta,
  subtitulo: `Desafío ${a.desafio}`,
  claves: `${a.nombre} ${a.tipo || ''}`,
  Icono: Skull,
  detalle: () => ({
    original: a.nombre,
    datos: [['Clase de armadura', a.ca], ['Vida', a.vida], ['Velocidad', a.velocidad], ['Características', Object.values(SIGLA_CARACTERISTICA).map((s, i) => `${s} ${a.car[i]}`).join(', ')]],
    texto: a.texto,
    secciones: [
      ...(a.ataques || []).map(([n, b, d, t, al, x]) => ({ titulo: n, nota: `${b >= 0 ? '+' : ''}${b} para dar`, texto: [`${d} ${t || ''}`.trim(), al, x].filter(Boolean).join(', ') })),
      ...rasgosDeCriatura(a).map(rasgo),
      ...(a.acciones || []).map(([titulo, texto]) => ({ titulo, texto })),
    ],
  }),
});

// Todo lo del modo en un solo cuadro de búsqueda.
export function BuscadorTierraMedia({ abierto, onCerrar, heroes, adversarios, onNavegar, onAbrirHeroe, dirigidas, jugadas, onAbrirCampana }) {
  const iniciales = useMemo(
    () => [
      ...VISTAS_TM.map((v) => ({ id: `ir-${v.clave}`, grupo: 'Secciones', titulo: v.etiqueta, Icono: v.Icono, alElegir: () => onNavegar(v.clave) })),
      { id: 'ir-guia', grupo: 'Secciones', titulo: 'Guía', subtitulo: 'Todo lo que puedes hacer', claves: 'ayuda tutorial cómo se usa', Icono: CircleHelp, alElegir: () => onNavegar('guia') },
      ...heroes.map((h) => ({ id: `heroe-${h.id}`, grupo: 'Héroes', titulo: h.nombre || 'Sin nombre', Icono: User, alElegir: () => onAbrirHeroe(h) })),
      ...campanasParaBuscar(dirigidas, jugadas, Flag, (campana, como) => {
        onNavegar('campanas');
        onAbrirCampana(campana, como);
      }),
    ],
    [heroes, onNavegar, onAbrirHeroe, dirigidas, jugadas, onAbrirCampana]
  );
  const elementos = useMemo(
    () => [
      ...iniciales,
      ...INDICE.map(([id, titulo]) => ({
        id,
        grupo: 'Reglas',
        titulo,
        subtitulo: 'Ir a ese apartado',
        Icono: BookOpen,
        alElegir: () => {
          onNavegar('reglas');
          // La página de reglas aún tiene que aparecer.
          setTimeout(() => document.getElementById(id)?.scrollIntoView({ block: 'start' }), 120);
        },
      })),
      ...TIERRAS.map((t) => ({
        id: `tierra-${t.clave}`,
        grupo: 'Tierras',
        titulo: t.etiqueta,
        subtitulo: 'Ir a esa tierra',
        // Se la encuentra también por sus pueblos, su gente y su tabla.
        claves: [t.nombre, ...t.lugares.flatMap(([e, n]) => [e, n]), ...GENTE.filter((g) => t.gente?.includes(g.clave)).map((g) => g.etiqueta), TABLAS.find((x) => x.clave === t.tabla)?.etiqueta].filter(Boolean).join(' '),
        Icono: Map,
        alElegir: () => {
          onNavegar('tierras');
          abrirTierra(t.clave);
          setTimeout(() => document.getElementById('tierra')?.scrollIntoView({ block: 'start' }), 120);
        },
      })),
      ...adversarios.map(deAdversario),
      ...FIJOS,
    ],
    [iniciales, adversarios, onNavegar]
  );
  return <Buscador abierto={abierto} onCerrar={onCerrar} elementos={elementos} iniciales={iniciales} ejemplo="Virtud, orco, regla…" />;
}
