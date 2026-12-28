import { juntarObjetos } from './heroes.js';
import { SISTEMA_JUJUTSU, SISTEMA_TIERRA_MEDIA } from './sistemas.js';

// Pasar cosas de unas manos a otras. Lo que entrega quien dirige es una fila
// `mesa:regalo:…`; lo que da un jugador va en su propia ficha (`ofrece`), que es la única
// que puede escribir. Quien lo recibe lo coge y apunta el identificador en `recogidos`:
// así nada se coge dos veces.

export const MONEDAS = [['pt', 'Platino'], ['po', 'Oro'], ['pe', 'Electro'], ['pp', 'Plata'], ['pc', 'Cobre']];
// En la Tierra Media no se acuñan ni platino ni electro.
export const monedasDe = (sistema) => (sistema === SISTEMA_TIERRA_MEDIA ? MONEDAS.filter(([m]) => ['po', 'pp', 'pc'].includes(m)) : MONEDAS);
const MAX_RECOGIDOS = 80;
const entero = (n) => Math.max(0, Math.floor(Number(n) || 0));

// Lo que vale cada moneda, en cobres.
const EN_COBRE = { pt: 1000, po: 100, pe: 50, pp: 10, pc: 1 };
const enCobre = (monedas) => MONEDAS.reduce((suma, [m]) => suma + entero(monedas?.[m]) * EN_COBRE[m], 0);
export const totalEnOro = (monedas) => enCobre(monedas) / EN_COBRE.po;

// Paga una cantidad. Si no hay bastantes de esa moneda, junta de las demás, de menor a
// mayor, y da el cambio. Devuelve null si no llega.
export function gastar(monedas, moneda, cantidad) {
  const quedan = Object.fromEntries(MONEDAS.map(([m]) => [m, entero(monedas?.[m])]));
  let debe = cantidad * EN_COBRE[moneda];
  if (debe > enCobre(quedan)) return null;
  const pagar = (m, cuantas) => {
    quedan[m] -= cuantas;
    debe -= cuantas * EN_COBRE[m];
  };
  pagar(moneda, Math.min(quedan[moneda], cantidad));
  const deMenorAMayor = MONEDAS.map(([m]) => m).reverse();
  deMenorAMayor.forEach((m) => pagar(m, Math.min(quedan[m], Math.floor(debe / EN_COBRE[m]))));
  if (debe > 0) {
    pagar(deMenorAMayor.find((m) => quedan[m] > 0 && EN_COBRE[m] > debe), 1);
    ['po', 'pp', 'pc'].forEach((m) => {
      const vuelta = Math.floor(-debe / EN_COBRE[m]);
      quedan[m] += vuelta;
      debe += vuelta * EN_COBRE[m];
    });
  }
  return quedan;
}

const LISTAS = { [SISTEMA_JUJUTSU]: ['herramientas', 'equipo'] };
const listasDe = (sistema) => LISTAS[sistema] || ['equipo'];
const idDe = (objeto) => objeto.id_instancia || objeto.id;

// Todo lo que lleva encima, venga de la lista que venga.
export const objetosDe = (ficha, sistema) =>
  listasDe(sistema).flatMap((lista) =>
    (ficha[lista] || []).filter((o) => idDe(o) && o.nombre).map((objeto) => ({ lista, clave: idDe(objeto), nombre: objeto.nombre, cantidad: objeto.cantidad || 1, puesto: Boolean(objeto.equipado || objeto.equipada), objeto }))
  );

export const VACIO = { objetos: [], monedas: {}, dinero: 0 };

// «3 raciones, Daga y 12 po»
export function decirCosas({ objetos = [], monedas = {}, dinero = 0 }) {
  const partes = [
    ...objetos.map(({ objeto }) => (objeto.cantidad > 1 ? `${objeto.nombre} (${objeto.cantidad})` : objeto.nombre)),
    ...MONEDAS.filter(([m]) => monedas[m] > 0).map(([m]) => `${monedas[m].toLocaleString('es-ES')} ${m}`),
    ...(dinero > 0 ? [`${dinero.toLocaleString('es-ES')} $`] : []),
  ];
  return partes.length > 1 ? `${partes.slice(0, -1).join(', ')} y ${partes.at(-1)}` : partes[0] || 'Nada';
}
export const hayCosas = (cosas) => decirCosas(cosas) !== 'Nada';

// Mete en una ficha lo recibido. Cada objeto estrena identificador, sin equipar.
export function meter(ficha, { objetos = [], monedas = {}, dinero = 0 }, nuevoId = () => crypto.randomUUID()) {
  const nueva = { ...ficha };
  objetos.forEach(({ lista, objeto }) => {
    const { id, id_instancia, ...cosa } = objeto;
    const limpio = lista === 'herramientas' ? { ...cosa, id: nuevoId(), equipada: false } : { ...cosa, [id_instancia ? 'id_instancia' : 'id']: nuevoId(), cantidad: entero(cosa.cantidad) || 1, equipado: false };
    nueva[lista] = lista === 'herramientas' ? [...(nueva[lista] || []), limpio] : juntarObjetos(nueva[lista] || [], [limpio]);
  });
  if (Object.values(monedas).some((n) => n > 0)) {
    nueva.monedas = { ...ficha.monedas };
    MONEDAS.forEach(([m]) => (nueva.monedas[m] = entero(nueva.monedas[m]) + entero(monedas[m])));
  }
  if (dinero > 0) nueva.dinero = entero(ficha.dinero) + entero(dinero);
  return nueva;
}

// Quita de una ficha lo que se da. Devuelve null si ya no lo tiene.
export function sacar(ficha, { objetos = [], monedas = {}, dinero = 0 }) {
  const nueva = { ...ficha };
  for (const { lista, objeto } of objetos) {
    const suyo = (nueva[lista] || []).find((o) => idDe(o) === idDe(objeto));
    const quedan = suyo && (suyo.cantidad || 1) - (objeto.cantidad || 1);
    if (!suyo || quedan < 0) return null;
    nueva[lista] = quedan ? nueva[lista].map((o) => (o === suyo ? { ...o, cantidad: quedan } : o)) : nueva[lista].filter((o) => o !== suyo);
  }
  for (const [m, n] of Object.entries(monedas)) {
    if (!n) continue;
    if (entero(nueva.monedas?.[m]) < n) return null;
    nueva.monedas = { ...nueva.monedas, [m]: entero(nueva.monedas[m]) - n };
  }
  if (dinero) {
    if (entero(nueva.dinero) < dinero) return null;
    nueva.dinero = entero(nueva.dinero) - dinero;
  }
  return nueva;
}

// Dar algo a otra ficha: sale de la mochila y queda esperando a que lo cojan.
export function ofrecer(ficha, para, cosas, id = crypto.randomUUID()) {
  const sin = sacar(ficha, cosas);
  return sin && { ...sin, ofrece: [...(ficha.ofrece || []), { id, para, cosas }] };
}
export function retirarOferta(ficha, id) {
  const oferta = (ficha.ofrece || []).find((o) => o.id === id);
  return oferta ? { ...meter(ficha, oferta.cosas), ofrece: ficha.ofrece.filter((o) => o.id !== id) } : ficha;
}

export const recoger = (ficha, { id, cosas }) => ({ ...meter(ficha, cosas), recogidos: [...(ficha.recogidos || []), id].slice(-MAX_RECOGIDOS) });
const yaCogido = (fichas, para, id) => Boolean(fichas.find((f) => f.id === para)?.recogidos?.includes(id));

// Lo que espera a alguno de mis personajes: del máster y de los compañeros.
export function esperandoA(mios, regalos, fichas) {
  const mias = new Set(mios.map((f) => f.id));
  const deMaster = regalos.map((r) => ({ id: r.id, para: r.para, cosas: r, nota: r.texto, de: null }));
  const deOtros = [...new Map([...fichas, ...mios].map((f) => [f.id, f])).values()].flatMap((f) => (f.ofrece || []).map((o) => ({ ...o, nota: '', de: f.nombre || 'Un compañero' })));
  return [...deMaster, ...deOtros].filter((x) => mias.has(x.para) && !yaCogido(mios, x.para, x.id));
}

// La ficha sin las ofertas que ya han cogido, o la misma si no hay cambios.
export function limpiarOfertas(ficha, fichas) {
  const quedan = (ficha.ofrece || []).filter((o) => !yaCogido(fichas, o.para, o.id));
  return quedan.length === (ficha.ofrece || []).length ? ficha : { ...ficha, ofrece: quedan };
}
export const regalosCogidos = (regalos, fichas) => regalos.filter((r) => yaCogido(fichas, r.para, r.id)).map((r) => r.id);
