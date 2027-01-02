import React, { useEffect, useMemo, useState } from 'react';
import { READING_TEXTS } from '../data/readings';
import { analyzeSentence, ROLE_META } from '../data/syntaxAnalyzer';
import type { ClauseRole } from '../data/types';
import { ANIM_STEP_DESC, SentenceXRay, type XRayLens } from '../components/SentenceXRay';
import { SentenceDecode } from '../components/SentenceDecode';
import {
  IconBolt,
  IconBook,
  IconCheck,
  IconChevronLeft,
  IconChevronRight,
  IconEye,
  IconLink,
  IconPause,
  IconPen,
  IconPlay,
  IconPuzzle,
  IconSearch,
  IconSidebar,
  IconSpark,
  IconTarget,
} from '../components/Icons';

type ReadingMode = XRayLens | 'decode';

interface Props {
  completedSentences: string[];
  struggledIds: string[];
  onToggleSentenceDone: (sentenceId: string) => void;
  onToggleStruggled: (dictId: string) => void;
  onCelebrate: () => void;
  onGlitch: () => void;
}

const LENSES: { id: ReadingMode; Icon: React.FC<{ size?: number }>; label: string; tip: string }[] = [
  { id: 'focus', Icon: IconSpark, label: 'Öne Çıkan', tip: 'Coniunctio kalıpları, Adiectivum, Genetivus ve Praepositio bağları' },
  { id: 'roles', Icon: IconTarget, label: 'Öğeler', tip: 'Subiectum, Praedicatum, Obiectum directum, Articulus, Adiectivum renkleri' },
  { id: 'art_adj', Icon: IconLink, label: 'Articulus & Adiect.', tip: 'Hangi Articulus ve Adiectivum hangi isme bağlanıyor?' },
  { id: 'kalip_edat', Icon: IconBolt, label: 'Coniunctio & Praep.', tip: 'μὲν⇄δέ, τὲ⇄καί, Praepositio+Casus ve Infinitivus bağları' },
  { id: 'morph', Icon: IconPuzzle, label: 'Kök + Ek', tip: 'Kelimeleri ön ek + thema + desinentia yapbozuna ayır!' },
  { id: 'anim', Icon: IconPlay, label: 'Adım Adım', tip: 'Cümleyi 5 animasyonlu adımda çöz!' },
  { id: 'decode', Icon: IconPen, label: 'Çözümle', tip: 'Her kelimenin üzerine gelip Türkçe anlamını kendin yaz ve kontrol et!' },
];

const LEGEND_ROLES: ClauseRole[] = [
  'ozne',
  'yuklem',
  'nesne',
  'artikel',
  'sifat',
  'kalip',
  'edat',
  'zarf',
  'seslenme',
];

function shortCode(code: string): string {
  return code.split('·')[0].trim();
}

export const ReadingModule: React.FC<Props> = ({
  completedSentences,
  struggledIds,
  onToggleSentenceDone,
  onToggleStruggled,
  onCelebrate,
  onGlitch,
}) => {
  const [menuOpen, setMenuOpen] = useState(true);
  const [menuQuery, setMenuQuery] = useState('');
  const [menuLesson, setMenuLesson] = useState<number>(0);

  const [textIdx, setTextIdx] = useState(1); // 2β Ὁ Ξανθίας (μὲν ⇄ δέ vitrini!)
  const [sentIdx, setSentIdx] = useState(0);
  const [lens, setLens] = useState<ReadingMode>('focus');
  const [animStep, setAnimStep] = useState(1);
  const [animPlaying, setAnimPlaying] = useState(false);

  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  const [showLiteral, setShowLiteral] = useState(false);
  const [showNatural, setShowNatural] = useState(false);
  const [userDraft, setUserDraft] = useState('');
  const [showExtras, setShowExtras] = useState(false);
  const [revealedWb, setRevealedWb] = useState<Record<number, boolean>>({});
  const [revealedQ, setRevealedQ] = useState<Record<number, boolean>>({});

  const text = READING_TEXTS[textIdx] || READING_TEXTS[0];
  const sentence = text.sentences[sentIdx] || text.sentences[0];
  const analysis = useMemo(() => analyzeSentence(sentence), [sentence]);

  const activeIdx = hoveredIdx !== null ? hoveredIdx : selectedIdx;
  const activeToken = activeIdx !== null ? analysis.tokens[activeIdx] : null;

  useEffect(() => {
    if (lens !== 'anim' || !animPlaying) return;
    const id = window.setInterval(() => {
      setAnimStep((s) => {
        if (s >= 5) {
          setAnimPlaying(false);
          return 5;
        }
        return s + 1;
      });
    }, 2200);
    return () => window.clearInterval(id);
  }, [lens, animPlaying]);

  const resetSentenceView = () => {
    setSelectedIdx(null);
    setHoveredIdx(null);
    setShowLiteral(false);
    setShowNatural(false);
    setUserDraft('');
    setAnimStep(1);
    setAnimPlaying(false);
  };

  const selectText = (idx: number) => {
    setTextIdx(idx);
    setSentIdx(0);
    setShowExtras(false);
    setRevealedWb({});
    setRevealedQ({});
    resetSentenceView();
    if (window.innerWidth <= 920) setMenuOpen(false);
  };

  const goSent = (idx: number) => {
    setSentIdx(idx);
    resetSentenceView();
  };

  // Toplam tüm metinlerdeki ilerleme
  const overallProgress = useMemo(() => {
    const total = READING_TEXTS.reduce((acc, t) => acc + t.sentences.length, 0);
    const done = READING_TEXTS.reduce(
      (acc, t) => acc + t.sentences.filter((s) => completedSentences.includes(s.id)).length,
      0
    );
    return { done, total, pct: Math.round((done / Math.max(1, total)) * 100) };
  }, [completedSentences]);

  // Menü için derslere göre gruplanmış metin listesi
  const groupedMenu = useMemo(() => {
    const q = menuQuery.trim().toLowerCase();
    const groups = new Map<number, { idx: number; rt: (typeof READING_TEXTS)[number] }[]>();

    READING_TEXTS.forEach((rt, idx) => {
      if (menuLesson !== 0 && rt.lesson !== menuLesson) return;
      if (q) {
        const hay = `${rt.code} ${rt.greekTitle} ${rt.turkishTitle} ${rt.sourceLabel}`.toLowerCase();
        if (!hay.includes(q)) return;
      }
      const list = groups.get(rt.lesson) || [];
      list.push({ idx, rt });
      groups.set(rt.lesson, list);
    });

    return Array.from(groups.entries()).sort((a, b) => a[0] - b[0]);
  }, [menuQuery, menuLesson]);

  const doneCount = text.sentences.filter((s) => completedSentences.includes(s.id)).length;
  const isDone = completedSentences.includes(sentence.id);
  const progressPct = Math.round((doneCount / Math.max(1, text.sentences.length)) * 100);

  const activeLinks = useMemo(() => {
    if (activeIdx === null) return [];
    return analysis.links.filter((l) => l.from === activeIdx || l.to === activeIdx);
  }, [analysis.links, activeIdx]);

  const keyHighlights = useMemo(() => {
    const priority = ['kalip', 'tamlayan', 'sifat_isim', 'mastar', 'edat_hal'];
    const interesting = analysis.links.filter(
      (l) => priority.includes(l.type) || (l.type === 'artikel_isim' && Math.abs(l.to - l.from) > 1)
    );
    return interesting.slice(0, 7);
  }, [analysis.links]);

  const stepMeta = ANIM_STEP_DESC[animStep] || ANIM_STEP_DESC[1];

  return (
    <section className="glass-panel view-enter">
      <div className="reading-shell">
        {/* SOL METİNLER MENÜSÜ (AÇILIP KAPANABİLİR) */}
        <aside
          className={`reading-sidebar ${menuOpen ? '' : 'is-collapsed'}`}
          aria-label="Metinler Menüsü"
        >
          <div className="reading-sidebar-head">
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 7, fontSize: 13.5, fontWeight: 900, color: '#fff' }}>
                <IconBook size={15} /> Metinler ({READING_TEXTS.length})
              </span>
              <span className="pill-tag pill-exam" style={{ fontSize: 10.5, padding: '2px 7px' }}>
                {overallProgress.done}/{overallProgress.total}
              </span>
            </div>

            <div className="progress-track" style={{ height: 5 }}>
              <div className="progress-fill" style={{ width: `${overallProgress.pct}%` }} />
            </div>

            {/* Hızlı arama */}
            <div style={{ position: 'relative' }}>
              <span
                style={{
                  position: 'absolute',
                  left: 10,
                  top: '50%',
                  transform: 'translateY(-50%)',
                  color: 'var(--text-muted)',
                  display: 'flex',
                  pointerEvents: 'none',
                }}
              >
                <IconSearch size={13} />
              </span>
              <input
                className="fun-input"
                style={{ padding: '6px 10px 6px 30px', fontSize: 12.5, borderRadius: 10 }}
                value={menuQuery}
                onChange={(e) => setMenuQuery(e.target.value)}
                placeholder="Metin ara..."
              />
            </div>

            {/* Ders filtresi */}
            <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
              {[0, 1, 2, 3, 4, 5].map((l) => (
                <button
                  key={l}
                  type="button"
                  className={`fun-btn subtle ${menuLesson === l ? 'active' : ''}`}
                  style={{ fontSize: 11, padding: '3px 8px', borderRadius: 8 }}
                  onClick={() => setMenuLesson(l)}
                >
                  {l === 0 ? 'Tümü' : `D${l}`}
                </button>
              ))}
            </div>
          </div>

          <div className="reading-sidebar-list">
            {groupedMenu.length === 0 ? (
              <div style={{ padding: 18, textAlign: 'center', fontSize: 12.5, color: 'var(--text-muted)' }}>
                Eşleşen metin yok.
              </div>
            ) : (
              groupedMenu.map(([lessonNum, items]) => (
                <div key={lessonNum} style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                  <div className="reading-group-label">
                    <span>{lessonNum}. Ders</span>
                    <span>{items.length} metin</span>
                  </div>

                  {items.map(({ idx, rt }) => {
                    const active = idx === textIdx;
                    const done = rt.sentences.filter((s) => completedSentences.includes(s.id)).length;
                    const allDone = done === rt.sentences.length && rt.sentences.length > 0;
                    const pct = Math.round((done / Math.max(1, rt.sentences.length)) * 100);
                    const subTr = rt.turkishTitle.includes('—')
                      ? rt.turkishTitle.split('—')[1].trim()
                      : rt.turkishTitle;

                    return (
                      <button
                        key={rt.id}
                        type="button"
                        className={`text-menu-item ${active ? 'active' : ''}`}
                        onClick={() => selectText(idx)}
                      >
                        <div className="text-menu-top">
                          <span className="text-menu-code">{shortCode(rt.code)}</span>
                          <span
                            style={{
                              fontSize: 11,
                              fontWeight: 900,
                              color: allDone ? '#6ee7b7' : 'var(--text-muted)',
                            }}
                          >
                            {allDone ? '✓ Tamam' : `${done}/${rt.sentences.length}`}
                          </span>
                        </div>
                        <div className="greek text-menu-greek">{rt.greekTitle}</div>
                        <div className="text-menu-tr">{subTr}</div>
                        <div className="progress-track" style={{ height: 4, marginTop: 2 }}>
                          <div className="progress-fill" style={{ width: `${pct}%` }} />
                        </div>
                      </button>
                    );
                  })}
                </div>
              ))
            )}
          </div>
        </aside>

        {/* SAĞ ÇALIŞMA STÜDYOSU */}
        <div className="reading-studio">
          {/* SINGLE STREAMLINED TOPBAR */}
          <div className="panel-topbar">
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, flexWrap: 'wrap' }}>
              {/* Sol: Menü Aç/Kapa + Aktif Metin Özeti */}
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 0, flex: '1 1 280px' }}>
                <button
                  className={`fun-btn subtle ${menuOpen ? 'active' : ''}`}
                  style={{ padding: '6px 10px', flexShrink: 0 }}
                  onClick={() => setMenuOpen((v) => !v)}
                  title={menuOpen ? 'Metinler menüsünü gizle' : 'Metinler menüsünü aç'}
                >
                  <IconSidebar size={14} />
                  <span>{menuOpen ? 'Menü' : 'Metinler'}</span>
                </button>

                <div style={{ display: 'flex', alignItems: 'center', gap: 4, flexShrink: 0 }}>
                  <button
                    className="fun-btn subtle"
                    style={{ padding: '5px 7px' }}
                    disabled={textIdx === 0}
                    onClick={() => selectText(textIdx - 1)}
                    title="Önceki metin"
                  >
                    <IconChevronLeft size={14} />
                  </button>
                  <button
                    className="fun-btn subtle"
                    style={{ padding: '5px 7px' }}
                    disabled={textIdx >= READING_TEXTS.length - 1}
                    onClick={() => selectText(textIdx + 1)}
                    title="Sonraki metin"
                  >
                    <IconChevronRight size={14} />
                  </button>
                </div>

                <div style={{ minWidth: 0, display: 'flex', alignItems: 'baseline', gap: 8, overflow: 'hidden' }}>
                  <span className="pill-tag pill-purple" style={{ fontSize: 10.5, padding: '2px 7px' }}>
                    {shortCode(text.code)}
                  </span>
                  <span className="greek" style={{ fontSize: '1.22rem', whiteSpace: 'nowrap' }}>
                    {text.greekTitle}
                  </span>
                  <span
                    style={{
                      color: 'var(--text-muted)',
                      fontSize: 12.5,
                      whiteSpace: 'nowrap',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                    }}
                  >
                    {text.turkishTitle}
                  </span>
                </div>
              </div>

              {/* Sağ: Cümle Adımlayıcı + Tamamlandı */}
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap', flexShrink: 0 }}>
                <button
                  className="fun-btn subtle"
                  style={{ padding: '5px 7px' }}
                  disabled={sentIdx === 0}
                  onClick={() => goSent(sentIdx - 1)}
                  title="Önceki cümle"
                >
                  <IconChevronLeft size={14} />
                </button>

                <div style={{ display: 'flex', gap: 3, alignItems: 'center' }}>
                  {text.sentences.map((s, i) => {
                    const done = completedSentences.includes(s.id);
                    const cur = i === sentIdx;
                    return (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() => goSent(i)}
                        title={`Cümle ${i + 1}`}
                        style={{
                          width: cur ? 26 : 22,
                          height: 22,
                          borderRadius: 7,
                          border: cur ? '1px solid rgba(240, 171, 252, 0.7)' : '1px solid var(--border-soft)',
                          background: cur
                            ? 'linear-gradient(135deg, #9333ea, #db2777)'
                            : done
                            ? 'rgba(52, 211, 153, 0.2)'
                            : 'rgba(255,255,255,0.04)',
                          color: cur ? '#fff' : done ? '#6ee7b7' : 'var(--text-muted)',
                          fontSize: 11,
                          fontWeight: 900,
                          cursor: 'pointer',
                          fontFamily: 'var(--font-ui)',
                          transition: 'all 0.14s',
                        }}
                      >
                        {i + 1}
                      </button>
                    );
                  })}
                </div>

                <button
                  className="fun-btn subtle"
                  style={{ padding: '5px 7px' }}
                  disabled={sentIdx >= text.sentences.length - 1}
                  onClick={() => goSent(sentIdx + 1)}
                  title="Sonraki cümle"
                >
                  <IconChevronRight size={14} />
                </button>

                <button
                  className={`fun-btn ${isDone ? 'good' : 'subtle'}`}
                  style={{ fontSize: 12, padding: '5px 10px', marginLeft: 2 }}
                  onClick={() => {
                    const add = !isDone;
                    onToggleSentenceDone(sentence.id);
                    if (add) onCelebrate();
                  }}
                >
                  <IconCheck size={13} />
                  <span>{isDone ? 'Çevrildi' : 'Çevirdim'}</span>
                </button>
              </div>
            </div>
          </div>

          {/* MAIN SCROLLABLE STUDIO */}
          <div className="panel-scroll">
            {/* SEGMENTLİ MERCEK + ÇÖZÜMLE DOCK */}
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: 10,
                flexWrap: 'wrap',
                marginBottom: 8,
              }}
            >
              <div className="seg-dock" role="tablist" aria-label="Görsel Mercekler ve Çözümleme">
                {LENSES.map((l) => {
                  const active = lens === l.id;
                  const Icon = l.Icon;
                  return (
                    <button
                      key={l.id}
                      role="tab"
                      aria-selected={active}
                      className={`seg-btn ${active ? (l.id === 'anim' || l.id === 'decode' ? 'active-teal' : 'active') : ''}`}
                      title={l.tip}
                      onClick={() => {
                        setLens(l.id);
                        if (l.id === 'anim') {
                          setAnimStep(1);
                          setAnimPlaying(true);
                        } else {
                          setAnimPlaying(false);
                        }
                      }}
                    >
                      <Icon size={14} />
                      <span>{l.label}</span>
                    </button>
                  );
                })}
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <div style={{ width: 58 }}>
                  <div className="progress-track">
                    <div className="progress-fill" style={{ width: `${progressPct}%` }} />
                  </div>
                </div>
                <span style={{ fontSize: 12, color: 'var(--text-muted)', fontWeight: 800 }}>
                  {doneCount}/{text.sentences.length} cümle
                </span>
              </div>
            </div>

            {lens === 'decode' ? (
              <SentenceDecode
                analysis={analysis}
                struggledIds={struggledIds}
                onToggleStruggled={onToggleStruggled}
                onCelebrate={onCelebrate}
                onGlitch={onGlitch}
                onMarkSentenceDone={() => {
                  if (!isDone) onToggleSentenceDone(sentence.id);
                }}
              />
            ) : (
              <>
                {/* ADIM ADIM CANLANDIRMA ŞERİDİ */}
                {lens === 'anim' && (
                  <div
                    className="view-enter"
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: 12,
                      flexWrap: 'wrap',
                      padding: '10px 15px',
                      borderRadius: 15,
                      background: 'rgba(45, 212, 191, 0.08)',
                      border: `1px solid ${stepMeta.color}`,
                      marginBottom: 8,
                    }}
                  >
                    <div style={{ flex: '1 1 320px' }}>
                      <div style={{ color: stepMeta.color, fontWeight: 900, fontSize: 13.5 }}>
                        Athena · {stepMeta.title}
                      </div>
                      <div style={{ fontSize: 13, color: 'var(--text-body)' }}>{stepMeta.text}</div>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                      <button
                        className="fun-btn gold-solid"
                        style={{ padding: '5px 11px', fontSize: 12.5 }}
                        onClick={() => {
                          if (animStep >= 5 && !animPlaying) setAnimStep(1);
                          setAnimPlaying((p) => !p);
                        }}
                      >
                        {animPlaying ? <IconPause size={13} /> : <IconPlay size={13} />}
                        <span>{animPlaying ? 'Duraklat' : 'Oynat'}</span>
                      </button>
                      {[1, 2, 3, 4, 5].map((st) => (
                        <button
                          key={st}
                          className={`fun-btn subtle ${animStep === st ? 'active' : ''}`}
                          style={{ minWidth: 28, padding: '4px 8px' }}
                          onClick={() => {
                            setAnimPlaying(false);
                            setAnimStep(st);
                          }}
                        >
                          {st}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* ÖĞE RENK ANAHTARI */}
                {lens === 'roles' && (
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 6 }}>
                    {LEGEND_ROLES.map((r) => (
                      <span
                        key={r}
                        className="pill-tag"
                        style={{
                          borderColor: `${ROLE_META[r].color}66`,
                          color: ROLE_META[r].color,
                          background: `${ROLE_META[r].color}16`,
                          fontSize: 11,
                        }}
                        title={ROLE_META[r].desc}
                      >
                        ● {ROLE_META[r].short}
                      </span>
                    ))}
                  </div>
                )}

                {/* THE SHOWSTOPPER: ILLUMINATED SENTENCE X-RAY STAGE */}
                <div key={sentence.id} className="view-enter">
                  <SentenceXRay
                    analysis={analysis}
                    lens={lens}
                    animStep={animStep}
                    selectedIdx={selectedIdx}
                    hoveredIdx={hoveredIdx}
                    onSelectToken={setSelectedIdx}
                    onHoverToken={setHoveredIdx}
                  />
                </div>

                {/* LIVE ATHENA INSPECTOR CARD */}
                <div
                  className="inspector-card"
                  style={{
                    borderColor: activeToken ? `${ROLE_META[activeToken.role].color}88` : 'var(--border-mid)',
                  }}
                >
                  {activeToken ? (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                          <span className="greek" style={{ fontSize: '1.6rem', lineHeight: 1.1 }}>
                            {activeToken.clean}
                          </span>
                          <span style={{ fontSize: 15.5, fontWeight: 900, color: '#fff' }}>
                            {activeToken.meaningTr}
                          </span>
                          <span
                            className="pill-tag"
                            style={{
                              background: `${ROLE_META[activeToken.role].color}22`,
                              borderColor: `${ROLE_META[activeToken.role].color}66`,
                              color: ROLE_META[activeToken.role].color,
                            }}
                          >
                            {ROLE_META[activeToken.role].label}
                          </span>
                          {activeToken.caseInfo && <span className="pill-tag">{activeToken.caseInfo}</span>}
                          {activeToken.examFlag === 'exam' && <span className="pill-tag pill-exam">★ Final</span>}
                          {activeToken.examFlag === 'orange' && (
                            <span className="pill-tag pill-orange">● Turuncu · Sınav Dışı</span>
                          )}
                        </div>

                        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                          <span style={{ fontSize: 12.5, color: 'var(--text-muted)', marginRight: 4 }}>
                            Sözlük: <span className="greek" style={{ fontSize: '1.08em', color: '#d8b4fe' }}>{activeToken.lemma}</span>
                          </span>
                          {activeToken.dictId && (
                            <button
                              className={`fun-btn subtle ${struggledIds.includes(activeToken.dictId) ? 'warn' : ''}`}
                              onClick={() => onToggleStruggled(activeToken.dictId!)}
                            >
                              {struggledIds.includes(activeToken.dictId) ? '! Zorlandıklarımda' : '+ Zorlandım'}
                            </button>
                          )}
                          {selectedIdx !== null && (
                            <button className="fun-btn subtle" onClick={() => setSelectedIdx(null)}>
                              ×
                            </button>
                          )}
                        </div>
                      </div>

                      {activeToken.parts && activeToken.parts.length > 0 && (
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                          <span style={{ fontSize: 12, color: 'var(--text-muted)', fontWeight: 800, display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                            <IconPuzzle size={13} /> Kök + Ek:
                          </span>
                          <div className="morph-row">
                            {activeToken.parts.map((mp, i) => (
                              <React.Fragment key={i}>
                                {i > 0 && <span style={{ color: 'var(--text-muted)', fontWeight: 900 }}>+</span>}
                                <span className={`morph-piece ${mp.kind}`}>
                                  <span>{mp.text}</span>
                                  <small>{mp.label}</small>
                                </span>
                              </React.Fragment>
                            ))}
                          </div>
                        </div>
                      )}

                      {activeLinks.length > 0 && (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 6, paddingTop: 8, borderTop: '1px dashed var(--border-soft)' }}>
                          {activeLinks.map((lnk) => {
                            const partnerIdx = lnk.from === activeToken.idx ? lnk.to : lnk.from;
                            const partner = analysis.tokens[partnerIdx];
                            return (
                              <div
                                key={lnk.id}
                                style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', fontSize: 13 }}
                              >
                                <span
                                  className="pill-tag"
                                  style={{
                                    borderColor: `${lnk.color}70`,
                                    color: lnk.color,
                                    background: `${lnk.color}1a`,
                                  }}
                                >
                                  {lnk.label}
                                </span>
                                <button
                                  type="button"
                                  className="fun-btn subtle"
                                  style={{ padding: '2px 9px', fontSize: 12.5 }}
                                  onClick={() => setSelectedIdx(partnerIdx)}
                                >
                                  <span className="greek" style={{ color: lnk.color }}>{partner.clean}</span>
                                  <span style={{ color: 'var(--text-muted)', fontSize: 11.5 }}>({partner.meaningTr})</span>
                                </button>
                                <span style={{ color: 'var(--text-body)' }}>{lnk.detail}</span>
                              </div>
                            );
                          })}
                        </div>
                      )}

                      {(activeToken.note || activeToken.etymology) && (
                        <div style={{ fontSize: 13, color: '#99f6e4' }}>
                          <strong>Athena · </strong>
                          {activeToken.note || activeToken.etymology}
                        </div>
                      )}
                    </div>
                  ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
                        <span style={{ color: '#e9d5ff', fontWeight: 800, fontSize: 13.5, display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                          <IconSpark size={14} />
                          Herhangi bir kelimenin üzerine gel veya tıkla — tüm bağları, kök-ek kırılımı ve görevi parlasın.
                        </span>
                        <span style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>
                          Turuncu noktalı kelimeler sınav dışı
                        </span>
                      </div>

                      {keyHighlights.length > 0 && (
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, alignItems: 'center' }}>
                          <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>Öne çıkan bağlar:</span>
                          {keyHighlights.map((lnk) => (
                            <button
                              key={lnk.id}
                              type="button"
                              className="fun-btn subtle"
                              style={{
                                borderColor: `${lnk.color}55`,
                                fontSize: 12,
                                padding: '3px 9px',
                              }}
                              onMouseEnter={() => setHoveredIdx(lnk.from)}
                              onMouseLeave={() => setHoveredIdx(null)}
                              onClick={() => setSelectedIdx(lnk.from)}
                            >
                              <span className="greek" style={{ color: lnk.color }}>
                                {analysis.tokens[lnk.from].clean}
                              </span>
                              <span style={{ color: lnk.color }}>{lnk.bidirectional ? '⇄' : '→'}</span>
                              <span className="greek" style={{ color: lnk.color }}>
                                {analysis.tokens[lnk.to].clean}
                              </span>
                              <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>({lnk.label})</span>
                            </button>
                          ))}
                        </div>
                      )}

                      {sentence.structureNote && (
                        <div style={{ fontSize: 12.5, color: '#5eead4' }}>
                          Athena İpucu: {sentence.structureNote}
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {/* ÇEVİRİ ATÖLYESİ */}
                <div
                  style={{
                    background: 'var(--bg-inset)',
                    border: '1px solid var(--border-soft)',
                    borderRadius: 16,
                    padding: '12px 15px',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 10,
                  }}
                >
                  <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
                    <input
                      className="fun-input"
                      style={{ flex: '1 1 260px' }}
                      value={userDraft}
                      onChange={(e) => setUserDraft(e.target.value)}
                      placeholder="Kendi Türkçe çevirini önce buraya dene..."
                    />
                    <button
                      className={`fun-btn ${showLiteral ? 'active' : 'subtle'}`}
                      onClick={() => setShowLiteral((v) => !v)}
                    >
                      <IconEye size={14} />
                      <span>Kelime Kelime</span>
                    </button>
                    <button
                      className={`fun-btn ${showNatural || (lens === 'anim' && animStep === 5) ? 'good' : ''}`}
                      onClick={() => setShowNatural((v) => !v)}
                    >
                      <IconSpark size={14} />
                      <span>Doğal Çeviri</span>
                    </button>
                  </div>

                  {showLiteral && (
                    <div style={{ padding: '9px 13px', borderRadius: 11, background: 'rgba(192, 132, 252, 0.10)', borderLeft: '3px solid #c084fc' }}>
                      <div style={{ fontSize: 11, color: '#d8b4fe', fontWeight: 900, letterSpacing: '0.03em' }}>KELİME KELİME AKIŞ</div>
                      <div style={{ color: '#fff', fontSize: 14 }}>{sentence.literalTr}</div>
                    </div>
                  )}

                  {(showNatural || (lens === 'anim' && animStep === 5)) && (
                    <div style={{ padding: '9px 13px', borderRadius: 11, background: 'rgba(52, 211, 153, 0.11)', borderLeft: '3px solid #34d399' }}>
                      <div style={{ fontSize: 11, color: '#6ee7b7', fontWeight: 900, letterSpacing: '0.03em' }}>DOĞAL TÜRKÇE ÇEVİRİ</div>
                      <div style={{ color: '#fff', fontSize: 15, fontWeight: 800 }}>{sentence.naturalTr}</div>
                    </div>
                  )}
                </div>
              </>
            )}

            {/* METİN SONU ALIŞTIRMALARI */}
            {((text.wordBuilding && text.wordBuilding.length > 0) ||
              (text.comprehensionQs && text.comprehensionQs.length > 0)) && (
              <div style={{ marginTop: 12 }}>
                <button
                  className={`fun-btn subtle ${showExtras ? 'active' : ''}`}
                  onClick={() => setShowExtras((v) => !v)}
                >
                  {showExtras ? '▴ Metin Sonu Alıştırmalarını Gizle' : '▾ Metin Sonu Alıştırmaları (Kelime Türetme & Sorular)'}
                </button>

                {showExtras && (
                  <div style={{ marginTop: 10, display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))', gap: 12 }}>
                    {text.wordBuilding && text.wordBuilding.length > 0 && (
                      <div className="grammar-card" style={{ marginBottom: 0 }}>
                        <div style={{ color: '#5eead4', fontWeight: 900, marginBottom: 8, display: 'flex', alignItems: 'center', gap: 6 }}>
                          <IconPuzzle size={15} /> Kelime Türetme
                        </div>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
                          {text.wordBuilding.map((wb, i) => (
                            <div
                              key={i}
                              style={{
                                display: 'flex',
                                justifyContent: 'space-between',
                                alignItems: 'center',
                                gap: 10,
                                padding: '7px 11px',
                                borderRadius: 11,
                                background: 'var(--bg-inset)',
                                border: '1px solid var(--border-soft)',
                                flexWrap: 'wrap',
                              }}
                            >
                              <div>
                                <span style={{ color: 'var(--text-muted)', fontSize: 12.5 }}>{wb.base} → </span>
                                <span className="greek" style={{ color: '#e9d5ff', fontSize: '1.1em' }}>{wb.derived}</span>
                                <div style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>{wb.hint}</div>
                              </div>
                              {revealedWb[i] ? (
                                <span style={{ color: '#6ee7b7', fontWeight: 800, fontSize: 13 }}>{wb.answer}</span>
                              ) : (
                                <button
                                  className="fun-btn subtle"
                                  style={{ fontSize: 11.5 }}
                                  onClick={() => setRevealedWb((m) => ({ ...m, [i]: true }))}
                                >
                                  Göster
                                </button>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {text.comprehensionQs && text.comprehensionQs.length > 0 && (
                      <div className="grammar-card" style={{ marginBottom: 0 }}>
                        <div style={{ color: '#e9d5ff', fontWeight: 900, marginBottom: 8 }}>
                          Metni Anlama Soruları
                        </div>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
                          {text.comprehensionQs.map((cq, i) => (
                            <div
                              key={i}
                              style={{
                                padding: '8px 12px',
                                borderRadius: 11,
                                background: 'var(--bg-inset)',
                                border: '1px solid var(--border-soft)',
                              }}
                            >
                              <div style={{ fontSize: 13.5, color: '#fff', marginBottom: 5 }}>{cq.q}</div>
                              {revealedQ[i] ? (
                                <div style={{ fontSize: 13, color: '#6ee7b7' }}>{cq.hintTr}</div>
                              ) : (
                                <button
                                  className="fun-btn subtle"
                                  style={{ fontSize: 11.5 }}
                                  onClick={() => setRevealedQ((m) => ({ ...m, [i]: true }))}
                                >
                                  Cevabı gör
                                </button>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
