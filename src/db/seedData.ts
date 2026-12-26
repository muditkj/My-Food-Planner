export interface InitialCategorySeed {
  id: number;
  name: string;
  displayOrder: number;
  recipes: string[];
}

export const INITIAL_SEED_VERSION = 1;

/**
 * Exact initial Recipe Master data requested by the user.
 * Only recipe names are stored — preparation method, ingredients,
 * YouTube URL, and remarks intentionally remain empty strings.
 */
export const INITIAL_RECIPE_MASTER_SEED: InitialCategorySeed[] = [
  {
    id: 1,
    name: 'दाल',
    displayOrder: 1,
    recipes: [
      'छोले',
      'राजमा',
      'अरहर दाल',
      'मूंग धुली',
      'मूंग साबुत',
      'चना दाल',
      'मसूर दाल',
      'मूंग छिलका',
      'उड़द',
      'खिचड़ी',
      'दाल चावल',
    ],
  },
  {
    id: 2,
    name: 'सब्जी तरी वाली',
    displayOrder: 2,
    recipes: [
      'केला ग्रेवी (कच्चे केले की तरी वाली सब्जी)',
      'मटर',
      'पनीर',
      'पालक साग',
    ],
  },
  {
    id: 3,
    name: 'सब्जी सूखी',
    displayOrder: 3,
    recipes: [
      'सूखा केला',
      'केला मटर',
      'केला मेथी',
      'आंवला शिमला मिर्च',
      'मोटी मिर्च आंवला',
    ],
  },
  {
    id: 4,
    name: 'गर्मी की सब्जियां',
    displayOrder: 4,
    recipes: [
      'लौकी',
      'तोरी',
      'टिंडा',
      'परवल',
      'भिंडी',
      'लोबिया फली',
      'फ्रांस बीन',
    ],
  },
  {
    id: 5,
    name: 'नाश्ता',
    displayOrder: 5,
    recipes: [
      'पोहा',
      'इडली',
      'उपमा',
      'ढोकला',
      'पकौड़ी',
      'अप्पम',
      'केले की टिक्की',
    ],
  },
  {
    id: 6,
    name: 'मिठाई',
    displayOrder: 6,
    recipes: [
      'काजू बर्फी',
      'मूंगफली बर्फी',
      'मखाना खीर',
      'चावल खीर',
      'मीठे जवे',
      'गुड़ चना पट्टी',
      'तिल लड्डू',
      'नारियल बर्फी',
      'बेसन हलवा',
      'सूजी हलवा',
    ],
  },
  {
    id: 7,
    name: 'नमकीन',
    displayOrder: 7,
    recipes: [
      'पोहा नमकीन',
      'बेसन पारे',
      'मठरी',
      'केले के चिप्स',
      'मखाने भुने',
      'भुने चने',
      'ओट्स मिक्स नमकीन',
    ],
  },
  {
    id: 8,
    name: 'चटनी',
    displayOrder: 8,
    recipes: [
      'आंवला चटनी',
      'सेब जैम (Jam)',
      'धनिया चटनी',
      'आंवला मिर्च चटनी',
      'आंवला च्यवनप्राश',
    ],
  },
  {
    id: 9,
    name: 'मसाले',
    displayOrder: 9,
    recipes: [],
  },
  {
    id: 10,
    name: 'अचार',
    displayOrder: 10,
    recipes: [],
  },
  {
    id: 11,
    name: 'अन्य',
    displayOrder: 11,
    recipes: [],
  },
];
