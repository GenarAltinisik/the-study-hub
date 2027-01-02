import React, { useMemo, useState } from 'react';
import {
  LATIN_DICTIONARY,
  LATIN_FINAL_NEW_WORDS,
  LATIN_VIZE_WORDS,
} from '../../data/latin/dictionary';
import { getAllLatinInflectionExercises } from '../../data/latin/inflectionGenerator';
import { shuffleArray } from '../../data/prosodyGenerator';
import type { LatinDictEntry } from '../../data/latin/types';
import { IconPlay, IconSpark, IconTrophy } from '../../components/Icons';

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
  promptLatin?: boolean;
  sub?: string;
  options: string[];
  correctIdx: number;
  explanation: string;
  dictId?: string;
}

const LATIN_GRAMMAR_QS: Question[] = [
  {
    id: 'lgq1',
    prompt: '1. grup isimlerde (puella, -ae) “dea” ve “filia” çoğul Dat./Abl. hâlinde ne olur?',
    options: ['deābus / filiābus', 'deīs / filiīs', 'deārum / filiārum', 'deās / filiās'],
    correctIdx: 0,
    explanation: 'Eril deis/filiis ile karışmaması için dea → deābus ve filia → filiābus olur!',
  },
  {
    id: 'lgq2',
    prompt: '“agricola” (1. grup -ae) ile “bonus, -a, -um” sıfatı nasıl eşleşir?',
    options: ['agricola bonus (eril!)', 'agricola bona (dişil)', 'agricola bonum (nötr)', 'agricolae bona'],
    correctIdx: 0,
    explanation: 'agricola, nauta ve poeta 1. grupta olmalarına rağmen ERİLDİR (m.) → sıfatı eril 2. gruptan alır!',
  },
  {
    id: 'lgq3',
    prompt: '3. grup fiillerde (lego, legere) Futurum I (Gelecek Zaman) 1. tekil nasıl çekilir?',
    options: ['legam (-am / -ēs / -et)', 'legēbo (-bo / -bi-)', 'legēbam (-bā-)', 'legō'],
    correctIdx: 0,
    explanation: 'Altın kural: 1–2. grupta -bo/-bi-bu, 3–4. ve -io’lu fiillerde -am/-ē- gelir (legam, legēs, leget)!',
  },
  {
    id: 'lgq4',
    prompt: '“O ____ fili!” (Ey benim oğlum!) — meus sıfatının eril tekil Vocativus’u nedir?',
    options: ['mi', 'mee', 'meus', 'mei'],
    correctIdx: 0,
    explanation: 'meus’un tekil eril Vocativus’u düzensizdir: mi! (filius → fili!)',
  },
  {
    id: 'lgq5',
    prompt: 'UNUS NAUTA (tōtus, ūnus, nūllus, sōlus…) sıfatlarının Tekil Genetivus ve Dativus eki nedir?',
    options: ['Gen. -īus · Dat. -ī (her 3 cinste!)', 'Gen. -i/-ae · Dat. -o/-ae', 'Gen. -is · Dat. -e', 'Gen. -orum · Dat. -is'],
    correctIdx: 0,
    explanation: 'Zamir değerli 9 düzensiz sıfat her 3 cinste Tekil Gen. -īus ve Dat. -ī alır (totīus, totī).',
  },
  {
    id: 'lgq6',
    prompt: '“cum” (ile) edatı şahıs zamiri “nos” (biz) ile birleşince nasıl yazılır?',
    options: ['nobiscum', 'cum nos', 'cum nobis', 'noscum'],
    correctIdx: 0,
    explanation: 'cum edatı şahıs zamirlerinin SONUNA bitişir: mecum, tecum, nobiscum, vobiscum!',
  },
  {
    id: 'lgq7',
    prompt: '3. grup -i gövdeli nötr isim “mare, maris” (deniz) çoğul Nom./Acc. hâlinde ne olur?',
    options: ['maria', 'mara', 'marēs', 'marium'],
    correctIdx: 0,
    explanation: '-e, -al, -ar ile biten 3. grup nötr -i gövdeli isimler Abl. Sg. -ī, Nom./Acc. Pl. -ia, Gen. Pl. -ium alır!',
  },
  {
    id: 'lgq8',
    prompt: '“benim kitabım” Latince nasıl söylenir? (Genetivus zamir tuzağı!)',
    options: ['liber meus (mülkiyet sıfatı)', 'liber mei (Gen. zamir)', 'liber mihi', 'liber me'],
    correctIdx: 0,
    explanation: 'Sahiplik için mei/tui DEĞİL, mülkiyet sıfatı (meus/tuus) kullanılır; mei/tui yalnızca Gen. Obiectivus/Partitivus olur!',
  },
  {
    id: 'lgq9',
    prompt: '“possum, posse” (-ebilmek) fiilinin Imperfectum 3. tekil (“yapabiliyordu”) biçimi nedir?',
    options: ['poterat', 'possebat', 'poterit', 'potest'],
    correctIdx: 0,
    explanation: 'posse = pot + esse → Imperfectum: poteram, poteras, poterat; Futurum: potero, poteris, poterit!',
  },
  {
    id: 'lgq10',
    prompt: '“dico, duco, facio, fero” dörtlüsünün 2. tekil Emir (Imperativus) biçimleri nelerdir?',
    options: ['dic, duc, fac, fer', 'dice, duce, face, fere', 'dicte, ducte, facte, ferte', 'dici, duci, faci, feri'],
    correctIdx: 0,
    explanation: 'Bu 4 sık fiilde 2. tekil emirde sondaki -e düşer: dic, duc, fac, fer!',
  },
];

function buildVocabQs(pool: LatinDictEntry[], count: number, mode: 'lat2tr' | 'tr2lat'): Question[] {
  const picked = shuffleArray(pool).slice(0, Math.min(count, pool.length));
  return picked.map((target) => {
    const dist = shuffleArray(pool.filter((x) => x.id !== target.id)).slice(0, 3);
    const all = shuffleArray([target, ...dist]);
    const correctIdx = all.findIndex((x) => x.id === target.id);
    if (mode === 'lat2tr') {
      return {
        id: 'lvq_' + target.id,
        prompt: target.latin,
        promptLatin: true,
        sub: `${target.examPeriod === 'vize' ? '★ Vize' : '◆ Final'} · ${target.group} · Ders ${target.lessons.join(', ')}`,
        options: all.map((x) => x.meaningTr.slice(0, 78)),
        correctIdx,
        explanation: `${target.latin} = ${target.meaningTr}`,
        dictId: target.id,
      };
    }
    return {
      id: 'lvq_' + target.id,
      prompt: target.meaningTr.slice(0, 88),
      sub: `Hangi Latince sözcük bu anlama gelir? (${target.examPeriod === 'vize' ? 'Vize' : 'Final'})`,
      options: all.map((x) => x.latin),
      correctIdx,
      explanation: `Doğru sözcük: ${target.latin} (${target.group})`,
      dictId: target.id,
    };
  });
}

export const LatinQuizModule: React.FC<Props> = ({
  struggledIds,
  quizHistory,
  streak,
  onRecordQuiz,
  onToggleStruggled,
  onCelebrate,
  onGlitch,
}) => {
  const [period, setPeriod] = useState<'all' | 'vize' | 'final'>('all');
  const [mode, setMode] = useState<'lat2tr' | 'tr2lat' | 'inflect' | 'grammar' | 'mixed'>('mixed');
  const [questions, setQuestions] = useState<Question[] | null>(null);
  const [qIdx, setQIdx] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);

  const vocabPool = useMemo(() => {
    if (period === 'vize') return LATIN_VIZE_WORDS;
    if (period === 'final') return LATIN_FINAL_NEW_WORDS;
    return LATIN_DICTIONARY;
  }, [period]);

  const startRound = () => {
    const infPool = getAllLatinInflectionExercises().filter(
      (x) => period === 'all' || x.examPeriod === period
    );
    const buildInfQs = (n: number): Question[] =>
      shuffleArray(infPool)
        .slice(0, n)
        .map((x) => {
          const opts = shuffleArray([x.targetForm, ...x.distractors]);
          return {
            id: 'liq_' + x.id,
            prompt: `${x.lemma} → ${x.formPrompt}`,
            promptLatin: true,
            sub: `“${x.meaningTr}” (${x.groupTag})`,
            options: opts,
            correctIdx: opts.indexOf(x.targetForm),
            explanation: x.ruleExplanation,
          };
        });

    let qs: Question[] = [];
    if (mode === 'grammar') qs = shuffleArray(LATIN_GRAMMAR_QS);
    else if (mode === 'inflect') qs = buildInfQs(10);
    else if (mode === 'mixed') {
      qs = shuffleArray([
        ...buildVocabQs(vocabPool, 4, 'lat2tr'),
        ...buildVocabQs(vocabPool, 2, 'tr2lat'),
        ...buildInfQs(2),
        ...shuffleArray(LATIN_GRAMMAR_QS).slice(0, 2),
      ]);
    } else {
      qs = buildVocabQs(vocabPool, 10, mode);
    }
    setQuestions(qs);
    setQIdx(0);
    setPicked(null);
    setScore(0);
    setFinished(false);
  };

  const handlePick = (optIdx: number) => {
    if (!questions || picked !== null) return;
    const q = questions[qIdx];
    setPicked(optIdx);
    if (optIdx === q.correctIdx) {
      setScore((s) => s + 1);
      onCelebrate();
    } else {
      if (q.dictId && !struggledIds.includes(q.dictId)) onToggleStruggled(q.dictId);
      onGlitch();
    }
  };

  const nextQ = () => {
    if (!questions) return;
    if (qIdx + 1 >= questions.length) {
      setFinished(true);
      onRecordQuiz(score, questions.length);
    } else {
      setQIdx((i) => i + 1);
      setPicked(null);
    }
  };

  return (
    <section className="glass-panel view-enter">
      <div className="panel-topbar" style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <span className="pill-tag pill-cyan">
            <IconTrophy size={13} /> LATİNCE PRATİK (MİNERVA)
          </span>
          <span className="pill-tag pill-exam">Seri: {streak}</span>
        </div>
        <span style={{ fontSize: 12.5, color: 'var(--text-muted)' }}>
          Havuz: {vocabPool.length} kelime ({period === 'all' ? 'Tüm 1. Dönem' : period === 'vize' ? 'Sadece Vize' : 'Sadece Final Yeni'})
        </span>
      </div>

      <div className="panel-scroll">
        {!questions ? (
          <div style={{ maxWidth: 720, margin: '14px auto', display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div className="prosody-stage" style={{ textAlign: 'center', padding: '28px 24px' }}>
              <div style={{ fontSize: 13, color: '#5eead4', fontWeight: 900, marginBottom: 6 }}>
                <IconSpark size={13} /> MİNERVA SINAV SİMÜLATÖRÜ
              </div>
              <h2 style={{ margin: '0 0 8px', color: '#fff', fontSize: 22 }}>
                Vize veya Final Latince Turu Başlat
              </h2>
              <p style={{ margin: '0 0 18px', fontSize: 13.5, color: 'var(--text-muted)' }}>
                Her turda sorular randomize edilir; yanlış bildiğin sözcükler otomatik “Zorlandıklarım” listesine eklenir.
              </p>

              <div style={{ display: 'flex', justifyContent: 'center', gap: 8, flexWrap: 'wrap', marginBottom: 14 }}>
                {(
                  [
                    ['all', `Tüm 1. Dönem (${LATIN_DICTIONARY.length})`],
                    ['vize', `★ Sadece Vize (${LATIN_VIZE_WORDS.length})`],
                    ['final', `◆ Sadece Final Yeni (${LATIN_FINAL_NEW_WORDS.length})`],
                  ] as const
                ).map(([pid, lbl]) => (
                  <button
                    key={pid}
                    type="button"
                    className={`fun-btn subtle ${period === pid ? (pid === 'vize' ? 'good' : 'active') : ''}`}
                    onClick={() => setPeriod(pid)}
                  >
                    {lbl}
                  </button>
                ))}
              </div>

              <div style={{ display: 'flex', justifyContent: 'center', gap: 6, flexWrap: 'wrap', marginBottom: 22 }}>
                {(
                  [
                    ['mixed', 'Karma Sınav (10 Soru)'],
                    ['lat2tr', 'Latince → Türkçe'],
                    ['tr2lat', 'Türkçe → Latince'],
                    ['inflect', 'Çekim Çeşitleri'],
                    ['grammar', 'Gramer Kuralları'],
                  ] as const
                ).map(([mid, mlbl]) => (
                  <button
                    key={mid}
                    type="button"
                    className={`fun-btn subtle ${mode === mid ? 'active' : ''}`}
                    onClick={() => setMode(mid)}
                  >
                    {mlbl}
                  </button>
                ))}
              </div>

              <button type="button" className="fun-btn good" style={{ padding: '11px 24px', fontSize: 15 }} onClick={startRound}>
                <IconPlay size={15} /> Turu Başlat
              </button>
            </div>

            {quizHistory.length > 0 && (
              <div className="grammar-card">
                <div style={{ fontSize: 12.5, fontWeight: 900, color: '#e9d5ff', marginBottom: 8 }}>
                  Son Latince Turları
                </div>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  {quizHistory.slice(-8).reverse().map((h, i) => (
                    <span key={i} className={`pill-tag ${h.score / h.total >= 0.7 ? 'pill-exam' : 'pill-orange'}`}>
                      {h.score}/{h.total}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        ) : finished ? (
          <div style={{ maxWidth: 560, margin: '24px auto', textAlign: 'center' }} className="prosody-stage view-enter">
            <div style={{ fontSize: 13, color: '#5eead4', fontWeight: 900 }}>TUR TAMAMLANDI</div>
            <div style={{ fontSize: 44, fontWeight: 900, color: '#fff', margin: '10px 0' }}>
              {score} / {questions.length}
            </div>
            <div style={{ color: 'var(--text-muted)', marginBottom: 20 }}>
              {score / questions.length >= 0.8
                ? 'Minerva seni alkışlıyor! Latince temelin kaya gibi.'
                : 'Yanlış yaptığın kelimeler Zorlandıklarım listesine kaydedildi — tekrar turlayarak pekiştirebilirsin.'}
            </div>
            <div style={{ display: 'flex', justifyContent: 'center', gap: 10 }}>
              <button type="button" className="fun-btn good" onClick={startRound}>
                Yeni Rastgele Tur
              </button>
              <button type="button" className="fun-btn subtle" onClick={() => setQuestions(null)}>
                Ayarlara Dön
              </button>
            </div>
          </div>
        ) : (
          (() => {
            const q = questions[qIdx];
            return (
              <div style={{ maxWidth: 740, margin: '10px auto', display: 'flex', flexDirection: 'column', gap: 14 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span className="pill-tag">Soru {qIdx + 1} / {questions.length}</span>
                  <span className="pill-tag pill-exam">Skor: {score}</span>
                </div>

                <div className="prosody-stage" style={{ textAlign: 'center', padding: '26px 22px' }}>
                  {q.sub && <div style={{ fontSize: 12.5, color: 'var(--text-muted)', marginBottom: 8 }}>{q.sub}</div>}
                  <div
                    className={q.promptLatin ? 'greek' : undefined}
                    style={{ fontSize: q.promptLatin ? '1.85rem' : '1.35rem', color: '#fff', fontWeight: 900 }}
                  >
                    {q.prompt}
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 10, marginTop: 22 }}>
                    {q.options.map((opt, oi) => {
                      const isRight = oi === q.correctIdx;
                      const isSel = picked === oi;
                      return (
                        <button
                          key={oi}
                          type="button"
                          className="fun-btn subtle"
                          style={{
                            padding: '12px 14px',
                            justifyContent: 'center',
                            fontSize: 14,
                            background:
                              picked === null
                                ? undefined
                                : isRight
                                ? 'rgba(52, 211, 153, 0.22)'
                                : isSel
                                ? 'rgba(251, 113, 133, 0.22)'
                                : undefined,
                            borderColor:
                              picked === null
                                ? undefined
                                : isRight
                                ? 'rgba(52, 211, 153, 0.7)'
                                : isSel
                                ? 'rgba(251, 113, 133, 0.7)'
                                : undefined,
                          }}
                          onClick={() => handlePick(oi)}
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>

                  {picked !== null && (
                    <div
                      className="view-enter"
                      style={{
                        marginTop: 18,
                        padding: '12px 14px',
                        borderRadius: 14,
                        textAlign: 'left',
                        background: picked === q.correctIdx ? 'rgba(52, 211, 153, 0.13)' : 'rgba(251, 113, 133, 0.12)',
                        border: `1px solid ${picked === q.correctIdx ? 'rgba(52, 211, 153, 0.5)' : 'rgba(251, 113, 133, 0.5)'}`,
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        gap: 10,
                        flexWrap: 'wrap',
                      }}
                    >
                      <div style={{ fontSize: 13.5, color: 'var(--text-body)' }}>
                        <IconSpark size={12} /> <strong>Minerva:</strong> {q.explanation}
                      </div>
                      <button type="button" className="fun-btn active" onClick={nextQ}>
                        {qIdx + 1 >= questions.length ? 'Sonucu Gör →' : 'Sonraki Soru →'}
                      </button>
                    </div>
                  )}
                </div>
              </div>
            );
          })()
        )}
      </div>
    </section>
  );
};
