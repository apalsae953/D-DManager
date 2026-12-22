// Condiciones de 5e: qué hacen, en una frase, y cómo afectan a las tiradas de
// quien las sufre. `ataque`, `pruebas` y `salvaciones` las aplica la ficha sola.
export const CONDICIONES_INFO = {
  Agarrado: { texto: 'Tu velocidad es 0.' },
  Apresado: { texto: 'Velocidad 0. Atacas con desventaja, te atacan con ventaja y tienes desventaja en salvaciones de Destreza.', ataque: 'desventaja', salvaciones: { des: 'desventaja' } },
  Asustado: { texto: 'Desventaja en ataques y pruebas mientras veas lo que te asusta, y no puedes acercarte a ello.', ataque: 'desventaja', pruebas: 'desventaja' },
  Aturdido: { texto: 'Incapacitado y sin moverte. Fallas las salvaciones de Fuerza y Destreza.', falla: ['fue', 'des'] },
  Cegado: { texto: 'No ves. Atacas con desventaja y te atacan con ventaja.', ataque: 'desventaja' },
  Derribado: { texto: 'Atacas con desventaja. De cerca te atacan con ventaja; de lejos, con desventaja.', ataque: 'desventaja' },
  Encantado: { texto: 'No puedes atacar a quien te encanta, y tiene ventaja contigo en pruebas sociales.' },
  Envenenado: { texto: 'Desventaja en ataques y pruebas de característica.', ataque: 'desventaja', pruebas: 'desventaja' },
  Incapacitado: { texto: 'No puedes usar acciones ni reacciones.' },
  Inconsciente: { texto: 'Incapacitado, derribado y sin enterarte de nada. Fallas las salvaciones de Fuerza y Destreza.', falla: ['fue', 'des'] },
  Invisible: { texto: 'Atacas con ventaja y te atacan con desventaja.', ataque: 'ventaja' },
  Paralizado: { texto: 'Incapacitado y sin moverte ni hablar. Fallas las salvaciones de Fuerza y Destreza.', falla: ['fue', 'des'] },
  Petrificado: { texto: 'Convertido en piedra. Fallas las salvaciones de Fuerza y Destreza y resistes todo el daño.', falla: ['fue', 'des'] },
};

export const NIVELES_AGOTAMIENTO = [
  'Sin agotamiento.',
  'Desventaja en pruebas de característica.',
  'Además, la mitad de velocidad.',
  'Además, desventaja en ataques y salvaciones.',
  'Además, la mitad de puntos de golpe máximos.',
  'Además, velocidad 0.',
  'Muerte.',
];

// Reúne lo que las condiciones activas hacen a un tipo de tirada. Ventaja y
// desventaja a la vez se anulan, pero se devuelven los motivos igualmente.
export function efectoEnTirada(ficha, tipo, caracteristica) {
  const modos = [];
  const motivos = [];
  let falla = false;
  for (const nombre of ficha.condiciones || []) {
    const info = CONDICIONES_INFO[nombre];
    if (!info) continue;
    const modo = tipo === 'salvaciones' ? info.salvaciones?.[caracteristica] : info[tipo];
    if (modo) {
      modos.push(modo);
      motivos.push(nombre);
    }
    if (tipo === 'salvaciones' && info.falla?.includes(caracteristica)) {
      falla = true;
      motivos.push(nombre);
    }
  }
  const agotamiento = Number(ficha.agotamiento) || 0;
  if ((tipo === 'pruebas' && agotamiento >= 1) || (tipo !== 'pruebas' && agotamiento >= 3)) {
    modos.push('desventaja');
    motivos.push(`Agotamiento ${agotamiento}`);
  }
  return { modos, motivos, falla };
}
