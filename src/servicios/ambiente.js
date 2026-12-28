import { SISTEMA_TIERRA_MEDIA } from '../dominio/sistemas.js';
import { AMBIENTE_PROPIO, segundoDe, sonidoDeMesa } from '../dominio/sonidos.js';
import { guardarLocal } from './almacen.js';
import { cargarSonidos, escucharSonidos, estadoSonidos } from './sonidosPropios.js';

// Sonido de fondo hecho aquí mismo con ruido y osciladores: no hay archivos que
// descargar ni música de nadie. También suenan los audios que cada persona añada en su
// aparato. Quien dirige elige si suena solo en el suyo o en toda la mesa; cada jugador
// decide si lo oye, a qué volumen, o si se pone otra cosa solo para él. El navegador no deja sonar nada hasta que se toca
// la página, así que si hace falta se espera al primer toque.

const AMBIENTES = [
  ['taberna', 'Taberna'], ['bosque', 'Bosque'], ['exploracion', 'Exploración'], ['tormenta', 'Tormenta'], ['combate', 'Combate'],
  ['misterio', 'Misterio'], ['cueva', 'Cueva'], ['mar', 'Mar'], ['desierto', 'Desierto'], ['metro', 'Metro'],
];
// Los mismos sonidos, con nombres de la Tierra Media y sin los que allí no pintan nada.
const AMBIENTES_TIERRA_MEDIA = [
  ['taberna', 'Posada'], ['exploracion', 'Camino'], ['bosque', 'Bosque'], ['tormenta', 'Tormenta'],
  ['misterio', 'Ruinas'], ['cueva', 'Minas'], ['mar', 'Puertos'], ['combate', 'Batalla'],
];
export const ambientesDe = (sistema) => (sistema === SISTEMA_TIERRA_MEDIA ? AMBIENTES_TIERRA_MEDIA : AMBIENTES);
export const nombreAmbiente = (clave, sistema) => [...ambientesDe(sistema), ...AMBIENTES].find(([c]) => c === clave)?.[1] || null;

const CLAVE = 'ambiente';
const FUNDIDO = 1.6;

function leerPreferencia() {
  try {
    const { oir, volumen, donde } = JSON.parse(localStorage.getItem(CLAVE)) || {};
    return { oir: oir === true, volumen: volumen >= 0 && volumen <= 1 ? volumen : 0.5, donde: donde === 'mesa' ? 'mesa' : 'aqui' };
  } catch {
    return { oir: false, volumen: 0.5, donde: 'aqui' };
  }
}

// `pide` es lo que suena en la mesa; `propio`, lo que alguien se pone solo en este aparato.
// Los dos tienen la misma forma. `donde` es adónde manda quien dirige lo que elige.
let estado = { ...leerPreferencia(), pide: null, propio: null, espera: false };
const oyentes = new Set();
const publicar = (cambios) => {
  estado = { ...estado, ...cambios };
  oyentes.forEach((f) => f());
};
export const estadoAmbiente = () => estado;
export const escucharAmbiente = (f) => {
  oyentes.add(f);
  return () => oyentes.delete(f);
};

let ctx = null;
let salida = null;
let sonando = null; // { clave, ganancia, desde, parar, tocar?, callado?, segundo?, dura?, ir?, alinear? }
let pausado = null; // { clave, segundo, dura }: por dónde iba lo propio al pausarlo
let ruidos = {};

// --- Piezas -----------------------------------------------------------------------

// Seis segundos de ruido que se repiten sin que se note.
function bufferDeRuido(color) {
  if (ruidos[color]) return ruidos[color];
  const largo = ctx.sampleRate * 6;
  const buffer = ctx.createBuffer(1, largo, ctx.sampleRate);
  const datos = buffer.getChannelData(0);
  let previo = 0;
  for (let i = 0; i < largo; i += 1) {
    const blanco = Math.random() * 2 - 1;
    previo = color === 'marron' ? (previo + 0.02 * blanco) / 1.02 : blanco;
    datos[i] = color === 'marron' ? previo * 3.5 : blanco * 0.5;
  }
  // El final se funde con el principio para que el bucle no haga «clic».
  const cruce = ctx.sampleRate / 4;
  for (let i = 0; i < cruce; i += 1) datos[largo - cruce + i] = datos[largo - cruce + i] * (1 - i / cruce) + datos[i] * (i / cruce);
  ruidos[color] = buffer;
  return buffer;
}

// Lo que comparten todos los ambientes: crear nodos que se apagan juntos.
function taller(destino) {
  const fuentes = [];
  const relojes = new Set();
  let vivo = true;
  const ganancia = (valor, a = destino) => {
    const g = ctx.createGain();
    g.gain.value = valor;
    g.connect(a);
    return g;
  };
  const filtro = (tipo, frecuencia, q, a) => {
    const f = ctx.createBiquadFilter();
    f.type = tipo;
    f.frequency.value = frecuencia;
    f.Q.value = q;
    f.connect(a);
    return f;
  };
  const oscilador = (tipo, frecuencia, a) => {
    const o = ctx.createOscillator();
    o.type = tipo;
    o.frequency.value = frecuencia;
    o.connect(a);
    o.start();
    fuentes.push(o);
    return o;
  };
  // Sube y baja un valor muy despacio.
  const vaiven = (parametro, frecuencia, cuanto) => oscilador('sine', frecuencia, (() => {
    const g = ctx.createGain();
    g.gain.value = cuanto;
    g.connect(parametro);
    return g;
  })());
  const ruido = (color, tipo, frecuencia, q, volumen, a = destino) => {
    const g = ganancia(volumen, a);
    const f = filtro(tipo, frecuencia, q, g);
    const fuente = ctx.createBufferSource();
    fuente.buffer = bufferDeRuido(color);
    fuente.loop = true;
    fuente.connect(f);
    fuente.start(0, Math.random() * 5);
    fuentes.push(fuente);
    return { ganancia: g.gain, frecuencia: f.frequency };
  };
  const cuerda = (frecuencia, volumen, a = destino) => {
    const g = ganancia(volumen, a);
    const f = filtro('lowpass', frecuencia * 3, 0.5, g);
    oscilador('triangle', frecuencia, f);
    oscilador('sine', frecuencia * 1.004, f);
    return g.gain;
  };
  // Un golpe suelto: nota o ruido que aparece y se apaga.
  const golpe = ({ desde, hasta = desde, dura, volumen, tipo = 'sine', cuando = 0, ataque = 0.005 }) => {
    const t = ctx.currentTime + cuando;
    const g = ganancia(0);
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(volumen, t + ataque);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dura);
    const o = ctx.createOscillator();
    o.type = tipo;
    o.frequency.setValueAtTime(desde, t);
    o.frequency.exponentialRampToValueAtTime(Math.max(1, hasta), t + dura);
    o.connect(g);
    o.start(t);
    o.stop(t + dura + 0.05);
    o.onended = () => g.disconnect();
  };
  const soplo = ({ color = 'blanco', tipo = 'bandpass', frecuencia, q = 1, dura, volumen, cuando = 0, ataque = 0.01 }) => {
    const t = ctx.currentTime + cuando;
    const g = ganancia(0);
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(volumen, t + ataque);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dura);
    const fuente = ctx.createBufferSource();
    fuente.buffer = bufferDeRuido(color);
    fuente.connect(filtro(tipo, frecuencia, q, g));
    fuente.start(t, Math.random() * 3, dura + 0.1);
    fuente.onended = () => g.disconnect();
  };
  // Repite algo cada cierto tiempo, nunca igual.
  const cadaTanto = (minimo, maximo, hacer, primera = Math.random() * maximo) => {
    const poner = (segundos) => {
      const reloj = setTimeout(() => {
        relojes.delete(reloj);
        if (!vivo) return;
        if (ctx.state === 'running') hacer();
        poner(minimo + Math.random() * (maximo - minimo));
      }, segundos * 1000);
      relojes.add(reloj);
    };
    poner(primera);
  };
  const parar = () => {
    vivo = false;
    relojes.forEach(clearTimeout);
    fuentes.forEach((f) => f.stop());
  };
  return { ruido, cuerda, golpe, soplo, vaiven, cadaTanto, parar };
}

const azar = (a, b) => a + Math.random() * (b - a);

// --- Los ambientes ----------------------------------------------------------------

const RECETAS = {
  taberna: ({ ruido, vaiven, golpe, soplo, cadaTanto }) => {
    // Voces lejanas, el fuego y alguna jarra.
    const voces = ruido('marron', 'bandpass', 420, 0.8, 0.5);
    vaiven(voces.ganancia, 0.23, 0.14);
    vaiven(voces.frecuencia, 0.61, 130);
    const otras = ruido('marron', 'bandpass', 900, 1.6, 0.22);
    vaiven(otras.ganancia, 0.37, 0.1);
    cadaTanto(0.12, 0.9, () => soplo({ frecuencia: azar(1500, 4000), q: 3, dura: azar(0.02, 0.06), volumen: azar(0.04, 0.12) }));
    cadaTanto(3, 9, () => [0, azar(0.05, 0.12)].forEach((cuando) => golpe({ desde: azar(1900, 2900), dura: 0.35, volumen: 0.035, cuando })));
    const escala = [294, 330, 370, 440, 494, 587];
    cadaTanto(7, 14, () => Array.from({ length: 6 }, (_, i) => golpe({ desde: escala[Math.floor(Math.random() * 6)], dura: 0.9, volumen: 0.045, tipo: 'triangle', cuando: i * azar(0.24, 0.3) })), 3);
  },
  bosque: ({ ruido, vaiven, golpe, cadaTanto }) => {
    const hojas = ruido('blanco', 'bandpass', 1400, 0.4, 0.07);
    vaiven(hojas.ganancia, 0.09, 0.045);
    vaiven(hojas.frecuencia, 0.05, 500);
    ruido('marron', 'lowpass', 260, 0.5, 0.16);
    cadaTanto(1.5, 6, () => {
      const nota = azar(2200, 4200);
      const veces = 2 + Math.floor(Math.random() * 4);
      for (let i = 0; i < veces; i += 1) golpe({ desde: nota * azar(0.95, 1.1), hasta: nota * azar(0.8, 1.35), dura: 0.12, volumen: 0.035, cuando: i * 0.15, ataque: 0.02 });
    });
    cadaTanto(14, 30, () => [0, 0.55].forEach((cuando) => golpe({ desde: 420, hasta: 370, dura: 0.5, volumen: 0.06, cuando, ataque: 0.08 })));
  },
  exploracion: ({ ruido, cuerda, vaiven, golpe, cadaTanto }) => {
    [[110, 0.07], [164.8, 0.05], [220, 0.035]].forEach(([nota, volumen], i) => vaiven(cuerda(nota, volumen), 0.04 + i * 0.017, volumen * 0.6));
    vaiven(ruido('blanco', 'bandpass', 700, 0.5, 0.03).ganancia, 0.07, 0.018);
    const notas = [330, 392, 440, 494, 587, 659];
    cadaTanto(3, 7, () => {
      const i = Math.floor(Math.random() * 5);
      [notas[i], notas[i + 1]].forEach((desde, n) => golpe({ desde, dura: 2.6, volumen: 0.05, tipo: 'triangle', cuando: n * 0.45, ataque: 0.06 }));
    }, 2);
  },
  tormenta: ({ ruido, vaiven, golpe, soplo, cadaTanto }) => {
    vaiven(ruido('blanco', 'highpass', 1800, 0.3, 0.13).ganancia, 0.11, 0.04);
    ruido('blanco', 'bandpass', 700, 0.6, 0.08);
    vaiven(ruido('marron', 'bandpass', 320, 1.2, 0.3).ganancia, 0.08, 0.18);
    cadaTanto(9, 24, () => {
      soplo({ color: 'marron', tipo: 'lowpass', frecuencia: azar(110, 240), q: 0.4, dura: azar(3, 6), volumen: 1.5, ataque: 0.12 });
      golpe({ desde: 62, hasta: 28, dura: 2.6, volumen: 0.3, ataque: 0.05 });
    }, 4);
  },
  combate: ({ cuerda, vaiven, golpe, soplo, cadaTanto }) => {
    vaiven(cuerda(55, 0.12), 0.13, 0.05);
    vaiven(cuerda(82.4, 0.06), 0.19, 0.03);
    // Dos compases de tambor que cambian un poco cada vez.
    const compas = 2.4;
    cadaTanto(compas, compas, () => {
      [0, 0.45, 0.6, 1.2, 1.5, 1.8, 2.1].forEach((cuando, i) => {
        if (i % 3 && Math.random() < 0.25) return;
        const fuerte = i === 0 || i === 3;
        golpe({ desde: fuerte ? 130 : 185, hasta: fuerte ? 42 : 80, dura: fuerte ? 0.5 : 0.28, volumen: fuerte ? 0.45 : 0.2, cuando });
        soplo({ frecuencia: 900, q: 0.8, dura: 0.08, volumen: fuerte ? 0.14 : 0.06, cuando });
      });
      if (Math.random() < 0.4) golpe({ desde: 110, hasta: 116, dura: 1.8, volumen: 0.05, tipo: 'sawtooth', ataque: 0.5 });
    }, 0.2);
  },
  misterio: ({ cuerda, ruido, vaiven, golpe, cadaTanto }) => {
    vaiven(cuerda(73.4, 0.1), 0.05, 0.05);
    vaiven(cuerda(77.8, 0.05), 0.08, 0.04);
    vaiven(ruido('marron', 'bandpass', 520, 5, 0.12).ganancia, 0.06, 0.09);
    cadaTanto(1.7, 1.9, () => [0, 0.28].forEach((cuando, i) => golpe({ desde: 58, hasta: 40, dura: 0.25, volumen: i ? 0.13 : 0.2, cuando })), 1);
    cadaTanto(6, 15, () => golpe({ desde: azar(700, 1500), hasta: azar(600, 1600), dura: 3.4, volumen: 0.022, ataque: 1.2 }));
  },
  cueva: ({ ruido, cuerda, vaiven, golpe, cadaTanto }) => {
    vaiven(ruido('marron', 'lowpass', 180, 0.6, 0.4).ganancia, 0.06, 0.15);
    vaiven(cuerda(49, 0.09), 0.04, 0.05);
    cadaTanto(1, 5, () => {
      const nota = azar(900, 1900);
      [0, 0.22, 0.46].forEach((cuando, i) => golpe({ desde: nota, hasta: nota * 1.5, dura: 0.12, volumen: 0.07 / (i * 1.8 + 1), cuando }));
    });
  },
  mar: ({ ruido, vaiven, golpe, cadaTanto }) => {
    vaiven(ruido('blanco', 'lowpass', 900, 0.3, 0.13).ganancia, 0.1, 0.1);
    vaiven(ruido('blanco', 'highpass', 2600, 0.3, 0.03).ganancia, 0.13, 0.027);
    ruido('marron', 'lowpass', 200, 0.4, 0.28);
    cadaTanto(7, 18, () => [0, 0.32, 0.6].forEach((cuando) => golpe({ desde: azar(1500, 1700), hasta: 1050, dura: 0.28, volumen: 0.025, cuando, ataque: 0.05, tipo: 'triangle' })));
    cadaTanto(4, 10, () => golpe({ desde: 140, hasta: 105, dura: 0.7, volumen: 0.035, tipo: 'sawtooth', ataque: 0.2 }));
  },
  desierto: ({ ruido, cuerda, vaiven, golpe, cadaTanto }) => {
    const viento = ruido('blanco', 'bandpass', 480, 2.2, 0.17);
    vaiven(viento.ganancia, 0.07, 0.11);
    vaiven(viento.frecuencia, 0.05, 210);
    vaiven(ruido('blanco', 'highpass', 4200, 0.3, 0.016).ganancia, 0.12, 0.012);
    vaiven(cuerda(98, 0.04), 0.03, 0.03);
    const notas = [294, 311, 370, 392, 440];
    cadaTanto(9, 20, () => Array.from({ length: 4 }, (_, i) => golpe({ desde: notas[Math.floor(Math.random() * 5)], dura: 1.6, volumen: 0.035, tipo: 'triangle', cuando: i * 0.5, ataque: 0.1 })));
  },
  metro: ({ ruido, cuerda, vaiven, golpe, soplo, cadaTanto }) => {
    vaiven(ruido('marron', 'lowpass', 150, 0.8, 0.42).ganancia, 0.05, 0.2);
    cuerda(100, 0.02);
    cuerda(200, 0.012);
    cadaTanto(2.2, 2.6, () => [0, 0.16].forEach((cuando) => soplo({ color: 'marron', tipo: 'lowpass', frecuencia: 420, dura: 0.12, volumen: 0.35, cuando })));
    cadaTanto(18, 40, () => [659, 523, 587].forEach((desde, i) => golpe({ desde, dura: 0.9, volumen: 0.035, cuando: i * 0.42, ataque: 0.02 })), 8);
    cadaTanto(12, 28, () => golpe({ desde: azar(2400, 3000), hasta: azar(1900, 2500), dura: 1.8, volumen: 0.012, tipo: 'sawtooth', ataque: 0.5 }));
  },
};

// --- Los audios de cada uno ---------------------------------------------------------

function deArchivo(sonido, destino, desde, segundo) {
  const url = URL.createObjectURL(sonido.blob);
  const audio = new Audio(url);
  // Una canción suena mucho más fuerte que los ambientes hechos aquí.
  const nivel = ctx.createGain();
  nivel.gain.value = 0.6;
  nivel.connect(destino);
  ctx.createMediaElementSource(audio).connect(nivel);
  let vivo = true;
  const inicio = () => (pieza.desde ? pieza.desde.inicio : estadoSonidos().sonidos.find((s) => s.id === sonido.id)?.inicio) || 0;
  const pieza = {
    callado: false,
    desde,
    segundo: () => audio.currentTime,
    dura: () => audio.duration,
    ir(a) {
      audio.currentTime = a;
    },
    // Si el navegador lo ha tenido esperando, se pone por donde vaya la mesa.
    alinear() {
      const toca = pieza.desde && audio.duration > 0 ? segundoDe(pieza.desde, audio.duration) : audio.currentTime;
      if (Math.abs(toca - audio.currentTime) > 0.25) pieza.ir(toca);
    },
    // Si no empieza por el principio, tampoco vuelve ahí al acabar.
    repasar() {
      audio.loop = !inicio();
    },
    tocar() {
      audio.play().then(
        () => {
          pieza.callado = false;
          pieza.alinear();
          // Si se para desde los mandos del móvil, aquí consta como silenciado.
          audio.onpause = () => vivo && !audio.ended && ajustarAmbiente({ oir: false });
          vigilar();
        },
        (error) => {
          pieza.callado = vivo && error.name === 'NotAllowedError';
          vigilar();
        }
      );
    },
    parar() {
      vivo = false;
      audio.pause();
      audio.removeAttribute('src');
      URL.revokeObjectURL(url);
    },
  };
  audio.onloadedmetadata = () => pieza.ir(pieza.desde ? segundoDe(pieza.desde, audio.duration) : (segundo ?? inicio()));
  audio.onended = () => {
    pieza.ir(inicio());
    pieza.tocar();
  };
  pieza.repasar();
  return pieza;
}

// --- Encender y apagar -------------------------------------------------------------

function apagar() {
  if (!sonando) return;
  const { clave, desde, segundo, dura, ganancia, parar } = sonando;
  if (segundo && !desde) pausado = { clave, segundo: segundo(), dura: dura() };
  sonando = null;
  const t = ctx.currentTime;
  ganancia.gain.cancelScheduledValues(t);
  ganancia.gain.setValueAtTime(ganancia.gain.value, t);
  ganancia.gain.linearRampToValueAtTime(0, t + FUNDIDO);
  setTimeout(() => {
    parar();
    ganancia.disconnect();
    if (!sonando) ctx.suspend();
  }, FUNDIDO * 1000 + 100);
}

function encender({ clave, sonido, desde }) {
  const ganancia = ctx.createGain();
  ganancia.gain.setValueAtTime(0, ctx.currentTime);
  ganancia.gain.linearRampToValueAtTime(1, ctx.currentTime + FUNDIDO);
  ganancia.connect(salida);
  const piezas = sonido ? deArchivo(sonido, ganancia, desde, pausado?.clave === clave ? pausado.segundo : null) : taller(ganancia);
  pausado = null;
  if (!sonido) RECETAS[clave](piezas);
  sonando = Object.assign(piezas, { clave, ganancia });
  piezas.tocar?.();
}

function alTocar() {
  ctx?.resume();
  if (sonando?.callado) sonando.tocar();
}
const GESTOS = ['pointerup', 'keydown'];

// Mientras el navegador no deje sonar, se espera al primer toque.
function vigilar() {
  const espera = Boolean(sonando) && (ctx.state !== 'running' || Boolean(sonando.callado));
  GESTOS.forEach((g) => (espera ? window.addEventListener(g, alTocar) : window.removeEventListener(g, alTocar)));
  if (espera !== estado.espera) publicar({ espera });
}

function piezaPara(ambiente) {
  if (ambiente?.clave === AMBIENTE_PROPIO) {
    cargarSonidos();
    const sonido = sonidoDeMesa(ambiente, estadoSonidos().sonidos);
    return sonido && { clave: sonido.id, sonido, desde: ambiente.desde };
  }
  return Object.hasOwn(RECETAS, ambiente?.clave) ? { clave: ambiente.clave } : null;
}

function ponerAlDia() {
  const quiere = estado.oir ? piezaPara(estado.propio) || piezaPara(estado.pide) : null;
  if (!quiere) {
    apagar();
    return;
  }
  if (!ctx) {
    const Contexto = window.AudioContext || window.webkitAudioContext;
    if (!Contexto) return;
    ctx = new Contexto();
    salida = ctx.createGain();
    // Muchos sonidos a la vez no deben saturar el altavoz.
    const freno = ctx.createDynamicsCompressor();
    salida.connect(freno);
    freno.connect(ctx.destination);
    ctx.onstatechange = () => {
      vigilar();
      if (ctx.state === 'running') sonando?.alinear?.();
    };
  }
  salida.gain.setTargetAtTime(estado.volumen * 1.4, ctx.currentTime, 0.1);
  if (sonando?.clave !== quiere.clave) {
    apagar();
    encender(quiere);
  } else if (sonando.ir) {
    const { desde } = quiere;
    if (desde && desde.en !== sonando.desde?.en) sonando.ir(segundoDe(desde, sonando.dura()));
    sonando.desde = desde;
    sonando.repasar();
  }
  ctx.resume();
  // Sin un toque previo, `resume` no hace nada: se queda esperando a que lo haya.
  if (ctx.state !== 'running') GESTOS.forEach((g) => window.addEventListener(g, alTocar));
}

// Al cargar, añadir o borrar un audio puede cambiar lo que toca.
escucharSonidos(() => {
  const { sonidos, cargados } = estadoSonidos();
  if (estado.propio?.clave === AMBIENTE_PROPIO && cargados && !sonidoDeMesa(estado.propio, sonidos)) publicar({ propio: null });
  ponerAlDia();
});

// Lo que suena en la mesa, o null: { clave } y, si es un audio, su huella, su nombre y
// `desde`, que dice por dónde va.
export function pedirAmbiente(pide) {
  publicar({ pide });
  ponerAlDia();
}
// Algo solo para este aparato, por encima de lo que suene en la mesa. Con null se quita.
export function ponerPropio(ambiente) {
  if (!ambiente && !estado.propio) return;
  publicar({ propio: ambiente });
  if (ambiente) ajustarAmbiente({ oir: true });
  else ponerAlDia();
  // Lo que se quita o se cambia vuelve a empezar cuando se ponga otra vez.
  pausado = null;
}
// Por dónde va el audio de este aparato: { segundo, dura }, o null si no hay ninguno.
export function posicionAmbiente() {
  if (sonando) return sonando.segundo && sonando.dura() > 0 ? { segundo: sonando.segundo(), dura: sonando.dura() } : null;
  return estado.propio && pausado?.dura > 0 ? pausado : null;
}
export function irAlSegundo(segundo) {
  if (sonando) sonando.ir?.(segundo);
  else if (pausado) pausado = { ...pausado, segundo };
}
export function ajustarAmbiente(cambios) {
  publicar(cambios);
  guardarLocal(CLAVE, { oir: estado.oir, volumen: estado.volumen, donde: estado.donde });
  ponerAlDia();
}
