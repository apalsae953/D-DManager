// Ritmos de las animaciones. Todos van de 0 a 1.
export const tramo = (t, desde, hasta) => Math.min(1, Math.max(0, (t - desde) / (hasta - desde)));
export const mezcla = (a, b, t) => a + (b - a) * t;
export const frena = (t) => 1 - (1 - t) ** 3;
export const arranca = (t) => t ** 3;
export const suave = (t) => t * t * (3 - 2 * t);
// Se pasa un poco y vuelve, como una tapa pesada que rebota.
export const rebota = (t, cuanto = 1.4) => 1 + (cuanto + 1) * (t - 1) ** 3 + cuanto * (t - 1) ** 2;
// Oscilación que se apaga: vale 0 en t = 0 y vuelve a 0.
export const vibra = (t, golpes, freno) => (t <= 0 ? 0 : Math.sin(t * golpes) * Math.exp(-t * freno));

// Muelle con amortiguación, para lo que persigue un valor que cambia.
export class Muelle {
  constructor(valor, dureza = 40, freno = 5) {
    Object.assign(this, { valor, meta: valor, velocidad: 0, dureza, freno });
  }
  avanzar(dt) {
    this.velocidad += ((this.meta - this.valor) * this.dureza - this.velocidad * this.freno) * dt;
    this.valor += this.velocidad * dt;
    return Math.abs(this.velocidad) > 0.002 || Math.abs(this.meta - this.valor) > 0.002;
  }
}
