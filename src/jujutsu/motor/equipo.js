import { EQUIPO } from '../../datos/equipo.js';
import { ARMADURAS, ARMAS, DOLARES_POR_MONEDA, PAQUETES, PRECIO_MOVIL } from '../../datos/jujutsu/equipo.js';
import { HERRAMIENTAS_MALDITAS } from '../../datos/jujutsu/herramientasMalditas.js';
import { juntarObjetos } from '../../dominio/heroes.js';

// Del catálogo del manual al inventario de la ficha.

const enDolares = (coste) => {
  const [, cifra, moneda] = /([\d.]+)\s*(pc|pp|po)/.exec(coste) || [];
  return cifra ? Number(cifra.replace(/\./g, '')) * DOLARES_POR_MONEDA[moneda] : null;
};
export const precio = (dolares) => (dolares ? `${dolares.toLocaleString('es-ES', { useGrouping: 'always' })} $` : 'Sin precio en el manual');

// El resto del equipo es el de 5e, con sus precios pasados a dólares. Un lote de
// flechas son 20: el nombre lo dice y la cantidad las cuenta de una en una.
const DE_5E = { Equipo: 'Equipo de aventuras', Munición: 'Munición', Herramienta: 'Herramientas' };
export const OBJETOS = [
  { nombre: 'Móvil', grupo: DE_5E.Equipo, precio: PRECIO_MOVIL, texto: '' },
  ...EQUIPO.filter((o) => DE_5E[o.tipo] && o.subtipo !== 'Aparejos').map((o) => ({ nombre: o.nombre, grupo: DE_5E[o.tipo], precio: enDolares(o.coste), texto: o.descripcion || '' })),
];

const VACIO = { tipo: 'Objeto', subtipo: '', ca_base: '', cantidad: 1, notas: '', equipado: false };
const conCantidad = (nombre) => {
  const [, base, cifra] = /^(.+?)\s*\((\d+)\)$/.exec(nombre) || [];
  return base ? { nombre: base, cantidad: Number(cifra) } : { nombre };
};

export const objetoDeArma = (a) => ({
  ...VACIO, nombre: a.etiqueta, nombreOriginal: a.nombre, clave: a.nombre, tipo: 'Arma', subtipo: a.grupo, notas: a.especial || '',
});
export const objetoDeArmadura = (a) => ({
  ...VACIO, nombre: a.etiqueta, nombreOriginal: a.nombre, tipo: 'Armadura', subtipo: a.subtipo, ca_base: a.ca, notas: a.ruidosa ? 'Desventaja en Sigilo.' : '',
});
export const objetoCorriente = (o) => ({ ...VACIO, ...conCantidad(o.nombre), notas: o.texto });

// Una herramienta del compendio, lista para la ficha.
export const herramientaParaFicha = (h) => ({
  clave: h.clave,
  nombre: h.etiqueta || h.nombre,
  nombreOriginal: h.nombre,
  grado: h.grado,
  categoria: h.categoriaEtiqueta || h.categoria,
  descripcion: h.texto,
  efectos: '',
  estadisticas: h.objetoEtiqueta || h.objeto || '',
  requisitos: h.sintonizacion ? 'Requiere sintonización' : '',
  sintonizacion: h.sintonizacion,
  equipada: false,
  notas: '',
});

export const herramientaDePaquete = (paquete) => HERRAMIENTAS_MALDITAS.find((h) => h.clave === paquete.herramienta) || null;

// Un paquete no se guarda: se guardan sus cosas, cada una por su lado.
export function cosasDePaquete(paquete) {
  const herramienta = herramientaDePaquete(paquete);
  return {
    equipo: paquete.contenido.map(([nombre, cantidad, notas = '']) => ({ ...VACIO, nombre, cantidad, notas })),
    herramientas: herramienta ? [herramientaParaFicha(herramienta)] : [],
  };
}

// Una lista de nombres del manual («Jabalina (4)», «Paquete de explorador»…) como
// inventario ya montado, con las armas en la mano y la armadura puesta.
export function equipoInicial(nombres, nuevoId) {
  let equipo = [];
  const herramientas = [];
  const conId = (o) => ({ id: nuevoId(), ...o });
  for (const nombre of nombres) {
    const { nombre: base, cantidad = 1 } = conCantidad(nombre);
    const paquete = PAQUETES.find((p) => p.etiqueta === base);
    const arma = ARMAS.find((a) => a.etiqueta === base);
    const armadura = ARMADURAS.find((a) => a.etiqueta === base);
    const suelto = OBJETOS.find((o) => o.nombre === nombre) || { nombre, texto: '' };
    const cosas = paquete
      ? cosasDePaquete(paquete)
      : { equipo: [arma ? { ...objetoDeArma(arma), cantidad } : armadura ? objetoDeArmadura(armadura) : objetoCorriente(suelto)], herramientas: [] };
    equipo = juntarObjetos(equipo, cosas.equipo.map(conId));
    herramientas.push(...cosas.herramientas.map(conId));
  }
  return { equipo: equipo.map((o) => ({ ...o, equipado: o.tipo !== 'Objeto' })), herramientas };
}
