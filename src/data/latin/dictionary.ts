import rawDict from './dictionaryData.json';
import rawTranslations from './translationsData.json';
import type { LatinDictEntry, LatinTranslationItem } from './types';

export const LATIN_DICTIONARY: LatinDictEntry[] = rawDict as LatinDictEntry[];

/** Ders 1–6: Vize müfredatı kelimeleri */
export const LATIN_VIZE_WORDS: LatinDictEntry[] = LATIN_DICTIONARY.filter(
  (w) => w.examPeriod === 'vize'
);

/** Ders 9–14: Vize sonrası Final yeni kelimeleri */
export const LATIN_FINAL_NEW_WORDS: LatinDictEntry[] = LATIN_DICTIONARY.filter(
  (w) => w.examPeriod === 'final'
);

export const LATIN_DICT_BY_ID: Record<string, LatinDictEntry> = Object.fromEntries(
  LATIN_DICTIONARY.map((d) => [d.id, d])
);

export const LATIN_DICT_BY_SEARCH: Record<string, LatinDictEntry> = {};
for (const d of LATIN_DICTIONARY) {
  if (!LATIN_DICT_BY_SEARCH[d.searchLatin]) {
    LATIN_DICT_BY_SEARCH[d.searchLatin] = d;
  }
}

export const LATIN_TRANSLATIONS: LatinTranslationItem[] =
  rawTranslations as LatinTranslationItem[];

export const LATIN_POS_LABELS: Record<string, string> = {
  isim: 'İsim',
  fiil: 'Fiil',
  sifat: 'Sıfat',
  zarf: 'Zarf',
  edat: 'Edat',
  baglac: 'Bağlaç',
  zamir: 'Zamir',
  unlem: 'Ünlem',
};
