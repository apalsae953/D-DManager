import {
  CIUDADES, GRUPOS_DND, GRUPOS_JJK, LOCALES_JJK, LUGARES_JJK, MALDICIONES_JJK, OBJETOS_DND, OBJETOS_JJK, PNJ_DND, PNJ_JUJUTSU, RAICES_REINO, REINOS, TABERNAS,
} from '../datos/generadores.js';
import { NOMBRES_HEROE } from '../datos/heroes.js';
import { APELLIDOS_JJK, NOMBRES_JJK } from '../datos/jujutsu/heroes.js';
import { CULTURAS } from '../datos/tierramedia/culturas.js';
import { GRUPOS_TM, OBJETOS_TM, PNJ_TIERRA_MEDIA, POSADAS_TM, PUEBLOS_TM, RUINAS_TM } from '../datos/tierramedia/generadores.js';
import { calcularDificultadEncuentro, umbralesPxGrupo } from '../motor/calculadoraEncuentros.js';
import { uno, varios } from './heroes.js';
import { textoDeBloque } from './normas.js';
import { leerSistema, SISTEMA_JUJUTSU } from './sistemas.js';

// Lo que quien dirige pide «al azar». Los nombres y personajes son de esta web; los
// encuentros salen de los umbrales del manual y los objetos, de sus listas.

const articulo = (genero) => (genero ? 'La' : 'El');

const ciudad = (azar) => (azar() < 0.65 ? uno(CIUDADES.inicio, azar) + uno(CIUDADES.fin, azar) : `${uno(CIUDADES.sueltas, azar)} ${uno(CIUDADES.de, azar)}`);
const barrio = (azar) => uno(LUGARES_JJK.inicio, azar) + uno(LUGARES_JJK.fin, azar);
const grupo = ({ que, de }, azar) => {
  const [nombre, genero] = uno(que, azar);
  return `${articulo(genero)} ${nombre} ${uno(de, azar)}`;
};

const taberna = ({ quien, como }) => (azar) => {
  const [nombre, genero] = uno(quien, azar);
  return `${articulo(genero)} ${nombre} ${uno(como, azar)[genero]}`;
};
const deNombres = (listas, clave, azar) => {
  const [nombres, apellidos] = listas[clave] || uno(Object.values(listas), azar);
  return `${uno(nombres, azar)} ${uno(apellidos, azar)}`;
};
const NOMBRES_TM = Object.fromEntries(CULTURAS.map((c) => [c.clave, c.nombres]));
// Los del manual: un nombre y, en los pueblos que lo usan, un apellido.
const nombreTM = (cultura, azar) => {
  const n = NOMBRES_TM[cultura] || uno(Object.values(NOMBRES_TM), azar);
  return [uno([...n.mujeres, ...n.hombres], azar), n.apellidos && uno(n.apellidos, azar)].filter(Boolean).join(' ');
};

const FABRICAS = {
  dnd: {
    personaje: (azar, raza) => deNombres(NOMBRES_HEROE, raza, azar),
    ciudad,
    taberna: taberna(TABERNAS),
    reino: (azar) => `${uno(REINOS, azar)} de ${uno(RAICES_REINO, azar)}`,
    objeto: (azar) => `${uno(OBJETOS_DND.cosa, azar)} ${uno(OBJETOS_DND.de, azar)}`,
    grupo: (azar) => grupo(GRUPOS_DND, azar),
  },
  jujutsu: {
    personaje: (azar) => `${uno(NOMBRES_JJK, azar)} ${uno(APELLIDOS_JJK, azar)}`,
    maldicion: (azar) => (azar() < 0.6 ? `${uno(MALDICIONES_JJK.quien, azar)} ${uno(MALDICIONES_JJK.hace, azar)}` : `${uno(MALDICIONES_JJK.parte, azar)} ${uno(MALDICIONES_JJK.de, azar)}`),
    lugar: (azar) => `${uno(LUGARES_JJK.que, azar)} ${barrio(azar)}`,
    local: (azar) => `${uno(LOCALES_JJK.que, azar)} ${uno(LOCALES_JJK.nombre, azar)}`,
    objeto: (azar) => `${uno(OBJETOS_JJK.cosa, azar)} ${uno(OBJETOS_JJK.de, azar)}`,
    grupo: (azar) => grupo(GRUPOS_JJK, azar),
  },
  tierramedia: {
    personaje: (azar, cultura) => nombreTM(cultura, azar),
    ciudad: (azar) => `${uno(PUEBLOS_TM.inicio, azar)} ${uno(PUEBLOS_TM.fin, azar)}`,
    taberna: taberna(POSADAS_TM),
    lugar: (azar) => `${uno(RUINAS_TM.que, azar)} ${uno(RUINAS_TM.de, azar)}`,
    objeto: (azar) => `${uno(OBJETOS_TM.cosa, azar)} ${uno(OBJETOS_TM.de, azar)}`,
    grupo: (azar) => grupo(GRUPOS_TM, azar),
  },
};
const fabricas = (sistema) => FABRICAS[leerSistema(sistema)];

export function generarNombres({ sistema, tipo, raza, cuantos = 8, azar = Math.random }) {
  const hacer = fabricas(sistema)[tipo];
  const salidos = new Set();
  for (let i = 0; i < cuantos * 12 && salidos.size < cuantos; i += 1) salidos.add(hacer(azar, raza));
  return [...salidos];
}

const PIEZAS_PNJ = { dnd: PNJ_DND, jujutsu: PNJ_JUJUTSU, tierramedia: PNJ_TIERRA_MEDIA };
export function pnjAlAzar(sistema, azar = Math.random) {
  const piezas = PIEZAS_PNJ[leerSistema(sistema)];
  return { nombre: fabricas(sistema).personaje(azar), ...Object.fromEntries(Object.entries(piezas).map(([campo, lista]) => [campo, uno(lista, azar)])) };
}

// --- Encuentros -----------------------------------------------------------------

export const DIFICULTADES = [['facil', 'Fácil'], ['medio', 'Medio'], ['dificil', 'Difícil'], ['mortal', 'Mortal']];

// Busca un grupo de criaturas que dé justo la dificultad pedida con los umbrales del
// manual. `criaturas`: [{ id, nombre, px }]. Devuelve [{ id, nombre, px, cantidad }], o
// null si con esas criaturas no sale ninguno.
export function proponerEncuentro({ criaturas, niveles, dificultad, maximo = 8, azar = Math.random }) {
  const umbrales = umbralesPxGrupo(niveles);
  const claves = DIFICULTADES.map(([clave]) => clave);
  const desde = umbrales[dificultad];
  // Mortal no tiene techo en el manual: se pone uno para que siga siendo jugable.
  const hasta = umbrales[claves[claves.indexOf(dificultad) + 1]] ?? desde * 1.5;
  // Las que valen menos que una migaja del encuentro solo harían bulto.
  const sirven = criaturas.filter((c) => c.px > 0 && c.px <= hasta && c.px * maximo * 4 >= desde);
  for (let intento = 0; intento < 600 && sirven.length; intento += 1) {
    const monstruos = varios(sirven, 1 + Math.floor(azar() * 3), azar).map((c) => ({ id: c.id, nombre: c.nombre, px: c.px, cantidad: 1 }));
    for (let total = monstruos.length; total <= maximo; total += 1) {
      const { pxAjustado, dificultad: sale } = calcularDificultadEncuentro({ nivelesJugadores: niveles, monstruos });
      if (sale === dificultad && pxAjustado < hasta) return monstruos;
      if (pxAjustado >= hasta) break;
      // De las más flojas suele haber más.
      const [floja] = [...monstruos].sort((a, b) => a.px - b.px);
      (azar() < 0.7 ? floja : uno(monstruos, azar)).cantidad += 1;
    }
  }
  return null;
}

// --- Recompensas ----------------------------------------------------------------

export const RAREZAS = ['Común', 'Infrecuente', 'Raro', 'Muy raro', 'Legendario'];
const RAREZA_ESCRITA = [
  [/muy rar[oa]/i, 'Muy raro'],
  [/infrecuente/i, 'Infrecuente'],
  [/legendari[oa]/i, 'Legendario'],
  [/\brar[oa]\b/i, 'Raro'],
  [/com[uú]n/i, 'Común'],
];
const ES_OBJETO = /^(arma|armadura|objeto maravilloso|poción|anillo|bastón|vara|varita|pergamino)\b/i;

// Los objetos mágicos del capítulo del reglamento: { nombre, rareza, clase, texto }.
export function objetosMagicos(capitulo) {
  return capitulo.flatMap(({ n, t, b = [] }) => {
    const [linea = '', ...resto] = b.map(textoDeBloque);
    if (n !== 4 || !ES_OBJETO.test(linea)) return [];
    // En algunos la descripción va pegada a la primera línea.
    const [, tipo, sigue = ''] = /^([^.]{0,140}?(?:común|comun|infrecuente|rar[oa]|legendari[oa]|artefacto)(?:\s*\([^)]*\))*)\s*(.*)$/is.exec(linea) || [null, linea];
    const rareza = RAREZA_ESCRITA.map(([re, nombre]) => [tipo.search(re), nombre]).filter(([i]) => i >= 0).sort((x, y) => x[0] - y[0])[0]?.[1];
    return rareza ? [{ nombre: t, rareza, clase: tipo.split(/[,(]/)[0].trim(), sintonizacion: /requiere sintoni/i.test(tipo), texto: [sigue, ...resto].filter(Boolean).join('\n') }] : [];
  });
}

const tramoDe = (nivel, tramos) => tramos.find(([hasta]) => nivel <= hasta) || tramos.at(-1);
const FACTOR = { facil: 0.5, medio: 1, dificil: 1.6, mortal: 2.5 };
const SUERTE = { facil: 0.25, medio: 0.45, dificil: 0.8, mortal: 1.4 };
// [hasta qué nivel, monedas por jugador, qué puede tocar]. Cifras de esta web: las normas
// abiertas no traen tablas de tesoro.
const TRAMOS_DND = [[4, 25, ['Común', 'Infrecuente']], [10, 200, ['Infrecuente', 'Infrecuente', 'Raro']], [16, 1200, ['Raro', 'Muy raro']], [20, 5000, ['Muy raro', 'Legendario']]];
const TRAMOS_JJK = [[2, 600, ['grado-4']], [5, 1500, ['grado-4', 'grado-3', 'grado-3']], [9, 4000, ['grado-3', 'grado-2']], [16, 15000, ['grado-2', 'grado-1']], [20, 60000, ['grado-1', 'grado-especial']]];
// En la Tierra Media se cobra en plata: el oro es cosa de reyes y dragones.
const TRAMOS_TM = [[3, 4, ['Corriente', 'Corriente', 'Artefacto']], [6, 10, ['Corriente', 'Artefacto', 'Maravilloso']], [20, 25, ['Artefacto', 'Maravilloso', 'Famoso']]];
const TRAMOS = { dnd: TRAMOS_DND, jujutsu: TRAMOS_JJK, tierramedia: TRAMOS_TM };
const redondear = (n) => {
  const paso = 10 ** Math.max(0, Math.floor(Math.log10(Math.max(1, n))) - 1);
  return Math.max(1, Math.round(n / paso) * paso);
};

// Botín a la medida del encuentro. `objetos` es de dónde escoger: en Jujutsu con `grado` y en
// los demás con `rareza`. Devuelve { cantidad, objetos }: monedas de oro o dólares para
// repartir y lo que se encuentra.
export function proponerRecompensa({ sistema, nivel, jugadores, dificultad, objetos = [], azar = Math.random }) {
  const jujutsu = sistema === SISTEMA_JUJUTSU;
  const [, base, posibles] = tramoDe(nivel, TRAMOS[leerSistema(sistema)]);
  const cantidad = redondear(base * jugadores * FACTOR[dificultad] * (0.7 + azar() * 0.6));
  const suerte = SUERTE[dificultad] + jugadores * 0.03;
  const cuantos = Math.floor(suerte) + (azar() < suerte % 1 ? 1 : 0);
  const encontrados = [];
  for (let i = 0; i < cuantos; i += 1) {
    const toca = uno(posibles, azar);
    const candidatos = objetos.filter((o) => (jujutsu ? o.grado : o.rareza) === toca && !encontrados.includes(o));
    if (candidatos.length) encontrados.push(uno(candidatos, azar));
  }
  return { cantidad, objetos: encontrados };
}
