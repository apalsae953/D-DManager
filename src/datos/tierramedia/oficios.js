// Los oficios que conoce el erudito y que otras vocaciones pueden aprender en lugar de
// una virtud. Se usan gastando un espacio; a los niveles 5 y 9 rinden más.
export const OFICIOS = [
  {
    clave: 'bestias', etiqueta: 'Oficio de las bestias', nombre: 'Beast-craft', accion: 'Acción',
    siempre: 'Entiendes a los animales y ellos a ti.',
    texto: 'Trato con animales contra la Perspicacia de una bestia a 30 pies: queda hechizada 24 horas. Con un éxito mágico y desafío 1/8 o menos, para siempre. No sirve con las de Inteligencia 4 o más.',
    mejoras: { 5: 'Una bestia más.', 9: 'Dos bestias más.' },
  },
  {
    clave: 'manos', etiqueta: 'Oficio de las manos', nombre: 'Hand-craft', accion: 'Fase de Comunidad', bloquea: 'fase',
    siempre: 'Trabajas con herramientas que domines durante una fase de Comunidad.',
    texto: 'Das una recompensa a un arma, armadura o escudo, o un dado de bendición a otro objeto. El espacio queda ocupado hasta la próxima fase. Con doble competencia, haces dos piezas.',
    mejoras: { 5: 'Además, +1 a la CA o +1 al ataque y al daño; con un éxito mágico, el arma es mágica.' },
  },
  {
    clave: 'curar', etiqueta: 'Oficio de curar', nombre: 'Leech-craft', accion: 'Acción',
    siempre: 'Necesitas un botiquín de sanador y tocar al herido.',
    texto: 'Medicina CD 10: curas lo que saque la prueba menos 10 (mínimo 1). Puedes contar el d20 como un 10.',
    mejoras: { 5: 'En vez de curar heridas, quitas una enfermedad o un veneno.' },
  },
  {
    clave: 'runas', etiqueta: 'Oficio de las runas', nombre: 'Rune-craft', accion: 'Descanso largo', bloquea: 'largo',
    siempre: 'Lees y escribes runas. Descansando, reconoces un objeto con Saber antiguo: CD 10 si es un artefacto, 15 si es maravilloso y 20 si es famoso, con su maldición.',
    texto: 'Grabas un objeto corriente: quien lo lleva suma 1 a sus salvaciones hasta tu próximo descanso largo.',
    mejoras: { 5: 'También +1 a la CA.' },
  },
  {
    clave: 'canciones', etiqueta: 'Oficio de las canciones', nombre: 'Song-craft', accion: 'Acción',
    siempre: 'Tu canto cambia el ánimo de quien escucha a 30 pies.',
    texto: 'Interpretación contra Perspicacia, hasta el final de tu próximo turno: calmas miedos y hechizos, vuelves indiferente a quien escuche o sumas o restas 1d4 a ataques y salvaciones.',
    mejoras: { 5: 'Lo mantienes con una acción adicional, hasta 1 minuto.' },
  },
  {
    clave: 'palabras', etiqueta: 'Oficio de la palabra', nombre: 'Speech-craft', accion: 'Acción',
    siempre: 'Hablas sindarin y quenya, y tienes ventaja en Carisma con elfos y dúnedain.',
    texto: 'A 30 pies: una prueba de Intimidación asusta 1 minuto, o una de Intimidación o Persuasión contra Acertijos da una orden de una sola palabra.',
    mejoras: { 5: 'Un objetivo más.', 9: 'Dos objetivos más.' },
  },
  {
    clave: 'armas', etiqueta: 'Oficio de las armas', nombre: 'Weapon-craft', accion: 'Al acertar',
    siempre: 'Dominas un tipo de arma. Si es sutil o a distancia, puedes usar Inteligencia, Sabiduría o Carisma con ella.',
    texto: 'Al acertar con ella, tiras dos dados de daño más del arma.',
    mejoras: { 5: 'Tres dados más.' },
  },
  {
    clave: 'bosques', etiqueta: 'Oficio de los bosques', nombre: 'Wood-craft', accion: '1 hora',
    siempre: 'Puedes cambiar el d20 de una prueba de Explorar o Cazar por tu Naturaleza pasiva.',
    texto: 'Prueba según el terreno: +5 al Sigilo de la compañía 1 hora, +5 a su Percepción pasiva 8 horas, o comida y agua según por cuánto la superes. En otoño e invierno, con desventaja.',
    mejoras: { 5: 'Los +5 pasan a ser +10.' },
  },
];
export const OFICIO_POR_CLAVE = Object.fromEntries(OFICIOS.map((o) => [o.clave, o]));
