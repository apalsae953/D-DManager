import { Color, Mesh, PlaneGeometry, ShaderMaterial, Vector2, Vector3 } from 'three';

// Cielo de noche con su luna, nubes finas, estrellas y tres filas de montes entre la niebla.
// Es un solo dibujo al fondo de la escena.
//  - `luna` { x, y, r }: dónde va y su radio, en las medidas del propio telón.
//  - `eclipse`: de 0 (luna limpia) a 1 (casi tapada por la sombra).
const FRAGMENTO = `
varying vec2 p; uniform vec3 luna; uniform float t; uniform float eclipse; uniform float fuerza; uniform float linde; uniform float altura;
uniform vec3 arriba; uniform vec3 medio; uniform vec3 abajo; uniform vec3 clara; uniform vec3 oscura; uniform vec3 aura; uniform vec3 niebla; uniform vec3 monte;
float azar(vec2 q){ return fract(sin(dot(q, vec2(127.1, 311.7))) * 43758.5453); }
float ruido(vec2 q){ vec2 i = floor(q), f = fract(q); f = f*f*(3.0-2.0*f);
  return mix(mix(azar(i), azar(i+vec2(1,0)), f.x), mix(azar(i+vec2(0,1)), azar(i+vec2(1,1)), f.x), f.y); }
float nube(vec2 q){ return 0.52*ruido(q) + 0.26*ruido(q*2.1+7.0) + 0.14*ruido(q*4.3+3.0) + 0.08*ruido(q*8.9+1.0); }
// Cráteres: fondo hundido y borde levantado, alumbrados desde arriba.
float crater(vec2 q, float n){
  vec2 c = floor(q * n); vec2 f = fract(q * n); float s = 0.0;
  for (int i = -1; i <= 1; i++) for (int j = -1; j <= 1; j++) {
    vec2 o = vec2(float(i), float(j)); float a = azar(c + o + n);
    if (a < 0.70) continue;
    vec2 d = f - o - 0.25 - 0.5 * vec2(azar(c + o + 3.1), azar(c + o + 8.7));
    float r = 0.10 + 0.27 * pow((a - 0.70) / 0.30, 1.6); float l = length(d) / r;
    s += (smoothstep(1.35, 1.0, l) * smoothstep(0.72, 1.0, l)) * (0.5 + 0.9 * dot(d / r, vec2(0.45, 0.8))) - 0.34 * smoothstep(1.0, 0.5, l);
  }
  return s;
}
float cresta(float x, float n, float s){ float v = 0.0; float a = 0.5; for (int i = 0; i < 5; i++) { v += a * (1.0 - abs(2.0 * ruido(vec2(x * n + s, s)) - 1.0)); n *= 2.1; a *= 0.45; s += 4.7; } return v; }
void main(){
  float y = (p.y - linde) / altura;
  vec3 c = mix(abajo, medio, smoothstep(-0.05, 0.28, y));
  c = mix(c, arriba, smoothstep(0.22, 0.95, y));
  vec2 q = (p - luna.xy) / luna.z;
  float d = length(q);
  // Estrellas, que se apagan cerca de la luna.
  vec2 e = floor(p * 3.2); vec2 fe = fract(p * 3.2) - 0.5; float ae = azar(e);
  c += vec3(0.9, 0.88, 1.0) * step(0.945, ae) * smoothstep(0.11, 0.0, length(fe - 0.55 * (vec2(azar(e + 2.0), azar(e + 5.0)) - 0.5))) * (0.5 + 0.5 * sin(t * (1.0 + ae * 3.0) + ae * 90.0)) * smoothstep(1.2, 2.6, d) * smoothstep(0.1, 0.4, y);
  float luz = (1.0 - eclipse * 0.72) * fuerza;
  c += aura * (exp(-max(0.0, d - 1.0) * 1.5) * 0.62 + exp(-max(0.0, d - 1.0) * 9.0) * 0.42) * luz;
  // La luna.
  float dentro = smoothstep(1.0, 1.0 - 1.6 * fwidth(d), d);
  if (dentro > 0.0) {
    float z = sqrt(max(0.0, 1.0 - d * d));
    vec2 s = q / (0.62 + 0.38 * z);
    float mar = smoothstep(0.40, 0.66, nube(s * 1.7 + 11.0));
    vec3 l = mix(clara, oscura, mar * 0.72);
    l *= 0.84 + 0.30 * nube(s * 9.0);
    l *= 1.0 + 0.36 * (crater(s, 2.1) + 0.8 * crater(s + 4.0, 4.7) + 0.6 * crater(s + 9.0, 10.0));
    l *= 0.50 + 0.58 * z;
    float sombra = smoothstep(1.42, 0.55, length(q - mix(vec2(-2.7, 1.9), vec2(-0.36, 0.30), eclipse)));
    l *= mix(vec3(1.0), vec3(0.13, 0.05, 0.09), sombra);
    c = mix(c, l * (0.35 + 0.65 * fuerza), dentro);
  }
  // Nubes finas que pasan por delante.
  float n = y > 0.0 && y < 1.0 ? nube(vec2(p.x * 0.16 + t * 0.022, p.y * 0.85 + 3.0)) : 0.0;
  float tira = smoothstep(0.50, 0.76, n) * smoothstep(-0.05, 0.2, y) * smoothstep(1.0, 0.45, y);
  c = mix(c, mix(medio * 0.7, aura, exp(-d * 0.75) * 0.62 * luz), tira * 0.62);
  // Montes, de lejos a cerca, con la niebla subiéndoles por el pie.
  if (y < 0.36) for (int i = 0; i < 3; i++) {
    float k = float(i);
    float h = linde + altura * (0.13 - k * 0.055) + altura * 0.20 * (cresta(p.x + k * 13.0, 0.085 + k * 0.03, 2.0 + k * 9.0) - 0.45);
    float m = smoothstep(0.0, 0.05, h - p.y);
    if (m <= 0.0) continue;
    vec3 color = mix(mix(medio, monte, 0.55), monte * 0.62, k / 2.0);
    float baja = smoothstep(0.0, altura * 0.22, h - p.y) * (0.55 + 0.6 * nube(vec2(p.x * 0.22 - t * 0.03 + k * 5.0, p.y * 0.7)));
    color = mix(color, niebla, clamp(baja * (0.92 - k * 0.22), 0.0, 1.0));
    color += aura * smoothstep(0.22, 0.0, h - p.y) * exp(-abs(p.x - luna.x) / (luna.z * 1.5)) * 0.32 * luz;
    c = mix(c, color, m);
  }
  c += (azar(gl_FragCoord.xy) - 0.5) / 160.0;
  gl_FragColor = vec4(c, 1.0);
}`;

export function cielo({ z, ancho = 60, alto = 34, linde = 0, altura = 12, ...tonos }) {
  const u = { luna: { value: new Vector3(0, 3, 3) }, t: { value: 0 }, eclipse: { value: 0 }, fuerza: { value: 1 }, linde: { value: linde }, altura: { value: altura } };
  Object.entries(tonos).forEach(([nombre, color]) => (u[nombre] = { value: new Color().setStyle(color, 'srgb-linear') }));
  const m = new Mesh(new PlaneGeometry(ancho, alto), new ShaderMaterial({
    uniforms: u, depthWrite: false, fog: false, toneMapped: false,
    vertexShader: 'varying vec2 p; void main(){ vec4 m = modelMatrix * vec4(position, 1.0); p = m.xy; gl_Position = projectionMatrix * viewMatrix * m; }',
    fragmentShader: FRAGMENTO,
  }));
  m.position.set(0, linde + alto * 0.32, z);
  m.renderOrder = -10;
  m.frustumCulled = false;
  return { objeto: m, u };
}

// Punto del telón que se ve en un sitio de la pantalla (de 0 a 1, con el origen arriba).
export function enTelon(camara, z, fx, fy) {
  camara.updateMatrixWorld();
  camara.updateProjectionMatrix();
  const v = new Vector3(fx * 2 - 1, 1 - fy * 2, 0.5).unproject(camara).sub(camara.position);
  const k = (z - camara.position.z) / v.z;
  return new Vector2(camara.position.x + v.x * k, camara.position.y + v.y * k);
}
