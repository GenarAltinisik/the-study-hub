import type { WordPOS } from '../types';

export type LatinExamPeriod = 'vize' | 'final';

export interface LatinDictEntry {
  id: string;
  /** Tam sözlük başlığı (ör. "agricola, -ae, m." veya "amo, -āre, -āvi, -ātum, 1, v.") */
  latin: string;
  /** Yalın ana kelime */
  headword: string;
  /** Makronsuz küçük harf arama anahtarı */
  searchLatin: string;
  pos: WordPOS;
  gender?: string | null;
  /** Çekim veya sözcük grubu (ör. "1. Grup İsim (-ae)", "3. Grup Fiil (-ere)") */
  group: string;
  meaningTr: string;
  lessons: number[];
  firstLesson: number;
  /** Ders 1–6: 'vize', Ders 9–14: 'final' */
  examPeriod: LatinExamPeriod;
  letter: string;
}

export interface LatinTranslationItem {
  id: string;
  direction: 'lat2tr' | 'tr2lat';
  lesson: number;
  sourceDeck: string;
  examPeriod: LatinExamPeriod;
  latin: string;
  turkish: string;
}
