// De dónde sale cada criatura de la Bichopedia. `grupo` es la pestaña en la que va:
// oficial (colaboraciones publicadas), dnd (la de siempre), comunidad u otros mundos.
//   de: quién la publicó.  libro: dónde.  lista: página pública con todas las suyas.

const enBeyond = (fuente) => `https://www.dndbeyond.com/monsters?filter-partnered-content=t&filter-source=${fuente}&sort=cr`;

export const GRUPOS = [
  { clave: 'oficial', etiqueta: 'Colaboraciones' },
  { clave: 'dnd', etiqueta: 'D&D de siempre' },
  { clave: 'comunidad', etiqueta: 'Comunidad' },
  { clave: 'mundos', etiqueta: 'Otros mundos' },
];

export const COLABORACIONES = [
  { clave: 'minecraft', grupo: 'oficial', nombre: 'Minecraft', color: '#6cbf4b', icono: 'creeper-propio', de: 'Wizards of the Coast y Mojang, 2023', libro: 'Monstrous Compendium, volumen 3: Minecraft Creatures', texto: 'Cinco bichos cuadrados con ficha oficial. No construyas la taberna de madera.', lista: 'https://www.minecraft.net/content/dam/games/minecraft/software/Minecraft-Monstrous-Compendium-revised.pdf' },
  { clave: 'rick', grupo: 'oficial', nombre: 'Rick y Morty', color: '#6fd3e6', icono: 'pickle', de: 'Wizards of the Coast, 2019', libro: 'Dungeons & Dragons vs. Rick and Morty', texto: 'Las reglas son las de siempre. Lo que cambia es el pepinillo.', lista: enBeyond(54) },
  { clave: 'stranger', grupo: 'oficial', nombre: 'Stranger Things', color: '#f0413c', icono: 'carnivorous-plant', de: 'Wizards of the Coast y Netflix, 2019 y 2025', libro: 'Welcome to the Hellfire Club y Hunt for the Thessalhydra', texto: 'La campaña de Eddie, con lo que vive al otro lado de la pared.', lista: enBeyond(203) },
  { clave: 'warcraft', grupo: 'oficial', nombre: 'World of Warcraft', color: '#f2b134', icono: 'orc-head', de: 'Wizards of the Coast y Blizzard, 2026', libro: 'World of Warcraft Gameplay Expansion e Icecrown Citadel', texto: 'Azeroth entero. Aquí los jefes no reaparecen el miércoles.', lista: enBeyond(313) },
  { clave: 'magic', grupo: 'oficial', nombre: 'Magic', color: '#ee7a3a', icono: 'card-ace-spades', de: 'Wizards of the Coast, desde 2018', libro: 'Ravnica, Theros, Strixhaven, Eldraine y Lorwyn', texto: 'Las cartas de Magic, pero ahora muerden.', lista: enBeyond(124) },
  { clave: 'critical', grupo: 'oficial', nombre: 'Critical Role', color: '#3fc4b2', icono: 'dice-twenty-faces-twenty', de: 'Wizards of the Coast y Critical Role, 2020 y 2022', libro: 'Explorer’s Guide to Wildemount y Call of the Netherdeep', texto: 'Lo que Matt Mercer les echa a sus amigos. Imagina a sus enemigos.', lista: enBeyond(59) },
  { clave: 'acquisitions', grupo: 'oficial', nombre: 'Acquisitions Inc.', color: '#5b9bf5', icono: 'briefcase', de: 'Wizards of the Coast y Penny Arcade, 2019', libro: 'Acquisitions Incorporated', texto: 'Aventureros con tarjeta de visita. El monstruo de verdad es la franquicia.', lista: enBeyond(44) },
  { clave: 'ladrones', grupo: 'oficial', nombre: 'Honor entre ladrones', color: '#e5678a', icono: 'domino-mask', de: 'Wizards of the Coast y Paramount, 2023', libro: 'Thieves’ Gallery', texto: 'El reparto de la película, con ficha y todo. El plan ya fallará solo.', lista: enBeyond(104) },
  { clave: 'cthulhu', grupo: 'oficial', nombre: 'Mitos de Cthulhu', color: '#3aa17e', icono: 'octopus', de: 'Chaosium', libro: 'Cthulhu by Torchlight', texto: 'Aquí el que pierde puntos de cordura eres tú, máster.', lista: enBeyond(200) },
  { clave: 'pathfinder', grupo: 'oficial', nombre: 'Pathfinder', color: '#c9694b', icono: 'dungeon-gate', de: 'Paizo', libro: 'Abomination Vaults', texto: 'Los vecinos de enfrente vinieron de visita y se dejaron la puerta abierta.', lista: enBeyond(202) },
  { clave: 'drakkenheim', grupo: 'oficial', nombre: 'Drakkenheim', color: '#b377f0', icono: 'crystal-growth', de: 'Ghostfire Gaming y Dungeon Dudes', libro: 'Monsters of Drakkenheim', texto: 'Una ciudad, un meteorito y ningún plan de evacuación.', lista: enBeyond(196) },
  { clave: 'mcdm', grupo: 'oficial', nombre: 'Flee, Mortals!', color: '#b9c2cf', icono: 'run', de: 'MCDM, 2023', libro: 'Flee, Mortals!', texto: 'El título («¡Huid, mortales!») es también el mejor consejo.', lista: enBeyond(142) },
  { clave: 'dinosaurios', grupo: 'oficial', nombre: 'Dr. Dhrolin', color: '#a3b34a', icono: 'dinosaur-rex', de: 'Palaeogames', libro: 'Dr. Dhrolin’s Dictionary of Dinosaurs', texto: 'Dinosaurios revisados por paleontólogos. Muerden con rigor científico.', lista: enBeyond(230) },
  { clave: 'vampiro', grupo: 'oficial', nombre: 'Vampiro: La Mascarada', color: '#d1395b', icono: 'vampire-dracula', de: 'World of Darkness', libro: 'Bound by Blood', texto: 'Mucho terciopelo, mucho drama y ningún espejo.', lista: enBeyond(284) },
  { clave: 'lego', grupo: 'oficial', nombre: 'LEGO', color: '#ffd23e', icono: 'lego-propio', de: 'Wizards of the Coast y LEGO, 2024', libro: 'Red Dragon’s Tale: A LEGO Adventure', texto: 'Doble de daño si lo pisas descalzo de madrugada.', lista: 'https://forgottenrealms.fandom.com/wiki/Red_Dragon%27s_Tale:_A_Lego_Adventure' },
  { clave: 'souls', grupo: 'oficial', nombre: 'Dark Souls', color: '#cf9c62', icono: 'campfire', de: 'Steamforged Games', libro: 'Dark Souls: The Roleplaying Game y Tome of Strange Beings', texto: 'HAS MUERTO. Pero esta vez con dados.', orientativo: true, lista: 'https://steamforged.com/' },
  { clave: 'who', grupo: 'oficial', nombre: 'Doctor Who', color: '#4f7df0', icono: 'cabina-propio', de: 'Cubicle 7', libro: 'Doctors and Daleks', texto: 'Se gana hablando. O corriendo mucho por un pasillo.', orientativo: true, lista: 'https://cubicle7games.com/' },

  { clave: 'clasico', grupo: 'dnd', nombre: 'D&D de siempre', color: '#d9533f', icono: 'dragon-head', de: 'Wizards of the Coast', libro: 'Documento de referencia (SRD 5.1 y 5.2.1)', texto: 'Los que llevan cincuenta años arruinando excursiones.', lista: 'https://www.dndbeyond.com/srd' },

  { clave: 'kobold', grupo: 'comunidad', nombre: 'Kobold Press', color: '#ea9a4a', icono: 'goblin-head', de: 'Kobold Press, 2016 y 2018', libro: 'Tome of Beasts y Creature Codex', texto: 'La editorial independiente más querida del 5e. Hay un golem que es un barril.', lista: 'https://open5e.com/monsters' },
  { clave: 'leyendas', grupo: 'comunidad', nombre: 'Leyendas de mesa', color: '#f28fb8', icono: 'medieval-pavilion', de: 'La gente que juega', libro: 'Revistas, foros y mesas de medio mundo', texto: 'Nadie las publicó y todo el mundo las conoce.' },
  { clave: 'homenajes', grupo: 'comunidad', nombre: 'Homenajes de fans', color: '#58c7a9', icono: 'retro-controller', de: 'La comunidad', libro: 'Adaptaciones de fans de videojuegos y series', texto: 'Alguien tuvo que jugar con esto un martes. Gracias.' },
  { clave: 'propias', grupo: 'comunidad', nombre: 'De vuestra mesa', color: '#e8e0d2', icono: 'quill-ink', de: 'Vosotros', libro: 'Vuestro bestiario', texto: 'Las que habéis creado aquí. Las más peligrosas: nadie las ha probado.' },

  { clave: 'jujutsu', grupo: 'mundos', nombre: 'Jujutsu', color: '#8d74ff', icono: 'cursed-star', de: 'Creeps and Curses, de fans', libro: 'Compendio de maldiciones del modo Jujutsu', texto: 'Maldiciones de permiso. Desde que salieron, nadie duerme.' },
  { clave: 'tierramedia', grupo: 'mundos', nombre: 'Tierra Media', color: '#d8b25a', icono: 'evil-tower', de: 'Free League', libro: 'El Señor de los Anillos 5E', texto: 'No se entra andando sin más. Salir, menos aún.' },
];

export const COLABORACION = Object.fromEntries(COLABORACIONES.map((c) => [c.clave, c]));
