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

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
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
  const [mode, setMode] = useState<'gr2tr' | 'tr2gr' | 'grammar' | 'mixed'>('gr2tr');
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
    if (mode === 'grammar') qs = shuffle(GRAMMAR_QUESTIONS);
    else if (mode === 'mixed') {
      qs = shuffle([
        ...buildVocabQuestions(examPool, 4, 'gr2tr'),
        ...buildVocabQuestions(examPool, 3, 'tr2gr'),
        ...shuffle(GRAMMAR_QUESTIONS).slice(0, 3),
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
              ★ Final Havuzu Hazır · {examPool.length} Siyah Kelime · 0 Turuncu Kelime
            </span>
            <h2 style={{ margin: 0, fontSize: 24, fontWeight: 900, color: '#fff' }}>
              Athena ile Final Antrenmanı!
            </h2>
            <p style={{ maxWidth: 480, margin: 0, color: 'var(--text-body)' }}>
              Sözlük PDF’indeki turuncu kelimeler bu testten tamamen çıkarıldı. Sadece sınavda sorumlu olduğun kelimeler ve gramer kuralları karşına çıkar!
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
