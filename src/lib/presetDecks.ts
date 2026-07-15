import type { FlashcardWord } from '../types';

export interface Deck {
  id: string;
  name: string;
  icon: string;
  cards: FlashcardWord[];
}

export const PRESET_DECKS: Deck[] = [
  {
    id: 'greetings',
    name: 'Greetings',
    icon: '👋',
    cards: [
      { word: 'Hola', pronunciation: 'OH-lah', meaning: 'Hello' },
      { word: 'Buenos días', pronunciation: 'BWEH-nos DEE-as', meaning: 'Good morning' },
      { word: 'Buenas tardes', pronunciation: 'BWEH-nas TAR-des', meaning: 'Good afternoon' },
      { word: 'Buenas noches', pronunciation: 'BWEH-nas NOH-ches', meaning: 'Good night' },
      { word: '¿Cómo estás?', pronunciation: 'KOH-mo es-TAS', meaning: 'How are you?' },
      { word: 'Muy bien', pronunciation: 'mwee BYEN', meaning: 'Very well' },
      { word: 'Por favor', pronunciation: 'por fa-BOR', meaning: 'Please' },
      { word: 'Gracias', pronunciation: 'GRA-syas', meaning: 'Thank you' },
      { word: 'De nada', pronunciation: 'deh NAH-dah', meaning: "You're welcome" },
      { word: 'Adiós', pronunciation: 'ah-DYOS', meaning: 'Goodbye' },
    ],
  },
  {
    id: 'food',
    name: 'Food',
    icon: '🍽️',
    cards: [
      { word: 'El pan', pronunciation: 'el PAN', meaning: 'Bread' },
      { word: 'El agua', pronunciation: 'el AH-gwah', meaning: 'Water' },
      { word: 'El café', pronunciation: 'el kah-FEH', meaning: 'Coffee' },
      { word: 'La leche', pronunciation: 'lah LEH-cheh', meaning: 'Milk' },
      { word: 'El arroz', pronunciation: 'el ah-RROS', meaning: 'Rice' },
      { word: 'El pollo', pronunciation: 'el POH-yo', meaning: 'Chicken' },
      { word: 'La fruta', pronunciation: 'lah FROO-tah', meaning: 'Fruit' },
      { word: 'La verdura', pronunciation: 'lah ver-DOO-rah', meaning: 'Vegetable' },
      { word: 'El desayuno', pronunciation: 'el deh-sah-YOO-noh', meaning: 'Breakfast' },
      { word: 'La cena', pronunciation: 'lah SEH-nah', meaning: 'Dinner' },
    ],
  },
  {
    id: 'travel',
    name: 'Travel',
    icon: '✈️',
    cards: [
      { word: 'El aeropuerto', pronunciation: 'el ah-eh-roh-PWER-toh', meaning: 'Airport' },
      { word: 'El hotel', pronunciation: 'el oh-TEL', meaning: 'Hotel' },
      { word: 'El taxi', pronunciation: 'el TAK-see', meaning: 'Taxi' },
      { word: 'La estación', pronunciation: 'lah es-tah-SYON', meaning: 'Station' },
      { word: 'El billete', pronunciation: 'el bee-YEH-teh', meaning: 'Ticket' },
      { word: '¿Dónde está?', pronunciation: 'DON-deh es-TAH', meaning: 'Where is it?' },
      { word: 'El pasaporte', pronunciation: 'el pah-sah-POR-teh', meaning: 'Passport' },
      { word: 'La maleta', pronunciation: 'lah mah-LEH-tah', meaning: 'Suitcase' },
      { word: 'El mapa', pronunciation: 'el MAH-pah', meaning: 'Map' },
      { word: 'La playa', pronunciation: 'lah PLAH-yah', meaning: 'Beach' },
    ],
  },
  {
    id: 'numbers',
    name: 'Numbers',
    icon: '🔢',
    cards: [
      { word: 'Uno', pronunciation: 'OO-noh', meaning: 'One' },
      { word: 'Dos', pronunciation: 'DOS', meaning: 'Two' },
      { word: 'Tres', pronunciation: 'TRES', meaning: 'Three' },
      { word: 'Cuatro', pronunciation: 'KWAH-troh', meaning: 'Four' },
      { word: 'Cinco', pronunciation: 'SEEN-koh', meaning: 'Five' },
      { word: 'Seis', pronunciation: 'SAYS', meaning: 'Six' },
      { word: 'Siete', pronunciation: 'SYEH-teh', meaning: 'Seven' },
      { word: 'Ocho', pronunciation: 'OH-choh', meaning: 'Eight' },
      { word: 'Nueve', pronunciation: 'NWEH-beh', meaning: 'Nine' },
      { word: 'Diez', pronunciation: 'DYETH', meaning: 'Ten' },
    ],
  },
];
