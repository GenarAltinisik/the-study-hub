import { READING_TEXTS } from './readings';

export type AccentKind = 'acutus' | 'gravis' | 'circumflexus' | 'aton' | 'double';
export type SpiritusKind = 'asper' | 'lenis' | 'none';
export type SyllablePos = 'ultima' | 'paenultima' | 'antepaenultima' | 'none';

export interface WordProsodyInfo {
  surface: string;
  clean: string;
  accent: AccentKind;
  spiritus: SpiritusKind;
  syllablePos: SyllablePos;
  syllableCount: number;
  hasIotaSub: boolean;
  hasElisio: boolean;
  /** Klasik teknik ad (Oxytone, Paroxytone vb.) */
  greekName: string;
}

const GREEK_VOWELS = new Set(['α', 'ε', 'η', 'ι', 'ο', 'υ', 'ω']);
const REAL_DIPHTHONGS = new Set(['αι', 'ει', 'οι', 'αυ', 'ευ', 'ου', 'υι', 'ηυ']);

export function cleanGreekToken(raw: string): string {
  return raw.replace(/^[“"'(]+|[.,;·”"')]+$/g, '');
}

/**
 * Herhangi bir politonik Eski Yunanca kelimenin tüm tonlama (accentus),
 * soluk (spiritus), iota subscriptum, elisio ve hece konumunu
 * Unicode NFD birleştirici işaretlerinden %100 kesinlikle çözer!
 */
export function inspectWordProsody(surface: string): WordProsodyInfo {
  const clean = cleanGreekToken(surface);
  const nfd = clean.normalize('NFD');

  const acutes = (nfd.match(/\u0301/g) || []).length;
  const graves = (nfd.match(/\u0300/g) || []).length;
  const circums = (nfd.match(/\u0342/g) || []).length;
  const hasAsper = /\u0314/.test(nfd);
  const hasLenis = /\u0313/.test(nfd);
  const hasIotaSub = /\u0345/.test(nfd);
  const hasElisio = /[’']/.test(clean);

  let accent: AccentKind = 'aton';
  const totalAcc = acutes + graves + circums;
  if (totalAcc >= 2) accent = 'double';
  else if (circums === 1) accent = 'circumflexus';
  else if (graves === 1) accent = 'gravis';
  else if (acutes === 1) accent = 'acutus';

  const spiritus: SpiritusKind = hasAsper ? 'asper' : hasLenis ? 'lenis' : 'none';

  // Harf küme (base + combining marks) listesi
  interface CharCluster {
    base: string;
    marks: string;
  }
  const clusters: CharCluster[] = [];
  for (const ch of nfd) {
    if (/[\u0300-\u036f]/.test(ch)) {
      if (clusters.length > 0) clusters[clusters.length - 1].marks += ch;
    } else {
      clusters.push({ base: ch.toLowerCase(), marks: '' });
    }
  }

  // Ünlü çekirdeklerini (hece sayısını) ve vurgulu hece indeksini bul
  // Not: gerçek diftonglar tek hece çekirdeğidir (ancak 1. ünlüde vurgu/diaeresis varsa ayrılır).
  interface Nucleus {
    hasAccent: boolean;
  }
  const nuclei: Nucleus[] = [];
  for (let i = 0; i < clusters.length; i++) {
    const cur = clusters[i];
    if (!GREEK_VOWELS.has(cur.base)) continue;

    const curHasAcc = /[\u0300\u0301\u0342]/.test(cur.marks);
    const curHasIotaSub = /\u0345/.test(cur.marks);
    const nxt = clusters[i + 1];

    if (
      nxt &&
      GREEK_VOWELS.has(nxt.base) &&
      !curHasAcc &&
      !curHasIotaSub &&
      !/\u0308/.test(nxt.marks) &&
      REAL_DIPHTHONGS.has(cur.base + nxt.base)
    ) {
      const nxtHasAcc = /[\u0300\u0301\u0342]/.test(nxt.marks);
      nuclei.push({ hasAccent: curHasAcc || nxtHasAcc });
      i++; // 2. ünlüyü tek diftong olarak tüket
    } else {
      nuclei.push({ hasAccent: curHasAcc });
    }
  }

  const syllableCount = Math.max(1, nuclei.length);
  // İlk (ana) vurgunun sondan kaçıncı hecede olduğunu hesapla
  const firstAccIdx = nuclei.findIndex((n) => n.hasAccent);
  let syllablePos: SyllablePos = 'none';
  if (firstAccIdx >= 0) {
    const fromEnd = nuclei.length - firstAccIdx;
    if (fromEnd === 1) syllablePos = 'ultima';
    else if (fromEnd === 2) syllablePos = 'paenultima';
    else syllablePos = 'antepaenultima';
  }

  let greekName = 'Aton / Proklitik';
  if (accent === 'double') greekName = 'Çift Vurgu (Enklitik Etkisi)';
  else if (accent === 'gravis') greekName = 'Gravis (Barytone)';
  else if (accent === 'acutus') {
    if (syllablePos === 'ultima') greekName = 'Oxytone (Son hece ´)';
    else if (syllablePos === 'paenultima') greekName = 'Paroxytone (Sondan 2. ´)';
    else greekName = 'Proparoxytone (Sondan 3. ´)';
  } else if (accent === 'circumflexus') {
    if (syllablePos === 'ultima') greekName = 'Perispomenon (Son hece ῀)';
    else greekName = 'Properispomenon (Sondan 2. ῀)';
  }

  return {
    surface,
    clean,
    accent,
    spiritus,
    syllablePos,
    syllableCount,
    hasIotaSub,
    hasElisio,
    greekName,
  };
}

export const ACCENT_LABELS: Record<AccentKind, { label: string; symbol: string; desc: string }> = {
  acutus: { label: 'Acutus', symbol: '´', desc: 'Yüksek ton (son 3 hecede olabilir)' },
  gravis: { label: 'Gravis', symbol: '`', desc: 'Alçak ton (yalnızca son hecede, başka kelime önünde)' },
  circumflexus: { label: 'Circumflexus', symbol: '῀', desc: 'Yükselip alçalan ton (yalnızca uzun ünlü · son 2 hece)' },
  aton: { label: 'Tonsuz (Proklitik)', symbol: '∅', desc: 'Hiç vurgu almayan 10 küçük kelimeden biri' },
  double: { label: 'Çift Vurgu', symbol: '´…´', desc: 'Enklitik yüzünden son heceye ek acutus almış!' },
};

export const SPIRITUS_LABELS: Record<SpiritusKind, { label: string; symbol: string }> = {
  asper: { label: 'Spiritus Asper (h sesi)', symbol: '῾' },
  lenis: { label: 'Spiritus Lenis (sessiz)', symbol: '᾿' },
  none: { label: 'Yok (Ünsüz başlangıç)', symbol: '—' },
};

export const SYL_POS_LABELS: Record<SyllablePos, { label: string; short: string }> = {
  antepaenultima: { label: 'Sondan 3. (Antepaenultima)', short: 'Sondan 3.' },
  paenultima: { label: 'Sondan 2. (Paenultima)', short: 'Sondan 2.' },
  ultima: { label: 'Son Hece (Ultima)', short: 'Son Hece' },
  none: { label: 'Vurgu Yok (Aton)', short: 'Yok' },
};

/* ============================================================
   MENÜ 1: KELİME TON & İŞARET BİLME HAVUZU
   ============================================================ */
export interface WordMarkQuestion {
  id: string;
  word: string;
  syllables: string[];
  meaningTr: string;
  ruleExplanation: string;
}

export const WORD_MARK_QUESTIONS: WordMarkQuestion[] = [
  {
    id: 'wm1',
    word: 'ἄνθρωπος',
    syllables: ['ἄν', 'θρω', 'πος'],
    meaningTr: 'insan, adam',
    ruleExplanation: 'Son hece (-ος) kısa olduğu için acutus sondan 3. hecede (ἄν-) durabilir. Başta spiritus lenis (᾿) var, h okunmaz.',
  },
  {
    id: 'wm2',
    word: 'ἀνθρώπου',
    syllables: ['ἀν', 'θρώ', 'που'],
    meaningTr: 'insanın (gen.)',
    ruleExplanation: 'Son hece (-ου) UZUN olduğu için ἄνθρωπος’taki acutus bir hece sağa (sondan 2. heceye) kaydı!',
  },
  {
    id: 'wm3',
    word: 'οἶκος',
    syllables: ['οἶ', 'κος'],
    meaningTr: 'ev',
    ruleExplanation: 'οἶ gerçek diftongdur; işaretler 2. ünlüye (ι) konur! Son hece (-ος) kısa olduğu için circumflexus (῀) spiritus lenis’in ÜSTÜNDE durur.',
  },
  {
    id: 'wm4',
    word: 'Ὅμηρος',
    syllables: ['Ὅ', 'μη', 'ρος'],
    meaningTr: 'Homeros',
    ruleExplanation: 'Büyük ünlüde spiritus asper (῾ → h sesi!) ve acutus harfin SOLUNA konur: Homēros.',
  },
  {
    id: 'wm5',
    word: 'ποταμὸς',
    syllables: ['πο', 'τα', 'μὸς'],
    meaningTr: 'ırmak (cümle içi)',
    ruleExplanation: 'Tek başına ποταμός (acutus) iken, arkasından noktalama olmadan yeni kelime gelince son hecedeki acutus gravis’e (`) döner!',
  },
  {
    id: 'wm6',
    word: 'γεωργεῖ',
    syllables: ['γε', 'ωρ', 'γεῖ'],
    meaningTr: 'toprağı işliyor',
    ruleExplanation: 'γεωργέ-ει kaynaşması (contractio) sonucu son hecede circumflexus (῀) oluştu (Perispomenon).',
  },
  {
    id: 'wm7',
    word: 'δῆμος',
    syllables: ['δῆ', 'μος'],
    meaningTr: 'halk, deme',
    ruleExplanation: 'η uzun ünlü, son hece (-ος) kısa → sondan 2. hecede circumflexus (Properispomenon).',
  },
  {
    id: 'wm8',
    word: 'ὑδρίᾱς',
    syllables: ['ὑ', 'δρί', 'ᾱς'],
    meaningTr: 'su testileri (acc. pl.)',
    ruleExplanation: 'Kelime başındaki υ (ypsilon) Antik Yunancada HER ZAMAN spiritus asper (῾ → h) alır: hydriās!',
  },
  {
    id: 'wm9',
    word: 'ἐν',
    syllables: ['ἐν'],
    meaningTr: 'içinde, -de (edat)',
    ruleExplanation: 'ἐν, 10 proklitik (aton) kelimeden biridir: hiç vurgu almaz, yalnızca spiritus lenis (᾿) taşır!',
  },
  {
    id: 'wm10',
    word: 'ὁ',
    syllables: ['ὁ'],
    meaningTr: '(eril özne artikeli)',
    ruleExplanation: 'ὁ, 10 proklitik (aton) kelimeden biridir: vurgu almaz ama sert soluk (spiritus asper ῾ → ho) taşır!',
  },
  {
    id: 'wm11',
    word: 'ἄνθρωπός',
    syllables: ['ἄν', 'θρω', 'πός'],
    meaningTr: 'insan (+ enklitik ἐστί önünde)',
    ruleExplanation: 'Sondan 3. hecedeki acutus’tan sonra enklitik (ἐστί) geldiği için son heceye EK ACUTUS eklendi — çift vurgu!',
  },
  {
    id: 'wm12',
    word: 'ἀγρῷ',
    syllables: ['ἀ', 'γρῷ'],
    meaningTr: 'tarlada (dat.)',
    ruleExplanation: 'Son hecede circumflexus (῀) + altta iota subscriptum (ῳ)! Başta spiritus lenis (᾿) var.',
  },
  {
    id: 'wm13',
    word: 'ὁρᾷ',
    syllables: ['ὁ', 'ρᾷ'],
    meaningTr: 'görüyor (ὁρά-ει)',
    ruleExplanation: 'Başta spiritus asper (῾ → horāi), sonda -ά+ει kaynaşmasından doğan circumflexus + iota subscriptum (ᾷ)!',
  },
  {
    id: 'wm14',
    word: 'ἡμέρᾱ',
    syllables: ['ἡ', 'μέ', 'ρᾱ'],
    meaningTr: 'gün',
    ruleExplanation: 'Başta spiritus asper (῾ → hēmerā), sondan 2. hecede acutus (Paroxytone).',
  },
  {
    id: 'wm15',
    word: 'κλῆρός',
    syllables: ['κλῆ', 'ρός'],
    meaningTr: 'çiftlik (+ enklitik ἐστί önünde)',
    ruleExplanation: 'Sondan 2. hecedeki circumflexus’tan sonra enklitik gelince son heceye ek acutus düşer: çift vurgu!',
  },
  {
    id: 'wm16',
    word: 'εἰς',
    syllables: ['εἰς'],
    meaningTr: 'içine doğru (edat)',
    ruleExplanation: 'εἰς, 10 proklitik (aton) kelimeden biridir: vurgusuzdur, gerçek diftongun 2. ünlüsünde spiritus lenis (᾿) bulunur.',
  },
  {
    id: 'wm17',
    word: 'αὐτουργὸς',
    syllables: ['αὐ', 'τουρ', 'γὸς'],
    meaningTr: 'çiftçi (cümle içinde)',
    ruleExplanation: 'αὐ diftongunda 2. harfte spiritus lenis (᾿); cümle içinde başka kelime önünde olduğu için son hecede gravis (`)!',
  },
  {
    id: 'wm18',
    word: 'ῥαψῳδός',
    syllables: ['ῥα', 'ψῳ', 'δός'],
    meaningTr: 'destan ozanı',
    ruleExplanation: 'Kelime başındaki ρ (rho) HER ZAMAN spiritus asper (ῥ → rh) alır! Ortada iota subscriptum (ῳ), sonda acutus.',
  },
  {
    id: 'wm19',
    word: 'πλοῖον',
    syllables: ['πλοῖ', 'ον'],
    meaningTr: 'gemi',
    ruleExplanation: 'οῖ gerçek diftong + son hece (-ον) kısa → sondan 2. hecede circumflexus (Properispomenon).',
  },
  {
    id: 'wm20',
    word: 'Ἀθηναῖοι',
    syllables: ['Ἀ', 'θη', 'ναῖ', 'οι'],
    meaningTr: 'Atinalılar',
    ruleExplanation: 'Son hecedeki -οι vurgu hesabında KISA sayılır! Bu yüzden sondan 2. hecedeki uzun αῖ circumflexus (῀) alabilir.',
  },
  {
    id: 'wm21',
    word: 'ἥλιος',
    syllables: ['ἥ', 'λι', 'ος'],
    meaningTr: 'güneş',
    ruleExplanation: 'Başta spiritus asper (῾ → hēlios), son hece (-ος) kısa olduğu için sondan 3. hecede acutus (Proparoxytone).',
  },
  {
    id: 'wm22',
    word: 'ὑπὸ',
    syllables: ['ὑ', 'πὸ'],
    meaningTr: 'altında / altına (edat)',
    ruleExplanation: 'Kelime başı υ → daima spiritus asper (῾ → hypo). Sonraki kelime önünde son hecede gravis (`).',
  },
];

/* ============================================================
   MENÜ 2: CÜMLE İÇİ İŞARET AVI GÖREVLERİ (GERÇEK ATHENAZE CÜMLELERİ)
   ============================================================ */
export type HuntMissionType =
  | 'gravis'
  | 'circumflexus'
  | 'asper'
  | 'aton'
  | 'iota_sub'
  | 'elisio_or_double';

export interface SentenceHuntTask {
  id: string;
  sourceCode: string;
  greek: string;
  naturalTr: string;
  missionType: HuntMissionType;
  prompt: string;
  hint: string;
}

const HUNT_MISSION_META: Record<HuntMissionType, { prompt: string; hint: string }> = {
  gravis: {
    prompt: 'Bu cümlede GRAVİS (`) işareti taşıyan TÜM kelimelere tıkla!',
    hint: 'Son hecesinde sola yatık çizgi (`) olan kelimeleri bul — bir sonraki kelime önünde yumuşamış acutus’tur.',
  },
  circumflexus: {
    prompt: 'Bu cümlede CİRCUMFLEXUS (῀) işareti taşıyan TÜM kelimelere tıkla!',
    hint: 'Dalgalı şapka (῀) yalnızca uzun ünlü veya diftong üzerindedir (ör. -εῖ, -οῦ, -ῷ, κλῆρος, βοῦς).',
  },
  asper: {
    prompt: 'Bu cümlede SPİRİTUS ASPER (῾ — “h” sesi) taşıyan TÜM kelimelere tıkla!',
    hint: 'Ünlünün (veya diftongda 2. ünlünün) üstündeki sağa açık yay (῾) “h” sesi verir: ὁ, ἡ, οἱ, αἱ, ὑ-, ἥ-, ὁρ-!',
  },
  aton: {
    prompt: 'Bu cümlede TONSUZ / PROKLİTİK (hiç vurgu almayan) TÜM kelimelere tıkla!',
    hint: '10 proklitik kelimeyi hatırla: ὁ, ἡ, οἱ, αἱ · ἐν, εἰς, ἐκ · εἰ, ὡς · οὐ/οὐκ/οὐχ.',
  },
  iota_sub: {
    prompt: 'Bu cümlede İOTA SUBSCRİPTUM (ᾳ, ῃ, ῳ) taşıyan TÜM kelimelere tıkla!',
    hint: 'Harfin altına yazılan küçücük iota (ᾳ, ῃ, ῳ) genellikle Dativus’u veya -άω kaynaşmasını (ὁρᾷ) gösterir!',
  },
  elisio_or_double: {
    prompt: 'Bu cümlede ELİSİO (’) veya ÇİFT VURGU (enklitik etkisi) olan TÜM kelimelere tıkla!',
    hint: 'Sonunda kesme işareti (’) bulunan ya da üstünde iki acutus/vurgu taşıyan kelimeleri yakala!',
  },
};

export function matchesHuntMission(info: WordProsodyInfo, mission: HuntMissionType): boolean {
  switch (mission) {
    case 'gravis':
      return info.accent === 'gravis';
    case 'circumflexus':
      return info.accent === 'circumflexus';
    case 'asper':
      return info.spiritus === 'asper';
    case 'aton':
      return info.accent === 'aton';
    case 'iota_sub':
      return info.hasIotaSub;
    case 'elisio_or_double':
      return info.hasElisio || info.accent === 'double';
  }
}

function buildSentenceHuntTasks(): SentenceHuntTask[] {
  const picks: { textId: string; sentId: string; mission: HuntMissionType }[] = [
    { textId: '1-kleros', sentId: 'k2', mission: 'gravis' },
    { textId: '1-kleros', sentId: 'k2', mission: 'circumflexus' },
    { textId: '2b-xanthias', sentId: 'x1', mission: 'aton' },
    { textId: '2b-xanthias', sentId: 'x1', mission: 'gravis' },
    { textId: '2b-xanthias', sentId: 'x6', mission: 'iota_sub' },
    { textId: '3a-arotos', sentId: 'a3_8', mission: 'asper' },
    { textId: '3b-arotos', sentId: 'ab_1', mission: 'elisio_or_double' },
    { textId: '4a-krene', sentId: 'k4a_1', mission: 'iota_sub' },
    { textId: '4b-krene', sentId: 'k4b_3', mission: 'asper' },
    { textId: '5a-lykos', sentId: 'l5_2', mission: 'iota_sub' },
    { textId: '5a-lykos', sentId: 'l5_4', mission: 'elisio_or_double' },
    { textId: 'ek-ploion', sentId: 'p1', mission: 'elisio_or_double' },
    { textId: 'ek-ploion', sentId: 'p3', mission: 'circumflexus' },
  ];

  const out: SentenceHuntTask[] = [];
  for (const pk of picks) {
    const t = READING_TEXTS.find((x) => x.id === pk.textId);
    const s = t?.sentences.find((x) => x.id === pk.sentId);
    if (!t || !s) continue;
    // En az 1 hedef kelime çıktığından emin ol
    const words = s.greek.trim().split(/\s+/);
    const hits = words.filter((w) => matchesHuntMission(inspectWordProsody(w), pk.mission));
    if (hits.length === 0) continue;
    out.push({
      id: `hunt_${pk.sentId}_${pk.mission}`,
      sourceCode: `${t.code}`,
      greek: s.greek,
      naturalTr: s.naturalTr,
      missionType: pk.mission,
      prompt: HUNT_MISSION_META[pk.mission].prompt,
      hint: HUNT_MISSION_META[pk.mission].hint,
    });
  }
  return out;
}

export const SENTENCE_HUNT_TASKS: SentenceHuntTask[] = buildSentenceHuntTasks();

/* ============================================================
   MENÜ 3: KELİMELERİ HECELERE AYIRMA ALIŞTIRMALARI
   ============================================================ */
export type SyllableCategory = 'all' | 'basic' | 'diphthong_double' | 'clusters' | 'compounds';

export interface SyllableExercise {
  id: string;
  word: string;
  /** Ana kabul edilen doğru heceleme */
  syllables: string[];
  /** Bazı el kitaplarında kabul gören alternatif bölünmeler (ör. s+patlayıcı / bileşik) */
  altSyllables?: string[][];
  meaningTr: string;
  category: Exclude<SyllableCategory, 'all'>;
  ruleTip: string;
}

export const SYLLABLE_EXERCISES: SyllableExercise[] = [
  // TEMEL (tek ünsüz -> sonraki hece, basit iki-üç heceliler)
  {
    id: 'sy1',
    word: 'πόνος',
    syllables: ['πό', 'νος'],
    meaningTr: 'iş, emek',
    category: 'basic',
    ruleTip: 'İki ünlü arasındaki tek ünsüz (ν) daima sonraki hecenin başına geçer.',
  },
  {
    id: 'sy2',
    word: 'λίθος',
    syllables: ['λί', 'θος'],
    meaningTr: 'taş',
    category: 'basic',
    ruleTip: 'θ tek bir Yunanca harftir (th değil tek ünsüz!) → sonraki heceye geçer: λί-θος.',
  },
  {
    id: 'sy3',
    word: 'βλέπει',
    syllables: ['βλέ', 'πει'],
    meaningTr: 'bakıyor',
    category: 'basic',
    ruleTip: 'Tek ünsüz π sonraki ünlüye geçer; ει gerçek diftong olduğu için bölünmez!',
  },
  {
    id: 'sy4',
    word: 'χαλεπός',
    syllables: ['χα', 'λε', 'πός'],
    meaningTr: 'zor, çetin',
    category: 'basic',
    ruleTip: 'Tüm ara ünsüzler tekil → her ünsüz kendi sağındaki ünlüyle hece kurar.',
  },
  {
    id: 'sy5',
    word: 'βαδίζουσιν',
    syllables: ['βα', 'δί', 'ζου', 'σιν'],
    meaningTr: 'yürüyorlar',
    category: 'basic',
    ruleTip: 'ζ tek çift-ünsüz harftir, sonraki ünlüye gider; ου gerçek diftongdur bölünmez.',
  },
  {
    id: 'sy6',
    word: 'ἡμέρᾱ',
    syllables: ['ἡ', 'μέ', 'ρᾱ'],
    meaningTr: 'gün',
    category: 'basic',
    ruleTip: 'Başta tek başına ünlü hece oluşturur (ἡ-), sonra tek ünsüzler sağa geçer.',
  },
  {
    id: 'sy7',
    word: 'θυγάτηρ',
    syllables: ['θυ', 'γά', 'τηρ'],
    meaningTr: 'kız (evlat)',
    category: 'basic',
    ruleTip: 'Her tekil ünsüz (γ, τ) bir sonraki heceyi başlatır.',
  },
  {
    id: 'sy8',
    word: 'Διονύσια',
    syllables: ['Δι', 'ο', 'νύ', 'σι', 'α'],
    meaningTr: 'Dionysia şenliği',
    category: 'basic',
    ruleTip: 'Dikkat! ι+ο ve ι+α diftong DEĞİLDİR (gerçek diftonglar ι veya υ ile biter) → ayrı hecelerdir!',
  },

  // DİFTONG & ÇİFT ÜNSÜZLER
  {
    id: 'sy9',
    word: 'οἶκος',
    syllables: ['οἶ', 'κος'],
    meaningTr: 'ev',
    category: 'diphthong_double',
    ruleTip: 'οἶ gerçek diftongdur — asla ο-ἶ diye bölünmez!',
  },
  {
    id: 'sy10',
    word: 'ἄγγελος',
    syllables: ['ἄγ', 'γε', 'λος'],
    meaningTr: 'haberci',
    category: 'diphthong_double',
    ruleTip: 'Yan yana iki aynı ünsüz (γγ) her zaman tam ortadan bölünür: ἄγ-γε-λος.',
  },
  {
    id: 'sy11',
    word: 'Μέλιττα',
    syllables: ['Μέ', 'λιτ', 'τα'],
    meaningTr: 'Melitta',
    category: 'diphthong_double',
    ruleTip: 'Çift ττ ortadan bölünür: Μέ-λιτ-τα.',
  },
  {
    id: 'sy12',
    word: 'φυλάττει',
    syllables: ['φυ', 'λάτ', 'τει'],
    meaningTr: 'koruyor',
    category: 'diphthong_double',
    ruleTip: 'Çift ττ ortadan bölünür; sondaki ει diftong olduğu için tek hecedir.',
  },
  {
    id: 'sy13',
    word: 'Δικαιόπολις',
    syllables: ['Δι', 'και', 'ό', 'πο', 'λις'],
    meaningTr: 'Dikaiopolis',
    category: 'diphthong_double',
    ruleTip: 'αι gerçek diftongdur (και-); arkasındaki ό ayrı bir hecedir: Δι-και-ό-πο-λις!',
  },
  {
    id: 'sy14',
    word: 'καθεύδει',
    syllables: ['κα', 'θεύ', 'δει'],
    meaningTr: 'uyuyor',
    category: 'diphthong_double',
    ruleTip: 'ευ ve ει gerçek diftonglardır; θ ve δ tek ünsüz olarak sonraki heceleri başlatır.',
  },
  {
    id: 'sy15',
    word: 'θεωρεῖν',
    syllables: ['θε', 'ω', 'ρεῖν'],
    meaningTr: 'izlemek',
    category: 'diphthong_double',
    ruleTip: 'ε+ω diftong değildir (bölünür: θε-ω-), ama εῖ gerçek diftongdur (ρεῖν)!',
  },
  {
    id: 'sy16',
    word: 'Ἀθηναῖοι',
    syllables: ['Ἀ', 'θη', 'ναῖ', 'οι'],
    meaningTr: 'Atinalılar',
    category: 'diphthong_double',
    ruleTip: 'αῖ ve οι iki ayrı gerçek diftongdur; aralarında hece sınırı vardır: Ἀ-θη-ναῖ-οι.',
  },

  // ÜNSÜZ KÜMELERİ (muta cum liquida vs bölünen kümeler)
  {
    id: 'sy17',
    word: 'ἄνθρωπος',
    syllables: ['ἄν', 'θρω', 'πος'],
    meaningTr: 'insan, adam',
    category: 'clusters',
    ruleTip: 'νθρ kümesinde νθ ile kelime başlamaz ama θρ başlar (θραύω) → ν ilk hecede kalır, θρ birlikte sağa gider: ἄν-θρω-πος!',
  },
  {
    id: 'sy18',
    word: 'ἄροτρον',
    syllables: ['ἄ', 'ρο', 'τρον'],
    meaningTr: 'saban',
    category: 'clusters',
    ruleTip: 'τρ (muta cum liquida) kelime başlatabildiği için (τρέχω) birlikte sonraki heceye gider: ἄ-ρο-τρον!',
  },
  {
    id: 'sy19',
    word: 'δένδρον',
    syllables: ['δέν', 'δρον'],
    meaningTr: 'ağaç',
    category: 'clusters',
    ruleTip: 'νδ ile kelime başlamaz ama δρ başlar (δρᾶμα) → ν solda kalır, δρ sağa geçer: δέν-δρον!',
  },
  {
    id: 'sy20',
    word: 'ἀγρός',
    syllables: ['ἀ', 'γρός'],
    meaningTr: 'tarla',
    category: 'clusters',
    ruleTip: 'γρ kümesi Yunanca kelime başlatabilir (γράφω) → bölünmeden sonraki heceye gider: ἀ-γρός.',
  },
  {
    id: 'sy21',
    word: 'αὐτουργός',
    syllables: ['αὐ', 'τουρ', 'γός'],
    meaningTr: 'çiftçi',
    category: 'clusters',
    ruleTip: 'αὐ ve ου diftongdur; ργ ile kelime başlamadığı için ρ-γ ortadan bölünür: αὐ-τουρ-γός.',
  },
  {
    id: 'sy22',
    word: 'γεωργεῖ',
    syllables: ['γε', 'ωρ', 'γεῖ'],
    meaningTr: 'toprağı işliyor',
    category: 'clusters',
    ruleTip: 'ε+ω diftong olmadığı için bölünür; ργ kelime başlatamadığı için ρ-γ ayrılır!',
  },
  {
    id: 'sy23',
    word: 'δεσπότης',
    syllables: ['δε', 'σπό', 'της'],
    altSyllables: [['δεσ', 'πό', 'της']],
    meaningTr: 'efendi',
    category: 'clusters',
    ruleTip: 'Klasik kurala göre σπ kelime başlattığı için (σπείρω) birlikte gider: δε-σπό-της (bazı kaynaklar δεσ-πό-της de kabul eder).',
  },
  {
    id: 'sy24',
    word: 'λαμβάνει',
    syllables: ['λαμ', 'βά', 'νει'],
    meaningTr: 'alıyor',
    category: 'clusters',
    ruleTip: 'μβ ile Yunanca kelime başlamaz → μ-β ortadan bölünür: λαμ-βά-νει.',
  },
  {
    id: 'sy25',
    word: 'κυβερνήτης',
    syllables: ['κυ', 'βερ', 'νή', 'της'],
    meaningTr: 'kaptan, dümenci',
    category: 'clusters',
    ruleTip: 'ρν ile kelime başlamaz → ρ solda kalır, ν sonraki heceyi başlatır: κυ-βερ-νή-της.',
  },
  {
    id: 'sy26',
    word: 'Παρθενῶνα',
    syllables: ['Παρ', 'θε', 'νῶ', 'να'],
    meaningTr: 'Parthenon’u',
    category: 'clusters',
    ruleTip: 'ρθ kümesi kelime başlatmaz → Παρ-θε-νῶ-να.',
  },
  {
    id: 'sy27',
    word: 'ὑδρίᾱ',
    syllables: ['ὑ', 'δρί', 'ᾱ'],
    meaningTr: 'su testisi',
    category: 'clusters',
    ruleTip: 'δρ (muta cum liquida) birlikte gider; ί+ᾱ diftong olmadığı için ayrılır: ὑ-δρί-ᾱ!',
  },
  {
    id: 'sy28',
    word: 'Ξανθίᾱς',
    syllables: ['Ξαν', 'θί', 'ᾱς'],
    meaningTr: 'Ksanthias',
    category: 'clusters',
    ruleTip: 'νθ bölünür (Ξαν-θί-), ayrıca ί+ᾱ diftong değildir (-θί-ᾱς).',
  },

  // BİLEŞİK FİİLLER & ÖN EKLER
  {
    id: 'sy29',
    word: 'εἰσάγει',
    syllables: ['εἰσ', 'ά', 'γει'],
    altSyllables: [['εἰ', 'σά', 'γει']],
    meaningTr: 'içeri götürüyor (εἰς + ἄγω)',
    category: 'compounds',
    ruleTip: 'Bileşik kelimeler etimolojik ön ek sınırından bölünür: εἰσ-ά-γει! (Fonetik bölünme εἰ-σά-γει de tanınır.)',
  },
  {
    id: 'sy30',
    word: 'ἐκφέρειν',
    syllables: ['ἐκ', 'φέ', 'ρειν'],
    meaningTr: 'dışarı taşımak (ἐκ + φέρω)',
    category: 'compounds',
    ruleTip: 'Hem ön ek (ἐκ-) sınırı hem κφ kümesi bölünme noktasıdır: ἐκ-φέ-ρειν.',
  },
  {
    id: 'sy31',
    word: 'προσχωρεῖ',
    syllables: ['προσ', 'χω', 'ρεῖ'],
    altSyllables: [['προ', 'σχω', 'ρεῖ']],
    meaningTr: 'yaklaşıyor (πρός + χωρέω)',
    category: 'compounds',
    ruleTip: 'Ön ek πρὸς + χωρέω sınırından bölünür: προσ-χω-ρεῖ (εῖ diftong!).',
  },
  {
    id: 'sy32',
    word: 'συλλαμβάνει',
    syllables: ['συλ', 'λαμ', 'βά', 'νει'],
    meaningTr: 'yardım ediyor (σύν + λαμβάνω)',
    category: 'compounds',
    ruleTip: 'Çift λλ (συλ-λαμ) ve μβ (λαμ-βά) ikisi de ortadan bölünür!',
  },
  {
    id: 'sy33',
    word: 'ἐμποδίζει',
    syllables: ['ἐμ', 'πο', 'δί', 'ζει'],
    meaningTr: 'engelliyor (ἐν + πούς)',
    category: 'compounds',
    ruleTip: 'Hem ön ek (ἐμ-) hem μπ kümesi burada ayrılır: ἐμ-πο-δί-ζει.',
  },
  {
    id: 'sy34',
    word: 'καταβάλλει',
    syllables: ['κα', 'τα', 'βάλ', 'λει'],
    meaningTr: 'yere düşürüyor (κατά + βάλλω)',
    category: 'compounds',
    ruleTip: 'κα-τα ön eki + çift λλ ortadan bölünür: κα-τα-βάλ-λει.',
  },
  {
    id: 'sy35',
    word: 'ἀκρόπολις',
    syllables: ['ἀ', 'κρό', 'πο', 'λις'],
    meaningTr: 'Akropolis (yüksek kent)',
    category: 'compounds',
    ruleTip: 'κρ (muta cum liquida) kelime başlattığı için birlikte gider: ἀ-κρό-πο-λις.',
  },
  {
    id: 'sy36',
    word: 'ἀνατέλλει',
    syllables: ['ἀ', 'να', 'τέλ', 'λει'],
    meaningTr: 'doğuyor (ἀνά + τέλλω)',
    category: 'compounds',
    ruleTip: 'ἀ-να ön eki + çift λλ ortadan bölünür: ἀ-να-τέλ-λει.',
  },
];

export const SYLLABLE_RULES_GUIDE = [
  {
    title: '1. Diftonglar Bölünmez',
    text: 'αι, ει, οι, αυ, ευ, ου, υι tek hece sayılır (οἶ-κος, κα-θεύ-δει). Ama ι+α, ι+ο, ε+ω diftong değildir, bölünür (θε-ω-ρεῖν, Δι-ο-νύ-σι-α)!',
  },
  {
    title: '2. Tek Ünsüz Sağa Geçer',
    text: 'İki ünlü arasındaki tek ünsüz (θ, φ, χ, ξ, ψ dahil!) daima sonraki heceyi başlatır: πό-νος, λί-θος, βα-δί-ζου-σιν.',
  },
  {
    title: '3. Çift Aynı Ünsüz Bölünür',
    text: 'γγ, λλ, ττ, ρρ, σσ yan yana gelince tam ortadan kesilir: ἄγ-γε-λος, Μέ-λιτ-τα, κα-τα-βάλ-λει.',
  },
  {
    title: '4. Ünsüz Kümeleri (Muta cum Liquida)',
    text: 'Kelime başında gelebilen kümeler (πρ, τρ, κρ, δρ, γρ, θρ, σπ, στ) birlikte sağa gider (ἄ-ρο-τρον, ἀ-γρός); gelemeyenler (νθ, μβ, ρθ, ργ, ρν) bölünür (ἄν-θρω-πος, λαμ-βά-νει)!',
  },
  {
    title: '5. Bileşiklerde Ön Ek Sınırı',
    text: 'Edatla kurulan bileşik fiiller ön ek sınırından bölünür: εἰσ-ά-γει, ἐκ-φέ-ρειν, προσ-χω-ρεῖ, ἐμ-πο-δί-ζει.',
  },
];
