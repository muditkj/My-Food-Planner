export type AppLanguage = 'en' | 'hi';

/**
 * Exact Romanized transliterations (NOT translations) for the 11 initial
 * Recipe Master categories. Menu labels remain English-only in English mode.
 */
export const CATEGORY_TRANSLITERATIONS: Record<string, string> = {
  'दाल': 'Dal',
  'सब्जी तरी वाली': 'Sabzi Tari Wali',
  'सब्जी सूखी': 'Sabzi Sukhi',
  'गर्मी की सब्जियां': 'Garmi Ki Sabziyan',
  'नाश्ता': 'Nashta',
  'मिठाई': 'Mithai',
  'नमकीन': 'Namkeen',
  'चटनी': 'Chutney',
  'मसाले': 'Masale',
  'अचार': 'Achar',
  'अन्य': 'Other',
};

/**
 * Exact Romanized transliterations (NOT translations) for all 56 initial
 * Recipe Master entries — e.g. पोहा -> Poha, केला -> Kela, धनिया -> Dhaniya.
 */
export const RECIPE_TRANSLITERATIONS: Record<string, string> = {
  // 1. दाल (Dal)
  'छोले': 'Chole',
  'राजमा': 'Rajma',
  'अरहर दाल': 'Arhar Dal',
  'मूंग धुली': 'Moong Dhuli',
  'मूंग साबुत': 'Moong Sabut',
  'चना दाल': 'Chana Dal',
  'मसूर दाल': 'Masoor Dal',
  'मूंग छिलका': 'Moong Chilka',
  'उड़द': 'Urad',
  'खिचड़ी': 'Khichdi',
  'दाल चावल': 'Dal Chawal',

  // 2. सब्जी तरी वाली (Sabzi Tari Wali)
  'केला ग्रेवी (कच्चे केले की तरी वाली सब्जी)': 'Kela Gravy (Kachche Kele Ki Tari Wali Sabzi)',
  'मटर': 'Matar',
  'पनीर': 'Paneer',
  'पालक साग': 'Palak Saag',

  // 3. सब्जी सूखी (Sabzi Sukhi)
  'सूखा केला': 'Sukha Kela',
  'केला मटर': 'Kela Matar',
  'केला मेथी': 'Kela Methi',
  'आंवला शिमला मिर्च': 'Amla Shimla Mirch',
  'मोटी मिर्च आंवला': 'Moti Mirch Amla',

  // 4. गर्मी की सब्जियां (Garmi Ki Sabziyan)
  'लौकी': 'Lauki',
  'तोरी': 'Tori',
  'टिंडा': 'Tinda',
  'परवल': 'Parwal',
  'भिंडी': 'Bhindi',
  'लोबिया फली': 'Lobia Phali',
  'फ्रांस बीन': 'Frans Bean',

  // 5. नाश्ता (Nashta)
  'पोहा': 'Poha',
  'इडली': 'Idli',
  'उपमा': 'Upma',
  'ढोकला': 'Dhokla',
  'पकौड़ी': 'Pakodi',
  'अप्पम': 'Appam',
  'केले की टिक्की': 'Kele Ki Tikki',

  // 6. मिठाई (Mithai)
  'काजू बर्फी': 'Kaju Barfi',
  'मूंगफली बर्फी': 'Moongfali Barfi',
  'मखाना खीर': 'Makhana Kheer',
  'चावल खीर': 'Chawal Kheer',
  'मीठे जवे': 'Meethe Jawe',
  'गुड़ चना पट्टी': 'Gud Chana Patti',
  'गुड़ चना पट्टी': 'Gud Chana Patti',
  'तिल लड्डू': 'Til Laddu',
  'नारियल बर्फी': 'Nariyal Barfi',
  'बेसन हलवा': 'Besan Halwa',
  'सूजी हलवा': 'Suji Halwa',

  // 7. नमकीन (Namkeen)
  'पोहा नमकीन': 'Poha Namkeen',
  'बेसन पारे': 'Besan Pare',
  'मठरी': 'Mathri',
  'केले के चिप्स': 'Kele Ke Chips',
  'मखाने भुने': 'Makhane Bhune',
  'भुने चने': 'Bhune Chane',
  'ओट्स मिक्स नमकीन': 'Oats Mix Namkeen',

  // 8. चटनी (Chutney)
  'आंवला चटनी': 'Amla Chutney',
  'सेब जैम (Jam)': 'Seb Jam',
  'धनिया चटनी': 'Dhaniya Chutney',
  'आंवला मिर्च चटनी': 'Amla Mirch Chutney',
  'आंवला च्यवनप्राश': 'Amla Chyawanprash',
};

// Reverse lookup maps so recipes/categories saved in English also display nicely in Hindi mode
const RECIPE_REVERSE_MAP: Record<string, string> = {};
for (const [hi, en] of Object.entries(RECIPE_TRANSLITERATIONS)) {
  const key = en.trim().toLowerCase();
  if (!RECIPE_REVERSE_MAP[key]) {
    RECIPE_REVERSE_MAP[key] = hi;
  }
}

const CATEGORY_REVERSE_MAP: Record<string, string> = {};
for (const [hi, en] of Object.entries(CATEGORY_TRANSLITERATIONS)) {
  const key = en.trim().toLowerCase();
  if (!CATEGORY_REVERSE_MAP[key]) {
    CATEGORY_REVERSE_MAP[key] = hi;
  }
}

export function getDisplayCategoryName(rawName: string, lang: AppLanguage): string {
  const trimmed = rawName.trim();
  if (lang === 'en') {
    return CATEGORY_TRANSLITERATIONS[trimmed] ?? trimmed;
  }
  return CATEGORY_REVERSE_MAP[trimmed.toLowerCase()] ?? trimmed;
}

export function getDisplayRecipeName(rawName: string, lang: AppLanguage): string {
  const trimmed = rawName.trim();
  if (lang === 'en') {
    return RECIPE_TRANSLITERATIONS[trimmed] ?? trimmed;
  }
  return RECIPE_REVERSE_MAP[trimmed.toLowerCase()] ?? trimmed;
}

/**
 * Matches search query against both raw stored name and its transliterated form
 * so searching "poha", "kela", "dhaniya", or "पोहा" always finds the recipe instantly.
 */
export function matchesRecipeQuery(rawName: string, query: string): boolean {
  const q = query.trim().toLowerCase();
  if (!q) return true;
  const rawLower = rawName.trim().toLowerCase();
  if (rawLower.includes(q)) return true;
  const enForm = (RECIPE_TRANSLITERATIONS[rawName.trim()] ?? '').toLowerCase();
  if (enForm && enForm.includes(q)) return true;
  const hiForm = (RECIPE_REVERSE_MAP[rawLower] ?? '').toLowerCase();
  if (hiForm && hiForm.includes(q)) return true;
  return false;
}
