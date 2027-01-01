import { DICTIONARY } from './dictionary';
import { READING_TEXTS } from './readings';
import { EXACT_LEXICON, NORM_LEXICON, cleanSurface, stripDiacritics } from './syntaxLexicon';
import {
  CURATED_WORD_EXERCISES,
  SENTENCE_PLACEMENT_EXERCISES,
  SYLLABLE_EXERCISES,
  composeGreekLetter,
  parseWordLetters,
  type LetterAccent,
  type LetterMarks,
  type SentencePlacementExercise,
  type SyllableCategory,
  type SyllableExercise,
  type WordPlaceCategory,
  type WordPlacementExercise,
} from './prosodyData';

/* ============================================================
   GENEL YARDIMCILAR & KARIŞTIRMA (SHUFFLE)
   ============================================================ */

export function shuffleArray<T>(items: readonly T[]): T[] {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/** Makron (\u0304) ve breve (\u0306) işaretlerini temizler, saf NFC politonik döndürür */
export function cleanPolytonic(raw: string): string {
  return raw
    .normalize('NFD')
    .replace(/[\u0304\u0306]/g, '')
    .normalize('NFC');
}

const VOWELS = new Set(['α', 'ε', 'η', 'ι', 'ο', 'υ', 'ω']);
const REAL_DIPHTHONGS = new Set(['αι', 'ει', 'οι', 'αυ', 'ευ', 'ου', 'υι', 'ηυ']);
const LONG_SINGLE_VOWELS = new Set(['η', 'ω']);
const SHORT_SINGLE_VOWELS = new Set(['ε', 'ο']);

interface Grapheme {
  raw: string;
  base: string;
  low: string;
  marks: string;
  isVowel: boolean;
}

function toGraphemes(word: string): Grapheme[] {
  const nfd = word.normalize('NFD');
  const out: Grapheme[] = [];
  for (const ch of nfd) {
    if (/[\u0300-\u036f]/.test(ch)) {
      if (out.length > 0) {
        out[out.length - 1].raw += ch;
        out[out.length - 1].marks += ch;
      }
    } else {
      const low = ch.toLowerCase();
      out.push({
        raw: ch,
        base: ch,
        low,
        marks: '',
        isVowel: VOWELS.has(low),
      });
    }
  }
  return out.map((g) => ({ ...g, raw: g.raw.normalize('NFC') }));
}

function stripAccentFromChar(ch: string): string {
  return ch
    .normalize('NFD')
    .replace(/[\u0300\u0301\u0342]/g, '')
    .normalize('NFC');
}

function stripAllAccents(word: string): string {
  return word
    .normalize('NFD')
    .replace(/[\u0300\u0301\u0342]/g, '')
    .normalize('NFC');
}

function countAccents(word: string): number {
  const nfd = word.normalize('NFD');
  const m = nfd.match(/[\u0300\u0301\u0342]/g);
  return m ? m.length : 0;
}

function hasAsper(word: string): boolean {
  return word.normalize('NFD').includes('\u0314');
}

function hasLenis(word: string): boolean {
  return word.normalize('NFD').includes('\u0313');
}

function hasIotaSub(word: string): boolean {
  return word.normalize('NFD').includes('\u0345');
}

/* ============================================================
   KLASİK ATTİKA YUNANCASI HECELEME MOTORU (100% KURALA UYGUN)
   ============================================================ */

/** Eski Yunanca kelime başında gelebilen ünsüz kümeleri (Smyth §140) */
const VALID_ONSETS = new Set([
  'βδ', 'βλ', 'βρ',
  'γλ', 'γν', 'γρ',
  'δμ', 'δν', 'δρ',
  'θλ', 'θν', 'θρ',
  'κλ', 'κμ', 'κν', 'κρ', 'κτ',
  'μν',
  'πλ', 'πν', 'πρ', 'πτ',
  'σβ', 'σθ', 'σκ', 'σκλ', 'σκρ', 'σμ', 'σπ', 'σπλ', 'σπρ', 'στ', 'στρ', 'σφ', 'σφρ', 'σχ',
  'τλ', 'τμ', 'τρ',
  'φθ', 'φλ', 'φρ',
  'χθ', 'χλ', 'χν', 'χρ',
]);

const S_STOP_ONSETS = new Set(['σπ', 'στ', 'σκ', 'σθ', 'σφ', 'σχ', 'στρ', 'σπλ', 'σπρ', 'σκλ', 'σκρ']);

/** Etimolojik ön ek sınırları (yalnızca gerçek bileşik fiil/isimlerde uygulanır) */
const KNOWN_COMPOUND_SPLITS: { prefix: string; minRestLen: number; altPhonetic?: boolean }[] = [
  { prefix: 'προσ', minRestLen: 3, altPhonetic: true },
  { prefix: 'εἰσ', minRestLen: 3, altPhonetic: true },
  { prefix: 'ἐκ', minRestLen: 3 },
  { prefix: 'ἐξ', minRestLen: 3, altPhonetic: true },
  { prefix: 'ἐμ', minRestLen: 4 },
  { prefix: 'συλ', minRestLen: 4 },
  { prefix: 'συν', minRestLen: 4 },
  { prefix: 'συμ', minRestLen: 4 },
];

interface Nucleus {
  start: number; // grapheme index inclusive
  end: number;   // grapheme index inclusive (same as start for single vowel, start+1 for diphthong)
  isDiphthong: boolean;
  textLow: string;
}

function findNuclei(gs: Grapheme[]): Nucleus[] {
  const nuclei: Nucleus[] = [];
  let i = 0;
  while (i < gs.length) {
    if (!gs[i].isVowel) {
      i++;
      continue;
    }
    if (i + 1 < gs.length && gs[i + 1].isVowel) {
      const pair = gs[i].low + gs[i + 1].low;
      const firstHasDia = /[\u0300\u0301\u0342\u0313\u0314]/.test(gs[i].marks);
      const secondHasDiaeresis = gs[i + 1].marks.includes('\u0308');
      const firstHasIotaSub = gs[i].marks.includes('\u0345');
      if (REAL_DIPHTHONGS.has(pair) && !firstHasDia && !secondHasDiaeresis && !firstHasIotaSub) {
        nuclei.push({ start: i, end: i + 1, isDiphthong: true, textLow: pair });
        i += 2;
        continue;
      }
    }
    nuclei.push({ start: i, end: i, isDiphthong: false, textLow: gs[i].low });
    i++;
  }
  return nuclei;
}

export interface SyllabifyResult {
  syllables: string[];
  altSyllables?: string[][];
  category: Exclude<SyllableCategory, 'all'>;
  ruleTip: string;
}

export function syllabifyGreek(word: string): SyllabifyResult {
  const gs = toGraphemes(word);
  const nuclei = findNuclei(gs);

  if (nuclei.length <= 1) {
    return {
      syllables: [word],
      category: 'basic',
      ruleTip: 'Tek heceli sözcük — bölünmez!',
    };
  }

  const cuts: number[] = [];
  let altCuts: number[] | null = null;
  let hasDouble = false;
  let hasDiphthong = nuclei.some((n) => n.isDiphthong);
  let hasCluster = false;
  let hasCompound = false;
  const tipParts: string[] = [];

  // İlk ön ek sınırını tespit et (ör. εἰσ-ά-γει, προσ-χω-ρεῖ, ἐκ-φέ-ρειν)
  const wordLowNoAcc = stripAllAccents(word).toLowerCase();
  let forcedFirstCut: number | null = null;
  let phoneticFirstCut: number | null = null;

  for (const cp of KNOWN_COMPOUND_SPLITS) {
    const prefLen = toGraphemes(cp.prefix).length;
    if (wordLowNoAcc.startsWith(cp.prefix) && gs.length - prefLen >= cp.minRestLen) {
      // Gerçekten ilk iki çekirdek arasında mı?
      if (prefLen > nuclei[0].end && prefLen <= nuclei[1].start) {
        forcedFirstCut = prefLen;
        hasCompound = true;
        if (cp.altPhonetic) {
          // Fonetik bölünme (ör. εἰ-σά-γει veya προ-σχω-ρεῖ)
          const cStart = nuclei[0].end + 1;
          const cEnd = nuclei[1].start - 1;
          const cLow = gs.slice(cStart, cEnd + 1).map((g) => g.low).join('');
          if (cLow.length === 1 || VALID_ONSETS.has(cLow)) {
            phoneticFirstCut = cStart;
          }
        }
      }
      break;
    }
  }

  // Ön ek tanıma (κατ-, ἀνα-, ἀπο-, ἐπα- gibi 2 heceli bileşikler)
  if (!hasCompound && /^(κατα|ἀνα|ἀπο|παρα|μετα|ὑπο|ἐπι|δια|περι|ἐξε|εἰσ)/.test(wordLowNoAcc) && nuclei.length >= 3) {
    // yalnızca kategori etiketi için; standart heceleme kuralları zaten doğru böler
    if (/^(κατα|ἀνα|ἐξε|εἰσ)/.test(wordLowNoAcc)) hasCompound = true;
  }

  for (let k = 0; k < nuclei.length - 1; k++) {
    const cStart = nuclei[k].end + 1;
    const cEnd = nuclei[k + 1].start - 1;
    const cCount = cEnd - cStart + 1;

    if (k === 0 && forcedFirstCut !== null) {
      cuts.push(forcedFirstCut);
      if (phoneticFirstCut !== null && phoneticFirstCut !== forcedFirstCut) {
        if (!altCuts) altCuts = [...cuts.slice(0, -1), phoneticFirstCut];
      }
      tipParts.push('Bileşik ön ek sınırından bölünür.');
      continue;
    }

    if (cCount <= 0) {
      cuts.push(nuclei[k + 1].start);
      if (altCuts) altCuts.push(nuclei[k + 1].start);
      tipParts.push('İki ünlü diftong oluşturmadığı için yan yana bölünür.');
      continue;
    }

    if (cCount === 1) {
      cuts.push(cStart);
      if (altCuts) altCuts.push(cStart);
      continue;
    }

    // 2 veya daha fazla ünsüz
    const cluster = gs.slice(cStart, cEnd + 1).map((g) => g.low);
    const clusterStr = cluster.join('');

    if (cCount === 2 && cluster[0] === cluster[1]) {
      hasDouble = true;
      cuts.push(cStart + 1);
      if (altCuts) altCuts.push(cStart + 1);
      tipParts.push(`Çift ünsüz (${clusterStr}) tam ortadan bölünür.`);
      continue;
    }

    hasCluster = true;

    if (VALID_ONSETS.has(clusterStr)) {
      cuts.push(cStart);
      if (S_STOP_ONSETS.has(clusterStr)) {
        if (!altCuts) altCuts = [...cuts.slice(0, -1), cStart + 1];
        else altCuts.push(cStart + 1);
      } else if (altCuts) {
        altCuts.push(cStart);
      }
      tipParts.push(`${clusterStr} kümesi kelime başlattığı için birlikte sağa geçer.`);
      continue;
    }

    // 3+ ünsüzde sağdaki 2 (veya 3) ünsüz geçerli başlangıç mı? (ör. ν-θρ, ν-δρ, μ-πρ)
    let splitAt = cStart + cCount - 1; // varsayılan: son ünsüz sağa gider
    for (let s = cStart + 1; s < cEnd; s++) {
      const tail = gs.slice(s, cEnd + 1).map((g) => g.low).join('');
      if (VALID_ONSETS.has(tail)) {
        splitAt = s;
        break;
      }
    }
    cuts.push(splitAt);
    if (altCuts) altCuts.push(splitAt);
    const leftC = gs.slice(cStart, splitAt).map((g) => g.low).join('');
    const rightC = gs.slice(splitAt, cEnd + 1).map((g) => g.low).join('');
    tipParts.push(`${clusterStr} kümesi ${leftC}-${rightC} diye ayrılır.`);
  }

  const sliceByCuts = (cs: number[]): string[] => {
    const res: string[] = [];
    let prev = 0;
    for (const c of cs) {
      res.push(gs.slice(prev, c).map((g) => g.raw).join(''));
      prev = c;
    }
    res.push(gs.slice(prev).map((g) => g.raw).join(''));
    return res;
  };

  const syllables = sliceByCuts(cuts);
  const altSyllables = altCuts ? [sliceByCuts(altCuts)] : undefined;

  let category: Exclude<SyllableCategory, 'all'> = 'basic';
  if (hasCompound) category = 'compounds';
  else if (hasCluster) category = 'clusters';
  else if (hasDouble || hasDiphthong) category = 'diphthong_double';

  const uniqTips = [...new Set(tipParts)];
  const ruleTip =
    uniqTips.length > 0
      ? uniqTips.slice(0, 2).join(' ')
      : hasDiphthong
      ? 'Gerçek diftonglar bölünmez; tekil ünsüzler daima sonraki heceyi başlatır.'
      : 'İki ünlü arasındaki tekil ünsüzler daima sonraki heceyi başlatır.';

  return { syllables, altSyllables, category, ruleTip };
}

/* ============================================================
   HECE BAZLI VURGU YERLEŞTİRİCİ (ATTİKA ÇEKİM ÜRETİCİSİ)
   ============================================================ */

/**
 * Belirli bir hece indeksindeki çekirdeğe (diftong ise 2. ünlüye!)
 * mevcut spiritus/iotaSub işaretini koruyarak istenen tonu koyar.
 */
function applyAccentToSyllable(wordNoAcc: string, sylIndexFromStart: number, accent: LetterAccent): string {
  const letters = parseWordLetters(wordNoAcc);
  const gs = toGraphemes(wordNoAcc);
  const nuclei = findNuclei(gs);
  if (sylIndexFromStart < 0 || sylIndexFromStart >= nuclei.length) return wordNoAcc;
  const targetIdx = nuclei[sylIndexFromStart].end; // diftongda 2. ünlü!
  return letters
    .map((l, idx) => {
      const m: LetterMarks = idx === targetIdx ? { ...l.target, accent } : { ...l.target, accent: 'none' };
      return composeGreekLetter(l.base, m);
    })
    .join('');
}

interface AccentLoc {
  sylIndex: number;       // 0-indexed soldan
  fromEnd: number;        // 1=ultima, 2=paenultima, 3=antepaenultima
  accent: LetterAccent;
  totalSyls: number;
  penultNucleus?: Nucleus;
}

function inspectWordAccent(word: string): AccentLoc | null {
  const gs = toGraphemes(word);
  const nuclei = findNuclei(gs);
  for (let i = 0; i < nuclei.length; i++) {
    const n = nuclei[i];
    for (let gIdx = n.start; gIdx <= n.end; gIdx++) {
      const mk = gs[gIdx].marks;
      if (mk.includes('\u0342')) {
        return { sylIndex: i, fromEnd: nuclei.length - i, accent: 'circumflexus', totalSyls: nuclei.length, penultNucleus: nuclei[nuclei.length - 2] };
      }
      if (mk.includes('\u0301')) {
        return { sylIndex: i, fromEnd: nuclei.length - i, accent: 'acutus', totalSyls: nuclei.length, penultNucleus: nuclei[nuclei.length - 2] };
      }
      if (mk.includes('\u0300')) {
        return { sylIndex: i, fromEnd: nuclei.length - i, accent: 'gravis', totalSyls: nuclei.length, penultNucleus: nuclei[nuclei.length - 2] };
      }
    }
  }
  return null;
}

/** 2. çekim (-ος/-ον) ve 1. çekim (-η/-α/-ης/-ας) gövde + ek birleştirici */
function inflectPersistent(
  baseForm: string,
  stemEndDrop: number,
  newEnding: string,
  opts: {
    ultimaLong: boolean;
    oxytononCircumflex?: boolean;
    forceUltimaCircumflex?: boolean;
    checkLongPenultForCirc?: boolean;
  }
): string | null {
  const clean = cleanPolytonic(baseForm);
  const acc = inspectWordAccent(clean);
  if (!acc) return null;

  const noAcc = stripAllAccents(clean);
  const gs = toGraphemes(noAcc);
  if (gs.length <= stemEndDrop) return null;
  const stem = gs.slice(0, gs.length - stemEndDrop).map((g) => g.raw).join('');
  const combinedNoAcc = (stem + newEnding).normalize('NFC');
  const newNuclei = findNuclei(toGraphemes(combinedNoAcc));
  const total = newNuclei.length;

  // 1. çekim gen. pl. (-ῶν) zorunlu perispomenon
  if (opts.forceUltimaCircumflex) {
    return applyAccentToSyllable(combinedNoAcc, total - 1, 'circumflexus');
  }

  // Orijinal kelime oxytonon (son hecede acutus) ise:
  if (acc.fromEnd === 1 && acc.accent === 'acutus') {
    const newAcc: LetterAccent = opts.oxytononCircumflex ? 'circumflexus' : 'acutus';
    return applyAccentToSyllable(combinedNoAcc, total - 1, newAcc);
  }

  // Orijinal kelime perispomenon (son hecede circumflex) ise:
  if (acc.fromEnd === 1 && acc.accent === 'circumflexus') {
    return applyAccentToSyllable(combinedNoAcc, total - 1, 'circumflexus');
  }

  // Kök üzerindeki orijinal hece indeksi
  let targetSyl = acc.sylIndex;
  let targetAcc: LetterAccent = acc.accent === 'gravis' ? 'acutus' : acc.accent;

  // Proparoxytonon + uzun son hece → 1 hece sağa (paenultima) kayar!
  if (opts.ultimaLong && total - targetSyl >= 3) {
    targetSyl = total - 2;
    targetAcc = 'acutus';
  }
  // Properispomenon + uzun son hece → paenultima'da acutus'a döner!
  else if (opts.ultimaLong && targetAcc === 'circumflexus' && total - targetSyl === 2) {
    targetAcc = 'acutus';
  }
  // Paenultima uzun (η/ω/diftong) + kısa son hece → σῶτειρα kuralı gereği circumflexus!
  else if (!opts.ultimaLong && opts.checkLongPenultForCirc && total - targetSyl === 2) {
    const penNuc = newNuclei[targetSyl];
    if (penNuc.isDiphthong || LONG_SINGLE_VOWELS.has(penNuc.textLow)) {
      targetAcc = 'circumflexus';
    } else if (!SHORT_SINGLE_VOWELS.has(penNuc.textLow)) {
      // α/ι/υ uzunluğu belirsiz → riskli, üretme!
      return null;
    }
  }

  return applyAccentToSyllable(combinedNoAcc, targetSyl, targetAcc);
}

/* ============================================================
   OTOMATİK İPUCU VE ATHENA AÇIKLAMASI ÜRETİCİSİ
   ============================================================ */

function cleanShortMeaning(raw: string): string {
  return raw
    .replace(/^\([^)]+\)[,\s]*/g, '')
    .replace(/\bpl\.\s.*$/i, '')
    .split(/[;]/)[0]
    .replace(/\.$/, '')
    .trim()
    .slice(0, 62);
}

function spiritusCue(word: string): string {
  const letters = parseWordLetters(word);
  const firstLetter = letters.find((l) => /[α-ωΑ-Ω]/.test(l.base));
  if (!firstLetter) return '';
  if (firstLetter.isInitialRho) return 'başta ρ → asper!';
  if (!firstLetter.isVowel) return '';
  if (firstLetter.base.toLowerCase() === 'υ') return 'başta υ → asper!';
  if (hasAsper(word)) return 'başta h sesi var';
  if (hasLenis(word)) return 'h sesi yok';
  return '';
}

function autoRuleExplanation(word: string, lemma?: string, formTag?: string, extraNote?: string): string {
  const parts: string[] = [];
  if (lemma && formTag) {
    parts.push(`${lemma} (${formTag}) → ${word}.`);
  }
  const letters = parseWordLetters(word);
  const firstLetter = letters.find((l) => /[α-ωΑ-Ω]/.test(l.base));
  if (firstLetter?.isInitialRho) {
    parts.push('Kelime başındaki ρ daima spiritus asper (ῥ) alır.');
  } else if (firstLetter?.isVowel) {
    if (firstLetter.base.toLowerCase() === 'υ') {
      parts.push('Kelime başındaki υ kural gereği daima spiritus asper (῾) alır.');
    } else if (hasAsper(word)) {
      parts.push('Başta nefesli (h) söyleyiş olduğu için spiritus asper (῾) konur.');
    } else if (hasLenis(word)) {
      parts.push('Başta h sesi olmadığı için spiritus lenis (᾿) konur.');
    }
  }

  const acc = inspectWordAccent(word);
  if (!acc) {
    parts.push('Proklitik / vurgusuz biçimdir — ton işareti almaz!');
  } else {
    const posName =
      acc.fromEnd === 1 ? 'son hecede (ultima)' : acc.fromEnd === 2 ? 'sondan 2. hecede (paenultima)' : 'sondan 3. hecede (antepaenultima)';
    const accName =
      acc.accent === 'circumflexus'
        ? 'circumflexus (῀)'
        : acc.accent === 'gravis'
        ? 'gravis (`)'
        : 'acutus (´)';
    parts.push(`Ton ${posName} ${accName} olarak yer alır.`);
  }

  if (hasIotaSub(word)) {
    parts.push('Uzun ünlünün altında iota subscriptum (ᾳ / ῃ / ῳ) unutulmamalı!');
  }
  if (extraNote) parts.push(extraNote);
  return parts.join(' ');
}

/* ============================================================
   DÜZENSİZ ÇEKİM TABLOLARI (MÜFREDATTAKİ 3. ÇEKİM & DÜZENSİZLER)
   ============================================================ */

interface RawFormSpec {
  word: string;
  lemma: string;
  meaning: string;
  formTag: string;
  category: Exclude<WordPlaceCategory, 'all'>;
  note?: string;
}

const IRREGULAR_PARADIGMS: RawFormSpec[] = [
  // 3. çekim sık isimler
  ...([
    ['ἀνδρός', 'gen. sg. (-in)'], ['ἀνδρί', 'dat. sg. (-e/-de)'], ['ἄνδρα', 'acc. sg. (-i)'],
    ['ἄνερ', 'voc. sg. (seslenme)'], ['ἄνδρες', 'nom. pl.'], ['ἀνδρῶν', 'gen. pl.'], ['ἀνδράσιν', 'dat. pl.'], ['ἄνδρας', 'acc. pl.'],
  ] as [string, string][]).map(([word, formTag]) => ({ word, lemma: 'ἀνήρ, ὁ', meaning: 'adam, koca', formTag, category: 'nouns' as const })),

  ...([
    ['γυναικός', 'gen. sg.'], ['γυναικί', 'dat. sg.'], ['γυναῖκα', 'acc. sg.'],
    ['γύναι', 'voc. sg. (seslenme)'], ['γυναῖκες', 'nom. pl.'], ['γυναικῶν', 'gen. pl.'], ['γυναιξίν', 'dat. pl.'], ['γυναῖκας', 'acc. pl.'],
  ] as [string, string][]).map(([word, formTag]) => ({ word, lemma: 'γυνή, ἡ', meaning: 'kadın, eş', formTag, category: 'nouns' as const })),

  ...([
    ['πατρός', 'gen. sg.'], ['πατρί', 'dat. sg.'], ['πατέρα', 'acc. sg.'],
    ['πάτερ', 'voc. sg.'], ['πατέρες', 'nom. pl.'], ['πατέρων', 'gen. pl.'], ['πατράσιν', 'dat. pl.'], ['πατέρας', 'acc. pl.'],
  ] as [string, string][]).map(([word, formTag]) => ({ word, lemma: 'πατήρ, ὁ', meaning: 'baba', formTag, category: 'nouns' as const })),

  ...([
    ['μητρός', 'gen. sg.'], ['μητρί', 'dat. sg.'], ['μητέρα', 'acc. sg.'],
    ['μῆτερ', 'voc. sg.'], ['μητέρες', 'nom. pl.'], ['μητέρων', 'gen. pl.'], ['μητέρας', 'acc. pl.'],
  ] as [string, string][]).map(([word, formTag]) => ({ word, lemma: 'μήτηρ, ἡ', meaning: 'anne', formTag, category: 'nouns' as const })),

  ...([
    ['θυγατρός', 'gen. sg.'], ['θυγατρί', 'dat. sg.'], ['θυγατέρα', 'acc. sg.'],
    ['θύγατερ', 'voc. sg.'], ['θυγατέρες', 'nom. pl.'], ['θυγατέρων', 'gen. pl.'], ['θυγατέρας', 'acc. pl.'],
  ] as [string, string][]).map(([word, formTag]) => ({ word, lemma: 'θυγάτηρ, ἡ', meaning: 'kız (evlat)', formTag, category: 'nouns' as const })),

  ...([
    ['παιδός', 'gen. sg.'], ['παιδί', 'dat. sg.'], ['παῖδα', 'acc. sg.'],
    ['παῖ', 'voc. sg.'], ['παῖδες', 'nom. pl.'], ['παίδων', 'gen. pl.'], ['παισίν', 'dat. pl.'], ['παῖδας', 'acc. pl.'],
  ] as [string, string][]).map(([word, formTag]) => ({ word, lemma: 'παῖς, ὁ/ἡ', meaning: 'çocuk, oğul, köle', formTag, category: 'nouns' as const })),

  ...([
    ['ποδός', 'gen. sg.'], ['ποδί', 'dat. sg.'], ['πόδα', 'acc. sg.'],
    ['πόδες', 'nom. pl.'], ['ποδῶν', 'gen. pl.'], ['ποσίν', 'dat. pl.'], ['πόδας', 'acc. pl.'],
  ] as [string, string][]).map(([word, formTag]) => ({ word, lemma: 'πούς, ὁ', meaning: 'ayak', formTag, category: 'nouns' as const })),

  ...([
    ['κυνός', 'gen. sg.'], ['κυνί', 'dat. sg.'], ['κύνα', 'acc. sg.'],
    ['κύον', 'voc. sg.'], ['κύνες', 'nom. pl.'], ['κυνῶν', 'gen. pl.'], ['κυσίν', 'dat. pl.'], ['κύνας', 'acc. pl.'],
  ] as [string, string][]).map(([word, formTag]) => ({ word, lemma: 'κύων, ὁ/ἡ', meaning: 'köpek', formTag, category: 'nouns' as const })),

  ...([
    ['βοός', 'gen. sg.'], ['βοῦν', 'acc. sg.'], ['βόες', 'nom. pl.'], ['βοῶν', 'gen. pl.'], ['βουσίν', 'dat. pl.'],
  ] as [string, string][]).map(([word, formTag]) => ({ word, lemma: 'βοῦς, ὁ', meaning: 'öküz', formTag, category: 'nouns' as const })),

  ...([
    ['ἀγῶνος', 'gen. sg.'], ['ἀγῶνι', 'dat. sg.'], ['ἀγῶνα', 'acc. sg.'], ['ἀγῶνες', 'nom. pl.'], ['ἀγώνων', 'gen. pl.'], ['ἀγῶνας', 'acc. pl.'],
  ] as [string, string][]).map(([word, formTag]) => ({ word, lemma: 'ἀγών, ὁ', meaning: 'yarışma, mücadele', formTag, category: 'nouns' as const })),

  ...([
    ['δράματος', 'gen. sg.'], ['δράματι', 'dat. sg.'], ['δράματα', 'nom./acc. pl.'], ['δραμάτων', 'gen. pl.'],
  ] as [string, string][]).map(([word, formTag]) => ({ word, lemma: 'δρᾶμα, τό', meaning: 'oyun, drama', formTag, category: 'nouns' as const })),

  ...([
    ['σπέρματος', 'gen. sg.'], ['σπέρματι', 'dat. sg.'], ['σπέρματα', 'nom./acc. pl.'], ['σπερμάτων', 'gen. pl.'],
  ] as [string, string][]).map(([word, formTag]) => ({ word, lemma: 'σπέρμα, τό', meaning: 'tohum', formTag, category: 'nouns' as const })),

  ...([
    ['ἕρματος', 'gen. sg.'], ['ἕρματι', 'dat. sg.'], ['ἕρματα', 'nom./acc. pl.'],
  ] as [string, string][]).map(([word, formTag]) => ({ word, lemma: 'ἕρμα, τό', meaning: 'resif, su altı kayası', formTag, category: 'nouns' as const })),

  ...([
    ['ὄρους', 'gen. sg.'], ['ὄρει', 'dat. sg.'], ['ὄρη', 'nom./acc. pl.'], ['ὀρῶν', 'gen. pl.'], ['ὄρεσιν', 'dat. pl.'],
  ] as [string, string][]).map(([word, formTag]) => ({ word, lemma: 'ὄρος, τό', meaning: 'dağ', formTag, category: 'nouns' as const })),

  ...([
    ['ἄστεως', 'gen. sg.'], ['ἄστει', 'dat. sg.'], ['ἄστη', 'nom./acc. pl.'],
  ] as [string, string][]).map(([word, formTag]) => ({ word, lemma: 'ἄστυ, τό', meaning: 'kent, şehir', formTag, category: 'nouns' as const })),

  ...([
    ['γῆς', 'gen. sg.'], ['γῇ', 'dat. sg. (iota alt)'], ['γῆν', 'acc. sg.'],
  ] as [string, string][]).map(([word, formTag]) => ({ word, lemma: 'γῆ, ἡ', meaning: 'toprak, yeryüzü', formTag, category: 'nouns' as const })),

  ...([
    ['πρόβατον', 'nom./acc. sg.'], ['προβάτου', 'gen. sg.'], ['προβάτῳ', 'dat. sg.'], ['προβάτων', 'gen. pl.'], ['προβάτοις', 'dat. pl.'],
  ] as [string, string][]).map(([word, formTag]) => ({ word, lemma: 'πρόβατα, τά', meaning: 'koyun(lar)', formTag, category: 'nouns' as const })),

  ...([
    ['λαγώ', 'gen. sg. (Attika 2. çekim)'], ['λαγῴ', 'dat. sg. (iota alt)'], ['λαγών', 'acc. sg.'],
  ] as [string, string][]).map(([word, formTag]) => ({ word, lemma: 'λαγώς, ὁ', meaning: 'tavşan', formTag, category: 'nouns' as const })),

  // Özel isim çekimleri
  ...([
    ['Διός', 'gen. sg.'], ['Διί', 'dat. sg.'], ['Δία', 'acc. sg.'], ['Ζεῦ', 'voc. sg.'],
  ] as [string, string][]).map(([word, formTag]) => ({ word, lemma: 'Ζεύς, ὁ', meaning: 'Zeus', formTag, category: 'nouns' as const })),
  ...([
    ['Ἀθηνᾶς', 'gen. sg.'], ['Ἀθηνᾷ', 'dat. sg. (iota alt)'], ['Ἀθηνᾶν', 'acc. sg.'],
  ] as [string, string][]).map(([word, formTag]) => ({ word, lemma: 'Ἀθηνᾶ, ἡ', meaning: 'Athena', formTag, category: 'nouns' as const })),
  ...([
    ['Μούσης', 'gen. sg.'], ['Μούσῃ', 'dat. sg. (iota alt)'], ['Μοῦσαν', 'acc. sg.'], ['Μοῦσαι', 'nom. pl.'], ['Μουσῶν', 'gen. pl.'],
  ] as [string, string][]).map(([word, formTag]) => ({ word, lemma: 'Μοῦσα, ἡ', meaning: 'Musa (ilham perisi)', formTag, category: 'nouns' as const })),
  ...([
    ['Δικαιοπόλιδος', 'gen. sg.'], ['Δικαιοπόλιδι', 'dat. sg.'], ['Δικαιόπολιν', 'acc. sg.'], ['Δικαιόπολι', 'voc. sg.'],
  ] as [string, string][]).map(([word, formTag]) => ({ word, lemma: 'Δικαιόπολις, ὁ', meaning: 'Dikaiopolis', formTag, category: 'nouns' as const })),
  ...([
    ['Ξανθίου', 'gen. sg.'], ['Ξανθίᾳ', 'dat. sg. (iota alt)'], ['Ξανθίαν', 'acc. sg.'], ['Ξανθία', 'voc. sg.'],
  ] as [string, string][]).map(([word, formTag]) => ({ word, lemma: 'Ξανθίας, ὁ', meaning: 'Ksanthias', formTag, category: 'nouns' as const })),
  ...([
    ['Μυρρίνης', 'gen. sg.'], ['Μυρρίνῃ', 'dat. sg. (iota alt)'], ['Μυρρίνην', 'acc. sg.'],
  ] as [string, string][]).map(([word, formTag]) => ({ word, lemma: 'Μυρρίνη, ἡ', meaning: 'Myrrhine', formTag, category: 'nouns' as const })),

  // Düzensiz sıfatlar & zamirler
  ...([
    ['μεγάλη', 'dişil yalın'], ['μέγα', 'nötr yalın'], ['μεγάλου', 'gen. sg. m./n.'], ['μεγάλης', 'gen. sg. f.'],
    ['μεγάλῳ', 'dat. sg. m./n.'], ['μεγάλῃ', 'dat. sg. f.'], ['μέγαν', 'acc. sg. m.'], ['μεγάλην', 'acc. sg. f.'],
    ['μεγάλοι', 'nom. pl. m.'], ['μεγάλαι', 'nom. pl. f.'], ['μεγάλα', 'nom./acc. pl. n.'], ['μεγάλων', 'gen. pl.'], ['μεγάλους', 'acc. pl. m.'],
  ] as [string, string][]).map(([word, formTag]) => ({ word, lemma: 'μέγας, μεγάλη, μέγα', meaning: 'büyük, kocaman', formTag, category: 'adjs' as const })),

  ...([
    ['πολλή', 'dişil yalın'], ['πολύ', 'nötr yalın'], ['πολλοῦ', 'gen. sg. m./n.'], ['πολλῆς', 'gen. sg. f.'],
    ['πολλῷ', 'dat. sg. m./n.'], ['πολλῇ', 'dat. sg. f.'], ['πολύν', 'acc. sg. m.'], ['πολλήν', 'acc. sg. f.'],
    ['πολλοί', 'nom. pl. m.'], ['πολλαί', 'nom. pl. f.'], ['πολλά', 'nom./acc. pl. n.'], ['πολλῶν', 'gen. pl.'], ['πολλοῖς', 'dat. pl. m./n.'], ['πολλούς', 'acc. pl. m.'], ['πολλάς', 'acc. pl. f.'],
  ] as [string, string][]).map(([word, formTag]) => ({ word, lemma: 'πολύς, πολλή, πολύ', meaning: 'çok, bol', formTag, category: 'adjs' as const })),

  ...([
    ['τοσαύτη', 'dişil yalın'], ['τοσοῦτο', 'nötr yalın'], ['τοσούτου', 'gen. sg. m./n.'], ['τοσαύτης', 'gen. sg. f.'],
    ['τοσοῦτον', 'acc. sg. m.'], ['τοσαύτην', 'acc. sg. f.'], ['τοσοῦτοι', 'nom. pl. m.'], ['τοσούτων', 'gen. pl.'],
  ] as [string, string][]).map(([word, formTag]) => ({ word, lemma: 'τοσοῦτος, -αύτη, -οῦτο', meaning: 'bu kadar büyük / çok', formTag, category: 'adjs' as const })),

  ...([
    ['ἐμοῦ', 'gen. sg. (vurgulu)'], ['ἐμοί', 'dat. sg. (vurgulu)'], ['ἐμέ', 'acc. sg. (vurgulu)'],
    ['ἡμῶν', 'gen. pl.'], ['ἡμῖν', 'dat. pl.'], ['ἡμᾶς', 'acc. pl.'],
  ] as [string, string][]).map(([word, formTag]) => ({ word, lemma: 'ἐγώ / ἡμεῖς', meaning: 'ben / biz', formTag, category: 'adjs' as const })),

  ...([
    ['σοῦ', 'gen. sg. (vurgulu)'], ['σοί', 'dat. sg. (vurgulu)'], ['σέ', 'acc. sg. (vurgulu)'],
    ['ὑμεῖς', 'nom. pl.'], ['ὑμῶν', 'gen. pl.'], ['ὑμῖν', 'dat. pl.'],
  ] as [string, string][]).map(([word, formTag]) => ({ word, lemma: 'σύ / ὑμεῖς', meaning: 'sen / siz', formTag, category: 'adjs' as const })),

  ...([
    ['τίνος', 'gen. sg. (kim/ne?)'], ['τίνι', 'dat. sg.'], ['τίνα', 'acc. sg.'], ['τίνες', 'nom. pl.'], ['τίνων', 'gen. pl.'], ['τίνας', 'acc. pl.'],
  ] as [string, string][]).map(([word, formTag]) => ({ word, lemma: 'τίς, τί', meaning: 'kim?, ne?', formTag, category: 'adjs' as const })),

  // Düzensiz fiiller (εἰμί, πάρειμι, ἄπειμι, φημί, πλέω)
  ...([
    ['εἶ', '2. tekil (sen -sin)'], ['ἐστίν', '3. tekil (sözlük biçimi)'], ['ἐσμέν', '1. çoğul'], ['ἐστέ', '2. çoğul'], ['εἰσίν', '3. çoğul'], ['εἶναι', 'mastar (olmak)'], ['ἴσθι', '2. tekil EMİR (ol!)'],
  ] as [string, string][]).map(([word, formTag]) => ({ word, lemma: 'εἰμί', meaning: 'olmak, var olmak', formTag, category: 'verbs' as const })),

  ...([
    ['πάρει', '2. tekil'], ['πάρεστιν', '3. tekil'], ['πάρεσμεν', '1. çoğul'], ['πάρεστε', '2. çoğul'], ['πάρεισιν', '3. çoğul'], ['παρεῖναι', 'mastar'],
  ] as [string, string][]).map(([word, formTag]) => ({ word, lemma: 'πάρειμι', meaning: 'orada/hazır bulunmak', formTag, category: 'verbs' as const })),

  ...([
    ['ἄπει', '2. tekil'], ['ἄπεστιν', '3. tekil'], ['ἄπεσμεν', '1. çoğul'], ['ἄπεστε', '2. çoğul'], ['ἄπεισιν', '3. çoğul'], ['ἀπεῖναι', 'mastar'],
  ] as [string, string][]).map(([word, formTag]) => ({ word, lemma: 'ἄπειμι', meaning: 'uzaklaşmak / bulunmamak', formTag, category: 'verbs' as const })),

  ...([
    ['φῄς', '2. tekil (iota alt)'], ['φησίν', '3. tekil'], ['φαμέν', '1. çoğul'], ['φατέ', '2. çoğul'], ['φασίν', '3. çoğul'], ['φάναι', 'mastar'],
  ] as [string, string][]).map(([word, formTag]) => ({ word, lemma: 'φημί', meaning: 'demek, söylemek', formTag, category: 'verbs' as const })),

  ...([
    ['πλεῖς', '2. tekil (tek heceli kaynaşma)'], ['πλεῖ', '3. tekil (-έ+ει→-εῖ)'], ['πλέομεν', '1. çoğul (kaynaşmaz!)'],
    ['πλεῖτε', '2. çoğul'], ['πλέουσιν', '3. çoğul (kaynaşmaz!)'], ['πλεῖν', 'mastar'],
  ] as [string, string][]).map(([word, formTag]) => ({ word, lemma: 'πλέω', meaning: 'denizde gitmek, yelken açmak', formTag, category: 'verbs' as const })),

  // Artikellerin tamamı
  ...([
    ['ἡ', 'dişil yalın tekil (proklitik)'], ['τό', 'nötr yalın/nesne tekil'], ['τοῦ', 'gen. sg. m./n.'], ['τῆς', 'gen. sg. f.'],
    ['τῷ', 'dat. sg. m./n. (iota alt)'], ['τόν', 'acc. sg. m.'], ['τήν', 'acc. sg. f.'], ['οἱ', 'eril yalın çoğul (proklitik)'],
    ['αἱ', 'dişil yalın çoğul (proklitik)'], ['τά', 'nötr yalın/nesne çoğul'], ['τῶν', 'gen. pl.'], ['τοῖς', 'dat. pl. m./n.'],
    ['ταῖς', 'dat. pl. f.'], ['τούς', 'acc. pl. m.'], ['τάς', 'acc. pl. f.'],
  ] as [string, string][]).map(([word, formTag]) => ({ word, lemma: 'ὁ, ἡ, τό', meaning: 'artikel (tanımlık)', formTag, category: 'particles' as const })),
];

/* ============================================================
   SÖZLÜK + TÜM ÇEKİM ÇEŞİTLERİ + 11 METİN FORMU ÜRETİCİSİ
   ============================================================ */

const SKIP_STANDALONE_DICT_HEADWORDS = new Set(['ἀ-', 'εἰ μή', 'ἐν τούτῳ', 'ἐν ᾧ']);
const SPECIAL_IRREGULAR_NOUNS = new Set([
  'ἀνήρ', 'γυνή', 'πατήρ', 'μήτηρ', 'θυγάτηρ', 'παῖς', 'πούς', 'κύων', 'βοῦς',
  'ἀγών', 'δρᾶμα', 'σπέρμα', 'ἕρμα', 'ὄρος', 'ἄστυ', 'γῆ', 'πρόβατα', 'λαγώς',
  'Ζεύς', 'Ἀθηνᾶ', 'Μοῦσα', 'Δικαιόπολις', 'Ξανθίας', 'Μυρρίνη',
]);
const SPECIAL_IRREGULAR_VERBS = new Set([
  'εἰμί', 'πάρειμι', 'ἄπειμι', 'φημί', 'πλέω', 'ἰέναι', 'ἐπανιέναι', 'ἐλθέ', 'ἴθι', 'εἴσελθε',
]);

// Sözlükte pos='isim' etiketli veya özel 3-bitimli sıfatlar
const ADJ_FEM_OVERRIDE: Record<string, 'η' | 'α' | 'two'> = {
  'κακός': 'η', 'καλός': 'η', 'μακρός': 'α', 'μικρός': 'α', 'ὀλίγος': 'η',
  'σοφός': 'η', 'χαλεπός': 'η', 'δυνατός': 'η', 'σκαιός': 'α', 'ἀργός': 'two',
  'ἐλεύθερος': 'α', 'ἱκανός': 'η', 'ἰσχυρός': 'α', 'ἄλλος': 'η', 'αὐτός': 'η',
};

const SHORT_ALPHA_FEM_NOUNS = new Set(['θάλαττα', 'μέλιττα', 'βασίλεια', 'μοῖρα']);

function cleanDictHeadword(raw: string): string {
  return cleanPolytonic(raw)
    .replace(/\[.*?\]/g, '')
    .replace(/-/g, '')
    .replace(/[;,.]+$/g, '')
    .trim();
}

function generateRegularNounForms(hw: string, article: string | null, meaning: string, lemma: string): RawFormSpec[] {
  if (SPECIAL_IRREGULAR_NOUNS.has(hw)) return [];
  const plain = stripDiacritics(hw);
  const out: RawFormSpec[] = [];

  const push = (w: string | null, formTag: string) => {
    if (w && w !== hw) out.push({ word: w, lemma, meaning, formTag, category: 'nouns' });
  };

  // 2. çekim -ος (ὁ veya ἡ)
  if ((article === 'ὁ' || article === 'ἡ') && plain.endsWith('ος')) {
    push(inflectPersistent(hw, 2, 'ου', { ultimaLong: true, oxytononCircumflex: true }), 'gen. sg. (-in)');
    push(inflectPersistent(hw, 2, 'ῳ', { ultimaLong: true, oxytononCircumflex: true }), 'dat. sg. (-e/-de · iota alt)');
    push(inflectPersistent(hw, 2, 'ον', { ultimaLong: false }), 'acc. sg. (-i)');
    push(inflectPersistent(hw, 2, 'οι', { ultimaLong: false }), 'nom. pl. (-ler)');
    push(inflectPersistent(hw, 2, 'ων', { ultimaLong: true, oxytononCircumflex: true }), 'gen. pl. (-lerin)');
    push(inflectPersistent(hw, 2, 'οις', { ultimaLong: true, oxytononCircumflex: true }), 'dat. pl. (-lere/-lerde)');
    push(inflectPersistent(hw, 2, 'ους', { ultimaLong: true }), 'acc. pl. (-leri)');
    return out;
  }

  // 2. çekim nötr -ον (τό / τὸ)
  if ((article === 'τό' || article === 'τὸ') && plain.endsWith('ον')) {
    push(inflectPersistent(hw, 2, 'ου', { ultimaLong: true, oxytononCircumflex: true }), 'gen. sg. (-in)');
    push(inflectPersistent(hw, 2, 'ῳ', { ultimaLong: true, oxytononCircumflex: true }), 'dat. sg. (-e/-de · iota alt)');
    push(inflectPersistent(hw, 2, 'α', { ultimaLong: false }), 'nom./acc. pl. (nötr çoğul)');
    push(inflectPersistent(hw, 2, 'ων', { ultimaLong: true, oxytononCircumflex: true }), 'gen. pl. (-lerin)');
    push(inflectPersistent(hw, 2, 'οις', { ultimaLong: true, oxytononCircumflex: true }), 'dat. pl. (-lere/-lerde)');
    return out;
  }

  // 1. çekim dişil -η (ἡ)
  if (article === 'ἡ' && plain.endsWith('η')) {
    push(inflectPersistent(hw, 1, 'ης', { ultimaLong: true, oxytononCircumflex: true }), 'gen. sg. (-in)');
    push(inflectPersistent(hw, 1, 'ῃ', { ultimaLong: true, oxytononCircumflex: true }), 'dat. sg. (-e/-de · iota alt)');
    push(inflectPersistent(hw, 1, 'ην', { ultimaLong: true }), 'acc. sg. (-i)');
    push(inflectPersistent(hw, 1, 'αι', { ultimaLong: false, checkLongPenultForCirc: true }), 'nom. pl. (-ler)');
    push(inflectPersistent(hw, 1, 'ων', { ultimaLong: true, forceUltimaCircumflex: true }), 'gen. pl. (1. çekim -ῶν)');
    push(inflectPersistent(hw, 1, 'αις', { ultimaLong: true, oxytononCircumflex: true }), 'dat. pl. (-lere/-lerde)');
    push(inflectPersistent(hw, 1, 'ας', { ultimaLong: true }), 'acc. pl. (-leri)');
    return out;
  }

  // 1. çekim dişil -α (ἡ)
  if (article === 'ἡ' && plain.endsWith('α')) {
    const isShortAlpha = SHORT_ALPHA_FEM_NOUNS.has(hw);
    const prevLetter = plain[plain.length - 2] || '';
    const isPure = prevLetter === 'ε' || prevLetter === 'ι' || prevLetter === 'ρ';
    const genEnd = isPure ? 'ας' : 'ης';
    const datEnd = isPure ? 'ᾳ' : 'ῃ';
    push(inflectPersistent(hw, 1, genEnd, { ultimaLong: true, oxytononCircumflex: true }), 'gen. sg. (-in)');
    push(inflectPersistent(hw, 1, datEnd, { ultimaLong: true, oxytononCircumflex: true }), 'dat. sg. (-e/-de · iota alt)');
    push(inflectPersistent(hw, 1, 'αν', { ultimaLong: !isShortAlpha }), 'acc. sg. (-i)');
    push(inflectPersistent(hw, 1, 'αι', { ultimaLong: false, checkLongPenultForCirc: !isShortAlpha }), 'nom. pl. (-ler)');
    push(inflectPersistent(hw, 1, 'ων', { ultimaLong: true, forceUltimaCircumflex: true }), 'gen. pl. (1. çekim -ῶν)');
    push(inflectPersistent(hw, 1, 'αις', { ultimaLong: true, oxytononCircumflex: true }), 'dat. pl. (-lere/-lerde)');
    push(inflectPersistent(hw, 1, 'ας', { ultimaLong: true }), 'acc. pl. (-leri)');
    return out;
  }

  // 1. çekim eril -ης (ὁ) (ör. δεσπότης, πολίτης, ναύτης, κυβερνήτης, στρατιώτης, σατράπης)
  if (article === 'ὁ' && plain.endsWith('ης')) {
    push(inflectPersistent(hw, 2, 'ου', { ultimaLong: true, oxytononCircumflex: true }), 'gen. sg. (-in)');
    push(inflectPersistent(hw, 2, 'ῃ', { ultimaLong: true, oxytononCircumflex: true }), 'dat. sg. (-e/-de · iota alt)');
    push(inflectPersistent(hw, 2, 'ην', { ultimaLong: true }), 'acc. sg. (-i)');
    push(inflectPersistent(hw, 2, 'αι', { ultimaLong: false, checkLongPenultForCirc: true }), 'nom. pl. (-ler)');
    push(inflectPersistent(hw, 2, 'ων', { ultimaLong: true, forceUltimaCircumflex: true }), 'gen. pl. (1. çekim -ῶν)');
    push(inflectPersistent(hw, 2, 'αις', { ultimaLong: true, oxytononCircumflex: true }), 'dat. pl. (-lere/-lerde)');
    push(inflectPersistent(hw, 2, 'ας', { ultimaLong: true }), 'acc. pl. (-leri)');
    return out;
  }

  // 1. çekim eril -ας (ὁ) (ör. νεανίας, μαστιγίας)
  if (article === 'ὁ' && plain.endsWith('ας')) {
    push(inflectPersistent(hw, 2, 'ου', { ultimaLong: true, oxytononCircumflex: true }), 'gen. sg. (-in)');
    push(inflectPersistent(hw, 2, 'ᾳ', { ultimaLong: true, oxytononCircumflex: true }), 'dat. sg. (-e/-de · iota alt)');
    push(inflectPersistent(hw, 2, 'αν', { ultimaLong: true }), 'acc. sg. (-i)');
    push(inflectPersistent(hw, 2, 'αι', { ultimaLong: false }), 'nom. pl. (-ler)');
    push(inflectPersistent(hw, 2, 'ων', { ultimaLong: true, forceUltimaCircumflex: true }), 'gen. pl. (1. çekim -ῶν)');
    push(inflectPersistent(hw, 2, 'αις', { ultimaLong: true, oxytononCircumflex: true }), 'dat. pl. (-lere/-lerde)');
    return out;
  }

  return out;
}

function generateRegularAdjForms(hw: string, greekField: string, meaning: string, lemma: string): RawFormSpec[] {
  const plain = stripDiacritics(hw);
  if (!plain.endsWith('ος')) return [];
  if (hw === 'τοσοῦτος') return [];

  let femType: 'η' | 'α' | 'two' | null = ADJ_FEM_OVERRIDE[hw] || null;
  if (!femType) {
    if (/,\s*-\s*[αᾱά]/.test(greekField)) femType = 'α';
    else if (/,\s*-\s*[ηή]/.test(greekField) || /,\s*[α-ωΑ-Ω\u1f00-\u1fff]+η(?=,|$|\s)/.test(greekField)) femType = 'η';
    else if (/,\s*-\s*[οό]ν/.test(greekField)) femType = 'two';
  }
  if (!femType) return [];

  const out: RawFormSpec[] = [];
  const push = (w: string | null, formTag: string) => {
    if (w && w !== hw) out.push({ word: w, lemma, meaning, formTag, category: 'adjs' });
  };

  // Nötr yalın (ἄλλος → ἄλλο, αὐτός → αὐτό, diğerleri -ον)
  const neutEnd = hw === 'ἄλλος' || hw === 'αὐτός' ? 'ο' : 'ον';
  push(inflectPersistent(hw, 2, neutEnd, { ultimaLong: false }), 'nötr yalın/nesne');
  push(inflectPersistent(hw, 2, 'ου', { ultimaLong: true, oxytononCircumflex: true }), 'gen. sg. m./n.');
  push(inflectPersistent(hw, 2, 'ῳ', { ultimaLong: true, oxytononCircumflex: true }), 'dat. sg. m./n. (iota alt)');
  push(inflectPersistent(hw, 2, 'ον', { ultimaLong: false }), 'acc. sg. m.');
  push(inflectPersistent(hw, 2, 'οι', { ultimaLong: false }), 'nom. pl. m.');
  push(inflectPersistent(hw, 2, 'α', { ultimaLong: false }), 'nom./acc. pl. n.');
  push(inflectPersistent(hw, 2, 'ων', { ultimaLong: true, oxytononCircumflex: true }), 'gen. pl.');
  push(inflectPersistent(hw, 2, 'οις', { ultimaLong: true, oxytononCircumflex: true }), 'dat. pl. m./n.');
  push(inflectPersistent(hw, 2, 'ους', { ultimaLong: true }), 'acc. pl. m.');

  if (femType === 'η' || femType === 'α') {
    const fEnd = femType;
    const fDat = femType === 'η' ? 'ῃ' : 'ᾳ';
    push(inflectPersistent(hw, 2, fEnd, { ultimaLong: true }), 'dişil yalın tekil');
    push(inflectPersistent(hw, 2, fEnd + 'ς', { ultimaLong: true, oxytononCircumflex: true }), 'gen. sg. f.');
    push(inflectPersistent(hw, 2, fDat, { ultimaLong: true, oxytononCircumflex: true }), 'dat. sg. f. (iota alt)');
    push(inflectPersistent(hw, 2, fEnd + 'ν', { ultimaLong: true }), 'acc. sg. f.');
    push(inflectPersistent(hw, 2, 'αι', { ultimaLong: false }), 'nom. pl. f.');
    push(inflectPersistent(hw, 2, 'αις', { ultimaLong: true, oxytononCircumflex: true }), 'dat. pl. f.');
    push(inflectPersistent(hw, 2, 'ας', { ultimaLong: true }), 'acc. pl. f.');
  }

  return out;
}

function generateRegularVerbForms(hw: string, meaning: string): RawFormSpec[] {
  if (SPECIAL_IRREGULAR_VERBS.has(hw)) return [];
  const plain = stripDiacritics(hw);
  if (!plain.endsWith('ω')) return [];

  const lemma = hw;
  const out: RawFormSpec[] = [];
  const gs = toGraphemes(hw);

  // 1) Kaynaşmalı -έω fiilleri (en az 2 köksel hece, ör. ποιέω, φιλέω, γεωργέω)
  if (plain.endsWith('εω') && findNuclei(gs).length >= 3) {
    const stem = gs.slice(0, gs.length - 2).map((g) => stripAccentFromChar(g.raw)).join('');
    const forms: [string, string][] = [
      [stem + 'ῶ', '1. tekil (-έ+ω → -ῶ kaynaşma)'],
      [stem + 'εῖς', '2. tekil (-έ+εις → -εῖς kaynaşma)'],
      [stem + 'εῖ', '3. tekil (-έ+ει → -εῖ kaynaşma)'],
      [stem + 'οῦμεν', '1. çoğul (-έ+ομεν → -οῦμεν kaynaşma)'],
      [stem + 'εῖτε', '2. çoğul (-έ+ετε → -εῖτε kaynaşma)'],
      [stem + 'οῦσιν', '3. çoğul (-έ+ουσιν → -οῦσιν kaynaşma)'],
      [stem + 'εῖν', 'mastar (-έ+ειν → -εῖν kaynaşma)'],
    ];
    for (const [w, tag] of forms) {
      out.push({ word: w.normalize('NFC'), lemma, meaning, formTag: tag, category: 'verbs' });
    }
    return out;
  }

  // 2) Kaynaşmalı -άω fiilleri (ὁράω, τιμάω, βοάω)
  if (plain.endsWith('αω')) {
    const stem = gs.slice(0, gs.length - 2).map((g) => stripAccentFromChar(g.raw)).join('');
    const forms: [string, string][] = [
      [stem + 'ῶ', '1. tekil (-ά+ω → -ῶ kaynaşma)'],
      [stem + 'ᾷς', '2. tekil (-ά+εις → -ᾷς · iota alt)'],
      [stem + 'ᾷ', '3. tekil (-ά+ει → -ᾷ · iota alt)'],
      [stem + 'ῶμεν', '1. çoğul (-ά+ομεν → -ῶμεν)'],
      [stem + 'ᾶτε', '2. çoğul (-ά+ετε → -ᾶτε)'],
      [stem + 'ῶσιν', '3. çoğul (-ά+ουσιν → -ῶσιν)'],
      [stem + 'ᾶν', 'mastar (-ά+ειν → -ᾶν)'],
    ];
    for (const [w, tag] of forms) {
      out.push({ word: w.normalize('NFC'), lemma, meaning, formTag: tag, category: 'verbs' });
    }
    return out;
  }

  // 3) Kaynaşmalı -όω fiilleri (ἀρόω, πληρόω)
  if (plain.endsWith('οω')) {
    const stem = gs.slice(0, gs.length - 2).map((g) => stripAccentFromChar(g.raw)).join('');
    const forms: [string, string][] = [
      [stem + 'ῶ', '1. tekil (-ό+ω → -ῶ kaynaşma)'],
      [stem + 'οῖς', '2. tekil (-ό+εις → -οῖς)'],
      [stem + 'οῖ', '3. tekil (-ό+ει → -οῖ)'],
      [stem + 'οῦμεν', '1. çoğul (-ό+ομεν → -οῦμεν)'],
      [stem + 'οῦτε', '2. çoğul (-ό+ετε → -οῦτε)'],
      [stem + 'οῦσιν', '3. çoğul (-ό+ουσιν → -οῦσιν)'],
      [stem + 'οῦν', 'mastar (-ό+ειν → -οῦν)'],
    ];
    for (const [w, tag] of forms) {
      out.push({ word: w.normalize('NFC'), lemma, meaning, formTag: tag, category: 'verbs' });
    }
    return out;
  }

  // 4) Düzenli tematik -ω fiilleri: tüm 8 şimdiki zaman biçimi 1. tekille aynı hecede acutus taşır!
  const stemWithAcc = gs.slice(0, gs.length - 1).map((g) => g.raw).join('');
  const thematicForms: [string, string][] = [
    [stemWithAcc + 'εις', '2. tekil (-εις)'],
    [stemWithAcc + 'ει', '3. tekil (-ει)'],
    [stemWithAcc + 'ομεν', '1. çoğul (-ομεν)'],
    [stemWithAcc + 'ετε', '2. çoğul (-ετε)'],
    [stemWithAcc + 'ουσιν', '3. çoğul (-ουσιν)'],
    [stemWithAcc + 'ειν', 'mastar (-ειν)'],
    [stemWithAcc + 'ων', 'ortaç · eril yalın (-ων)'],
  ];
  for (const [w, tag] of thematicForms) {
    out.push({ word: w.normalize('NFC'), lemma, meaning, formTag: tag, category: 'verbs' });
  }

  // 2. tekil EMİR (-ε): kesin kuralı olanlarda üret!
  const stemNoAcc = stripAllAccents(stemWithAcc);
  const impNoAcc = (stemNoAcc + 'ε').normalize('NFC');
  const impNuclei = findNuclei(toGraphemes(impNoAcc));
  if (impNuclei.length >= 3) {
    // 3+ heceli fiillerde sondan 3. heceye acutus (βαδίζω → βάδιζε, λαμβάνω → λάμβανε)
    // (Ön ekli bileşik fiillerde kural istisnası olabileceğinden sadece basit gövdelerde veya sade kayma)
    const impWord = applyAccentToSyllable(impNoAcc, impNuclei.length - 3, 'acutus');
    out.push({ word: impWord, lemma, meaning, formTag: '2. tekil EMİR (-ε · vurgu geri gider)', category: 'verbs' });
  } else if (impNuclei.length === 2) {
    const penNuc = impNuclei[0];
    if (penNuc.isDiphthong || LONG_SINGLE_VOWELS.has(penNuc.textLow)) {
      const impWord = applyAccentToSyllable(impNoAcc, 0, 'circumflexus');
      out.push({ word: impWord, lemma, meaning, formTag: '2. tekil EMİR (-ε kısa → circumflexus)', category: 'verbs' });
    } else if (SHORT_SINGLE_VOWELS.has(penNuc.textLow)) {
      const impWord = applyAccentToSyllable(impNoAcc, 0, 'acutus');
      out.push({ word: impWord, lemma, meaning, formTag: '2. tekil EMİR (-ε)', category: 'verbs' });
    }
  }

  return out;
}

function mapDictPosToCategory(pos: string, hw: string, greekField: string): Exclude<WordPlaceCategory, 'all'> {
  if (pos === 'fiil' || hw === 'φημί') return 'verbs';
  if (pos === 'sifat' || pos === 'zamir' || ADJ_FEM_OVERRIDE[hw] || /,\s*-[αᾱηήόο]/.test(greekField)) return 'adjs';
  if (pos === 'isim' || pos === 'ozel_isim') return 'nouns';
  return 'particles';
}

function mapLexKindToCategory(kind: string): Exclude<WordPlaceCategory, 'all'> {
  if (kind === 'verb' || kind === 'inf' || kind === 'part') return 'verbs';
  if (kind === 'adj' || kind === 'pron') return 'adjs';
  if (kind === 'noun' || kind === 'proper') return 'nouns';
  return 'particles';
}

const CASE_TR: Record<string, string> = {
  nom: 'yalın (nom.)',
  gen: 'tamlayan (gen.)',
  dat: 'yönelme (dat.)',
  acc: 'belirtme (acc.)',
  voc: 'seslenme (voc.)',
};

const ENCLITIC_BARE_SKIP = new Set([
  'τι', 'τις', 'τε', 'μου', 'μοι', 'με', 'σοι', 'σε', 'σου',
  'ειμι', 'εστι', 'εστιν', 'εσμεν', 'εστε', 'εισι', 'εισιν',
  'φημι', 'φησι', 'φησιν', 'φαμεν', 'φατε', 'φασι', 'φασιν', 'που', 'γε',
]);

let cachedWords: WordPlacementExercise[] | null = null;

export function getAllWordPlacementExercises(): WordPlacementExercise[] {
  if (cachedWords) return cachedWords;

  const list: WordPlacementExercise[] = [];
  const seen = new Set<string>();

  const addExercise = (ex: WordPlacementExercise) => {
    const cleanTarget = cleanPolytonic(ex.targetWord);
    const key = `${cleanTarget}|${ex.contextAfter || ''}`;
    if (seen.has(key)) return;
    seen.add(key);
    list.push({ ...ex, targetWord: cleanTarget });
  };

  // 1) 26 özel kural egzersizi (gravis, enklitik, proklitik, vurgu kayması, iota, spiritus)
  for (const ex of CURATED_WORD_EXERCISES) {
    addExercise(ex);
  }

  // 2) Tüm sözlük maddeleri + kurallı çekim çeşitleri
  let autoId = 1;
  const addFromRaw = (spec: RawFormSpec) => {
    const cleanW = cleanPolytonic(spec.word);
    if (!cleanW || !/[α-ωΑ-Ω]/.test(cleanW.normalize('NFD'))) return;
    const key = `${cleanW}|`;
    if (seen.has(key)) return;

    const spCue = spiritusCue(cleanW);
    const cueParts = [spec.meaning];
    if (spec.formTag) cueParts.push(spec.formTag);
    if (spCue && !spec.formTag.includes('asper') && !spec.formTag.includes('h sesi')) cueParts.push(spCue);

    addExercise({
      id: `gen_w_${autoId++}`,
      targetWord: cleanW,
      clue: cueParts.join(' · '),
      category: spec.category,
      lemma: spec.lemma,
      formTag: spec.formTag,
      ruleExplanation: autoRuleExplanation(cleanW, spec.lemma, spec.formTag, spec.note),
    });
  };

  for (const d of DICTIONARY) {
    if (SKIP_STANDALONE_DICT_HEADWORDS.has(d.headword)) continue;
    const hw = cleanDictHeadword(d.headword);
    if (!hw || /\s/.test(hw)) continue;
    const meaning = cleanShortMeaning(d.meaningTr);
    const cat = mapDictPosToCategory(d.pos, hw, d.greek);

    // Ana madde (headword)
    const baseTag =
      cat === 'verbs'
        ? hw.endsWith('ειν') || hw.endsWith('ναι')
          ? 'mastar'
          : '1. tekil (sözlük biçimi)'
        : cat === 'nouns'
        ? d.article
          ? `yalın hâl (${d.article})`
          : 'yalın hâl'
        : cat === 'adjs'
        ? 'eril yalın (sözlük biçimi)'
        : d.pos;

    const lemmaClean = cleanPolytonic(d.greek);
    addFromRaw({
      word: hw,
      lemma: lemmaClean,
      meaning,
      formTag: baseTag,
      category: cat,
    });

    // Düzenli çekim çeşitleri
    if (cat === 'nouns') {
      for (const f of generateRegularNounForms(hw, d.article ?? null, meaning, lemmaClean)) {
        addFromRaw(f);
      }
    } else if (cat === 'adjs') {
      for (const f of generateRegularAdjForms(hw, lemmaClean, meaning, lemmaClean)) {
        addFromRaw(f);
      }
    } else if (cat === 'verbs') {
      for (const f of generateRegularVerbForms(hw, meaning)) {
        addFromRaw(f);
      }
    }
  }

  // 3) Düzensiz 3. çekim isimler, sıfatlar, zamirler, düzensiz fiiller ve artikeller
  for (const spec of IRREGULAR_PARADIGMS) {
    addFromRaw(spec);
  }

  // 4) 11 Athenaze metnindeki TÜM gerçek çekimli biçimler (henüz listede olmayanlar!)
  for (const text of READING_TEXTS) {
    for (const sent of text.sentences) {
      for (const rawTok of sent.greek.split(/\s+/)) {
        const cleaned = cleanPolytonic(cleanSurface(rawTok));
        if (!cleaned || !/[α-ωΑ-Ω]/.test(cleaned.normalize('NFD'))) continue;
        if (/[’']/.test(cleaned)) continue; // elisio (ἀλλ’, δ’) cümlede test edilir
        if (countAccents(cleaned) >= 2) continue; // enklitik çift vurgusu cümlede/özelde test edilir

        const stripped = stripDiacritics(cleaned);
        const lex = EXACT_LEXICON[cleaned] || NORM_LEXICON[stripped];
        if (!lex) continue;

        // Enklitik tonsuz kopyaları atla (tek başına bağlamsız belirsiz olur)
        if (countAccents(cleaned) === 0 && ENCLITIC_BARE_SKIP.has(stripped)) continue;

        // Cümle başı büyük harfi özel isim değilse küçült
        let form = cleaned;
        if (lex.kind !== 'proper' && /^[Α-Ω\u1f08-\u1f0f\u1f18-\u1f1f\u1f28-\u1f2f\u1f38-\u1f3f\u1f48-\u1f4f\u1f59-\u1f5f\u1f68-\u1f6f\u1f88-\u1f8f\u1f98-\u1f9f\u1fa8-\u1faf\u1fb8-\u1fbf\u1fc8-\u1fcf\u1fd8-\u1fdf\u1fe8-\u1fef\u1ff8-\u1fff]/.test(form)) {
          form = form[0].toLowerCase() + form.slice(1);
        }

        // Cümle içi gravis -> tek başına sözlük biçimi acutus
        form = form.normalize('NFD').replace(/\u0300/g, '\u0301').normalize('NFC');

        const tagBits: string[] = [];
        if (lex.verbInfo) tagBits.push(lex.verbInfo);
        if (lex.case) tagBits.push(CASE_TR[lex.case] || lex.case);
        if (lex.num === 'pl') tagBits.push('çoğul');
        if (lex.gender === 'f') tagBits.push('dişil');
        else if (lex.gender === 'n') tagBits.push('nötr');

        addFromRaw({
          word: form,
          lemma: lex.lemma,
          meaning: lex.meaningTr,
          formTag: tagBits.join(' · ') || 'metin biçimi',
          category: mapLexKindToCategory(lex.kind),
          note: lex.note,
        });
      }
    }
  }

  cachedWords = list;
  return list;
}

/* ============================================================
   TÜM 11 ATHENAZE METNİNDEN CÜMLE İŞARETLEME HAVUZU
   ============================================================ */

function buildSentenceTip(greek: string, structureNote?: string): string {
  const hints: string[] = [];
  if (greek.normalize('NFD').includes('\u0300')) hints.push('cümle içi son hece acutus’lar gravis (`) olur');
  if (greek.normalize('NFD').includes('\u0345')) hints.push('altta iota subscriptum (ᾳ/ῃ/ῳ) var');
  if (greek.normalize('NFD').includes('\u0342')) hints.push('uzun ünlü / kaynaşma circumflexus (῀) taşır');
  if (/\b(ὁ|ἡ|οἱ|αἱ|ἐν|εἰς|ἐκ|ἐξ|οὐ|οὐκ|οὐχ|ὡς|εἰ)\b/i.test(greek)) hints.push('proklitikler (ὁ, ἡ, ἐν, εἰς, οὐ vb.) tonsuzdur');
  if (structureNote) return `İpucu: ${structureNote}`;
  return hints.length > 0 ? `İpucu: ${hints.slice(0, 3).join(' · ')}.` : 'Her sesli harfe (ve başlangıç ρ’ye) tıklayarak işaretlerini koy!';
}

function splitLongGreekPassage(greek: string): string[] {
  const clean = cleanPolytonic(greek).trim();
  const words = clean.split(/\s+/);
  if (words.length <= 15) return [clean];

  // Nokta, üst nokta (·) veya soru işaretinden (;) temiz cümlelere böl
  const rawParts = clean
    .split(/(?<=[.·;?!»”])\s+/)
    .map((p) => p.replace(/^[“"«]+|[”"»]+$/g, '').trim())
    .filter((p) => p.split(/\s+/).length >= 3);

  if (rawParts.length === 0) return [clean];

  // Çok kısa parçaları birleştir, 18 kelimeden uzunları virgülden bölme olmadan olduğu gibi bırak
  const merged: string[] = [];
  for (const part of rawParts) {
    if (merged.length > 0 && merged[merged.length - 1].split(/\s+/).length < 5 && merged[merged.length - 1].split(/\s+/).length + part.split(/\s+/).length <= 15) {
      merged[merged.length - 1] += ' ' + part;
    } else {
      merged.push(part);
    }
  }
  return merged;
}

let cachedSentences: SentencePlacementExercise[] | null = null;

export function getAllSentencePlacementExercises(): SentencePlacementExercise[] {
  if (cachedSentences) return cachedSentences;

  const list: SentencePlacementExercise[] = [];
  const seen = new Set<string>();

  const normKey = (s: string) => stripDiacritics(s).replace(/[^\p{L}]/gu, '');

  for (const s of SENTENCE_PLACEMENT_EXERCISES) {
    const cleanG = cleanPolytonic(s.targetGreek);
    seen.add(normKey(cleanG));
    list.push({ ...s, targetGreek: cleanG, lesson: s.sourceCode.startsWith('1') ? 1 : s.sourceCode.startsWith('2') ? 2 : s.sourceCode.startsWith('3') ? 3 : s.sourceCode.startsWith('4') ? 4 : 5 });
  }

  let sId = 1;
  for (const text of READING_TEXTS) {
    for (const sent of text.sentences) {
      const clauses = splitLongGreekPassage(sent.greek);
      for (const clause of clauses) {
        const wCount = clause.split(/\s+/).length;
        if (wCount < 3 || wCount > 22) continue;
        const key = normKey(clause);
        if (seen.has(key)) continue;
        seen.add(key);

        list.push({
          id: `gen_s_${sId++}`,
          sourceCode: text.code,
          lesson: text.lesson,
          targetGreek: clause,
          naturalTr: clauses.length > 1 ? `(Metin çevirisi) ${sent.naturalTr}` : sent.naturalTr,
          focusTip: buildSentenceTip(clause, clauses.length === 1 ? sent.structureNote : undefined),
        });
      }
    }
  }

  cachedSentences = list;
  return list;
}

/* ============================================================
   TÜM ÇOK HECELİ KELİME & ÇEŞİTLER İÇİN HECELEME HAVUZU
   ============================================================ */

let cachedSyllables: SyllableExercise[] | null = null;

export function getAllSyllableExercises(): SyllableExercise[] {
  if (cachedSyllables) return cachedSyllables;

  const list: SyllableExercise[] = [];
  const seen = new Set<string>();

  // 1) 36 özenle seçilmiş kural kelimesini koru
  for (const ex of SYLLABLE_EXERCISES) {
    const cleanW = cleanPolytonic(ex.word);
    seen.add(cleanW.toLowerCase());
    list.push({
      ...ex,
      word: cleanW,
      syllables: ex.syllables.map(cleanPolytonic),
      altSyllables: ex.altSyllables?.map((a) => a.map(cleanPolytonic)),
    });
  }

  // 2) Tüm sözlük + çekim çeşitlerindeki 2+ heceli kelimeleri ekle!
  const allWords = getAllWordPlacementExercises();
  let syId = 1;

  for (const w of allWords) {
    if (w.contextAfter) continue; // cümle içi gravis kopyalarını tekrar etme
    const cleanW = cleanPolytonic(w.targetWord);
    const key = cleanW.toLowerCase();
    if (seen.has(key)) continue;

    const syl = syllabifyGreek(cleanW);
    if (syl.syllables.length < 2) continue;
    seen.add(key);

    list.push({
      id: `gen_sy_${syId++}`,
      word: cleanW,
      syllables: syl.syllables,
      altSyllables: syl.altSyllables,
      meaningTr: w.clue.split(' · ')[0] + (w.formTag ? ` (${w.formTag})` : ''),
      category: syl.category,
      ruleTip: syl.ruleTip,
      lemma: w.lemma,
      formTag: w.formTag,
    });
  }

  cachedSyllables = list;
  return list;
}
