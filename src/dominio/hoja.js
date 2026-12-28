import { ATRIBUTO_MAGICO_POR_CLASE } from '../motor/datos/tablasSRD.js';
import { claveDe, modificadorCaracteristica, recalcularPersonaje, resolverValorCaracteristica } from '../motor/index.js';
import { CLASES, HABILIDADES_INFO, NOMBRE_CARACTERISTICA } from '../datos/datosCreacion.js';
import { obtenerGrado } from '../datos/jujutsu/grados.js';
import { recalcularHechicero } from '../jujutsu/motor/hechicero.js';
import { ataquesDeArmas } from '../jujutsu/motor/armas.js';
import { rasgosDeClase } from '../jujutsu/motor/clase.js';
import { costeDe, dadosConNumeros, rasgoEnNivel, trasfondoDe } from '../jujutsu/motor/propias.js';
import { datosArma, esArma } from './armaDnd.js';
import { recalcularHeroe, rasgosDeHeroe, trasfondoDe as trasfondoDeHeroe } from '../tierramedia/motor/heroe.js';
import { ataquesDe } from '../tierramedia/motor/equipo.js';
import { HABILIDADES_TM, NOMBRE_CARACTERISTICA_TM } from '../datos/tierramedia/habilidades.js';
import { ESTADOS_SOMBRA } from '../datos/tierramedia/aventura.js';
import { nombreHerramienta } from '../datos/tierramedia/culturas.js';
import { MONEDAS } from './objetos.js';
import { sistemaDeFicha } from './sistemas.js';

// Una ficha de cualquiera de los tres modos, puesta en orden para una hoja de papel:
// { nombre, linea, cifras, caracteristicas, habilidades, ataques, apartados }.

const conSigno = (n) => (n >= 0 ? `+${n}` : `−${-n}`);
const lista = (v) => (Array.isArray(v) ? v : []);
const juntar = (...partes) => partes.filter(Boolean).join(', ');
// La ficha guarda la subclase en minúsculas.
const nombreSubclase = (s) => (s ? CLASES.flatMap((c) => c.subclases).find((x) => x.toLowerCase() === s.toLowerCase()) || s[0].toUpperCase() + s.slice(1) : '');

const habilidades = (ficha, derivado) =>
  HABILIDADES_INFO.map(({ clave, nombre }) => ({ nombre, bono: conSigno(derivado.habilidades[clave]), sabe: lista(ficha.competencias_habilidad?.competente).includes(clave) }));

const caracteristicas = (ficha, derivado, nombres) =>
  Object.entries(nombres).map(([clave, nombre]) => {
    const puntos = resolverValorCaracteristica(ficha.caracteristicas[clave]);
    return { nombre, puntos, mod: conSigno(modificadorCaracteristica(puntos)), salvacion: derivado.salvaciones[clave] === undefined ? null : conSigno(derivado.salvaciones[clave]), sabe: lista(ficha.competencias_salvacion).includes(clave) };
  });

const objeto = (o) => ({ nombre: o.cantidad > 1 ? `${o.nombre} (${o.cantidad})` : o.nombre, nota: juntar(o.equipado || o.equipada ? 'equipado' : '', o.daño || o.danio, o.propiedades), texto: o.descripcion || o.efectos || o.notas || '' });
const comunes = ({ puntosVida, claseArmadura, modificadorIniciativa, bonoCompetencia, percepcionPasiva }) => [
  ['Clase de armadura', claseArmadura.valor],
  ['Puntos de golpe', `${puntosVida.actual} / ${puntosVida.maximo}`],
  ['Iniciativa', conSigno(modificadorIniciativa)],
  ['Competencia', conSigno(bonoCompetencia.valor)],
  ['Percepción pasiva', percepcionPasiva.valor ?? percepcionPasiva],
  ['Dados de golpe', `${puntosVida.dadosGolpe.total - puntosVida.dadosGolpe.usados}d${puntosVida.tamanoDadoGolpe}`],
];

function hojaDnd(p, { nombreRaza, nombreClase }) {
  const d = recalcularPersonaje(p);
  const conjuros = lista(p.hechizos);
  const magia = ATRIBUTO_MAGICO_POR_CLASE[claveDe(p.clase)];
  const mod = magia ? d.modificadoresCaracteristicas[magia] : 0;
  const rasgos = Array.isArray(p.rasgos) ? p.rasgos : ['raciales', 'clase', 'trasfondo', 'otros'].flatMap((g) => lista(p.rasgos?.[g]));
  const niveles = [...new Set(conjuros.map((c) => c.nivel))].sort((a, b) => a - b);
  return {
    linea: juntar(`${nombreRaza(p.raza)} ${nombreClase(p.clase).toLowerCase()}`.trim(), nombreSubclase(p.subclase), `nivel ${p.nivel}`, p.trasfondo, p.alineamiento),
    cifras: [...comunes(d), ['Velocidad', `${p.velocidad || 30} pies`], ...(conjuros.length && magia ? [['CD de conjuros', 8 + d.bonoCompetencia.valor + mod], ['Ataque de conjuro', conSigno(d.bonoCompetencia.valor + mod)]] : [])],
    caracteristicas: caracteristicas(p, d, NOMBRE_CARACTERISTICA),
    habilidades: habilidades(p, d),
    ataques: lista(p.equipo).filter((o) => o.equipado && esArma(o)).map((o) => ({ nombre: o.nombre, bono: conSigno(datosArma(o, d).bono), danio: juntar([datosArma(o, d).danio, datosArma(o, d).tipo].filter(Boolean).join(' '), o.propiedades) })),
    apartados: [
      ...niveles.map((n) => ({
        titulo: n ? `Conjuros de nivel ${n}` : 'Trucos',
        cosas: conjuros.filter((c) => c.nivel === n).map((c) => ({ nombre: c.nombre, nota: juntar(c.preparado && n ? 'preparado' : '', c.tiempo_lanzamiento, c.alcance, c.duracion) })),
      })),
      { titulo: 'Rasgos', cosas: rasgos.map((r) => ({ nombre: r.titulo || r.nombre || '', texto: r.descripcion || '' })) },
      { titulo: 'Equipo', enLinea: true, cosas: lista(p.equipo).map(objeto) },
      { titulo: 'Monedas', cosas: [{ nombre: MONEDAS.filter(([m]) => p.monedas?.[m] > 0).map(([m, nombre]) => `${p.monedas[m]} de ${nombre.toLowerCase()}`).join(', ') }] },
      { titulo: 'Notas', cosas: [{ texto: Array.isArray(p.rasgos) ? '' : p.rasgos?.notas }, { texto: p.notas }] },
    ],
  };
}

function hojaJujutsu(h) {
  const d = recalcularHechicero(h);
  const em = d.energiaMaldita;
  const modificador = (a) => (a.caracteristica === 'em' ? em.modificador : modificadorCaracteristica(resolverValorCaracteristica(h.caracteristicas[a.caracteristica])));
  const rasgo = (suyo) => {
    const r = rasgoEnNivel(suyo, h.nivel);
    const coste = costeDe(r, h);
    return { nombre: r.nombre, nota: juntar(r.accion, coste ? `${coste} EM` : '', r.alcance, r.duracion, r.dados && (dadosConNumeros(r.dados, h, d) || r.dados)), texto: r.texto };
  };
  const enUso = (r) => r.nombre && r.estado !== 'apartado' && (r.nivel || 1) <= h.nivel;
  return {
    linea: juntar(`${h.raza} ${(d.clase?.etiqueta || h.clase || '').toLowerCase()}`.trim(), `nivel ${h.nivel}`, obtenerGrado(h.grado)?.etiqueta, trasfondoDe(h)?.etiqueta, h.afiliacion),
    cifras: [...comunes(d), ...(em.disponible ? [['Energía maldita', `${em.actual} / ${em.maximo}`], ['CD de energía', em.cd?.valor ?? em.cd], ['Ataque de energía', conSigno(em.ataque?.valor ?? em.ataque)]] : [])],
    caracteristicas: [...caracteristicas(h, d, NOMBRE_CARACTERISTICA), ...(em.disponible ? [{ nombre: 'Energía maldita', puntos: em.puntuacion, mod: conSigno(em.modificador), salvacion: null }] : [])],
    habilidades: habilidades(h, d),
    ataques: [...ataquesDeArmas(h), ...lista(h.ataques)].map((a) => {
      const extra = modificador(a) + (Number(a.bono) || 0);
      return { nombre: a.nombre, bono: conSigno(extra + (a.competente ? d.bonoCompetencia.valor : 0)), danio: `${a.danio}${extra ? conSigno(extra) : ''}` };
    }),
    apartados: [
      { titulo: h.tecnica_innata?.nombre ? `Técnica innata: ${h.tecnica_innata.nombre}` : 'Técnica innata', texto: h.tecnica_innata?.descripcion, cosas: lista(h.tecnica_innata?.rasgos).filter(enUso).map(rasgo) },
      { titulo: 'Otras técnicas', cosas: lista(h.tecnicas).filter(enUso).map(rasgo) },
      { titulo: h.dominio?.nombre ? `Expansión de dominio: ${h.dominio.nombre}` : 'Expansión de dominio', cosas: h.dominio?.desbloqueado ? [{ texto: h.dominio.descripcion }, { texto: h.dominio.efectos }] : [] },
      { titulo: 'Rasgos', cosas: [...rasgosDeClase(h).filter(enUso), ...lista(h.rasgos).filter(enUso)].map(rasgo) },
      { titulo: 'Votos vinculantes', cosas: lista(h.votos_vinculantes).map((v) => ({ nombre: v.nombre, texto: [v.descripcion, v.condicion && `Condición: ${v.condicion}`, v.beneficio && `Beneficio: ${v.beneficio}`, v.penalizacion && `Penalización: ${v.penalizacion}`].filter(Boolean).join('\n') })) },
      { titulo: 'Shikigami', cosas: lista(h.shikigami).map((s) => ({ nombre: s.nombre, nota: juntar(s.puntosGolpe && `${s.puntosGolpe} PG`, s.ca && `CA ${s.ca}`), texto: [s.descripcion, s.acciones].filter(Boolean).join('\n') })) },
      { titulo: 'Herramientas malditas', cosas: lista(h.herramientas).map(objeto) },
      { titulo: 'Equipo', enLinea: true, cosas: lista(h.equipo).map(objeto) },
      { titulo: 'Dinero', cosas: [{ nombre: h.dinero > 0 ? `${h.dinero.toLocaleString('es-ES')} $` : '' }] },
      { titulo: 'Historia y notas', cosas: [{ texto: h.historia }, { texto: h.notas }] },
    ],
  };
}

function hojaTierraMedia(h) {
  const d = recalcularHeroe(h);
  const { sombra } = d;
  const total = (n) => n.toLocaleString('es-ES');
  return {
    linea: juntar(h.raza, `${h.clase.toLowerCase()} de nivel ${h.nivel}`, d.senda?.etiqueta, trasfondoDeHeroe(h)?.etiqueta, lista(h.distintivos).join(' y ')),
    cifras: [...comunes(d), ['Velocidad', `${d.velocidad} pies`], ['Sombra', `${sombra.total} / ${sombra.maximo}${sombra.estado === 'entero' ? '' : ` (${ESTADOS_SOMBRA[sombra.estado].etiqueta.toLowerCase()})`}`]],
    caracteristicas: Object.entries(NOMBRE_CARACTERISTICA_TM).map(([c, nombre]) => ({ nombre, puntos: resolverValorCaracteristica(h.caracteristicas[c]), mod: conSigno(d.modificadores[c]), salvacion: conSigno(d.salvaciones[c].valor), sabe: d.salvaciones[c].competente })),
    habilidades: HABILIDADES_TM.map(({ clave, etiqueta, nombre }) => ({ nombre: etiqueta || nombre, bono: conSigno(d.habilidades[clave].valor), sabe: d.habilidades[clave].veces > 0 })),
    ataques: ataquesDe(h).map((a) => ({ nombre: a.nombre, bono: conSigno(a.ataque), danio: juntar(`${a.danio} ${a.tipo}`, a.alcance) })),
    apartados: [
      ...rasgosDeHeroe(h).map((g) => ({ titulo: g.etiqueta, cosas: g.rasgos.map((r) => ({ nombre: r.etiqueta, nota: juntar(r.accion), texto: r.texto || r.descripcion || '' })) })),
      { titulo: 'Oficios', cosas: d.oficios.conocidos.map((o) => ({ nombre: o.etiqueta, nota: o.accion, texto: o.texto })) },
      { titulo: 'Herramientas e idiomas', enLinea: true, cosas: [...d.competencias.herramientas.map(nombreHerramienta), ...lista(h.idiomas)].map((nombre) => ({ nombre })) },
      { titulo: 'La Sombra', cosas: sombra.defectos.map((x) => ({ nombre: Array.isArray(x) ? x[0] : x.etiqueta || x, texto: '' })) },
      { titulo: 'Equipo', enLinea: true, cosas: lista(h.equipo).map(objeto) },
      { titulo: 'Monedas', cosas: [{ nombre: MONEDAS.filter(([m]) => h.monedas?.[m] > 0).map(([m, nombre]) => `${total(h.monedas[m])} de ${nombre.toLowerCase()}`).join(', ') }] },
      { titulo: 'Historia y notas', cosas: [{ texto: h.historia }, { texto: h.notas }] },
    ],
  };
}

const HOJAS = { dnd: hojaDnd, jujutsu: hojaJujutsu, tierramedia: hojaTierraMedia };
export function hojaDe(ficha, nombres) {
  const hoja = HOJAS[sistemaDeFicha(ficha)](ficha, nombres);
  const apartados = hoja.apartados
    .map((a) => ({ ...a, cosas: a.cosas.filter((c) => c.nombre?.trim() || c.texto?.trim?.()) }))
    .filter((a) => a.cosas.length || a.texto);
  return { ...hoja, nombre: ficha.nombre || 'Sin nombre', apartados };
}
