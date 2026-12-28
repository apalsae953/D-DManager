import { Color, DirectionalLight, Fog, HemisphereLight, Mesh, PlaneGeometry, PointLight, SpotLight } from 'three';
import { rematar } from '../materiales.js';

// Suelo con la textura del material, que se pierde en la niebla del fondo.
export function suelo(material, { lado = 14, escala = 0.7, tono = '#ffffff' } = {}) {
  const g = rematar(new PlaneGeometry(lado, lado, 1, 1).rotateX(-Math.PI / 2), { escala });
  const m = material.clone();
  m.color.multiply(new Color(tono));
  const s = new Mesh(g, m);
  s.receiveShadow = true;
  return s;
}

export function ambiente(escena, { fondo, cerca, lejos, cielo, tierra, fuerza }) {
  escena.background = new Color(fondo);
  escena.fog = new Fog(fondo, cerca, lejos);
  escena.add(new HemisphereLight(cielo, tierra, fuerza));
}

export function sol(color, fuerza, [x, y, z], alcance = 3) {
  const l = new DirectionalLight(color, fuerza);
  l.position.set(x, y, z);
  l.castShadow = true;
  l.shadow.mapSize.set(1024, 1024);
  l.shadow.radius = 4;
  l.shadow.bias = -0.0005;
  l.shadow.normalBias = 0.02;
  Object.assign(l.shadow.camera, { left: -alcance, right: alcance, top: alcance, bottom: -alcance, near: 0.1, far: 30 });
  return l;
}

export function foco(color, fuerza, [x, y, z], [ax, ay, az], angulo = 0.6) {
  const l = new SpotLight(color, fuerza, 30, angulo, 0.7, 1.6);
  l.position.set(x, y, z);
  l.target.position.set(ax, ay, az);
  l.castShadow = true;
  l.shadow.mapSize.set(1024, 1024);
  l.shadow.radius = 5;
  l.shadow.bias = -0.0005;
  l.shadow.normalBias = 0.02;
  l.shadow.camera.near = 0.3;
  return l;
}

export const bombilla = (color, fuerza, [x, y, z], alcance = 8) => {
  const l = new PointLight(color, fuerza, alcance, 1.8);
  l.position.set(x, y, z);
  return l;
};

// Aleja la cámara lo que haga falta para que una esfera quepa en el hueco, sea cual sea su forma.
export function encuadrar(camara, { centro, radio, desde }, proporcion) {
  const vertical = (camara.fov * Math.PI) / 360;
  const mitad = Math.min(vertical, Math.atan(Math.tan(vertical) * proporcion));
  const lejos = radio / Math.sin(mitad);
  const largo = Math.hypot(...desde);
  camara.position.set(...centro.map((c, i) => c + (desde[i] / largo) * lejos));
  camara.lookAt(...centro);
  camara.userData.base = camara.position.clone();
}
