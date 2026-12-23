import test from 'node:test';
import assert from 'node:assert/strict';
import { FOCO_ENTRADA, leerFoco, MEDIDA_RETRATO, medidasEntrada, parteVisible, posicionDe, revisarImagen, textoMedida, textoParaEntrada, textoParaRetrato } from '../src/dominio/medidasImagen.js';
import { DATOS_INICIALES, fichaDelCreador } from '../src/dominio/creador.js';

test('la medida de la entrada depende de la pantalla', () => {
  const de = (ancho, alto) => medidasEntrada({ ancho, alto });
  const cifras = (ancho, alto) => [de(ancho, alto).medida.ancho, de(ancho, alto).medida.alto, de(ancho, alto).otra.aparato];
  assert.deepEqual(cifras(1920, 1080), [1920, 1080, 'el móvil']);
  assert.deepEqual(cifras(1366, 768), [1920, 1080, 'el móvil']);
  assert.deepEqual(cifras(2560, 1080), [2520, 1080, 'el móvil']);
  assert.deepEqual(cifras(1024, 768), [1600, 1200, 'el móvil']);
  assert.deepEqual(cifras(820, 1180), [1200, 1600, 'el ordenador']);
  assert.deepEqual(cifras(390, 844), [1080, 1920, 'el ordenador']);
  assert.deepEqual(cifras(844, 390), [1080, 1920, 'el ordenador']); // el mismo móvil, tumbado
  assert.equal(textoMedida(MEDIDA_RETRATO), '1200 × 1600 px, vertical (3:4)');
});

test('todas las medidas cumplen la proporción que anuncian', () => {
  const pantallas = [[2560, 1080], [1920, 1080], [1024, 768], [820, 1180], [390, 844]];
  for (const [ancho, alto] of pantallas) {
    const { medida, otra } = medidasEntrada({ ancho, alto });
    for (const m of [medida, otra]) {
      const [a, b] = m.proporcion.split(':').map(Number);
      assert.equal(m.ancho * b, m.alto * a, m.proporcion);
    }
  }
});

test('aviso de una imagen pequeña o que no tiene forma', () => {
  const marco = MEDIDA_RETRATO;
  assert.equal(parteVisible({ ancho: 1200, alto: 1600 }, marco), 1);
  assert.equal(revisarImagen({ ancho: 600, alto: 800 }, marco, 500).bien, true);
  assert.equal(revisarImagen({ ancho: 533, alto: 800 }, marco, 500).bien, true); // 2:3 también vale
  assert.match(revisarImagen({ ancho: 200, alto: 260 }, marco, 500).texto, /pequeña/);
  const apaisada = revisarImagen({ ancho: 800, alto: 450 }, marco, 500);
  assert.equal(apaisada.bien, false);
  assert.match(apaisada.texto, /ancha.*42 %/);
  assert.match(revisarImagen({ ancho: 400, alto: 1000 }, marco, 500).texto, /alta/);
});

test('el encuadre lleva la cara hacia el centro sin salirse de la imagen', () => {
  assert.equal(posicionDe(null), '50% 21%');
  assert.equal(posicionDe(undefined, FOCO_ENTRADA), '50% 50%');
  assert.equal(posicionDe({ x: 0, y: 100 }), '0% 100%');
  assert.deepEqual(leerFoco({ x: 140, y: -3 }, FOCO_ENTRADA), { x: 100, y: 0 });
  // Una ficha importada puede traer cualquier cosa en ese campo.
  for (const raro of ['x', 7, {}, { x: 'a', y: 3 }, [1, 2]]) assert.deepEqual(leerFoco(raro, FOCO_ENTRADA), FOCO_ENTRADA);
});

test('el texto para la IA lleva medidas, personaje y estilo del modo', () => {
  const heroe = textoParaRetrato('dnd', 'Enano, Clérigo');
  assert.match(heroe, /1200 × 1600/);
  assert.match(heroe, /Enano, Clérigo\. \[describe/);
  assert.match(heroe, /fantasía/);
  assert.match(textoParaRetrato('jujutsu', ''), /Personaje: \[describe[\s\S]*anime/);
  assert.match(textoParaEntrada('dnd', medidasEntrada({ ancho: 390, alto: 844 }).medida), /9:16 \(1080 × 1920/);
});

test('el creador guarda el encuadre del retrato', () => {
  let n = 0;
  const id = () => `id-${(n += 1)}`;
  const raza = { clave: 'Humano' };
  const clase = { clave: 'Guerrero', dadoGolpe: 10 };
  const con = fichaDelCreador({ ...DATOS_INICIALES, nombre: 'Mirna', avatar: 'data:image/webp;base64,x', avatar_foco: { x: 40, y: 20 }, avatar_fecha: 5 }, raza, clase, id);
  assert.deepEqual([con.avatar_foco, con.avatar_fecha], [{ x: 40, y: 20 }, 5]);
  assert.equal('avatar_foco' in fichaDelCreador({ ...DATOS_INICIALES, nombre: 'Mirna' }, raza, clase, id), false);
});
