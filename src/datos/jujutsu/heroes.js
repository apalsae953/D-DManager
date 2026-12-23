// Lo que hace falta para montar un hechicero de nivel 1. Aumentos, habilidades y
// equipo salen del manual (V.6). `orden`: de la característica más útil a la menos.

const ERUDITAS = ['arcanos', 'historia', 'perspicacia', 'investigacion', 'medicina', 'religion'];
const DE_COMBATE = ['acrobacias', 'trato_con_animales', 'atletismo', 'historia', 'perspicacia', 'intimidacion', 'percepcion', 'supervivencia'];

export const CLASES_HEROE_JJK = {
  juggernaut: { orden: ['fue', 'con', 'des', 'sab', 'car', 'int'], habilidades: ['trato_con_animales', 'atletismo', 'intimidacion', 'naturaleza', 'percepcion', 'supervivencia'], equipo: ['Gran hacha', 'Hacha de mano', 'Hacha de mano', 'Jabalina (4)', 'Paquete de explorador'] },
  scout: { orden: ['des', 'sab', 'con', 'fue', 'car', 'int'], habilidades: DE_COMBATE, equipo: ['Abrigo grueso', 'Estoque', 'Espada corta', 'Daga', 'Daga', 'Herramientas de ladrón', 'Paquete de explorador'] },
  strategist: { orden: ['int', 'des', 'con', 'sab', 'car', 'fue'], habilidades: ERUDITAS, equipo: ['Daga', 'Bolsa de componentes', 'Manual de técnicas', 'Paquete de erudito'] },
  'shikigami-user': { orden: ['car', 'des', 'con', 'sab', 'int', 'fue'], habilidades: ERUDITAS, equipo: ['Daga', 'Bolsa de componentes', 'Manual de técnicas', 'Paquete de explorador'] },
  'support-specialist': { orden: ['sab', 'con', 'des', 'int', 'car', 'fue'], habilidades: ERUDITAS, equipo: ['Daga', 'Bolsa de componentes', 'Manual de técnicas', 'Paquete de erudito'] },
  warrior: { orden: ['fue', 'con', 'des', 'sab', 'car', 'int'], habilidades: DE_COMBATE, equipo: ['Cota de malla', 'Espada larga', 'Escudo', 'Hacha de mano', 'Hacha de mano', 'Paquete de explorador de mazmorras'] },
  'heavenly-restriction': { orden: ['fue', 'des', 'con', 'sab', 'car', 'int'], aumentos: { fue: 2, des: 2, con: 2 }, habilidades: ['acrobacias', 'atletismo', 'perspicacia', 'intimidacion', 'percepcion', 'sigilo', 'supervivencia'], equipo: ['Espada larga', 'Daga', 'Jabalina (4)', 'Paquete de explorador'] },
};

// Aumentos por subraza. `mejores`: lo que suma cada una de las características más
// útiles de la clase, en orden; `resto`: lo que suman las demás.
export const RAZAS_HEROE_JJK = {
  'jujutsu-sorcerer': { raza: 'human', mejores: [4, 2], resto: 1 },
  superhuman: { raza: 'human', fisicas: true, habilidad: 'atletismo' },
  reincarnated: { raza: 'cursed-vessel', mejores: [2, 2], habilidadesLibres: 2 },
  'death-painting': { raza: 'cursed-vessel', em: 3, vidaPorNivel: 2 },
  softbody: { raza: 'cursed-corpse', mejores: [4] },
  'hard-shell': { raza: 'cursed-corpse', mejores: [4] },
  vengeful: { raza: 'cursed-spirit', mejores: [2, 1] },
  imaginary: { raza: 'cursed-spirit', mejores: [2, 1], habilidad: 'intimidacion' },
  disease: { raza: 'cursed-spirit', mejores: [2, 1] },
  'cursed-womb': { raza: 'cursed-spirit', mejores: [2, 1], vidaPorNivel: 1 },
};

export const HABILIDADES_TRASFONDO_JJK = {
  'clan-sorcerer': ['perspicacia', 'historia'],
  genius: ['arcanos', 'atletismo'],
  'hard-worker': ['atletismo', 'acrobacias'],
  freelance: ['percepcion', 'engano'],
  window: ['persuasion', 'investigacion'],
};

// Nombres propios de esta web, para los hechiceros al azar.
export const APELLIDOS_JJK = ['Amasawa', 'Fujimori', 'Hayasaka', 'Isobe', 'Kanzaki', 'Kurosu', 'Minase', 'Nagiri', 'Oboro', 'Shirakawa', 'Tachibana', 'Yukishiro'];
export const NOMBRES_JJK = ['Akane', 'Daigo', 'Emi', 'Haru', 'Jin', 'Kaede', 'Mio', 'Natsuki', 'Ren', 'Sora', 'Tomoe', 'Yuzuki'];

// Hechiceros de esta web, listos para jugar. `em`: su tirada de 4d6 de Energía Maldita.
export const HEROES_JJK = [
  { clave: 'daigo', nombre: 'Daigo Kanzaki', subraza: 'superhuman', clase: 'juggernaut', trasfondo: 'hard-worker', mentalidad: 'limit-breaker', tecnica: 'explosive-flesh', em: 13, habilidades: ['intimidacion', 'percepcion'], texto: 'Descargaba camiones en el puerto hasta que una maldición le rompió el brazo y él le rompió el resto. Come por tres.' },
  { clave: 'mio', nombre: 'Mio Shirakawa', subraza: 'jujutsu-sorcerer', clase: 'scout', trasfondo: 'freelance', mentalidad: 'rush', tecnica: 'teleportation', em: 14, habilidades: ['acrobacias', 'perspicacia'], texto: 'Llega antes que nadie y se va sin despedirse. Cobra por adelantado y siempre devuelve el cambio.' },
  { clave: 'ren', nombre: 'Ren Fujimori', subraza: 'reincarnated', clase: 'strategist', trasfondo: 'genius', mentalidad: 'reserved', tecnica: 'laplaces-demon', em: 14, habilidades: ['investigacion', 'historia'], habilidadesLibres: ['perspicacia', 'percepcion'], texto: 'Murió hace cuatro siglos en mitad de una partida de go. Lo primero que hizo al volver fue pedir el tablero.' },
  { clave: 'yuzuki', nombre: 'Yuzuki Amasawa', subraza: 'jujutsu-sorcerer', clase: 'shikigami-user', trasfondo: 'clan-sorcerer', mentalidad: 'earnest', tecnica: 'ten-shadows', em: 15, habilidades: ['arcanos', 'religion'], texto: 'Su familia esperaba un heredero serio. Sus sombras tienen nombres de postres y obedecen a la primera.' },
  { clave: 'tomoe', nombre: 'Tomoe Isobe', subraza: 'jujutsu-sorcerer', clase: 'support-specialist', trasfondo: 'window', mentalidad: 'professional', tecnica: 'new-shadow-style', em: 15, habilidades: ['medicina', 'perspicacia'], texto: 'Levanta la cortina, cuenta a los suyos y no se marcha hasta que salen todos. Lleva la lista en una libreta.' },
  { clave: 'jin', nombre: 'Jin Tachibana', subraza: 'jujutsu-sorcerer', clase: 'warrior', trasfondo: 'clan-sorcerer', mentalidad: 'honor', tecnica: 'dragon-vein', em: 13, habilidades: ['atletismo', 'intimidacion'], texto: 'Pule la espada de su abuela cada noche. Dice que es tradición; en realidad le ayuda a no pensar.' },
  { clave: 'akane', nombre: 'Akane Kurosu', subraza: 'superhuman', clase: 'heavenly-restriction', trasfondo: 'freelance', mentalidad: 'defiant', em: 0, habilidades: ['sigilo', 'acrobacias'], texto: 'Nació sin una gota de energía maldita. Las maldiciones no la notan llegar, y ese ha sido el último error de muchas.' },
  { clave: 'botan', nombre: 'Botan', subraza: 'hard-shell', clase: 'juggernaut', trasfondo: 'hard-worker', mentalidad: 'reliable', tecnica: 'puppet-manipulation', em: 12, habilidades: ['trato_con_animales', 'percepcion'], texto: 'Un muñeco de felpa de metro noventa que un titiritero dejó a medio coser. Se arregla solo y se le da bien el té.' },
];
