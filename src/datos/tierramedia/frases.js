// Las frases que acompañan a cada sección. Son propias: ninguna sale de los libros, de
// las películas ni del manual.
export const FRASES = {
  heroes: 'La gente corriente que sale de casa y ya no vuelve siendo la misma.',
  creador: 'Toda historia larga empieza con una puerta que se cierra a la espalda.',
  campanas: 'Nadie llega tan lejos solo. Ni siquiera quien jura que sí.',
  culturas: 'Seis pueblos, y seis maneras de encender el fuego cuando cae la noche.',
  vocaciones: 'No se elige por lo que uno sabe, sino por lo que no puede dejar de hacer.',
  virtudes: 'El valor llega tarde, casi siempre con miedo y nunca con prisa.',
  equipo: 'Una espada se hereda. Una buena capa se agradece cada noche.',
  adversarios: 'Duermen bajo la montaña, y tienen el sueño ligero.',
  tierras: 'Cada piedra del camino fue antes el umbral de alguien.',
  reglas: 'El camino no perdona, pero avisa.',
  guia: 'Pregunta en la posada antes de salir. Después ya no habrá a quién.',
};

// En la portada cambia de una visita a otra.
export const FRASES_PORTADA = [
  'Coge la capa. Lo demás ya se verá por el camino.',
  'Las canciones las escribe quien vuelve. Procura volver.',
  'Hay luces en la colina y alguien ha dejado la puerta abierta.',
  'Lo pequeño pasa por donde lo grande se queda atascado.',
  'La noche es larga, pero el pan aguanta y el fuego también.',
  'Si las águilas no vienen, tendremos que ir andando.',
  'Un anillo pesa más cuanto más cerca está la montaña.',
  'Quien vigila en silencio ha salvado más reinos que quien los gobierna.',
  'No todo lo que brilla en la mina se deja coger.',
  'Todavía queda té. Todavía queda esperanza.',
];

// Mientras se carga algo o no hay nada que enseñar.
export const FRASES_ESPERA = ['Encendiendo los faroles…', 'Ensillando los ponis…', 'Consultando el mapa…', 'Avisando a las almenaras…', 'Llamando a la puerta de piedra…'];

export const alAzar = (lista) => lista[Math.floor(Math.random() * lista.length)];
