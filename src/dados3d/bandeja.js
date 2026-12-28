import {
  AdditiveBlending, BackSide, BoxGeometry, BufferAttribute, BufferGeometry, CanvasTexture, Color, DirectionalLight, ExtrudeGeometry, FrontSide, Group, Mesh,
  MeshBasicMaterial, MeshStandardMaterial, Path, PlaneGeometry, PMREMGenerator, PointLight, Points, PointsMaterial, RepeatWrapping, Scene, Shape, SRGBColorSpace,
} from 'three';
import { ESTILOS } from './apariencia.js';

// Todo lo que rodea a los dados: la bandeja, las luces, los reflejos y las
// chispas de los golpes.

export const BORDE = 0.55;

function lienzoDe(lado, pintar) {
  const lienzo = document.createElement('canvas');
  lienzo.width = lienzo.height = lado;
  pintar(lienzo.getContext('2d'), lado);
  return new CanvasTexture(lienzo);
}

// Grano fino del fondo: cuero en D&D y la Tierra Media, piedra pulida en Jujutsu.
function crearGrano() {
  const textura = lienzoDe(256, (ctx, n) => {
    const datos = ctx.createImageData(n, n);
    for (let i = 0; i < datos.data.length; i += 4) {
      const v = 110 + Math.random() * 90;
      datos.data.set([v, v, v, 255], i);
    }
    ctx.putImageData(datos, 0, 0);
    ctx.globalAlpha = 0.55;
    ctx.drawImage(ctx.canvas, 0, 0, n / 3, n / 3, 0, 0, n, n);
  });
  textura.wrapS = textura.wrapT = RepeatWrapping;
  textura.repeat.set(5, 5);
  return textura;
}

// Sello del centro: un d20 inscrito en un círculo graduado. En Jujutsu el
// círculo se abre en los trazos de una barrera, y en la Tierra Media es un anillo con
// ocho estrellas.
function crearSello(sistema) {
  const textura = lienzoDe(1024, (ctx, n) => {
    const c = n / 2;
    ctx.translate(c, c);
    ctx.strokeStyle = ESTILOS[sistema].sello;
    ctx.lineCap = 'round';
    const circulo = (r, grosor, desde = 0, hasta = Math.PI * 2) => {
      ctx.lineWidth = grosor;
      ctx.beginPath();
      ctx.arc(0, 0, r, desde, hasta);
      ctx.stroke();
    };
    const poligono = (r, lados, giro) => {
      ctx.beginPath();
      for (let i = 0; i <= lados; i++) ctx.lineTo(Math.cos((i / lados) * Math.PI * 2 + giro) * r, Math.sin((i / lados) * Math.PI * 2 + giro) * r);
      ctx.stroke();
    };
    if (sistema === 'jujutsu') {
      for (let i = 0; i < 4; i++) circulo(470, 9, (i * Math.PI) / 2 + 0.12, ((i + 1) * Math.PI) / 2 - 0.12);
      for (let i = 0; i < 6; i++) circulo(420, 3, (i * Math.PI) / 3 + 0.3, (i * Math.PI) / 3 + 0.9);
    } else if (sistema === 'tierramedia') {
      circulo(470, 16);
      circulo(444, 3);
      circulo(400, 3);
      ctx.fillStyle = ESTILOS[sistema].sello;
      for (let i = 0; i < 8; i++) {
        const [x, y] = [Math.cos((i * Math.PI) / 4) * 422, Math.sin((i * Math.PI) / 4) * 422];
        ctx.beginPath();
        for (let j = 0; j < 16; j++) {
          const r = j % 2 ? 6 : 17;
          ctx.lineTo(x + Math.cos((j * Math.PI) / 8) * r, y + Math.sin((j * Math.PI) / 8) * r);
        }
        ctx.fill();
      }
    } else {
      circulo(478, 6);
      circulo(410, 3);
      ctx.lineWidth = 3;
      for (let i = 0; i < 80; i++) {
        const a = (i / 80) * Math.PI * 2;
        const r = i % 4 ? 455 : 432;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
        ctx.lineTo(Math.cos(a) * 470, Math.sin(a) * 470);
        ctx.stroke();
      }
    }
    ctx.lineWidth = 4;
    poligono(360, 6, Math.PI / 6);
    poligono(205, 3, -Math.PI / 2);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 + Math.PI / 6;
      const cerca = i % 2 ? [a + Math.PI / 3, a - Math.PI / 3, a] : [a];
      cerca.forEach((b) => {
        const punta = Math.round((b + Math.PI / 2) / ((Math.PI * 2) / 3)) * ((Math.PI * 2) / 3) - Math.PI / 2;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * 360, Math.sin(a) * 360);
        ctx.lineTo(Math.cos(punta) * 205, Math.sin(punta) * 205);
        ctx.stroke();
      });
    }
  });
  textura.colorSpace = SRGBColorSpace;
  textura.anisotropy = 8;
  return textura;
}

const redondeado = (Tipo, x, z, r) => {
  const f = new Tipo();
  f.moveTo(-x + r, -z).lineTo(x - r, -z).absarc(x - r, -z + r, r, -Math.PI / 2, 0).lineTo(x, z - r).absarc(x - r, z - r, r, 0, Math.PI / 2);
  f.lineTo(-x + r, z).absarc(-x + r, z - r, r, Math.PI / 2, Math.PI).lineTo(-x, -z + r).absarc(-x + r, -z + r, r, Math.PI, Math.PI * 1.5);
  return f;
};

export function crearBandeja(sistema, mitadX, mitadZ) {
  const estilo = ESTILOS[sistema];
  const jujutsu = sistema === 'jujutsu';
  const grupo = new Group();
  const grano = crearGrano();
  const sello = crearSello(sistema);

  const suelo = new Mesh(
    new PlaneGeometry(mitadX * 2 + 0.3, mitadZ * 2 + 0.3),
    new MeshStandardMaterial({ color: estilo.suelo, roughness: jujutsu ? 0.42 : 0.88, metalness: jujutsu ? 0.25 : 0, bumpMap: grano, bumpScale: jujutsu ? 0.5 : 2.4 })
  );
  suelo.rotation.x = -Math.PI / 2;
  suelo.receiveShadow = true;

  const tamano = Math.min(mitadX, mitadZ) * 1.75;
  const marca = new Mesh(
    new PlaneGeometry(tamano, tamano),
    new MeshStandardMaterial({ map: sello, transparent: true, opacity: jujutsu ? 0.5 : 0.36, roughness: 0.4, metalness: 0.5, emissive: estilo.sello, emissiveMap: sello, emissiveIntensity: jujutsu ? 0.7 : 0.05, depthWrite: false })
  );
  marca.rotation.x = -Math.PI / 2;
  marca.position.y = 0.004;
  marca.receiveShadow = true;

  const perfil = redondeado(Shape, mitadX + BORDE, mitadZ + BORDE, 0.75);
  perfil.holes.push(redondeado(Path, mitadX + 0.08, mitadZ + 0.08, 0.35));
  const borde = new Mesh(
    new ExtrudeGeometry(perfil, { depth: 0.85, bevelThickness: 0.1, bevelSize: 0.07, bevelSegments: 4, curveSegments: 10 }),
    new MeshStandardMaterial({ color: estilo.borde, roughness: jujutsu ? 0.22 : 0.45, metalness: jujutsu ? 0.4 : 0.05, bumpMap: grano, bumpScale: 0.6 })
  );
  borde.rotation.x = -Math.PI / 2;
  borde.castShadow = borde.receiveShadow = true;

  // Filete metálico encastrado en lo alto del borde.
  const contorno = redondeado(Shape, mitadX + BORDE * 0.62, mitadZ + BORDE * 0.62, 0.62);
  contorno.holes.push(redondeado(Path, mitadX + BORDE * 0.5, mitadZ + BORDE * 0.5, 0.56));
  const filo = new Mesh(
    new ExtrudeGeometry(contorno, { depth: 0.02, bevelEnabled: false, curveSegments: 10 }),
    new MeshStandardMaterial({ color: estilo.filo, roughness: 0.28, metalness: 1, emissive: estilo.filo, emissiveIntensity: jujutsu ? 1.4 : 0.12 })
  );
  filo.rotation.x = -Math.PI / 2;
  filo.position.y = 0.945;

  grupo.add(suelo, marca, borde, filo);
  grupo.userData.soltar = () => {
    grupo.children.forEach((m) => {
      m.geometry.dispose();
      m.material.dispose();
    });
    grano.dispose();
    sello.dispose();
  };
  return grupo;
}

export function crearLuces(sistema, alcance) {
  const estilo = ESTILOS[sistema];
  const principal = new DirectionalLight(estilo.luz, 3.4);
  principal.position.set(-5, 13, 5);
  principal.castShadow = true;
  principal.shadow.mapSize.set(1024, 1024);
  principal.shadow.radius = 5;
  principal.shadow.bias = -0.0006;
  principal.shadow.normalBias = 0.03;
  Object.assign(principal.shadow.camera, { left: -alcance, right: alcance, top: alcance, bottom: -alcance, near: 1, far: 34 });
  const contraluz = new PointLight(estilo.contraluz, sistema === 'jujutsu' ? 110 : 45, 26);
  contraluz.position.set(6, 5, -6);
  return [principal, contraluz];
}

// Estudio con tres pantallas de luz, solo para que la resina y el metal tengan
// algo que reflejar.
export function crearReflejos(renderizador, sistema) {
  const estilo = ESTILOS[sistema];
  const estudio = new Scene();
  const caja = new BoxGeometry();
  const panel = (color, intensidad, posicion, tamano, side = FrontSide) => {
    const malla = new Mesh(caja, new MeshBasicMaterial({ color: new Color(color).multiplyScalar(intensidad), side }));
    malla.position.set(...posicion);
    malla.scale.set(...tamano);
    estudio.add(malla);
  };
  panel('#15131a', 1, [0, 0, 0], [30, 30, 30], BackSide);
  panel(estilo.luz, 9, [-6, 11, 3], [7, 0.2, 5]);
  panel(estilo.contraluz, 5, [11, 4, -6], [0.2, 5, 8]);
  panel('#ffffff', 3, [2, 8, 11], [9, 1.4, 0.2]);
  const generador = new PMREMGenerator(renderizador);
  const destino = generador.fromScene(estudio, 0.03);
  generador.dispose();
  estudio.children.forEach((m) => m.material.dispose());
  caja.dispose();
  return destino;
}

const CUANTAS = 160;

export class Chispas {
  constructor(sistema) {
    this.color = new Color(ESTILOS[sistema].chispa);
    this.vidas = Array.from({ length: CUANTAS }, () => ({ vida: 0 }));
    this.siguiente = 0;
    const geometria = new BufferGeometry();
    geometria.setAttribute('position', new BufferAttribute(new Float32Array(CUANTAS * 3), 3));
    geometria.setAttribute('color', new BufferAttribute(new Float32Array(CUANTAS * 3), 3));
    this.punto = lienzoDe(64, (ctx) => {
      const g = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
      g.addColorStop(0, '#fff');
      g.addColorStop(0.3, 'rgba(255,255,255,.55)');
      g.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 64, 64);
    });
    this.objeto = new Points(geometria, new PointsMaterial({ size: 0.24, map: this.punto, vertexColors: true, transparent: true, depthWrite: false, blending: AdditiveBlending }));
    this.objeto.frustumCulled = false;
  }

  soltar(cuantas, { x, y, z }, fuerza, color = this.color) {
    for (let i = 0; i < cuantas; i++) {
      const rumbo = Math.random() * Math.PI * 2;
      const empuje = fuerza * (0.35 + Math.random() * 0.65);
      this.vidas[this.siguiente] = {
        vida: 1, dura: 0.35 + Math.random() * 0.5, color, x, y, z,
        vx: Math.cos(rumbo) * empuje, vy: empuje * (0.5 + Math.random()), vz: Math.sin(rumbo) * empuje,
      };
      this.siguiente = (this.siguiente + 1) % CUANTAS;
    }
  }

  // Devuelve si queda alguna encendida.
  avanzar(dt) {
    const { position, color } = this.objeto.geometry.attributes;
    let vivas = 0;
    this.vidas.forEach((c, i) => {
      if (c.vida > 0) {
        c.vida -= dt / c.dura;
        c.vy -= 16 * dt;
        c.x += c.vx * dt;
        c.y = Math.max(0.03, c.y + c.vy * dt);
        c.z += c.vz * dt;
        vivas++;
      }
      const luz = Math.max(0, c.vida) ** 1.5;
      position.setXYZ(i, c.x || 0, luz ? c.y : -50, c.z || 0);
      color.setXYZ(i, luz * (c.color?.r || 0), luz * (c.color?.g || 0), luz * (c.color?.b || 0));
    });
    position.needsUpdate = color.needsUpdate = true;
    return vivas > 0;
  }

  destruir() {
    this.objeto.geometry.dispose();
    this.objeto.material.dispose();
    this.punto.dispose();
  }
}
