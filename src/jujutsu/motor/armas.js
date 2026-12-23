import { ARMAS, CIFRAS_HERRAMIENTAS, COMPETENCIA_ARMAS, DESTREZA_CON_ARMAS, PROPIEDADES_ARMA } from '../../datos/jujutsu/equipo.js';
import { HERRAMIENTAS_MALDITAS } from '../../datos/jujutsu/herramientasMalditas.js';
import { modificadorCaracteristica, resolverValorCaracteristica } from '../../motor/index.js';
import { analizarNotacion } from '../../motor/dados.js';
import { claseDe } from './propias.js';

// Cifras de las armas de Jujutsu: junta la tabla del manual con lo que cambia cada
// herramienta maldita.

const CON_CIFRA = ['arrojadiza', 'municion', 'versatil', 'cargador'];

// «Arrojadiza (20/60 pies)», «Versátil (1d10)»…
export function propiedadesDe(arma) {
  const conCifra = CON_CIFRA.filter((p) => arma[p]).map((p) => {
    const cifra = Array.isArray(arma[p]) ? `${arma[p].join('/')} pies` : p === 'cargador' ? `${arma[p]} disparos` : arma[p];
    return `${PROPIEDADES_ARMA[p].etiqueta} (${cifra})`;
  });
  return [...(arma.props || []).map((p) => PROPIEDADES_ARMA[p].etiqueta), ...conCifra];
}

// Un guardado antiguo solo tiene el nombre: se busca en el compendio por el
// original y el grado.
function claveDeHerramienta(h) {
  if (h.clave) return h.clave;
  const original = h.nombreOriginal || h.nombre;
  return HERRAMIENTAS_MALDITAS.find((x) => x.nombre === original && x.grado === h.grado)?.clave;
}

// Un arma inventada: el daño, el tipo y cómo se usa los pone quien la crea.
export const ARMA_PROPIA = 'propia';
export const ARMA_PROPIA_VACIA = { danio: '1d8', dosManos: '', tipo: 'cortante', caracteristica: 'mejor', alcance: 'cuerpo', competente: true };
function armaPropia({ nombre, arma_propia }) {
  const a = { ...ARMA_PROPIA_VACIA, ...arma_propia };
  if (!analizarNotacion(a.danio)) return null;
  return {
    propia: true,
    etiqueta: nombre,
    grupo: a.alcance === 'distancia' ? 'A distancia' : 'Cuerpo a cuerpo',
    danio: a.danio.trim(),
    tipo: a.tipo.trim(),
    props: [],
    caracteristica: a.caracteristica,
    competente: a.competente,
    ...(analizarNotacion(a.dosManos) ? { versatil: a.dosManos.trim() } : {}),
  };
}

export function cifrasDeHerramienta(herramienta) {
  if (herramienta.arma === ARMA_PROPIA) {
    const arma = armaPropia(herramienta);
    return arma && { bono: Number(herramienta.bono) || 0, arma, propiedades: propiedadesDe(arma) };
  }
  // Una hecha a mano puede decir qué arma es (`arma`) y cuánto suma (`bono`). En
  // las que valen para varias, `arma` es la elegida.
  const propia = herramienta.arma ? { elegir: 'todas', bono: Number(herramienta.bono) || 0 } : null;
  const cifras = CIFRAS_HERRAMIENTAS[claveDeHerramienta(herramienta)] || propia;
  if (!cifras) return null;
  const base = ARMAS.find((a) => a.nombre === (cifras.elegir ? herramienta.arma : cifras.arma));
  const arma = base && { ...base, danio: cifras.danio || base.danio, tipo: cifras.tipo || base.tipo, props: [...new Set([...base.props, ...(cifras.props || [])])] };
  // Si el daño cambia, el de dos manos de la tabla ya no vale.
  if (arma && cifras.danio) delete arma.versatil;
  return { ...cifras, arma, propiedades: arma ? propiedadesDe(arma) : [], especial: arma?.especial };
}

// Arma de la tabla que es un objeto del inventario. Las propias solo tienen el daño
// que se les haya escrito.
export function armaDeObjeto(objeto) {
  if (objeto.tipo !== 'Arma') return null;
  const propia = /^\s*(\d+d\d+)\s*(.*)$/i.exec(objeto.danio || '');
  if (propia) return { etiqueta: objeto.nombre, grupo: objeto.subtipo || '', danio: propia[1], tipo: propia[2].trim(), props: [] };
  return ARMAS.find((a) => a.nombre === objeto.clave) || ARMAS.find((a) => a.etiqueta === objeto.nombre) || null;
}

const aDistancia = (arma) => /distancia/i.test(arma.grupo);
const sencillaCerca = (arma) => /^sencilla cuerpo/i.test(arma.grupo);

export function esCompetente(hechicero, arma) {
  if (arma.propia) return arma.competente !== false;
  const { clase_jjk: clase, subraza_jjk: subraza } = hechicero;
  const { grupos = [], armas = [] } = COMPETENCIA_ARMAS[clase] || { grupos: claseDe(hechicero)?.gruposArmas };
  if (subraza === 'jujutsu-sorcerer' && /^marcial/i.test(arma.grupo)) return true;
  // De un arma propia no se sabe el grupo: cuenta lo que se le haya escrito.
  return grupos.some((g) => arma.grupo.toLowerCase().startsWith(g)) || armas.includes(arma.nombre) || (!arma.nombre && grupos.length > 1);
}

const modificador = (hechicero, clave) => modificadorCaracteristica(resolverValorCaracteristica(hechicero.caracteristicas?.[clave]));

function caracteristicaDe(hechicero, arma) {
  const mejor = modificador(hechicero, 'des') > modificador(hechicero, 'fue') ? 'des' : 'fue';
  if (arma.propia && arma.caracteristica !== 'mejor') return arma.caracteristica;
  if (arma.propia || arma.props.includes('sutil')) return mejor;
  if (aDistancia(arma)) return 'des';
  const deArtesMarciales = arma.nombre === 'Shortsword' || (sencillaCerca(arma) && !arma.props.some((p) => p === 'dosManos' || p === 'pesada'));
  return DESTREZA_CON_ARMAS.includes(hechicero.clase_jjk) && deArtesMarciales ? mejor : 'fue';
}

// Lo que se lleva equipado y sirve para atacar.
function armasEquipadas(hechicero) {
  return [
    ...(hechicero.equipo || []).filter((o) => o.equipado).map((o) => ({ objeto: o, arma: armaDeObjeto(o), cifras: {} })),
    ...(hechicero.herramientas || []).filter((h) => h.equipada).map((h) => {
      const cifras = cifrasDeHerramienta(h);
      return { objeto: h, arma: cifras?.arma, cifras: cifras || {} };
    }),
  ].filter(({ arma }) => arma);
}

// Un ataque por arma equipada, con la forma de los que se escriben a mano. Uno
// escrito con el mismo nombre manda sobre el del arma.
export function ataquesDeArmas(hechicero) {
  const escritos = new Set((hechicero.ataques || []).map((a) => a.nombre.trim().toLowerCase()));
  return armasEquipadas(hechicero)
    .filter(({ objeto }) => !escritos.has(objeto.nombre.trim().toLowerCase()))
    .map(({ objeto, arma, cifras }) => {
      const fijo = cifras.extra && !cifras.extra.cuando ? cifras.extra : null;
      const conExtra = (danio) => (fijo ? `${danio} + ${fijo.danio}` : danio);
      return {
        id: objeto.id,
        deArma: true,
        nombre: objeto.nombre,
        caracteristica: caracteristicaDe(hechicero, arma),
        competente: esCompetente(hechicero, arma),
        danio: conExtra(arma.danio),
        tipoDanio: [arma.tipo, fijo?.tipo].filter(Boolean).join(' y '),
        dosManos: arma.versatil ? conExtra(arma.versatil) : null,
        extra: cifras.extra?.cuando ? cifras.extra : null,
        alcance: aDistancia(arma) ? 'distancia' : 'cuerpo',
        bono: cifras.bono || 0,
        danioPorAtaque: cifras.danioPorAtaque || 0,
        propiedades: propiedadesDe(arma),
      };
    });
}

// Lo que suman a la CA las armas y herramientas malditas equipadas. La propiedad
// defensiva solo cuenta una vez.
export function defensasDeEquipo(hechicero) {
  const herramientas = (hechicero.herramientas || []).filter((h) => h.equipada).map((h) => ({ nombre: h.nombre, ...cifrasDeHerramienta(h) }));
  return {
    defensiva: armasEquipadas(hechicero).some(({ arma }) => arma.props.includes('defensiva')) ? 1 : 0,
    herramientas: herramientas.reduce((total, h) => total + (h.ca || 0), 0),
    escudo: herramientas.some((h) => h.escudo) ? 2 : 0,
    sinArmadura: herramientas.filter((h) => h.sinArmadura).map((h) => ({ nombre: h.nombre, ...h.sinArmadura })),
  };
}
