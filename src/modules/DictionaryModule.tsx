import React, { useEffect, useMemo, useState } from 'react';
import {
  DICTIONARY,
  EXAM_WORDS,
  GREEK_ALPHABET,
  ORANGE_EXEMPT_WORDS,
  POS_LABELS,
  normalizeSearch,
} from '../data/dictionary';
import type { DictEntry, WordPOS } from '../data/types';
import { IconCards, IconSearch, IconSliders } from '../components/Icons';

type CategoryId = 'final_exam' | 'orange_exempt' | 'metin' | 'ders_notu' | 'all' | 'struggled';

interface Props {
  masteredIds: string[];
  struggledIds: string[];
  onToggleMastered: (id: string) => void;
  onToggleStruggled: (id: string) => void;
  onCelebrate: () => void;
}

const SOURCE_LABELS: Record<string, string> = {
  pdf_s47: 'Sözlük s.47',
  pdf_s14: 'Sözlük s.14',
  ders_notu: 'Ders Notları',
  metin: 'Metinler',
};

export const DictionaryModule: React.FC<Props> = ({
  masteredIds,
  struggledIds,
  onToggleMastered,
  onToggleStruggled,
  onCelebrate,
}) => {
  const [category, setCategory] = useState<CategoryId>('final_exam');
  const [query, setQuery] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [letter, setLetter] = useState('');
  const [lesson, setLesson] = useState(0);
  const [pos, setPos] = useState<WordPOS | 'all'>('all');
  const [selectedId, setSelectedId] = useState<string>(EXAM_WORDS[0]?.id || DICTIONARY[0]?.id);

  // Flashcard state
  const [cardMode, setCardMode] = useState(false);
  const [cardIdx, setCardIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [cardDir, setCardDir] = useState<'gr2tr' | 'tr2gr'>('gr2tr');

  const counts = useMemo(
    () => ({
      final_exam: EXAM_WORDS.length,
      orange_exempt: ORANGE_EXEMPT_WORDS.length,
      metin: DICTIONARY.filter((d) => d.sources.includes('metin')).length,
      ders_notu: DICTIONARY.filter((d) => d.sources.includes('ders_notu')).length,
      all: DICTIONARY.length,
      struggled: struggledIds.length,
    }),
    [struggledIds.length]
  );

  const filtered = useMemo(() => {
    const q = normalizeSearch(query);
    return DICTIONARY.filter((d) => {
      // Turuncu kelimeler KESİNLİKLE Final kategorisine girmez!
      if (category === 'final_exam' && !d.inFinalExam) return false;
      if (category === 'orange_exempt' && d.pdfColor !== 'orange') return false;
      if (category === 'metin' && !d.sources.includes('metin')) return false;
      if (category === 'ders_notu' && !d.sources.includes('ders_notu')) return false;
      if (category === 'struggled' && !struggledIds.includes(d.id)) return false;

      if (letter && d.letter !== letter) return false;
      if (lesson && !d.lessons.includes(lesson)) return false;
      if (pos !== 'all' && d.pos !== pos) return false;

      if (q) {
        const hay =
          d.searchGreek +
          ' ' +
          normalizeSearch(d.translit) +
          ' ' +
          normalizeSearch(d.meaningTr) +
          ' ' +
          normalizeSearch(d.orangeNoteTr || '') +
          ' ' +
          normalizeSearch(d.etymology || '');
        return hay.includes(q);
      }
      return true;
    });
  }, [category, query, letter, lesson, pos, struggledIds]);

  const selected: DictEntry | undefined = useMemo(
    () => filtered.find((d) => d.id === selectedId) || filtered[0],
    [filtered, selectedId]
  );

  const examMastered = useMemo(
    () => EXAM_WORDS.filter((w) => masteredIds.includes(w.id)).length,
    [masteredIds]
  );
  const examPct = Math.round((examMastered / Math.max(1, EXAM_WORDS.length)) * 100);
  const hasSubFilter = Boolean(letter || lesson !== 0 || pos !== 'all');

  useEffect(() => {
    if (!cardMode || filtered.length === 0) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.code === 'Space') {
        e.preventDefault();
        setFlipped((f) => !f);
      } else if (e.key === 'ArrowRight') {
        setFlipped(false);
        setCardIdx((i) => (i + 1) % filtered.length);
      } else if (e.key === 'ArrowLeft') {
        setFlipped(false);
        setCardIdx((i) => (i - 1 + filtered.length) % filtered.length);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [cardMode, filtered.length]);

  const activeCard = filtered[cardIdx % Math.max(1, filtered.length)];

  return (
    <section className="glass-panel view-enter">
      {/* TOP BAR */}
      <div className="panel-topbar">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
          {/* KATEGORİ BUTONLARI */}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 7 }}>
            {(
              [
                ['final_exam', `★ Final (${counts.final_exam})`, 'exam'],
                ['orange_exempt', `● Turuncu · Sınav Dışı (${counts.orange_exempt})`, 'orange'],
                ['metin', `Metinler (${counts.metin})`, ''],
                ['ders_notu', `Ders Notları (${counts.ders_notu})`, ''],
                ['all', `Tümü (${counts.all})`, ''],
                ['struggled', `Zorlandıklarım (${counts.struggled})`, ''],
              ] as [CategoryId, string, string][]
            ).map(([id, label, cls]) => {
              const active = category === id;
              return (
                <button
                  key={id}
                  className={`fun-btn ${cls} ${active ? 'active' : 'subtle'}`}
                  style={{ fontSize: 13 }}
                  onClick={() => {
                    setCategory(id);
                    setCardIdx(0);
                    setFlipped(false);
                  }}
                >
                  {label}
                </button>
              );
            })}
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{ width: 96 }}>
              <div className="progress-track">
                <div className="progress-fill" style={{ width: `${examPct}%` }} />
              </div>
            </div>
            <span style={{ fontSize: 13, color: 'var(--col-exam)', fontWeight: 900 }}>
              Final {examMastered}/{EXAM_WORDS.length}
            </span>
          </div>
        </div>

        {/* ARAMA + FİLTRE + KART ÇALIŞ */}
        <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
          <div style={{ flex: '1 1 280px', position: 'relative' }}>
            <span style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)', display: 'flex', pointerEvents: 'none' }}>
              <IconSearch size={15} />
            </span>
            <input
              className="fun-input"
              style={{ paddingLeft: 36 }}
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setCardIdx(0);
              }}
              placeholder="Yunanca (αγρος), Latin (doulos) veya Türkçe (tarla) ara..."
            />
            {query && (
              <button
                type="button"
                className="fun-btn subtle"
                style={{ position: 'absolute', right: 6, top: 5, padding: '2px 8px' }}
                onClick={() => setQuery('')}
              >
                ×
              </button>
            )}
          </div>

          <button
            className={`fun-btn ${showFilters || hasSubFilter ? 'active' : 'subtle'}`}
            onClick={() => setShowFilters((v) => !v)}
          >
            <IconSliders size={14} />
            <span>Filtrele{hasSubFilter ? ' •' : ''}</span>
          </button>

          <button
            className={`fun-btn ${cardMode ? 'gold-solid' : 'active'}`}
            onClick={() => {
              setCardMode((v) => !v);
              setCardIdx(0);
              setFlipped(false);
            }}
          >
            <IconCards size={14} />
            <span>{cardMode ? 'Listeye Dön' : 'Kart Çalış'}</span>
          </button>
        </div>

        {showFilters && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8, paddingTop: 4 }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, alignItems: 'center', fontSize: 12.5 }}>
              <span style={{ color: 'var(--text-muted)' }}>Ders:</span>
              {[0, 1, 2, 3, 4, 5].map((l) => (
                <button
                  key={l}
                  className={`fun-btn subtle ${lesson === l ? 'active' : ''}`}
                  onClick={() => {
                    setLesson(l);
                    setCardIdx(0);
                  }}
                >
                  {l === 0 ? 'Tümü' : `Ders ${l}`}
                </button>
              ))}
              <span style={{ color: 'var(--text-muted)', marginLeft: 8 }}>Tür:</span>
              {(['all', 'fiil', 'isim', 'sifat', 'zarf', 'edat', 'baglac'] as (WordPOS | 'all')[]).map((p) => (
                <button
                  key={p}
                  className={`fun-btn subtle ${pos === p ? 'active' : ''}`}
                  onClick={() => {
                    setPos(p);
                    setCardIdx(0);
                  }}
                >
                  {p === 'all' ? 'Tümü' : POS_LABELS[p]}
                </button>
              ))}
              {hasSubFilter && (
                <button
                  className="fun-btn warn"
                  style={{ fontSize: 12, padding: '4px 10px' }}
                  onClick={() => {
                    setLetter('');
                    setLesson(0);
                    setPos('all');
                  }}
                >
                  Sıfırla
                </button>
              )}
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
              <button
                className={`fun-btn subtle ${letter === '' ? 'active' : ''}`}
                style={{ fontSize: 12, padding: '3px 9px' }}
                onClick={() => setLetter('')}
              >
                Tümü
              </button>
              {GREEK_ALPHABET.map((ch) => (
                <button
                  key={ch}
                  className={`fun-btn subtle greek ${letter === ch ? 'active' : ''}`}
                  style={{ minWidth: 30, padding: '3px 6px', fontSize: 14 }}
                  onClick={() => {
                    setLetter(letter === ch ? '' : ch);
                    setCardIdx(0);
                  }}
                >
                  {ch}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* BODY */}
      {cardMode ? (
        <div
          style={{
            flex: 1,
            overflowY: 'auto',
            padding: 24,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 18,
          }}
        >
          {!activeCard ? (
            <div style={{ textAlign: 'center', color: 'var(--text-muted)' }}>
              Bu kategoride kart yok.{' '}
              <button className="fun-btn good" onClick={() => setCategory('final_exam')}>
                ★ Final Kelimelerine Geç
              </button>
            </div>
          ) : (
            <>
              <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
                <span className="pill-tag pill-cyan">
                  Kart {(cardIdx % filtered.length) + 1} / {filtered.length}
                </span>
                <button
                  className={`fun-btn subtle ${cardDir === 'gr2tr' ? 'active' : ''}`}
                  onClick={() => {
                    setCardDir('gr2tr');
                    setFlipped(false);
                  }}
                >
                  Yunanca → Türkçe
                </button>
                <button
                  className={`fun-btn subtle ${cardDir === 'tr2gr' ? 'active' : ''}`}
                  onClick={() => {
                    setCardDir('tr2gr');
                    setFlipped(false);
                  }}
                >
                  Türkçe → Yunanca
                </button>
              </div>

              <div
                className="flashcard-stage"
                style={{
                  borderColor: activeCard.inFinalExam ? 'var(--col-exam)' : 'var(--col-orange)',
                }}
                onClick={() => setFlipped((f) => !f)}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span className={`pill-tag ${activeCard.inFinalExam ? 'pill-exam' : 'pill-orange'}`}>
                    {activeCard.inFinalExam ? '★ Final Kapsamında' : '● Turuncu · Sınav Dışı'}
                  </span>
                  <span className="pill-tag">{POS_LABELS[activeCard.pos]}</span>
                </div>

                <div style={{ padding: '16px 0' }}>
                  {cardDir === 'gr2tr' ? (
                    <>
                      <div className="greek-hero" style={{ fontSize: '2.35rem' }}>
                        {activeCard.greek}
                      </div>
                      <div style={{ color: 'var(--text-muted)', fontSize: 14, marginTop: 4 }}>
                        {activeCard.translit}
                      </div>
                    </>
                  ) : (
                    <div style={{ fontSize: 21, fontWeight: 900, color: '#fff' }}>{activeCard.meaningTr}</div>
                  )}

                  {flipped ? (
                    <div
                      style={{
                        marginTop: 18,
                        paddingTop: 16,
                        borderTop: '2px dashed var(--border-soft)',
                      }}
                    >
                      <div
                        className={cardDir === 'tr2gr' ? 'greek-hero' : ''}
                        style={{ color: '#5eead4', fontSize: cardDir === 'tr2gr' ? '2rem' : 19, fontWeight: 900 }}
                      >
                        {cardDir === 'gr2tr' ? activeCard.meaningTr : activeCard.greek}
                      </div>
                      {activeCard.orangeNoteTr && (
                        <div style={{ marginTop: 8, fontSize: 13, color: '#fdba74' }}>
                          ● Turuncu Not (sınav dışı): {activeCard.orangeNoteTr}
                        </div>
                      )}
                      {activeCard.etymology && (
                        <div style={{ marginTop: 6, fontSize: 13, color: '#d8b4fe' }}>
                          ✦ Athena: {activeCard.etymology}
                        </div>
                      )}
                    </div>
                  ) : (
                    <div style={{ marginTop: 20, fontSize: 13, color: 'var(--text-muted)' }}>
                      Cevabı çevirmek için karta tıkla veya Boşluk tuşuna bas!
                    </div>
                  )}
                </div>

                <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                  Ders {activeCard.lessons.join(', ')}
                </div>
              </div>

              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', justifyContent: 'center' }}>
                <button
                  className="fun-btn"
                  onClick={() => {
                    setFlipped(false);
                    setCardIdx((i) => (i - 1 + filtered.length) % filtered.length);
                  }}
                >
                  ← Önceki
                </button>
                <button
                  className="fun-btn warn"
                  onClick={() => {
                    if (!struggledIds.includes(activeCard.id)) onToggleStruggled(activeCard.id);
                    setFlipped(false);
                    setCardIdx((i) => (i + 1) % filtered.length);
                  }}
                >
                  ! Zorlandım
                </button>
                <button
                  className="fun-btn good"
                  onClick={() => {
                    if (!masteredIds.includes(activeCard.id)) onToggleMastered(activeCard.id);
                    onCelebrate();
                    setFlipped(false);
                    setCardIdx((i) => (i + 1) % filtered.length);
                  }}
                >
                  ✓ Biliyorum!
                </button>
                <button
                  className="fun-btn"
                  onClick={() => {
                    setFlipped(false);
                    setCardIdx((i) => (i + 1) % filtered.length);
                  }}
                >
                  Sonraki →
                </button>
              </div>
            </>
          )}
        </div>
      ) : (
        <div className="dict-grid">
          {/* SOL LİSTE */}
          <div className="dict-list">
            {category === 'final_exam' && (
              <div
                style={{
                  padding: '8px 12px',
                  borderRadius: 12,
                  background: 'rgba(52, 211, 153, 0.12)',
                  color: '#6ee7b7',
                  fontSize: 12.5,
                  marginBottom: 4,
                }}
              >
                ★ Athena ▸ Yalnızca finalde sorumlu olduğun siyah PDF kelimeleri ({EXAM_WORDS.length}) · Turuncular tamamen hariç!
              </div>
            )}
            {category === 'orange_exempt' && (
              <div
                style={{
                  padding: '8px 12px',
                  borderRadius: 12,
                  background: 'rgba(251, 146, 60, 0.14)',
                  color: '#fdba74',
                  fontSize: 12.5,
                  marginBottom: 4,
                }}
              >
                ● Athena ▸ Sözlük PDF’inde turuncu yazılan kelimeler sınavda çıkmaz — metin çevirirken elinin altında dursun diye burada!
              </div>
            )}

            {filtered.length === 0 ? (
              <div style={{ padding: 28, textAlign: 'center', color: 'var(--text-muted)' }}>
                Eşleşen kelime bulunamadı.
              </div>
            ) : (
              filtered.map((entry) => {
                const isSel = selected?.id === entry.id;
                const isOrange = entry.pdfColor === 'orange';
                const isMastered = masteredIds.includes(entry.id);
                const isStruggled = struggledIds.includes(entry.id);
                return (
                  <div
                    key={entry.id}
                    className={`dict-card-row ${isSel ? 'selected' : ''} ${isOrange ? 'orange-row' : ''}`}
                    onClick={() => setSelectedId(entry.id)}
                  >
                    <div style={{ display: 'flex', alignItems: 'baseline', gap: 10, minWidth: 0 }}>
                      <span
                        className="greek"
                        style={{
                          fontSize: '1.22rem',
                          color: isOrange ? '#fdba74' : '#fff',
                          whiteSpace: 'nowrap',
                        }}
                      >
                        {entry.greek}
                      </span>
                      <span
                        style={{
                          color: 'var(--text-muted)',
                          fontSize: 13.5,
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          whiteSpace: 'nowrap',
                        }}
                      >
                        {entry.meaningTr}
                      </span>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexShrink: 0 }}>
                      {isMastered && <span style={{ color: '#34d399', fontWeight: 900 }}>✓</span>}
                      {isStruggled && <span style={{ color: '#fb7185', fontWeight: 900 }}>!</span>}
                      {isOrange ? (
                        <span className="pill-tag pill-orange" style={{ fontSize: 10.5, padding: '2px 7px' }}>
                          Turuncu
                        </span>
                      ) : entry.orangeNoteTr ? (
                        <span className="pill-tag pill-gold" style={{ fontSize: 10.5, padding: '2px 7px' }} title="Siyah ana anlam + turuncu ek not">
                          ★ +Not
                        </span>
                      ) : entry.inFinalExam ? (
                        <span className="pill-tag pill-exam" style={{ fontSize: 10.5, padding: '2px 7px' }}>
                          ★ Final
                        </span>
                      ) : (
                        <span className="pill-tag" style={{ fontSize: 10.5, padding: '2px 7px' }}>
                          Ek
                        </span>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* SAĞ DETAY KARTI */}
          <div className="dict-detail">
            {!selected ? (
              <div style={{ color: 'var(--text-muted)' }}>Soldan bir kelime seç.</div>
            ) : (
              <>
                <div>
                  <div
                    className="greek-hero"
                    style={{
                      fontSize: '2.1rem',
                      color: selected.pdfColor === 'orange' ? '#fdba74' : '#fff',
                      lineHeight: 1.25,
                    }}
                  >
                    {selected.greek}
                  </div>
                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 8 }}>
                    <span className="pill-tag pill-cyan">{selected.translit}</span>
                    <span className="pill-tag">{POS_LABELS[selected.pos] || selected.pos}</span>
                    {selected.article && (
                      <span className="pill-tag pill-purple">
                        {selected.article === 'ὁ' ? 'Eril (ὁ)' : selected.article === 'ἡ' ? 'Dişil (ἡ)' : 'Nötr (τό)'}
                      </span>
                    )}
                    {selected.inFinalExam ? (
                      <span className="pill-tag pill-exam">★ Final Kapsamında (Siyah)</span>
                    ) : selected.pdfColor === 'orange' ? (
                      <span className="pill-tag pill-orange">● Sınav Dışı (Turuncu)</span>
                    ) : (
                      <span className="pill-tag">○ Ders / Metin Ek Kelimesi</span>
                    )}
                  </div>
                </div>

                <div
                  style={{
                    background: 'var(--bg-inset)',
                    border: '2px solid var(--border-soft)',
                    borderRadius: 16,
                    padding: '14px 16px',
                    color: '#fff',
                    fontSize: 16.5,
                    fontWeight: 800,
                  }}
                >
                  {selected.meaningTr}
                </div>

                {selected.orangeNoteTr && (
                  <div
                    style={{
                      background: 'rgba(251, 146, 60, 0.14)',
                      border: '2px solid rgba(251, 146, 60, 0.5)',
                      borderRadius: 14,
                      padding: '11px 14px',
                      color: '#fdba74',
                      fontSize: 13.5,
                    }}
                  >
                    <div style={{ fontSize: 11.5, fontWeight: 900, marginBottom: 3 }}>
                      ● PDF’TE TURUNCU YAZILAN EK KISIM (SINAV DIŞI)
                    </div>
                    {selected.orangeNoteTr}
                  </div>
                )}

                {selected.etymology && (
                  <div
                    style={{
                      background: 'rgba(192, 132, 252, 0.12)',
                      border: '2px solid rgba(192, 132, 252, 0.35)',
                      borderRadius: 14,
                      padding: '10px 14px',
                      color: '#e9d5ff',
                      fontSize: 13.5,
                    }}
                  >
                    <strong>✦ Athena Çağrışımı:</strong> {selected.etymology}
                  </div>
                )}

                <div style={{ fontSize: 12.5, color: 'var(--text-muted)', marginTop: 'auto', paddingTop: 10, borderTop: '1.5px dashed var(--border-soft)' }}>
                  Kaynak: {selected.sources.map((s) => SOURCE_LABELS[s] || s).join(' · ')} · Ders {selected.lessons.join(', ')}
                </div>

                <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                  <button
                    className={`fun-btn ${masteredIds.includes(selected.id) ? 'good' : ''}`}
                    onClick={() => {
                      const add = !masteredIds.includes(selected.id);
                      onToggleMastered(selected.id);
                      if (add) onCelebrate();
                    }}
                  >
                    {masteredIds.includes(selected.id) ? '✓ Öğrendiklerimde' : '+ Öğrendim'}
                  </button>
                  <button
                    className={`fun-btn ${struggledIds.includes(selected.id) ? 'warn' : ''}`}
                    onClick={() => onToggleStruggled(selected.id)}
                  >
                    {struggledIds.includes(selected.id) ? '! Zorlandıklarımda' : '! Zorlandım'}
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </section>
  );
};
