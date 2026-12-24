const conSigno = (n) => (n >= 0 ? `+${n}` : `${n}`);

export const esArma = (item) => Boolean(item.tipo) && item.tipo.toLowerCase().includes('arma') && !item.tipo.toLowerCase().includes('armadura');

// Característica que usa cada arma: sutil elige la mejor, a distancia va con Destreza y
// el resto con Fuerza. El daño solo se muestra si hay dado.
export function datosArma(arma, { modificadoresCaracteristicas: { fue, des }, bonoCompetencia }) {
  const props = (arma.propiedades || '').toLowerCase();
  const aDistancia = (arma.subtipo || '').toLowerCase().includes('distancia') || props.includes('munición');
  const mod = props.includes('sutil') ? Math.max(fue, des) : aDistancia ? des : fue;
  const dado = arma.daño?.match(/\d*d\d+/i)?.[0];
  return {
    bono: mod + bonoCompetencia.valor,
    danio: dado ? `${dado}${mod ? conSigno(mod) : ''}` : null,
    tipo: arma.daño?.replace(/\d*d\d+/i, '').trim(),
  };
}
