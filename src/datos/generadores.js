// Piezas para los generadores de quien dirige: nombres y personajes no jugadores. Todo
// inventado para esta web. [palabra, género] y [masculino, femenino] para que cuadre.

export const TIPOS_NOMBRE = {
  dnd: [['personaje', 'Personaje'], ['ciudad', 'Ciudad o pueblo'], ['taberna', 'Taberna'], ['reino', 'Reino'], ['objeto', 'Objeto'], ['grupo', 'Gremio o banda']],
  jujutsu: [['personaje', 'Persona'], ['maldicion', 'Maldición'], ['lugar', 'Lugar'], ['local', 'Bar o local'], ['objeto', 'Herramienta maldita'], ['grupo', 'Grupo']],
  tierramedia: [['personaje', 'Personaje'], ['ciudad', 'Pueblo'], ['taberna', 'Posada'], ['lugar', 'Ruina'], ['objeto', 'Reliquia'], ['grupo', 'Compañía']],
};

export const CIUDADES = {
  inicio: ['Alta', 'Valde', 'Fuen', 'Torre', 'Monte', 'Peña', 'Casa', 'Piedra', 'Campo', 'Agua', 'Roca', 'Villa'],
  fin: ['mora', 'sombra', 'rrubia', 'lunas', 'cuervos', 'robles', 'plata', 'niebla', 'lobos', 'espinas', 'ceniza', 'luz', 'reyes', 'miel', 'hondura'],
  sueltas: ['Puerto', 'Vado', 'Cruce', 'Mercado', 'Refugio', 'Paso', 'Faro', 'Molino'],
  de: ['del Ahogado', 'de los Tres Hermanos', 'del Último Rey', 'de la Sal', 'del Trueno', 'de Santa Brasa', 'del Buhonero', 'de las Campanas', 'del Gigante', 'de la Tregua'],
};
export const TABERNAS = {
  quien: [['Ciervo', 0], ['Dragón', 0], ['Sirena', 1], ['Grifo', 0], ['Gallo', 0], ['Bruja', 1], ['Oso', 0], ['Yegua', 1], ['Rana', 1], ['Barril', 0], ['Luna', 1], ['Caldero', 0], ['Reina', 1], ['Mula', 1], ['Trol', 0]],
  como: [['Tuerto', 'Tuerta'], ['Dormido', 'Dormida'], ['Sediento', 'Sedienta'], ['Cojo', 'Coja'], ['Dorado', 'Dorada'], ['Feliz', 'Feliz'], ['Ahorcado', 'Ahorcada'], ['Coronado', 'Coronada'], ['Empapado', 'Empapada'], ['Sin Cabeza', 'Sin Cabeza'], ['Descalzo', 'Descalza'], ['Mentiroso', 'Mentirosa']],
};
export const REINOS = ['Reino', 'Ducado', 'Marca', 'Principado', 'Imperio', 'Liga', 'Condado', 'Trono'];
export const RAICES_REINO = ['Altamar', 'Bernia', 'Caldor', 'Estrenza', 'Galdría', 'Ivaria', 'Lormonte', 'Mirval', 'Nordalia', 'Orestia', 'Sarvina', 'Tarnovia', 'Ursalia', 'Valdoria', 'Zafrán'];
export const OBJETOS_DND = {
  cosa: ['Espada', 'Capa', 'Lámpara', 'Llave', 'Corona', 'Daga', 'Máscara', 'Campana', 'Anillo', 'Escudo', 'Copa', 'Libro', 'Espejo', 'Brújula'],
  de: ['de la Marea Negra', 'del Rey sin Nombre', 'de Ceniza', 'de los Mil Pasos', 'del Invierno', 'de la Última Vela', 'del Cuervo', 'de Raíces Vivas', 'de la Medianoche', 'del Juramento Roto', 'de los Ahogados', 'del Sol Dormido'],
};
export const GRUPOS_DND = {
  que: [['Hermandad', 1], ['Gremio', 0], ['Compañía', 1], ['Círculo', 0], ['Orden', 1], ['Consejo', 0], ['Banda', 1]],
  de: ['de la Llave Torcida', 'del Cuervo Blanco', 'de los Nudos', 'de la Sal', 'del Alba Tardía', 'de los Sin Sombra', 'del Clavo Rojo', 'de la Mano Abierta', 'de los Relojeros', 'del Pozo'],
};

export const LUGARES_JJK = {
  inicio: ['Kuro', 'Shira', 'Haya', 'Mina', 'Oku', 'Naga', 'Ishi', 'Yuki', 'Tama', 'Asa', 'Fuka', 'Hino'],
  fin: ['zaka', 'hama', 'machi', 'kawa', 'mori', 'dani', 'saki', 'numa', 'hara', 'bashi'],
  que: ['Estación de', 'Instituto', 'Hospital de', 'Santuario de', 'Galerías', 'Túnel de', 'Embalse de', 'Bloque 7 de', 'Piscina municipal de', 'Parque de'],
};
export const MALDICIONES_JJK = {
  quien: ['La que', 'El que', 'Lo que', 'Quien'],
  hace: ['cuenta escalones', 'espera en el último vagón', 'contesta al telefonillo', 'duerme en el armario', 'llora en los ascensores', 'copia los apuntes', 'apaga las farolas', 'come nombres', 'no cabe en el espejo', 'llega tarde a todo', 'cose sonrisas', 'respira detrás del cartel'],
  parte: ['Boca', 'Madre', 'Mano', 'Hermano', 'Risa', 'Enjambre', 'Vecino', 'Diente'],
  de: ['de andén', 'de agua estancada', 'de papel mojado', 'del cuarto sin ventana', 'de las 3:33', 'de hojalata', 'del recreo', 'de la obra parada'],
};
export const LOCALES_JJK = {
  que: ['Izakaya', 'Bar', 'Cafetería', 'Karaoke', 'Ramen', 'Recreativos', 'Lavandería'],
  nombre: ['La Farola', 'Tres Gatos', 'Medianoche y Cuarto', 'El Último Tren', 'Lluvia Fina', 'Puerta Azul', 'Señor Pulpo', 'Dos Monedas', 'La Tía Sachi', 'Segundo Piso', 'Marea Baja'],
};
export const OBJETOS_JJK = {
  cosa: ['Tijeras', 'Cuerda', 'Katana', 'Paraguas', 'Cuchillo', 'Cadena', 'Abanico', 'Lanza', 'Clavos', 'Máscara', 'Linterna', 'Silbato'],
  de: ['del andén 4', 'de nueve nudos', 'del monje sin voz', 'de medio luto', 'que recuerda', 'de sal negra', 'del zorro ciego', 'de la casa vacía', 'de una sola sombra', 'del aprendiz'],
};
export const GRUPOS_JJK = {
  que: [['Oficina', 1], ['Familia', 1], ['Culto', 0], ['Sociedad', 1], ['Comité', 0], ['Rama', 1]],
  de: ['de la Cortina Rota', 'del Segundo Sol', 'de los Dedos Contados', 'de la Mala Hora', 'del Nudo Rojo', 'de Asuntos Nocturnos', 'del Cuarto Vacío', 'de la Sal'],
};

// Un personaje no jugador sale de juntar una de cada.
export const PNJ_DND = {
  papel: ['Tabernera', 'Capitán de la guardia', 'Herborista', 'Recaudador', 'Bardo caído en desgracia', 'Sepulturera', 'Mercader de mapas', 'Sacerdote rural', 'Cazadora de recompensas', 'Noble arruinado', 'Aprendiz de magia', 'Contrabandista', 'Jueza itinerante', 'Domador de grifos'],
  aspecto: ['Le falta una oreja y la busca de reojo.', 'Ropa cara, zapatos rotos.', 'Huele a humo y a lavanda.', 'Tatuajes que no recuerda haberse hecho.', 'Sonríe solo con la mitad de la cara.', 'Lleva siempre un guante, uno solo.', 'Muy alto, siempre encorvado.', 'Una trenza hasta la cintura llena de anillos.', 'Manos de quien ha trabajado la tierra.', 'Un ojo de cada color y ninguno te mira.', 'Lleva luto por alguien que sigue vivo.', 'Cicatriz nueva, mal cosida.'],
  personalidad: ['Contesta a las preguntas con otra pregunta.', 'Amable con los desconocidos, cruel con los suyos.', 'No soporta el silencio.', 'Lo apunta todo.', 'Presume de lo que no sabe hacer.', 'Habla en voz muy baja, para que te acerques.', 'Se ríe antes de mentir.', 'Generosidad sin límite con el dinero ajeno.', 'Pide perdón por todo menos por lo importante.', 'Tiene miedo a los perros y lo disimula mal.', 'Trata a todo el mundo como si fuera de la familia.', 'Nunca se sienta de espaldas a una puerta.'],
  historia: ['Fue aventurero y volvió sin su grupo.', 'Heredó un oficio que odia.', 'Compró su libertad y todavía la paga.', 'Se crio en un templo que ya no existe.', 'Declaró en un juicio y tuvo que cambiar de nombre.', 'Sobrevivió a la misma peste que se llevó a su pueblo.', 'Ganó esta casa a las cartas.', 'Sirvió a un rey que hoy está prohibido nombrar.', 'Tuvo un hermano gemelo.', 'Lleva diez años esperando una carta.'],
  objetivos: ['Que le devuelvan lo que le robaron.', 'Salir de la ciudad antes de la luna nueva.', 'Casar bien a su sobrina.', 'Comprar el silencio de alguien.', 'Encontrar una tumba.', 'Que nadie abra el sótano.', 'Recuperar su título.', 'Pagar una deuda en tres días.', 'Demostrar que tenía razón.', 'Morirse en paz, y no le dejan.'],
  secreto: ['Trabaja para la facción contraria.', 'No es quien dice: el de verdad murió hace un año.', 'Sabe dónde está lo que buscáis y no lo dirá gratis.', 'Hizo un trato con algo que vive bajo el puente.', 'Vendió a un amigo y nadie lo sabe.', 'Es de sangre noble.', 'Cada noche olvida el día entero.', 'La maldición del pueblo empezó con su familia.', 'Se ha gastado el dinero de la recompensa.', 'Está enamorado de vuestro enemigo.'],
};
export const PNJ_JUJUTSU = {
  papel: ['Ventana de la escuela', 'Hechicera por libre', 'Conserje de instituto', 'Asistente que levanta cortinas', 'Médico de urgencias', 'Heredera de una familia menor', 'Vendedor de talismanes', 'Taxista nocturno', 'Policía que ve de más', 'Sacerdotisa de barrio', 'Alumno expulsado', 'Usuario de maldiciones retirado'],
  aspecto: ['Ojeras de tres noches y café en la mano.', 'Uniforme impecable, uñas mordidas.', 'Gafas de sol a cualquier hora.', 'Vendas en los dedos que cambia de sitio.', 'Chubasquero amarillo aunque no llueva.', 'Pelo teñido con la raíz de hace meses.', 'Un paraguas del que no se separa.', 'Traje barato, zapatos carísimos.', 'Siempre lleva auriculares, sin música.', 'Le tiembla la mano izquierda.', 'Un amuleto distinto cada día.'],
  personalidad: ['Contesta tarde a los mensajes y pronto a las balas.', 'Bromea cuando algo va muy mal.', 'No dice nunca «hasta luego».', 'Se aprende el nombre de todas las víctimas.', 'Prefiere pagar a deber un favor.', 'Obedece y luego pregunta.', 'Desconfía de quien no tiene miedo.', 'Come a todas horas.', 'Colecciona excusas ajenas.', 'Habla con las maldiciones pequeñas como si fueran gatos.'],
  historia: ['Vio su primera maldición en un ascensor.', 'Suspendió el ascenso a grado 2 tres veces.', 'Su familia guarda un objeto que no debería tener.', 'Fue la única persona que salió de aquel edificio.', 'Dejó la escuela a mitad de curso.', 'Perdió la técnica en un voto mal hecho.', 'Trabajó para el bando contrario, y volvió.', 'Nació sin energía maldita y aun así se quedó.', 'Le salvó la vida alguien a quien hoy buscan.'],
  objetivos: ['Romper un voto sin morir.', 'Que su hermano pequeño no vea nada nunca.', 'Encontrar quién falseó un informe.', 'Ahorrar para desaparecer.', 'Devolver un objeto maldito a su sitio.', 'Llegar a grado 1 antes que su rival.', 'Vengar a una clase entera.', 'Que la escuela reconozca lo que pasó.', 'Dormir una noche de un tirón.'],
  secreto: ['Avisa a alguien de cada misión.', 'Su técnica no es la que figura en el expediente.', 'Tiene una maldición en casa y le pone nombre.', 'Está pagando un voto con años de vida.', 'Sabe quién fue y ha decidido callar.', 'Murió hace tiempo: esto es otra cosa.', 'Escondió un objeto de grado especial.', 'Falsificó su grado.', 'Oye a la maldición que exorcizó.'],
};
