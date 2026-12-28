import { CanvasTexture, Color, DoubleSide, InstancedBufferAttribute, InstancedMesh, MeshStandardMaterial, PlaneGeometry, SRGBColorSpace } from 'three';
import { crearSellos } from '../jujutsu/escenas/utiles.js';

// Montón de talismanes de papel: seis dibujos en una sola imagen y una sola malla. Miden 1 de
// alto. `arder(i, v)` enciende la tinta y el borde de uno.
const DETALLE = 3;
export const ANCHO_TALISMAN = 72 / 190;

export function talismanes(cuantos, { curva = 0.1, color = '#ff4a2e' } = {}) {
  const hojas = crearSellos(DETALLE);
  const c = document.createElement('canvas');
  c.width = hojas[0].width * 6;
  c.height = hojas[0].height;
  const ctx = c.getContext('2d');
  hojas.forEach((h, i) => ctx.drawImage(h, i * h.width, 0));
  const mapa = new CanvasTexture(c);
  mapa.colorSpace = SRGBColorSpace;
  mapa.anisotropy = 8;

  const g = new PlaneGeometry(ANCHO_TALISMAN, 1, 2, 8);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) p.setZ(i, curva * (4 * p.getY(i) ** 2 - 0.4) + curva * 0.35 * Math.sin(p.getY(i) * 7 + p.getX(i) * 5));
  g.computeVertexNormals();
  const cual = new InstancedBufferAttribute(Float32Array.from({ length: cuantos }, (_, i) => i % 6), 1);
  const arde = new InstancedBufferAttribute(new Float32Array(cuantos), 1);
  g.setAttribute('cual', cual);
  g.setAttribute('arde', arde);

  const material = new MeshStandardMaterial({ map: mapa, alphaTest: 0.5, alphaToCoverage: true, side: DoubleSide, roughness: 0.85, emissive: new Color(color), emissiveMap: mapa });
  material.onBeforeCompile = (s) => {
    s.vertexShader = `attribute float cual; attribute float arde; varying float vArde;\n${s.vertexShader}`.replace('#include <uv_vertex>', '#include <uv_vertex>\nvMapUv.x = (vMapUv.x + cual) / 6.0; vEmissiveMapUv = vMapUv; vArde = arde;');
    // La tinta roja arde más que el papel.
    s.fragmentShader = `varying float vArde;\n${s.fragmentShader}`.replace('#include <emissivemap_fragment>', '{ vec4 h = texture2D(emissiveMap, vEmissiveMapUv); float tinta = smoothstep(0.75, 0.35, h.g); totalEmissiveRadiance *= vArde * (0.30 + 2.6 * tinta); }');
  };
  const malla = new InstancedMesh(g, material, cuantos);
  malla.frustumCulled = false;
  return {
    malla,
    arder(i, v) {
      arde.array[i] = v;
      arde.needsUpdate = true;
    },
  };
}
