import { Color, Mesh, NeutralToneMapping, PCFShadowMap, PerspectiveCamera, Plane, Quaternion, Raycaster, Scene, Vector2, Vector3, WebGLRenderer } from 'three';
import { crearGeometria, crearMaterial, crearNumeros, ESTILOS } from './apariencia.js';
import { BORDE, Chispas, crearBandeja, crearLuces, crearReflejos } from './bandeja.js';
import { MundoDados } from './fisica.js';
import { dadosPara, girar, resultadosDe } from './formas.js';

// Une física, gráficos y gestos. El componente de React solo le dice qué dados
// hay sobre la mesa y recibe el resultado.

const ARRIBA = new Vector3(0, 1, 0);
const ALTURA_MANO = 2.7;
const suave = (t) => t * t * (3 - 2 * t);

export class EscenaDados {
  constructor({ lienzo, sistema, margenes, sinMovimiento, alCoger, alLanzar, alResultado }) {
    Object.assign(this, { lienzo, sistema, margenes, sinMovimiento, alCoger, alLanzar, alResultado });
    this.renderizador = new WebGLRenderer({ canvas: lienzo, antialias: true, alpha: true, powerPreference: 'high-performance' });
    this.renderizador.toneMapping = NeutralToneMapping;
    this.renderizador.shadowMap.enabled = true;
    this.renderizador.shadowMap.type = PCFShadowMap;
    this.escena = new Scene();
    this.reflejos = crearReflejos(this.renderizador, sistema);
    this.escena.environment = this.reflejos.texture;
    this.escena.environmentIntensity = 0.75;
    this.camara = new PerspectiveCamera(30, 1, 1, 90);
    this.rayo = new Raycaster();
    this.fisica = new MundoDados();
    this.chispas = new Chispas(sistema);
    this.escena.add(this.chispas.objeto);
    this.mallas = [];
    this.recursos = new Map();
    this.estado = 'ofrecido';
    this.acercar = 0;
    this.foco = new Vector3();
    this.mano = { x: 0, z: 0, vx: 0, vz: 0 };

    this.oyentes = { pointerdown: (e) => this.pulsar(e), pointermove: (e) => this.mover(e), pointerup: (e) => this.soltar(e), pointercancel: (e) => this.soltar(e) };
    Object.entries(this.oyentes).forEach(([tipo, f]) => lienzo.addEventListener(tipo, f));
    this.vigia = new ResizeObserver(() => this.encajar());
    this.vigia.observe(lienzo);
    this.encajar();
  }

  // --- Bandeja y cámara -----------------------------------------------------

  // La bandeja toma la forma del hueco libre entre los controles y la cámara se
  // aleja lo justo para que quepa entera.
  encajar() {
    const { clientWidth: ancho, clientHeight: alto } = this.lienzo;
    if (!ancho || !alto) return;
    const { arriba, abajo } = this.margenes(ancho, alto);
    const libre = Math.max(120, alto - arriba - abajo);
    const proporcion = Math.min(2, Math.max(0.62, (ancho / libre) * 0.94));
    const [mitadX, mitadZ] = proporcion > 1 ? [4 * proporcion, 4] : [3.9, 3.9 / proporcion];

    if (mitadX !== this.fisica.mitadX || mitadZ !== this.fisica.mitadZ || !this.bandeja) {
      this.fisica.ajustar(mitadX, mitadZ);
      this.bandeja?.userData.soltar();
      this.escena.remove(this.bandeja, ...(this.luces || []));
      this.luces?.forEach((l) => l.dispose());
      this.bandeja = crearBandeja(this.sistema, mitadX, mitadZ);
      this.luces = crearLuces(this.sistema, Math.hypot(mitadX, mitadZ) + 1);
      this.escena.add(this.bandeja, ...this.luces);
    }

    this.renderizador.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderizador.setSize(ancho, alto, false);
    this.camara.aspect = ancho / alto;
    this.camara.clearViewOffset();
    this.camara.updateProjectionMatrix();

    const direccion = new Vector3(0, 0.915, 0.404).normalize();
    const [x, z] = [mitadX + BORDE + 0.15, mitadZ + BORDE + 0.15];
    const esquinas = [[-x, -z], [x, -z], [-x, z], [x, z]].flatMap(([a, b]) => [new Vector3(a, 0, b), new Vector3(a, 1, b)]);
    const extension = (distancia) => {
      this.camara.position.copy(direccion).multiplyScalar(distancia);
      this.camara.lookAt(0, 0, 0);
      this.camara.updateMatrixWorld();
      const p = esquinas.map((e) => e.clone().project(this.camara));
      return { x: Math.max(...p.map((q) => Math.abs(q.x))), bajo: Math.min(...p.map((q) => q.y)), alto: Math.max(...p.map((q) => q.y)) };
    };
    let [cerca, lejos] = [8, 70];
    for (let i = 0; i < 24; i++) {
      const medio = (cerca + lejos) / 2;
      const e = extension(medio);
      if (e.x > 0.985 || e.alto - e.bajo > (2 * libre) / alto) cerca = medio;
      else lejos = medio;
    }
    const e = extension(lejos);
    this.distancia = lejos;
    this.base = this.camara.position.clone();
    // Se desplaza la imagen para centrarla en el hueco, no en la pantalla.
    const centro = ((1 - (e.alto + e.bajo) / 2) / 2) * alto;
    this.camara.setViewOffset(ancho, alto, 0, centro - (arriba + libre / 2), ancho, alto);
    this.despertar();
  }

  // --- Dados ----------------------------------------------------------------

  recurso(clave, crear) {
    if (!this.recursos.has(clave)) this.recursos.set(clave, crear());
    return this.recursos.get(clave);
  }

  poner(caras, cantidad) {
    this.caras = caras;
    const tipos = dadosPara(caras, cantidad);
    this.mallas.forEach((m) => {
      this.escena.remove(m);
      m.material.dispose();
    });
    this.fisica.poner(tipos.map((t) => t.caras));
    this.mallas = tipos.map(({ caras: c, decenas }) => {
      const numeros = this.recurso(`n${c}${decenas ? 'd' : ''}`, () => crearNumeros(c, { decenas, sistema: this.sistema }));
      const malla = new Mesh(this.recurso(`g${c}`, () => crearGeometria(c)), crearMaterial(c, { decenas, sistema: this.sistema, numeros }));
      malla.castShadow = malla.receiveShadow = true;
      this.escena.add(malla);
      return malla;
    });
    this.mano = { x: 0, z: 0, vx: 0, vz: 0 };
    this.cambiar('ofrecido');
    this.fisica.dados.forEach(({ cuerpo }, i) => {
      const p = this.puesto(i);
      cuerpo.position.set(p.x, 1.9, p.z);
    });
    this.aparicion = this.sinMovimiento ? 1 : 0;
    this.despertar();
  }

  // Sitio de cada dado alrededor de la mano.
  puesto(i) {
    const n = this.mallas.length;
    if (n < 2) return { x: this.mano.x, z: this.mano.z };
    const radio = n === 2 ? 1.35 : 0.85 + n * 0.38;
    const a = (i / n) * Math.PI * 2 + (this.estado === 'mano' ? this.reloj * 2.4 : 0);
    return { x: this.mano.x + Math.cos(a) * radio, z: this.mano.z + Math.sin(a) * radio * 0.8 };
  }

  cambiar(estado) {
    this.estado = estado;
    this.lienzo.style.cursor = estado === 'mano' ? 'grabbing' : '';
    if (estado !== 'quieto') this.mallas.forEach((m) => (m.material.userData.propios.uLuz.value = 0));
  }

  // --- Gestos ----------------------------------------------------------------

  apuntar(e, altura) {
    const r = this.lienzo.getBoundingClientRect();
    this.rayo.setFromCamera(new Vector2(((e.clientX - r.left) / r.width) * 2 - 1, 1 - ((e.clientY - r.top) / r.height) * 2), this.camara);
    return this.rayo.ray.intersectPlane(new Plane(ARRIBA, -altura), new Vector3());
  }

  // Con el dedo se apunta peor que con el ratón: el dado se coge también cerca.
  // Si hay varios juntos vale igualmente pulsar en el hueco que dejan.
  alcanzado(e) {
    this.apuntar(e, 0);
    const holgura = e.pointerType === 'mouse' ? 1.35 : 2.1;
    const lejania = (p) => this.rayo.ray.distanceToPoint(p);
    const centro = this.mallas.reduce((c, m) => c.addScaledVector(m.position, 1 / this.mallas.length), new Vector3());
    const corro = this.mallas.every((m) => m.position.distanceTo(centro) < 3.4);
    return this.mallas.some((m) => lejania(m.position) < holgura) || (corro && lejania(centro) < holgura);
  }

  pulsar(e) {
    if (e.button || this.estado === 'mano' || this.estado === 'rodando' || !this.alcanzado(e)) return;
    e.preventDefault();
    this.lienzo.setPointerCapture(e.pointerId);
    this.puntero = e.pointerId;
    this.huellas = [];
    this.fisica.dados.forEach((d) => this.fisica.coger(d));
    this.cambiar('mano');
    this.llevar(e);
    this.alCoger?.();
    this.despertar();
  }

  llevar(e) {
    const p = this.apuntar(e, ALTURA_MANO);
    if (!p) return;
    const tope = (v, mitad) => Math.max(-mitad, Math.min(mitad, v));
    this.mano.x = tope(p.x, this.fisica.mitadX - 1);
    this.mano.z = tope(p.z, this.fisica.mitadZ - 1);
    this.huellas.push({ x: p.x, z: p.z, t: e.timeStamp });
    this.huellas = this.huellas.filter((h) => e.timeStamp - h.t < 90);
  }

  mover(e) {
    if (this.estado === 'mano' && e.pointerId === this.puntero) this.llevar(e);
    else if (e.pointerType === 'mouse' && this.estado !== 'rodando') this.lienzo.style.cursor = this.alcanzado(e) ? 'grab' : '';
  }

  soltar(e) {
    if (this.estado !== 'mano' || e.pointerId !== this.puntero) return;
    // Si la mano se ha parado antes de abrirse, no hay impulso que valga.
    const recientes = this.huellas.filter((h) => e.timeStamp - h.t < 90);
    const [primera, ultima] = [recientes[0], recientes.at(-1)];
    const dt = primera ? (ultima.t - primera.t) / 1000 : 0;
    this.lanzar(dt > 0.008 ? (ultima.x - primera.x) / dt : 0, dt > 0.008 ? (ultima.z - primera.z) / dt : 0);
  }

  // Tirada sin gesto, para el botón y el teclado.
  tirar() {
    if (this.estado === 'mano' || this.estado === 'rodando') return;
    const lado = Math.random() < 0.5 ? -1 : 1;
    this.mano = { x: lado * (this.fisica.mitadX - 2), z: this.fisica.mitadZ - 2 };
    this.estado = 'mano';
    this.fisica.dados.forEach((d, i) => {
      this.fisica.coger(d);
      this.fisica.orientarAlAzar(d);
      const p = this.puesto(i);
      d.cuerpo.position.set(p.x, ALTURA_MANO, p.z);
    });
    this.lanzar(-lado * (14 + Math.random() * 10), -(10 + Math.random() * 10));
  }

  lanzar(vx, vz) {
    this.cambiar('rodando');
    // Una vuelta al azar al soltar: el resultado no depende de cómo se cogió.
    this.fisica.dados.forEach((d) => this.fisica.lanzar(d, vx, vz));
    this.alLanzar?.();
    if (this.sinMovimiento) for (let t = 0; t < 9 && !this.fisica.quietos(); t += 0.05) this.fisica.avanzar(0.05);
    this.despertar();
  }

  // --- Animación ------------------------------------------------------------

  despertar() {
    if (this.marco || this.destruida) return;
    this.antes = performance.now();
    this.marco = requestAnimationFrame((t) => this.fotograma(t));
  }

  fotograma(ahora) {
    this.marco = null;
    if (this.destruida) return;
    const dt = Math.min(0.05, Math.max(0, (ahora - this.antes) / 1000));
    this.antes = ahora;
    this.reloj = (this.reloj || 0) + dt;
    let sigue = this.estado === 'mano' ? this.enMano(dt) : this[this.estado](dt);

    this.fisica.dados.forEach(({ cuerpo }, i) => {
      const malla = this.mallas[i];
      malla.position.copy(cuerpo.position);
      malla.quaternion.copy(cuerpo.quaternion);
      malla.scale.setScalar(suave(this.aparicion));
      malla.material.userData.propios.uTiempo.value = this.reloj;
    });
    if (this.aparicion < 1) {
      this.aparicion = Math.min(1, this.aparicion + dt * 4);
      sigue = true;
    }
    if (this.chispas.avanzar(dt)) sigue = true;
    if (this.enfocar(dt)) sigue = true;
    this.renderizador.render(this.escena, this.camara);
    if (sigue) this.marco = requestAnimationFrame((t) => this.fotograma(t));
  }

  // Flota en el centro, girando despacio, esperando a que alguien lo coja.
  ofrecido(dt) {
    this.fisica.dados.forEach(({ cuerpo }, i) => {
      cuerpo.position.y = 1.9 + Math.sin(this.reloj * 1.7 + i) * 0.13;
      if (!this.sinMovimiento) this.voltear(cuerpo, 0.25, 0.75, 0.12, dt);
    });
    return !this.sinMovimiento;
  }

  enMano(dt) {
    const tiron = 1 - Math.exp(-dt * 20);
    this.fisica.dados.forEach(({ cuerpo }, i) => {
      const p = this.puesto(i);
      const [dx, dz] = [(p.x - cuerpo.position.x) * tiron, (p.z - cuerpo.position.z) * tiron];
      cuerpo.position.set(cuerpo.position.x + dx, cuerpo.position.y + (ALTURA_MANO - cuerpo.position.y) * tiron, cuerpo.position.z + dz);
      if (dt) this.voltear(cuerpo, (dz / dt) * 0.7 + 0.9, 0.7, (-dx / dt) * 0.7, dt);
    });
    return true;
  }

  rodando(dt) {
    this.fisica.avanzar(dt);
    const golpes = this.fisica.impactos.splice(0);
    golpes.forEach((g) => {
      if (g.alSuelo && g.fuerza > 9) this.chispas.soltar(Math.min(14, Math.round(g.fuerza * 0.6)), { ...g, y: 0.1 }, Math.min(6, g.fuerza * 0.28));
    });
    if (this.fisica.quietos()) this.asentar();
    return true;
  }

  // Termina de apoyar los dados en su cara y enciende el número que ha salido.
  asentar() {
    const leidos = this.fisica.leer();
    this.asiento = this.fisica.dados.map((dado, i) => {
      this.fisica.coger(dado);
      const { forma, cuerpo } = dado;
      const giro = new Quaternion().copy(cuerpo.quaternion);
      const { indice } = leidos[i];
      const cara = new Vector3(...girar(forma.direcciones[indice], giro));
      this.mallas[i].material.userData.propios.uGana.value.set(...forma.direcciones[indice]);
      const plano = new Quaternion().setFromUnitVectors(cara, ARRIBA).multiply(giro);
      // Vuelta que le falta sobre sí mismo para que el número se lea derecho.
      // En el d4, la que deja una de sus caras mirando a quien juega.
      const guia = forma.porPunta ? forma.lados.find((l) => l.indices.includes(indice)).normal : forma.lados[indice].arriba;
      const [x, , z] = girar(guia, plano);
      const falta = (forma.porPunta ? 0 : Math.PI) - Math.atan2(x, z);
      return { cuerpo, desde: giro, plano, vuelta: Math.atan2(Math.sin(falta), Math.cos(falta)), y0: cuerpo.position.y, y1: forma.interior };
    });
    this.foco.set(0, 0, 0);
    this.mallas.forEach((_, i) => this.foco.addScaledVector(new Vector3().copy(this.fisica.dados[i].cuerpo.position), 1 / this.mallas.length));
    this.descartado = -1;
    this.cambiar('quieto');
    this.desde = this.reloj;
    this.alResultado(resultadosDe(this.caras, leidos.map((l) => l.valor)));
  }

  quieto() {
    const t = this.sinMovimiento ? 1 : Math.min(1, (this.reloj - this.desde) / 0.8);
    this.asiento.forEach(({ cuerpo, desde, plano, vuelta, y0, y1 }, i) => {
      const s = suave(Math.min(1, t * 4));
      const derecho = new Quaternion().setFromAxisAngle(ARRIBA, vuelta * suave(t));
      cuerpo.quaternion.copy(derecho.multiply(desde.clone().slerp(plano, s)));
      cuerpo.position.y = y0 + (y1 - y0) * s;
      this.mallas[i].material.userData.propios.uLuz.value = i === this.descartado ? 0 : suave(t);
    });
    return t < 1;
  }

  // Con ventaja o desventaja, el dado que no cuenta se queda apagado.
  descartar(indice) {
    this.descartado = indice;
  }

  // Lluvia de chispas para un 20 natural; ascuas rojas para un 1.
  celebrar(critico) {
    if (this.sinMovimiento) return;
    const color = critico ? undefined : new Color('#ff2b2b');
    this.mallas.forEach((m) => this.chispas.soltar(critico ? 70 : 24, m.position, critico ? 8 : 3, color));
    this.despertar();
  }

  voltear(cuerpo, gx, gy, gz, dt) {
    const rapidez = Math.hypot(gx, gy, gz);
    if (!rapidez) return;
    const paso = new Quaternion().setFromAxisAngle(new Vector3(gx / rapidez, gy / rapidez, gz / rapidez), Math.min(rapidez, 26) * dt);
    cuerpo.quaternion.copy(paso.multiply(new Quaternion().copy(cuerpo.quaternion)));
  }

  // Al pararse los dados la cámara se acerca a ellos; al cogerlos, se retira.
  enfocar(dt) {
    const destino = this.estado === 'quieto' ? 1 : 0;
    const antes = this.acercar;
    this.acercar += (destino - antes) * (this.sinMovimiento ? 1 : 1 - Math.exp(-dt * 4.5));
    if (Math.abs(destino - this.acercar) < 0.002) this.acercar = destino;
    const avance = this.base.clone().multiplyScalar(this.mallas.length > 2 ? 0.08 : 0.2);
    this.camara.position.copy(this.base).addScaledVector(avance, -this.acercar);
    this.camara.position.x += this.foco.x * 0.5 * this.acercar;
    this.camara.position.z += this.foco.z * 0.5 * this.acercar;
    return this.acercar !== antes;
  }

  destruir() {
    this.destruida = true;
    cancelAnimationFrame(this.marco);
    this.vigia.disconnect();
    Object.entries(this.oyentes).forEach(([tipo, f]) => this.lienzo.removeEventListener(tipo, f));
    this.bandeja?.userData.soltar();
    this.luces?.forEach((l) => l.dispose());
    this.chispas.destruir();
    this.reflejos.dispose();
    this.mallas.forEach((m) => m.material.dispose());
    this.recursos.forEach((r) => r.dispose());
    this.renderizador.dispose();
    this.renderizador.forceContextLoss();
  }
}

export const cargarLetra = (sistema) => Promise.race([document.fonts?.load(ESTILOS[sistema].letra, '0123456789'), new Promise((r) => setTimeout(r, 1500))]).catch(() => {});
