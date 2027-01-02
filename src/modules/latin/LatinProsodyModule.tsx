import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  getAllLatinInflectionExercises,
  getAllLatinStressExercises,
  getAllLatinSyllableExercises,
  stripLatinMacrons,
  type LatinInflectionCategory,
} from '../../data/latin/inflectionGenerator';
import { shuffleArray } from '../../data/prosodyGenerator';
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
} from '../../components/Icons';

interface Props {
  onCelebrate: () => void;
  onGlitch: () => void;
}

type LatSubMenu = 'inflection' | 'stress' | 'syllables';
type PeriodF = 'all' | 'vize' | 'final';

const LAT_VOWELS = new Set(['a', 'e', 'i', 'o', 'u', 'y']);
const ACUTE_MAP: Record<string, string> = {
  a: 'á', e: 'é', i: 'í', o: 'ó', u: 'ú', y: 'ý',
  A: 'Á', E: 'É', I: 'Í', O: 'Ó', U: 'Ú', Y: 'Ý',
};

function isEditableStressVowel(word: string, idx: number): boolean {
  const ch = word[idx].toLowerCase();
  if (!LAT_VOWELS.has(ch)) return false;
  // qu / gu + ünlü içindeki u vurgu almaz
  if (
    ch === 'u' &&
    idx > 0 &&
    (word[idx - 1].toLowerCase() === 'q' || word[idx - 1].toLowerCase() === 'g') &&
    idx + 1 < word.length &&
    LAT_VOWELS.has(word[idx + 1].toLowerCase())
  ) {
    return false;
  }
  return true;
}

/** Tıklanan Latince harfin DOĞRUDAN ÜSTÜNDE açılan vurgu seçici balon */
const LatinStressPopover: React.FC<{
  anchorEl: HTMLElement | null;
  char: string | null;
  isStressed: boolean;
  onSetStress: () => void;
  onClearStress: () => void;
  onClose: () => void;
}> = ({ anchorEl, char, isStressed, onSetStress, onClearStress, onClose }) => {
  const popRef = useRef<HTMLDivElement>(null);
  const [coords, setCoords] = useState<{ left: number; top: number; below: boolean; caretX: number } | null>(null);

  const reposition = () => {
    if (!anchorEl) return;
    const ar = anchorEl.getBoundingClientRect();
    const popW = popRef.current?.offsetWidth || 180;
    const popH = popRef.current?.offsetHeight || 68;
    const margin = 12;
    const idealCenterX = ar.left + ar.width / 2;
    const left = Math.max(margin, Math.min(window.innerWidth - popW - margin, idealCenterX - popW / 2));
    const caretX = Math.max(18, Math.min(popW - 18, idealCenterX - left));
    const below = ar.top < popH + 22;
    const top = below ? ar.bottom + 11 : ar.top - popH - 11;
    setCoords({ left, top, below, caretX });
  };

  useLayoutEffect(() => {
    reposition();
    const raf = requestAnimationFrame(reposition);
    return () => cancelAnimationFrame(raf);
  }, [anchorEl, char]);

  useEffect(() => {
    if (!anchorEl) return;
    const onResize = () => reposition();
    const onDown = (e: MouseEvent) => {
      const t = e.target as Node;
      if (popRef.current?.contains(t) || anchorEl.contains(t)) return;
      if ((t as HTMLElement)?.closest?.('.mark-tile.is-editable')) return;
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

  if (!anchorEl || !char) return null;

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
      <div className="pop-row">
        <span className="pop-row-lbl">Vurgu</span>
        <button
          type="button"
          className={`pop-sign-btn ${isStressed ? 'is-on' : ''}`}
          onClick={onSetStress}
        >
          <span className="pop-sign-glyph">{ACUTE_MAP[char] || char}</span>
          <span className="pop-sign-sub">vurgulu</span>
        </button>
        <button
          type="button"
          className="pop-clear-btn"
          onClick={onClearStress}
          aria-label="Vurguyu kaldır"
        >
          ⌫
        </button>
      </div>
    </div>,
    document.body
  );
};

function syllablesToCutSet(syllables: string[]): number[] {
  const cuts: number[] = [];
  let cursor = 0;
  for (let i = 0; i < syllables.length - 1; i++) {
    cursor += syllables[i].length;
    cuts.push(cursor);
  }
  return cuts;
}

function buildSyllablesFromCuts(chars: string[], cuts: number[]): string[] {
  const sorted = [...cuts].sort((a, b) => a - b);
  const res: string[] = [];
  let start = 0;
  for (const c of sorted) {
    if (c > start && c < chars.length) {
      res.push(chars.slice(start, c).join(''));
      start = c;
    }
  }
  res.push(chars.slice(start).join(''));
  return res;
}

export const LatinProsodyModule: React.FC<Props> = ({ onCelebrate, onGlitch }) => {
  const [subMenu, setSubMenu] = useState<LatSubMenu>('inflection');
  const [period, setPeriod] = useState<PeriodF>('all');
  const [showGuide, setShowGuide] = useState(false);

  const allInflections = useMemo(() => getAllLatinInflectionExercises(), []);
  const allStress = useMemo(() => getAllLatinStressExercises(), []);
  const allSyllables = useMemo(() => getAllLatinSyllableExercises(), []);

  // --- MENÜ 1: ÇEKİM ÇEŞİTLERİ ---
  const [infCat, setInfCat] = useState<LatinInflectionCategory>('all');
  const [infSeed, setInfSeed] = useState(0);
  const [infIdx, setInfIdx] = useState(0);
  const [infMode, setInfMode] = useState<'choice' | 'type'>('choice');
  const [infPicked, setInfPicked] = useState<string | null>(null);
  const [infTyped, setInfTyped] = useState('');
  const [infStatus, setInfStatus] = useState<'idle' | 'ok' | 'wrong'>('idle');
  const [infSolved, setInfSolved] = useState<Record<string, boolean>>({});

  const infList = useMemo(() => {
    const base = allInflections.filter((x) => {
      if (period !== 'all' && x.examPeriod !== period) return false;
      if (infCat !== 'all' && x.category !== infCat) return false;
      return true;
    });
    return shuffleArray(base.length > 0 ? base : allInflections);
  }, [allInflections, period, infCat, infSeed]);

  const infEx = infList[infIdx % Math.max(1, infList.length)];
  const infOptions = useMemo(
    () => shuffleArray([infEx.targetForm, ...infEx.distractors]),
    [infEx.id]
  );

  useEffect(() => {
    setInfPicked(null);
    setInfTyped('');
    setInfStatus('idle');
  }, [infEx.id]);

  const submitInfChoice = (opt: string) => {
    if (infStatus !== 'idle') return;
    setInfPicked(opt);
    if (opt.toLowerCase() === infEx.targetForm.toLowerCase()) {
      setInfStatus('ok');
      setInfSolved((m) => ({ ...m, [infEx.id]: true }));
      onCelebrate();
    } else {
      setInfStatus('wrong');
      onGlitch();
    }
  };

  const submitInfTyped = () => {
    const g = stripLatinMacrons(infTyped.trim()).toLowerCase();
    if (!g) return;
    if (g === infEx.targetForm.toLowerCase()) {
      setInfStatus('ok');
      setInfSolved((m) => ({ ...m, [infEx.id]: true }));
      onCelebrate();
    } else {
      setInfStatus('wrong');
      onGlitch();
    }
  };

  // --- MENÜ 2: PAENULTIMA VURGU (HARF ÜSTÜ BALON!) ---
  const [strSeed, setStrSeed] = useState(0);
  const [strIdx, setStrIdx] = useState(0);
  const [strSelTile, setStrSelTile] = useState<number | null>(null);
  const [strPickedChar, setStrPickedChar] = useState<number | null>(null);
  const [strStatus, setStrStatus] = useState<'idle' | 'ok' | 'wrong'>('idle');
  const [strSolved, setStrSolved] = useState<Record<string, boolean>>({});
  const strTileRefs = useRef<Record<number, HTMLButtonElement | null>>({});

  const strList = useMemo(() => {
    const base = period === 'all' ? allStress : allStress.filter((x) => x.examPeriod === period);
    return shuffleArray(base.length > 0 ? base : allStress);
  }, [allStress, period, strSeed]);

  const strEx = strList[strIdx % Math.max(1, strList.length)];
  const strChars = useMemo(() => [...strEx.plainWord], [strEx.plainWord]);

  useEffect(() => {
    setStrSelTile(null);
    setStrPickedChar(null);
    setStrStatus('idle');
  }, [strEx.id]);

  const checkStress = () => {
    setStrSelTile(null);
    if (strPickedChar === null) return;
    // Seçilen harf doğru vurgulu hecenin içinde mi?
    let offset = 0;
    let chosenSyl = -1;
    for (let i = 0; i < strEx.syllables.length; i++) {
      const end = offset + strEx.syllables[i].length;
      if (strPickedChar >= offset && strPickedChar < end) {
        chosenSyl = i;
        break;
      }
      offset = end;
    }
    if (chosenSyl === strEx.stressSylIdx) {
      setStrStatus('ok');
      setStrSolved((m) => ({ ...m, [strEx.id]: true }));
      onCelebrate();
    } else {
      setStrStatus('wrong');
      onGlitch();
    }
  };

  // --- MENÜ 3: LATİNCE HECELERE AYIR ---
  const [sylSeed, setSylSeed] = useState(0);
  const [sylIdx, setSylIdx] = useState(0);
  const [cuts, setCuts] = useState<number[]>([]);
  const [sylStatus, setSylStatus] = useState<'idle' | 'ok' | 'wrong'>('idle');
  const [sylSolved, setSylSolved] = useState<Record<string, boolean>>({});

  const sylList = useMemo(() => {
    const base = period === 'all' ? allSyllables : allSyllables.filter((x) => x.examPeriod === period);
    return shuffleArray(base.length > 0 ? base : allSyllables);
  }, [allSyllables, period, sylSeed]);

  const sylEx = sylList[sylIdx % Math.max(1, sylList.length)];
  const sylChars = useMemo(() => [...sylEx.word], [sylEx.word]);
  const expectedCuts = useMemo(() => syllablesToCutSet(sylEx.syllables), [sylEx]);
  const userSyllables = useMemo(() => buildSyllablesFromCuts(sylChars, cuts), [sylChars, cuts]);

  useEffect(() => {
    setCuts([]);
    setSylStatus('idle');
  }, [sylEx.id]);

  const checkSyl = () => {
    const sorted = [...cuts].sort((a, b) => a - b);
    const ok = sorted.length === expectedCuts.length && sorted.every((v, i) => v === expectedCuts[i]);
    if (ok) {
      setSylStatus('ok');
      setSylSolved((m) => ({ ...m, [sylEx.id]: true }));
      onCelebrate();
    } else {
      setSylStatus('wrong');
      onGlitch();
    }
  };

  const strAnchorEl = strSelTile !== null && strStatus !== 'ok' ? strTileRefs.current[strSelTile] || null : null;
  const strActiveChar = strSelTile !== null && strStatus !== 'ok' ? strChars[strSelTile] || null : null;

  return (
    <section className="glass-panel view-enter">
      <div className="panel-topbar" style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
          <span className="pill-tag pill-cyan">
            <IconWave size={13} /> ÇEKİM & VURGU
          </span>
          <div className="seg-dock" role="tablist">
            <button
              type="button"
              className={`seg-btn ${subMenu === 'inflection' ? 'active' : ''}`}
              onClick={() => { setSubMenu('inflection'); setStrSelTile(null); }}
            >
              <IconPen size={14} /> <span>Çekim Çeşitleri</span>
            </button>
            <button
              type="button"
              className={`seg-btn ${subMenu === 'stress' ? 'active' : ''}`}
              onClick={() => setSubMenu('stress')}
            >
              <IconWave size={14} /> <span>Vurgu İşaretle</span>
            </button>
            <button
              type="button"
              className={`seg-btn ${subMenu === 'syllables' ? 'active-teal' : ''}`}
              onClick={() => { setSubMenu('syllables'); setStrSelTile(null); }}
            >
              <IconScissors size={14} /> <span>Hecelere Ayır</span>
            </button>
          </div>
        </div>

        <div style={{ display: 'flex', gap: 6, alignItems: 'center', flexWrap: 'wrap' }}>
          {(
            [
              ['all', 'Tümü'],
              ['vize', '★ Vize'],
              ['final', '◆ Final'],
            ] as [PeriodF, string][]
          ).map(([pid, plbl]) => (
            <button
              key={pid}
              type="button"
              className={`fun-btn subtle ${period === pid ? (pid === 'vize' ? 'good' : 'active') : ''}`}
              style={{ padding: '4px 9px', fontSize: 12 }}
              onClick={() => {
                setPeriod(pid);
                setInfIdx(0);
                setStrIdx(0);
                setSylIdx(0);
              }}
            >
              {plbl}
            </button>
          ))}
          <button
            type="button"
            className={`fun-btn subtle ${showGuide ? 'gold-solid' : ''}`}
            onClick={() => setShowGuide((v) => !v)}
          >
            <IconSliders size={13} /> <span>{showGuide ? 'Gizle' : 'Kurallar'}</span>
          </button>
        </div>
      </div>

      <div className="panel-scroll">
        {showGuide && (
          <div
            className="grammar-card view-enter"
            style={{
              marginBottom: 14,
              background: 'rgba(45, 212, 191, 0.06)',
              borderColor: 'rgba(45, 212, 191, 0.35)',
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
              gap: 12,
            }}
          >
            <div>
              <div style={{ color: '#5eead4', fontWeight: 900, fontSize: 13, marginBottom: 4 }}>
                Paenultima (Vurgu) Kuralı
              </div>
              <div style={{ fontSize: 12.5 }}>
                • 2 heceli kelimelerde vurgu DAİMA ilk hecededir (á-mo, ró-sa).<br />
                • 3+ hecelide sondan 2. hece (paenultima) uzun/kapalıysa vurgu oradadır (pu-él-la, ma-gís-ter, a-mā́-bam); kısa ve açıksa sondan 3. heceye gider (a-grí-co-la, dó-mi-nus)!
              </div>
            </div>
            <div>
              <div style={{ color: '#e9d5ff', fontWeight: 900, fontSize: 13, marginBottom: 4 }}>
                Latince Heceleme
              </div>
              <div style={{ fontSize: 12.5 }}>
                • Çiftsesliler (ae, oe, au, eu, ui) bölünmez.<br />
                • Tek ünsüz ve muta cum liquida (pr, tr, cr, gr, pl…) sağa geçer (pa-tri-a, a-gri-co-la).<br />
                • Çift ünsüz (ll, tt, rr) ortadan bölünür (pu-el-la, sa-git-ta); qu/gu tek ses sayılır (a-qua, lin-gua).
              </div>
            </div>
            <div>
              <div style={{ color: '#6ee7b7', fontWeight: 900, fontSize: 13, marginBottom: 4 }}>
                Futurum I Altın Kuralı
              </div>
              <div style={{ fontSize: 12.5 }}>
                1 ve 2. grup fiillerde <strong>-bo, -bis, -bit, -bimus, -bitis, -bunt</strong>; 3., 4. ve -io’lu fiillerde ise <strong>-am, -ēs, -et, -ēmus, -ētis, -ent</strong> gelir!
              </div>
            </div>
          </div>
        )}

        {/* ================== MENÜ 1: ÇEKİM ÇEŞİTLERİ ================== */}
        {subMenu === 'inflection' && (
          <div style={{ maxWidth: 860, margin: '0 auto', display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                {(
                  [
                    ['all', 'Tümü'],
                    ['nouns', 'İsim Çekimleri'],
                    ['verbs', 'Fiil Çekimleri'],
                    ['adjs', 'Sıfatlar'],
                    ['pronouns', 'Zamirler'],
                  ] as [LatinInflectionCategory, string][]
                ).map(([cid, clbl]) => (
                  <button
                    key={cid}
                    type="button"
                    className={`fun-btn subtle ${infCat === cid ? 'active' : ''}`}
                    onClick={() => { setInfCat(cid); setInfIdx(0); }}
                  >
                    {clbl}
                  </button>
                ))}
              </div>

              <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                <button
                  type="button"
                  className={`fun-btn subtle ${infMode === 'type' ? 'gold-solid' : ''}`}
                  style={{ fontSize: 12 }}
                  onClick={() => setInfMode((m) => (m === 'choice' ? 'type' : 'choice'))}
                >
                  {infMode === 'choice' ? 'Yazma Modu' : 'Seçenek Modu'}
                </button>
                <button
                  type="button"
                  className="fun-btn subtle"
                  onClick={() => { setInfSeed((n) => n + 1); setInfIdx(0); }}
                >
                  <IconShuffle size={13} /> Karıştır
                </button>
                <span className="pill-tag">
                  {(infIdx % infList.length) + 1} / {infList.length}
                </span>
                <button type="button" className="fun-btn subtle" onClick={() => setInfIdx((i) => (i - 1 + infList.length) % infList.length)}>
                  <IconChevronLeft size={14} />
                </button>
                <button type="button" className="fun-btn subtle" onClick={() => setInfIdx((i) => (i + 1) % infList.length)}>
                  <IconChevronRight size={14} />
                </button>
              </div>
            </div>

            <div className="prosody-stage" style={{ textAlign: 'center', padding: '28px 22px' }}>
              <div style={{ display: 'flex', justifyContent: 'center', gap: 8, flexWrap: 'wrap', marginBottom: 14 }}>
                <span className={`pill-tag ${infEx.examPeriod === 'vize' ? 'pill-exam' : 'pill-purple'}`}>
                  {infEx.examPeriod === 'vize' ? '★ Vize' : '◆ Final'}
                </span>
                <span className="pill-tag pill-cyan">{infEx.groupTag}</span>
                <span className="pill-tag pill-purple">{infEx.formPrompt}</span>
              </div>

              <div className="greek" style={{ fontSize: '2.2rem', color: '#fff' }}>
                {infEx.lemma}
              </div>
              <div style={{ fontSize: 14.5, color: 'var(--text-muted)', marginTop: 4 }}>
                “{infEx.meaningTr}” — istenen biçim: <strong style={{ color: '#e9d5ff' }}>{infEx.formPrompt}</strong>
              </div>

              {infMode === 'choice' ? (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: 10, marginTop: 22 }}>
                  {infOptions.map((opt) => {
                    const isRight = opt.toLowerCase() === infEx.targetForm.toLowerCase();
                    const isPicked = infPicked === opt;
                    const bg =
                      infStatus === 'idle'
                        ? undefined
                        : isRight
                        ? 'rgba(52, 211, 153, 0.22)'
                        : isPicked
                        ? 'rgba(251, 113, 133, 0.22)'
                        : undefined;
                    const border =
                      infStatus === 'idle'
                        ? undefined
                        : isRight
                        ? 'rgba(52, 211, 153, 0.7)'
                        : isPicked
                        ? 'rgba(251, 113, 133, 0.7)'
                        : undefined;
                    return (
                      <button
                        key={opt}
                        type="button"
                        className="fun-btn subtle"
                        style={{
                          padding: '13px 16px',
                          fontSize: '1.2rem',
                          fontFamily: 'var(--font-greek)',
                          background: bg,
                          borderColor: border,
                          justifyContent: 'center',
                        }}
                        onClick={() => submitInfChoice(opt)}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>
              ) : (
                <div style={{ marginTop: 22, display: 'flex', justifyContent: 'center', gap: 8, flexWrap: 'wrap' }}>
                  <input
                    type="text"
                    value={infTyped}
                    disabled={infStatus === 'ok'}
                    onChange={(e) => { setInfTyped(e.target.value); setInfStatus('idle'); }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        if (infStatus === 'ok') setInfIdx((i) => (i + 1) % infList.length);
                        else submitInfTyped();
                      }
                    }}
                    placeholder="Çekimli Latince biçimi yaz..."
                    style={{
                      width: 260,
                      padding: '10px 14px',
                      borderRadius: 12,
                      border: '1.5px solid var(--border-mid)',
                      background: 'rgba(10,10,15,0.75)',
                      color: '#fff',
                      fontSize: 16,
                      fontWeight: 800,
                      fontFamily: 'var(--font-greek)',
                    }}
                  />
                  <button type="button" className="fun-btn good" onClick={submitInfTyped}>
                    <IconCheck size={14} /> Kontrol Et
                  </button>
                </div>
              )}

              {infStatus !== 'idle' && (
                <div
                  className="view-enter"
                  style={{
                    marginTop: 18,
                    padding: '12px 15px',
                    borderRadius: 14,
                    textAlign: 'left',
                    background: infStatus === 'ok' ? 'rgba(52, 211, 153, 0.13)' : 'rgba(251, 113, 133, 0.12)',
                    border: `1px solid ${infStatus === 'ok' ? 'rgba(52, 211, 153, 0.5)' : 'rgba(251, 113, 133, 0.5)'}`,
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
                    <strong style={{ color: infStatus === 'ok' ? '#6ee7b7' : '#fda4af' }}>
                      {infStatus === 'ok' ? '✓ Doğru!' : '× Doğru biçim:'}{' '}
                      <span className="greek" style={{ color: '#fff', fontSize: '1.2em' }}>{infEx.targetForm}</span>
                    </strong>
                    <button
                      type="button"
                      className="fun-btn active"
                      onClick={() => setInfIdx((i) => (i + 1) % infList.length)}
                    >
                      Sonraki →
                    </button>
                  </div>
                  <div style={{ fontSize: 13.5, color: 'var(--text-body)', marginTop: 6 }}>
                    <IconSpark size={12} /> <strong>Minerva:</strong> {infEx.ruleExplanation}
                  </div>
                </div>
              )}
            </div>

            <div style={{ textAlign: 'right', fontSize: 12, color: 'var(--text-muted)' }}>
              Çözülen: {Object.keys(infSolved).length}
            </div>
          </div>
        )}

        {/* ================== MENÜ 2: PAENULTIMA VURGU (HARF ÜSTÜ BALON!) ================== */}
        {subMenu === 'stress' && (
          <div style={{ maxWidth: 840, margin: '0 auto', display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
              <span className="pill-tag pill-purple">
                Paenultima Vurgu Kuralı · {strList.length} kelime & çekim
              </span>
              <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                <button
                  type="button"
                  className="fun-btn subtle"
                  onClick={() => { setStrSeed((n) => n + 1); setStrIdx(0); setStrSelTile(null); }}
                >
                  <IconShuffle size={13} /> Karıştır
                </button>
                <span className="pill-tag">
                  {(strIdx % strList.length) + 1} / {strList.length}
                </span>
                <button type="button" className="fun-btn subtle" onClick={() => setStrIdx((i) => (i - 1 + strList.length) % strList.length)}>
                  <IconChevronLeft size={14} />
                </button>
                <button type="button" className="fun-btn subtle" onClick={() => setStrIdx((i) => (i + 1) % strList.length)}>
                  <IconChevronRight size={14} />
                </button>
              </div>
            </div>

            <div className="prosody-stage" style={{ textAlign: 'center', paddingTop: 48, paddingBottom: 28 }}>
              <div style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 18 }}>
                Vurgunun düştüğü <strong style={{ color: '#e9d5ff' }}>sesli harfe tıkla</strong> — seçim balonu doğrudan harfin üstünde açılır!
              </div>

              <div className="mark-word-bar">
                {strChars.map((ch, ci) => {
                  const editable = isEditableStressVowel(strEx.plainWord, ci);
                  const isStressed = strPickedChar === ci;
                  const isSel = strSelTile === ci;
                  const rendered = isStressed ? ACUTE_MAP[ch] || ch : ch;
                  return (
                    <button
                      key={ci}
                      ref={(el) => { strTileRefs.current[ci] = el; }}
                      type="button"
                      disabled={!editable}
                      className={[
                        'mark-tile',
                        editable ? 'is-editable' : '',
                        isStressed ? 'is-marked' : '',
                        isSel && strStatus !== 'ok' ? 'is-selected' : '',
                        strStatus === 'ok' && isStressed ? 'is-ok' : '',
                        strStatus === 'wrong' && isStressed ? 'is-err' : '',
                      ]
                        .filter(Boolean)
                        .join(' ')}
                      onClick={() => {
                        if (!editable || strStatus === 'ok') return;
                        setStrSelTile((cur) => (cur === ci ? null : ci));
                      }}
                    >
                      {rendered}
                    </button>
                  );
                })}
              </div>

              <div style={{ marginTop: 18, fontSize: 14.5, color: '#e9d5ff', fontWeight: 800 }}>
                {strEx.clue}
              </div>

              <div style={{ marginTop: 20, display: 'flex', justifyContent: 'center', gap: 10 }}>
                <button
                  type="button"
                  className="fun-btn subtle"
                  disabled={strStatus === 'ok'}
                  onClick={() => { setStrPickedChar(null); setStrSelTile(null); setStrStatus('idle'); }}
                >
                  Temizle
                </button>
                {strStatus !== 'ok' ? (
                  <button type="button" className="fun-btn good" onClick={checkStress}>
                    <IconCheck size={14} /> Kontrol Et
                  </button>
                ) : (
                  <button type="button" className="fun-btn active" onClick={() => setStrIdx((i) => (i + 1) % strList.length)}>
                    Sonraki Kelime →
                  </button>
                )}
              </div>
            </div>

            <LatinStressPopover
              anchorEl={strAnchorEl}
              char={strActiveChar}
              isStressed={strSelTile !== null && strPickedChar === strSelTile}
              onSetStress={() => {
                if (strSelTile === null) return;
                setStrPickedChar(strSelTile);
                setStrStatus('idle');
                setStrSelTile(null);
              }}
              onClearStress={() => {
                if (strSelTile !== null && strPickedChar === strSelTile) setStrPickedChar(null);
                setStrSelTile(null);
              }}
              onClose={() => setStrSelTile(null)}
            />

            {strStatus !== 'idle' && (
              <div
                className="view-enter"
                style={{
                  padding: '13px 16px',
                  borderRadius: 15,
                  background: strStatus === 'ok' ? 'rgba(52, 211, 153, 0.13)' : 'rgba(251, 113, 133, 0.12)',
                  border: `1px solid ${strStatus === 'ok' ? 'rgba(52, 211, 153, 0.5)' : 'rgba(251, 113, 133, 0.5)'}`,
                }}
              >
                <div style={{ fontWeight: 900, color: strStatus === 'ok' ? '#6ee7b7' : '#fda4af', marginBottom: 4 }}>
                  {strStatus === 'ok' ? '✓ Kusursuz!' : '× Doğru vurgu:'}{' '}
                  <span className="greek" style={{ color: '#fff', fontSize: '1.2em' }}>
                    {strEx.syllables
                      .map((sy, si) => (si === strEx.stressSylIdx ? sy.toUpperCase() : sy))
                      .join(' - ')}
                  </span>
                </div>
                <div style={{ fontSize: 13.5, color: 'var(--text-body)' }}>
                  <IconSpark size={12} /> <strong>Minerva:</strong> {strEx.ruleExplanation}
                </div>
              </div>
            )}

            <div style={{ textAlign: 'right', fontSize: 12, color: 'var(--text-muted)' }}>
              Çözülen: {Object.keys(strSolved).length}
            </div>
          </div>
        )}

        {/* ================== MENÜ 3: LATİNCE HECELERE AYIR ================== */}
        {subMenu === 'syllables' && (
          <div style={{ maxWidth: 840, margin: '0 auto', display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
              <span className="pill-tag pill-cyan">
                Latince Heceleme · {sylList.length} kelime & çekim
              </span>
              <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                <button
                  type="button"
                  className="fun-btn subtle"
                  onClick={() => { setSylSeed((n) => n + 1); setSylIdx(0); }}
                >
                  <IconShuffle size={13} /> Karıştır
                </button>
                <span className="pill-tag">
                  {(sylIdx % sylList.length) + 1} / {sylList.length}
                </span>
                <button type="button" className="fun-btn subtle" onClick={() => setSylIdx((i) => (i - 1 + sylList.length) % sylList.length)}>
                  <IconChevronLeft size={14} />
                </button>
                <button type="button" className="fun-btn subtle" onClick={() => setSylIdx((i) => (i + 1) % sylList.length)}>
                  <IconChevronRight size={14} />
                </button>
              </div>
            </div>

            <div className="prosody-stage" style={{ textAlign: 'center' }}>
              <div style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 14 }}>
                Harflerin <strong style={{ color: '#e9d5ff' }}>arasına tıklayarak</strong> kelimeyi Latince hecelerine ayır!
              </div>

              <div className="syl-splitter-row">
                {sylChars.map((ch, gi) => (
                  <React.Fragment key={gi}>
                    <span className="syl-letter">{ch}</span>
                    {gi < sylChars.length - 1 && (
                      <button
                        type="button"
                        className={[
                          'syl-cut-btn',
                          cuts.includes(gi + 1) ? 'is-cut' : '',
                          sylStatus === 'ok' && cuts.includes(gi + 1) ? 'is-correct' : '',
                          sylStatus === 'wrong' && cuts.includes(gi + 1) && !expectedCuts.includes(gi + 1) ? 'is-wrong' : '',
                        ]
                          .filter(Boolean)
                          .join(' ')}
                        onClick={() => {
                          if (sylStatus === 'ok') return;
                          setSylStatus('idle');
                          setCuts((prev) =>
                            prev.includes(gi + 1) ? prev.filter((x) => x !== gi + 1) : [...prev, gi + 1].sort((a, b) => a - b)
                          );
                        }}
                      />
                    )}
                  </React.Fragment>
                ))}
              </div>

              <div style={{ marginTop: 12, fontSize: 13.5, color: 'var(--text-muted)' }}>
                Anlamı: <strong style={{ color: '#fff' }}>{sylEx.meaningTr}</strong>
              </div>

              <div style={{ marginTop: 16, display: 'flex', justifyContent: 'center', gap: 8, flexWrap: 'wrap' }}>
                {userSyllables.map((sy, i) => (
                  <div key={i} className={`syl-block ${sylStatus === 'ok' ? 'is-good' : ''}`}>
                    <span className="greek" style={{ fontSize: '1.35rem' }}>{sy}</span>
                    <span style={{ fontSize: 10, color: 'var(--text-muted)', fontWeight: 800 }}>{i + 1}.</span>
                  </div>
                ))}
              </div>

              <div style={{ marginTop: 20, display: 'flex', justifyContent: 'center', gap: 10 }}>
                <button
                  type="button"
                  className="fun-btn subtle"
                  disabled={cuts.length === 0 || sylStatus === 'ok'}
                  onClick={() => { setCuts([]); setSylStatus('idle'); }}
                >
                  Temizle
                </button>
                {sylStatus !== 'ok' ? (
                  <button type="button" className="fun-btn good" onClick={checkSyl}>
                    <IconCheck size={14} /> Kontrol Et
                  </button>
                ) : (
                  <button type="button" className="fun-btn active" onClick={() => setSylIdx((i) => (i + 1) % sylList.length)}>
                    Sonraki Kelime →
                  </button>
                )}
              </div>
            </div>

            {sylStatus !== 'idle' && (
              <div
                className="view-enter"
                style={{
                  padding: '13px 16px',
                  borderRadius: 15,
                  background: sylStatus === 'ok' ? 'rgba(52, 211, 153, 0.13)' : 'rgba(251, 113, 133, 0.12)',
                  border: `1px solid ${sylStatus === 'ok' ? 'rgba(52, 211, 153, 0.5)' : 'rgba(251, 113, 133, 0.5)'}`,
                }}
              >
                <div style={{ fontWeight: 900, color: sylStatus === 'ok' ? '#6ee7b7' : '#fda4af', marginBottom: 4 }}>
                  {sylStatus === 'ok' ? '✓ Mükemmel!' : '× Doğru heceleme:'}{' '}
                  <span className="greek" style={{ color: '#fff', fontSize: '1.15em' }}>{sylEx.syllables.join(' - ')}</span>
                </div>
                <div style={{ fontSize: 13.5, color: 'var(--text-body)' }}>
                  <IconSpark size={12} /> <strong>Minerva:</strong> {sylEx.ruleTip}
                </div>
              </div>
            )}

            <div style={{ textAlign: 'right', fontSize: 12, color: 'var(--text-muted)' }}>
              Çözülen: {Object.keys(sylSolved).length}
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
