import React, { useMemo, useState } from 'react';
import { DICTIONARY, EXAM_WORDS } from '../data/dictionary';
import type { DictEntry } from '../data/types';
import { IconPlay, IconTrophy } from '../components/Icons';

interface Props {
  struggledIds: string[];
  quizHistory: { at: number; score: number; total: number }[];
  streak: number;
  onRecordQuiz: (score: number, total: number) => void;
  onToggleStruggled: (id: string) => void;
  onCelebrate: () => void;
  onGlitch: () => void;
}

interface Question {
  id: string;
  prompt: string;
  promptGreek?: boolean;
  sub?: string;
  options: string[];
  correctIdx: number;
  explanation: string;
  dictId?: string;
}

const GRAMMAR_QUESTIONS: Question[] = [
  {
    id: 'gq1',
    prompt: '“τὰ ζῷα _____.” (Hayvanlar koşuyor) — Hangi fiil gelir?',
    options: ['τρέχει (3. tekil)', 'τρέχουσι (3. çoğul)', 'τρέχετε (2. çoğul)', 'τρέχειν (mastar)'],
    correctIdx: 0,
    explanation: 'Nötr çoğul özne (τὰ ζῷα) yüklemde DAİMA 3. tekil fiil alır!',
  },
  {
    id: 'gq2',
    prompt: '“μικρὸς ὁ οἶκος” nasıl çevrilir?',
    options: ['Ev küçüktür (tam cümle)', 'küçük ev (tamlama)', 'küçük bir evi', 'evde küçük'],
    correctIdx: 0,
    explanation: 'Sıfat artikelin DIŞINDA durduğunda yüklem olur; ἐστί gizlidir!',
  },
  {
    id: 'gq3',
    prompt: 'Emir kipinde “Uyuma!” demek için hangi olumsuzluk kullanılır?',
    options: ['μὴ κάθευδε', 'οὐ κάθευδε', 'οὐκ κάθευδε', 'οὐκέτι κάθευδε'],
    correctIdx: 0,
    explanation: 'Emir kipi ve mastar olumsuzluğu daima μή / μηκέτι ile yapılır.',
  },
  {
    id: 'gq4',
    prompt: '“ὁ ἄνθρωπος → τοῦ _____” Genitivus’ta vurgu nasıl değişir?',
    options: ['ἀνθρώπου (-ου uzun olduğu için 1 hece sağa)', 'ἄνθρωπου (değişmez)', 'ἀνθρωποῦ (son hece ῀)', 'ἀνθρῶπου'],
    correctIdx: 0,
    explanation: 'Son hece (-ου) uzun olduğu için sondan 3. hecedeki acutus bir hece sağa kayar.',
  },
  {
    id: 'gq5',
    prompt: '1. çekim (A-gövdeli) bütün isimlerin çoğul genitivus’unda (-ῶν) vurgu nasıldır?',
    options: ['Daima son hecede circumflexus (τῶν ἡμερῶν)', 'Daima sondan 3. hecede acutus', 'Yalın hâldeki yerini korur', 'Hiç vurgu almaz'],
    correctIdx: 0,
    explanation: 'Eski -ά-σων kaynaşması yüzünden 1. çekim isimlerin çoğul genitivus’u hep -ῶν olur.',
  },
  {
    id: 'gq6',
    prompt: '“ἐκ τοῦ ἀγροῦ” ifadesinde ἐκ edatı hangi hâli istemiştir?',
    options: ['Genitivus → tarladan (dışarı)', 'Dativus → tarlada', 'Accusativus → tarlaya', 'Vocativus → ey tarla'],
    correctIdx: 0,
    explanation: 'ἐκ (ünlü önünde ἐξ) daima genitivus ister ve "-den dışarı" bildirir.',
  },
  {
    id: 'gq7',
    prompt: '“ὁ δεσπότης” isminin seslenme (vocativus) hâli hangisidir?',
    options: ['ὦ δέσποτα', 'ὦ δεσπότε', 'ὦ δεσπότης', 'ὦ δεσπότου'],
    correctIdx: 0,
    explanation: '1. çekim eril -της isimlerinin tekil vocativus’u kısa -ᾰ alır: ὦ δέσποτα.',
  },
  {
    id: 'gq8',
    prompt: '“ποιέ-ομεν” (1. çoğul) kaynaşınca hangisi olur?',
    options: ['ποιοῦμεν', 'ποιεῖμεν', 'ποιῶμεν', 'ποιέμεν'],
    correctIdx: 0,
    explanation: '-έω fiillerinde ε + ο → ου kaynaşması olur ve circumflexus alır: ποιοῦμεν.',
  },
];

const CULTURE_ALPHABET_QUESTIONS: Question[] = [
  {
    id: 'ca1',
    prompt: 'Miken uygarlığının ~90 hece işaretlik Linear B yazısını 1952’de çözerek Yunanca olduğunu saptayan ikili kimdir?',
    options: ['Michael G. Ventris ve John Chadwick', 'Arthur Evans ve Heinrich Schliemann', 'Herodotos ve Thukydides', 'Solon ve Peisistratos'],
    correctIdx: 0,
    explanation: 'İngiliz mimar Michael G. Ventris ve Eski Yunan lehçeleri uzmanı John Chadwick 1952’de Linear B’yi çözmüştür.',
  },
  {
    id: 'ca2',
    prompt: 'Girit uygarlığının (M.Ö. 2400–1400) başkenti ve henüz çözülememiş yazı sistemi hangisidir?',
    options: ['Knossos · Linear A (Yunanca değil)', 'Mykēnai · Linear B (Yunanca)', 'Pylos · Phoinikeia Grammata', 'Atina · Koinē'],
    correctIdx: 0,
    explanation: 'Kral Minos’un başkenti Knossos’ta kullanılan Linear A henüz çözülmemiştir ve Yunanca olmadığı söylenir.',
  },
  {
    id: 'ca3',
    prompt: 'Homeros destanlarında “Hellenler” ve “Hellas” kavramları neyi ifade eder?',
    options: ['Yalnızca Akhilleus’un Thessalia/Phthia’daki kavmini ve bölgesini', 'Bütün Yunan anakarasını ve tüm kolonileri', 'Sadece Atina ve Sparta polis’lerini', 'Batı Anadolu’daki İon şehirlerini'],
    correctIdx: 0,
    explanation: 'Homeros’ta genel Yunan kavramı yoktur; Hellas yalnızca Phthia bölgesinde Hellen kavminin yaşadığı yerdir (Il. 2.683, 9.395).',
  },
  {
    id: 'ca4',
    prompt: 'Herodotos (5.58.2) Yunanların yeni alfabeyi kimlerden uyarladığını aktarır ve Yunanlar bu alfabeye ne eklemiştir?',
    options: ['Fenikelilerin 22 ünsüzlü alfabesine (phoinikeia grammata) sesli harfleri icat edip eklediler', 'Girit Linear A yazısına çift ünsüzleri eklediler', 'Romalılardan 23 harfi alıp omega’yı eklediler', 'Mısırlıların hiyerogliflerinden 24 harf seçtiler'],
    correctIdx: 0,
    explanation: 'M.Ö. 8. yy’da Yunanlar tamamı ünsüz olan 22 harfli Fenike alfabesine sesli harfleri icat ederek eklediler.',
  },
  {
    id: 'ca5',
    prompt: 'Klasik Yunan alfabesi 24 harften (17 ünsüz, 7 ünlü) oluşur. Daha eski 28 harflik alfabeden kaybolan 4 harf hangileridir?',
    options: ['digamma (Ϝ/stigma Ϛ), koppa (Ϙ), sampi (Ϡ) ve jod/yod (j/y)', 'theta (θ), phi (φ), khi (χ) ve psi (ψ)', 'epsilon (ε), ēta (η), omikron (ο) ve ōmega (ω)', 'ksi (ξ), zēta (ζ), sigma (ς) ve rhō (ρ)'],
    correctIdx: 0,
    explanation: 'Alfabe.pdf Dipnot 2: digamma (rakam: stigma Ϛ), koppa ve sampi rakam işareti olarak kalmış; jod/yod erkenden yok olmuştur.',
  },
  {
    id: 'ca6',
    prompt: 'Eski Yunanca alfabede DAİMA kısa olan iki ünlü ve DAİMA uzun olan iki ünlü hangileridir?',
    options: ['Daima kısa: ε, ο · Daima uzun: η, ω', 'Daima kısa: α, ι · Daima uzun: υ, ε', 'Daima kısa: η, ω · Daima uzun: ε, ο', 'Daima kısa: ο, υ · Daima uzun: α, ι'],
    correctIdx: 0,
    explanation: 'ε (epsilon) ve ο (omikron) daima kısa; η (ēta) ve ω (ōmega) daima uzundur; α, ι, υ hem kısa hem uzun olabilir.',
  },
  {
    id: 'ca7',
    prompt: 'Kelime başındaki hangi ünlü harf DAİMA spiritus asper (῾ — sert nefes, “h”) alır?',
    options: ['Ypsilon (Ὑ / ὑ → hü)', 'Alpha (Ἁ / ἁ)', 'Omikron (Ὁ / ὁ)', 'Ēta (Ἡ / ἡ)'],
    correctIdx: 0,
    explanation: 'Kelime başındaki ypsilon (Υ/υ) istisnasız olarak spiritus asper alır ve önünde “h” ile (“hü”) okunur.',
  },
  {
    id: 'ca8',
    prompt: 'Bēta’nın “ϐ” biçimi ve Sigma’nın “ς” biçimi nerede kullanılır?',
    options: ['ϐ kelime başında kullanılmaz (içte: βέϐηλος); ς yalnızca kelime sonunda kullanılır (σεισμός)', 'İkisi de yalnızca kelime başında kullanılır', 'ϐ yalnız özel isimlerde, ς yalnız kelime başında kullanılır', 'İkisi de yalnız büyük harflerde kullanılır'],
    correctIdx: 0,
    explanation: 'β başta/içte, ϐ yalnız içte; σ başta/içte, ς ise daima kelime sonunda (Final Sigma) yazılır.',
  },
  {
    id: 'ca9',
    prompt: 'Sophokles, Thukydides ve Platon’un eserlerini yazdığı, M.Ö. ~500–300 Atina lehçesi hangisidir?',
    options: ['Attika lehçesi (İon lehçesinden doğmuştur)', 'Dor lehçesi', 'Aiol lehçesi', 'Arkadia–Kıbrıs lehçesi'],
    correctIdx: 0,
    explanation: 'Attika lehçesi İon lehçesinden doğmuş, M.Ö. 500–300’de edebiyatın doruğuna ulaşmıştır (Herodotos: Yeni İon; Homeros: Eski İon).',
  },
  {
    id: 'ca10',
    prompt: 'Büyük İskender’in fetihleri ve M.Ö. 285’te II. Ptolemaios’un İskenderiye’de yükselişiyle ortaya çıkan “Ortak Lehçe” hangisidir?',
    options: ['Koinē (sonrasında Bizans lehçesi ve Romaikē)', 'Eski İon', 'Arkadia–Kıbrıs', 'Linear B'],
    correctIdx: 0,
    explanation: 'Attika’nın yerel etkilerle dönüşmesinden doğan Ortak Lehçe’ye Koinē denir; ondan Bizans lehçesi ve Romaikē (Rumca) doğmuştur.',
  },
  {
    id: 'ca11',
    prompt: 'Mekânsal olarak bir Yunan polis’i (πόλις) hangi 3 temel bölümü içerir?',
    options: ['ἀκρόπολις (dinsel tepe) + ἄστυ (surlu kent merkezi) + χώρα (sur dışı kırsal alan)', 'ἀγορά + στάδιον + λιμήν', 'Hellas + Peloponnesos + İonia', 'Karanlık Çağ + Arkaik + Klasik'],
    correctIdx: 0,
    explanation: 'Polis hem surlarla korunan ἀκρόπολις ve ἄστυ’yü hem de içinde ἀγρός’ların bulunduğu kırsal χώρα’yı birlikte kapsar.',
  },
  {
    id: 'ca12',
    prompt: '“ἄστυ” ve “πόλις” aynı metinde birlikte kullanılmışsa aralarındaki kesin anlam farkı nedir?',
    options: ['ἄστυ maddi/binalı kenti, πόλις ise yurttaş topluluğunu ifade eder', 'ἄστυ köylüleri, πόλις ise yalnızca tapınakları ifade eder', 'İkisi de yalnızca sur dışındaki tarlaları ifade eder', 'ἄστυ devlet yönetimini, πόλις ise limanı ifade eder'],
    correctIdx: 0,
    explanation: 'Atinalılar Romalıların urbs kullanımı gibi kent için ἄστυ derdi; birlikte kullanılınca ἄστυ maddi kent, πόλις yurttaş topluluğudur.',
  },
  {
    id: 'ca13',
    prompt: 'M.Ö. 5. yüzyılda nüfusu 300.000’in üzerine çıkan yalnızca iki Yunan polis’i hangileriydi?',
    options: ['Atina ve Sparta', 'Korinthos ve Thebai', 'Miletos ve Ephesos', 'Knossos ve Mykēnai'],
    correctIdx: 0,
    explanation: 'Klasik Devir’de pek az polis 50.000’i aşarken M.Ö. 5. yy’da yalnızca Atina ve Sparta’nın nüfusu 300.000’in üzerine çıkmıştır.',
  },
  {
    id: 'ca14',
    prompt: 'Polis’lerde dış temsil/elçilik kurumuna ve Prytaneis’in çalıştığı yuvarlak kamu binasına ne ad verilir?',
    options: ['proksenia (elçilik) ve tholos (yuvarlak kamu binası)', 'agora ve khora', 'agōn ve mystērion', 'akropolis ve stadion'],
    correctIdx: 0,
    explanation: 'Polis’i devlet gibi kılan elçilik kurumu proksenia; asty’de Prytaneis’in yuvarlak kamu binası ise tholos’tur.',
  },
  {
    id: 'ca15',
    prompt: 'Aşağıdakilerden hangisi bağımsız polis’leri birleştiren 5 temel Panhellenik unsurdan biri DEĞİLDİR?',
    options: ['Ortak bir merkezî parlamento ve tek bir Hellen kralı', 'Ortak dil/yazı ve Homeros şiirleri (Ilias & Odysseia)', 'Olympia Zeus oyunları (agōn’lar) ve Delphoi kehanet merkezi', 'Mystērion’lar (gizem kültleri)'],
    correctIdx: 0,
    explanation: '5 Panhellenik unsur: (1) ortak dil/yazı, (2) Olympia agōn oyunları, (3) Delphoi kehanet merkezi, (4) Mystērion’lar, (5) Homeros şiirleri/tanrılar/kahramanlar.',
  },
  {
    id: 'ca16',
    prompt: 'Panhellenik ruhla ilk yazıya geçirilen Ilias’a Atinalılarla ilgili eklemeler yaptığı aktarılan devlet adamları kimlerdir?',
    options: ['Solon veya Peisistratos', 'Perikles veya Themistokles', 'Aleksandros veya II. Ptolemaios', 'Minos veya Agamemnon'],
    correctIdx: 0,
    explanation: 'Kaynaklara göre Solon (MÖ ca. 638–558) ya da Peisistratos (MÖ ca. 608–527) Ilias metnine Atinalılarla ilgili eklemeler yapmıştır.',
  },
  {
    id: 'ca17',
    prompt: 'Aristoteles’in Politika’sına göre polis yalnızca “yaşam” için değil ne uğruna vardır?',
    options: ['“İyi bir yaşam” (eu zēn) uğruna — yurttaşların kendini geliştirdiği bir okul', 'Yalnızca deniz ticareti ve koloni kurmak uğruna', 'Yalnızca yabancı barbaros’ları fethetmek uğruna', 'Yalnızca büyük bir imparatorluk kurmak uğruna'],
    correctIdx: 0,
    explanation: 'Arist. Pol. 1252b.30; 1280a.31–32: Polis “iyi bir yaşam” (eu zēn) uğruna vardır ve yurttaşlar için bir okuldur.',
  },
  {
    id: 'ca18',
    prompt: 'Sürekli savaş potansiyeli olan bağımsız polis’ler arasında savaş çıkmış olsa bile Panhellenik festivallerde ne ilan edilirdi?',
    options: ['Kutsal ateşkes', 'Ortak vergi birliği', 'Proksenia iptali', 'Zorunlu göç'],
    correctIdx: 0,
    explanation: 'Polis’ler arasında savaş sürse bile Panhellenik festivallerde herkesin güvenle katılabilmesi için “kutsal ateşkes” ilan edilirdi.',
  },
];

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function shuffleOptions(q: Question): Question {
  const indexed = q.options.map((text, idx) => ({ text, isCorrect: idx === q.correctIdx }));
  const mixed = shuffle(indexed);
  return {
    ...q,
    options: mixed.map((x) => x.text),
    correctIdx: mixed.findIndex((x) => x.isCorrect),
  };
}

function buildVocabQuestions(pool: DictEntry[], count: number, mode: 'gr2tr' | 'tr2gr'): Question[] {
  const picked = shuffle(pool).slice(0, Math.min(count, pool.length));
  return picked.map((target) => {
    const distractors = shuffle(pool.filter((x) => x.id !== target.id)).slice(0, 3);
    const all = shuffle([target, ...distractors]);
    const correctIdx = all.findIndex((x) => x.id === target.id);
    if (mode === 'gr2tr') {
      return {
        id: 'vq_' + target.id,
        prompt: target.greek,
        promptGreek: true,
        sub: `${target.translit} · Ders ${target.lessons.join(', ')}`,
        options: all.map((x) => x.meaningTr.slice(0, 82)),
        correctIdx,
        explanation: `${target.greek} = ${target.meaningTr}`,
        dictId: target.id,
      };
    }
    return {
      id: 'vq_' + target.id,
      prompt: target.meaningTr.slice(0, 92),
      sub: 'Hangi Yunanca sözcük bu anlama gelir?',
      options: all.map((x) => `${x.greek}  (${x.translit})`),
      correctIdx,
      explanation: `Doğru sözcük: ${target.greek} (${target.translit})`,
      dictId: target.id,
    };
  });
}

export const QuizModule: React.FC<Props> = ({
  struggledIds,
  quizHistory,
  streak,
  onRecordQuiz,
  onToggleStruggled,
  onCelebrate,
  onGlitch,
}) => {
  const [mode, setMode] = useState<'gr2tr' | 'tr2gr' | 'grammar' | 'culture' | 'mixed'>('gr2tr');
  const [lessonFilter, setLessonFilter] = useState(0);
  const [questions, setQuestions] = useState<Question[] | null>(null);
  const [qIdx, setQIdx] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);

  // Turuncu kelimeler KESİNLİKLE hariç!
  const examPool = useMemo(() => {
    if (lessonFilter > 0) {
      const byL = EXAM_WORDS.filter((d) => d.lessons.includes(lessonFilter));
      if (byL.length >= 4) return byL;
    }
    return EXAM_WORDS;
  }, [lessonFilter]);

  const startRound = () => {
    let qs: Question[] = [];
    if (mode === 'grammar') qs = shuffle(GRAMMAR_QUESTIONS).map(shuffleOptions);
    else if (mode === 'culture') qs = shuffle(CULTURE_ALPHABET_QUESTIONS).slice(0, 10).map(shuffleOptions);
    else if (mode === 'mixed') {
      qs = shuffle([
        ...buildVocabQuestions(examPool, 3, 'gr2tr'),
        ...buildVocabQuestions(examPool, 2, 'tr2gr'),
        ...shuffle(GRAMMAR_QUESTIONS).slice(0, 2).map(shuffleOptions),
        ...shuffle(CULTURE_ALPHABET_QUESTIONS).slice(0, 3).map(shuffleOptions),
      ]);
    } else {
      qs = buildVocabQuestions(examPool, 10, mode);
    }
    setQuestions(qs);
    setQIdx(0);
    setPicked(null);
    setScore(0);
    setFinished(false);
  };

  const handlePick = (optIdx: number) => {
    if (picked !== null || !questions) return;
    setPicked(optIdx);
    if (optIdx === questions[qIdx].correctIdx) {
      setScore((s) => s + 1);
      onCelebrate();
    } else {
      onGlitch();
    }
  };

  const handleNext = () => {
    if (!questions) return;
    if (qIdx + 1 >= questions.length) {
      setFinished(true);
      onRecordQuiz(score, questions.length);
    } else {
      setQIdx((i) => i + 1);
      setPicked(null);
    }
  };

  const curQ = questions ? questions[qIdx] : null;
  const struggledExamCount = struggledIds.filter((id) => DICTIONARY.some((w) => w.id === id && w.inFinalExam)).length;

  return (
    <section className="glass-panel view-enter">
      {/* TOP BAR */}
      <div
        className="panel-topbar"
        style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap' }}
      >
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
          <span className="pill-tag pill-exam"><IconTrophy size={13} /> FİNAL PRATİĞİ</span>
          <div className="seg-dock">
            {(
              [
                ['gr2tr', 'Yunanca → Türkçe'],
                ['tr2gr', 'Türkçe → Yunanca'],
                ['grammar', 'Gramer'],
                ['culture', 'Kültür & Alfabe'],
                ['mixed', '★ Karma Final'],
              ] as const
            ).map(([m, lbl]) => (
              <button
                key={m}
                className={`seg-btn ${mode === m ? 'active' : ''}`}
                onClick={() => setMode(m)}
              >
                {lbl}
              </button>
            ))}
          </div>
        </div>

        <div style={{ display: 'flex', gap: 6, alignItems: 'center', flexWrap: 'wrap' }}>
          {[0, 1, 2, 3, 4].map((l) => (
            <button
              key={l}
              className={`fun-btn subtle ${lessonFilter === l ? 'active' : ''}`}
              style={{ fontSize: 12 }}
              onClick={() => setLessonFilter(l)}
            >
              {l === 0 ? 'Tümü' : `D${l}`}
            </button>
          ))}
          {streak > 0 && <span className="pill-tag pill-gold">Seri {streak}</span>}
          <button className="fun-btn good" onClick={startRound}>
            <IconPlay size={13} /> Başlat
          </button>
        </div>
      </div>

      {/* BODY */}
      <div className="panel-scroll" style={{ display: 'flex', flexDirection: 'column' }}>
        {!questions ? (
          <div
            style={{
              flex: 1,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 16,
              textAlign: 'center',
              padding: 20,
            }}
          >
            <span className="pill-tag pill-exam" style={{ fontSize: 13, padding: '5px 14px' }}>
              ★ Final Havuzu · {examPool.length} Siyah Kelime · {CULTURE_ALPHABET_QUESTIONS.length} Kültür & Alfabe · 0 Turuncu
            </span>
            <h2 style={{ margin: 0, fontSize: 24, fontWeight: 900, color: '#fff' }}>
              Athena ile Final Antrenmanı!
            </h2>
            <p style={{ maxWidth: 500, margin: 0, color: 'var(--text-body)' }}>
              Sözlük PDF’indeki turuncu kelimeler bu testten tamamen çıkarıldı. Sınavda sorumlu olduğun siyah kelimeler, gramer kuralları, dil tarihi/alfabe ve Polis–Panhellenizm soruları karşına çıkar!
            </p>
            {struggledExamCount > 0 && (
              <span className="pill-tag pill-orange">
                Zorlandıklarım listende {struggledExamCount} final kelimesi var
              </span>
            )}
            <button className="fun-btn good" style={{ fontSize: 15.5, padding: '11px 24px' }} onClick={startRound}>
              <IconPlay size={15} /> 10 Soruluk Final Turuna Başla
            </button>

            {quizHistory.length > 0 && (
              <div style={{ marginTop: 12, display: 'flex', alignItems: 'flex-end', gap: 6, height: 48 }}>
                {quizHistory.slice(-10).map((h, i) => {
                  const ratio = h.score / Math.max(1, h.total);
                  return (
                    <div
                      key={i}
                      title={`${h.score}/${h.total}`}
                      style={{
                        width: 18,
                        height: `${Math.max(18, Math.round(ratio * 46))}px`,
                        borderRadius: 6,
                        background: ratio >= 0.7 ? '#34d399' : '#e879f9',
                      }}
                    />
                  );
                })}
              </div>
            )}
          </div>
        ) : finished ? (
          <div
            style={{
              flex: 1,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 14,
              textAlign: 'center',
              padding: 24,
            }}
          >
            <div style={{ fontSize: 42, fontWeight: 900, color: score >= questions.length * 0.7 ? '#34d399' : '#e879f9' }}>
              {score} / {questions.length} ({Math.round((score / questions.length) * 100)}%)
            </div>
            <div style={{ width: 'min(360px, 90%)' }}>
              <div className="progress-track" style={{ height: 14 }}>
                <div className="progress-fill" style={{ width: `${Math.round((score / questions.length) * 100)}%` }} />
              </div>
            </div>
            <p style={{ color: '#fff', fontSize: 16, maxWidth: 460 }}>
              ✦ Athena:{' '}
              {score === questions.length
                ? 'Εὖγε! Kusursuz tur — finale şimdiden hazırsın!'
                : score >= questions.length * 0.7
                ? 'Harika gidiyorsun! Zorlandıklarını işaretleyip Kart Çalış ile pekiştirebilirsin.'
                : 'Güzel ısınma! Sözlükteki Kart Çalış moduyla kısa bir tur çok işe yarar.'}
            </p>
            <button className="fun-btn active" style={{ fontSize: 15, padding: '10px 22px' }} onClick={startRound}>
              ↻ Tekrar Oyna
            </button>
          </div>
        ) : curQ ? (
          <div style={{ maxWidth: 680, width: '100%', margin: '10px auto 0', display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
              <span className="pill-tag pill-cyan">
                Soru {qIdx + 1} / {questions.length}
              </span>
              <div style={{ flex: 1 }}>
                <div className="progress-track">
                  <div className="progress-fill" style={{ width: `${Math.round(((qIdx + 1) / questions.length) * 100)}%` }} />
                </div>
              </div>
              <span className="pill-tag pill-exam">Doğru: {score}</span>
            </div>

            <div className="grammar-card" style={{ textAlign: 'center', padding: '26px 22px', marginBottom: 0 }}>
              <div
                className={curQ.promptGreek ? 'greek-hero' : ''}
                style={{ fontSize: curQ.promptGreek ? '2.3rem' : 20, fontWeight: 900, color: '#fff' }}
              >
                {curQ.prompt}
              </div>
              {curQ.sub && <div style={{ color: 'var(--text-muted)', fontSize: 14, marginTop: 6 }}>{curQ.sub}</div>}
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 10 }}>
              {curQ.options.map((opt, oi) => {
                let cls = '';
                if (picked !== null) {
                  if (oi === curQ.correctIdx) cls = 'good';
                  else if (oi === picked) cls = 'bad shake-wrong';
                }
                return (
                  <button
                    key={oi}
                    className={`fun-btn ${cls}`}
                    style={{
                      justifyContent: 'flex-start',
                      textAlign: 'left',
                      whiteSpace: 'normal',
                      padding: '13px 16px',
                      lineHeight: 1.45,
                      fontSize: 14.5,
                    }}
                    onClick={() => handlePick(oi)}
                    disabled={picked !== null}
                  >
                    <span className="pill-tag pill-cyan" style={{ marginRight: 4 }}>{oi + 1}</span>
                    <span className={mode === 'tr2gr' ? 'greek' : ''} style={{ fontSize: mode === 'tr2gr' ? '1.12em' : undefined }}>
                      {opt}
                    </span>
                  </button>
                );
              })}
            </div>

            {picked !== null && (
              <div
                style={{
                  padding: '12px 16px',
                  borderRadius: 16,
                  background: picked === curQ.correctIdx ? 'rgba(52, 211, 153, 0.14)' : 'rgba(251, 113, 133, 0.14)',
                  border: `2px solid ${picked === curQ.correctIdx ? '#34d399' : '#fb7185'}`,
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: 12,
                  flexWrap: 'wrap',
                }}
              >
                <div style={{ fontSize: 14 }}>
                  <strong style={{ color: picked === curQ.correctIdx ? '#6ee7b7' : '#fda4af' }}>
                    {picked === curQ.correctIdx ? '✓ Doğru!' : '× Yanlış!'}
                  </strong>{' '}
                  <span style={{ color: '#fff' }}>{curQ.explanation}</span>
                </div>
                <div style={{ display: 'flex', gap: 8 }}>
                  {curQ.dictId && (
                    <button className="fun-btn warn" style={{ fontSize: 12.5 }} onClick={() => onToggleStruggled(curQ.dictId!)}>
                      ! Zorlandım
                    </button>
                  )}
                  <button className="fun-btn active" onClick={handleNext}>
                    {qIdx + 1 >= questions.length ? 'Sonucu Gör →' : 'Sonraki →'}
                  </button>
                </div>
              </div>
            )}
          </div>
        ) : null}
      </div>
    </section>
  );
};
