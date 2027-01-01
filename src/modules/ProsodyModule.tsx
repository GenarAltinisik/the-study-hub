import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  EMPTY_MARKS,
  SYLLABLE_RULES_GUIDE,
  composeGreekLetter,
  hasAnyMark,
  marksEqual,
  parseWordLetters,
  type LetterAccent,
  type LetterMarks,
  type LetterSpiritus,
  type ParsedGreekLetter,
  type SentencePlaceFocus,
  type SyllableCategory,
  type WordPlaceCategory,
} from '../data/prosodyData';
import {
  getAllSentencePlacementExercises,
  getAllSyllableExercises,
  getAllWordPlacementExercises,
  shuffleArray,
} from '../data/prosodyGenerator';
import {
  IconCheck,
  IconChevronLeft,
  IconChevronRight,
  IconPen,
  IconScissors,
  IconShuffle,
  IconSliders,
  IconSpark,
  IconWave,
} from '../components/Icons';

interface Props {
  onCelebrate: () => void;
  onGlitch: () => void;
}

type ProsodySubMenu = 'word_accent' | 'sentence_accent' | 'syllables';

const WP_CATS: { id: WordPlaceCategory; label: string }[] = [
  { id: 'all', label: 'Tümü' },
  { id: 'nouns', label: 'İsim Çekimleri' },
  { id: 'verbs', label: 'Fiil Çekimleri' },
  { id: 'adjs', label: 'Sıfat & Zamir' },
  { id: 'particles', label: 'Zarf, Edat & Bağlaç' },
  { id: 'special', label: 'Özel Kurallar' },
];

const SYL_CATS: { id: SyllableCategory; label: string }[] = [
  { id: 'all', label: 'Tümü' },
  { id: 'basic', label: 'Temel' },
  { id: 'diphthong_double', label: 'Diftong & Çift' },
  { id: 'clusters', label: 'Ünsüz Kümeleri' },
  { id: 'compounds', label: 'Bileşik Fiiller' },
];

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

function initialMarksForFocus(letter: ParsedGreekLetter, focus: SentencePlaceFocus): LetterMarks {
  if (focus === 'accents_only') {
    return { accent: 'none', spiritus: letter.target.spiritus, iotaSub: letter.target.iotaSub };
  }
  if (focus === 'spiritus_only') {
    return { accent: letter.target.accent, spiritus: 'none', iotaSub: letter.target.iotaSub };
  }
  return { ...EMPTY_MARKS };
}

function isLetterEditableInFocus(letter: ParsedGreekLetter, focus: SentencePlaceFocus): boolean {
  if (!letter.editable) return false;
  if (focus === 'spiritus_only') return letter.canSpiritus;
  if (focus === 'accents_only') return letter.isVowel;
  return true;
}

/**
 * Tıklanan harfin DOĞRUDAN ÜSTÜNDE açılan canlı işaret seçici balon!
 */
const FloatingLetterPopover: React.FC<{
  anchorEl: HTMLElement | null;
  letter: ParsedGreekLetter | null;
  marks: LetterMarks;
  focus?: SentencePlaceFocus;
  onToggleAccent: (a: LetterAccent) => void;
  onToggleSpiritus: (s: LetterSpiritus) => void;
  onToggleIota: () => void;
  onClearLetter: () => void;
  onClose: () => void;
}> = ({
  anchorEl,
  letter,
  marks,
  focus = 'all',
  onToggleAccent,
  onToggleSpiritus,
  onToggleIota,
  onClearLetter,
  onClose,
}) => {
  const popRef = useRef<HTMLDivElement>(null);
  const [coords, setCoords] = useState<{ left: number; top: number; below: boolean; caretX: number } | null>(null);

  const reposition = () => {
    if (!anchorEl) return;
    const ar = anchorEl.getBoundingClientRect();
    const popW = popRef.current?.offsetWidth || 240;
    const popH = popRef.current?.offsetHeight || 110;
    const margin = 12;
    const vw = window.innerWidth;

    const idealCenterX = ar.left + ar.width / 2;
    let left = idealCenterX - popW / 2;
    left = Math.max(margin, Math.min(vw - popW - margin, left));
    const caretX = Math.max(18, Math.min(popW - 18, idealCenterX - left));

    const below = ar.top < popH + 22;
    const top = below ? ar.bottom + 11 : ar.top - popH - 11;
    setCoords({ left, top, below, caretX });
  };

  useLayoutEffect(() => {
    reposition();
    const raf = requestAnimationFrame(reposition);
    return () => cancelAnimationFrame(raf);
  }, [anchorEl, letter, focus]);

  useEffect(() => {
    if (!anchorEl) return;
    const onResize = () => reposition();
    const onDown = (e: MouseEvent) => {
      const target = e.target as Node;
      if (popRef.current?.contains(target)) return;
      if (anchorEl.contains(target)) return;
      if ((target as HTMLElement)?.closest?.('.mark-tile.is-editable, .sent-char.is-editable')) return;
      onClose();
    };
    window.addEventListener('resize', onResize);
    window.addEventListener('scroll', onResize, true);
    document.addEventListener('mousedown', onDown);
    return () => {
      window.removeEventListener('resize', onResize);
      window.removeEventListener('scroll', onResize, true);
      document.removeEventListener('mousedown', onDown);
    };
  }, [anchorEl, onClose]);

  if (!anchorEl || !letter) return null;

  const showToneRow = focus !== 'spiritus_only' && letter.isVowel;
  const showSpiritusRow = focus !== 'accents_only' && letter.canSpiritus;
  const showIotaBtn = focus === 'all' && letter.canIotaSub;

  return createPortal(
    <div
      ref={popRef}
      className={`letter-mark-popover ${coords?.below ? 'is-below' : ''}`}
      style={
        {
          left: coords ? coords.left : -9999,
          top: coords ? coords.top : -9999,
          visibility: coords ? 'visible' : 'hidden',
          '--caret-x': coords ? `${coords.caretX}px` : '50%',
        } as React.CSSProperties
      }
      onMouseDown={(e) => e.stopPropagation()}
    >
      {showToneRow && (
        <div className="pop-row">
          <span className="pop-row-lbl">Ton</span>
          {(
            [
              ['acutus', 'acutus', '1'],
              ['gravis', 'gravis', '2'],
              ['circumflexus', 'circum.', '3'],
            ] as [LetterAccent, string, string][]
          ).map(([acc, lbl, key]) => {
            const on = marks.accent === acc;
            const preview = composeGreekLetter(letter.base, { ...marks, accent: acc });
            return (
              <button
                key={acc}
                type="button"
                className={`pop-sign-btn ${on ? 'is-on' : ''}`}
                onClick={() => onToggleAccent(acc)}
                aria-label={`${lbl} (Tuş: ${key})`}
              >
                <span className="pop-sign-glyph">{preview}</span>
                <span className="pop-sign-sub">{lbl}</span>
              </button>
            );
          })}
          {!showSpiritusRow && !showIotaBtn && (
            <button type="button" className="pop-clear-btn" onClick={onClearLetter} aria-label="Temizle (Backspace)">
              ⌫
            </button>
          )}
        </div>
      )}

      {(showSpiritusRow || showIotaBtn) && (
        <div className="pop-row">
          <span className="pop-row-lbl">{showSpiritusRow ? 'Soluk' : 'Alt'}</span>
          {showSpiritusRow && (
            <>
              <button
                type="button"
                className={`pop-sign-btn ${marks.spiritus === 'asper' ? 'is-on-teal' : ''}`}
                onClick={() => onToggleSpiritus('asper')}
                aria-label="Spiritus Asper (h sesi, Tuş: H)"
              >
                <span className="pop-sign-glyph">
                  {composeGreekLetter(letter.base, { ...marks, spiritus: 'asper' })}
                </span>
                <span className="pop-sign-sub">asper (h)</span>
              </button>
              <button
                type="button"
                className={`pop-sign-btn ${marks.spiritus === 'lenis' ? 'is-on-teal' : ''}`}
                onClick={() => onToggleSpiritus('lenis')}
                aria-label="Spiritus Lenis (sessiz, Tuş: L)"
              >
                <span className="pop-sign-glyph">
                  {composeGreekLetter(letter.base, { ...marks, spiritus: 'lenis' })}
                </span>
                <span className="pop-sign-sub">lenis</span>
              </button>
            </>
          )}

          {showIotaBtn && (
            <button
              type="button"
              className={`pop-sign-btn ${marks.iotaSub ? 'is-on' : ''}`}
              onClick={onToggleIota}
              aria-label="Iota Subscriptum (Tuş: I)"
            >
              <span className="pop-sign-glyph">
                {composeGreekLetter(letter.base, { ...marks, iotaSub: true })}
              </span>
              <span className="pop-sign-sub">iota alt</span>
            </button>
          )}

          <button type="button" className="pop-clear-btn" onClick={onClearLetter} aria-label="Temizle (Backspace)">
            ⌫
          </button>
        </div>
      )}
    </div>,
    document.body
  );
};

export const ProsodyModule: React.FC<Props> = ({ onCelebrate, onGlitch }) => {
  const [subMenu, setSubMenu] = useState<ProsodySubMenu>('word_accent');
  const [showGuide, setShowGuide] = useState(false);

  // Tüm sözlük + tüm çekim çeşitleri + tüm 11 metin cümleleri
  const allWords = useMemo(() => getAllWordPlacementExercises(), []);
  const allSentences = useMemo(() => getAllSentencePlacementExercises(), []);
  const allSyllables = useMemo(() => getAllSyllableExercises(), []);

  // ---- MENÜ 1: KELİMEYE İŞARET KOY (RANDOMIZE) ----
  const [wpCat, setWpCat] = useState<WordPlaceCategory>('all');
  const [wpSeed, setWpSeed] = useState(0);
  const [wpIdx, setWpIdx] = useState(0);
  const [wpMarks, setWpMarks] = useState<Record<number, LetterMarks>>({});
  const [wpSelIdx, setWpSelIdx] = useState<number | null>(null);
  const [wpStatus, setWpStatus] = useState<'idle' | 'ok' | 'wrong'>('idle');
  const [wpShake, setWpShake] = useState(0);
  const [wpSolved, setWpSolved] = useState<Record<string, boolean>>({});
  const wpTileRefs = useRef<Record<number, HTMLButtonElement | null>>({});

  // ---- MENÜ 2: CÜMLEYE İŞARET KOY (RANDOMIZE) ----
  const [spLesson, setSpLesson] = useState<number>(0); // 0 = Tümü
  const [spSeed, setSpSeed] = useState(0);
  const [spIdx, setSpIdx] = useState(0);
  const [spFocus, setSpFocus] = useState<SentencePlaceFocus>('all');
  const [spMarks, setSpMarks] = useState<Record<string, LetterMarks>>({});
  const [spSel, setSpSel] = useState<{ wi: number; li: number } | null>(null);
  const [spChecked, setSpChecked] = useState(false);
  const [spShowTip, setSpShowTip] = useState(false);
  const [spSolved, setSpSolved] = useState<Record<string, boolean>>({});
  const spCharRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  // ---- MENÜ 3: HECELERE AYIR (RANDOMIZE) ----
  const [sylCat, setSylCat] = useState<SyllableCategory>('all');
  const [sylSeed, setSylSeed] = useState(0);
  const [sylIdx, setSylIdx] = useState(0);
  const [cuts, setCuts] = useState<number[]>([]);
  const [sylStatus, setSylStatus] = useState<'idle' | 'ok' | 'wrong'>('idle');
  const [sylShake, setSylShake] = useState(0);
  const [sylSolved, setSylSolved] = useState<Record<string, boolean>>({});

  // ================= MENÜ 1 LOGIC =================
  const wpCatCounts = useMemo(() => {
    const counts: Record<WordPlaceCategory, number> = {
      all: allWords.length,
      nouns: 0,
      verbs: 0,
      adjs: 0,
      particles: 0,
      special: 0,
    };
    for (const w of allWords) counts[w.category]++;
    return counts;
  }, [allWords]);

  const wpList = useMemo(() => {
    const base = wpCat === 'all' ? allWords : allWords.filter((x) => x.category === wpCat);
    return shuffleArray(base);
    // wpSeed her Karıştır tıklamasında yeni rastgele sıra üretir
  }, [allWords, wpCat, wpSeed]);

  const wpEx = wpList[wpIdx % Math.max(1, wpList.length)];
  const wpLetters = useMemo(() => parseWordLetters(wpEx.targetWord), [wpEx.targetWord]);
  const wpEditableIndices = useMemo(
    () => wpLetters.map((l, i) => (l.editable ? i : -1)).filter((i) => i >= 0),
    [wpLetters]
  );

  useEffect(() => {
    setWpMarks({});
    setWpStatus('idle');
    setWpSelIdx(null);
  }, [wpEx.id]);

  const getWpMark = (i: number): LetterMarks => wpMarks[i] || EMPTY_MARKS;

  const updateWpMark = (idx: number, updater: (prev: LetterMarks) => LetterMarks) => {
    if (wpStatus === 'ok') return;
    setWpStatus('idle');
    setWpMarks((prev) => ({
      ...prev,
      [idx]: updater(prev[idx] || EMPTY_MARKS),
    }));
  };

  const resetWp = (nextIdx: number) => {
    setWpIdx((nextIdx + wpList.length) % wpList.length);
  };

  const checkWp = () => {
    setWpSelIdx(null);
    const allMatch = wpLetters.every((l, i) => marksEqual(getWpMark(i), l.target));
    if (allMatch) {
      setWpStatus('ok');
      setWpSolved((m) => ({ ...m, [wpEx.id]: true }));
      onCelebrate();
    } else {
      setWpStatus('wrong');
      setWpShake((n) => n + 1);
      onGlitch();
    }
  };

  const applyWpSolution = () => {
    const next: Record<number, LetterMarks> = {};
    wpLetters.forEach((l, i) => {
      if (hasAnyMark(l.target)) next[i] = { ...l.target };
    });
    setWpMarks(next);
    setWpSelIdx(null);
    setWpStatus('ok');
  };

  // ================= MENÜ 2 LOGIC =================
  const spList = useMemo(() => {
    const base = spLesson === 0 ? allSentences : allSentences.filter((x) => x.lesson === spLesson);
    return shuffleArray(base.length > 0 ? base : allSentences);
  }, [allSentences, spLesson, spSeed]);

  const spEx = spList[spIdx % Math.max(1, spList.length)];
  const spWords = useMemo(
    () => spEx.targetGreek.trim().split(/\s+/).map((w) => parseWordLetters(w)),
    [spEx.targetGreek]
  );

  const spEditablePositions = useMemo(() => {
    const list: { wi: number; li: number }[] = [];
    spWords.forEach((letters, wi) => {
      letters.forEach((l, li) => {
        if (isLetterEditableInFocus(l, spFocus)) list.push({ wi, li });
      });
    });
    return list;
  }, [spWords, spFocus]);

  const buildInitialSentenceMarks = (words: ParsedGreekLetter[][], focus: SentencePlaceFocus) => {
    const m: Record<string, LetterMarks> = {};
    words.forEach((letters, wi) => {
      letters.forEach((l, li) => {
        const init = initialMarksForFocus(l, focus);
        if (hasAnyMark(init)) m[`${wi}_${li}`] = init;
      });
    });
    return m;
  };

  useEffect(() => {
    setSpMarks(buildInitialSentenceMarks(spWords, spFocus));
    setSpChecked(false);
    setSpShowTip(false);
    setSpSel(null);
  }, [spEx.id, spFocus]);

  const getSpMark = (wi: number, li: number): LetterMarks => spMarks[`${wi}_${li}`] || EMPTY_MARKS;

  const updateSpMark = (wi: number, li: number, updater: (prev: LetterMarks) => LetterMarks) => {
    if (spChecked) return;
    const key = `${wi}_${li}`;
    setSpMarks((prev) => ({
      ...prev,
      [key]: updater(prev[key] || EMPTY_MARKS),
    }));
  };

  const resetSp = (nextIdx: number) => {
    setSpIdx((nextIdx + spList.length) % spList.length);
  };

  const spWordResults = useMemo(() => {
    return spWords.map((letters, wi) =>
      letters.every((l, li) => marksEqual(getSpMark(wi, li), l.target))
    );
  }, [spWords, spMarks]);

  const spCorrectWordCount = spWordResults.filter(Boolean).length;

  const checkSp = () => {
    setSpSel(null);
    setSpChecked(true);
    const ratio = spCorrectWordCount / Math.max(1, spWords.length);
    if (ratio >= 0.85) {
      setSpSolved((m) => ({ ...m, [spEx.id]: true }));
      onCelebrate();
    } else {
      onGlitch();
    }
  };

  const retryWrongSpWords = () => {
    const next = { ...spMarks };
    spWords.forEach((letters, wi) => {
      if (!spWordResults[wi]) {
        letters.forEach((l, li) => {
          const key = `${wi}_${li}`;
          const init = initialMarksForFocus(l, spFocus);
          if (hasAnyMark(init)) next[key] = init;
          else delete next[key];
        });
      }
    });
    setSpMarks(next);
    setSpChecked(false);
    setSpSel(null);
  };

  const applySpSolution = () => {
    const next: Record<string, LetterMarks> = {};
    spWords.forEach((letters, wi) => {
      letters.forEach((l, li) => {
        if (hasAnyMark(l.target)) next[`${wi}_${li}`] = { ...l.target };
      });
    });
    setSpMarks(next);
    setSpSel(null);
    setSpChecked(true);
  };

  // ================= MENÜ 3 LOGIC (HECELERE AYIR) =================
  const sylCatCounts = useMemo(() => {
    const counts: Record<SyllableCategory, number> = {
      all: allSyllables.length,
      basic: 0,
      diphthong_double: 0,
      clusters: 0,
      compounds: 0,
    };
    for (const s of allSyllables) counts[s.category]++;
    return counts;
  }, [allSyllables]);

  const sylList = useMemo(() => {
    const base = sylCat === 'all' ? allSyllables : allSyllables.filter((x) => x.category === sylCat);
    return shuffleArray(base);
  }, [allSyllables, sylCat, sylSeed]);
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
    setCuts((prev) =>
      prev.includes(pos) ? prev.filter((x) => x !== pos) : [...prev, pos].sort((a, b) => a - b)
    );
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

  // ================= KLAVYE KISAYOLLARI =================
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.ctrlKey || e.metaKey || e.altKey) return;

      if (e.key === 'Escape') {
        setWpSelIdx(null);
        setSpSel(null);
        return;
      }

      if (subMenu === 'syllables') {
        if (e.key === 'Enter') {
          if (sylStatus === 'ok') resetSyl(sylIdx + 1);
          else checkSyl();
        }
        return;
      }

      if (subMenu === 'word_accent') {
        if (e.key === 'Enter') {
          e.preventDefault();
          if (wpStatus === 'ok') resetWp(wpIdx + 1);
          else checkWp();
          return;
        }
        if (wpSelIdx === null) return;
        const l = wpLetters[wpSelIdx];
        if (!l) return;

        if (e.key === 'ArrowRight' || e.key === 'Tab') {
          e.preventDefault();
          const cur = wpEditableIndices.indexOf(wpSelIdx);
          const dir = e.shiftKey ? -1 : 1;
          const nxt = wpEditableIndices[(cur + dir + wpEditableIndices.length) % wpEditableIndices.length];
          if (nxt !== undefined) setWpSelIdx(nxt);
        } else if (e.key === 'ArrowLeft') {
          e.preventDefault();
          const cur = wpEditableIndices.indexOf(wpSelIdx);
          const nxt = wpEditableIndices[(cur - 1 + wpEditableIndices.length) % wpEditableIndices.length];
          if (nxt !== undefined) setWpSelIdx(nxt);
        } else if (e.key === '1' && l.isVowel) {
          updateWpMark(wpSelIdx, (m) => ({ ...m, accent: m.accent === 'acutus' ? 'none' : 'acutus' }));
        } else if (e.key === '2' && l.isVowel) {
          updateWpMark(wpSelIdx, (m) => ({ ...m, accent: m.accent === 'gravis' ? 'none' : 'gravis' }));
        } else if (e.key === '3' && l.isVowel) {
          updateWpMark(wpSelIdx, (m) => ({ ...m, accent: m.accent === 'circumflexus' ? 'none' : 'circumflexus' }));
        } else if (e.key.toLowerCase() === 'h' && l.canSpiritus) {
          updateWpMark(wpSelIdx, (m) => ({ ...m, spiritus: m.spiritus === 'asper' ? 'none' : 'asper' }));
        } else if (e.key.toLowerCase() === 'l' && l.canSpiritus) {
          updateWpMark(wpSelIdx, (m) => ({ ...m, spiritus: m.spiritus === 'lenis' ? 'none' : 'lenis' }));
        } else if (e.key.toLowerCase() === 'i' && l.canIotaSub) {
          updateWpMark(wpSelIdx, (m) => ({ ...m, iotaSub: !m.iotaSub }));
        } else if (e.key === 'Backspace' || e.key === 'Delete') {
          e.preventDefault();
          updateWpMark(wpSelIdx, () => ({ ...EMPTY_MARKS }));
        }
        return;
      }

      if (subMenu === 'sentence_accent') {
        if (e.key === 'Enter') {
          e.preventDefault();
          if (spChecked) resetSp(spIdx + 1);
          else checkSp();
          return;
        }
        if (!spSel || spChecked) return;
        const l = spWords[spSel.wi]?.[spSel.li];
        if (!l) return;

        if (e.key === 'ArrowRight' || e.key === 'Tab') {
          e.preventDefault();
          const cur = spEditablePositions.findIndex((p) => p.wi === spSel.wi && p.li === spSel.li);
          const dir = e.shiftKey ? -1 : 1;
          const nxt = spEditablePositions[(cur + dir + spEditablePositions.length) % spEditablePositions.length];
          if (nxt) setSpSel(nxt);
        } else if (e.key === 'ArrowLeft') {
          e.preventDefault();
          const cur = spEditablePositions.findIndex((p) => p.wi === spSel.wi && p.li === spSel.li);
          const nxt = spEditablePositions[(cur - 1 + spEditablePositions.length) % spEditablePositions.length];
          if (nxt) setSpSel(nxt);
        } else if (e.key === '1' && spFocus !== 'spiritus_only' && l.isVowel) {
          updateSpMark(spSel.wi, spSel.li, (m) => ({ ...m, accent: m.accent === 'acutus' ? 'none' : 'acutus' }));
        } else if (e.key === '2' && spFocus !== 'spiritus_only' && l.isVowel) {
          updateSpMark(spSel.wi, spSel.li, (m) => ({ ...m, accent: m.accent === 'gravis' ? 'none' : 'gravis' }));
        } else if (e.key === '3' && spFocus !== 'spiritus_only' && l.isVowel) {
          updateSpMark(spSel.wi, spSel.li, (m) => ({ ...m, accent: m.accent === 'circumflexus' ? 'none' : 'circumflexus' }));
        } else if (e.key.toLowerCase() === 'h' && spFocus !== 'accents_only' && l.canSpiritus) {
          updateSpMark(spSel.wi, spSel.li, (m) => ({ ...m, spiritus: m.spiritus === 'asper' ? 'none' : 'asper' }));
        } else if (e.key.toLowerCase() === 'l' && spFocus !== 'accents_only' && l.canSpiritus) {
          updateSpMark(spSel.wi, spSel.li, (m) => ({ ...m, spiritus: m.spiritus === 'lenis' ? 'none' : 'lenis' }));
        } else if (e.key.toLowerCase() === 'i' && spFocus === 'all' && l.canIotaSub) {
          updateSpMark(spSel.wi, spSel.li, (m) => ({ ...m, iotaSub: !m.iotaSub }));
        } else if (e.key === 'Backspace' || e.key === 'Delete') {
          e.preventDefault();
          updateSpMark(spSel.wi, spSel.li, () => initialMarksForFocus(l, spFocus));
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const wpSolvedCount = wpList.filter((x) => wpSolved[x.id]).length;
  const spSolvedCount = spList.filter((x) => spSolved[x.id]).length;
  const sylSolvedCount = sylList.filter((x) => sylSolved[x.id]).length;

  const wpActiveLetter = wpSelIdx !== null && wpStatus !== 'ok' ? wpLetters[wpSelIdx] || null : null;
  const wpAnchorEl = wpSelIdx !== null && wpStatus !== 'ok' ? wpTileRefs.current[wpSelIdx] || null : null;

  const spActiveLetter = spSel && !spChecked ? spWords[spSel.wi]?.[spSel.li] || null : null;
  const spAnchorEl = spSel && !spChecked ? spCharRefs.current[`${spSel.wi}_${spSel.li}`] || null : null;

  return (
    <section className="glass-panel view-enter">
      {/* TOP BAR */}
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
              aria-selected={subMenu === 'word_accent'}
              className={`seg-btn ${subMenu === 'word_accent' ? 'active' : ''}`}
              onClick={() => {
                setSubMenu('word_accent');
                setSpSel(null);
              }}
            >
              <IconPen size={14} />
              <span>Kelimeye İşaret Koy</span>
            </button>
            <button
              role="tab"
              aria-selected={subMenu === 'sentence_accent'}
              className={`seg-btn ${subMenu === 'sentence_accent' ? 'active' : ''}`}
              onClick={() => {
                setSubMenu('sentence_accent');
                setWpSelIdx(null);
              }}
            >
              <IconWave size={14} />
              <span>Cümleye İşaret Koy</span>
            </button>
            <button
              role="tab"
              aria-selected={subMenu === 'syllables'}
              className={`seg-btn ${subMenu === 'syllables' ? 'active-teal' : ''}`}
              onClick={() => {
                setSubMenu('syllables');
                setWpSelIdx(null);
                setSpSel(null);
              }}
            >
              <IconScissors size={14} />
              <span>Hecelere Ayır</span>
            </button>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <span className="pill-tag pill-exam">
            {subMenu === 'word_accent'
              ? `${wpSolvedCount}/${wpList.length}`
              : subMenu === 'sentence_accent'
              ? `${spSolvedCount}/${spList.length}`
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
                <div><strong>Acutus (´):</strong> Yüksek ton · en fazla son 3 hecede.</div>
                <div><strong>Gravis (`):</strong> Son hecedeki acutus başka kelime önünde gravis olur (enklitik hariç!).</div>
                <div><strong>Circumflexus (῀):</strong> Yalnızca uzun ünlü/diftongda · son 2 hecede.</div>
                <div><strong>Spiritus Asper (῾):</strong> Sağa açık → “h” sesi verir (ὁ, ἥλιος, ὑ-, ῥ-).</div>
                <div><strong>Spiritus Lenis (᾿):</strong> Sola açık → sessiz (ἄνθρωπος, οἶκος, ἐν).</div>
                <div><strong>Gerçek Diftong:</strong> İşaretler daima 2. ünlüye konur (οἶκος, εἰς)!</div>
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
            MENÜ 1: KELİMEYE İŞARET KOY (HARF ÜSTÜ BALON!)
           ============================================================ */}
        {subMenu === 'word_accent' && (
          <div style={{ maxWidth: 860, margin: '0 auto', display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                {WP_CATS.map((c) => (
                  <button
                    key={c.id}
                    className={`fun-btn subtle ${wpCat === c.id ? 'active' : ''}`}
                    onClick={() => {
                      setWpCat(c.id);
                      setWpIdx(0);
                    }}
                  >
                    {c.label} ({wpCatCounts[c.id]})
                  </button>
                ))}
              </div>

              <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                <button
                  className="fun-btn subtle"
                  onClick={() => {
                    setWpSeed((n) => n + 1);
                    setWpIdx(0);
                    setWpSelIdx(null);
                  }}
                  title="Tüm kelimeleri ve çeşitlerini yeniden karıştır"
                >
                  <IconShuffle size={13} />
                  <span>Karıştır</span>
                </button>
                <span className="pill-tag">
                  {(wpIdx % wpList.length) + 1} / {wpList.length}
                </span>
                <button className="fun-btn subtle" onClick={() => resetWp(wpIdx - 1)}>
                  <IconChevronLeft size={14} />
                </button>
                <button className="fun-btn subtle" onClick={() => resetWp(wpIdx + 1)}>
                  <IconChevronRight size={14} />
                </button>
              </div>
            </div>

            <div
              key={`${wpEx.id}_${wpShake}`}
              className={`prosody-stage ${wpStatus === 'wrong' ? 'shake-wrong' : ''}`}
              style={{
                textAlign: 'center',
                paddingTop: 52,
                paddingBottom: 30,
                borderColor:
                  wpStatus === 'ok'
                    ? 'rgba(52, 211, 153, 0.65)'
                    : wpStatus === 'wrong'
                    ? 'rgba(251, 113, 133, 0.62)'
                    : 'var(--border-mid)',
              }}
            >
              <div style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 14, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                <span>
                  İşaret koymak istediğin <strong style={{ color: '#e9d5ff' }}>harfin üzerine tıkla</strong> — seçebileceğin tüm işaretler doğrudan üstünde açılır!
                </span>
                {wpEx.formTag && (
                  <span className="pill-tag pill-purple" style={{ fontSize: 11 }}>
                    {wpEx.formTag}
                  </span>
                )}
              </div>

              <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 14, flexWrap: 'wrap' }}>
                <div className="mark-word-bar" role="group" aria-label="Kelime harfleri">
                  {wpLetters.map((l, i) => {
                    const userM = getWpMark(i);
                    const isSel = wpSelIdx === i;
                    const rendered = composeGreekLetter(l.base, userM);
                    const isOk = wpStatus !== 'idle' && marksEqual(userM, l.target);
                    const isErr = wpStatus === 'wrong' && !marksEqual(userM, l.target);
                    return (
                      <button
                        key={i}
                        ref={(el) => {
                          wpTileRefs.current[i] = el;
                        }}
                        type="button"
                        disabled={!l.editable}
                        className={[
                          'mark-tile',
                          l.editable ? 'is-editable' : '',
                          hasAnyMark(userM) ? 'is-marked' : '',
                          isSel && wpStatus !== 'ok' ? 'is-selected' : '',
                          isOk && (hasAnyMark(l.target) || wpStatus === 'ok') ? 'is-ok' : '',
                          isErr ? 'is-err' : '',
                        ]
                          .filter(Boolean)
                          .join(' ')}
                        onClick={() => {
                          if (!l.editable || wpStatus === 'ok') return;
                          setWpSelIdx((cur) => (cur === i ? null : i));
                        }}
                      >
                        {rendered}
                      </button>
                    );
                  })}
                </div>

                {wpEx.contextAfter && (
                  <span
                    className="greek"
                    style={{
                      fontSize: '2.1rem',
                      color: 'var(--text-muted)',
                      opacity: 0.72,
                      padding: '8px 14px',
                      borderRadius: 14,
                      border: '1px dashed var(--border-soft)',
                    }}
                    title="Bağlam kelimesi"
                  >
                    {wpEx.contextAfter}
                  </span>
                )}
              </div>

              <div style={{ marginTop: 18, fontSize: 14.5, color: '#e9d5ff', fontWeight: 800 }}>
                {wpEx.clue}
              </div>

              <div style={{ marginTop: 20, display: 'flex', justifyContent: 'center', gap: 10, flexWrap: 'wrap' }}>
                <button
                  className="fun-btn subtle"
                  disabled={wpStatus === 'ok'}
                  onClick={() => {
                    setWpMarks({});
                    setWpSelIdx(null);
                    setWpStatus('idle');
                  }}
                >
                  Temizle
                </button>
                {wpStatus !== 'ok' ? (
                  <button className="fun-btn good" onClick={checkWp}>
                    <IconCheck size={14} /> Kontrol Et [Enter]
                  </button>
                ) : (
                  <button className="fun-btn active" onClick={() => resetWp(wpIdx + 1)}>
                    Sonraki Kelime →
                  </button>
                )}
              </div>
            </div>

            {/* HARF ÜSTÜ BALON (PORTAL) */}
            <FloatingLetterPopover
              anchorEl={wpAnchorEl}
              letter={wpActiveLetter}
              marks={wpSelIdx !== null ? getWpMark(wpSelIdx) : EMPTY_MARKS}
              onToggleAccent={(a) =>
                wpSelIdx !== null &&
                updateWpMark(wpSelIdx, (m) => ({ ...m, accent: m.accent === a ? 'none' : a }))
              }
              onToggleSpiritus={(s) =>
                wpSelIdx !== null &&
                updateWpMark(wpSelIdx, (m) => ({ ...m, spiritus: m.spiritus === s ? 'none' : s }))
              }
              onToggleIota={() =>
                wpSelIdx !== null && updateWpMark(wpSelIdx, (m) => ({ ...m, iotaSub: !m.iotaSub }))
              }
              onClearLetter={() => wpSelIdx !== null && updateWpMark(wpSelIdx, () => ({ ...EMPTY_MARKS }))}
              onClose={() => setWpSelIdx(null)}
            />

            {wpStatus === 'ok' && (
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
                  ✓ Kusursuz!{' '}
                  <span className="greek" style={{ color: '#fff', fontSize: '1.25em' }}>
                    {wpEx.targetWord} {wpEx.contextAfter || ''}
                  </span>
                  {wpEx.lemma && (
                    <span style={{ color: 'var(--text-muted)', fontWeight: 700, fontSize: 12.5, marginLeft: 8 }}>
                      (← <span className="greek">{wpEx.lemma}</span>)
                    </span>
                  )}
                </div>
                <div style={{ color: 'var(--text-body)', fontSize: 13.5 }}>
                  <IconSpark size={13} /> <strong>Athena:</strong> {wpEx.ruleExplanation}
                </div>
              </div>
            )}

            {wpStatus === 'wrong' && (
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
                    × Kırmızı harflerde eksik veya farklı işaret var · Doğru hâli:{' '}
                    <span className="greek" style={{ color: '#5eead4', fontSize: '1.3em' }}>
                      {wpEx.targetWord}
                    </span>
                  </div>
                  <button className="fun-btn subtle" onClick={applyWpSolution}>
                    Doğrusunu Uygula
                  </button>
                </div>
                <div style={{ color: 'var(--text-body)', fontSize: 13.5 }}>
                  <strong>Athena · </strong>
                  {wpEx.ruleExplanation}
                </div>
              </div>
            )}
          </div>
        )}

        {/* ============================================================
            MENÜ 2: CÜMLEYE İŞARET KOY (HARF ÜSTÜ BALON!)
           ============================================================ */}
        {subMenu === 'sentence_accent' && (
          <div style={{ maxWidth: 960, margin: '0 auto', display: 'flex', flexDirection: 'column', gap: 13 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>
                <span className="pill-tag pill-purple">{spEx.sourceCode}</span>
                {(
                  [
                    ['all', 'Tümü (Ton + Soluk)'],
                    ['accents_only', 'Sadece Tonlama (´ ` ῀)'],
                    ['spiritus_only', 'Sadece Soluk (῾ / ᾿)'],
                  ] as [SentencePlaceFocus, string][]
                ).map(([fid, flbl]) => (
                  <button
                    key={fid}
                    className={`fun-btn subtle ${spFocus === fid ? 'active' : ''}`}
                    onClick={() => setSpFocus(fid)}
                  >
                    {flbl}
                  </button>
                ))}
                <select
                  aria-label="Ders filtresi"
                  value={spLesson}
                  onChange={(e) => {
                    setSpLesson(Number(e.target.value));
                    setSpIdx(0);
                    setSpSel(null);
                  }}
                  style={{
                    background: 'rgba(255,255,255,0.05)',
                    color: '#e4e4e7',
                    border: '1px solid var(--border-soft)',
                    borderRadius: 10,
                    padding: '6px 10px',
                    fontSize: 12.5,
                    fontWeight: 800,
                    fontFamily: 'var(--font-ui)',
                    cursor: 'pointer',
                  }}
                >
                  <option value={0} style={{ background: '#14141c' }}>Tüm Dersler ({allSentences.length})</option>
                  {[1, 2, 3, 4, 5].map((l) => (
                    <option key={l} value={l} style={{ background: '#14141c' }}>
                      Ders {l}
                    </option>
                  ))}
                </select>
              </div>

              <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                <button
                  className="fun-btn subtle"
                  onClick={() => {
                    setSpSeed((n) => n + 1);
                    setSpIdx(0);
                    setSpSel(null);
                  }}
                  title="Cümleleri yeniden karıştır"
                >
                  <IconShuffle size={13} />
                  <span>Karıştır</span>
                </button>
                <span className="pill-tag">
                  Cümle {(spIdx % spList.length) + 1} / {spList.length}
                </span>
                <button className="fun-btn subtle" onClick={() => resetSp(spIdx - 1)}>
                  <IconChevronLeft size={14} />
                </button>
                <button className="fun-btn subtle" onClick={() => resetSp(spIdx + 1)}>
                  <IconChevronRight size={14} />
                </button>
              </div>
            </div>

            <div className="prosody-stage" style={{ paddingTop: 34 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, flexWrap: 'wrap', marginBottom: 22 }}>
                <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>
                  Cümledeki <strong style={{ color: '#e9d5ff' }}>herhangi bir harfe tıkla</strong> — tüm işaret seçenekleri doğrudan harfin üstünde açılır!
                </span>
                <button
                  className={`fun-btn subtle ${spShowTip ? 'gold-solid' : ''}`}
                  style={{ fontSize: 12, padding: '4px 10px' }}
                  onClick={() => setSpShowTip((v) => !v)}
                >
                  <IconSpark size={12} /> {spShowTip ? 'İpucunu Gizle' : 'Kural İpucu'}
                </button>
              </div>

              {spShowTip && (
                <div
                  className="view-enter"
                  style={{
                    marginBottom: 16,
                    padding: '8px 13px',
                    borderRadius: 11,
                    background: 'rgba(45, 212, 191, 0.10)',
                    borderLeft: '3px solid #2dd4bf',
                    fontSize: 13,
                    color: '#99f6e4',
                  }}
                >
                  {spEx.focusTip}
                </div>
              )}

              <div className="sent-mark-words">
                {spWords.map((letters, wi) => {
                  const hasSelected = spSel?.wi === wi;
                  const wordOk = spChecked && spWordResults[wi];
                  const wordErr = spChecked && !spWordResults[wi];
                  const targetStr = letters.map((l) => composeGreekLetter(l.base, l.target)).join('');

                  return (
                    <div
                      key={wi}
                      className={[
                        'sent-word-box',
                        hasSelected && !spChecked ? 'has-selected' : '',
                        wordOk ? 'is-word-ok' : '',
                        wordErr ? 'is-word-err' : '',
                      ]
                        .filter(Boolean)
                        .join(' ')}
                    >
                      <div className="sent-word-letters">
                        {letters.map((l, li) => {
                          const canEdit = isLetterEditableInFocus(l, spFocus);
                          const userM = getSpMark(wi, li);
                          const isSel = spSel?.wi === wi && spSel?.li === li;
                          const rendered = composeGreekLetter(l.base, userM);
                          const charOk = spChecked && marksEqual(userM, l.target);
                          const charErr = spChecked && !marksEqual(userM, l.target);
                          const k = `${wi}_${li}`;

                          return (
                            <button
                              key={li}
                              ref={(el) => {
                                spCharRefs.current[k] = el;
                              }}
                              type="button"
                              disabled={!canEdit}
                              className={[
                                'sent-char',
                                canEdit ? 'is-editable' : '',
                                canEdit && hasAnyMark(userM) ? 'is-marked' : '',
                                isSel && !spChecked ? 'is-selected' : '',
                                charOk && hasAnyMark(l.target) ? 'is-ok' : '',
                                charErr ? 'is-err' : '',
                              ]
                                .filter(Boolean)
                                .join(' ')}
                              onClick={() => {
                                if (!canEdit || spChecked) return;
                                setSpSel((cur) => (cur?.wi === wi && cur?.li === li ? null : { wi, li }));
                              }}
                            >
                              {rendered}
                            </button>
                          );
                        })}
                      </div>

                      {wordOk && (
                        <span style={{ fontSize: 10.5, fontWeight: 900, color: '#6ee7b7' }}>✓</span>
                      )}
                      {wordErr && (
                        <span className="greek" style={{ fontSize: '0.95rem', color: '#5eead4' }}>
                          {targetStr}
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>

              <div
                style={{
                  marginTop: 20,
                  paddingTop: 14,
                  borderTop: '1px dashed var(--border-soft)',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: 10,
                  flexWrap: 'wrap',
                }}
              >
                <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>
                  Çeviri: <strong style={{ color: '#e4e4e7' }}>“{spEx.naturalTr}”</strong>
                </span>

                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
                  {!spChecked ? (
                    <>
                      <button
                        className="fun-btn subtle"
                        onClick={() => {
                          setSpMarks(buildInitialSentenceMarks(spWords, spFocus));
                          setSpSel(null);
                        }}
                      >
                        Sıfırla
                      </button>
                      <button className="fun-btn good" onClick={checkSp}>
                        <IconCheck size={14} /> Kontrol Et [Enter]
                      </button>
                    </>
                  ) : (
                    <>
                      <span
                        className={`pill-tag ${spCorrectWordCount === spWords.length ? 'pill-exam' : 'pill-orange'}`}
                        style={{ fontSize: 12.5, padding: '4px 11px' }}
                      >
                        {spCorrectWordCount} / {spWords.length} kelime doğru
                      </span>
                      {spCorrectWordCount < spWords.length && (
                        <>
                          <button className="fun-btn active" onClick={retryWrongSpWords}>
                            Yanlışları Tekrar Dene
                          </button>
                          <button className="fun-btn subtle" onClick={applySpSolution}>
                            Hepsini Düzelt
                          </button>
                        </>
                      )}
                      <button className="fun-btn good" onClick={() => resetSp(spIdx + 1)}>
                        Sonraki Cümle →
                      </button>
                    </>
                  )}
                </div>
              </div>
            </div>

            {/* HARF ÜSTÜ BALON (PORTAL) */}
            <FloatingLetterPopover
              anchorEl={spAnchorEl}
              letter={spActiveLetter}
              marks={spSel ? getSpMark(spSel.wi, spSel.li) : EMPTY_MARKS}
              focus={spFocus}
              onToggleAccent={(a) =>
                spSel &&
                updateSpMark(spSel.wi, spSel.li, (m) => ({ ...m, accent: m.accent === a ? 'none' : a }))
              }
              onToggleSpiritus={(s) =>
                spSel &&
                updateSpMark(spSel.wi, spSel.li, (m) => ({ ...m, spiritus: m.spiritus === s ? 'none' : s }))
              }
              onToggleIota={() =>
                spSel && updateSpMark(spSel.wi, spSel.li, (m) => ({ ...m, iotaSub: !m.iotaSub }))
              }
              onClearLetter={() =>
                spSel &&
                spActiveLetter &&
                updateSpMark(spSel.wi, spSel.li, () => initialMarksForFocus(spActiveLetter, spFocus))
              }
              onClose={() => setSpSel(null)}
            />
          </div>
        )}

        {/* ============================================================
            MENÜ 3: KELİMELERİ HECELERE AYIRMA ALIŞTIRMASI (KORUNDU!)
           ============================================================ */}
        {subMenu === 'syllables' && (
          <div style={{ maxWidth: 860, margin: '0 auto', display: 'flex', flexDirection: 'column', gap: 14 }}>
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
                    {c.label} ({sylCatCounts[c.id]})
                  </button>
                ))}
              </div>

              <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                <button
                  className="fun-btn subtle"
                  onClick={() => {
                    setSylSeed((n) => n + 1);
                    setSylIdx(0);
                    setCuts([]);
                    setSylStatus('idle');
                  }}
                  title="Heceleme kelimelerini yeniden karıştır"
                >
                  <IconShuffle size={13} />
                  <span>Karıştır</span>
                </button>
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
