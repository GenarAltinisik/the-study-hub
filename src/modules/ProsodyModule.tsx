import React, { useEffect, useMemo, useState } from 'react';
import {
  ACCENT_LABELS,
  SENTENCE_HUNT_TASKS,
  SPIRITUS_LABELS,
  SYLLABLE_EXERCISES,
  SYLLABLE_RULES_GUIDE,
  SYL_POS_LABELS,
  WORD_MARK_QUESTIONS,
  inspectWordProsody,
  matchesHuntMission,
  type AccentKind,
  type SpiritusKind,
  type SyllableCategory,
  type SyllablePos,
  type WordProsodyInfo,
} from '../data/prosodyData';
import {
  IconCheck,
  IconChevronLeft,
  IconChevronRight,
  IconScissors,
  IconSliders,
  IconSpark,
  IconTarget,
  IconWave,
} from '../components/Icons';

interface Props {
  onCelebrate: () => void;
  onGlitch: () => void;
}

type ProsodySubMenu = 'word_marks' | 'sentence_marks' | 'syllables';

const ACCENT_CHOICES: AccentKind[] = ['acutus', 'gravis', 'circumflexus', 'aton', 'double'];
const SYLPOS_CHOICES: SyllablePos[] = ['antepaenultima', 'paenultima', 'ultima', 'none'];
const SPIRITUS_CHOICES: SpiritusKind[] = ['asper', 'lenis', 'none'];

const SYL_CATS: { id: SyllableCategory; label: string }[] = [
  { id: 'all', label: 'Tümü (36)' },
  { id: 'basic', label: 'Temel' },
  { id: 'diphthong_double', label: 'Diftong & Çift' },
  { id: 'clusters', label: 'Ünsüz Kümeleri' },
  { id: 'compounds', label: 'Bileşik Fiiller' },
];

/** Bir kelimeyi Unicode grapheme (base harf + üzerindeki işaretler) dizisine böler */
function splitGraphemes(word: string): string[] {
  const nfd = word.normalize('NFD');
  const out: string[] = [];
  for (const ch of nfd) {
    if (/[\u0300-\u036f]/.test(ch)) {
      if (out.length > 0) out[out.length - 1] += ch;
    } else {
      out.push(ch);
    }
  }
  return out.map((g) => g.normalize('NFC'));
}

function syllablesToCutSet(syllables: string[]): number[] {
  const cuts: number[] = [];
  let cursor = 0;
  for (let i = 0; i < syllables.length - 1; i++) {
    cursor += splitGraphemes(syllables[i]).length;
    cuts.push(cursor);
  }
  return cuts;
}

function buildSyllablesFromCuts(graphemes: string[], cuts: number[]): string[] {
  const sorted = [...cuts].sort((a, b) => a - b);
  const res: string[] = [];
  let start = 0;
  for (const c of sorted) {
    if (c > start && c < graphemes.length) {
      res.push(graphemes.slice(start, c).join(''));
      start = c;
    }
  }
  res.push(graphemes.slice(start).join(''));
  return res;
}

function arraysEqual(a: number[], b: number[]): boolean {
  if (a.length !== b.length) return false;
  return a.every((v, i) => v === b[i]);
}

function positionLabelFromEnd(sylIdx: number, total: number): string {
  const fromEnd = total - sylIdx;
  if (fromEnd === 1) return 'Ultima (Son)';
  if (fromEnd === 2) return 'Paenultima (2.)';
  if (fromEnd === 3) return 'Antepaen. (3.)';
  return `${sylIdx + 1}. hece`;
}

export const ProsodyModule: React.FC<Props> = ({ onCelebrate, onGlitch }) => {
  const [subMenu, setSubMenu] = useState<ProsodySubMenu>('word_marks');
  const [showGuide, setShowGuide] = useState(false);

  // ---- MENÜ 1: KELİME TON & İŞARET BİLME ----
  const [wmIdx, setWmIdx] = useState(0);
  const [pickAccent, setPickAccent] = useState<AccentKind | null>(null);
  const [pickSylPos, setPickSylPos] = useState<SyllablePos | null>(null);
  const [pickSpiritus, setPickSpiritus] = useState<SpiritusKind | null>(null);
  const [wmChecked, setWmChecked] = useState(false);
  const [wmSolved, setWmSolved] = useState<Record<string, boolean>>({});

  // ---- MENÜ 2: CÜMLE İÇİ İŞARET AVI ----
  const [huntIdx, setHuntIdx] = useState(0);
  const [huntPicks, setHuntPicks] = useState<number[]>([]);
  const [huntChecked, setHuntChecked] = useState(false);
  const [huntInspectIdx, setHuntInspectIdx] = useState<number | null>(null);
  const [huntSolved, setHuntSolved] = useState<Record<string, boolean>>({});

  // ---- MENÜ 3: KELİMELERİ HECELERE AYIRMA ----
  const [sylCat, setSylCat] = useState<SyllableCategory>('all');
  const [sylIdx, setSylIdx] = useState(0);
  const [cuts, setCuts] = useState<number[]>([]);
  const [sylStatus, setSylStatus] = useState<'idle' | 'ok' | 'wrong'>('idle');
  const [sylShake, setSylShake] = useState(0);
  const [sylSolved, setSylSolved] = useState<Record<string, boolean>>({});

  // Menü 1 aktif soru
  const wmQ = WORD_MARK_QUESTIONS[wmIdx % WORD_MARK_QUESTIONS.length];
  const wmInfo = useMemo(() => inspectWordProsody(wmQ.word), [wmQ.word]);

  const resetWm = (nextIdx: number) => {
    setWmIdx((nextIdx + WORD_MARK_QUESTIONS.length) % WORD_MARK_QUESTIONS.length);
    setPickAccent(null);
    setPickSylPos(null);
    setPickSpiritus(null);
    setWmChecked(false);
  };

  const checkWm = () => {
    if (!pickAccent || !pickSylPos || !pickSpiritus) return;
    setWmChecked(true);
    const allOk =
      pickAccent === wmInfo.accent &&
      pickSylPos === wmInfo.syllablePos &&
      pickSpiritus === wmInfo.spiritus;
    if (allOk) {
      setWmSolved((m) => ({ ...m, [wmQ.id]: true }));
      onCelebrate();
    } else {
      onGlitch();
    }
  };

  // Menü 2 aktif görev
  const huntTask = SENTENCE_HUNT_TASKS[huntIdx % SENTENCE_HUNT_TASKS.length];
  const huntWords: WordProsodyInfo[] = useMemo(
    () => huntTask.greek.trim().split(/\s+/).map((w) => inspectWordProsody(w)),
    [huntTask.greek]
  );
  const huntTargetIndices = useMemo(
    () =>
      huntWords
        .map((info, i) => (matchesHuntMission(info, huntTask.missionType) ? i : -1))
        .filter((i) => i >= 0),
    [huntWords, huntTask.missionType]
  );

  const resetHunt = (nextIdx: number) => {
    setHuntIdx((nextIdx + SENTENCE_HUNT_TASKS.length) % SENTENCE_HUNT_TASKS.length);
    setHuntPicks([]);
    setHuntChecked(false);
    setHuntInspectIdx(null);
  };

  const toggleHuntPick = (idx: number) => {
    if (huntChecked) {
      setHuntInspectIdx(idx);
      return;
    }
    setHuntPicks((prev) => (prev.includes(idx) ? prev.filter((x) => x !== idx) : [...prev, idx]));
  };

  const checkHunt = () => {
    setHuntChecked(true);
    const sortedPicks = [...huntPicks].sort((a, b) => a - b);
    const exact = arraysEqual(sortedPicks, huntTargetIndices);
    if (exact) {
      setHuntSolved((m) => ({ ...m, [huntTask.id]: true }));
      onCelebrate();
    } else {
      onGlitch();
    }
  };

  // Menü 3 aktif heceleme
  const sylList = useMemo(
    () => (sylCat === 'all' ? SYLLABLE_EXERCISES : SYLLABLE_EXERCISES.filter((x) => x.category === sylCat)),
    [sylCat]
  );
  const sylEx = sylList[sylIdx % Math.max(1, sylList.length)];
  const sylGraphemes = useMemo(() => splitGraphemes(sylEx.word), [sylEx.word]);
  const expectedCuts = useMemo(() => syllablesToCutSet(sylEx.syllables), [sylEx]);
  const altCutSets = useMemo(
    () => (sylEx.altSyllables || []).map((a) => syllablesToCutSet(a)),
    [sylEx]
  );
  const userSyllables = useMemo(() => buildSyllablesFromCuts(sylGraphemes, cuts), [sylGraphemes, cuts]);

  const resetSyl = (nextIdx: number) => {
    setSylIdx((nextIdx + sylList.length) % sylList.length);
    setCuts([]);
    setSylStatus('idle');
  };

  const toggleCut = (pos: number) => {
    if (sylStatus === 'ok') return;
    setSylStatus('idle');
    setCuts((prev) => (prev.includes(pos) ? prev.filter((x) => x !== pos) : [...prev, pos].sort((a, b) => a - b)));
  };

  const checkSyl = () => {
    const sorted = [...cuts].sort((a, b) => a - b);
    const ok =
      arraysEqual(sorted, expectedCuts) || altCutSets.some((alt) => arraysEqual(sorted, alt));
    if (ok) {
      setSylStatus('ok');
      setSylSolved((m) => ({ ...m, [sylEx.id]: true }));
      onCelebrate();
    } else {
      setSylStatus('wrong');
      setSylShake((n) => n + 1);
      onGlitch();
    }
  };

  // Heceleme ekranında Enter ile hızlı kontrol / geçiş
  useEffect(() => {
    if (subMenu !== 'syllables') return;
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.key === 'Enter') {
        if (sylStatus === 'ok') resetSyl(sylIdx + 1);
        else checkSyl();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const wmSolvedCount = Object.keys(wmSolved).length;
  const huntSolvedCount = Object.keys(huntSolved).length;
  const sylSolvedCount = sylList.filter((x) => sylSolved[x.id]).length;

  return (
    <section className="glass-panel view-enter">
      {/* TOP BAR: 3 ALT MENÜ + KURALLAR REHBERİ */}
      <div
        className="panel-topbar"
        style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap' }}
      >
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
          <span className="pill-tag pill-cyan">
            <IconWave size={13} /> TON & HECE
          </span>
          <div className="seg-dock" role="tablist" aria-label="Ton ve Hece Alıştırma Menüleri">
            <button
              role="tab"
              aria-selected={subMenu === 'word_marks'}
              className={`seg-btn ${subMenu === 'word_marks' ? 'active' : ''}`}
              onClick={() => setSubMenu('word_marks')}
            >
              <IconWave size={14} />
              <span>Kelime Ton & İşaret</span>
            </button>
            <button
              role="tab"
              aria-selected={subMenu === 'sentence_marks'}
              className={`seg-btn ${subMenu === 'sentence_marks' ? 'active' : ''}`}
              onClick={() => setSubMenu('sentence_marks')}
            >
              <IconTarget size={14} />
              <span>Cümle İşaret Avı</span>
            </button>
            <button
              role="tab"
              aria-selected={subMenu === 'syllables'}
              className={`seg-btn ${subMenu === 'syllables' ? 'active-teal' : ''}`}
              onClick={() => setSubMenu('syllables')}
            >
              <IconScissors size={14} />
              <span>Hecelere Ayır</span>
            </button>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <span className="pill-tag pill-exam">
            {subMenu === 'word_marks'
              ? `${wmSolvedCount}/${WORD_MARK_QUESTIONS.length}`
              : subMenu === 'sentence_marks'
              ? `${huntSolvedCount}/${SENTENCE_HUNT_TASKS.length}`
              : `${sylSolvedCount}/${sylList.length}`}
          </span>
          <button
            className={`fun-btn subtle ${showGuide ? 'gold-solid' : ''}`}
            onClick={() => setShowGuide((v) => !v)}
          >
            <IconSliders size={13} />
            <span>{showGuide ? 'Kuralları Gizle' : 'Kurallar Rehberi'}</span>
          </button>
        </div>
      </div>

      {/* BODY */}
      <div className="panel-scroll">
        {/* AÇILIR KAPANIR KURALLAR REHBERİ */}
        {showGuide && (
          <div
            className="grammar-card view-enter"
            style={{
              background: 'rgba(45, 212, 191, 0.06)',
              borderColor: 'rgba(45, 212, 191, 0.35)',
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))',
              gap: 14,
            }}
          >
            <div>
              <div style={{ color: '#5eead4', fontWeight: 900, fontSize: 13, marginBottom: 6 }}>
                Tonlama (Accentus) & Soluk (Spiritus)
              </div>
              <div style={{ fontSize: 12.5, display: 'flex', flexDirection: 'column', gap: 4 }}>
                <div><strong>Acutus (´):</strong> Yüksek ton · son 3 hecede olabilir.</div>
                <div><strong>Gravis (`):</strong> Yalnızca son hecede, başka kelime önünde.</div>
                <div><strong>Circumflexus (῀):</strong> Yalnızca uzun ünlüde · son 2 hecede.</div>
                <div><strong>Spiritus Asper (῾):</strong> Sağa açık → “h” sesi verir (ὁ, ἥλιος, ὕδωρ, ῥ-).</div>
                <div><strong>Spiritus Lenis (᾿):</strong> Sola açık → sessiz (ἄνθρωπος, οἶκος).</div>
              </div>
            </div>
            {SYLLABLE_RULES_GUIDE.map((r) => (
              <div key={r.title}>
                <div style={{ color: '#e9d5ff', fontWeight: 900, fontSize: 13, marginBottom: 4 }}>{r.title}</div>
                <div style={{ fontSize: 12.5, color: 'var(--text-body)' }}>{r.text}</div>
              </div>
            ))}
          </div>
        )}

        {/* ============================================================
            MENÜ 1: KELİME TON & İŞARET BİLME
           ============================================================ */}
        {subMenu === 'word_marks' && (
          <div key={wmQ.id} className="view-enter" style={{ maxWidth: 820, margin: '0 auto', display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div className="prosody-stage" style={{ textAlign: 'center' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                <span className="pill-tag pill-purple">
                  Kelime {(wmIdx % WORD_MARK_QUESTIONS.length) + 1} / {WORD_MARK_QUESTIONS.length}
                </span>
                <div style={{ display: 'flex', gap: 6 }}>
                  <button className="fun-btn subtle" onClick={() => resetWm(wmIdx - 1)}>
                    <IconChevronLeft size={14} /> Önceki
                  </button>
                  <button className="fun-btn subtle" onClick={() => resetWm(wmIdx + 1)}>
                    Sonraki <IconChevronRight size={14} />
                  </button>
                </div>
              </div>

              <div className="greek-hero" style={{ fontSize: '3rem', lineHeight: 1.2, letterSpacing: '0.03em' }}>
                {wmQ.word}
              </div>
              <div style={{ color: 'var(--text-muted)', fontSize: 14, marginTop: 4 }}>
                {wmQ.meaningTr}
              </div>

              {/* KONTROL SONRASI HECE PATLAMASI */}
              {wmChecked && (
                <div
                  className="view-enter"
                  style={{
                    marginTop: 18,
                    paddingTop: 16,
                    borderTop: '1px dashed var(--border-soft)',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: 10,
                  }}
                >
                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', justifyContent: 'center' }}>
                    {wmQ.syllables.map((s, si) => {
                      const hasAcc = /[\u0300\u0301\u0342]/.test(s.normalize('NFD'));
                      return (
                        <div key={si} className={`syl-block ${hasAcc ? 'is-accented' : ''}`}>
                          <span className="greek" style={{ fontSize: '1.5rem' }}>{s}</span>
                          <span style={{ fontSize: 10.5, color: hasAcc ? '#5eead4' : 'var(--text-muted)', fontWeight: 900 }}>
                            {positionLabelFromEnd(si, wmQ.syllables.length)}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', justifyContent: 'center' }}>
                    <span className="pill-tag pill-cyan">{wmInfo.greekName}</span>
                    {wmInfo.hasIotaSub && <span className="pill-tag pill-gold">Iota Subscriptum (ᾳ/ῃ/ῳ)</span>}
                  </div>
                </div>
              )}
            </div>

            {/* 3 SORU GRUBU: TONLAMA, HECE KONUMU, SOLUK İŞARETİ */}
            <div className="grammar-card" style={{ marginBottom: 0, display: 'flex', flexDirection: 'column', gap: 14 }}>
              {/* 1) Tonlama */}
              <div>
                <div style={{ fontSize: 12.5, color: 'var(--text-muted)', fontWeight: 900, marginBottom: 7 }}>
                  1. Tonlama (Accentus) Türü Nedir?
                </div>
                <div style={{ display: 'flex', gap: 7, flexWrap: 'wrap' }}>
                  {ACCENT_CHOICES.map((k) => {
                    const sel = pickAccent === k;
                    let cls = sel ? 'active' : 'subtle';
                    if (wmChecked) {
                      if (k === wmInfo.accent) cls = 'good';
                      else if (sel) cls = 'bad';
                    }
                    return (
                      <button
                        key={k}
                        className={`fun-btn ${cls}`}
                        disabled={wmChecked}
                        onClick={() => {
                          setPickAccent(k);
                          if (k === 'aton') setPickSylPos('none');
                        }}
                      >
                        <span style={{ fontSize: 15, fontWeight: 900 }}>{ACCENT_LABELS[k].symbol}</span>
                        <span>{ACCENT_LABELS[k].label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 2) Hece Konumu */}
              <div>
                <div style={{ fontSize: 12.5, color: 'var(--text-muted)', fontWeight: 900, marginBottom: 7 }}>
                  2. Ana Vurgu Hangi Hecede? (Sondan Say!)
                </div>
                <div style={{ display: 'flex', gap: 7, flexWrap: 'wrap' }}>
                  {SYLPOS_CHOICES.map((k) => {
                    const sel = pickSylPos === k;
                    let cls = sel ? 'active' : 'subtle';
                    if (wmChecked) {
                      if (k === wmInfo.syllablePos) cls = 'good';
                      else if (sel) cls = 'bad';
                    }
                    return (
                      <button
                        key={k}
                        className={`fun-btn ${cls}`}
                        disabled={wmChecked}
                        onClick={() => setPickSylPos(k)}
                      >
                        {SYL_POS_LABELS[k].label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 3) Soluk İşareti */}
              <div>
                <div style={{ fontSize: 12.5, color: 'var(--text-muted)', fontWeight: 900, marginBottom: 7 }}>
                  3. Soluk İşareti (Spiritus) Nedir?
                </div>
                <div style={{ display: 'flex', gap: 7, flexWrap: 'wrap' }}>
                  {SPIRITUS_CHOICES.map((k) => {
                    const sel = pickSpiritus === k;
                    let cls = sel ? 'active' : 'subtle';
                    if (wmChecked) {
                      if (k === wmInfo.spiritus) cls = 'good';
                      else if (sel) cls = 'bad';
                    }
                    return (
                      <button
                        key={k}
                        className={`fun-btn ${cls}`}
                        disabled={wmChecked}
                        onClick={() => setPickSpiritus(k)}
                      >
                        <span style={{ fontSize: 16, fontWeight: 900 }}>{SPIRITUS_LABELS[k].symbol}</span>
                        <span>{SPIRITUS_LABELS[k].label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* KONTROL & AÇIKLAMA */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap', paddingTop: 6, borderTop: '1px dashed var(--border-soft)' }}>
                {wmChecked ? (
                  <>
                    <div style={{ flex: '1 1 380px', fontSize: 13.5, color: '#99f6e4' }}>
                      <strong>Athena · </strong>
                      {wmQ.ruleExplanation}
                    </div>
                    <button className="fun-btn active" onClick={() => resetWm(wmIdx + 1)}>
                      Sonraki Kelime →
                    </button>
                  </>
                ) : (
                  <>
                    <span style={{ fontSize: 12.5, color: 'var(--text-muted)' }}>
                      3 soruyu da seçip kontrol et!
                    </span>
                    <button
                      className="fun-btn good"
                      disabled={!pickAccent || !pickSylPos || !pickSpiritus}
                      onClick={checkWm}
                    >
                      <IconCheck size={14} /> Kontrol Et
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>
        )}

        {/* ============================================================
            MENÜ 2: CÜMLE İÇİ İŞARET AVI
           ============================================================ */}
        {subMenu === 'sentence_marks' && (
          <div key={huntTask.id} className="view-enter" style={{ maxWidth: 920, margin: '0 auto', display: 'flex', flexDirection: 'column', gap: 14 }}>
            {/* GÖREV ŞERİDİ */}
            <div
              className="grammar-card"
              style={{
                marginBottom: 0,
                borderColor: 'rgba(232, 121, 249, 0.45)',
                background: 'rgba(192, 132, 252, 0.08)',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: 12,
                flexWrap: 'wrap',
              }}
            >
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                  <span className="pill-tag pill-purple">
                    Görev {(huntIdx % SENTENCE_HUNT_TASKS.length) + 1}/{SENTENCE_HUNT_TASKS.length}
                  </span>
                  <span className="pill-tag">{huntTask.sourceCode}</span>
                  <span className="pill-tag pill-cyan">
                    Hedef: {huntTargetIndices.length} kelime
                  </span>
                </div>
                <div style={{ color: '#fff', fontWeight: 900, fontSize: 16 }}>
                  {huntTask.prompt}
                </div>
                <div style={{ color: 'var(--text-muted)', fontSize: 12.5, marginTop: 2 }}>
                  {huntTask.hint}
                </div>
              </div>

              <div style={{ display: 'flex', gap: 6, flexShrink: 0 }}>
                <button className="fun-btn subtle" onClick={() => resetHunt(huntIdx - 1)}>
                  <IconChevronLeft size={14} />
                </button>
                <button className="fun-btn subtle" onClick={() => resetHunt(huntIdx + 1)}>
                  <IconChevronRight size={14} />
                </button>
              </div>
            </div>

            {/* CÜMLE SAHNESİ */}
            <div className="prosody-stage">
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
                {huntWords.map((info, i) => {
                  const isTarget = huntTargetIndices.includes(i);
                  const isPicked = huntPicks.includes(i);
                  let stateCls = '';
                  if (!huntChecked) {
                    if (isPicked) stateCls = 'is-picked';
                  } else {
                    if (isPicked && isTarget) stateCls = 'is-hit';
                    else if (!isPicked && isTarget) stateCls = 'is-missed';
                    else if (isPicked && !isTarget) stateCls = 'is-false';
                  }
                  return (
                    <button
                      key={i}
                      type="button"
                      className={`hunt-chip ${stateCls}`}
                      onClick={() => toggleHuntPick(i)}
                    >
                      <span className="greek" style={{ fontSize: '1.55rem' }}>
                        {info.surface}
                      </span>
                      {huntChecked && (isTarget || isPicked) && (
                        <span
                          style={{
                            fontSize: 10.5,
                            fontWeight: 900,
                            marginTop: 3,
                            color:
                              isPicked && isTarget
                                ? '#6ee7b7'
                                : !isPicked && isTarget
                                ? '#5eead4'
                                : '#fda4af',
                          }}
                        >
                          {isPicked && isTarget ? '✓ Buldun' : !isPicked && isTarget ? '! Kaçtı' : '× Değil'}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>

              <div style={{ marginTop: 18, paddingTop: 14, borderTop: '1px dashed var(--border-soft)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>
                  {huntChecked
                    ? `Çeviri: “${huntTask.naturalTr}” · Herhangi bir kelimeye tıklayıp tüm işaretlerini incele!`
                    : `Seçilen: ${huntPicks.length} kelime (Hedef: ${huntTargetIndices.length})`}
                </span>
                <div style={{ display: 'flex', gap: 8 }}>
                  {!huntChecked ? (
                    <button
                      className="fun-btn good"
                      disabled={huntPicks.length === 0}
                      onClick={checkHunt}
                    >
                      <IconCheck size={14} /> Kontrol Et
                    </button>
                  ) : (
                    <>
                      <button className="fun-btn subtle" onClick={() => resetHunt(huntIdx)}>
                        Tekrar Dene
                      </button>
                      <button className="fun-btn active" onClick={() => resetHunt(huntIdx + 1)}>
                        Sonraki Görev →
                      </button>
                    </>
                  )}
                </div>
              </div>
            </div>

            {/* KONTROL SONRASI KELİME İŞARET İNCELEYİCİ */}
            {huntChecked && huntInspectIdx !== null && huntWords[huntInspectIdx] && (
              <div className="inspector-card view-enter" style={{ marginBottom: 0 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                  <span className="greek" style={{ fontSize: '1.55rem' }}>
                    {huntWords[huntInspectIdx].clean}
                  </span>
                  <span className="pill-tag pill-cyan">
                    {ACCENT_LABELS[huntWords[huntInspectIdx].accent].symbol}{' '}
                    {ACCENT_LABELS[huntWords[huntInspectIdx].accent].label}
                  </span>
                  <span className="pill-tag pill-purple">{huntWords[huntInspectIdx].greekName}</span>
                  <span className="pill-tag">
                    Soluk: {SPIRITUS_LABELS[huntWords[huntInspectIdx].spiritus].label}
                  </span>
                  <span className="pill-tag">
                    {huntWords[huntInspectIdx].syllableCount} hece
                  </span>
                  {huntWords[huntInspectIdx].hasIotaSub && (
                    <span className="pill-tag pill-gold">Iota Subscriptum</span>
                  )}
                  {huntWords[huntInspectIdx].hasElisio && (
                    <span className="pill-tag pill-orange">Elisio (’)</span>
                  )}
                </div>
              </div>
            )}
          </div>
        )}

        {/* ============================================================
            MENÜ 3: KELİMELERİ HECELERE AYIRMA ALIŞTIRMASI
           ============================================================ */}
        {subMenu === 'syllables' && (
          <div style={{ maxWidth: 820, margin: '0 auto', display: 'flex', flexDirection: 'column', gap: 14 }}>
            {/* KATEGORİ & GEZİNME */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                {SYL_CATS.map((c) => (
                  <button
                    key={c.id}
                    className={`fun-btn subtle ${sylCat === c.id ? 'active' : ''}`}
                    onClick={() => {
                      setSylCat(c.id);
                      setSylIdx(0);
                      setCuts([]);
                      setSylStatus('idle');
                    }}
                  >
                    {c.label}
                  </button>
                ))}
              </div>

              <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                <span className="pill-tag">
                  {(sylIdx % sylList.length) + 1} / {sylList.length}
                </span>
                <button className="fun-btn subtle" onClick={() => resetSyl(sylIdx - 1)}>
                  <IconChevronLeft size={14} />
                </button>
                <button className="fun-btn subtle" onClick={() => resetSyl(sylIdx + 1)}>
                  <IconChevronRight size={14} />
                </button>
              </div>
            </div>

            {/* İNTERAKTİF HARF ARASI MAKAS / AYIRICI SAHNESİ */}
            <div
              key={`${sylEx.id}_${sylShake}`}
              className={`prosody-stage ${sylStatus === 'wrong' ? 'shake-wrong' : ''}`}
              style={{
                textAlign: 'center',
                borderColor:
                  sylStatus === 'ok'
                    ? 'rgba(52, 211, 153, 0.65)'
                    : sylStatus === 'wrong'
                    ? 'rgba(251, 113, 133, 0.6)'
                    : 'var(--border-mid)',
              }}
            >
              <div style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 14 }}>
                Harflerin <strong style={{ color: '#e9d5ff' }}>arasına tıklayarak</strong> kelimeyi Eski Yunanca hecelerine ayır!
              </div>

              <div className="syl-splitter-row" role="group" aria-label={`${sylEx.word} hece ayırıcı`}>
                {sylGraphemes.map((g, gi) => (
                  <React.Fragment key={gi}>
                    <span className="syl-letter">{g}</span>
                    {gi < sylGraphemes.length - 1 && (
                      <button
                        type="button"
                        className={[
                          'syl-cut-btn',
                          cuts.includes(gi + 1) ? 'is-cut' : '',
                          sylStatus === 'ok' && cuts.includes(gi + 1) ? 'is-correct' : '',
                          sylStatus === 'wrong' && cuts.includes(gi + 1) && !expectedCuts.includes(gi + 1)
                            ? 'is-wrong'
                            : '',
                        ]
                          .filter(Boolean)
                          .join(' ')}
                        onClick={() => toggleCut(gi + 1)}
                        aria-label={`${g} ile ${sylGraphemes[gi + 1]} arasından böl`}
                        title="Heceleri buradan ayır / birleştir"
                      />
                    )}
                  </React.Fragment>
                ))}
              </div>

              <div style={{ marginTop: 12, fontSize: 13.5, color: 'var(--text-muted)' }}>
                Anlamı: <strong style={{ color: '#fff' }}>{sylEx.meaningTr}</strong>
              </div>

              {/* CANLI HECE ÖNİZLEMESİ */}
              <div style={{ marginTop: 16, display: 'flex', justifyContent: 'center', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
                {userSyllables.map((sy, i) => (
                  <div key={i} className={`syl-block ${sylStatus === 'ok' ? 'is-good' : ''}`}>
                    <span className="greek" style={{ fontSize: '1.35rem' }}>{sy}</span>
                    <span style={{ fontSize: 10, color: 'var(--text-muted)', fontWeight: 800 }}>
                      {sylStatus === 'ok' ? positionLabelFromEnd(i, userSyllables.length) : `${i + 1}.`}
                    </span>
                  </div>
                ))}
              </div>

              {/* EYLEM DÜĞMELERİ */}
              <div style={{ marginTop: 20, display: 'flex', justifyContent: 'center', gap: 10, flexWrap: 'wrap' }}>
                <button
                  className="fun-btn subtle"
                  disabled={cuts.length === 0 || sylStatus === 'ok'}
                  onClick={() => {
                    setCuts([]);
                    setSylStatus('idle');
                  }}
                >
                  Temizle
                </button>
                {sylStatus !== 'ok' ? (
                  <button className="fun-btn good" onClick={checkSyl}>
                    <IconCheck size={14} /> Kontrol Et [Enter]
                  </button>
                ) : (
                  <button className="fun-btn active" onClick={() => resetSyl(sylIdx + 1)}>
                    Sonraki Kelime →
                  </button>
                )}
              </div>
            </div>

            {/* GERİ BİLDİRİM & ATHENA KURAL AÇIKLAMASI */}
            {sylStatus === 'ok' && (
              <div
                className="view-enter"
                style={{
                  padding: '13px 16px',
                  borderRadius: 15,
                  background: 'rgba(52, 211, 153, 0.13)',
                  border: '1px solid rgba(52, 211, 153, 0.5)',
                  color: '#6ee7b7',
                  fontSize: 14,
                }}
              >
                <div style={{ fontWeight: 900, marginBottom: 4 }}>
                  ✓ Mükemmel!{' '}
                  <span className="greek" style={{ color: '#fff', fontSize: '1.15em' }}>
                    {sylEx.syllables.join(' - ')}
                  </span>{' '}
                  ({sylEx.syllables.length} hece)
                </div>
                <div style={{ color: 'var(--text-body)', fontSize: 13.5 }}>
                  <IconSpark size={13} /> <strong>Athena:</strong> {sylEx.ruleTip}
                </div>
              </div>
            )}

            {sylStatus === 'wrong' && (
              <div
                className="view-enter"
                style={{
                  padding: '13px 16px',
                  borderRadius: 15,
                  background: 'rgba(251, 113, 133, 0.12)',
                  border: '1px solid rgba(251, 113, 133, 0.5)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 8,
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
                  <div style={{ color: '#fda4af', fontSize: 14, fontWeight: 900 }}>
                    × Doğru heceleme:{' '}
                    <span className="greek" style={{ color: '#5eead4', fontSize: '1.2em' }}>
                      {sylEx.syllables.join(' - ')}
                    </span>
                  </div>
                  <button
                    className="fun-btn subtle"
                    onClick={() => {
                      setCuts(expectedCuts);
                      setSylStatus('ok');
                    }}
                  >
                    Doğrusunu Uygula
                  </button>
                </div>
                <div style={{ color: 'var(--text-body)', fontSize: 13.5 }}>
                  <strong>Athena · </strong>
                  {sylEx.ruleTip}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
};
