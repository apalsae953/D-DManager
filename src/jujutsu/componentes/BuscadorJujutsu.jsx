import { useMemo } from 'react';
import { Backpack, CircleHelp, Flag, Skull, Sparkles, Swords, TriangleAlert, User } from 'lucide-react';
import { Buscador } from '../../components/comunes/Buscador.jsx';
import { VISTAS_JUJUTSU } from './NavJujutsu.jsx';
import { TECNICAS_INNATAS } from '../../datos/jujutsu/tecnicasInnatas.js';
import { HERRAMIENTAS_MALDITAS } from '../../datos/jujutsu/herramientasMalditas.js';
import { GRADOS } from '../../datos/jujutsu/grados.js';
import { CONDICIONES_INFO } from '../../datos/condiciones.js';
import { ARMADURAS, ARMAS } from '../../datos/jujutsu/equipo.js';
import { campanasParaBuscar } from '../../dominio/busqueda.js';
import { propiedadesDe } from '../motor/armas.js';
import { OBJETOS, precio } from '../motor/equipo.js';

const nombreGrado = (clave) => GRADOS.find((g) => g.clave === clave)?.etiqueta;

const deEquipo = (o, i, tipo, datos) => ({
  id: `equipo-${tipo}-${i}`,
  grupo: 'Equipo',
  titulo: o.etiqueta || o.nombre,
  subtitulo: tipo,
  claves: o.nombre,
  Icono: Backpack,
  detalle: () => ({ original: o.etiqueta && o.nombre, datos: [...datos, ['Precio', precio(o.precio)]], texto: o.texto || o.especial }),
});

const FIJOS = [
  ...TECNICAS_INNATAS.map((t) => ({
    id: `tecnica-${t.clave}`,
    grupo: 'Técnicas innatas',
    titulo: t.etiqueta || t.nombre,
    subtitulo: t.dominio ? 'Con dominio' : undefined,
    claves: `${t.nombre} ${t.rasgos.map((r) => `${r.etiqueta || ''} ${r.nombre}`).join(' ')} ${t.dominio?.etiqueta || ''}`,
    Icono: Sparkles,
    detalle: () => ({
      original: t.nombre,
      texto: t.descripcion,
      secciones: [...t.rasgos, ...(t.dominio ? [{ ...t.dominio, etiqueta: `Expansión de Dominio: ${t.dominio.etiqueta || t.dominio.nombre}` }] : [])].map((r) => ({
        titulo: r.etiqueta || r.nombre,
        nota: [r.nivel && `Nivel ${r.nivel}`, r.costeCE && `${r.costeCE} EM`, r.accion, r.alcance].filter(Boolean).join(', '),
        texto: r.texto,
      })),
    }),
  })),
  ...HERRAMIENTAS_MALDITAS.map((h) => ({
    id: `herramienta-${h.clave}`,
    grupo: 'Herramientas malditas',
    titulo: h.etiqueta || h.nombre,
    subtitulo: nombreGrado(h.grado),
    claves: `${h.nombre} ${h.categoriaEtiqueta || ''} ${h.objetoEtiqueta || ''}`,
    Icono: Swords,
    detalle: () => ({
      original: h.nombre,
      datos: [
        ['Grado', nombreGrado(h.grado)],
        ['Tipo', h.categoriaEtiqueta],
        ['Objeto', h.objetoEtiqueta],
        ['Rareza', h.rareza],
        ['Sintonización', h.sintonizacion ? 'Sí' : 'No'],
      ],
      texto: h.texto,
    }),
  })),
  ...ARMAS.map((a, i) => deEquipo(a, i, a.grupo, [['Daño', `${a.danio} ${a.tipo}`], ['Propiedades', propiedadesDe(a).join(', ')]])),
  ...ARMADURAS.map((a, i) => deEquipo(a, i, a.subtipo === 'Escudo' ? 'Escudo' : `Armadura ${a.subtipo.toLowerCase()}`, [['Clase de armadura', a.subtipo === 'Escudo' ? `+${a.ca}` : a.ca], ['Sigilo', a.ruidosa && 'Desventaja']])),
  ...OBJETOS.map((o, i) => deEquipo(o, i, o.grupo, [])),
  ...Object.entries(CONDICIONES_INFO).map(([nombre, info]) => ({
    id: `condicion-${nombre}`,
    grupo: 'Condiciones',
    titulo: nombre,
    Icono: TriangleAlert,
    detalle: () => ({ texto: info.texto }),
  })),
];

const texto = (v) => (typeof v === 'string' ? v : Array.isArray(v) ? v.map(texto).filter(Boolean).join('\n') : v && typeof v === 'object' ? texto(v.texto || v.descripcion || v.nombre) : v ? String(v) : '');

const CARACTERISTICAS = ['FUE', 'DES', 'CON', 'INT', 'SAB', 'CAR'];
const rasgosATexto = (rasgos) => (rasgos || []).map((r) => `${r.etiqueta}. ${r.texto}`).join('\n\n');

const deMaldicion = (m, i) => ({
  id: `maldicion-${m.id || m.clave || i}`,
  grupo: 'Maldiciones',
  titulo: m.etiqueta || m.nombre,
  subtitulo: nombreGrado(m.grado),
  claves: m.nombre,
  Icono: Skull,
  detalle: () => ({
    original: m.etiqueta && m.etiqueta !== m.nombre ? m.nombre : undefined,
    datos: [
      ['Grado', nombreGrado(m.grado)],
      ['Vida', texto(m.puntosGolpe)],
      ['Clase de Armadura', texto(m.claseArmadura)],
      ['Energía maldita', texto(m.energiaMaldita)],
      ['Desafío', texto(m.cr)],
      ['Velocidad', m.ficha?.velocidad],
      ['Características', m.ficha?.car.map((v, n) => `${CARACTERISTICAS[n]} ${v}`).join(', ')],
    ],
    texto: texto(m.lore),
    secciones: [
      ['Técnica', m.tecnica],
      ['Habilidades', m.habilidades],
      ['Acciones', m.acciones],
      ['Resistencias', m.resistencias],
      ['Debilidades', m.debilidades],
      ['Dominio', m.dominio],
      ['Rasgos', rasgosATexto(m.ficha?.rasgos)],
      ['Acciones', rasgosATexto(m.ficha?.acciones)],
      ['Acciones adicionales', rasgosATexto(m.ficha?.accionesAdicionales)],
      ['Reacciones', rasgosATexto(m.ficha?.reacciones)],
      ['Acciones legendarias', [m.ficha?.introLegendarias, rasgosATexto(m.ficha?.accionesLegendarias)].filter(Boolean).join('\n\n')],
    ]
      .map(([titulo, valor]) => ({ titulo, texto: texto(valor) }))
      .filter((s) => s.texto),
  }),
});

// Todo el archivo de Jujutsu en un solo cuadro de búsqueda.
export function BuscadorJujutsu({ abierto, onCerrar, hechiceros, maldiciones, onNavegar, onAbrirHechicero, dirigidas, jugadas, onAbrirCampana }) {
  const iniciales = useMemo(
    () => [
      ...VISTAS_JUJUTSU.map((v) => ({ id: `ir-${v.clave}`, grupo: 'Secciones', titulo: v.etiqueta, Icono: v.Icono, alElegir: () => onNavegar(v.clave) })),
      { id: 'ir-guia', grupo: 'Secciones', titulo: 'Guía', subtitulo: 'Todo lo que puedes hacer', claves: 'ayuda tutorial cómo se usa', Icono: CircleHelp, alElegir: () => onNavegar('guia') },
      ...hechiceros.map((h) => ({
        id: `hechicero-${h.id}`,
        grupo: 'Hechiceros',
        titulo: h.nombre || 'Sin nombre',
        subtitulo: nombreGrado(h.grado),
        Icono: User,
        alElegir: () => onAbrirHechicero(h),
      })),
      ...campanasParaBuscar(dirigidas, jugadas, Flag, (campana, como) => {
        onNavegar('misiones');
        onAbrirCampana(campana, como);
      }),
    ],
    [hechiceros, onNavegar, onAbrirHechicero, dirigidas, jugadas, onAbrirCampana]
  );
  const elementos = useMemo(() => [...iniciales, ...maldiciones.map(deMaldicion), ...FIJOS], [iniciales, maldiciones]);
  return <Buscador abierto={abierto} onCerrar={onCerrar} elementos={elementos} iniciales={iniciales} ejemplo="Técnica, maldición, regla…" />;
}
