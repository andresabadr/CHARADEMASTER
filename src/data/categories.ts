export interface Category {
  id: string;
  name: string;
  icon: string;
  color: string;
  accent: string;
  words: string[];
  isMix?: boolean;
}

export const CATEGORIES: Category[] = [
  {
    id: 'combinados',
    name: 'COMBINADOS',
    icon: '🎲',
    color: '#38bdf8',
    accent: '#bae6fd',
    words: [],
    isMix: true
  },
  {
    id: 'peliculas',
    name: 'Películas',
    icon: '🎬',
    color: '#ef4444',
    accent: '#fca5a5',
    words: [
      'Titanic',
      'El Rey León',
      'Jurassic Park',
      'Harry Potter',
      'Avatar',
      'Spider-Man',
      'Batman',
      'Superman',
      'Frozen',
      'Toy Story',
      'Shrek',
      'Buscando a Nemo',
      'Coco',
      'Encanto',
      'Star Wars',
      'Volver al Futuro',
      'Rocky',
      'Rápidos y Furiosos',
      'Los Vengadores',
      'Piratas del Caribe',
      'Tiburón',
      'E.T.',
      'El Exorcista',
      'Mi Pobre Angelito',
      'Karate Kid',
      'Barbie',
      'Intensamente',
      'Monsters Inc.',
      'Los Increíbles',
      'Ratatouille',
      'Up',
      'Kung Fu Panda',
      'La Era de Hielo',
      'Madagascar',
      'Mi Villano Favorito',
      'Jumanji',
      'La Máscara',
      'Chucky',
      'Aladdín',
      'La Bella y la Bestia',
      'Cenicienta',
      'Pinocho',
      'Tarzán',
      'Cars',
      'Lilo y Stitch',
      'Matilda',
      'El Gato con Botas',
      'King Kong',
      'Godzilla',
      'Hombres de Negro'
    ]
  },
  {
    id: 'artistas',
    name: 'Artistas Famosos',
    icon: '🎤',
    color: '#a855f7',
    accent: '#d8b4fe',
    words: [
      'Shakira',
      'Bad Bunny',
      'Daddy Yankee',
      'Karol G',
      'Luis Miguel',
      'Juan Gabriel',
      'Chayanne',
      'Ricky Martin',
      'Marc Anthony',
      'Selena',
      'Celia Cruz',
      'Maluma',
      'J Balvin',
      'Romeo Santos',
      'Don Omar',
      'Vicente Fernández',
      'Juanes',
      'Carlos Vives',
      'Enrique Iglesias',
      'Thalía',
      'Marco Antonio Solís',
      'Ricardo Arjona',
      'Alejandro Sanz',
      'Peso Pluma',
      'Feid',
      'Anuel AA',
      'Becky G',
      'Michael Jackson',
      'Freddie Mercury',
      'Elvis Presley',
      'Madonna',
      'Beyoncé',
      'Rihanna',
      'Lady Gaga',
      'Taylor Swift',
      'Bruno Mars',
      'Justin Bieber',
      'Eminem',
      'Bob Marley',
      'Adele',
      'Will Smith',
      'Johnny Depp',
      'Leonardo DiCaprio',
      'Tom Cruise',
      'Dwayne Johnson',
      'Jackie Chan',
      'Jim Carrey',
      'Adam Sandler',
      'Cantinflas',
      'Chespirito'
    ]
  },
  {
    id: 'casa',
    name: 'Cosas de la Casa',
    icon: '🏠',
    color: '#0ea5e9',
    accent: '#7dd3fc',
    words: [
      'Licuadora',
      'Microondas',
      'Aspiradora',
      'Escoba',
      'Trapeador',
      'Plancha',
      'Lavadora',
      'Refrigerador',
      'Tostadora',
      'Cafetera',
      'Olla',
      'Sartén',
      'Plato',
      'Vaso',
      'Taza',
      'Cuchillo',
      'Tenedor',
      'Cuchara',
      'Almohada',
      'Cobija',
      'Sábana',
      'Colchón',
      'Cama',
      'Sofá',
      'Televisor',
      'Control remoto',
      'Ventilador',
      'Aire acondicionado',
      'Lámpara',
      'Foco',
      'Espejo',
      'Cepillo de dientes',
      'Pasta dental',
      'Secador de pelo',
      'Toalla',
      'Ducha',
      'Inodoro',
      'Jabón',
      'Reloj',
      'Cortina',
      'Alfombra',
      'Silla',
      'Mesa',
      'Estufa',
      'Horno',
      'Basurero',
      'Llave',
      'Tijeras',
      'Martillo',
      'Vela'
    ]
  },
  {
    id: 'marcas',
    name: 'Marcas de Ropa',
    icon: '👕',
    color: '#f97316',
    accent: '#fdba74',
    words: [
      'Nike',
      'Adidas',
      'Puma',
      'Reebok',
      'Under Armour',
      'New Balance',
      'Vans',
      'Converse',
      'Jordan',
      'Fila',
      'Skechers',
      'Crocs',
      'Champion',
      'Zara',
      'H&M',
      'Pull&Bear',
      'Bershka',
      'Mango',
      'Shein',
      'Forever 21',
      'Gap',
      'Old Navy',
      'Levi’s',
      'Guess',
      'Calvin Klein',
      'Tommy Hilfiger',
      'Ralph Lauren',
      'Lacoste',
      'Hugo Boss',
      'Gucci',
      'Louis Vuitton',
      'Prada',
      'Versace',
      'Dior',
      'Chanel',
      'Dolce & Gabbana',
      'Armani',
      'Victoria’s Secret',
      'Coach',
      'Michael Kors',
      'Nautica',
      'Hollister',
      'Aeropostale',
      'Timberland',
      'The North Face'
    ]
  },
  {
    id: 'cuerpo',
    name: 'Partes del Cuerpo',
    icon: '🫀',
    color: '#ec4899',
    accent: '#f9a8d4',
    words: [
      'Cabeza',
      'Pelo',
      'Frente',
      'Cejas',
      'Pestañas',
      'Ojos',
      'Nariz',
      'Orejas',
      'Cachetes',
      'Boca',
      'Labios',
      'Lengua',
      'Dientes',
      'Barbilla',
      'Cuello',
      'Garganta',
      'Hombros',
      'Espalda',
      'Pecho',
      'Costillas',
      'Cintura',
      'Ombligo',
      'Barriga',
      'Cadera',
      'Brazos',
      'Axila',
      'Codo',
      'Muñeca',
      'Mano',
      'Palma',
      'Dedos',
      'Pulgar',
      'Uñas',
      'Piernas',
      'Muslo',
      'Rodilla',
      'Tobillo',
      'Pie',
      'Talón',
      'Corazón',
      'Pulmones',
      'Cerebro',
      'Estómago',
      'Huesos',
      'Piel'
    ]
  },
  {
    id: 'animales',
    name: 'Animales',
    icon: '🦁',
    color: '#22c55e',
    accent: '#86efac',
    words: [
      'Perro',
      'Gato',
      'León',
      'Tigre',
      'Elefante',
      'Jirafa',
      'Mono',
      'Gorila',
      'Canguro',
      'Pingüino',
      'Delfín',
      'Tiburón',
      'Ballena',
      'Pulpo',
      'Cangrejo',
      'Tortuga',
      'Cocodrilo',
      'Serpiente',
      'Rana',
      'Águila',
      'Loro',
      'Búho',
      'Gallina',
      'Gallo',
      'Pato',
      'Caballo',
      'Burro',
      'Vaca',
      'Toro',
      'Cerdo',
      'Oveja',
      'Cabra',
      'Conejo',
      'Ratón',
      'Murciélago',
      'Oso',
      'Panda',
      'Lobo',
      'Zorro',
      'Cebra',
      'Hipopótamo',
      'Camello',
      'Mariposa',
      'Abeja',
      'Araña',
      'Hormiga',
      'Mosquito',
      'Caracol',
      'Pez',
      'Paloma'
    ]
  },
  {
    id: 'deportes',
    name: 'Deportes',
    icon: '⚽',
    color: '#14b8a6',
    accent: '#5eead4',
    words: [
      'Fútbol',
      'Baloncesto',
      'Béisbol',
      'Tenis',
      'Voleibol',
      'Natación',
      'Boxeo',
      'Karate',
      'Judo',
      'Taekwondo',
      'Lucha libre',
      'Golf',
      'Bolos',
      'Ciclismo',
      'Atletismo',
      'Maratón',
      'Gimnasia',
      'Surf',
      'Esquí',
      'Patinaje',
      'Patineta',
      'Hockey',
      'Rugby',
      'Fútbol americano',
      'Fútbol sala',
      'Tiro con arco',
      'Pesas',
      'Escalada',
      'Ping pong',
      'Fórmula 1',
      'Motocross',
      'Yoga',
      'Zumba',
      'Paracaidismo',
      'Buceo',
      'Billar',
      'Ajedrez',
      'Kickboxing',
      'Trotar',
      'Saltar la cuerda'
    ]
  },
  {
    id: 'comida',
    name: 'Comidas y Bebidas',
    icon: '🍕',
    color: '#eab308',
    accent: '#fde047',
    words: [
      'Pizza',
      'Hamburguesa',
      'Tacos',
      'Perro caliente',
      'Sushi',
      'Espagueti',
      'Lasaña',
      'Empanada',
      'Arepa',
      'Ceviche',
      'Tamal',
      'Burrito',
      'Nachos',
      'Quesadilla',
      'Papas fritas',
      'Pollo frito',
      'Arroz con pollo',
      'Sopa',
      'Ensalada',
      'Sándwich',
      'Huevo frito',
      'Panqueques',
      'Helado',
      'Pastel',
      'Dona',
      'Chocolate',
      'Palomitas',
      'Algodón de azúcar',
      'Churro',
      'Flan',
      'Gelatina',
      'Sandía',
      'Plátano',
      'Piña',
      'Limón',
      'Fresa',
      'Uvas',
      'Manzana',
      'Naranja',
      'Mango',
      'Aguacate',
      'Maíz',
      'Café',
      'Refresco',
      'Jugo de naranja',
      'Cerveza',
      'Vino',
      'Tequila',
      'Limonada',
      'Chicle'
    ]
  },
  {
    id: 'oficios',
    name: 'Oficios (Trabajos)',
    icon: '🛠️',
    color: '#6366f1',
    accent: '#a5b4fc',
    words: [
      'Médico',
      'Enfermera',
      'Dentista',
      'Bombero',
      'Policía',
      'Piloto',
      'Astronauta',
      'Cocinero',
      'Mesero',
      'Panadero',
      'Profesor',
      'Abogado',
      'Juez',
      'Arquitecto',
      'Albañil',
      'Carpintero',
      'Plomero',
      'Electricista',
      'Mecánico',
      'Peluquero',
      'Barbero',
      'Fotógrafo',
      'Pintor',
      'Músico',
      'Cantante',
      'DJ',
      'Actor',
      'Payaso',
      'Mago',
      'Veterinario',
      'Granjero',
      'Pescador',
      'Taxista',
      'Chofer',
      'Cartero',
      'Periodista',
      'Programador',
      'Detective',
      'Salvavidas',
      'Entrenador',
      'Futbolista',
      'Soldado',
      'Vendedor',
      'Cajero',
      'Zapatero',
      'Costurera',
      'Jardinero',
      'Cerrajero',
      'Carnicero',
      'Repartidor'
    ]
  },
  {
    id: 'oficina',
    name: 'Oficina',
    icon: '💼',
    color: '#64748b',
    accent: '#cbd5e1',
    words: [
      'Computadora',
      'Laptop',
      'Teclado',
      'Mouse',
      'Monitor',
      'Impresora',
      'Escáner',
      'Fotocopiadora',
      'Teléfono',
      'Audífonos',
      'Cargador',
      'Memoria USB',
      'Cable',
      'Wi-Fi',
      'Escritorio',
      'Silla giratoria',
      'Archivador',
      'Estante',
      'Pizarra',
      'Marcador',
      'Borrador',
      'Bolígrafo',
      'Lápiz',
      'Sacapuntas',
      'Regla',
      'Resaltador',
      'Corrector',
      'Cuaderno',
      'Libreta',
      'Agenda',
      'Calendario',
      'Carpeta',
      'Sobre',
      'Hoja de papel',
      'Notas adhesivas',
      'Engrapadora',
      'Grapas',
      'Clips',
      'Cinta adhesiva',
      'Tijeras',
      'Perforadora',
      'Calculadora',
      'Sello',
      'Cafetera',
      'Taza de café',
      'Dispensador de agua',
      'Basurero',
      'Aire acondicionado',
      'Lámpara de escritorio',
      'Gafete'
    ]
  },
  {
    id: 'dibujos',
    name: 'Dibujos Animados',
    icon: '📺',
    color: '#f43f5e',
    accent: '#fda4af',
    words: [
      'Dragon Ball',
      'Los Simpson',
      'Bob Esponja',
      'Tom y Jerry',
      'Scooby-Doo',
      'Los Picapiedra',
      'Los Supersónicos',
      'Looney Tunes',
      'Bugs Bunny',
      'El Correcaminos',
      'Piolín',
      'La Pantera Rosa',
      'El Pájaro Loco',
      'Popeye',
      'Los Pitufos',
      'Las Tortugas Ninja',
      'Pokémon',
      'Caballeros del Zodíaco',
      'Supercampeones',
      'Naruto',
      'Ben 10',
      'Las Chicas Superpoderosas',
      'El Laboratorio de Dexter',
      'Coraje el Perro Cobarde',
      'Johnny Bravo',
      'Ed, Edd y Eddy',
      'Hora de Aventura',
      'Un Show Más',
      'El Increíble Mundo de Gumball',
      'Los Jóvenes Titanes',
      'Los Padrinos Mágicos',
      'Rugrats',
      'Hey Arnold!',
      'Jimmy Neutrón',
      'Phineas y Ferb',
      'Gravity Falls',
      'Mickey Mouse',
      'Winnie Pooh',
      'Garfield',
      'Snoopy',
      'Pinky y Cerebro',
      'Animaniacs',
      'ThunderCats',
      'Heidi',
      'Dora la Exploradora',
      'Peppa Pig',
      'Paw Patrol',
      'Bluey',
      'Pocoyó',
      'Masha y el Oso'
    ]
  },
  {
    id: 'medicamentos',
    name: 'Medicamentos',
    icon: '💊',
    color: '#06b6d4',
    accent: '#a5f3fc',
    words: [
      'Paracetamol',
      'Umbral',
      'Tempra',
      'Ibuprofeno',
      'Buprex',
      'Apronax',
      'Naproxeno',
      'Aspirina',
      'Finalin',
      'Diclofenaco',
      'Voltaren',
      'Ketorolaco',
      'Dolgenal',
      'Buscapina',
      'Sertal',
      'Tramadol',
      'Lemon Flu',
      'Vick VapoRub',
      'Abrilar',
      'Ambroxol',
      'Salbutamol',
      'Loratadina',
      'Cetirizina',
      'Allegra',
      'Mentol Chino',
      'Omeprazol',
      'Sal de Andrews',
      'Alka-Seltzer',
      'Pepto-Bismol',
      'Leche de Magnesia',
      'Enterogermina',
      'Pedialyte',
      'Metoclopramida',
      'Loperamida',
      'Amoxicilina',
      'Azitromicina',
      'Penicilina',
      'Ciprofloxacino',
      'Cefalexina',
      'Metronidazol',
      'Fluconazol',
      'Clotrimazol',
      'Neurobión',
      'Hepabionta',
      'Redoxon',
      'Ácido Fólico',
      'Insulina',
      'Metformina',
      'Losartán',
      'Dexametasona'
    ]
  }
];

const CUSTOM_WORDS_KEY = 'charademaster_custom_words_v1';
const HIGH_SCORES_KEY = 'charademaster_highscores_v1';

type CustomWordsMap = Record<string, string[]>;
type HighScoresMap = Record<string, number>;

function safeReadJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function safeWriteJson(key: string, value: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota or private-mode errors
  }
}

export function getCustomWords(categoryId: string): string[] {
  const map = safeReadJson<CustomWordsMap>(CUSTOM_WORDS_KEY, {});
  return Array.isArray(map[categoryId]) ? map[categoryId] : [];
}

export function addCustomWord(categoryId: string, rawWord: string): { ok: boolean; reason?: string } {
  const word = rawWord.trim().replace(/\s+/g, ' ');
  if (word.length < 2) {
    return { ok: false, reason: 'Escribe al menos 2 caracteres.' };
  }
  if (word.length > 48) {
    return { ok: false, reason: 'Máximo 48 caracteres.' };
  }

  const allExisting = getCategoryWords(categoryId).map((w) => w.toLowerCase());
  if (allExisting.includes(word.toLowerCase())) {
    return { ok: false, reason: 'Esa palabra ya existe en esta categoría.' };
  }

  const map = safeReadJson<CustomWordsMap>(CUSTOM_WORDS_KEY, {});
  const current = Array.isArray(map[categoryId]) ? map[categoryId] : [];
  map[categoryId] = [word, ...current];
  safeWriteJson(CUSTOM_WORDS_KEY, map);
  return { ok: true };
}

export function removeCustomWord(categoryId: string, word: string): void {
  const map = safeReadJson<CustomWordsMap>(CUSTOM_WORDS_KEY, {});
  const current = Array.isArray(map[categoryId]) ? map[categoryId] : [];
  map[categoryId] = current.filter((w) => w !== word);
  safeWriteJson(CUSTOM_WORDS_KEY, map);
}

export function getCategoryById(categoryId: string): Category | undefined {
  return CATEGORIES.find((c) => c.id === categoryId);
}

export function getCategoryWords(categoryId: string): string[] {
  const cat = getCategoryById(categoryId);
  if (!cat) return [];

  if (cat.isMix) {
    const merged: string[] = [];
    const seen = new Set<string>();
    for (const c of CATEGORIES) {
      if (c.isMix) continue;
      for (const w of [...getCustomWords(c.id), ...c.words]) {
        const key = w.toLowerCase();
        if (!seen.has(key)) {
          seen.add(key);
          merged.push(w);
        }
      }
    }
    return merged;
  }

  const merged: string[] = [];
  const seen = new Set<string>();
  for (const w of [...getCustomWords(cat.id), ...cat.words]) {
    const key = w.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      merged.push(w);
    }
  }
  return merged;
}

export function getHighScore(categoryId: string): number {
  const map = safeReadJson<HighScoresMap>(HIGH_SCORES_KEY, {});
  return typeof map[categoryId] === 'number' ? map[categoryId] : 0;
}

export function saveHighScore(categoryId: string, score: number): boolean {
  const map = safeReadJson<HighScoresMap>(HIGH_SCORES_KEY, {});
  const prev = typeof map[categoryId] === 'number' ? map[categoryId] : 0;
  if (score > prev) {
    map[categoryId] = score;
    safeWriteJson(HIGH_SCORES_KEY, map);
    return true;
  }
  return false;
}
