export type WordPOS =
  | 'fiil'
  | 'isim'
  | 'sifat'
  | 'zarf'
  | 'edat'
  | 'baglac'
  | 'zamir'
  | 'unlem'
  | 'ozel_isim'
  | 'onek';

export type DictSource = 'pdf_s47' | 'pdf_s14' | 'ders_notu' | 'metin';

export type PdfColor = 'black' | 'orange' | 'mixed' | 'none';

export interface DictEntry {
  id: string;
  /** Başlık (politonik Yunanca + varsa ek/artikel bilgisi) */
  greek: string;
  /** Sadece ana Yunanca kelime */
  headword: string;
  /** Aksansız arama için normalize edilmiş Yunanca */
  searchGreek: string;
  /** Latin harf çevirisi */
  translit: string;
  /** Varsa tanımlık (ὁ, ἡ, τό, τά) */
  article?: string | null;
  /** Kelime türü */
  pos: WordPOS;
  /** Ana Türkçe anlam (sınavda sorumlu olunan kısım) */
  meaningTr: string;
  /** PDF'te siyah olup içinde turuncu (sınav dışı) not/ek anlam bulunan kelimeler için */
  orangeNoteTr?: string | null;
  /** Sadeleştirilmiş kullanım / çekim ipucu */
  usageTip?: string | null;
  /** Etimoloji / çağrışım ipucu */
  etymology?: string | null;
  /** PDF renk bilgisi: black=sınav, orange=sınav dışı, mixed=ana kelime siyah + ek not turuncu */
  pdfColor: PdfColor;
  /** Final/Sınav kategorisine dahil mi? (Turuncu kelimeler KESİNLİKLE false!) */
  inFinalExam: boolean;
  /** Hangi kaynaklarda geçiyor */
  sources: DictSource[];
  /** İlgili ders numaraları (1..5) */
  lessons: number[];
  /** Geçtiği metin ID'leri */
  textIds: string[];
  /** Alfabetik harf grubu (α..ω) */
  letter: string;
}

export interface GlossaryTerm {
  id: string;
  label: string;
  greekOrLatin?: string;
  /** Tek cümlede sade açıklama */
  simple: string;
  /** Detaylı ama anlaşılır açıklama */
  detail: string;
  /** Sınav / çeviri ipucu */
  tip?: string;
  examples?: { greek: string; tr: string }[];
}

export interface GrammarTableCell {
  text: string;
  tip?: string;
  highlight?: boolean;
}

export interface GrammarTable {
  title: string;
  caption?: string;
  headers: string[];
  rows: {
    label: string;
    labelTip?: string;
    cells: GrammarTableCell[];
  }[];
}

export interface GrammarBlock {
  id: string;
  title: string;
  badge?: string;
  /** {{termId|görünen metin}} biçiminde pop-up tetikleyicili sade paragraf */
  summary: string;
  bullets?: string[];
  formula?: string;
  examples?: { greek: string; tr: string; note?: string }[];
  table?: GrammarTable;
  watchOut?: string;
}

export interface GrammarQuickCheck {
  q: string;
  options: string[];
  answerIdx: number;
  explain: string;
}

export interface GrammarLesson {
  id: string;
  number: number;
  title: string;
  greekTitle: string;
  subtitle: string;
  blocks: GrammarBlock[];
  quickChecks?: GrammarQuickCheck[];
}

export interface WordToken {
  /** Metinde geçtiği tam hâl */
  surface: string;
  /** Sözlük (yalın) hâli */
  lemma: string;
  /** Bu cümledeki sade Türkçe anlamı */
  meaning: string;
  /** Karmaşıklaştırmadan ne olduğu */
  simpleRole: string;
  /** İsteğe bağlı teknik kısa etiket */
  gramTag?: string;
  /** Sözlük kaydı ID'si */
  dictId?: string;
  /** Sınav durumu etiketi */
  examFlag?: 'exam' | 'orange' | 'extra';
  /** Varsa kısa ipucu */
  note?: string;
}

export interface ReadingSentence {
  id: string;
  greek: string;
  tokens: WordToken[];
  /** Kelime kelime akış (çeviri mantığını oturtmak için) */
  literalTr: string;
  /** Doğal, akıcı Türkçe çeviri */
  naturalTr: string;
  /** Cümle kurulumu hakkında tek satır sade not */
  structureNote?: string;
}

export interface ReadingText {
  id: string;
  lesson: number;
  code: string;
  greekTitle: string;
  turkishTitle: string;
  sourceLabel: string;
  intro: string;
  sentences: ReadingSentence[];
  wordBuilding?: { base: string; derived: string; hint: string; answer: string }[];
  comprehensionQs?: { q: string; hintTr: string }[];
}

/* ============================================================
   Interactive Sentence X-Ray: Word-level Syntax, Arcs & Morphemes
   ============================================================ */
export type ClauseRole =
  | 'ozne'
  | 'yuklem'
  | 'nesne'
  | 'artikel'
  | 'sifat'
  | 'kalip'
  | 'edat'
  | 'yer_yon'
  | 'zarf'
  | 'seslenme';

export interface MorphemePart {
  text: string;
  kind: 'prefix' | 'stem' | 'ending';
  label: string;
}

export type SyntaxLinkType =
  | 'kalip'        // μὲν ⇄ δέ, τὲ ⇄ καί, οὔτε ⇄ οὔτε, οὐ … ἀλλά
  | 'artikel_isim' // ὁ ⟶ πόνος, τὸν [τοῦ Δικαιοπόλιδος] ⟶ πόδα
  | 'sifat_isim'   // μικρὸς ⟶ ἀγρός, πολὺν ⟶ σῖτον
  | 'edat_hal'     // εἰς ⟶ ἀγρόν (+acc), ἐν ⟶ κήπῳ (+dat), ἐκ ⟶ ἀγροῦ (+gen)
  | 'tamlayan'     // τοῦ Δικαιοπόλιδος ⟶ πόδα (genitivus sandviç)
  | 'mastar'       // δυνατόν / ἐθέλω / καιρός ⟶ -ειν
  | 'ozne_yuklem'  // Δικαιόπολις ⟶ ἐλαύνει
  | 'yuklem_nesne';// ἐλαύνει ⟶ βοῦς

export interface SyntaxLink {
  id: string;
  from: number;
  to: number;
  type: SyntaxLinkType;
  label: string;
  detail: string;
  color: string;
  dashed?: boolean;
  bidirectional?: boolean;
}

export interface SyntaxToken {
  idx: number;
  /** Ekranda görünen noktalama dahil yüzey kelime */
  display: string;
  /** Noktalamasız saf Yunanca kelime */
  clean: string;
  lemma: string;
  meaningTr: string;
  role: ClauseRole;
  roleLabel: string;
  gramTag?: string;
  /** Hâl / cinsiyet / sayı özeti (ör. "Eril · Tekil · -i hâli") */
  caseInfo?: string;
  /** Kök + ek parçalanması (yapboz blokları) */
  parts?: MorphemePart[];
  /** Kaynaşma / elisio / enclitic açıklaması */
  note?: string;
  dictId?: string;
  examFlag: 'exam' | 'orange' | 'extra';
  /** Çekim/sözcük ailesi ipucu */
  etymology?: string;
}

export interface AnalyzedSentence {
  sentence: ReadingSentence;
  tokens: SyntaxToken[];
  links: SyntaxLink[];
}

export interface TranslitItem {
  id: string;
  group: 'pdf1_roots' | 'pdf1_gods' | 'pdf2_gr_to_lat' | 'pdf2_lat_to_gr';
  greek: string;
  latin: string;
  acceptedLatin?: string[];
  meaningTr?: string;
  cognateHint?: string;
  ruleTip?: string;
}

export type ThemePalette = 'obsidian' | 'emerald' | 'crimson';

export interface VisualSettings {
  palette: ThemePalette;
  greekStyle: 'serif' | 'sans';
}
