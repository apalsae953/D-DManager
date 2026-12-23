// Lo que hace falta para montar un personaje de nivel 1 de principio a fin. Las
// cifras son las del SRD 5.1; por eso solo entran las subrazas y subclases que
// publica ese documento (las demás se crean con el asistente).

// Aumentos de cada raza; `deSubraza`: cuál de ellos lo da la subraza. `titulos`:
// apartados de `public/normas/2014/razas.json` de donde salen sus rasgos.
export const RAZAS_HEROE = {
  humano: { aumentos: { fue: 1, des: 1, con: 1, int: 1, sab: 1, car: 1 }, titulos: ['Atributos de los humanos'] },
  elfo: { subraza: 'Alto Elfo', aumentos: { des: 2, int: 1 }, deSubraza: 'int', habilidades: ['percepcion'], truco: 'Mago', titulos: ['Atributos de los elfos', 'Alto elfo'] },
  enano: { subraza: 'Enano de las Colinas', aumentos: { con: 2, sab: 1 }, deSubraza: 'sab', velocidad: 25, vidaPorNivel: 1, titulos: ['Atributos de los enanos', 'Enano de las colinas'] },
  mediano: { subraza: 'Piesligeros', aumentos: { des: 2, car: 1 }, deSubraza: 'car', velocidad: 25, titulos: ['Atributos de los medianos', 'Piesligeros'] },
  draconido: { aumentos: { fue: 2, car: 1 }, titulos: ['Atributos de los dracónidos'] },
  gnomo: { subraza: 'Gnomo de las Rocas', aumentos: { int: 2, con: 1 }, deSubraza: 'con', velocidad: 25, titulos: ['Atributos de los gnomos', 'Gnomo de las rocas'] },
  semielfo: { aumentos: { car: 2 }, aLibre: 2, habilidadesLibres: 2, titulos: ['Atributos de los semielfos'] },
  semiorco: { aumentos: { fue: 2, con: 1 }, habilidades: ['intimidacion'], titulos: ['Atributos de los semiorcos'] },
  tiefling: { aumentos: { car: 2, int: 1 }, conjuros: ['Taumaturgia'], titulos: ['Atributos de los tieflings'] },
};

// `orden`: de la característica más útil a la menos. `rasgos`: apartados de nivel 1
// del capítulo de la clase. `trucos` y `conjuros`: cuántos sabe a nivel 1.
export const CLASES_HEROE = {
  barbaro: { orden: ['fue', 'con', 'des', 'sab', 'car', 'int'], eligeHabilidades: 2, habilidades: ['atletismo', 'intimidacion', 'naturaleza', 'percepcion', 'supervivencia', 'trato_con_animales'], rasgos: ['Furia', 'Defensa sin Armadura'] },
  bardo: { orden: ['car', 'des', 'con', 'int', 'sab', 'fue'], eligeHabilidades: 3, habilidades: 'todas', rasgos: ['Inspiración Bárdica'], trucos: 2, conjuros: 4 },
  brujo: { orden: ['car', 'con', 'des', 'int', 'sab', 'fue'], eligeHabilidades: 2, habilidades: ['arcanos', 'engano', 'historia', 'intimidacion', 'investigacion', 'naturaleza', 'religion'], subclase: 'El Infernal', rasgos: ['Magia del Pacto', 'El Infernal', 'Bendición del Oscuro'], trucos: 2, conjuros: 2 },
  clerigo: { orden: ['sab', 'fue', 'con', 'car', 'int', 'des'], eligeHabilidades: 2, habilidades: ['historia', 'medicina', 'perspicacia', 'persuasion', 'religion'], subclase: 'Dominio de la Vida', rasgos: ['Dominio de la Vida', 'Competencia Adicional', 'Discípulo de la Vida'], trucos: 3, prepara: 'sab', siempre: ['Bendición', 'Curar Heridas'] },
  druida: { orden: ['sab', 'con', 'des', 'int', 'car', 'fue'], eligeHabilidades: 2, habilidades: ['arcanos', 'medicina', 'naturaleza', 'percepcion', 'perspicacia', 'religion', 'supervivencia', 'trato_con_animales'], rasgos: ['Druídico'], trucos: 2, prepara: 'sab' },
  explorador: { orden: ['des', 'sab', 'con', 'fue', 'int', 'car'], eligeHabilidades: 3, habilidades: ['atletismo', 'investigacion', 'naturaleza', 'percepcion', 'perspicacia', 'sigilo', 'supervivencia', 'trato_con_animales'], rasgos: ['Enemigo Predilecto', 'Explorador Nato'] },
  guerrero: { orden: ['fue', 'con', 'des', 'sab', 'car', 'int'], eligeHabilidades: 2, habilidades: ['acrobacias', 'atletismo', 'historia', 'intimidacion', 'percepcion', 'perspicacia', 'supervivencia', 'trato_con_animales'], rasgos: ['Duelo', 'Tomar Aliento'] },
  hechicero: { orden: ['car', 'con', 'des', 'int', 'sab', 'fue'], eligeHabilidades: 2, habilidades: ['arcanos', 'engano', 'intimidacion', 'perspicacia', 'persuasion', 'religion'], subclase: 'Linaje Dracónico', vidaPorNivel: 1, rasgos: ['Linaje Dracónico', 'Ancestro Dragón', 'Resistencia Dracónica'], trucos: 4, conjuros: 2 },
  mago: { orden: ['int', 'des', 'con', 'sab', 'car', 'fue'], eligeHabilidades: 2, habilidades: ['arcanos', 'historia', 'investigacion', 'medicina', 'perspicacia', 'religion'], rasgos: ['Libro de conjuros', 'Recuperación Arcana'], trucos: 3, conjuros: 6, prepara: 'int' },
  monje: { orden: ['des', 'sab', 'con', 'fue', 'int', 'car'], eligeHabilidades: 2, habilidades: ['acrobacias', 'atletismo', 'historia', 'perspicacia', 'religion', 'sigilo'], rasgos: ['Defensa sin Armadura', 'Artes Marciales'] },
  paladin: { orden: ['fue', 'car', 'con', 'sab', 'des', 'int'], eligeHabilidades: 2, habilidades: ['atletismo', 'intimidacion', 'medicina', 'perspicacia', 'persuasion', 'religion'], rasgos: ['Sentidos Divinos', 'Imponer las Manos'] },
  picaro: { orden: ['des', 'con', 'int', 'car', 'sab', 'fue'], eligeHabilidades: 4, pericias: 2, habilidades: ['acrobacias', 'atletismo', 'engano', 'interpretacion', 'intimidacion', 'investigacion', 'juego_de_manos', 'percepcion', 'perspicacia', 'persuasion', 'sigilo'], rasgos: ['Pericia', 'Ataque Furtivo', 'Jerga de Ladrones'] },
};

export const HABILIDADES_TRASFONDO = {
  Acólito: ['perspicacia', 'religion'],
  'Artesano Gremial': ['perspicacia', 'persuasion'],
  Artista: ['acrobacias', 'interpretacion'],
  Charlatán: ['engano', 'juego_de_manos'],
  Criminal: ['engano', 'sigilo'],
  Ermitaño: ['medicina', 'religion'],
  Forastero: ['atletismo', 'supervivencia'],
  'Héroe del Pueblo': ['supervivencia', 'trato_con_animales'],
  Marinero: ['atletismo', 'percepcion'],
  Noble: ['historia', 'persuasion'],
  Sabio: ['arcanos', 'historia'],
  Soldado: ['atletismo', 'intimidacion'],
  'Vagabundo Urbano': ['juego_de_manos', 'sigilo'],
};

// Nombres propios de esta web, para los personajes al azar.
export const NOMBRES_HEROE = {
  humano: [['Alba', 'Bruno', 'Casilda', 'Darío', 'Elvira', 'Fermín', 'Greta', 'Hugo', 'Inés', 'Lope', 'Marcela', 'Nuño'], ['Cantorrodado', 'del Soto', 'Ferrer', 'Malaespina', 'Rocafría', 'Tresríos', 'Valdenebro', 'Zarzal']],
  elfo: [['Aelith', 'Caelir', 'Eravel', 'Faelen', 'Ilveth', 'Lorien', 'Naevys', 'Sariel', 'Thalan', 'Vaeril'], ['Alborada', 'Flechamuda', 'Hojaplata', 'Lunanoche', 'Rocíoclaro', 'Vientoquieto']],
  enano: [['Balgrin', 'Dorna', 'Edrik', 'Grunna', 'Hilda', 'Korgan', 'Magnhild', 'Orsik', 'Torva', 'Ulfar'], ['Barbacobre', 'Martilloviejo', 'Piedraeterna', 'Runaprofunda', 'Yunquebello', 'Vetadorada']],
  mediano: [['Benito', 'Celia', 'Fermina', 'Lino', 'Merla', 'Nico', 'Pip', 'Rosamunda', 'Tobías', 'Wanda'], ['Buenahoja', 'Cascabel', 'Dedosligeros', 'Panceta', 'Trébol', 'Zarzamora']],
  draconido: [['Arjhan', 'Balasar', 'Drakka', 'Farideh', 'Harann', 'Kava', 'Rhogar', 'Sora', 'Surina', 'Torinn'], ['Albaescama', 'Alientoazul', 'Cuernobravo', 'Garraserena', 'Llamalarga', 'Solcobrizo']],
  gnomo: [['Bimpnot', 'Carlina', 'Dimble', 'Ellywick', 'Fizbin', 'Gimle', 'Nissa', 'Orla', 'Roondar', 'Zook'], ['Cienrelojes', 'Chispadulce', 'Engranaje', 'Lentegorda', 'Tornillo', 'Vaporín']],
  semielfo: [['Adriel', 'Beren', 'Corina', 'Elian', 'Iria', 'Kael', 'Lucián', 'Mirela', 'Talia', 'Yaron'], ['Dosmundos', 'Riomanso', 'Sendaclara', 'Vozdemiel', 'Aguamarina', 'Montesol']],
  semiorco: [['Brakka', 'Dench', 'Gell', 'Holg', 'Krusk', 'Myev', 'Ovak', 'Shautha', 'Thokk', 'Vola'], ['Colmillorroto', 'Huesoduro', 'Lomofuerte', 'Puñoalto', 'Rugetormentas', 'Trueno']],
  tiefling: [['Akmenos', 'Bryseis', 'Damaia', 'Ekemon', 'Kallista', 'Leucis', 'Nemeia', 'Orianna', 'Therai', 'Zahir'], ['Brasa', 'Cenizafina', 'Cuernonegro', 'Medialuz', 'Sombrarroja', 'Ascua']],
};

// Personajes de esta web, listos para jugar. `equipo`: qué opción se coge en cada
// elección de `EQUIPO_INICIAL` (por defecto, la primera).
export const HEROES = [
  { clave: 'brakka', nombre: 'Brakka Puñoalto', raza: 'semiorco', clase: 'barbaro', trasfondo: 'Forastero', alineamiento: 'Caótico Bueno', habilidades: ['percepcion', 'trato_con_animales'], texto: 'Bajó de las montañas buscando a la manada de lobos que crio. Es de risa fácil y de enfado más fácil todavía.' },
  { clave: 'elian', nombre: 'Elian Vozdemiel', raza: 'semielfo', clase: 'bardo', trasfondo: 'Artista', alineamiento: 'Caótico Neutral', habilidades: ['persuasion', 'engano', 'perspicacia'], habilidadesLibres: ['percepcion', 'historia'], trucos: ['Burla Dañina', 'Luces danzantes'], conjuros: ['Curar Heridas', 'Heroísmo', 'Hechizar Persona', 'Ola atronadora'], texto: 'Cobra por cantar hazañas ajenas y ya va siendo hora de que alguien cante las suyas.' },
  { clave: 'zahir', nombre: 'Zahir Brasa', raza: 'tiefling', clase: 'brujo', trasfondo: 'Charlatán', alineamiento: 'Neutral', habilidades: ['arcanos', 'investigacion'], trucos: ['Descarga Sobrenatural', 'Ilusión menor'], conjuros: ['Reprensión Infernal', 'Hechizar Persona'], texto: 'Firmó un pacto sin leer la letra pequeña. Lleva tres años buscando una cláusula para librarse.' },
  { clave: 'dorna', nombre: 'Dorna Yunquebello', raza: 'enano', clase: 'clerigo', trasfondo: 'Acólito', alineamiento: 'Legal Bueno', equipo: [0, 2, 0, 0], habilidades: ['medicina', 'persuasion'], trucos: ['Llama Sagrada', 'Guía', 'Taumaturgia'], conjuros: ['Palabra de Curación', 'Saeta guía', 'Escudo de fe', 'Santuario'], texto: 'Cura primero y regaña después. En su templo la echaban de menos hasta los que discutían con ella.' },
  { clave: 'rosamunda', nombre: 'Rosamunda Trébol', raza: 'mediano', clase: 'druida', trasfondo: 'Ermitaño', alineamiento: 'Neutral Bueno', habilidades: ['naturaleza', 'percepcion'], trucos: ['Crear Llama', 'Bordón mágico'], conjuros: ['Enmarañar', 'Palabra de Curación', 'Buenas bayas'], texto: 'Vivió diez años sola en un bosque que habla. El bosque le ha pedido que salga a averiguar quién lo está quemando.' },
  { clave: 'bruno', nombre: 'Bruno Zarzal', raza: 'humano', clase: 'explorador', trasfondo: 'Héroe del Pueblo', alineamiento: 'Neutral Bueno', habilidades: ['sigilo', 'percepcion', 'atletismo'], texto: 'Guio a todo su pueblo por el pantano la noche de la crecida. Desde entonces le piden ayuda para cualquier cosa.' },
  { clave: 'greta', nombre: 'Greta Cantorrodado', raza: 'humano', clase: 'guerrero', trasfondo: 'Soldado', alineamiento: 'Legal Neutral', habilidades: ['percepcion', 'perspicacia'], texto: 'Quince años de escudo en primera fila. Se retiró con una pensión que nunca llegó y piensa ir a preguntar por ella.' },
  { clave: 'casilda', nombre: 'Casilda Ferrer', raza: 'humano', clase: 'hechicero', trasfondo: 'Noble', alineamiento: 'Caótico Bueno', habilidades: ['engano', 'perspicacia'], trucos: ['Dardo Ígneo', 'Luz', 'Mano de Mago', 'Prestidigitación'], conjuros: ['Manos Ardientes', 'Escudo'], texto: 'La primera vez que estornudó en un banquete ardieron las cortinas. Su familia prefiere que viaje.' },
  { clave: 'fizbin', nombre: 'Fizbin Cienrelojes', raza: 'gnomo', clase: 'mago', trasfondo: 'Sabio', alineamiento: 'Neutral Bueno', habilidades: ['investigacion', 'perspicacia'], trucos: ['Dardo Ígneo', 'Mano de Mago', 'Ilusión menor'], conjuros: ['Proyectil Mágico', 'Armadura de mago', 'Escudo', 'Sueño', 'Detectar Magia', 'Conjurar Familiar'], texto: 'Tiene un cuaderno con mil preguntas y va por la cuarenta y dos. Todas las respuestas han explotado un poco.' },
  { clave: 'sariel', nombre: 'Sariel Vientoquieto', raza: 'elfo', clase: 'monje', trasfondo: 'Vagabundo Urbano', alineamiento: 'Legal Neutral', habilidades: ['acrobacias', 'perspicacia'], trucos: ['Luz'], texto: 'Aprendió a pelear en los tejados y a parar en el monasterio. Lo segundo le costó bastante más.' },
  { clave: 'rhogar', nombre: 'Rhogar Albaescama', raza: 'draconido', clase: 'paladin', trasfondo: 'Marinero', alineamiento: 'Legal Bueno', habilidades: ['persuasion', 'medicina'], texto: 'Sobrevivió a un naufragio agarrado a un mástil y a una promesa. Todavía no la ha cumplido.' },
  { clave: 'pip', nombre: 'Pip Dedosligeros', raza: 'mediano', clase: 'picaro', trasfondo: 'Criminal', alineamiento: 'Caótico Neutral', habilidades: ['acrobacias', 'juego_de_manos', 'percepcion', 'investigacion'], pericias: ['sigilo', 'juego_de_manos'], texto: 'Jura que ese anillo ya estaba en su bolsillo. Tiene buen corazón y muy mala fama.' },
];
