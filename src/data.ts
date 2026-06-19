export interface AffirmativeNegativeExercise {
  id: number;
  type: 'fill-in' | 'multiple-choice';
  sentence: string; // e.g. "She ___ reading a book."
  translation: string; // e.g. "Ella está leyendo un libro."
  options: string[]; // e.g. ["am", "is", "are"]
  correctAnswer: string;
  explanation: string;
}

export interface ShadowingExercise {
  id: number;
  text: string;
  translation: string;
  focus: string; // e.g. "Pronunciación de 'running' con 'ng' suave"
}

export interface ReverseQuestionExercise {
  id: number;
  answer: string; // e.g. "Yes, she is sleeping."
  translation: string; // "Sí, ella está durmiendo."
  correctQuestion: string; // "Is she sleeping?"
  scrambledWords: string[]; // ["Is", "she", "sleeping", "?"]
  explanation: string; // Grammatical inversion explanation
}

export const affirmativeNegativeExercises: AffirmativeNegativeExercise[] = [
  {
    id: 1,
    type: 'multiple-choice',
    sentence: "I ______ learning English today.",
    translation: "Yo estoy aprendiendo inglés hoy.",
    options: ["am", "is", "are"],
    correctAnswer: "am",
    explanation: "Con el pronombre 'I' (yo), siempre se utiliza la forma del verbo to be 'am'."
  },
  {
    id: 2,
    type: 'multiple-choice',
    sentence: "She ______ eating an apple right now.",
    translation: "Ella está comiendo una manzana en este momento.",
    options: ["am", "is", "are"],
    correctAnswer: "is",
    explanation: "Para la tercera persona singular 'She' (ella), el verbo to be correspondiente es 'is'."
  },
  {
    id: 3,
    type: 'multiple-choice',
    sentence: "They ______ not playing soccer in the park.",
    translation: "Ellos no están jugando fútbol en el parque.",
    options: ["am", "is", "are"],
    correctAnswer: "are",
    explanation: "Con el pronombre plural 'They' (ellos), usamos 'are'. Aquí es una oración negativa."
  },
  {
    id: 4,
    type: 'multiple-choice',
    sentence: "We ______ studying for the exam together.",
    translation: "Nosotros estamos estudiando para el examen juntos.",
    options: ["am", "is", "are"],
    correctAnswer: "are",
    explanation: "Usamos 'are' para el pronombre cooperativo 'We' (nosotros) en presente continuo."
  },
  {
    id: 5,
    type: 'multiple-choice',
    sentence: "You ______ doing a great job!",
    translation: "¡Tú estás haciendo un excelente trabajo!",
    options: ["am", "is", "are"],
    correctAnswer: "are",
    explanation: "El pronombre 'You' (tú/ustedes) siempre se conjuga con 'are', sea singular o plural."
  },
  {
    id: 6,
    type: 'multiple-choice',
    sentence: "He ______ walking his dog in the morning.",
    translation: "Él está paseando a su perro por la mañana.",
    options: ["am", "is", "are"],
    correctAnswer: "is",
    explanation: "Para la tercera persona del singular 'He' (él), el verbo to be correspondiente es 'is'."
  },
  {
    id: 7,
    type: 'multiple-choice',
    sentence: "It ______ raining on the streets.",
    translation: "Está lloviendo en las calles.",
    options: ["am", "is", "are"],
    correctAnswer: "is",
    explanation: "El pronombre neutro 'It' (para clima/objetos) utiliza la conjugación 'is'."
  },
  {
    id: 8,
    type: 'multiple-choice',
    sentence: "I ______ not working on Saturday.",
    translation: "Yo no estoy trabajando el sábado.",
    options: ["am", "is", "are"],
    correctAnswer: "am",
    explanation: "Con 'I', se usa 'am' seguido de la partícula de negación 'not' para el presente continuo negativo."
  },
  {
    id: 9,
    type: 'multiple-choice',
    sentence: "You ______ not listening to the teacher.",
    translation: "Tú no estás escuchando al profesor.",
    options: ["am", "is", "are"],
    correctAnswer: "are",
    explanation: "La forma negativa para 'You' es 'are not' para indicar una acción que no ocurre."
  },
  {
    id: 10,
    type: 'multiple-choice',
    sentence: "He ______ not cooking dinner today.",
    translation: "Él no está cocinando la cena hoy.",
    options: ["am", "is", "are"],
    correctAnswer: "is",
    explanation: "La negación de la tercera persona 'He' se forma usando 'is not' (o 'isn't')."
  },
  {
    id: 11,
    type: 'multiple-choice',
    sentence: "The cat ______ sleeping on the warm sofa.",
    translation: "El gato está durmiendo en el sofá cálido.",
    options: ["am", "is", "are"],
    correctAnswer: "is",
    explanation: "'The cat' (el gato) equivale al pronombre de tercera persona 'it', por lo tanto utiliza 'is'."
  },
  {
    id: 12,
    type: 'multiple-choice',
    sentence: "My parents ______ watching a new movie.",
    translation: "Mis padres están viendo una película nueva.",
    options: ["am", "is", "are"],
    correctAnswer: "are",
    explanation: "'My parents' (mis padres) es plural, equivalente a 'they' (ellos), por lo que usamos 'are'."
  },
  {
    id: 13,
    type: 'multiple-choice',
    sentence: "John ______ cooking a delicious pasta.",
    translation: "John está cocinando una pasta deliciosa.",
    options: ["am", "is", "are"],
    correctAnswer: "is",
    explanation: "'John' es tercera persona masculina singular (He), por lo que requiere el verbo 'is'."
  },
  {
    id: 14,
    type: 'multiple-choice',
    sentence: "Mary and I ______ drinking sweet juice.",
    translation: "Mary y yo estamos bebiendo jugo dulce.",
    options: ["am", "is", "are"],
    correctAnswer: "are",
    explanation: "'Mary and I' equivale a 'We' (nosotros), por lo que debemos emplear 'are'."
  },
  {
    id: 15,
    type: 'multiple-choice',
    sentence: "The children ______ playing outside.",
    translation: "Los niños están jugando afuera.",
    options: ["am", "is", "are"],
    correctAnswer: "are",
    explanation: "'Children' es el plural de 'child', por lo que equivale a 'they' y requiere 'are'."
  },
  {
    id: 16,
    type: 'multiple-choice',
    sentence: "I ______ feeling very happy today.",
    translation: "Me estoy sintiendo muy feliz hoy.",
    options: ["am", "is", "are"],
    correctAnswer: "am",
    explanation: "Con 'I' siempre se utiliza 'am' para describir estados de ánimo en el presente."
  },
  {
    id: 17,
    type: 'multiple-choice',
    sentence: "The train ______ coming to the station.",
    translation: "El tren está viniendo a la estación.",
    options: ["am", "is", "are"],
    correctAnswer: "is",
    explanation: "'The train' es un objeto neutro singular (It), por lo que se utiliza 'is'."
  },
  {
    id: 18,
    type: 'multiple-choice',
    sentence: "You and your brother ______ swimming well.",
    translation: "Tú y tu hermano están nadando bien.",
    options: ["am", "is", "are"],
    correctAnswer: "are",
    explanation: "'You and your brother' es segunda persona del plural (ustedes / you), por lo que se usa 'are'."
  },
  {
    id: 19,
    type: 'multiple-choice',
    sentence: "She ______ not writing a letter now.",
    translation: "Ella no está escribiendo una carta ahora.",
    options: ["am", "is", "are"],
    correctAnswer: "is",
    explanation: "Para negar en tercera persona singular usamos 'is not' o la contracción 'isn't'."
  },
  {
    id: 20,
    type: 'multiple-choice',
    sentence: "We ______ not living in London.",
    translation: "Nosotros no estamos viviendo en Londres.",
    options: ["am", "is", "are"],
    correctAnswer: "are",
    explanation: "La negación para la primera persona del plural (We) requiere 'are' más 'not'."
  },
  {
    id: 21,
    type: 'multiple-choice',
    sentence: "It ______ freezing cold today.",
    translation: "Está extremadamente frío hoy.",
    options: ["am", "is", "are"],
    correctAnswer: "is",
    explanation: "Usamos el verbo 'to be' en forma 'is' para referirnos a estados meteorológicos con 'it'."
  },
  {
    id: 22,
    type: 'multiple-choice',
    sentence: "I ______ a student of this school.",
    translation: "Yo soy un estudiante de esta escuela.",
    options: ["am", "is", "are"],
    correctAnswer: "am",
    explanation: "Para estados permanentes o identidades con 'I' usamos el presente del verbo to be: 'am'."
  },
  {
    id: 23,
    type: 'multiple-choice',
    sentence: "These books ______ very interesting.",
    translation: "Estos libros son muy interesantes.",
    options: ["am", "is", "are"],
    correctAnswer: "are",
    explanation: "'These books' es un sujeto plural (ellos/they), por lo que corresponde 'are'."
  },
  {
    id: 24,
    type: 'multiple-choice',
    sentence: "The sky ______ clear tonight.",
    translation: "El cielo está despejado esta noche.",
    options: ["am", "is", "are"],
    correctAnswer: "is",
    explanation: "'The sky' es singular neutro (It), de modo que se conjuga con 'is'."
  },
  {
    id: 25,
    type: 'multiple-choice',
    sentence: "I ______ not tired after the class.",
    translation: "Yo no estoy cansado después de la clase.",
    options: ["am", "is", "are"],
    correctAnswer: "am",
    explanation: "La negación simple de identidad o estado con 'I' usa 'am not'."
  },
  {
    id: 26,
    type: 'multiple-choice',
    sentence: "We ______ friends for a long time.",
    translation: "Nosotros somos amigos desde hace mucho tiempo.",
    options: ["am", "is", "are"],
    correctAnswer: "are",
    explanation: "'We' (nosotros) se asocia con el verbo to be 'are' para expresar relaciones de amistad."
  },
  {
    id: 27,
    type: 'multiple-choice',
    sentence: "She ______ a talented singer.",
    translation: "Ella es una cantante talentosa.",
    options: ["am", "is", "are"],
    correctAnswer: "is",
    explanation: "Describimos características de una persona singular usando 'is' con el pronombre 'She'."
  },
  {
    id: 28,
    type: 'multiple-choice',
    sentence: "They ______ in the classroom now.",
    translation: "Ellos están en el salón de clases ahora.",
    options: ["am", "is", "are"],
    correctAnswer: "are",
    explanation: "Para localizaciones físicas con el pronombre 'They', el verbo requerido es 'are'."
  },
  {
    id: 29,
    type: 'multiple-choice',
    sentence: "My computer ______ running very fast.",
    translation: "Mi computadora está funcionando muy rápido.",
    options: ["am", "is", "are"],
    correctAnswer: "is",
    explanation: "'My computer' es equivalente a 'It', por lo que el presente continuo de la máquina usa 'is'."
  },
  {
    id: 30,
    type: 'multiple-choice',
    sentence: "The birds ______ singing in the tree.",
    translation: "Los pájaros están cantando en el árbol.",
    options: ["am", "is", "are"],
    correctAnswer: "are",
    explanation: "'The birds' (los pájaros) es un plural, por lo que equivale a 'They' y se conjuga con 'are'."
  },
  {
    id: 31,
    type: 'multiple-choice',
    sentence: "Jane ______ studying engineering.",
    translation: "Jane está estudiando ingeniería.",
    options: ["am", "is", "are"],
    correctAnswer: "is",
    explanation: "Jane (She) es una tercera persona del singular, empleamos 'is' + verbo con -ing."
  },
  {
    id: 32,
    type: 'multiple-choice',
    sentence: "You ______ not driving the car safely.",
    translation: "Tú no estás conduciendo el carro con seguridad.",
    options: ["am", "is", "are"],
    correctAnswer: "are",
    explanation: "Para el pronombre singular o plural 'You', la forma negativa siempre es 'are not'."
  },
  {
    id: 33,
    type: 'multiple-choice',
    sentence: "My friend ______ not feeling well.",
    translation: "Mi amigo no se está sintiendo bien.",
    options: ["am", "is", "are"],
    correctAnswer: "is",
    explanation: "'My friend' es singular (él o ella), por lo que su negación usa 'is not'."
  },
  {
    id: 34,
    type: 'multiple-choice',
    sentence: "We ______ watching the sunset.",
    translation: "Nosotros estamos viendo el atardecer.",
    options: ["am", "is", "are"],
    correctAnswer: "are",
    explanation: "Para acciones colectivas en desarrollo con 'We', empleamos 'are' en presente continuo."
  },
  {
    id: 35,
    type: 'multiple-choice',
    sentence: "The coffee ______ very hot.",
    translation: "El café está muy caliente.",
    options: ["am", "is", "are"],
    correctAnswer: "is",
    explanation: "'The coffee' representa un objeto singular incontable (It), por lo cual usamos 'is'."
  },
  {
    id: 36,
    type: 'multiple-choice',
    sentence: "I ______ preparing dinner in the kitchen.",
    translation: "Yo estoy preparando la cena en la cocina.",
    options: ["am", "is", "are"],
    correctAnswer: "am",
    explanation: "Con el pronombre de primera persona 'I', la construcción continua es 'am preparing'."
  },
  {
    id: 37,
    type: 'multiple-choice',
    sentence: "They ______ having breakfast right now.",
    translation: "Ellos están desayunando justo ahora.",
    options: ["am", "is", "are"],
    correctAnswer: "are",
    explanation: "La acción continua para 'They' requiere la conjugación 'are' seguida del gerundio."
  },
  {
    id: 38,
    type: 'multiple-choice',
    sentence: "You ______ my best friend.",
    translation: "Tú eres mi mejor amigo.",
    options: ["am", "is", "are"],
    correctAnswer: "are",
    explanation: "Relación de identidad con 'You' (singular) requiere la forma 'are' del verbo to be."
  },
  {
    id: 39,
    type: 'multiple-choice',
    sentence: "He ______ not sitting on the chair.",
    translation: "Él no está sentado en la silla.",
    options: ["am", "is", "are"],
    correctAnswer: "is",
    explanation: "Para indicar negación de una acción física en tercera persona usamos 'is not'."
  },
  {
    id: 40,
    type: 'multiple-choice',
    sentence: "The dog ______ playing with the red ball.",
    translation: "El perro está jugando con la pelota roja.",
    options: ["am", "is", "are"],
    correctAnswer: "is",
    explanation: "'The dog' (el perro) es singular (It), por lo que se construye con 'is'."
  },
  {
    id: 41,
    type: 'multiple-choice',
    sentence: "We ______ learning a lot in this class.",
    translation: "Nosotros estamos aprendiendo mucho en esta clase.",
    options: ["am", "is", "are"],
    correctAnswer: "are",
    explanation: "Usamos el auxiliar para plurales 'are' junto con 'learning' para el presente continuo."
  },
  {
    id: 42,
    type: 'multiple-choice',
    sentence: "The window ______ open.",
    translation: "La ventana está abierta.",
    options: ["am", "is", "are"],
    correctAnswer: "is",
    explanation: "'The window' es un objeto inanimado singular (It), por lo que empleamos 'is'."
  },
  {
    id: 43,
    type: 'multiple-choice',
    sentence: "They ______ not running in the race today.",
    translation: "Ellos no están corriendo en la carrera hoy.",
    options: ["am", "is", "are"],
    correctAnswer: "are",
    explanation: "Acción negativa en plural 'They' se compone de 'are not running'."
  },
  {
    id: 44,
    type: 'multiple-choice',
    sentence: "I ______ drinking cold water.",
    translation: "Yo estoy tomando agua fría.",
    options: ["am", "is", "are"],
    correctAnswer: "am",
    explanation: "El presente continuo personal de 'I' se hace con el verbo to be 'am'."
  },
  {
    id: 45,
    type: 'multiple-choice',
    sentence: "She ______ wearing a beautiful dress.",
    translation: "Ella lleva puesto un vestido hermoso.",
    options: ["am", "is", "are"],
    correctAnswer: "is",
    explanation: "Con 'She' como sujeto, seleccionamos la conjugación del verbo to be 'is'."
  },
  {
    id: 46,
    type: 'multiple-choice',
    sentence: "The cars ______ moving slowly in the traffic.",
    translation: "Los carros se están moviendo lentamente en el tráfico.",
    options: ["am", "is", "are"],
    correctAnswer: "are",
    explanation: "'The cars' es plural (ellos), por lo cual el complemento continuo se inicia con 'are'."
  },
  {
    id: 47,
    type: 'multiple-choice',
    sentence: "The baby ______ crying.",
    translation: "El bebé está llorando.",
    options: ["am", "is", "are"],
    correctAnswer: "is",
    explanation: "'The baby' (el bebé) es singular (He/She), por lo que seleccionamos el verbo 'is'."
  },
  {
    id: 48,
    type: 'multiple-choice',
    sentence: "My teacher ______ typing on the computer.",
    translation: "Mi profesor está escribiendo en la computadora.",
    options: ["am", "is", "are"],
    correctAnswer: "is",
    explanation: "'My teacher' es singular (He/She), requiriendo el uso de 'is'."
  },
  {
    id: 49,
    type: 'multiple-choice',
    sentence: "You ______ not wearing shoes.",
    translation: "Tú no estás usando zapatos.",
    options: ["am", "is", "are"],
    correctAnswer: "are",
    explanation: "Para la estructura negativa en segunda persona (You) empleamos 'are not'."
  },
  {
    id: 50,
    type: 'multiple-choice',
    sentence: "We ______ preparing a big party.",
    translation: "Nosotros estamos preparando una gran fiesta.",
    options: ["am", "is", "are"],
    correctAnswer: "are",
    explanation: "Con el pronombre de primera persona plural 'We', usamos el verbo auxiliar 'are' para la acción continua."
  }
];

export const shadowingExercises: ShadowingExercise[] = [
  { id: 1, text: "I am learning English today.", translation: "Yo estoy aprendiendo inglés hoy.", focus: "Pronuncia la 'm' en 'I am' y la 'ing' al final de 'learning' de forma suave." },
  { id: 2, text: "She is reading a new book.", translation: "Ella está leyendo un libro nuevo.", focus: "Une el sonido de 'is' con 'a', sonando como 'i-sa book'." },
  { id: 3, text: "They are playing in the park.", translation: "Ellos están jugando en el parque.", focus: "La 'r' en 'are' es suave, y la 'y' en 'playing' suena como vocal floja." },
  { id: 4, text: "We are studying together.", translation: "Nosotros estamos estudiando juntos.", focus: "La entonación sube en 'studying' y baja ligeramente al final de 'together'." },
  { id: 5, text: "He is running very fast.", translation: "Él está corriendo muy rápido.", focus: "Remarca la 'u' en 'running' como una 'a' corta inglesa." },
  { id: 6, text: "It is raining outside today.", translation: "Está lloviendo hoy afuera.", focus: "Conecta 'It' e 'is' haciendo una suave transición: 'I-tiz'." },
  { id: 7, text: "You are doing a perfect job.", translation: "Estás haciendo un trabajo perfecto.", focus: "La entonación de 'doing' debe fluir hacia 'a perfect'." },
  { id: 8, text: "I am cooking dinner now.", translation: "Estoy cocinando la cena ahora.", focus: "El sonido de la 'oo' en 'cooking' es corto, similar a la 'u' en español." },
  { id: 9, text: "The dog is sleeping peacefully.", translation: "El perro está durmiendo plácidamente.", focus: "La 's' inicial en 'sleeping' no lleva una 'e' antes. Di 'ssss-leeping'." },
  { id: 10, text: "We are listening to music.", translation: "Estamos escuchando música.", focus: "Recuerda que la 't' en 'listening' es muda. Di 'lis-ening'." },
  { id: 11, text: "She is not feeling well tonight.", translation: "Ella no se siente bien esta noche.", focus: "Dale fuerza a la palabra 'not' para marcar la negación." },
  { id: 12, text: "They are walking in the city.", translation: "Ellos están caminando en la ciudad.", focus: "La 'l' en 'walking' es completamente muda. Se pronuncia 'uóking'." },
  { id: 13, text: "I am waiting for the yellow bus.", translation: "Estoy esperando el autobús amarillo.", focus: "La 't' en 'waiting' en inglés americano suena un poco como una 'r' suave." },
  { id: 14, text: "He is writing a sweet story.", translation: "Él está escribiendo una historia dulce.", focus: "Conecta 'is' con 'writing'. La 'w' en 'writing' es muda." },
  { id: 15, text: "My mother is baking a pie.", translation: "Mi madre está horneando un pastel.", focus: "Une 'is' y 'baking' de forma continua sin pausas bruscas." },
  { id: 16, text: "The birds are flying very high.", translation: "Los pájaros están volando muy alto.", focus: "La de 'birds' termina con sonido de 'z' líquida antes de 'are'." },
  { id: 17, text: "You are speaking English well.", translation: "Tú estás hablando bien inglés.", focus: "La pronunciación de 'English' termina con el sonido de 'sh' de silencio." },
  { id: 18, text: "I am washing my dirty hands.", translation: "Me estoy lavando mis manos sucias.", focus: "Une 'washing' con 'my' marcando bien la 'sh' en washing." },
  { id: 19, text: "The cat is climbing the tree.", translation: "El gato está escalando el árbol.", focus: "La 'b' en 'climbing' es muda. Se pronuncia 'cláiming'." },
  { id: 20, text: "We are drinking fresh orange juice.", translation: "Estamos bebiendo jugo fresco de naranja.", focus: "El sonido de la 'dr' en 'drinking' es fuerte y vibrante." },
  { id: 21, text: "The teacher is explaining the lesson.", translation: "La profesora está explicando la lección.", focus: "Remarca la sílaba media en 'explaining' con fuerza." },
  { id: 22, text: "He is driving a blue car.", translation: "Él está conduciendo un carro azul.", focus: "Conecta 'driving' con 'a' proyectando un sonido fluido." },
  { id: 23, text: "They are watching the night sky.", translation: "Ellos están mirando el cielo nocturno.", focus: "La conjugación 'watching' debe sonar con una 'ch' fuerte." },
  { id: 24, text: "I am visiting my grandparents.", translation: "Estoy visitando a mis abuelos.", focus: "El sonido de la 'v' en 'visiting' se hace con los dientes superiores sobre el labio inferior." },
  { id: 25, text: "She is laughing at the funny joke.", translation: "Ella se está riendo del chiste gracioso.", focus: "La 'gh' al final de 'laughing' suena como una 'f' en inglés." },
  { id: 26, text: "The baby is smiling at me.", translation: "El bebé me está sonriendo.", focus: "Pronuncia la 'i' en 'smiling' con el diptongo 'ai' ('smáiling')." },
  { id: 27, text: "We are packing our suitcases.", translation: "Estamos empacando nuestras maletas.", focus: "Practica el sonido fuerte de la 'ck' en 'packing'." },
  { id: 28, text: "He is cleaning his spacious room.", translation: "Él está limpiando su espacioso cuarto.", focus: "La doble vocal 'ea' en 'cleaning' suena como una 'i' alargada en español." },
  { id: 29, text: "The leaves are falling from trees.", translation: "Las hojas están cayendo de los árboles.", focus: "Sujeta el sonido de la 'f' soplado y suave en 'falling'." },
  { id: 30, text: "I am opening the main door.", translation: "Estoy abriendo la puerta principal.", focus: "Pronuncia 'opening' iniciando con un sonido redondo de la 'o': 'óupening'." },
  { id: 31, text: "They are buying red tomatoes.", translation: "Ellos están comprando tomates rojos.", focus: "La palabra 'buying' se pronuncia similar a 'báing'." },
  { id: 32, text: "You are learning very quickly.", translation: "Estás aprendiendo muy rápidamente.", focus: "La palabra 'quickly' lleva dos sonidos secos en 'qu' y 'ck'." },
  { id: 33, text: "She is shopping for clothes.", translation: "Ella está comprando ropa.", focus: "Marca el sonido fricativo 'sh' que inicia en 'shopping'." },
  { id: 34, text: "The train is leaving the town.", translation: "El tren está saliendo del pueblo.", focus: "El verbo 'leaving' requiere un sonido limpio de la 'v' fricativa." },
  { id: 35, text: "We are carrying heavy boxes.", translation: "Estamos cargando cajas pesadas.", focus: "La articulación en 'carrying' tiene dos sílabas nítidas: 'cá-ri-ing'." },
  { id: 36, text: "He is drawing a green frog.", translation: "Él está dibujando una rana verde.", focus: "La 'aw' en 'drawing' suena como una 'o' abierta ('dróing')." },
  { id: 37, text: "I am brushing my black teeth.", translation: "Estoy cepillando mis dientes negros.", focus: "Suaviza la terminación 'ing' en 'brushing' y cuida la 'th' final de 'teeth'." },
  { id: 38, text: "The sun is shining in the sky.", translation: "El sol está brillando en el cielo.", focus: "La 'sh' y la 'i' en 'shining' crean el sonido fluido: 'sháining'." },
  { id: 39, text: "They are staying at a fancy hotel.", translation: "Ellos se están hospedando en un hotel lujoso.", focus: "La palabra 'hotel' lleva el acento en la segunda sílaba: 'hou-TÉL'." },
  { id: 40, text: "She is locking the secure gate.", translation: "Ella está cerrando la verja de seguridad.", focus: "Acentúa la vocal 'o' en 'locking' haciéndola corta." },
  { id: 41, text: "We are helping our tired tutor.", translation: "Estamos ayudando a nuestro tutor cansado.", focus: "La 'h' en 'helping' es un suspiro suave, no una 'j' fuerte." },
  { id: 42, text: "The water is boiling in the pot.", translation: "El agua está hirviendo en la olla.", focus: "Pronuncia el diptongo 'oi' en 'boiling' con claridad." },
  { id: 43, text: "I am washing my blue jacket.", translation: "Estoy lavando mi chaqueta azul.", focus: "Une 'washing' con 'my' de forma melódica y sin interrupciones." },
  { id: 44, text: "He is eating a cheese sandwich.", translation: "Él está comiendo un sándwich de queso.", focus: "La 'ch' en 'cheese' y 'sandwich' es nítida y sonora." },
  { id: 45, text: "They are repairing the broken car.", translation: "Ellos están reparando el coche roto.", focus: "La 'ai' en 'repairing' suena como una e abierta ('ripéiring')." },
  { id: 46, text: "The boy is jumping in the field.", translation: "El niño está saltando en el campo.", focus: "La 'j' en 'jumping' suena como una 'y' fuerte o 'dg' ('yámping')." },
  { id: 47, text: "She is telling a secret story.", translation: "Ella está contando una historia secreta.", focus: "La doble 'll' en 'telling' requiere que apoyes la lengua contra el paladar." },
  { id: 48, text: "We are building a wooden house.", translation: "Estamos construyendo una casa de madera.", focus: "La 'u' en 'building' es muda. Se pronuncia 'bílding'." },
  { id: 49, text: "The phone is ringing loudly.", translation: "El teléfono está sonando ruidosamente.", focus: "La inicial 'ph' de 'phone' suena exactamente como una 'f'." },
  { id: 50, text: "I am planning my weekly budget.", translation: "Estoy planificando mi presupuesto semanal.", focus: "Sujeta la doble consonante en 'planning' pronunciándolo veloz." }
];

export const reverseQuestionExercises: ReverseQuestionExercise[] = [
  {
    id: 1,
    answer: "Yes, she is crying.",
    translation: "Sí, ella está llorando.",
    correctQuestion: "Is she crying?",
    scrambledWords: ["Is", "she", "crying", "?"],
    explanation: "Para crear una pregunta invertida con el verbo to be, el verbo 'Is' se coloca al principio de la frase, antes del sujeto 'she'."
  },
  {
    id: 2,
    answer: "No, they are not reading.",
    translation: "No, ellos no están leyendo.",
    correctQuestion: "Are they reading?",
    scrambledWords: ["Are", "they", "reading", "?"],
    explanation: "La pregunta afirmativa se forma invirtiendo 'They are' por 'Are they' al inicio."
  },
  {
    id: 3,
    answer: "Yes, I am working today.",
    translation: "Sí, yo estoy trabajando hoy.",
    correctQuestion: "Are you working today?",
    scrambledWords: ["Are", "you", "working", "today", "?"],
    explanation: "Cuando la respuesta es en primera persona ('I am'), por lo general la pregunta se hace en segunda persona para mantener una conversación coherente ('Are you...?')."
  },
  {
    id: 4,
    answer: "Yes, he is sleeping now.",
    translation: "Sí, él está durmiendo ahora.",
    correctQuestion: "Is he sleeping now?",
    scrambledWords: ["Is", "he", "sleeping", "now", "?"],
    explanation: "Invertimos el orden del sujeto 'he' y el verbo 'is' para obtener la estructura interrogativa."
  },
  {
    id: 5,
    answer: "No, the dog is not barking.",
    translation: "No, el perro no está ladrando.",
    correctQuestion: "Is the dog barking?",
    scrambledWords: ["Is", "the", "dog", "barking", "?"],
    explanation: "'The dog' representa un sujeto singular. Colocamos 'Is' al inicio de la pregunta."
  },
  {
    id: 6,
    answer: "Yes, we are learning English.",
    translation: "Sí, nosotros estamos aprendiendo inglés.",
    correctQuestion: "Are you learning English?",
    scrambledWords: ["Are", "you", "learning", "English", "?"],
    explanation: "Al responder con 'We' (nosotros), la pregunta usualmente se formula con 'Are you' (¿Están ustedes...?)."
  },
  {
    id: 7,
    answer: "Yes, it is raining hard.",
    translation: "Sí, está lloviendo fuerte.",
    correctQuestion: "Is it raining hard?",
    scrambledWords: ["Is", "it", "raining", "hard", "?"],
    explanation: "La pregunta de clima invierte 'It is' para iniciar con 'Is it'."
  },
  {
    id: 8,
    answer: "No, she is not cooking pasta.",
    translation: "No, ella no está cocinando pasta.",
    correctQuestion: "Is she cooking pasta?",
    scrambledWords: ["Is", "she", "cooking", "pasta", "?"],
    explanation: "Para preguntas de sí/no omitimos la partícula negativa y colocamos 'Is' al frente seguido de 'she'."
  },
  {
    id: 9,
    answer: "Yes, they are singing sweet songs.",
    translation: "Sí, ellos están cantando canciones dulces.",
    correctQuestion: "Are they singing?",
    scrambledWords: ["Are", "they", "singing", "?"],
    explanation: "La base de la estructura interrogativa requiere 'Are they singing?' para confirmar la acción."
  },
  {
    id: 10,
    answer: "Yes, Mary is driving to work.",
    translation: "Sí, Mary está conduciendo al trabajo.",
    correctQuestion: "Is Mary driving to work?",
    scrambledWords: ["Is", "Mary", "driving", "to", "work", "?"],
    explanation: "Mary es el sujeto singular (She). Colocamos 'Is' por delante del nombre propio."
  },
  {
    id: 11,
    answer: "No, I am not tired.",
    translation: "No, no estoy cansado.",
    correctQuestion: "Are you tired?",
    scrambledWords: ["Are", "you", "tired", "?"],
    explanation: "La pregunta natural a un estado personal ('I am not...') se realiza con 'Are you tired?'."
  },
  {
    id: 12,
    answer: "Yes, the children are playing.",
    translation: "Sí, los niños están jugando.",
    correctQuestion: "Are the children playing?",
    scrambledWords: ["Are", "the", "children", "playing", "?"],
    explanation: "El sujeto 'The children' es un sustantivo plural, por lo que requerimos el verbo inicial 'Are'."
  },
  {
    id: 13,
    answer: "Yes, the soup is delicious.",
    translation: "Sí, la sopa está deliciosa.",
    correctQuestion: "Is the soup delicious?",
    scrambledWords: ["Is", "the", "soup", "delicious", "?"],
    explanation: "Para comprobar el estado de un sustantivo singular neutro invertimos el término a 'Is the soup'."
  },
  {
    id: 14,
    answer: "No, they are not studying French.",
    translation: "No, ellos no están estudiando francés.",
    correctQuestion: "Are they studying French?",
    scrambledWords: ["Are", "they", "studying", "French", "?"],
    explanation: "Invertimos el auxiliar plural 'are' con el sujeto 'they' al principio para formular la interrogante."
  },
  {
    id: 15,
    answer: "Yes, John is drinking water.",
    translation: "Sí, John está bebiendo agua.",
    correctQuestion: "Is John drinking water?",
    scrambledWords: ["Is", "John", "drinking", "water", "?"],
    explanation: "Pregunta simple de acción continua sobre John (He). Iniciamos con 'Is'."
  },
  {
    id: 16,
    answer: "Yes, you are my perfect partner.",
    translation: "Sí, tú eres mi pareja perfecta.",
    correctQuestion: "Am I your partner?",
    scrambledWords: ["Am", "I", "your", "partner", "?"],
    explanation: "Si el emisor responde 'Puedes ser mi pareja (you are)', el receptor pregunta sobre sí mismo usando 'Am I...?'."
  },
  {
    id: 17,
    answer: "No, the shop is not open.",
    translation: "No, la tienda no está abierta.",
    correctQuestion: "Is the shop open?",
    scrambledWords: ["Is", "the", "shop", "open", "?"],
    explanation: "Estructura de checkeo físico sobre un establecimiento comercial. Iniciamos con 'Is'."
  },
  {
    id: 18,
    answer: "Yes, we are leaving early.",
    translation: "Sí, nos estamos yendo temprano.",
    correctQuestion: "Are you leaving early?",
    scrambledWords: ["Are", "you", "leaving", "early", "?"],
    explanation: "El sujeto inclusivo de la respuesta 'We' se indaga de forma externa con 'Are you'."
  },
  {
    id: 19,
    answer: "Yes, she is listening to music.",
    translation: "Sí, ella está escuchando música.",
    correctQuestion: "Is she listening to music?",
    scrambledWords: ["Is", "she", "listening", "to", "music", "?"],
    explanation: "Inversión interrogativa de la tercera persona singular femenina (She is -> Is she)."
  },
  {
    id: 20,
    answer: "No, it is not snowing today.",
    translation: "No, no está nevando hoy.",
    correctQuestion: "Is it snowing today?",
    scrambledWords: ["Is", "it", "snowing", "today", "?"],
    explanation: "El orden del clima 'It is not' pasa a modo interrogativo como 'Is it snowing...?'."
  },
  {
    id: 21,
    answer: "Yes, he is a doctor.",
    translation: "Sí, él es un médico.",
    correctQuestion: "Is he a doctor?",
    scrambledWords: ["Is", "he", "a", "doctor", "?"],
    explanation: "El verbo to be indica profesión. La pregunta intercambia 'He' e 'is' de posición."
  },
  {
    id: 22,
    answer: "Yes, I am eating lunch right now.",
    translation: "Sí, estoy almorzando justo ahora.",
    correctQuestion: "Are you eating lunch?",
    scrambledWords: ["Are", "you", "eating", "lunch", "?"],
    explanation: "Establecemos un diálogo cruzado donde de 'I am' preguntamos 'Are you'."
  },
  {
    id: 23,
    answer: "No, they are not buying the car.",
    translation: "No, ellos no están comprando el carro.",
    correctQuestion: "Are they buying the car?",
    scrambledWords: ["Are", "they", "buying", "the", "car", "?"],
    explanation: "Transformamos una negación en pregunta sacando el auxiliar 'Are' al inicio."
  },
  {
    id: 24,
    answer: "Yes, the cat is fighting.",
    translation: "Sí, el gato está peleando.",
    correctQuestion: "Is the cat fighting?",
    scrambledWords: ["Is", "the", "cat", "fighting", "?"],
    explanation: "La pregunta sobre un animal (it) se construye colocando 'Is' de primero."
  },
  {
    id: 25,
    answer: "Yes, my parents are traveling.",
    translation: "Sí, mis padres están viajando.",
    correctQuestion: "Are your parents traveling?",
    scrambledWords: ["Are", "your", "parents", "traveling", "?"],
    explanation: "Al responder por 'mis padres' (my), la pregunta indaga por 'tus padres' (your), usando 'Are' por ser plural."
  },
  {
    id: 26,
    answer: "No, the test is not difficult.",
    translation: "No, la prueba no está difícil.",
    correctQuestion: "Is the test difficult?",
    scrambledWords: ["Is", "the", "test", "difficult", "?"],
    explanation: "Inversión clásica de adjetivo para una evaluación escolar singular. Se formula 'Is the test...'."
  },
  {
    id: 27,
    answer: "Yes, we are cleaning the kitchen.",
    translation: "Sí, nosotros estamos limpiando la cocina.",
    correctQuestion: "Are you cleaning the kitchen?",
    scrambledWords: ["Are", "you", "cleaning", "the", "kitchen", "?"],
    explanation: "Inquirimos a un grupo sobre su labor continua usando 'Are you cleaning...'."
  },
  {
    id: 28,
    answer: "Yes, she is baking chocolate cakes.",
    translation: "Sí, ella está horneando pasteles de chocolate.",
    correctQuestion: "Is she baking?",
    scrambledWords: ["Is", "she", "baking", "?"],
    explanation: "La pregunta simplificada indaga por la cocción de la repostera iniciando con 'Is'."
  },
  {
    id: 29,
    answer: "No, the office is not cold today.",
    translation: "No, la oficina no está fría hoy.",
    correctQuestion: "Is the office cold today?",
    scrambledWords: ["Is", "the", "office", "cold", "today", "?"],
    explanation: "Alineamos el edificio como núcleo singular invirtiendo con el término 'Is'."
  },
  {
    id: 30,
    answer: "Yes, John and Sue are sleeping.",
    translation: "Sí, John y Sue están durmiendo.",
    correctQuestion: "Are John and Sue sleeping?",
    scrambledWords: ["Are", "John", "and", "Sue", "sleeping", "?"],
    explanation: "Un sujeto plural compuesto (ellos) requiere el auxiliar 'Are' posicionado adelante."
  },
  {
    id: 31,
    answer: "Yes, I am drawing a beautiful bird.",
    translation: "Sí, estoy dibujando un ave hermosa.",
    correctQuestion: "Are you drawing a bird?",
    scrambledWords: ["Are", "you", "drawing", "a", "bird", "?"],
    explanation: "Indagación por la acción artística personal de la primera persona (I am -> Are you)."
  },
  {
    id: 32,
    answer: "No, they are not arriving late.",
    translation: "No, ellos no están llegando tarde.",
    correctQuestion: "Are they arriving late?",
    scrambledWords: ["Are", "they", "arriving", "late", "?"],
    explanation: "Mantenemos concordancia de plural para consultar la puntualidad de arribo."
  },
  {
    id: 33,
    answer: "Yes, he is cleaning his green bike.",
    translation: "Sí, él está limpiando su bicicleta verde.",
    correctQuestion: "Is he cleaning his bike?",
    scrambledWords: ["Is", "he", "cleaning", "his", "bike", "?"],
    explanation: "Gramática interrogativa de tercera persona masculina singular (He is -> Is he)."
  },
  {
    id: 34,
    answer: "Yes, the water is warm enough.",
    translation: "Sí, el agua está lo suficientemente tibia.",
    correctQuestion: "Is the water warm?",
    scrambledWords: ["Is", "the", "water", "warm", "?"],
    explanation: "Preguntamos por la temperatura del agua líquida (it) anteponiendo el to be 'Is'."
  },
  {
    id: 35,
    answer: "No, she is not feeling sick.",
    translation: "No, ella no se siente enferma.",
    correctQuestion: "Is she feeling sick?",
    scrambledWords: ["Is", "she", "feeling", "sick", "?"],
    explanation: "Pregunta directa sobre el bienestar de salud de la tercera persona singular."
  },
  {
    id: 36,
    answer: "Yes, I am planning a party.",
    translation: "Sí, estoy planeando una fiesta.",
    correctQuestion: "Are you planning a party?",
    scrambledWords: ["Are", "you", "planning", "a", "party", "?"],
    explanation: "Diálogo interactivo habitual: de responder con 'I am' preguntamos 'Are you'."
  },
  {
    id: 37,
    answer: "Yes, they are packing suitcases.",
    translation: "Sí, ellos están empacando maletas.",
    correctQuestion: "Are they packing?",
    scrambledWords: ["Are", "they", "packing", "?"],
    explanation: "Inversión clásica de plural continuo para indagar la preparación de equipaje."
  },
  {
    id: 38,
    answer: "No, the screen is not working.",
    translation: "No, la pantalla no está funcionando.",
    correctQuestion: "Is the screen working?",
    scrambledWords: ["Is", "the", "screen", "working", "?"],
    explanation: "Consulta de estado electromecánico singular de un monitor (It is not -> Is it)."
  },
  {
    id: 39,
    answer: "Yes, they are learning together.",
    translation: "Sí, ellos están aprendiendo juntos.",
    correctQuestion: "Are they learning together?",
    scrambledWords: ["Are", "they", "learning", "together", "?"],
    explanation: "Indagación sobre el aprendizaje cooperativo de un grupo."
  },
  {
    id: 40,
    answer: "No, we are not living in Spain.",
    translation: "No, nosotros no estamos viviendo en España.",
    correctQuestion: "Are you living in Spain?",
    scrambledWords: ["Are", "you", "living", "in", "Spain", "?"],
    explanation: "Se pregunta 'Are you...?' para que los interlocutores respondan colectivamente con 'We are not'."
  },
  {
    id: 41,
    answer: "Yes, he is calling his mom.",
    translation: "Sí, él está llamando a su mamá.",
    correctQuestion: "Is he calling his mom?",
    scrambledWords: ["Is", "he", "calling", "his", "mom", "?"],
    explanation: "Inversión gramatical sobre la llamada celular telefónica de un varón."
  },
  {
    id: 42,
    answer: "Yes, the baby is drinking milk.",
    translation: "Sí, el bebé está tomando leche.",
    correctQuestion: "Is the baby drinking milk?",
    scrambledWords: ["Is", "the", "baby", "drinking", "milk", "?"],
    explanation: "Consultas de ingesta alimenticia de un menor de edad. Iniciamos con 'Is'."
  },
  {
    id: 43,
    answer: "No, the flowers are not drying.",
    translation: "No, las flores no se están secando.",
    correctQuestion: "Are the flowers drying?",
    scrambledWords: ["Are", "the", "flowers", "drying", "?"],
    explanation: "Sujeto vegetal plural ('The flowers') requiere colocación de 'Are' al inicio."
  },
  {
    id: 44,
    answer: "Yes, the teacher is correcting tests.",
    translation: "Sí, el profesor está corrigiendo pruebas.",
    correctQuestion: "Is the teacher correcting?",
    scrambledWords: ["Is", "the", "teacher", "correcting", "?"],
    explanation: "Uso de 'Is' para el docente como sujeto singular en su actividad continua."
  },
  {
    id: 45,
    answer: "No, I am not writing a diary.",
    translation: "No, no estoy escribiendo un diario.",
    correctQuestion: "Are you writing a diary?",
    scrambledWords: ["Are", "you", "writing", "a", "diary", "?"],
    explanation: "Indagamos sobre la redacción secreta personal con 'Are you'."
  },
  {
    id: 46,
    answer: "Yes, she is looking at me.",
    translation: "Sí, ella me está mirando.",
    correctQuestion: "Is she looking at you?",
    scrambledWords: ["Is", "she", "looking", "at", "you", "?"],
    explanation: "Si ella me mira a mí (looking at me), la pregunta lógica es '¿Te está mirando a ti?' (looking at you?)."
  },
  {
    id: 47,
    answer: "No, they are not repairing the gate.",
    translation: "No, ellos no están reparando la verja.",
    correctQuestion: "Are they repairing the gate?",
    scrambledWords: ["Are", "they", "repairing", "the", "gate", "?"],
    explanation: "Construcción interrogativa de reparación mecánica en plural."
  },
  {
    id: 48,
    answer: "Yes, it is getting dark.",
    translation: "Sí, se está haciendo oscuro.",
    correctQuestion: "Is it getting dark?",
    scrambledWords: ["Is", "it", "getting", "dark", "?"],
    explanation: "Pregunta sobre el estado de la luz ambiental vespertina usando 'Is it'."
  },
  {
    id: 49,
    answer: "Yes, my friend is laughing.",
    translation: "Sí, mi amigo se está riendo.",
    correctQuestion: "Is your friend laughing?",
    scrambledWords: ["Is", "your", "friend", "laughing", "?"],
    explanation: "De 'mi amigo' (my) en la respuesta, preguntamos por 'tu amigo' (your) en presente continuo."
  },
  {
    id: 50,
    answer: "No, you are not sleeping well.",
    translation: "No, no estás durmiendo bien.",
    correctQuestion: "Am I sleeping well?",
    scrambledWords: ["Am", "I", "sleeping", "well", "?"],
    explanation: "Si alguien me dice 'No estás durmiendo bien', me pregunto a mí mismo: ¿Estoy durmiendo bien?' ('Am I sleeping well?')."
  }
];
