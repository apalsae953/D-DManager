// Trae a la web las letras que usa, para no pedírselas a Google cada vez que se abre:
//
//   node scripts/letras.mjs   → src/letras/*.woff2, src/estilos/letras.css y su licencia
//
// Hay que repetirlo si se añade una familia, un grosor o un carácter japonés que no
// estuviera (tests/letras.test.js avisa de lo último). Son de Google Fonts, con licencia OFL.
import { mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

// `carpeta` es la suya en github.com/google/fonts, de donde sale la licencia.
const FAMILIAS = [
  { nombre: 'Cinzel', ejes: 'wght@400;600;700;800;900', carpeta: 'cinzel' },
  { nombre: 'Inter', ejes: 'wght@400;500;600;700', carpeta: 'inter' },
  { nombre: 'Playfair Display', ejes: 'ital,wght@0,400;0,600;0,700;1,400;1,600', carpeta: 'playfairdisplay' },
  { nombre: 'Shippori Mincho B1', ejes: 'wght@400;600;700;800', carpeta: 'shipporiminchob1', japonesa: true },
  { nombre: 'Zen Kaku Gothic New', ejes: 'wght@400;500;700;900', carpeta: 'zenkakugothicnew', japonesa: true },
  { nombre: 'Alegreya', ejes: 'ital,wght@0,400;0,600;0,700;1,400;1,600', carpeta: 'alegreya' },
  { nombre: 'Alegreya Sans', ejes: 'ital,wght@0,400;0,500;0,700;0,800;1,400', carpeta: 'alegreyasans' },
  { nombre: 'Almendra', ejes: 'ital,wght@0,400;0,700;1,400', carpeta: 'almendra' },
  { nombre: 'Uncial Antiqua', carpeta: 'uncialantiqua' },
  { nombre: 'Lilita One', carpeta: 'lilitaone' },
  { nombre: 'Archivo', ejes: 'wdth,wght@62,900;125,900', carpeta: 'archivo' },
];
const TROZOS = ['latin-ext', 'latin'];
const DESTINO = 'src/letras';
const HOJA = 'src/estilos/letras.css';
const LICENCIA = 'public/licencias/letras-ofl-1.1.txt';
// Google sirve woff2 solo a un navegador que lo entienda.
const NAVEGADOR = { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36' };

const pedir = async (url) => {
  const r = await fetch(url, { headers: NAVEGADOR, signal: AbortSignal.timeout(20000) });
  if (!r.ok) throw new Error(`${r.status} en ${url.slice(0, 120)}`);
  return r;
};
const enlace = (f, texto) =>
  `https://fonts.googleapis.com/css2?family=${f.nombre.replaceAll(' ', '+')}${f.ejes ? `:${f.ejes}` : ''}&display=swap${texto ? `&text=${encodeURIComponent(texto)}` : ''}`;
const dato = (cara, clave) => cara.match(new RegExp(`${clave}: ([^;]+);`))?.[1];

// --- Los caracteres japoneses de la web -------------------------------------------

const archivos = (carpeta) =>
  readdirSync(carpeta, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? archivos(join(carpeta, e.name)) : /\.(jsx?|css|json)$/.test(e.name) ? [join(carpeta, e.name)] : []
  );
const tramo = (desde, hasta) => Array.from({ length: hasta - desde + 1 }, (_, i) => String.fromCodePoint(desde + i));
// Los del código y, por si alguien escribe el nombre de su técnica, los dos silabarios y su puntuación.
const usados = new Set([...tramo(0x3001, 0x3011), ...tramo(0x3041, 0x3096), ...tramo(0x30a1, 0x30fe), '〜', '！', '？', '（', '）', '：']);
for (const ruta of archivos('src')) {
  if (ruta.endsWith('letras.css')) continue;
  for (const c of readFileSync(ruta, 'utf8')) if (c.codePointAt(0) >= 0x2150 && c.codePointAt(0) < 0x1f000 && c !== '\ufffd') usados.add(c);
}
const enLatino = (c) => { const n = c.codePointAt(0); return n === 0x2191 || n === 0x2193 || n === 0x2212 || n === 0x2215 || (n >= 0x2c60 && n <= 0x2c7f); };
const japones = [...usados].filter((c) => !enLatino(c)).sort((a, b) => a.codePointAt(0) - b.codePointAt(0));
const RANGO_JAPONES = japones.map((c) => `U+${c.codePointAt(0).toString(16).toUpperCase()}`).join(', ');

// --- Lo que hay que traer ----------------------------------------------------------

const carasDe = async (f) => {
  const latinas = [...(await (await pedir(enlace(f))).text()).matchAll(/\/\* ([\w-]+) \*\/\s*(@font-face \{[^}]+\})/g)]
    .filter(([, trozo]) => TROZOS.includes(trozo))
    .map(([, trozo, cara]) => ({ f, trozo, cara, rango: dato(cara, 'unicode-range') }));
  if (!latinas.length) throw new Error(`Sin letras latinas en ${f.nombre}`);
  if (!f.japonesa) return latinas;
  const hoja = await (await pedir(enlace(f, japones.join('')))).text();
  return [...[...hoja.matchAll(/@font-face \{[^}]+\}/g)].map(([cara]) => ({ f, trozo: 'japones', cara, rango: RANGO_JAPONES })), ...latinas];
};

const caras = (await Promise.all(FAMILIAS.map(carasDe))).flat();
// Las de grosor variable repiten archivo en todas sus caras: se guarda una vez.
const nombres = new Map();
for (const { f, trozo, cara } of caras) {
  const url = cara.match(/url\(([^)]+)\)/)[1];
  if (nombres.has(url)) continue;
  const cursiva = dato(cara, 'font-style') === 'italic' ? '-cursiva' : '';
  nombres.set(url, `${f.carpeta}-${dato(cara, 'font-weight')}${cursiva}-${trozo}.woff2`);
}
if (new Set(nombres.values()).size !== nombres.size) throw new Error('Dos letras con el mismo nombre de archivo');

const pendientes = [...nombres];
const bajadas = [];
await Promise.all(
  Array.from({ length: 6 }, async () => {
    for (let p = pendientes.pop(); p; p = pendientes.pop()) {
      const datos = Buffer.from(await (await pedir(p[0])).arrayBuffer());
      if (datos.toString('latin1', 0, 4) !== 'wOF2') throw new Error(`${p[1]} no es una letra`);
      bajadas.push([p[1], datos]);
    }
  })
);
const avisos = await Promise.all(FAMILIAS.map(async (f) => (await pedir(`https://raw.githubusercontent.com/google/fonts/main/ofl/${f.carpeta}/OFL.txt`)).text()));

// --- Guardar, ya con todo bajado ----------------------------------------------------

mkdirSync(DESTINO, { recursive: true });
for (const viejo of readdirSync(DESTINO)) if (viejo.endsWith('.woff2')) rmSync(join(DESTINO, viejo));
for (const [nombre, datos] of bajadas) writeFileSync(join(DESTINO, nombre), datos);

const reglas = caras.map(({ cara, rango }) => {
  const url = cara.match(/url\(([^)]+)\)/)[1];
  const ancho = dato(cara, 'font-stretch');
  return `@font-face { font-family: ${dato(cara, 'font-family')}; font-style: ${dato(cara, 'font-style')}; font-weight: ${dato(cara, 'font-weight')};${ancho ? ` font-stretch: ${ancho};` : ''} font-display: swap; src: url('../letras/${nombres.get(url)}') format('woff2'); unicode-range: ${rango}; }`;
});
writeFileSync(HOJA, `/* Lo escribe scripts/letras.mjs: no se cambia a mano. */\n${reglas.join('\n')}\n`);

const limpio = (t) => t.replace(/\r\n/g, '\n');
const CORTE = 'This Font Software is licensed under';
writeFileSync(
  LICENCIA,
  `Letras de esta web, de Google Fonts, todas con la licencia SIL Open Font License 1.1:\n\n${FAMILIAS.map((f, i) => `${f.nombre}\n${limpio(avisos[i]).split(CORTE)[0].trim()}`).join('\n\n')}\n\n${CORTE}${limpio(avisos[0]).split(CORTE)[1].trimEnd()}\n`
);
const kb = (n) => `${Math.round(n / 1024)} KB`;
console.log(`${bajadas.length} archivos, ${kb(bajadas.reduce((s, [, d]) => s + d.length, 0))}; ${reglas.length} caras; ${japones.length} caracteres japoneses; la hoja, ${kb(readFileSync(HOJA).length)}`);
