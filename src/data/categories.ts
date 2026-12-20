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
      'Matrix',
      'Spider-Man',
      'Batman',
      'Frozen',
      'Toy Story',
      'Shrek',
      'Buscando a Nemo',
      'Coco',
      'Encanto',
      'El Padrino',
      'Star Wars',
      'Indiana Jones',
      'Volver al Futuro',
      'Rocky',
      'Rápidos y Furiosos',
      'Los Vengadores',
      'Piratas del Caribe',
      'El Señor de los Anillos',
      'Tiburón',
      'E.T.',
      'Forrest Gump',
      'Gladiador',
      'El Exorcista',
      'Mi Pobre Angelito',
      'Karate Kid',
      'Superman',
      'Barbie',
      'Oppenheimer',
      'Intensamente',
      'Monsters Inc.',
      'Los Increíbles',
      'Ratatouille',
      'Wall-E',
      'Up',
      'Kung Fu Panda',
      'La Era de Hielo',
      'Madagascar',
      'Mi Villano Favorito',
      'Jumanji',
      'Hombres de Negro',
      'Cazafantasmas',
      'La Máscara',
      'El Lobo de Wall Street',
      'John Wick',
      'Misión Imposible'
    ]
  },
  {
    id: 'artistas',
    name: 'Artistas Famosos',
    icon: '🎤',
    color: '#a855f7',
    accent: '#d8b4fe',
    words: [
      'Michael Jackson',
      'Shakira',
      'Bad Bunny',
      'Taylor Swift',
      'Freddie Mercury',
      'Elvis Presley',
      'Madonna',
      'Beyoncé',
      'Rihanna',
      'Lady Gaga',
      'Karol G',
      'Daddy Yankee',
      'Luis Miguel',
      'Juan Gabriel',
      'Selena',
      'Celia Cruz',
      'Chayanne',
      'Ricky Martin',
      'Marc Anthony',
      'Maluma',
      'J Balvin',
      'Peso Pluma',
      'Rosalía',
      'Enrique Iglesias',
      'Romeo Santos',
      'Eminem',
      'Snoop Dogg',
      'Bruno Mars',
      'Ed Sheeran',
      'Adele',
      'Justin Bieber',
      'Dua Lipa',
      'The Weeknd',
      'Billie Eilish',
      'Bob Marley',
      'John Lennon',
      'Leonardo DiCaprio',
      'Tom Cruise',
      'Johnny Depp',
      'Will Smith',
      'Dwayne Johnson',
      'Brad Pitt',
      'Angelina Jolie',
      'Scarlett Johansson',
      'Jackie Chan',
      'Arnold Schwarzenegger',
      'Jim Carrey',
      'Adam Sandler',
      'Frida Kahlo',
      'Pablo Picasso'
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
      'Sartén',
      'Cuchillo',
      'Tenedor',
      'Cuchara',
      'Sacacorchos',
      'Abrelatas',
      'Almohada',
      'Cobija',
      'Colchón',
      'Sofá',
      'Televisor',
      'Control remoto',
      'Ventilador',
      'Aire acondicionado',
      'Lámpara',
      'Espejo',
      'Cepillo de dientes',
      'Pasta dental',
      'Secador de pelo',
      'Toalla',
      'Ducha',
      'Inodoro',
      'Jabón',
      'Reloj despertador',
      'Cortina',
      'Alfombra',
      'Silla',
      'Mesa',
      'Estufa',
      'Horno',
      'Basurero',
      'Perchero',
      'Llave',
      'Candado',
      'Tijeras',
      'Martillo',
      'Destornillador',
      'Escalera',
      'Maceta',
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
      'Champion',
      'Zara',
      'H&M',
      'Pull&Bear',
      'Bershka',
      'Stradivarius',
      'Mango',
      'Uniqlo',
      'Shein',
      'Forever 21',
      'Gap',
      'Levi’s',
      'Wrangler',
      'Diesel',
      'Guess',
      'Calvin Klein',
      'Tommy Hilfiger',
      'Ralph Lauren',
      'Lacoste',
      'Hugo Boss',
      'Gucci',
      'Louis Vuitton',
      'Prada',
      'Balenciaga',
      'Versace',
      'Dior',
      'Chanel',
      'Dolce & Gabbana',
      'Armani',
      'Burberry',
      'Fendi',
      'Supreme',
      'The North Face',
      'Columbia',
      'Victoria’s Secret'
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
      'Cabello',
      'Frente',
      'Cejas',
      'Pestañas',
      'Ojos',
      'Nariz',
      'Orejas',
      'Mejillas',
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
      'Abdomen',
      'Cadera',
      'Brazos',
      'Axila',
      'Codo',
      'Antebrazo',
      'Muñeca',
      'Mano',
      'Palma',
      'Dedos',
      'Pulgar',
      'Uñas',
      'Nudillos',
      'Piernas',
      'Muslo',
      'Rodilla',
      'Pantorrilla',
      'Tobillo',
      'Pie',
      'Talón',
      'Planta del pie',
      'Corazón',
      'Pulmones',
      'Cerebro'
    ]
  },
  {
    id: 'animales',
    name: 'Animales',
    icon: '🦁',
    color: '#22c55e',
    accent: '#86efac',
    words: [
      'León',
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
      'Flamenco',
      'Avestruz',
      'Gallina',
      'Pato',
      'Perro',
      'Gato',
      'Caballo',
      'Vaca',
      'Cerdo',
      'Oveja',
      'Conejo',
      'Ratón',
      'Murciélago',
      'Oso',
      'Panda',
      'Koala',
      'Lobo',
      'Zorro',
      'Cebra',
      'Hipopótamo',
      'Rinoceronte',
      'Camello',
      'Mariposa',
      'Abeja',
      'Araña',
      'Caracol'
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
      'Lucha libre',
      'Golf',
      'Bolos',
      'Ciclismo',
      'Atletismo',
      'Salto con pértiga',
      'Gimnasia',
      'Surf',
      'Esquí',
      'Snowboard',
      'Patinaje sobre hielo',
      'Skateboarding',
      'Hockey',
      'Rugby',
      'Fútbol americano',
      'Esgrima',
      'Tiro con arco',
      'Levantamiento de pesas',
      'Remo',
      'Escalada',
      'Tenis de mesa',
      'Bádminton',
      'Clavados',
      'Equitación',
      'Fórmula 1',
      'Motocross',
      'Yoga',
      'CrossFit',
      'Paracaidismo',
      'Buceo',
      'Billar'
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
      'Hot dog',
      'Sushi',
      'Espagueti',
      'Lasaña',
      'Empanada',
      'Arepa',
      'Ceviche',
      'Paella',
      'Burrito',
      'Nachos',
      'Papas fritas',
      'Pollo frito',
      'Sopa',
      'Ensalada',
      'Sándwich',
      'Huevo frito',
      'Panqueques',
      'Helado',
      'Pastel',
      'Dona',
      'Chocolate',
      'Palomitas de maíz',
      'Algodón de azúcar',
      'Churro',
      'Sandía',
      'Plátano',
      'Piña',
      'Limón',
      'Fresa',
      'Uvas',
      'Coco',
      'Maíz',
      'Chile picante',
      'Café',
      'Refresco',
      'Cerveza',
      'Vino',
      'Tequila',
      'Batido',
      'Té caliente',
      'Agua de coco',
      'Chicle'
    ]
  },
  {
    id: 'profesiones',
    name: 'Profesiones',
    icon: '👩‍⚕️',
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
      'Chef',
      'Mesero',
      'Panadero',
      'Maestro',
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
      'DJ',
      'Actor',
      'Payaso',
      'Mago',
      'Veterinario',
      'Granjero',
      'Pescador',
      'Marinero',
      'Taxista',
      'Cartero',
      'Periodista',
      'Programador',
      'Científico',
      'Detective',
      'Salvavidas',
      'Entrenador'
    ]
  },
  {
    id: 'todas',
    name: 'Todas Mezcladas',
    icon: '🎲',
    color: '#38bdf8',
    accent: '#bae6fd',
    words: [],
    isMix: true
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
