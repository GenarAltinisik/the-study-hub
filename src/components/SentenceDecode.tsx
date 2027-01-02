import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import {
  checkDecodeGuess,
  isCoreDecodeTarget,
  type DecodeCheckResult,
} from '../data/decodeMatcher';
import { ROLE_META } from '../data/syntaxAnalyzer';
import type { AnalyzedSentence, SyntaxToken } from '../data/types';
import { IconCheck, IconEye, IconLink, IconPuzzle, IconSpark } from './Icons';

interface Props {
  analysis: AnalyzedSentence;
  struggledIds: string[];
  onToggleStruggled: (dictId: string) => void;
  onCelebrate: () => void;
  onGlitch: () => void;
  onMarkSentenceDone: () => void;
  assistantName?: string;
  langLabel?: string;
}

interface CardRect {
  left: number;
  top: number;
  right: number;
  bottom: number;
  cx: number;
  cy: number;
}

export const SentenceDecode: React.FC<Props> = ({
  analysis,
  struggledIds,
  onToggleStruggled,
  onCelebrate,
  onGlitch,
  onMarkSentenceDone,
  assistantName = 'Athena',
  langLabel = 'Yunanca',
}) => {
  const [guesses, setGuesses] = useState<Record<number, string>>({});
  const [results, setResults] = useState<Record<number, DecodeCheckResult> | null>(null);
  const [activeIdx, setActiveIdx] = useState<number | null>(null);
  const [hintedSet, setHintedSet] = useState<Record<number, boolean>>({});
  const [showArcs, setShowArcs] = useState(true);
  const [showNatural, setShowNatural] = useState(false);

  const stageRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<Record<number, HTMLDivElement | null>>({});
  const inputRefs = useRef<Record<number, HTMLInputElement | null>>({});
  const [rects, setRects] = useState<Record<number, CardRect>>({});
  const [stageSize, setStageSize] = useState({ w: 800, h: 220 });

  // Cümle değişince çözümleme durumunu sıfırla
  useEffect(() => {
    setGuesses({});
    setResults(null);
    setActiveIdx(null);
    setHintedSet({});
    setShowNatural(false);
  }, [analysis.sentence.id]);

  const targetIndices = useMemo(
    () => analysis.tokens.filter(isCoreDecodeTarget).map((t) => t.idx),
    [analysis.tokens]
  );

  const filledCount = useMemo(
    () => targetIndices.filter((i) => (guesses[i] || '').trim().length > 0).length,
    [targetIndices, guesses]
  );

  // Opsiyonel yapısal yaylar (anlam sızdırmadan sadece bağları gösterir!)
  const measure = () => {
    const stage = stageRef.current;
    if (!stage) return;
    const sr = stage.getBoundingClientRect();
    const next: Record<number, CardRect> = {};
    for (const tok of analysis.tokens) {
      const el = cardRefs.current[tok.idx];
      if (!el) continue;
      const r = el.getBoundingClientRect();
      next[tok.idx] = {
        left: r.left - sr.left,
        top: r.top - sr.top,
        right: r.left - sr.left + r.width,
        bottom: r.top - sr.top + r.height,
        cx: r.left - sr.left + r.width / 2,
        cy: r.top - sr.top + r.height / 2,
      };
    }
    setStageSize({ w: sr.width, h: sr.height });
    setRects(next);
  };

  useLayoutEffect(() => {
    measure();
    const raf = requestAnimationFrame(measure);
    return () => cancelAnimationFrame(raf);
  }, [analysis.sentence.id, results, showArcs]);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const ro = new ResizeObserver(() => measure());
    ro.observe(stage);
    return () => ro.disconnect();
  }, [analysis.sentence.id]);

  const clueArcs = useMemo(() => {
    if (!showArcs) return [];
    const allowedTypes = new Set(['kalip', 'tamlayan', 'sifat_isim', 'artikel_isim', 'edat_hal', 'mastar']);
    const visible = analysis.links.filter((l) => {
      if (activeIdx !== null && (l.from === activeIdx || l.to === activeIdx)) return true;
      if (!allowedTypes.has(l.type)) return false;
      if (l.type === 'artikel_isim' && Math.abs(l.to - l.from) <= 1) return false;
      return true;
    });

    return visible
      .map((link) => {
        const ra = rects[link.from];
        const rb = rects[link.to];
        if (!ra || !rb) return null;
        const isHot = activeIdx !== null && (link.from === activeIdx || link.to === activeIdx);
        const isDimmed = activeIdx !== null && !isHot;
        const sameRow = Math.abs(ra.cy - rb.cy) < 42;
        let d = '';
        if (sameRow) {
          const spanPx = Math.abs(rb.cx - ra.cx);
          const lift = Math.min(48, 22 + spanPx * 0.05);
          const midX = (ra.cx + rb.cx) / 2;
          const ctrlY = Math.min(ra.top, rb.top) - lift * 1.45;
          d = `M ${ra.cx.toFixed(1)} ${(ra.top - 2).toFixed(1)} Q ${midX.toFixed(1)} ${ctrlY.toFixed(1)} ${rb.cx.toFixed(1)} ${(rb.top - 2).toFixed(1)}`;
        } else {
          const upper = ra.cy < rb.cy ? ra : rb;
          const lower = ra.cy < rb.cy ? rb : ra;
          const aIsUpper = ra.cy < rb.cy;
          const sx = aIsUpper ? upper.cx : lower.cx;
          const sy = aIsUpper ? upper.bottom + 2 : lower.top - 2;
          const ex = aIsUpper ? lower.cx : upper.cx;
          const ey = aIsUpper ? lower.top - 2 : upper.bottom + 2;
          const midY = (upper.bottom + lower.top) / 2;
          d = `M ${sx.toFixed(1)} ${sy.toFixed(1)} C ${sx.toFixed(1)} ${midY.toFixed(1)}, ${ex.toFixed(1)} ${midY.toFixed(1)}, ${ex.toFixed(1)} ${ey.toFixed(1)}`;
        }
        return { link, d, isHot, isDimmed };
      })
      .filter(Boolean) as { link: (typeof analysis.links)[number]; d: string; isHot: boolean; isDimmed: boolean }[];
  }, [showArcs, analysis.links, rects, activeIdx]);

  const focusWordInput = (idx: number) => {
    setActiveIdx(idx);
    const inp = inputRefs.current[idx];
    if (inp) {
      inp.focus();
      inp.select();
    }
  };

  const handleCardHover = (idx: number, isTarget: boolean) => {
    if (!isTarget) {
      setActiveIdx(idx);
      return;
    }
    const ae = document.activeElement;
    const isTypingInAnother =
      ae instanceof HTMLInputElement &&
      ae.classList.contains('decode-input') &&
      ae !== inputRefs.current[idx];
    // Başka kutuda yazmıyorsak, farenin üzerine geldiği kelimenin kutusu yumuşakça odağa geçer!
    if (!isTypingInAnother && !results) {
      setActiveIdx(idx);
      inputRefs.current[idx]?.focus({ preventScroll: true });
    } else if (results) {
      setActiveIdx(idx);
    }
  };

  const moveNextTarget = (currentIdx: number, dir: 1 | -1) => {
    const pos = targetIndices.indexOf(currentIdx);
    if (pos < 0) return;
    const nextPos = pos + dir;
    if (nextPos >= 0 && nextPos < targetIndices.length) {
      focusWordInput(targetIndices[nextPos]);
    }
  };

  const handleCheckAll = () => {
    const nextResults: Record<number, DecodeCheckResult> = {};
    let okCount = 0;
    for (const idx of targetIndices) {
      const tok = analysis.tokens[idx];
      const r = checkDecodeGuess(tok, guesses[idx] || '');
      nextResults[idx] = r;
      if (r.verdict === 'correct' || r.verdict === 'close') okCount++;
    }
    // İsteğe bağlı olarak artikel/ünlem doldurulduysa onu da değerlendir
    for (const tok of analysis.tokens) {
      if (!targetIndices.includes(tok.idx) && (guesses[tok.idx] || '').trim()) {
        nextResults[tok.idx] = checkDecodeGuess(tok, guesses[tok.idx] || '');
      }
    }
    setResults(nextResults);

    const ratio = okCount / Math.max(1, targetIndices.length);
    if (ratio >= 0.7) {
      onCelebrate();
      if (ratio >= 0.85) onMarkSentenceDone();
    } else {
      onGlitch();
    }
  };

  const handleRetryWrong = () => {
    if (!results) return;
    const nextGuesses: Record<number, string> = {};
    let firstWrong: number | null = null;
    for (const idx of targetIndices) {
      const r = results[idx];
      if (r && (r.verdict === 'correct' || r.verdict === 'close')) {
        nextGuesses[idx] = guesses[idx] || '';
      } else {
        if (firstWrong === null) firstWrong = idx;
      }
    }
    setGuesses(nextGuesses);
    setResults(null);
    if (firstWrong !== null) {
      window.setTimeout(() => focusWordInput(firstWrong!), 40);
    }
  };

  const handleReset = () => {
    setGuesses({});
    setResults(null);
    setHintedSet({});
    setShowNatural(false);
    if (targetIndices.length > 0) {
      window.setTimeout(() => focusWordInput(targetIndices[0]), 40);
    }
  };

  const stats = useMemo(() => {
    if (!results) return null;
    let correct = 0;
    let close = 0;
    let wrong = 0;
    let empty = 0;
    for (const idx of targetIndices) {
      const v = results[idx]?.verdict || 'empty';
      if (v === 'correct') correct++;
      else if (v === 'close') close++;
      else if (v === 'wrong') wrong++;
      else empty++;
    }
    const passed = correct + close;
    const pct = Math.round((passed / Math.max(1, targetIndices.length)) * 100);
    return { correct, close, wrong, empty, passed, total: targetIndices.length, pct };
  }, [results, targetIndices]);

  const activeToken: SyntaxToken | null = activeIdx !== null ? analysis.tokens[activeIdx] : null;
  const activeResult = activeIdx !== null && results ? results[activeIdx] : null;
  const activeHinted = activeIdx !== null && Boolean(hintedSet[activeIdx]);

  return (
    <div className="view-enter">
      {/* ÇÖZÜMLEME KONTROL ŞERİDİ */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 10,
          flexWrap: 'wrap',
          padding: '9px 14px',
          borderRadius: 14,
          background: 'rgba(192, 132, 252, 0.08)',
          border: '1px solid rgba(192, 132, 252, 0.28)',
          marginBottom: 8,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
          <span className="pill-tag pill-purple">
            <IconSpark size={12} /> Çözümleme Modu
          </span>
          <span style={{ fontSize: 13, color: 'var(--text-body)' }}>
            Kelimenin üzerine gelip Türkçe anlamını yaz · <strong style={{ color: '#e9d5ff' }}>Enter</strong> sonraki kelime
          </span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
          <span className="pill-tag">
            Dolu: {filledCount}/{targetIndices.length}
          </span>

          <button
            className={`fun-btn subtle ${showArcs ? 'active' : ''}`}
            onClick={() => setShowArcs((v) => !v)}
            title="Anlamı sızdırmadan yapısal bağları göster/gizle"
          >
            <IconLink size={13} />
            <span>Bağ İpuçları</span>
          </button>

          {!results ? (
            <button
              className="fun-btn good"
              onClick={handleCheckAll}
              disabled={filledCount === 0}
              title="Yazdığın tüm anlamları kontrol et (Ctrl+Enter)"
            >
              <IconCheck size={14} />
              <span>Kontrol Et</span>
            </button>
          ) : (
            <>
              {stats && stats.passed < stats.total && (
                <button className="fun-btn active" onClick={handleRetryWrong}>
                  Yanlışları Tekrar Dene
                </button>
              )}
              <button className="fun-btn subtle" onClick={handleReset}>
                Sıfırla
              </button>
            </>
          )}
        </div>
      </div>

      {/* SONUÇ ÖZET KARTI (KONTROL SONRASI) */}
      {stats && (
        <div
          className="view-enter"
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 14,
            flexWrap: 'wrap',
            padding: '11px 16px',
            borderRadius: 15,
            marginBottom: 8,
            background:
              stats.pct >= 70
                ? 'rgba(52, 211, 153, 0.12)'
                : 'rgba(251, 113, 133, 0.12)',
            border: `1px solid ${stats.pct >= 70 ? 'rgba(52, 211, 153, 0.5)' : 'rgba(251, 113, 133, 0.48)'}`,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
            <span
              style={{
                fontSize: 20,
                fontWeight: 900,
                color: stats.pct >= 70 ? '#6ee7b7' : '#fda4af',
              }}
            >
              {stats.passed} / {stats.total} Doğru (%{stats.pct})
            </span>
            <div style={{ width: 110 }}>
              <div className="progress-track">
                <div className="progress-fill" style={{ width: `${stats.pct}%` }} />
              </div>
            </div>
            <span style={{ fontSize: 13, color: 'var(--text-body)' }}>
              {stats.pct === 100
                ? 'Athena · Εὖγε! Bütün kelimeleri tam çözdün!'
                : stats.pct >= 70
                ? 'Athena · Çok iyi gidiyorsun! Kırmızı kartlardaki doğrulara göz atıp tekrar deneyebilirsin.'
                : 'Athena · Güzel deneme! Doğru anlamları inceleyip "Yanlışları Tekrar Dene" ile pekiştir.'}
            </span>
          </div>

          <button
            className={`fun-btn ${showNatural ? 'good' : 'subtle'}`}
            onClick={() => setShowNatural((v) => !v)}
          >
            <IconEye size={14} />
            <span>{showNatural ? 'Çeviriyi Gizle' : 'Doğal Çeviriyi Gör'}</span>
          </button>
        </div>
      )}

      {showNatural && (
        <div
          className="view-enter"
          style={{
            padding: '10px 14px',
            borderRadius: 13,
            background: 'rgba(52, 211, 153, 0.11)',
            borderLeft: '3px solid #34d399',
            marginBottom: 8,
          }}
        >
          <div style={{ fontSize: 11, color: '#6ee7b7', fontWeight: 900, letterSpacing: '0.03em' }}>
            DOĞAL TÜRKÇE ÇEVİRİ
          </div>
          <div style={{ color: '#fff', fontSize: 15, fontWeight: 800 }}>
            {analysis.sentence.naturalTr}
          </div>
        </div>
      )}

      {/* KELİME KELİME ÇÖZÜMLEME SAHNESİ */}
      <div
        ref={stageRef}
        className="xray-stage decode-stage"
        style={{ paddingTop: showArcs ? 54 : 26, paddingBottom: 26 }}
      >
        {/* Opsiyonel yapısal bağ yayları (etiketsiz/anlamsız saf görsel ipucu) */}
        {showArcs && clueArcs.length > 0 && (
          <svg
            className="xray-svg"
            width={stageSize.w}
            height={stageSize.h}
            viewBox={`0 0 ${Math.max(1, stageSize.w)} ${Math.max(1, stageSize.h)}`}
          >
            {clueArcs.map(({ link, d, isHot, isDimmed }) => (
              <g
                key={link.id}
                className="arc-group"
                style={{ opacity: isDimmed ? 0.1 : isHot ? 0.95 : 0.45 }}
              >
                <path
                  d={d}
                  className={`arc-path ${link.dashed || isHot ? 'animated' : ''}`}
                  stroke={link.color}
                  strokeWidth={isHot ? 2.6 : 1.7}
                />
              </g>
            ))}
          </svg>
        )}

        <div className="decode-words">
          {analysis.tokens.map((tok) => {
            const isTarget = isCoreDecodeTarget(tok);
            const res = results ? results[tok.idx] : undefined;
            const guess = guesses[tok.idx] || '';
            const isActive = activeIdx === tok.idx;
            const roleColor = ROLE_META[tok.role].color;

            if (!isTarget) {
              return (
                <div
                  key={tok.idx}
                  ref={(el) => {
                    cardRefs.current[tok.idx] = el;
                  }}
                  className={`decode-article-pill ${isActive ? 'is-active' : ''}`}
                  onMouseEnter={() => handleCardHover(tok.idx, false)}
                  onClick={() => setActiveIdx(tok.idx)}
                  title={`${tok.roleLabel} — zorunlu değil`}
                >
                  <span className="greek" style={{ fontSize: '1.38rem', color: 'var(--text-muted)' }}>
                    {tok.display}
                  </span>
                  <span style={{ fontSize: 10, color: '#c084fc', fontWeight: 800, opacity: 0.75 }}>
                    {tok.role === 'artikel' ? 'artikel' : 'hitap'}
                  </span>
                </div>
              );
            }

            const verdictCls = res ? `verdict-${res.verdict}` : guess.trim() ? 'is-filled' : '';

            return (
              <div
                key={tok.idx}
                ref={(el) => {
                  cardRefs.current[tok.idx] = el;
                }}
                className={`decode-word-card ${isActive ? 'is-active' : ''} ${verdictCls}`}
                style={{ '--card-accent': roleColor } as React.CSSProperties}
                onMouseEnter={() => handleCardHover(tok.idx, true)}
                onClick={() => {
                  if (!results) focusWordInput(tok.idx);
                  else setActiveIdx(tok.idx);
                }}
              >
                <div className="decode-greek-row">
                  <span className="greek decode-greek">{tok.display}</span>
                  {res && (
                    <span className={`decode-badge ${res.verdict}`}>
                      {res.verdict === 'correct' ? '✓' : res.verdict === 'close' ? '~' : '×'}
                    </span>
                  )}
                </div>

                {!results ? (
                  <input
                    ref={(el) => {
                      inputRefs.current[tok.idx] = el;
                    }}
                    type="text"
                    className="decode-input"
                    value={guess}
                    placeholder="anlam..."
                    aria-label={`${tok.clean} Türkçe anlamı`}
                    onFocus={() => setActiveIdx(tok.idx)}
                    onChange={(e) =>
                      setGuesses((prev) => ({ ...prev, [tok.idx]: e.target.value }))
                    }
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
                        e.preventDefault();
                        handleCheckAll();
                      } else if (e.key === 'Enter') {
                        e.preventDefault();
                        moveNextTarget(tok.idx, 1);
                      } else if (e.key === 'Tab') {
                        e.preventDefault();
                        moveNextTarget(tok.idx, e.shiftKey ? -1 : 1);
                      }
                    }}
                  />
                ) : (
                  <div className="decode-result-slot">
                    {res?.verdict === 'correct' && (
                      <div className="decode-ans-ok">{res.userGuess}</div>
                    )}
                    {res?.verdict === 'close' && (
                      <>
                        <div className="decode-ans-close">{res.userGuess}</div>
                        <div className="decode-ans-true">{res.expected}</div>
                      </>
                    )}
                    {(res?.verdict === 'wrong' || res?.verdict === 'empty') && (
                      <>
                        {res.userGuess ? (
                          <div className="decode-ans-wrong">{res.userGuess}</div>
                        ) : (
                          <div className="decode-ans-empty">boş</div>
                        )}
                        <div className="decode-ans-true">{res.expected}</div>
                      </>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* ALT İPUCU / İNCELEME KARTI (KONTROL ÖNCESİ SPOILER YOK!) */}
      <div className="inspector-card" style={{ marginBottom: 0 }}>
        {activeToken ? (
          results ? (
            // KONTROL SONRASI: tam çözüm + kök-ek + zorlandıklarıma ekle
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                  <span className="greek" style={{ fontSize: '1.5rem' }}>{activeToken.clean}</span>
                  <span style={{ fontSize: 15.5, fontWeight: 900, color: '#fff' }}>
                    {activeToken.meaningTr}
                  </span>
                  <span
                    className="pill-tag"
                    style={{
                      borderColor: `${ROLE_META[activeToken.role].color}66`,
                      color: ROLE_META[activeToken.role].color,
                    }}
                  >
                    {ROLE_META[activeToken.role].label}
                  </span>
                  {activeToken.caseInfo && <span className="pill-tag">{activeToken.caseInfo}</span>}
                  {activeResult && (
                    <span
                      className={`pill-tag ${
                        activeResult.verdict === 'correct'
                          ? 'pill-exam'
                          : activeResult.verdict === 'close'
                          ? 'pill-cyan'
                          : 'pill-orange'
                      }`}
                    >
                      {activeResult.verdict === 'correct'
                        ? '✓ Doğru çözdün'
                        : activeResult.verdict === 'close'
                        ? '~ Çok yakın'
                        : '× Tekrar bak'}
                    </span>
                  )}
                </div>

                {activeToken.dictId && (
                  <button
                    className={`fun-btn subtle ${struggledIds.includes(activeToken.dictId) ? 'warn' : ''}`}
                    onClick={() => onToggleStruggled(activeToken.dictId!)}
                  >
                    {struggledIds.includes(activeToken.dictId) ? '! Zorlandıklarımda' : '+ Zorlandıklarıma ekle'}
                  </button>
                )}
              </div>

              {activeToken.parts && activeToken.parts.length > 0 && (
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                  <span style={{ fontSize: 12, color: 'var(--text-muted)', display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                    <IconPuzzle size={13} /> Kök + Ek:
                  </span>
                  <div className="morph-row">
                    {activeToken.parts.map((mp, i) => (
                      <React.Fragment key={i}>
                        {i > 0 && <span style={{ color: 'var(--text-muted)' }}>+</span>}
                        <span className={`morph-piece ${mp.kind}`}>
                          <span>{mp.text}</span>
                          <small>{mp.label}</small>
                        </span>
                      </React.Fragment>
                    ))}
                  </div>
                </div>
              )}

              {activeToken.note && (
                <div style={{ fontSize: 13, color: '#99f6e4' }}>
                  <strong>{assistantName} · </strong>
                  {activeToken.note}
                </div>
              )}
            </div>
          ) : (
            // KONTROL ÖNCESİ: ANLAMI SIZDIRMAYAN AKILLI GRAMER İPUCU KARTI!
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                <span className="greek" style={{ fontSize: '1.45rem' }}>{activeToken.clean}</span>
                {activeHinted ? (
                  <>
                    <span
                      className="pill-tag"
                      style={{
                        borderColor: `${ROLE_META[activeToken.role].color}66`,
                        color: ROLE_META[activeToken.role].color,
                      }}
                    >
                      {ROLE_META[activeToken.role].label}
                    </span>
                    {activeToken.caseInfo && <span className="pill-tag">{activeToken.caseInfo}</span>}
                    <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>
                      Sözlük hâli:{' '}
                      <span className="greek" style={{ color: '#d8b4fe', fontSize: '1.08em' }}>
                        {activeToken.lemma}
                      </span>
                    </span>
                    {activeToken.parts && activeToken.parts.length > 1 && (
                      <span style={{ fontSize: 12.5, color: '#5eead4' }}>
                        ({activeToken.parts.map((p) => p.text).join(' + ')})
                      </span>
                    )}
                  </>
                ) : (
                  <span style={{ fontSize: 13.5, color: 'var(--text-muted)' }}>
                    Aklındaki Türkçe anlamı kutuya yaz — takılırsan anlamı sızdırmayan gramer ipucu alabilirsin.
                  </span>
                )}
              </div>

              <div style={{ display: 'flex', gap: 8 }}>
                {!activeHinted && (
                  <button
                    className="fun-btn subtle"
                    onClick={() => setHintedSet((h) => ({ ...h, [activeToken.idx]: true }))}
                  >
                    <IconSpark size={13} />
                    <span>Gramer İpucu (Anlamsız)</span>
                  </button>
                )}
                <button
                  className="fun-btn good"
                  style={{ padding: '5px 12px', fontSize: 12.5 }}
                  disabled={filledCount === 0}
                  onClick={handleCheckAll}
                >
                  <IconCheck size={13} />
                  <span>Kontrol Et ({filledCount}/{targetIndices.length})</span>
                </button>
              </div>
            </div>
          )
        ) : (
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
            <span style={{ fontSize: 13.5, color: 'var(--text-muted)' }}>
              {assistantName} · Yukarıda herhangi bir {langLabel} kelimenin üzerine gelip Türkçe anlamını yaz, bitince <strong style={{ color: '#6ee7b7' }}>Kontrol Et</strong> tuşuna bas!
            </span>
            {targetIndices.length > 0 && !results && (
              <button
                className="fun-btn active"
                style={{ padding: '5px 12px', fontSize: 12.5 }}
                onClick={() => focusWordInput(targetIndices[0])}
              >
                İlk Kelimeden Başla →
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
