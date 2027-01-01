export type LetterAccent = 'none' | 'acutus' | 'gravis' | 'circumflexus';
export type LetterSpiritus = 'none' | 'asper' | 'lenis';

export interface LetterMarks {
  accent: LetterAccent;
  spiritus: LetterSpiritus;
  iotaSub: boolean;
}

export interface ParsedGreekLetter {
  /** İşaretsiz saf harf (ör. "α", "Ο", "ρ") */
  base: string;
  /** Hedef (doğru) işaretler */
  target: LetterMarks;
  /** Ünlü harf mi? */
  isVowel: boolean;
  /** Kelime başındaki ρ (rho) mu? (῾ alabilir) */
  isInitialRho: boolean;
  /** Iota subscriptum alabilen uzun ünlü mü (α/η/ω)? */
  canIotaSub: boolean;
  /** Spiritus alabilir mi? (kelime başı ünlü / ilk diftong 2. ünlüsü / başlangıç ρ) */
  canSpiritus: boolean;
  /** Kullanıcı tarafından tıklanıp işaretlenebilir mi? */
  editable: boolean;
}

const VOWELS_LOWER = new Set(['α', 'ε', 'η', 'ι', 'ο', 'υ', 'ω']);
const IOTA_SUB_BASES = new Set(['α', 'η', 'ω']);
const REAL_DIPHTHONGS = new Set(['αι', 'ει', 'οι', 'αυ', 'ευ', 'ου', 'υι', 'ηυ']);

export const EMPTY_MARKS: LetterMarks = {
  accent: 'none',
  spiritus: 'none',
  iotaSub: false,
};

export function marksEqual(a: LetterMarks, b: LetterMarks): boolean {
  return a.accent === b.accent && a.spiritus === b.spiritus && a.iotaSub === b.iotaSub;
}

export function hasAnyMark(m: LetterMarks): boolean {
  return m.accent !== 'none' || m.spiritus !== 'none' || m.iotaSub;
}

/**
 * Bir saf Yunanca harfi seçilen tonlama + soluk + iota subscriptum ile
 * geçerli NFC politonik Unicode karakterine birleştirir!
 */
export function composeGreekLetter(base: string, marks: LetterMarks): string {
  let seq = base;
  if (marks.spiritus === 'lenis') seq += '\u0313';
  else if (marks.spiritus === 'asper') seq += '\u0314';

  if (marks.accent === 'acutus') seq += '\u0301';
  else if (marks.accent === 'gravis') seq += '\u0300';
  else if (marks.accent === 'circumflexus') seq += '\u0342';

  if (marks.iotaSub && IOTA_SUB_BASES.has(base.toLowerCase())) {
    seq += '\u0345';
  }
  return seq.normalize('NFC');
}

/**
 * Politonik bir Yunanca kelimeyi tek tek harflere ayırır;
 * her harfin saf (işaretsiz) hâlini ve hedef (doğru) işaretlerini çıkarır.
 */
export function parseWordLetters(surface: string): ParsedGreekLetter[] {
  const nfd = surface.normalize('NFD');
  const rawClusters: { base: string; marks: string }[] = [];

  for (const ch of nfd) {
    if (/[\u0300-\u036f]/.test(ch)) {
      if (rawClusters.length > 0) {
        rawClusters[rawClusters.length - 1].marks += ch;
      }
    } else {
      rawClusters.push({ base: ch, marks: '' });
    }
  }

  // Kelime içindeki ilk harf indeksini bul (tırnak/parantez varsa atla)
  const firstLetterIdx = rawClusters.findIndex((c) => /[α-ωΑ-Ω]/.test(c.base));
  const secondLetterIdx =
    firstLetterIdx >= 0 && firstLetterIdx + 1 < rawClusters.length && /[α-ωΑ-Ω]/.test(rawClusters[firstLetterIdx + 1].base)
      ? firstLetterIdx + 1
      : -1;

  const firstPairIsDiphthong =
    firstLetterIdx >= 0 &&
    secondLetterIdx >= 0 &&
    REAL_DIPHTHONGS.has(
      rawClusters[firstLetterIdx].base.toLowerCase() + rawClusters[secondLetterIdx].base.toLowerCase()
    );

  return rawClusters.map((c, idx) => {
    const low = c.base.toLowerCase();
    const isVowel = VOWELS_LOWER.has(low);
    const isInitialRho = idx === firstLetterIdx && low === 'ρ';
    const canIotaSub = IOTA_SUB_BASES.has(low);

    let accent: LetterAccent = 'none';
    if (c.marks.includes('\u0342')) accent = 'circumflexus';
    else if (c.marks.includes('\u0300')) accent = 'gravis';
    else if (c.marks.includes('\u0301')) accent = 'acutus';

    let spiritus: LetterSpiritus = 'none';
    if (c.marks.includes('\u0314')) spiritus = 'asper';
    else if (c.marks.includes('\u0313')) spiritus = 'lenis';

    const iotaSub = c.marks.includes('\u0345');

    const canSpiritus =
      isInitialRho ||
      (isVowel && idx === firstLetterIdx) ||
      (isVowel && idx === secondLetterIdx && firstPairIsDiphthong) ||
      spiritus !== 'none';

    const editable = isVowel || isInitialRho || hasAnyMark({ accent, spiritus, iotaSub });

    return {
      base: c.base,
      target: { accent, spiritus, iotaSub },
      isVowel,
      isInitialRho,
      canIotaSub,
      canSpiritus,
      editable,
    };
  });
}

/* ============================================================
   MENÜ 1: KELİMEYE İŞARET KOY (DOĞRUDAN HARFE TIKLAYARAK!)
   ============================================================ */
export type WordPlaceCategory = 'all' | 'nouns' | 'verbs' | 'adjs' | 'particles' | 'special';

export interface WordPlacementExercise {
  id: string;
  /** Doğru işaretli hedef kelime (makronsuz saf politonik) */
  targetWord: string;
  /** Anlam + gramer ipucu (hangi kuralın beklendiğini netleştirir) */
  clue: string;
  /** Hangi kategoride */
  category: Exclude<WordPlaceCategory, 'all'>;
  /** Kontrol sonrası Athena'nın kural açıklaması */
  ruleExplanation: string;
  /** İsteğe bağlı: cümle bağlamı (ör. gravis için "… καλός" veya enklitik için "… ἐστίν") */
  contextAfter?: string;
  /** Kök sözlük maddesi (kontrol sonrası gösterilir) */
  lemma?: string;
  /** Gramer biçim etiketi (ör. "gen. sg.", "3. çoğul", "dişil yalın") */
  formTag?: string;
}

export const CURATED_WORD_EXERCISES: WordPlacementExercise[] = [
  // TEMEL TONLAMA & SOLUK
  {
    id: 'wp1',
    targetWord: 'ἄνθρωπος',
    clue: 'insan (yalın hâl · -ος kısa · h sesi yok)',
    category: 'special',
    lemma: 'ἄνθρωπος, ὁ',
    formTag: 'nom. sg.',
    ruleExplanation: 'Son hece (-ος) kısa olduğu için acutus sondan 3. hecededir (ἄν-). Başta h sesi olmadığı için spiritus lenis (᾿) alır.',
  },
  {
    id: 'wp2',
    targetWord: 'πόνος',
    clue: 'iş, emek (sondan 2. hece vurgulu)',
    category: 'special',
    lemma: 'πόνος, ὁ',
    formTag: 'nom. sg.',
    ruleExplanation: 'Ünsüzle başladığı için spiritus yok; kısa ο üzerinde sondan 2. hecede acutus (´): πόνος.',
  },
  {
    id: 'wp3',
    targetWord: 'οἶκος',
    clue: 'ev (gerçek diftong οι · uzun + son hece kısa · h sesi yok)',
    category: 'special',
    lemma: 'οἶκος, ὁ',
    formTag: 'nom. sg.',
    ruleExplanation: 'Gerçek diftongda (οι) tüm işaretler 2. ünlüye (ι) konur! Uzun diftong + kısa son hece → circumflexus (῀) + spiritus lenis (᾿): οἶκος.',
  },
  {
    id: 'wp4',
    targetWord: 'δῆμος',
    clue: 'halk (η uzun + son hece -ος kısa)',
    category: 'special',
    lemma: 'δῆμος, ὁ',
    formTag: 'nom. sg.',
    ruleExplanation: 'Sondan 2. hece uzun (η), son hece kısa (-ος) → sondan 2. hecede circumflexus (῀): δῆμος.',
  },
  {
    id: 'wp5',
    targetWord: 'πλοῖον',
    clue: 'gemi (οι diftong + son hece -ον kısa)',
    category: 'special',
    lemma: 'πλοῖον, τό',
    formTag: 'nom. sg.',
    ruleExplanation: 'Gerçek diftong οι’nin 2. harfi ι üzerinde circumflexus (῀): πλοῖον.',
  },
  {
    id: 'wp6',
    targetWord: 'δοῦλος',
    clue: 'köle (ου diftong + son hece -ος kısa)',
    category: 'special',
    lemma: 'δοῦλος, ὁ',
    formTag: 'nom. sg.',
    ruleExplanation: 'ου diftongunun 2. harfine (υ) circumflexus (῀) konur: δοῦλος.',
  },

  // VURGU KAYMASI, GRAVİS & ENKLİTİK
  {
    id: 'wp7',
    targetWord: 'ἀνθρώπου',
    clue: 'insanın (gen. sg. · -ου UZUN · h sesi yok)',
    category: 'special',
    lemma: 'ἄνθρωπος, ὁ',
    formTag: 'gen. sg.',
    ruleExplanation: 'Son hece (-ου) uzadığı için ἄνθρωπος’taki acutus bir hece sağa (ω üstüne) kayar; başta sadece spiritus lenis (᾿) kalır: ἀνθρώπου!',
  },
  {
    id: 'wp8',
    targetWord: 'δήμου',
    clue: 'halkın (gen. sg. · -ου UZUN)',
    category: 'special',
    lemma: 'δῆμος, ὁ',
    formTag: 'gen. sg.',
    ruleExplanation: 'Son hece (-ου) uzayınca sondan 2. hecedeki circumflexus yer değiştirmeden acutus’a döner: δῆμος → δήμου!',
  },
  {
    id: 'wp9',
    targetWord: 'ποταμὸς',
    contextAfter: 'καλός',
    clue: 'ırmak (arkasında kelime var → cümle içi gravis!)',
    category: 'special',
    lemma: 'ποταμός, ὁ',
    formTag: 'cümle içi gravis',
    ruleExplanation: 'Son hecesi acutus’lu kelimeyi noktalama olmadan yeni bir kelime izlerse acutus, gravis’e (`) dönüşür: ποταμὸς καλός!',
  },
  {
    id: 'wp10',
    targetWord: 'ἀγρὸς',
    contextAfter: 'μικρός',
    clue: 'tarla (arkasında kelime var → gravis · h sesi yok)',
    category: 'special',
    lemma: 'ἀγρός, ὁ',
    formTag: 'cümle içi gravis',
    ruleExplanation: 'Başta spiritus lenis (᾿), sonda takip eden kelime yüzünden acutus → gravis (`): ἀγρὸς μικρός!',
  },
  {
    id: 'wp11',
    targetWord: 'ἄνθρωπός',
    contextAfter: 'ἐστιν',
    clue: 'insan (arkasında ENKLİTİK ἐστιν var · h sesi yok)',
    category: 'special',
    lemma: 'ἄνθρωπος, ὁ',
    formTag: 'enklitik çift vurgu',
    ruleExplanation: 'Sondan 3. hecedeki acutus’tan sonra enklitik gelince son heceye EK ACUTUS düşer — çift vurgu: ἄνθρωπός ἐστιν!',
  },
  {
    id: 'wp12',
    targetWord: 'κλῆρός',
    contextAfter: 'ἐστιν',
    clue: 'çiftlik (arkasında ENKLİTİK ἐστιν var!)',
    category: 'special',
    lemma: 'κλῆρος, ὁ',
    formTag: 'enklitik çift vurgu',
    ruleExplanation: 'Sondan 2. hecedeki circumflexus’tan sonra enklitik gelince son heceye ek acutus eklenir: κλῆρός ἐστιν!',
  },
  {
    id: 'wp13',
    targetWord: 'Ἀθηναῖοι',
    clue: 'Atinalılar (sondaki -οι KISA sayılır · h sesi yok)',
    category: 'special',
    lemma: 'Ἀθηναῖος, ὁ',
    formTag: 'nom. pl.',
    ruleExplanation: 'İsim sonundaki -οι vurgu hesabında KISA sayılır! Bu yüzden αι diftongunun 2. ünlüsü circumflexus (῀) alır; büyük Ἀ’da lenis vardır.',
  },

  // KAYNAŞMA & İOTA SUBSCRİPTUM
  {
    id: 'wp14',
    targetWord: 'γεωργεῖ',
    clue: 'toprağı işliyor (-έ+ει kaynaşması · 3. tekil)',
    category: 'special',
    lemma: 'γεωργέω',
    formTag: '3. tekil (kaynaşma)',
    ruleExplanation: 'γεωργέ-ει kaynaşınca (ε + ει → εῖ) 2. ünlü ι üzerinde circumflexus (῀) oluşur: γεωργεῖ.',
  },
  {
    id: 'wp15',
    targetWord: 'ποιοῦσιν',
    clue: 'yapıyorlar (-έ+ουσιν kaynaşması · 3. çoğul)',
    category: 'special',
    lemma: 'ποιέω',
    formTag: '3. çoğul (kaynaşma)',
    ruleExplanation: 'ποιέ-ουσιν kaynaşmasıyla ε + ου → οῦ olur; circumflexus 2. ünlüde (υ): ποιοῦσιν.',
  },
  {
    id: 'wp16',
    targetWord: 'ἀγρῷ',
    clue: 'tarlada (dat. sg. · iota alta iner · h sesi yok)',
    category: 'special',
    lemma: 'ἀγρός, ὁ',
    formTag: 'dat. sg. (iota alt)',
    ruleExplanation: 'Son hece acutus’lu 2. çekim isimlerin dativus’u circumflexus (῀) + iota subscriptum (ͅ) alır: ἀγρῷ!',
  },
  {
    id: 'wp17',
    targetWord: 'ὁρᾷ',
    clue: 'görüyor (-ά+ει kaynaşması · başta h sesi var)',
    category: 'special',
    lemma: 'ὁράω',
    formTag: '3. tekil (kaynaşma + iota)',
    ruleExplanation: 'Başta spiritus asper (῾ → horāi), sonda α + ει → ᾷ (circumflexus + iota subscriptum)!',
  },
  {
    id: 'wp18',
    targetWord: 'τῇ',
    clue: '(-e / -de · dişil dativus artikeli · iota alta)',
    category: 'special',
    lemma: 'ἡ',
    formTag: 'dat. sg. f. artikel',
    ruleExplanation: 'Dişil tekil dativus artikeli τῇ hem circumflexus (῀) hem iota subscriptum (ͅ) taşır!',
  },
  {
    id: 'wp19',
    targetWord: 'κρήνῃ',
    clue: 'çeşmede (dat. sg. · iota alta)',
    category: 'special',
    lemma: 'κρήνη, ἡ',
    formTag: 'dat. sg. (iota alt)',
    ruleExplanation: 'Sondan 2. hecede acutus (κρή-), sonda dişil dativus için iota subscriptum (ῃ): κρήνῃ.',
  },

  // SPİRİTUS ASPER / LENİS & PROKLİTİK (TONSUZ)
  {
    id: 'wp20',
    targetWord: 'Ὅμηρος',
    clue: 'Homeros (başta h sesi var · son hece kısa)',
    category: 'special',
    lemma: 'Ὅμηρος, ὁ',
    formTag: 'özel isim · asper',
    ruleExplanation: 'Büyük ünlü Ο üzerinde spiritus asper (῾ → Homēros) + sondan 3. hecede acutus (´): Ὅμηρος.',
  },
  {
    id: 'wp21',
    targetWord: 'ἥλιος',
    clue: 'güneş (başta h sesi var · son hece kısa)',
    category: 'special',
    lemma: 'ἥλιος, ὁ',
    formTag: 'nom. sg. · asper',
    ruleExplanation: 'Başta spiritus asper (῾ → hēlios) + sondan 3. hecede acutus (´): ἥλιος.',
  },
  {
    id: 'wp22',
    targetWord: 'ὑδρίας',
    clue: 'su testisinin / testileri (υ başı kural gereği asper!)',
    category: 'special',
    lemma: 'ὑδρία, ἡ',
    formTag: 'gen. sg. / acc. pl.',
    ruleExplanation: 'Kelime başındaki υ daima spiritus asper (῾) alır; vurgu sondan 2. hecede acutus (ί): ὑδρίας.',
  },
  {
    id: 'wp23',
    targetWord: 'ῥαψῳδός',
    clue: 'destan ozanı (başta ρ · ortada sahte diftong ωι · son hece vurgulu)',
    category: 'special',
    lemma: 'ῥαψῳδός, ὁ',
    formTag: 'nom. sg. · ρ asper',
    ruleExplanation: 'Kelime başındaki ρ daima spiritus asper (ῥ) alır; ortada iota subscriptum (ῳ), sonda acutus (ό): ῥαψῳδός!',
  },
  {
    id: 'wp24',
    targetWord: 'ἐν',
    clue: 'içinde, -de (PROKLİTİK · vurgusuz · h sesi yok)',
    category: 'special',
    lemma: 'ἐν',
    formTag: 'proklitik edat',
    ruleExplanation: 'ἐν, 10 proklitik (aton) kelimeden biridir: vurgu almaz, yalnızca spiritus lenis (᾿) konur!',
  },
  {
    id: 'wp25',
    targetWord: 'ὁ',
    clue: '(eril özne artikeli · PROKLİTİK · h sesi var)',
    category: 'special',
    lemma: 'ὁ',
    formTag: 'proklitik artikel',
    ruleExplanation: 'ὁ, 10 proklitik kelimeden biridir: hiç vurgu almaz, yalnızca spiritus asper (῾ → ho) alır!',
  },
  {
    id: 'wp26',
    targetWord: 'εἰς',
    clue: 'içine doğru (PROKLİTİK · diftong ει · h sesi yok)',
    category: 'special',
    lemma: 'εἰς',
    formTag: 'proklitik edat',
    ruleExplanation: 'εἰς vurgusuz (proklitik) edattır; gerçek diftong ει’nin 2. harfine (ι) spiritus lenis (᾿) konur!',
  },
];

export const WORD_PLACEMENT_EXERCISES = CURATED_WORD_EXERCISES;

/* ============================================================
   MENÜ 2: CÜMLEYE İŞARET KOY (DOĞRUDAN CÜMLE HARFLERİNE TIKLA!)
   ============================================================ */
export type SentencePlaceFocus = 'all' | 'accents_only' | 'spiritus_only';

export interface SentencePlacementExercise {
  id: string;
  sourceCode: string;
  lesson?: number;
  /** Hedef (doğru işaretli) Athenaze cümlesi — makronsuz saf politonik */
  targetGreek: string;
  naturalTr: string;
  /** Öğrenciye kural hatırlatıcı not */
  focusTip: string;
}

export const SENTENCE_PLACEMENT_EXERCISES: SentencePlacementExercise[] = [
  {
    id: 'sp1',
    sourceCode: '1 · Ὁ Κλῆρος',
    targetGreek: 'Χαίρει οὖν ὁ ἄνθρωπος.',
    naturalTr: 'Bu yüzden adam sevinir.',
    focusTip: 'İpucu: οὖν circumflexus, ὁ proklitik (tonsuz + asper), ἄνθρωπος sondan 3. hece acutus!',
  },
  {
    id: 'sp2',
    sourceCode: '1 · Ὁ Κλῆρος',
    targetGreek: 'Μακρός ἐστιν ὁ πόνος καὶ χαλεπός.',
    naturalTr: 'İşi uzun ve çetindir.',
    focusTip: 'İpucu: ἐστιν enklitik olduğu için Μακρός gravis OLMAZ (acutus kalır)! Ama καὶ kelimesi χαλεπός önünde gravis olur!',
  },
  {
    id: 'sp3',
    sourceCode: '1 · Ὁ Κλῆρος',
    targetGreek: 'Ὁ δὲ αὐτουργὸς οὐκ ὀκνεῖ ἀλλ’ ἀεὶ γεωργεῖ τὸν κλῆρον.',
    naturalTr: 'Ancak çiftçi tembellik etmez, tersine daima toprağını işler.',
    focusTip: 'İpucu: Ὁ ve οὐκ tonsuz (proklitik)! δὲ, αὐτουργὸς, ἀεὶ, τὸν gravis; ὀκνεῖ ve γεωργεῖ kaynaşmalı circumflexus!',
  },
  {
    id: 'sp4',
    sourceCode: '1 · Ὁ Κλῆρος',
    targetGreek: 'Καλὸς γάρ ἐστιν ὁ κλῆρος καὶ πολὺν σῖτον παρέχει.',
    naturalTr: 'Çünkü çiftliği güzeldir ve bol yiyecek sağlar.',
    focusTip: 'İpucu: γάρ önünde enklitik ἐστιν olduğu için gravis OLMAZ! κλῆρος ve σῖτον circumflexus taşır.',
  },
  {
    id: 'sp5',
    sourceCode: '2β · Ὁ Ξανθίας (β)',
    targetGreek: 'ὁ δὲ δοῦλος οὐ πάρεστιν· καθεύδει γὰρ ὑπὸ τῷ δένδρῳ.',
    naturalTr: 'Köle ise orada değildir; çünkü ağacın altında uyumaktadır.',
    focusTip: 'İpucu: ὑπὸ (başta υ → asper!), τῷ δένδρῳ (altta iota subscriptum ῳ!), ὁ ve οὐ tonsuz!',
  },
  {
    id: 'sp6',
    sourceCode: '2 · Ὁ Δοῦλος',
    targetGreek: 'ὁ αὐτουργὸς σπεύδει εἰς τὸν ἀγρὸν καὶ καλεῖ τὸν δοῦλον.',
    naturalTr: 'Çiftçi aceleyle tarlaya gider ve köleyi çağırır.',
    focusTip: 'İpucu: ὁ ve εἰς proklitik (tonsuz)! καλεῖ (-έει kaynaşması) circumflexus; cümle içi son hece acutuslar gravis!',
  },
  {
    id: 'sp7',
    sourceCode: '3α · Ὁ Ἄροτος (α)',
    targetGreek: 'ἀλλὰ ἰδού, μένουσιν οἱ βόες καὶ οὐκέτι ἕλκουσι τὸ ἄροτρον.',
    naturalTr: 'Ama bak, öküzler duruyor ve artık sabanı çekmiyorlar.',
    focusTip: 'İpucu: ἰδού virgülden önce olduğu için gravis OLMAZ! οἱ proklitik (asper, tonsuz), ἕλκουσι (asper)!',
  },
  {
    id: 'sp8',
    sourceCode: '4β · Πρὸς τῇ Κρήνῃ (β)',
    targetGreek: 'ἐν δὲ τῇ ὁδῷ πταίει ἡ Μέλιττα.',
    naturalTr: 'Yolda ise Melitta tökezler.',
    focusTip: 'İpucu: ἐν ve ἡ tonsuz (proklitik)! τῇ ὁδῷ (iota subscriptum ῃ/ῳ + ὁδῷ başında asper!).',
  },
  {
    id: 'sp9',
    sourceCode: 'ΕΚ · Τὸ Πλοῖον',
    targetGreek: 'τὸ πλοῖόν ἐστιν ἐν Βυζαντίῳ.',
    naturalTr: 'Gemi Bizantion’dadır.',
    focusTip: 'İpucu: πλοῖόν enklitik ἐστιν yüzünden ÇİFT VURGU alır! ἐν tonsuz, Βυζαντίῳ sonunda iota subscriptum (ῳ)!',
  },
  {
    id: 'sp10',
    sourceCode: 'ΕΚ · Τὸ Πλοῖον',
    targetGreek: 'τὸ δὲ πλοῖον πλεῖ εἰς Χίον.',
    naturalTr: 'Gemi ise Sakız Adası’na yelken açar.',
    focusTip: 'İpucu: πλοῖον ve πλεῖ (πλέ-ει) circumflexus! εἰς tonsuz (proklitik, 2. harfte lenis).',
  },
];

/* ============================================================
   MENÜ 3: KELİMELERİ HECELERE AYIRMA ALIŞTIRMALARI (KORUNDU!)
   ============================================================ */
export type SyllableCategory = 'all' | 'basic' | 'diphthong_double' | 'clusters' | 'compounds';

export interface SyllableExercise {
  id: string;
  word: string;
  syllables: string[];
  altSyllables?: string[][];
  meaningTr: string;
  category: Exclude<SyllableCategory, 'all'>;
  ruleTip: string;
  lemma?: string;
  formTag?: string;
}

export const SYLLABLE_EXERCISES: SyllableExercise[] = [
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
