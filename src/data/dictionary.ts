import rawDict from './dictionaryData.json';
import type { DictEntry } from './types';

export const DICTIONARY: DictEntry[] = rawDict as unknown as DictEntry[];

export function normalizeGreek(input: string): string {
  return input
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/ς/g, 'σ')
    .replace(/['’\-.,·;!?]/g, '')
    .trim();
}

export function normalizeSearch(input: string): string {
  return input
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/ς/g, 'σ')
    .replace(/ı/g, 'i')
    .trim();
}

export const GREEK_ALPHABET = [
  'α', 'β', 'γ', 'δ', 'ε', 'ζ', 'η', 'θ',
  'ι', 'κ', 'λ', 'μ', 'ν', 'ξ', 'ο', 'π',
  'ρ', 'σ', 'τ', 'υ', 'φ', 'χ', 'ψ', 'ω',
];

export const POS_LABELS: Record<string, string> = {
  fiil: 'Fiil',
  isim: 'İsim',
  sifat: 'Sıfat',
  zarf: 'Zarf',
  edat: 'Edat',
  baglac: 'Bağlaç',
  zamir: 'Zamir',
  unlem: 'Ünlem',
  ozel_isim: 'Özel İsim',
  onek: 'Önek',
};

export const EXAM_WORDS = DICTIONARY.filter((d) => d.inFinalExam);
export const ORANGE_EXEMPT_WORDS = DICTIONARY.filter((d) => d.pdfColor === 'orange');
