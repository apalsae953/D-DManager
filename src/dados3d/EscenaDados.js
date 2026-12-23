import { Color, Mesh, NeutralToneMapping, PCFShadowMap, PerspectiveCamera, Plane, Quaternion, Raycaster, Scene, Vector2, Vector3, WebGLRenderer } from 'three';
import { crearGeometria, crearMaterial, crearNumeros, ESTILOS } from './apariencia.js';
import { BORDE, Chispas, crearBandeja, crearLuces, crearReflejos } from './bandeja.js';
import { MundoDados } from './fisica.js';
import { dadosPara, girar, resultadosDe } from './formas.js';

// Une física, gráficos y gestos. El componente de React solo le dice qué dados
// hay sobre la mesa y recibe el resultado.

const ARRIBA = new Vector3(0, 1, 0);
const ALTURA_MANO = 2.7;
const ALTURA_OFRECIDO = 1.9;
const ARRASTRE = { mouse: 8, otros: 22 }; // píxeles a partir de los que un toque deja de serlo
const DENTRO = [1, 2, 3, 3, 3, 4]; // de 7 a 12 dados, cuántos van en el corro interior
const suave = (t) => t * t * (3 - 2 * t);

export class EscenaDados {
  constructor({ lienzo, sistema, margenes, sinMovimiento, alCoger, alLanzar, alMarcar, alResultado }) {
    Object.assign(this, { lienzo, sistema, margenes, sinMovimiento, alCoger, alLanzar, alMarcar, alResultado });
    this.renderizador = new WebGLRenderer({ canvas: lienzo, antialias: true, alpha: true, powerPreference: 'high-performance' });
    this.renderizador.toneMapping = NeutralToneMapping;
    this.renderizador.shadowMap.enabled = true;
    this.renderizador.shadowMap.type = PCFShadowMap;
    this.escena = new Scene();
    this.reflejos = crearReflejos(this.renderizador, sistema);
    this.escena.environment = this.reflejos.texture;
    this.escena.environmentIntensity = 0.75;
    this.camara = new PerspectiveCamera(30, 1, 1, 130);
    this.rayo = new Raycaster();
    this.fisica = new MundoDados();
    this.chispas = new Chispas(sistema);
    this.escena.add(this.chispas.objeto);
    this.mallas = [];
    // Una unidad es un dado para quien juega; el d100 son dos piezas.
    this.unidades = [];
    this.marcadas = new Set(); // unidades elegidas para repetir
    this.juego = []; // piezas que se están lanzando
    this.asiento = [];
    this.recursos = new Map();
    this.estado = 'ofrecido';
    this.acercar = 0;
    this.limite = 1;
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
    const { arriba, abajo } = this.margenes(ancho, alto, this.unidades.length);
    const libre = Math.max(120, alto - arriba - abajo);
    const proporcion = Math.min(2, Math.max(0.62, (ancho / libre) * 0.94));
    // Con muchos dados la bandeja crece para que quepan sin amontonarse.
    const n = this.mallas.length;
    const crece = n > 9 ? 1.4 : n > 6 ? 1.2 : 1;
    const [mitadX, mitadZ] = (proporcion > 1 ? [4 * proporcion, 4] : [3.9, 3.9 / proporcion]).map((m) => m * crece);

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
    let [cerca, lejos] = [8, 100];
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
    if (this.estado === 'quieto') this.limite = this.limiteDeFoco();
    this.despertar();
  }

  // --- Dados ----------------------------------------------------------------

  recurso(clave, crear) {
    if (!this.recursos.has(clave)) this.recursos.set(clave, crear());
    return this.recursos.get(clave);
  }

  // `lista` son las caras de cada dado: [20], [8, 6, 6]… Los que ya estaban en la
  // mesa se quedan; solo aparecen o desaparecen los que cambian.
  poner(lista) {
    const tipos = [];
    this.unidades = lista.map((caras) => ({ caras, piezas: dadosPara(caras).map((t) => tipos.push(t) - 1) }));
    this.fisica.poner(tipos.map((t) => t.caras));
    this.mano = { x: 0, z: 0, vx: 0, vz: 0 };
    this.juego = tipos.map((_, i) => i);
    this.estado = 'ofrecido';
    this.toque = null;
    this.asiento = [];

    const previas = this.mallas;
    this.mallas = tipos.map((tipo, i) => {
      const { cuerpo } = this.fisica.dados[i];
      const { caras: c, decenas } = tipo;
      const clave = `${c}${decenas ? 'd' : ''}`;
      const hecha = previas.findIndex((m) => m.userData.clave === clave);
      if (hecha >= 0) {
        const [malla] = previas.splice(hecha, 1);
        cuerpo.position.copy(malla.position);
        cuerpo.quaternion.copy(malla.quaternion);
        return malla;
      }
      const numeros = this.recurso(`n${clave}`, () => crearNumeros(c, { decenas, sistema: this.sistema }));
      const malla = new Mesh(this.recurso(`g${c}`, () => crearGeometria(c)), crearMaterial(c, { decenas, sistema: this.sistema, numeros }));
      malla.castShadow = malla.receiveShadow = true;
      malla.userData = { clave, nueva: true, aparicion: this.sinMovimiento ? 1 : 0, alza: 0 };
      this.escena.add(malla);
      return malla;
    });
    previas.forEach((m) => {
      this.escena.remove(m);
      m.material.dispose();
    });
    this.encajar();
    this.mallas.forEach((malla, i) => {
      if (!malla.userData.nueva) return;
      malla.userData.nueva = false;
      const p = this.puesto(i);
      this.fisica.dados[i].cuerpo.position.set(p.x, ALTURA_OFRECIDO, p.z);
    });
    this.cambiar('ofrecido');
    this.elegir([]);
    this.despertar();
  }

  // Sitio de cada dado alrededor de la mano: un corro o, si son muchos, dos.
  puesto(i) {
    const n = this.juego.length;
    const k = this.juego.indexOf(i);
    if (n < 2) return { x: this.mano.x, z: this.mano.z };
    const dentro = n > 6 ? DENTRO[n - 7] : 0;
    const [puesto, cuantos] = k < dentro ? [k, dentro] : [k - dentro, n - dentro];
    const radio = cuantos === 1 ? 0 : k < dentro ? 0.8 + cuantos * 0.25 : cuantos === 2 ? 1.35 : 0.85 + cuantos * 0.38;
    const a = (puesto / cuantos) * Math.PI * 2 + (this.estado === 'mano' ? this.reloj * 2.4 : 0);
    const tope = (v, mitad) => Math.max(1 - mitad, Math.min(mitad - 1, v));
    return { x: tope(this.mano.x + Math.cos(a) * radio, this.fisica.mitadX), z: tope(this.mano.z + Math.sin(a) * radio * 0.8, this.fisica.mitadZ) };
  }

  cambiar(estado) {
    this.estado = estado;
    this.lienzo.style.cursor = estado === 'mano' ? 'grabbing' : '';
    if (estado === 'quieto') return;
    this.mallas.forEach((malla, i) => {
      const { propios } = malla.material.userData;
      if (this.juego.includes(i)) propios.uLuz.value = 0;
      else this.fisica.dados[i].cuerpo.position.y = this.asiento[i].y1;
      propios.uMarca.value = malla.userData.alza = 0;
    });
  }

  // --- Marcar los que se repiten ---------------------------------------------

  unidadDe(pieza) {
    return this.unidades.findIndex((u) => u.piezas.includes(pieza));
  }

  elegir(unidades) {
    this.marcadas = new Set(unidades);
    this.alMarcar?.([...this.marcadas]);
    this.despertar();
  }

  marcar(unidad) {
    if (this.estado !== 'quieto' || unidad < 0) return;
    const cuales = new Set(this.marcadas);
    if (!cuales.delete(unidad)) cuales.add(unidad);
    this.elegir(cuales);
  }

  marcarTodas(si) {
    if (this.estado === 'quieto') this.elegir(si ? this.unidades.map((_, i) => i) : []);
  }

  // Lo que se va a lanzar: las unidades que se digan o, si no hay ninguna, todo.
  preparar(unidades) {
    const cuales = [...unidades];
    this.juego = cuales.length ? cuales.flatMap((u) => this.unidades[u].piezas) : this.mallas.map((_, i) => i);
    this.juego.forEach((i) => this.fisica.coger(this.fisica.dados[i]));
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

  // ¿Hay algún dado marcado al alcance de la mano?
  alcanzaMarcadas(e) {
    this.apuntar(e, 0);
    const holgura = e.pointerType === 'mouse' ? 1.35 : 2.1;
    return this.mallas.some((m, i) => this.marcadas.has(this.unidadDe(i)) && this.rayo.ray.distanceToPoint(m.position) < holgura);
  }

  // Unidad que hay justo bajo el puntero, o -1.
  tocada(e) {
    this.apuntar(e, 0);
    const lejania = this.mallas.map((m) => this.rayo.ray.distanceToPoint(m.position));
    const pieza = lejania.indexOf(Math.min(...lejania));
    return lejania[pieza] < (e.pointerType === 'mouse' ? 1.25 : 1.6) ? this.unidadDe(pieza) : -1;
  }

  // Con varios dados ya caídos, un toque solo marca y desmarca. Los marcados se
  // cogen arrastrándolos; los demás no se mueven, para no lanzarlos sin querer.
  get eligiendo() {
    return this.estado === 'quieto' && this.unidades.length > 1;
  }

  pulsar(e) {
    if (e.button || this.estado === 'mano' || this.estado === 'rodando' || !this.mallas.length) return;
    const unidad = this.eligiendo ? this.tocada(e) : -1;
    const agarra = this.eligiendo && this.alcanzaMarcadas(e);
    if (this.eligiendo ? unidad < 0 && !agarra : !this.alcanzado(e)) return;
    e.preventDefault();
    this.lienzo.setPointerCapture(e.pointerId);
    this.puntero = e.pointerId;
    if (this.eligiendo) this.toque = { unidad, agarra, x: e.clientX, y: e.clientY };
    else this.recoger(e, []);
  }

  recoger(e, unidades) {
    this.toque = null;
    this.huellas = [];
    this.preparar(unidades);
    this.cambiar('mano');
    this.elegir([]);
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
    if (this.toque && e.pointerId === this.puntero) {
      // Si el dedo se va lejos no era un toque: o se lleva los marcados o nada.
      if (Math.hypot(e.clientX - this.toque.x, e.clientY - this.toque.y) <= (ARRASTRE[e.pointerType] || ARRASTRE.otros)) return;
      if (this.toque.agarra) this.recoger(e, this.marcadas);
      else this.toque = null;
    } else if (this.estado === 'mano' && e.pointerId === this.puntero) this.llevar(e);
    else if (e.pointerType === 'mouse' && this.estado !== 'rodando' && this.mallas.length) {
      if (this.eligiendo) this.lienzo.style.cursor = this.alcanzaMarcadas(e) ? 'grab' : this.tocada(e) < 0 ? '' : 'pointer';
      else this.lienzo.style.cursor = this.alcanzado(e) ? 'grab' : '';
    }
  }

  soltar(e) {
    if (this.toque && e.pointerId === this.puntero) {
      const { unidad } = this.toque;
      this.toque = null;
      if (e.type === 'pointerup') this.marcar(unidad);
      return;
    }
    if (this.estado !== 'mano' || e.pointerId !== this.puntero) return;
    // Si la mano se ha parado antes de abrirse, no hay impulso que valga.
    const recientes = this.huellas.filter((h) => e.timeStamp - h.t < 90);
    const [primera, ultima] = [recientes[0], recientes.at(-1)];
    const dt = primera ? (ultima.t - primera.t) / 1000 : 0;
    this.lanzar(dt > 0.008 ? (ultima.x - primera.x) / dt : 0, dt > 0.008 ? (ultima.z - primera.z) / dt : 0);
  }

  // Tirada sin gesto, para el botón y el teclado.
  tirar() {
    if (this.estado === 'mano' || this.estado === 'rodando' || !this.mallas.length) return;
    this.preparar(this.marcadas);
    const lado = Math.random() < 0.5 ? -1 : 1;
    this.mano = { x: lado * (this.fisica.mitadX - 2), z: this.fisica.mitadZ - 2 };
    this.cambiar('mano');
    this.elegir([]);
    this.juego.forEach((i) => {
      const d = this.fisica.dados[i];
      this.fisica.orientarAlAzar(d);
      const p = this.puesto(i);
      d.cuerpo.position.set(p.x, ALTURA_MANO, p.z);
    });
    this.lanzar(-lado * (14 + Math.random() * 10), -(10 + Math.random() * 10));
  }

  lanzar(vx, vz) {
    this.cambiar('rodando');
    // Una vuelta al azar al soltar: el resultado no depende de cómo se cogió.
    this.juego.forEach((i) => this.fisica.lanzar(this.fisica.dados[i], vx, vz));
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
      malla.scale.setScalar(suave(malla.userData.aparicion));
      malla.material.userData.propios.uTiempo.value = this.reloj;
      if (malla.userData.aparicion < 1) {
        malla.userData.aparicion = Math.min(1, malla.userData.aparicion + dt * 4);
        sigue = true;
      }
    });
    if (this.chispas.avanzar(dt)) sigue = true;
    if (this.enfocar(dt)) sigue = true;
    this.renderizador.render(this.escena, this.camara);
    if (sigue) this.marco = requestAnimationFrame((t) => this.fotograma(t));
  }

  // Flota en el centro, girando despacio, esperando a que alguien lo coja.
  ofrecido(dt) {
    const tiron = this.sinMovimiento ? 1 : 1 - Math.exp(-dt * 11);
    this.fisica.dados.forEach(({ cuerpo }, i) => {
      const p = this.puesto(i);
      const y = ALTURA_OFRECIDO + Math.sin(this.reloj * 1.7 + i) * 0.13;
      cuerpo.position.set(cuerpo.position.x + (p.x - cuerpo.position.x) * tiron, cuerpo.position.y + (y - cuerpo.position.y) * tiron, cuerpo.position.z + (p.z - cuerpo.position.z) * tiron);
      if (!this.sinMovimiento) this.voltear(cuerpo, 0.25, 0.75, 0.12, dt);
    });
    return !this.sinMovimiento;
  }

  enMano(dt) {
    const tiron = 1 - Math.exp(-dt * 20);
    this.juego.forEach((i) => {
      const { cuerpo } = this.fisica.dados[i];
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
    this.juego.forEach((i) => {
      const dado = this.fisica.dados[i];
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
      this.asiento[i] = { inicio: this.reloj, desde: giro, plano, vuelta: Math.atan2(Math.sin(falta), Math.cos(falta)), y0: cuerpo.position.y, y1: forma.interior };
    });
    this.foco.set(0, 0, 0);
    this.mallas.forEach((_, i) => this.foco.addScaledVector(new Vector3().copy(this.fisica.dados[i].cuerpo.position), 1 / this.mallas.length));
    this.limite = this.limiteDeFoco();
    this.descartado = -1;
    this.cambiar('quieto');
    const valores = this.unidades.map(({ caras, piezas }) => resultadosDe(caras, piezas.map((i) => leidos[i].valor))[0]);
    const lanzadas = [...new Set(this.juego.map((i) => this.unidadDe(i)))];
    this.alResultado(valores, lanzadas.length < valores.length ? lanzadas.sort((a, b) => a - b) : null);
  }

  // Los marcados se levantan un poco y se les enciende el borde.
  quieto(dt) {
    let sigue = false;
    this.mallas.forEach((malla, i) => {
      const { cuerpo } = this.fisica.dados[i];
      const { inicio, desde, plano, vuelta, y0, y1 } = this.asiento[i];
      const t = this.sinMovimiento ? 1 : Math.min(1, (this.reloj - inicio) / 0.8);
      const s = suave(Math.min(1, t * 4));
      const derecho = new Quaternion().setFromAxisAngle(ARRIBA, vuelta * suave(t));
      cuerpo.quaternion.copy(derecho.multiply(desde.clone().slerp(plano, s)));

      const meta = this.marcadas.has(this.unidadDe(i)) ? 1 : 0;
      let { alza } = malla.userData;
      alza += (meta - alza) * (this.sinMovimiento ? 1 : 1 - Math.exp(-dt * 14));
      if (Math.abs(meta - alza) < 0.01) alza = meta;
      malla.userData.alza = alza;
      const vaiven = this.sinMovimiento ? 0 : Math.sin(this.reloj * 3 + i) * 0.08;
      cuerpo.position.y = y0 + (y1 - y0) * s + alza * (0.6 + vaiven);

      const { propios } = malla.material.userData;
      propios.uMarca.value = alza;
      propios.uLuz.value = i === this.descartado ? 0 : suave(t);
      if (t < 1 || alza !== meta || (meta && !this.sinMovimiento)) sigue = true;
    });
    return sigue;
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
    const destino = this.estado === 'quieto' ? this.limite : 0;
    const antes = this.acercar;
    this.acercar += (destino - antes) * (this.sinMovimiento ? 1 : 1 - Math.exp(-dt * 4.5));
    if (Math.abs(destino - this.acercar) < 0.002) this.acercar = destino;
    this.colocarCamara(this.acercar);
    return this.acercar !== antes;
  }

  colocarCamara(cuanto) {
    const avance = this.mallas.length > 2 ? 0.08 : 0.2;
    this.camara.position.copy(this.base).multiplyScalar(1 - avance * cuanto);
    this.camara.position.x += this.foco.x * 0.5 * cuanto;
    this.camara.position.z += this.foco.z * 0.5 * cuanto;
  }

  // Hasta dónde se acerca la cámara sin que ningún dado quede cortado por el
  // borde ni tapado por el resultado o los mandos.
  limiteDeFoco() {
    const { clientWidth: ancho, clientHeight: alto } = this.lienzo;
    const { arriba, abajo, lados } = this.margenes(ancho, alto, this.unidades.length);
    const bordes = this.fisica.dados.flatMap(({ forma: { radio }, cuerpo: { position: p } }) => [[-radio, 0], [radio, 0], [0, -radio], [0, radio]].map(([x, z]) => new Vector3(p.x + x, p.y, p.z + z)));
    const caben = (cuanto) => {
      this.colocarCamara(cuanto);
      this.camara.updateMatrixWorld();
      return bordes.every((borde) => {
        const q = borde.clone().project(this.camara);
        const [x, y] = [((q.x + 1) / 2) * ancho, ((1 - q.y) / 2) * alto];
        return x > lados && x < ancho - lados && y > arriba && y < alto - abajo;
      });
    };
    for (let diez = 10; diez > 0; diez--) if (caben(diez / 10)) return diez / 10;
    return 0;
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
