import React, { useEffect, useMemo, useState } from 'react';
import { LATIN_READING_TEXTS, type LatinReadingText } from '../../data/latin/readings';
import { analyzeLatinSentence } from '../../data/latin/syntaxAnalyzer';
import { ROLE_META } from '../../data/syntaxAnalyzer';
import { ANIM_STEP_DESC, SentenceXRay, type XRayLens } from '../../components/SentenceXRay';
import { SentenceDecode } from '../../components/SentenceDecode';
import {
  IconBolt,
  IconBook,
  IconCheck,
  IconChevronLeft,
  IconChevronRight,
  IconEye,
  IconLink,
  IconPen,
  IconPlay,
  IconPuzzle,
  IconSearch,
  IconSidebar,
  IconSpark,
  IconTarget,
} from '../../components/Icons';

interface Props {
  completedSentences: string[];
  struggledIds: string[];
  onToggleSentenceDone: (sentenceId: string) => void;
  onToggleStruggled: (dictId: string) => void;
  onCelebrate: () => void;
  onGlitch: () => void;
}

const LENSES: { id: XRayLens; Icon: React.FC<{ size?: number }>; label: string }[] = [
  { id: 'focus', Icon: IconSpark, label: 'Öne Çıkan' },
  { id: 'roles', Icon: IconTarget, label: 'Öğeler' },
  { id: 'art_adj', Icon: IconLink, label: 'Adiect. & Gen.' },
  { id: 'kalip_edat', Icon: IconBolt, label: 'Coniunctio & Praep.' },
  { id: 'morph', Icon: IconPuzzle, label: 'Kök + Ek' },
  { id: 'anim', Icon: IconPlay, label: 'Adım Adım' },
];

export const LatinReadingModule: React.FC<Props> = ({
  completedSentences,
  struggledIds,
  onToggleSentenceDone,
  onToggleStruggled,
  onCelebrate,
  onGlitch,
}) => {
  const [textId, setTextId] = useState(LATIN_READING_TEXTS[0].id);
  const [sentIdx, setSentIdx] = useState(0);
  const [mode, setMode] = useState<'xray' | 'decode'>('xray');
  const [lens, setLens] = useState<XRayLens>('focus');
  const [animStep, setAnimStep] = useState(1);
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const [showTr, setShowTr] = useState(false);

  const [menuOpen, setMenuOpen] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 960 : true
  );
  const [menuQuery, setMenuQuery] = useState('');
  const [periodFilter, setPeriodFilter] = useState<'all' | 'vize' | 'final'>('all');

  const text = useMemo(
    () => LATIN_READING_TEXTS.find((t) => t.id === textId) || LATIN_READING_TEXTS[0],
    [textId]
  );
  const textIdx = LATIN_READING_TEXTS.findIndex((t) => t.id === text.id);
  const sent = text.sentences[sentIdx] || text.sentences[0];
  const analysis = useMemo(() => analyzeLatinSentence(sent), [sent]);

  const totalSentencesAll = useMemo(
    () => LATIN_READING_TEXTS.reduce((acc, t) => acc + t.sentences.length, 0),
    []
  );
  const totalCompletedAll = useMemo(
    () =>
      LATIN_READING_TEXTS.reduce(
        (acc, t) => acc + t.sentences.filter((s) => completedSentences.includes(s.id)).length,
        0
      ),
    [completedSentences]
  );
  const overallPct = Math.round((totalCompletedAll / Math.max(1, totalSentencesAll)) * 100);

  const filteredMenuTexts = useMemo(() => {
    const q = menuQuery.trim().toLowerCase();
    return LATIN_READING_TEXTS.filter((t) => {
      if (periodFilter !== 'all' && t.examPeriod !== periodFilter) return false;
      if (!q) return true;
      return (
        t.greekTitle.toLowerCase().includes(q) ||
        t.turkishTitle.toLowerCase().includes(q) ||
        t.code.toLowerCase().includes(q)
      );
    });
  }, [menuQuery, periodFilter]);

  const groupedMenu = useMemo(() => {
    const vize = filteredMenuTexts.filter((t) => t.examPeriod === 'vize');
    const fin = filteredMenuTexts.filter((t) => t.examPeriod === 'final');
    const out: { label: string; period: 'vize' | 'final'; items: LatinReadingText[] }[] = [];
    if (vize.length) out.push({ label: 'Vize · Ders 5–6', period: 'vize', items: vize });
    if (fin.length) out.push({ label: 'Final · Ders 10–14', period: 'final', items: fin });
    return out;
  }, [filteredMenuTexts]);

  useEffect(() => {
    setSelectedIdx(null);
    setHoveredIdx(null);
    setShowTr(false);
    setAnimStep(1);
  }, [textId, sentIdx]);

  const selectText = (id: string) => {
    setTextId(id);
    setSentIdx(0);
    if (typeof window !== 'undefined' && window.innerWidth < 960) setMenuOpen(false);
  };

  const activeTokIdx = selectedIdx !== null ? selectedIdx : hoveredIdx;
  const activeTok = activeTokIdx !== null ? analysis.tokens[activeTokIdx] : null;
  const activeLinks = activeTok
    ? analysis.links.filter((l) => l.from === activeTok.idx || l.to === activeTok.idx)
    : [];

  const isDone = completedSentences.includes(sent.id);
  const doneInText = text.sentences.filter((s) => completedSentences.includes(s.id)).length;

  return (
    <section className="glass-panel view-enter">
      <div className="reading-shell">
        {/* SOL METİNLER MENÜSÜ (OBSİDYEN KARANLIK SIDEBAR) */}
        <aside
          className={`reading-sidebar ${menuOpen ? '' : 'is-collapsed'}`}
          aria-label="Latince Okuma Parçaları"
        >
          <div className="reading-sidebar-head">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 7, fontSize: 13.5, fontWeight: 900, color: '#fff' }}>
                <IconBook size={15} /> Metinler ({LATIN_READING_TEXTS.length})
              </span>
              <span className="pill-tag pill-exam" style={{ fontSize: 10.5, padding: '2px 7px' }}>
                {totalCompletedAll}/{totalSentencesAll}
              </span>
            </div>

            <div className="progress-track" style={{ height: 5 }}>
              <div className="progress-fill" style={{ width: `${overallPct}%` }} />
            </div>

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
                type="text"
                className="fun-input"
                style={{ padding: '6px 10px 6px 30px', fontSize: 12.5, borderRadius: 10 }}
                placeholder="Parça ara..."
                value={menuQuery}
                onChange={(e) => setMenuQuery(e.target.value)}
              />
            </div>

            <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
              {(
                [
                  ['all', 'Tümü'],
                  ['vize', '★ Vize'],
                  ['final', '◆ Final'],
                ] as const
              ).map(([p, lbl]) => (
                <button
                  key={p}
                  type="button"
                  className={`fun-btn subtle ${periodFilter === p ? 'active' : ''}`}
                  style={{ fontSize: 11, padding: '3px 8px', borderRadius: 8 }}
                  onClick={() => setPeriodFilter(p)}
                >
                  {lbl}
                </button>
              ))}
            </div>
          </div>

          <div className="reading-sidebar-list">
            {groupedMenu.map((grp) => (
              <div key={grp.label} style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                <div className="reading-group-label">
                  <span>{grp.label}</span>
                  <span>{grp.items.length} metin</span>
                </div>
                {grp.items.map((t) => {
                  const done = t.sentences.filter((s) => completedSentences.includes(s.id)).length;
                  const allDone = done === t.sentences.length && t.sentences.length > 0;
                  const pct = Math.round((done / Math.max(1, t.sentences.length)) * 100);
                  const active = t.id === text.id;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      className={`text-menu-item ${active ? 'active' : ''}`}
                      onClick={() => selectText(t.id)}
                    >
                      <div className="text-menu-top">
                        <span className="text-menu-code">
                          {t.examPeriod === 'vize' ? `★ D${t.lesson}` : `◆ D${t.lesson}`}
                        </span>
                        <span
                          style={{
                            fontSize: 11,
                            fontWeight: 900,
                            color: allDone ? '#6ee7b7' : 'var(--text-muted)',
                          }}
                        >
                          {allDone ? '✓ Tamam' : `${done}/${t.sentences.length}`}
                        </span>
                      </div>
                      <div className="greek text-menu-greek">{t.greekTitle}</div>
                      <div className="text-menu-tr">{t.turkishTitle}</div>
                      <div className="progress-track" style={{ height: 4, marginTop: 2 }}>
                        <div className="progress-fill" style={{ width: `${pct}%` }} />
                      </div>
                    </button>
                  );
                })}
              </div>
            ))}
          </div>
        </aside>

        {/* SAĞ ÇALIŞMA STÜDYOSU */}
        <div className="reading-studio">
          <div className="panel-topbar" style={{ gap: 10 }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, flexWrap: 'wrap' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 0, flex: '1 1 280px' }}>
                <button
                  type="button"
                  className={`fun-btn subtle ${menuOpen ? 'active' : ''}`}
                  style={{ padding: '6px 10px', flexShrink: 0 }}
                  onClick={() => setMenuOpen((v) => !v)}
                >
                  <IconSidebar size={14} />
                  <span>{menuOpen ? 'Menü' : 'Metinler'}</span>
                </button>

                <div style={{ display: 'flex', alignItems: 'center', gap: 4, flexShrink: 0 }}>
                  <button
                    type="button"
                    className="fun-btn subtle"
                    style={{ padding: '5px 7px' }}
                    onClick={() => selectText(LATIN_READING_TEXTS[(textIdx - 1 + LATIN_READING_TEXTS.length) % LATIN_READING_TEXTS.length].id)}
                    title="Önceki parça"
                  >
                    <IconChevronLeft size={14} />
                  </button>
                  <button
                    type="button"
                    className="fun-btn subtle"
                    style={{ padding: '5px 7px' }}
                    onClick={() => selectText(LATIN_READING_TEXTS[(textIdx + 1) % LATIN_READING_TEXTS.length].id)}
                    title="Sonraki parça"
                  >
                    <IconChevronRight size={14} />
                  </button>
                </div>

                <div style={{ minWidth: 0, display: 'flex', alignItems: 'baseline', gap: 8, overflow: 'hidden' }}>
                  <span className={`pill-tag ${text.examPeriod === 'vize' ? 'pill-exam' : 'pill-purple'}`} style={{ fontSize: 10.5, padding: '2px 7px' }}>
                    {text.examPeriod === 'vize' ? `★ Vize D${text.lesson}` : `◆ Final D${text.lesson}`}
                  </span>
                  <span className="greek" style={{ fontSize: '1.18rem', whiteSpace: 'nowrap' }}>
                    {text.greekTitle}
                  </span>
                  <span style={{ fontSize: 12.5, color: 'var(--text-muted)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {text.sourceLabel}
                  </span>
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap', flexShrink: 0 }}>
                <button
                  type="button"
                  className="fun-btn subtle"
                  style={{ padding: '5px 7px' }}
                  onClick={() => setSentIdx((i) => Math.max(0, i - 1))}
                  disabled={sentIdx === 0}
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
                        onClick={() => setSentIdx(i)}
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
                  type="button"
                  className="fun-btn subtle"
                  style={{ padding: '5px 7px' }}
                  onClick={() => setSentIdx((i) => Math.min(text.sentences.length - 1, i + 1))}
                  disabled={sentIdx >= text.sentences.length - 1}
                >
                  <IconChevronRight size={14} />
                </button>

                <button
                  type="button"
                  className={`fun-btn ${isDone ? 'good' : 'subtle'}`}
                  style={{ padding: '5px 10px', fontSize: 12 }}
                  onClick={() => {
                    onToggleSentenceDone(sent.id);
                    if (!isDone) onCelebrate();
                  }}
                >
                  <IconCheck size={13} /> {isDone ? 'Çevrildi' : 'Çevirdim'}
                </button>
              </div>
            </div>

            {/* LENS & MOD ÇUBUĞU (SEG-DOCK) */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
              <div className="seg-dock">
                {LENSES.map((l) => {
                  const Icon = l.Icon;
                  const on = mode === 'xray' && lens === l.id;
                  return (
                    <button
                      key={l.id}
                      type="button"
                      className={`seg-btn ${on ? 'active' : ''}`}
                      onClick={() => {
                        setMode('xray');
                        setLens(l.id);
                      }}
                    >
                      <Icon size={13} />
                      <span>{l.label}</span>
                    </button>
                  );
                })}
                <button
                  type="button"
                  className={`seg-btn ${mode === 'decode' ? 'active-teal' : ''}`}
                  onClick={() => setMode('decode')}
                >
                  <IconPen size={13} />
                  <span>Çözümle</span>
                </button>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                  {doneInText}/{text.sentences.length} cümle
                </span>
                {mode === 'xray' && (
                  <button
                    type="button"
                    className={`fun-btn subtle ${showTr ? 'gold-solid' : ''}`}
                    style={{ padding: '4px 10px', fontSize: 12 }}
                    onClick={() => setShowTr((v) => !v)}
                  >
                    <IconEye size={13} /> {showTr ? 'Çeviriyi Gizle' : 'Çeviriyi Göster'}
                  </button>
                )}
              </div>
            </div>
          </div>

          <div className="panel-scroll">
            {mode === 'xray' ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {lens === 'anim' && (
                  <div
                    className="view-enter"
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      gap: 10,
                      flexWrap: 'wrap',
                      padding: '10px 14px',
                      borderRadius: 14,
                      background: 'rgba(192, 132, 252, 0.08)',
                      border: '1px solid rgba(192, 132, 252, 0.35)',
                    }}
                  >
                    <div>
                      <div style={{ fontWeight: 900, fontSize: 13.5, color: ANIM_STEP_DESC[animStep].color }}>
                        {ANIM_STEP_DESC[animStep].title}
                      </div>
                      <div style={{ fontSize: 12.5, color: 'var(--text-body)' }}>
                        {ANIM_STEP_DESC[animStep].text.replace('Antik Yunanca', 'Latince')}
                      </div>
                    </div>
                    <div style={{ display: 'flex', gap: 5 }}>
                      {[1, 2, 3, 4, 5].map((st) => (
                        <button
                          key={st}
                          type="button"
                          className={`fun-btn subtle ${animStep === st ? 'active' : ''}`}
                          style={{ padding: '4px 10px', fontSize: 12 }}
                          onClick={() => setAnimStep(st)}
                        >
                          {st}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                <SentenceXRay
                  analysis={analysis}
                  lens={lens}
                  animStep={animStep}
                  selectedIdx={selectedIdx}
                  hoveredIdx={hoveredIdx}
                  onSelectToken={setSelectedIdx}
                  onHoverToken={setHoveredIdx}
                />

                {/* MINERVA KELİME ANALİZ KARTI */}
                <div className="inspector-card" style={{ marginBottom: 0 }}>
                  {activeTok ? (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                        <span className="greek" style={{ fontSize: 20, color: '#fff' }}>
                          {activeTok.clean}
                        </span>
                        <span
                          className="pill-tag"
                          style={{
                            borderColor: ROLE_META[activeTok.role].color,
                            color: ROLE_META[activeTok.role].color,
                          }}
                        >
                          {activeTok.roleLabel}
                        </span>
                        <span style={{ color: '#6ee7b7', fontWeight: 900, fontSize: 15 }}>
                          {activeTok.meaningTr}
                        </span>
                        <span style={{ color: 'var(--text-muted)', fontSize: 12.5 }}>
                          Sözlük: <strong className="greek" style={{ color: '#e9d5ff' }}>{activeTok.lemma}</strong>
                        </span>
                        {activeTok.caseInfo && (
                          <span className="pill-tag pill-cyan" style={{ fontSize: 11 }}>
                            {activeTok.caseInfo}
                          </span>
                        )}
                      </div>

                      {activeTok.note && (
                        <div style={{ fontSize: 13, color: '#99f6e4' }}>
                          <IconSpark size={12} /> <strong>Minerva:</strong> {activeTok.note}
                        </div>
                      )}

                      {activeLinks.length > 0 && (
                        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 2 }}>
                          {activeLinks.map((lk) => (
                            <span
                              key={lk.id}
                              className="pill-tag"
                              style={{ borderColor: lk.color, color: lk.color, fontSize: 11.5 }}
                            >
                              {analysis.tokens[lk.from].clean} → {analysis.tokens[lk.to].clean} ({lk.detail})
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
                      <div style={{ color: '#e9d5ff', fontWeight: 800, fontSize: 13.5 }}>
                        <IconSpark size={13} /> Herhangi bir Latince kelimenin üzerine gel veya tıkla — hâli, çekimi ve sözdizimi bağları parlasın.
                      </div>
                      {sent.structureNote && (
                        <div style={{ fontSize: 13, color: '#5eead4' }}>
                          <strong>Minerva İpucu:</strong> {sent.structureNote}
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {showTr && (
                  <div
                    className="view-enter"
                    style={{
                      padding: '13px 16px',
                      borderRadius: 15,
                      background: 'rgba(52, 211, 153, 0.08)',
                      border: '1px solid rgba(52, 211, 153, 0.35)',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 4,
                    }}
                  >
                    <div style={{ color: '#6ee7b7', fontWeight: 900, fontSize: 14.5 }}>
                      “{sent.naturalTr}”
                    </div>
                    <div style={{ color: 'var(--text-muted)', fontSize: 12.5 }}>
                      Kelime kelime akış: {sent.literalTr}
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <SentenceDecode
                analysis={analysis}
                struggledIds={struggledIds}
                onToggleStruggled={onToggleStruggled}
                onCelebrate={onCelebrate}
                onGlitch={onGlitch}
                onMarkSentenceDone={() => {
                  if (!isDone) onToggleSentenceDone(sent.id);
                }}
                assistantName="Minerva"
                langLabel="Latince"
              />
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
