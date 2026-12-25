import { useMemo, useState } from 'react';
import { Backpack, BookOpen, CircleHelp, Flag, Skull, TriangleAlert, User } from 'lucide-react';
import { Buscador } from './Buscador.jsx';
import { nombreClase } from './EmblemaClase.jsx';
import { SECCIONES_DND } from './NavDnd.jsx';
import { ModalDetalleMonstruo } from '../bestiario/ModalDetalleMonstruo.jsx';
import { campanasParaBuscar } from '../../dominio/busqueda.js';
import { EQUIPO } from '../../datos/equipo.js';
import { HECHIZOS } from '../../datos/hechizos.js';
import { CONDICIONES_INFO } from '../../datos/condiciones.js';

const CONJUROS = HECHIZOS.map((h, i) => ({
  id: `conjuro-${i}`,
  grupo: 'Conjuros',
  titulo: h.nombre,
  subtitulo: h.nivel ? `Nivel ${h.nivel}, ${h.escuela}` : `Truco, ${h.escuela}`,
  claves: h.clases?.join(' '),
  Icono: BookOpen,
  detalle: () => ({
    datos: [
      ['Nivel', h.nivel || 'Truco'],
      ['Escuela', h.escuela],
      ['Lanzamiento', h.tiempo_lanzamiento],
      ['Alcance', h.alcance],
      ['Componentes', h.componentes],
      ['Duración', h.duracion],
      ['Clases', h.clases?.join(', ')],
    ],
    texto: h.descripcion,
  }),
}));

const CONDICIONES = Object.entries(CONDICIONES_INFO).map(([nombre, info]) => ({
  id: `condicion-${nombre}`,
  grupo: 'Condiciones',
  titulo: nombre,
  subtitulo: 'Condición',
  Icono: TriangleAlert,
  detalle: () => ({ texto: info.texto }),
}));

const OBJETOS = EQUIPO.map((o, i) => ({
  id: `objeto-${i}`,
  grupo: 'Equipo',
  titulo: o.nombre,
  subtitulo: [o.tipo, o.subtipo].filter(Boolean).join(', '),
  Icono: Backpack,
  detalle: () => ({
    datos: [
      ['Daño', o.daño],
      ['Clase de armadura', o.ca_base],
      ['Propiedades', o.propiedades],
      ['Precio', o.coste],
      ['Peso', o.peso],
    ],
    texto: o.descripcion,
  }),
}));

// Todo lo consultable de D&D en un solo cuadro de búsqueda.
export function BuscadorDnd({ abierto, onCerrar, personajes, monstruos, onNavegar, onAbrirPersonaje, dirigidas, jugadas, onAbrirCampana }) {
  const [monstruo, setMonstruo] = useState(null);

  const iniciales = useMemo(
    () => [
      ...SECCIONES_DND.map((s) => ({ id: `ir-${s.clave}`, grupo: 'Secciones', titulo: s.etiqueta, Icono: s.Icono, alElegir: () => onNavegar(s.clave) })),
      { id: 'ir-guia', grupo: 'Secciones', titulo: 'Guía', subtitulo: 'Todo lo que puedes hacer', claves: 'ayuda tutorial cómo se usa', Icono: CircleHelp, alElegir: () => onNavegar('guia') },
      ...personajes.map((p) => ({
        id: `pj-${p.id}`,
        grupo: 'Personajes',
        titulo: p.nombre || 'Sin nombre',
        subtitulo: `${nombreClase(p.clase) || 'Sin clase'}, nivel ${p.nivel || 1}`,
        Icono: User,
        alElegir: () => onAbrirPersonaje(p),
      })),
      ...campanasParaBuscar(dirigidas, jugadas, Flag, (campana, como) => {
        onNavegar('master');
        onAbrirCampana(campana, como);
      }),
    ],
    [personajes, onNavegar, onAbrirPersonaje, dirigidas, jugadas, onAbrirCampana]
  );
  const elementos = useMemo(
    () => [
      ...iniciales,
      ...monstruos.map((m, i) => ({
        id: `monstruo-${m.id ?? i}`,
        grupo: 'Monstruos',
        titulo: m.nombre,
        subtitulo: [m.tipo, m.nd !== undefined && `VD ${m.nd}`].filter(Boolean).join(', '),
        Icono: Skull,
        alElegir: () => setMonstruo(m),
      })),
      ...CONJUROS,
      ...OBJETOS,
      ...CONDICIONES,
    ],
    [iniciales, monstruos]
  );

  return (
    <>
      <Buscador abierto={abierto} onCerrar={onCerrar} elementos={elementos} iniciales={iniciales} ejemplo="Conjuro, monstruo, objeto…" />
      {monstruo && <ModalDetalleMonstruo monstruo={monstruo} alCerrar={() => setMonstruo(null)} />}
    </>
  );
}
