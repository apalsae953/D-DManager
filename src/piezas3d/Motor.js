import { ACESFilmicToneMapping, PCFShadowMap, PerspectiveCamera, Scene, WebGLRenderer } from 'three';
import { crearReflejos } from '../dados3d/bandeja.js';
import { crearMateriales } from './materiales.js';
import { cargarModelos } from './modelos.js';

// Pone una escena en un lienzo y la mueve. Solo pinta mientras algo se mueve y se ve; al
// destruirse suelta la tarjeta gráfica.
//
// Una escena es { modelos, materiales?, crear(taller) } y `crear` devuelve
//  - avanzar(t, dt): mueve todo y dice si hace falta otro fotograma
//  - orden(que, datos): algo que ha pasado en la web («abrir», «fuerza»…)
//  - encajar(proporcion): coloca la cámara según la forma del hueco
//  - asentar: segundos que tarda en quedarse quieta, para quien no quiere movimiento
const PASO = 1 / 30;

export class Motor {
  constructor({ lienzo, sistema, quieta = false, tope = 2 }) {
    Object.assign(this, { lienzo, sistema, quieta, tope, t: 0, visible: true, marco: 0 });
    this.renderizador = new WebGLRenderer({ canvas: lienzo, antialias: true, alpha: true, powerPreference: 'high-performance' });
    this.renderizador.toneMapping = ACESFilmicToneMapping;
    this.renderizador.shadowMap.enabled = true;
    this.renderizador.shadowMap.type = PCFShadowMap;
    this.escena = new Scene();
    this.camara = new PerspectiveCamera(32, 1, 0.05, 80);
    this.reflejos = crearReflejos(this.renderizador, sistema);
    this.escena.environment = this.reflejos.texture;
    this.escena.environmentIntensity = 0.35;
    this.pintar = this.pintar.bind(this);
  }

  async montar(receta, orden) {
    const [modelos] = await Promise.all([cargarModelos(receta.modelos), receta.antes?.()]);
    if (this.destruido) return false;
    // Hasta que la tarjeta gráfica tenga todo preparado no se pinta nada: el primer pintado
    // obligaría a terminar de golpe y pararía la página.
    let listo;
    this.compilando = new Promise((sigue) => (listo = sigue));
    const material = crearMateriales(receta.materiales);
    this.obra = receta.crear({ escena: this.escena, camara: this.camara, sistema: this.sistema, modelos, material, renderizador: this.renderizador, quieta: this.quieta });
    this.vigia = new ResizeObserver(() => this.encajar());
    this.vigia.observe(this.lienzo);
    this.vista = new IntersectionObserver(([e]) => {
      this.visible = e.isIntersecting;
      this.despertar();
    });
    this.vista.observe(this.lienzo);
    this.alVolver = () => this.despertar();
    document.addEventListener('visibilitychange', this.alVolver);
    this.encajar();
    if (orden) this.orden(orden);
    else if (this.quieta) this.asentar();
    await this.renderizador.compileAsync(this.escena, this.camara).catch(() => null);
    this.compilando = null;
    listo();
    this.pintarUna();
    return !this.destruido;
  }

  encajar() {
    const { clientWidth: ancho, clientHeight: alto } = this.lienzo;
    if (!ancho || !alto || this.destruido) return;
    this.renderizador.setPixelRatio(Math.min(window.devicePixelRatio || 1, this.tope));
    this.renderizador.setSize(ancho, alto, false);
    this.camara.aspect = ancho / alto;
    this.obra.encajar?.(ancho / alto);
    this.camara.updateProjectionMatrix();
    this.pintarUna();
  }

  orden(que, datos) {
    if (!this.obra) return;
    this.obra.orden?.(que, datos, this.t);
    if (this.quieta) this.asentar();
    else this.despertar();
  }

  // Sin movimiento se enseña directamente cómo queda.
  asentar() {
    for (let s = 0; s < (this.obra.asentar || 3); s += PASO) this.obra.avanzar((this.t += PASO), PASO);
    this.pintarUna();
  }

  pintarUna() {
    if (!this.destruido && !this.compilando) this.renderizador.render(this.escena, this.camara);
  }

  despertar() {
    if (this.quieta || this.marco || !this.obra || this.compilando || !this.visible || document.hidden || this.destruido) return;
    this.antes = performance.now();
    this.marco = requestAnimationFrame(this.pintar);
  }

  pintar(ahora) {
    this.marco = 0;
    if (this.destruido) return;
    const dt = Math.min(0.05, Math.max(0.001, (ahora - this.antes) / 1000));
    this.antes = ahora;
    this.t += dt;
    this.aliviar(dt);
    const sigue = this.obra.avanzar(this.t, dt);
    this.pintarUna();
    if (sigue && this.visible && !document.hidden) this.marco = requestAnimationFrame(this.pintar);
  }

  // En un equipo justo se pierde nitidez antes que fluidez.
  aliviar(dt) {
    this.lentos = dt > 0.026 ? (this.lentos || 0) + 1 : Math.max(0, (this.lentos || 0) - 2);
    if (this.lentos < 14 || this.tope <= 0.75) return;
    this.lentos = 0;
    this.tope = Math.max(0.75, Math.min(window.devicePixelRatio || 1, this.tope) * 0.72);
    this.encajar();
  }

  destruir() {
    this.destruido = true;
    cancelAnimationFrame(this.marco);
    this.vigia?.disconnect();
    this.vista?.disconnect();
    document.removeEventListener('visibilitychange', this.alVolver);
    // Mientras compila, la tarjeta sigue ocupada: se suelta al terminar.
    if (this.compilando) this.compilando.then(() => this.soltar());
    else this.soltar();
  }

  soltar() {
    this.reflejos.dispose();
    this.renderizador.dispose();
    this.renderizador.forceContextLoss();
  }
}
