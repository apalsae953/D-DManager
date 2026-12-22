// Tiradas de dados. Lógica pura y sin React, para poder probarla aparte.
// `azar` se inyecta en las pruebas; en la aplicación se usa el del navegador.

const MAX_DADOS = 100;
const MAX_CARAS = 1000;

export function lanzarDado(caras, azar = Math.random) {
  return 1 + Math.floor(azar() * caras);
}

// Interpreta notaciones como "2d6+3", "d20", "1d8 + 1d4 - 1" o "1d8 Cortante".
// Lo que no sea dado ni número (el tipo de daño, por ejemplo) se ignora.
// Devuelve null si no hay nada que tirar.
export function analizarNotacion(texto) {
  if (texto === null || texto === undefined) return null;
  const limpio = String(texto).toLowerCase().replace(/[−–]/g, '-');
  const partes = [...limpio.matchAll(/([+-]?)\s*(?:(\d*)d(\d+)|(\d+))(?![\d]*[a-záéíóúñ])/g)];

  const grupos = [];
  let modificador = 0;
  for (const [, signo, cantidad, caras, suelto] of partes) {
    const factor = signo === '-' ? -1 : 1;
    if (caras) {
      const n = Math.min(MAX_DADOS, Math.max(1, Number(cantidad || 1)));
      const c = Math.min(MAX_CARAS, Number(caras));
      if (c >= 2) grupos.push({ cantidad: n, caras: c, signo: factor });
    } else {
      modificador += factor * Number(suelto);
    }
  }
  return grupos.length ? { grupos, modificador } : null;
}

export function formatearModificador(valor) {
  if (!valor) return '';
  return valor > 0 ? ` + ${valor}` : ` − ${Math.abs(valor)}`;
}

// Tira una notación. `critico` duplica los dados pero no el modificador, que es
// la regla de 5e; `multiplicadorDados` permite el ×3 del Flash Negro.
export function tirarNotacion(texto, { critico = false, multiplicadorDados, extra = 0, azar } = {}) {
  const analizada = analizarNotacion(texto);
  if (!analizada) return null;
  const factor = multiplicadorDados ?? (critico ? 2 : 1);
  const modificador = analizada.modificador + extra;

  const grupos = analizada.grupos.map((g) => ({
    ...g,
    cantidad: g.cantidad * factor,
    resultados: Array.from({ length: g.cantidad * factor }, () => lanzarDado(g.caras, azar)),
  }));
  const sumaDados = grupos.reduce((t, g) => t + g.signo * g.resultados.reduce((a, b) => a + b, 0), 0);

  return {
    notacion:
      grupos.map((g, i) => `${g.signo < 0 ? ' − ' : i ? ' + ' : ''}${g.cantidad}d${g.caras}`).join('') +
      formatearModificador(modificador),
    grupos,
    modificador,
    total: sumaDados + modificador,
  };
}

// "2d6 + 1d8" a partir de las caras de cada dado; los iguales vienen seguidos.
export function notacionDe(caras) {
  const cuenta = new Map();
  caras.forEach((c) => cuenta.set(c, (cuenta.get(c) || 0) + 1));
  return [...cuenta].map(([c, n]) => `${n}d${c}`).join(' + ');
}

// Tirada hecha con dados de verdad: en vez de azar trae lo que marca cada uno,
// como { caras, valor }. Devuelve lo mismo que `tirarNotacion`.
export function sumarDados(dados) {
  const caras = dados.map((d) => d.caras);
  const grupos = [...new Set(caras)].map((c) => {
    const resultados = dados.filter((d) => d.caras === c).map((d) => d.valor);
    return { cantidad: resultados.length, caras: c, signo: 1, resultados };
  });
  return { notacion: notacionDe(caras), grupos, modificador: 0, total: dados.reduce((t, d) => t + d.valor, 0) };
}

// Tirada de d20 con ventaja o desventaja. Tener las dos a la vez se anula, así
// que quien llama debe resolverlo antes y pasar un único modo.
export function tirarD20({ modificador = 0, modo = 'normal', rangoCritico = 20, azar } = {}) {
  const dados = modo === 'normal' ? [lanzarDado(20, azar)] : [lanzarDado(20, azar), lanzarDado(20, azar)];
  const natural = modo === 'ventaja' ? Math.max(...dados) : modo === 'desventaja' ? Math.min(...dados) : dados[0];
  return {
    notacion: `1d20${formatearModificador(modificador)}`,
    dados,
    natural,
    modo,
    modificador,
    total: natural + modificador,
    critico: natural >= rangoCritico,
    pifia: natural === 1,
  };
}

// Ventaja y desventaja simultáneas se anulan, vengan de donde vengan.
export function combinarModos(...modos) {
  const ventaja = modos.includes('ventaja');
  const desventaja = modos.includes('desventaja');
  if (ventaja === desventaja) return 'normal';
  return ventaja ? 'ventaja' : 'desventaja';
}
