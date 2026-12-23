import { HABILIDADES_INFO } from '../datos/datosCreacion.js';
import { normalizar } from './busqueda.js';

// De una ficha del reglamento (un nodo de `public/normas/`) a una criatura del
// bestiario, con los mismos campos que las que se crean a mano. Los textos pasan
// tal cual; solo la velocidad cambia de metros a pies, que es como la guarda la web.

const limpio = (html) => String(html ?? '').replace(/<\/?[bi]>/g, '').replace(/\s+/g, ' ').trim();
const numero = (texto) => Number(String(texto).replace(/[^\d]/g, '')) || 0;
const conSigno = (texto) => Number(String(texto).replace('−', '-').replace('+', ''));
const enPies = (metros) => Math.round((Number(metros.replace(',', '.')) / 1.5) * 5);

export const esCriatura = (nodo) => nodo.n === 4 && nodo.b.some(([tipo]) => tipo === 'c');

const TAMANOS = { diminut: 'Diminuto', pequen: 'Pequeño', median: 'Mediano', grande: 'Grande', enorme: 'Enorme', gargantuesc: 'Gargantuesco' };
const TIPOS = {
  aberracion: 'aberracion', automata: 'constructo', bestia: 'bestia', celestial: 'celestial', cieno: 'cieno', dragon: 'dragon', elemental: 'elemental',
  feerico: 'hada', gigante: 'gigante', humanoide: 'humanoide', infernal: 'infernal', monstruosidad: 'monstruosidad', 'muerto viviente': 'no-muerto', planta: 'planta',
};
const GRUPO_ENJAMBRE = { bestias: 'bestia', 'muertos vivientes': 'no-muerto' };

// «Infernal Grande (demonio), caótico malvado», «Enjambre Mediano de bestias Diminutas…»
function leerClase(meta) {
  const corte = meta.lastIndexOf(', ');
  const quien = meta.slice(0, corte).replace(/,\s*\(/, ' (');
  const [, cabeza, parentesis] = /^(.*?)\s*(?:\((.*)\))?$/.exec(quien);
  const palabras = normalizar(cabeza);
  const tamano = Object.entries(TAMANOS).find(([raiz]) => palabras.split(' ').some((p, i) => i > 0 && p.startsWith(raiz)))?.[1] || 'Mediano';
  const enjambre = /^enjambre \w+ de (.+) \w+$/.exec(palabras);
  const tipo = enjambre ? GRUPO_ENJAMBRE[enjambre[1]] : TIPOS[Object.keys(TIPOS).find((t) => palabras.startsWith(t))];
  // «Mediano o Pequeño»: se guarda el primero y la opción queda a la vista.
  const otro = / o (\w+)$/.exec(cabeza)?.[1];
  const alineamiento = meta.slice(corte + 2);
  return {
    tipo: tipo || 'monstruosidad',
    tamano,
    subtipo: [enjambre && 'enjambre', parentesis, otro && `también ${otro.toLowerCase()}`].filter(Boolean).join(', '),
    alineamiento: alineamiento[0].toUpperCase() + alineamiento.slice(1),
  };
}

// «9 m, volar 18 m (levitar)» → { caminar: 30, 'volar (levitar)': 60 }. Lo que va
// entre paréntesis en las criaturas que cambian de forma son otras velocidades.
function leerVelocidad(texto) {
  const [, base, dentro] = /^(.*?\d (?:metros|m)) \((\d.*)\)$/.exec(texto) || [null, texto, ''];
  const deOtraForma = / m( en formas? .*)$/.exec(dentro)?.[1] || '';
  const partes = [...base.split(', '), ...(dentro ? dentro.split(', ').map((p) => (/ en formas? /.test(p) ? p : p + deOtraForma)) : [])];
  const velocidad = {};
  for (const parte of partes) {
    const [, modo, metros, nota] = /^(\D*?)\s*([\d,]+)(?: (?:metros|m)\b)?\s*(.*?)\.?$/.exec(parte) || [];
    if (metros) velocidad[[modo || 'caminar', nota].filter(Boolean).join(' ')] = enPies(metros);
  }
  return velocidad;
}

// «17 (armadura natural)», «10 en forma humanoide, 11…»
function leerArmadura(texto) {
  const [, valor, resto] = /^(\d+)\s*(.*)$/.exec(texto);
  return { valor: Number(valor), notas: /^\([^()]*\)$/.test(resto) ? resto.slice(1, -1) : resto };
}

const NOMBRES_2014 = { 'conocimiento arcano': 'arcanos' };
const HABILIDADES = new Map(HABILIDADES_INFO.map((h) => [normalizar(h.nombre), h.clave]));
function leerHabilidades(texto) {
  const pares = [...texto.matchAll(/([^\d,+−()-]+?)\s*([+−-]\d+)/g)].map(([, nombre, bono]) => {
    const clave = normalizar(nombre);
    return [HABILIDADES.get(NOMBRES_2014[clave] || clave) || clave, conSigno(bono)];
  });
  return Object.fromEntries(pares);
}

const ESTADOS = ['agarrado', 'apresado', 'asustado', 'aturdido', 'cansancio', 'cegado', 'derribado', 'ensordecido', 'envenenado', 'hechizado', 'incapacitado', 'inconsciente', 'invisible', 'paralizado', 'petrificado'];
// En 2014 «contundente, cortante y perforante de ataques no mágicos» es una sola cosa.
const enLista = (texto) => (texto ? texto.split('; ').flatMap((t) => (/ de ataques | daño /.test(t) ? [t] : t.split(', '))) : []);
function leerInmunidades(texto = '') {
  const [antes, despues] = texto.split('; ');
  if (despues !== undefined) return [enLista(antes), enLista(despues)];
  return ESTADOS.some((e) => antes.startsWith(e)) ? [[], enLista(antes)] : [enLista(antes), []];
}

const SECCIONES = { Atributos: 'habilidades_especiales', Acciones: 'acciones', 'Acciones adicionales': 'acciones', Reacciones: 'reacciones', 'Acciones legendarias': 'acciones_legendarias' };

function leerCapacidades(bloques, deEstampa) {
  const listas = { habilidades_especiales: [], acciones: [], reacciones: [], acciones_legendarias: [] };
  let seccion = 'habilidades_especiales';
  let coletilla = '';
  let abierto = null; // nombre partido en dos líneas
  // A veces el documento junta dos capacidades en un párrafo: cada nombre abre la suya.
  const sueltos = bloques.flatMap(([tipo, dato]) => (tipo === 'p' ? dato.split(/(?<=\S)\s+(?=<b><i>)/).map((t) => [tipo, t]) : [[tipo, dato]]));
  for (const [tipo, dato] of sueltos) {
    if (tipo === 'h') {
      seccion = SECCIONES[limpio(dato)] || seccion;
      coletilla = limpio(dato) === 'Acciones adicionales' ? ' (acción adicional)' : '';
      continue;
    }
    const lista = listas[seccion];
    const con = tipo === 'p' && (/^\s*<b><i>(.*?)<\/i><\/b>\s*(.*)$/s.exec(dato) || ((seccion === 'acciones_legendarias' || !lista.length) && /^\s*<b>(.*?)<\/b>\s*(.*)$/s.exec(dato)));
    if (con) {
      const nombre = limpio(abierto ? `${abierto} ${con[1]}` : con[1]);
      abierto = null;
      if (!con[2].trim() && !/\.$/.test(nombre)) abierto = nombre;
      else lista.push({ nombre: nombre.replace(/\.$/, '') + coletilla, descripcion: limpio(con[2]) });
      continue;
    }
    const texto = tipo === 'q' ? dato.map(limpio).join('\n') : limpio(dato);
    // Al final de algunas fichas de 2014 hay un párrafo que cuenta cómo es la criatura, con
    // su nombre en negrita dentro de la frase.
    if (tipo === 'q' || (deEstampa && tipo === 'p' && /\S\s*<b>\p{Ll}/u.test(dato))) listas.habilidades_especiales.push({ nombre: 'Cómo es', descripcion: texto });
    else if (lista.length) lista.at(-1).descripcion += `\n${texto}`;
    else lista.push({ nombre: seccion === 'acciones_legendarias' ? 'Cómo se usan' : 'Nota', descripcion: texto });
  }
  return listas;
}

const DATOS = /^(CA|Clase de Armadura|Iniciativa|PG|Puntos de golpe|Velocidad|Tiradas de salvación|Habilidades|Resistencias?(?: a daño)?|Vulnerabilidad(?:es)?(?: a daño)?|Inmunidades|Inmunidad a daño|Inmunidad a estados|Equipo|Sentidos|Idiomas|VD|Desafío): (.*)$/;

export function criaturaDeNorma(nodo) {
  const datos = {};
  const resto = [];
  let ultimo = null;
  let clase = null;
  let puntuaciones = [];
  // La tarasca de 2014 trae dos datos en el mismo renglón.
  const bloques = nodo.b.flatMap((b) => (b[0] === 'p' && /^<b>[^<]*<\/b>:/.test(b[1]) ? b[1].replace('</b>:', ':</b>').split(/\s+(?=<b>)/).map((t) => ['a', t]) : [b]));
  for (const bloque of bloques) {
    const texto = bloque[0] === 'a' ? DATOS.exec(limpio(bloque[1])) : null;
    if (texto) datos[texto[1]] = texto[2];
    else if (bloque[0] === 'm' && !clase) clase = leerClase(limpio(bloque[1]));
    else if (bloque[0] === 'c') puntuaciones = bloque[1];
    else if (bloque[0] === 'a' && !resto.length) datos[ultimo] += `, ${limpio(bloque[1])}`; // renglón partido
    else resto.push(bloque);
    if (texto) ultimo = texto[1];
  }

  const caracteristicas = {};
  const salvaciones = leerHabilidades(datos['Tiradas de salvación'] || '');
  for (const [nombre, valor, mod, salvacion] of puntuaciones) {
    const clave = nombre.toLowerCase();
    caracteristicas[clave] = Number(valor);
    if (salvacion && salvacion !== mod) salvaciones[clave] = conSigno(salvacion);
  }

  const [, promedio, formula] = /^(\d+) \((.*)\)$/.exec(datos.PG || datos['Puntos de golpe']);
  const [, nivel, px] = /^([\d/]+) \((\d[\d\s]*) PX/.exec(datos.VD || datos.Desafío);
  const [arriba, abajo = 1] = nivel.split('/').map(Number);
  const [dano, estados] = datos.Inmunidades !== undefined ? leerInmunidades(datos.Inmunidades) : [enLista(datos['Inmunidad a daño']), enLista(datos['Inmunidad a estados'])];

  const capacidades = leerCapacidades(resto, 'Desafío' in datos);
  // En 2024 la iniciativa no siempre es la de Destreza.
  const iniciativa = /^[+−]\d+/.exec(datos.Iniciativa || '')?.[0];
  if (iniciativa && conSigno(iniciativa) !== Math.floor((caracteristicas.des - 10) / 2)) capacidades.habilidades_especiales.unshift({ nombre: 'Iniciativa', descripcion: datos.Iniciativa });
  if (datos.Equipo) capacidades.habilidades_especiales.push({ nombre: 'Equipo', descripcion: datos.Equipo });

  return {
    nombre: nodo.t,
    ...clase,
    clase_armadura: leerArmadura(datos.CA || datos['Clase de Armadura']),
    puntos_vida: { promedio: Number(promedio), formula: formula.replace(/\s/g, '').replace('−', '-') },
    velocidad: leerVelocidad(datos.Velocidad),
    caracteristicas,
    salvaciones,
    habilidades: leerHabilidades(datos.Habilidades || ''),
    vulnerabilidades_dano: enLista(datos.Vulnerabilidades || datos['Vulnerabilidad a daño']),
    resistencias_dano: enLista(datos.Resistencias || datos['Resistencia a daño']),
    inmunidades_dano: dano,
    inmunidades_condicion: estados,
    sentidos: datos.Sentidos || '',
    idiomas: datos.Idiomas || '',
    nivel_desafio: arriba / abajo,
    px: numero(px),
    ...capacidades,
    es_srd: false,
    visible: false,
  };
}

// La copia propia de esa misma ficha, si ya se había añadido.
export const copiaEnBestiario = (criaturas, usuarioId, criatura) =>
  criaturas.find(
    (m) =>
      m.propietario_id === usuarioId &&
      m.nombre.startsWith(criatura.nombre) &&
      m.puntos_vida?.formula === criatura.puntos_vida.formula &&
      m.clase_armadura?.valor === criatura.clase_armadura.valor &&
      m.habilidades_especiales?.length === criatura.habilidades_especiales.length
  );
