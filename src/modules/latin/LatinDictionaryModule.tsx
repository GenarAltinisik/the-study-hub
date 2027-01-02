import React, { useMemo, useState } from 'react';
import {
  LATIN_DICTIONARY,
  LATIN_FINAL_NEW_WORDS,
  LATIN_POS_LABELS,
  LATIN_VIZE_WORDS,
} from '../../data/latin/dictionary';
import { shuffleArray } from '../../data/prosodyGenerator';
import { IconBook, IconCheck, IconChevronLeft, IconChevronRight, IconSearch, IconShuffle, IconSpark } from '../../components/Icons';

interface Props {
  masteredIds: string[];
  struggledIds: string[];
  onToggleMastered: (id: string) => void;
  onToggleStruggled: (id: string) => void;
  onCelebrate: () => void;
}

type PeriodTab = 'all' | 'vize' | 'final' | 'struggled' | 'mastered';
type GroupFilter = 'all' | 'isim1' | 'isim2' | 'isim3' | 'fiil' | 'sifat' | 'other';

export const LatinDictionaryModule: React.FC<Props> = ({
  masteredIds,
  struggledIds,
  onToggleMastered,
  onToggleStruggled,
  onCelebrate,
}) => {
  const [period, setPeriod] = useState<PeriodTab>('all');
  const [groupF, setGroupF] = useState<GroupFilter>('all');
  const [lessonF, setLessonF] = useState<number>(0);
  const [query, setQuery] = useState('');
  const [viewMode, setViewMode] = useState<'list' | 'flash'>('list');

  // Flashcard state
  const [fcSeed, setFcSeed] = useState(0);
  const [fcIdx, setFcIdx] = useState(0);
  const [fcFlipped, setFcFlipped] = useState(false);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return LATIN_DICTIONARY.filter((w) => {
      if (period === 'vize' && w.examPeriod !== 'vize') return false;
      if (period === 'final' && w.examPeriod !== 'final') return false;
      if (period === 'struggled' && !struggledIds.includes(w.id)) return false;
      if (period === 'mastered' && !masteredIds.includes(w.id)) return false;

      if (groupF === 'isim1' && w.group !== '1. Grup İsim (-ae)') return false;
      if (groupF === 'isim2' && w.group !== '2. Grup İsim (-i)') return false;
      if (groupF === 'isim3' && w.group !== '3. Grup İsim (-is)') return false;
      if (groupF === 'fiil' && w.pos !== 'fiil') return false;
      if (groupF === 'sifat' && w.pos !== 'sifat' && w.pos !== 'zamir') return false;
      if (groupF === 'other' && !['zarf', 'edat', 'baglac', 'unlem'].includes(w.pos)) return false;

      if (lessonF > 0 && !w.lessons.includes(lessonF)) return false;

      if (!q) return true;
      return (
        w.searchLatin.includes(q) ||
        w.latin.toLowerCase().includes(q) ||
        w.meaningTr.toLowerCase().includes(q) ||
        w.group.toLowerCase().includes(q)
      );
    });
  }, [period, groupF, lessonF, query, masteredIds, struggledIds]);

  const flashDeck = useMemo(() => shuffleArray(filtered), [filtered, fcSeed]);
  const currentCard = flashDeck[fcIdx % Math.max(1, flashDeck.length)];

  const vizeMastered = LATIN_VIZE_WORDS.filter((w) => masteredIds.includes(w.id)).length;
  const finalMastered = LATIN_FINAL_NEW_WORDS.filter((w) => masteredIds.includes(w.id)).length;

  return (
    <section className="glass-panel view-enter">
      <div className="panel-topbar" style={{ gap: 10 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>
            <span className="pill-tag pill-cyan">
              <IconBook size={13} /> LATİNCE SÖZLÜK
            </span>
            {(
              [
                ['all', `Tümü (${LATIN_DICTIONARY.length})`],
                ['vize', `★ Vize · D1–6 (${LATIN_VIZE_WORDS.length})`],
                ['final', `◆ Final Yeni · D9–14 (${LATIN_FINAL_NEW_WORDS.length})`],
                ['struggled', `Zorlandıklarım (${struggledIds.length})`],
                ['mastered', `Öğrendiklerim (${masteredIds.length})`],
              ] as [PeriodTab, string][]
            ).map(([pid, lbl]) => (
              <button
                key={pid}
                type="button"
                className={`fun-btn subtle ${period === pid ? (pid === 'vize' ? 'good' : 'active') : ''}`}
                onClick={() => {
                  setPeriod(pid);
                  setFcIdx(0);
                  setFcFlipped(false);
                }}
              >
                {lbl}
              </button>
            ))}
          </div>

          <div className="seg-dock">
            <button
              type="button"
              className={`seg-btn ${viewMode === 'list' ? 'active' : ''}`}
              onClick={() => setViewMode('list')}
            >
              Liste
            </button>
            <button
              type="button"
              className={`seg-btn ${viewMode === 'flash' ? 'active-teal' : ''}`}
              onClick={() => {
                setViewMode('flash');
                setFcIdx(0);
                setFcFlipped(false);
              }}
            >
              Flashcard
            </button>
          </div>
        </div>

        {/* ARAMA & GRUP FİLTRELERİ */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>
            <div style={{ position: 'relative', width: 220 }}>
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
                placeholder="Latince veya Türkçe ara..."
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setFcIdx(0);
                }}
              />
            </div>

            {(
              [
                ['all', 'Tüm Türler'],
                ['isim1', '1. Gr. İsim'],
                ['isim2', '2. Gr. İsim'],
                ['isim3', '3. Gr. İsim'],
                ['fiil', 'Fiiller'],
                ['sifat', 'Sıfat & Zamir'],
                ['other', 'Edat/Zarf/Bağlaç'],
              ] as [GroupFilter, string][]
            ).map(([gid, glbl]) => (
              <button
                key={gid}
                type="button"
                className={`fun-btn subtle ${groupF === gid ? 'active' : ''}`}
                style={{ padding: '4px 9px', fontSize: 12 }}
                onClick={() => {
                  setGroupF(gid);
                  setFcIdx(0);
                }}
              >
                {glbl}
              </button>
            ))}

            <select
              aria-label="Ders filtresi"
              value={lessonF}
              onChange={(e) => {
                setLessonF(Number(e.target.value));
                setFcIdx(0);
              }}
              style={{
                background: 'rgba(255,255,255,0.05)',
                color: '#e4e4e7',
                border: '1px solid var(--border-soft)',
                borderRadius: 10,
                padding: '5px 9px',
                fontSize: 12,
                fontWeight: 800,
                fontFamily: 'var(--font-ui)',
                cursor: 'pointer',
              }}
            >
              <option value={0} style={{ background: '#14141c' }}>Tüm Dersler</option>
              {[1, 2, 3, 4, 5, 6, 9, 10, 11, 12, 13, 14].map((d) => (
                <option key={d} value={d} style={{ background: '#14141c' }}>
                  Ders {d} ({d <= 6 ? 'Vize' : 'Final'})
                </option>
              ))}
            </select>
          </div>

          <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
            <span className="pill-tag pill-exam" style={{ fontSize: 11 }}>
              Vize: {vizeMastered}/{LATIN_VIZE_WORDS.length}
            </span>
            <span className="pill-tag pill-purple" style={{ fontSize: 11 }}>
              Final: {finalMastered}/{LATIN_FINAL_NEW_WORDS.length}
            </span>
          </div>
        </div>
      </div>

      <div className="panel-scroll">
        {viewMode === 'list' ? (
          filtered.length === 0 ? (
            <div style={{ textAlign: 'center', padding: 40, color: 'var(--text-muted)' }}>
              Bu filtreye uyan Latince sözcük bulunamadı.
            </div>
          ) : (
            <div className="dict-grid">
              {filtered.map((w) => {
                const mastered = masteredIds.includes(w.id);
                const struggled = struggledIds.includes(w.id);
                return (
                  <div
                    key={w.id}
                    className={`dict-card ${mastered ? 'mastered' : ''}`}
                    style={{
                      borderColor: mastered
                        ? 'rgba(52, 211, 153, 0.5)'
                        : struggled
                        ? 'rgba(251, 113, 133, 0.45)'
                        : undefined,
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
                      <div>
                        <div className="greek" style={{ fontSize: '1.18rem', color: '#fff' }}>
                          {w.latin}
                        </div>
                        <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap', marginTop: 4 }}>
                          <span
                            className={`pill-tag ${w.examPeriod === 'vize' ? 'pill-exam' : 'pill-purple'}`}
                            style={{ fontSize: 10, padding: '1px 6px' }}
                          >
                            {w.examPeriod === 'vize' ? `★ Vize · D${w.firstLesson}` : `◆ Final · D${w.firstLesson}`}
                          </span>
                          <span className="pill-tag" style={{ fontSize: 10, padding: '1px 6px' }}>
                            {w.group || LATIN_POS_LABELS[w.pos] || w.pos}
                          </span>
                        </div>
                      </div>

                      <div style={{ display: 'flex', gap: 4 }}>
                        <button
                          type="button"
                          className={`fun-btn subtle ${mastered ? 'good' : ''}`}
                          style={{ padding: '3px 7px', fontSize: 11 }}
                          onClick={() => {
                            onToggleMastered(w.id);
                            if (!mastered) onCelebrate();
                          }}
                          title="Öğrendim olarak işaretle"
                        >
                          <IconCheck size={12} />
                        </button>
                        <button
                          type="button"
                          className={`fun-btn subtle ${struggled ? 'active' : ''}`}
                          style={{ padding: '3px 7px', fontSize: 11 }}
                          onClick={() => onToggleStruggled(w.id)}
                          title="Zorlandıklarıma ekle"
                        >
                          !
                        </button>
                      </div>
                    </div>

                    <div style={{ marginTop: 8, fontSize: 13.5, color: 'var(--text-body)', fontWeight: 700 }}>
                      {w.meaningTr}
                    </div>
                  </div>
                );
              })}
            </div>
          )
        ) : flashDeck.length === 0 ? (
          <div style={{ textAlign: 'center', padding: 40, color: 'var(--text-muted)' }}>
            Flashcard için bu filtrede kelime yok.
          </div>
        ) : (
          <div style={{ maxWidth: 640, margin: '12px auto', display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span className="pill-tag">
                Kart {(fcIdx % flashDeck.length) + 1} / {flashDeck.length}
              </span>
              <button
                type="button"
                className="fun-btn subtle"
                onClick={() => {
                  setFcSeed((n) => n + 1);
                  setFcIdx(0);
                  setFcFlipped(false);
                }}
              >
                <IconShuffle size={13} /> Karıştır
              </button>
            </div>

            <div
              className="prosody-stage"
              style={{
                minHeight: 240,
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'center',
                alignItems: 'center',
                cursor: 'pointer',
                textAlign: 'center',
                gap: 10,
              }}
              onClick={() => setFcFlipped((v) => !v)}
            >
              <div style={{ display: 'flex', gap: 6 }}>
                <span className={`pill-tag ${currentCard.examPeriod === 'vize' ? 'pill-exam' : 'pill-purple'}`}>
                  {currentCard.examPeriod === 'vize' ? `★ Vize · Ders ${currentCard.firstLesson}` : `◆ Final · Ders ${currentCard.firstLesson}`}
                </span>
                <span className="pill-tag">{currentCard.group}</span>
              </div>

              <div className="greek" style={{ fontSize: '2.1rem', color: '#fff', marginTop: 6 }}>
                {currentCard.latin}
              </div>

              {fcFlipped ? (
                <div className="view-enter" style={{ marginTop: 10 }}>
                  <div style={{ fontSize: 19, fontWeight: 900, color: '#6ee7b7' }}>
                    {currentCard.meaningTr}
                  </div>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 6 }}>
                    <IconSpark size={12} /> Minerva: Ders {currentCard.lessons.join(', ')}
                  </div>
                </div>
              ) : (
                <div style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: 10 }}>
                  Anlamını görmek için karta tıkla
                </div>
              )}
            </div>

            <div style={{ display: 'flex', justifyContent: 'center', gap: 8, flexWrap: 'wrap' }}>
              <button
                type="button"
                className="fun-btn subtle"
                onClick={() => {
                  setFcIdx((i) => (i - 1 + flashDeck.length) % flashDeck.length);
                  setFcFlipped(false);
                }}
              >
                <IconChevronLeft size={14} /> Önceki
              </button>
              <button
                type="button"
                className="fun-btn good"
                onClick={() => {
                  if (!masteredIds.includes(currentCard.id)) {
                    onToggleMastered(currentCard.id);
                    onCelebrate();
                  }
                  setFcIdx((i) => (i + 1) % flashDeck.length);
                  setFcFlipped(false);
                }}
              >
                <IconCheck size={14} /> Biliyorum
              </button>
              <button
                type="button"
                className="fun-btn active"
                onClick={() => {
                  if (!struggledIds.includes(currentCard.id)) onToggleStruggled(currentCard.id);
                  setFcIdx((i) => (i + 1) % flashDeck.length);
                  setFcFlipped(false);
                }}
              >
                Tekrar Çalış
              </button>
              <button
                type="button"
                className="fun-btn subtle"
                onClick={() => {
                  setFcIdx((i) => (i + 1) % flashDeck.length);
                  setFcFlipped(false);
                }}
              >
                Sonraki <IconChevronRight size={14} />
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
