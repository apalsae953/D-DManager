import { AdditiveBlending, Color, InstancedMesh, Matrix4, PlaneGeometry, ShaderChunk, ShaderMaterial, Vector3 } from 'three';

// Lo que hace creíble una figura a contraluz: tela que se transparenta un poco y se mueve con el
// aire, y polvo en suspensión donde cada cuerpo deja su sombra.

// El filo de luz que dibuja el contorno cuando el foco está detrás: pelusa, polvo y cantos.
const conOrla = (cuanta) => ShaderChunk.lights_physical_pars_fragment.replace(
  'vec3 irradiance = dotNL * directLight.color;',
  `vec3 irradiance = dotNL * directLight.color;
   float canto = pow(1.0 - saturate(dot(geometryNormal, geometryViewDir)), 3.5) * smoothstep(-0.2, 0.9, -dot(directLight.direction, geometryViewDir));
   reflectedLight.directDiffuse += ${cuanta.toFixed(3)} * canto * directLight.color * (0.25 * material.diffuseColor + 0.03);
   /* tela */`,
);
export function perfila(material, orla = 1) {
  material.onBeforeCompile = (s) => {
    s.fragmentShader = s.fragmentShader.replace('#include <lights_physical_pars_fragment>', conOrla(orla));
  };
  material.customProgramCacheKey = () => `orla-${orla}`;
  return material;
}

// Vuelve de tela un material de `crearMateriales`. `luz` es cuánta la atraviesa; por debajo de
// `alto` la tela ondea, más cuanto más lejos de donde está prendida.
export function tela(material, { luz = 0.35, alto = 1.4, vuelo = 1, orla = 1 } = {}) {
  const aire = { hora: { value: 0 }, soplo: { value: 0 } };
  material.side = 2;
  material.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, { uHora: aire.hora, uSoplo: aire.soplo });
    s.vertexShader = `uniform float uHora;\nuniform float uSoplo;\n${s.vertexShader}`
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        float suelta = clamp((${alto.toFixed(2)} - position.y) / ${alto.toFixed(2)}, 0.0, 1.0);
        suelta *= suelta * ${vuelo.toFixed(2)};
        transformed.z += suelta * (uSoplo * 0.06 + (0.35 + uSoplo) * (0.016 * sin(position.x * 9.0 + uHora * 1.9) + 0.012 * sin(position.y * 7.0 + position.x * 4.0 + uHora * 2.7)));
        transformed.x += suelta * (0.35 + uSoplo) * 0.014 * sin(position.y * 5.0 + position.z * 6.0 + uHora * 1.4);`)
      // La sombra se busca un poco hacia dentro: así la tela no se da sombra a sí misma y solo
      // la oscurece el cuerpo que tiene delante.
      .replace('#include <shadowmap_vertex>', ShaderChunk.shadowmap_vertex.replace('shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias', 'shadowWorldNormal * -0.035'));
    s.fragmentShader = s.fragmentShader.replace('#include <lights_physical_pars_fragment>', conOrla(orla).replace(
      '/* tela */',
      `reflectedLight.directDiffuse += ${luz.toFixed(3)} * saturate(-dot(geometryNormal, directLight.direction)) * directLight.color * BRDF_Lambert(material.diffuseColor * (0.35 + 1.6 * material.diffuseColor));`,
    ));
  };
  material.customProgramCacheKey = () => `tela-${luz}-${alto}-${vuelo}-${orla}`;
  material.userData.aire = aire;
  return material;
}

// Bruma iluminada por un foco con sombras: láminas de cara a la cámara que miran, punto por
// punto, si la luz del foco llega hasta allí.
export function bruma(foco, { color = '#ffb45e', laminas = 18, desde = 0.1, hasta = 5.2, ancho = 7, alto = 3.6 } = {}) {
  const material = new ShaderMaterial({
    transparent: true, depthWrite: false, blending: AdditiveBlending, fog: false, toneMapped: false,
    uniforms: { mapa: { value: null }, aLuz: { value: foco.shadow.matrix }, origen: { value: new Vector3() }, tinte: { value: new Color(color) }, fuerza: { value: 0 }, hora: { value: 0 }, paso: { value: (hasta - desde) / laminas } },
    vertexShader: `
      varying vec3 vSitio;
      void main() {
        vec4 w = modelMatrix * instanceMatrix * vec4(position, 1.0);
        vSitio = w.xyz;
        gl_Position = projectionMatrix * viewMatrix * w;
      }`,
    fragmentShader: `
      uniform sampler2DShadow mapa;
      uniform mat4 aLuz;
      uniform vec3 origen;
      uniform vec3 tinte;
      uniform float fuerza;
      uniform float hora;
      uniform float paso;
      varying vec3 vSitio;
      float nube(vec3 p) {
        return 0.5 + 0.25 * sin(p.x * 1.7 + p.y * 1.1 + hora * 0.21) * sin(p.y * 2.3 - p.z * 1.3 - hora * 0.17) + 0.25 * sin(p.x * 3.1 - p.z * 2.1 + hora * 0.13) * sin(p.y * 1.3 + p.x * 0.7);
      }
      void main() {
        // Cada punto se corre al azar dentro del grosor de su lámina: no se ven los escalones.
        float azar = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))));
        vec3 rayo = normalize(vSitio - cameraPosition);
        vec3 p = vSitio + rayo * (azar - 0.5) * paso / max(0.2, abs(rayo.z));
        vec4 c = aLuz * vec4(p, 1.0);
        if (c.w <= 0.0 || p.y < 0.0 || p.z < 0.0) discard;
        c.xyz /= c.w;
        float borde = 1.0 - smoothstep(0.62, 1.0, length(c.xy * 2.0 - 1.0));
        if (borde <= 0.0 || fuerza <= 0.0) discard;
        float llega = texture(mapa, vec3(c.xy, c.z - 0.0006));
        vec3 d = p - origen;
        float lejos = 1.0 / (1.0 + 0.22 * dot(d, d));
        // El polvo brilla más mirando hacia la luz.
        float frente = 0.45 + 0.55 * pow(max(0.0, dot(rayo, normalize(-d))), 3.0);
        float v = llega * borde * lejos * frente * (0.55 + 0.9 * nube(p)) * smoothstep(0.0, 0.5, p.z) * fuerza;
        gl_FragColor = vec4(tinte * v, 1.0);
        #include <colorspace_fragment>
      }`,
  });
  const m = new InstancedMesh(new PlaneGeometry(ancho, alto), material, laminas);
  const t = new Matrix4();
  for (let i = 0; i < laminas; i++) m.setMatrixAt(i, t.makeTranslation(0, alto / 2, desde + ((i + 0.5) / laminas) * (hasta - desde)));
  m.frustumCulled = false;
  m.renderOrder = 5;
  m.onBeforeRender = () => {
    material.uniforms.mapa.value = foco.shadow.map?.depthTexture || null;
    foco.getWorldPosition(material.uniforms.origen.value);
  };
  m.userData.poner = (fuerza, hora) => {
    material.uniforms.fuerza.value = fuerza;
    material.uniforms.hora.value = hora;
  };
  return m;
}
