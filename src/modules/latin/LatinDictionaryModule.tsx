import React, { useEffect, useMemo, useState } from 'react';
import {
  LATIN_DICTIONARY,
  LATIN_FINAL_NEW_WORDS,
  LATIN_POS_LABELS,
  LATIN_VIZE_WORDS,
} from '../../data/latin/dictionary';
import type { LatinDictEntry } from '../../data/latin/types';
import type { WordPOS } from '../../data/types';
import { shuffleArray } from '../../data/prosodyGenerator';
import { IconCards, IconSearch, IconShuffle, IconSliders } from '../../components/Icons';

type CategoryId = 'vize' | 'final' | 'all' | 'struggled' | 'mastered';
type GroupFilter = 'all' | 'isim1' | 'isim2' | 'isim3' | 'fiil' | 'sifat' | 'other';

interface Props {
  masteredIds: string[];
  struggledIds: string[];
  onToggleMastered: (id: string) => void;
  onToggleStruggled: (id: string) => void;
  onCelebrate: () => void;
}

const LATIN_ALPHABET = Array.from(
  new Set(
    LATIN_DICTIONARY.map((d) => (d.letter || d.headword?.[0] || '').toUpperCase()).filter((ch) =>
      /^[A-Z]$/.test(ch)
    )
  )
).sort();

const LATIN_LESSONS = [0, 1, 2, 3, 4, 5, 6, 9, 10, 11, 12, 13, 14];

function normalizeLatinSearch(str: string): string {
  return str
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

function genderBadge(gender?: string | null): string | null {
  if (!gender) return null;
  const g = gender.toLowerCase().trim();
  if (g === 'm' || g === 'm.') return 'Masculinum (m.)';
  if (g === 'f' || g === 'f.') return 'Femininum (f.)';
  if (g === 'n' || g === 'n.') return 'Neutrum (n.)';
  if (g.includes('m') && g.includes('f')) return 'Commune (m./f.)';
  return gender;
}

function minervaHint(entry: LatinDictEntry): string {
  const grp = (entry.group || '').toLowerCase();
  if (grp.includes('1. grup isim')) {
    return '1. Grup (-a / -ae): Gen. sg. -ae ekiyle tanınır. Çoğu femininumdur; agricola, nauta, poēta gibi meslek adları masculinumdur.';
  }
  if (grp.includes('2. grup isim')) {
    return '2. Grup (-us / -er / -um → Gen. -ī): -us/-er çoğunlukla masculinum, -um daima neutrumdur (Nom. = Acc., çoğul -a).';
  }
  if (grp.includes('3. grup isim')) {
    return '3. Grup (Gen. sg. -is): Gerçek gövdeyi bulmak için Genetivus tekilden -is ekini at! Tüm çekim bu gövdeye eklenir.';
  }
  if (grp.includes('4. grup isim')) {
    return '4. Grup (Gen. sg. -ūs): Çoğunlukla masculinumdur (exercitus, currus); manus ve domus femininum istisnalarıdır.';
  }
  if (grp.includes('5. grup isim')) {
    return '5. Grup (Gen. sg. -eī): Çoğunlukla femininumdur (spes, res, fides); dies hem m. hem f. olabilir.';
  }
  if (entry.pos === 'fiil') {
    if (grp.includes('1.')) return '1. Çekim Fiili (-āre): Praesens gövdesi -ā ile biter (Impf. -ābam, Fut. -ābo).';
    if (grp.includes('2.')) return '2. Çekim Fiili (-ēre): Uzun -ē gövdeli (Impf. -ēbam, Fut. -ēbo).';
    if (grp.includes('3.')) return '3. Çekim Fiili (-ĕre): Kısa -e gövdeli! Futurum’da -bo DEĞİL, -am / -ēs / -et alır.';
    if (grp.includes('4.')) return '4. Çekim Fiili (-īre): -ī gövdeli; 3. çoğul Praesens -iunt, Futurum -iam / -iēs / -iet olur.';
    return 'Sözlükte fiiller daima 1. tekil Praesens + Infinitivus (-re) biçimiyle verilir; çekim grubunu mastar eki belirler.';
  }
  if (entry.pos === 'sifat') {
    return 'Adiectivum: Nitelediği isimle genus (cins), numerus (sayı) ve casus (hâl) bakımından birebir uyum sağlar.';
  }
  if (entry.pos === 'edat') {
    if (entry.latin.includes('acc') && entry.latin.includes('abl')) {
      return 'Praepositio (+ Acc. / Abl.): Hareket/yönelmede Accusativus, sabit konumda Ablativus yönetir.';
    }
    if (entry.latin.includes('abl')) {
      return 'Praepositio (+ Abl.): Peşinden gelen isim veya zamiri daima Casus Ablativus hâline sokar.';
    }
    if (entry.latin.includes('acc')) {
      return 'Praepositio (+ Acc.): Peşinden gelen isim veya zamiri daima Casus Accusativus hâline sokar.';
    }
    return 'Praepositio: Yönettiği hâle (Accusativus veya Ablativus) dikkat ederek cümlede bağ kur.';
  }
  if (entry.pos === 'zamir') {
    return 'Pronomen: Cümlede ismin yerini tutar; kişi, sayı ve hâl (casus) çekimini mutlaka birlikte izle.';
  }
  if (entry.pos === 'baglac') {
    return 'Coniunctio: İki öğeyi veya cümleciği bağlar; çekimsiz (indeclinabile) bir sözcüktür.';
  }
  if (entry.pos === 'zarf') {
    return 'Adverbium: Fiili, sıfatı veya başka bir zarfı niteler; çekim eki almaz.';
  }
  return `Sözlük girişi: Ders ${entry.lessons.join(', ')} kapsamında işlenen ${entry.examPeriod === 'vize' ? 'Vize' : 'Final'} sözcüğü.`;
}

export const LatinDictionaryModule: React.FC<Props> = ({
  masteredIds,
  struggledIds,
  onToggleMastered,
  onToggleStruggled,
  onCelebrate,
}) => {
  const [category, setCategory] = useState<CategoryId>('vize');
  const [query, setQuery] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [letter, setLetter] = useState('');
  const [lesson, setLesson] = useState(0);
  const [pos, setPos] = useState<WordPOS | 'all'>('all');
  const [groupF, setGroupF] = useState<GroupFilter>('all');
  const [selectedId, setSelectedId] = useState<string>(
    LATIN_VIZE_WORDS[0]?.id || LATIN_DICTIONARY[0]?.id
  );

  // Flashcard state
  const [cardMode, setCardMode] = useState(false);
  const [cardIdx, setCardIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [cardDir, setCardDir] = useState<'lat2tr' | 'tr2lat'>('lat2tr');
  const [shuffleSeed, setShuffleSeed] = useState(0);

  const counts = useMemo(
    () => ({
      vize: LATIN_VIZE_WORDS.length,
      final: LATIN_FINAL_NEW_WORDS.length,
      all: LATIN_DICTIONARY.length,
      struggled: struggledIds.length,
      mastered: masteredIds.length,
    }),
    [struggledIds.length, masteredIds.length]
  );

  const filtered = useMemo(() => {
    const q = normalizeLatinSearch(query);
    return LATIN_DICTIONARY.filter((d) => {
      if (category === 'vize' && d.examPeriod !== 'vize') return false;
      if (category === 'final' && d.examPeriod !== 'final') return false;
      if (category === 'struggled' && !struggledIds.includes(d.id)) return false;
      if (category === 'mastered' && !masteredIds.includes(d.id)) return false;

      if (letter && (d.letter || '').toUpperCase() !== letter) return false;
      if (lesson && !d.lessons.includes(lesson)) return false;
      if (pos !== 'all' && d.pos !== pos) return false;

      if (groupF === 'isim1' && d.group !== '1. Grup İsim (-ae)') return false;
      if (groupF === 'isim2' && d.group !== '2. Grup İsim (-i)') return false;
      if (groupF === 'isim3' && d.group !== '3. Grup İsim (-is)') return false;
      if (groupF === 'fiil' && d.pos !== 'fiil') return false;
      if (groupF === 'sifat' && d.pos !== 'sifat' && d.pos !== 'zamir') return false;
      if (groupF === 'other' && !['zarf', 'edat', 'baglac', 'unlem'].includes(d.pos)) return false;

      if (q) {
        const hay =
          d.searchLatin +
          ' ' +
          normalizeLatinSearch(d.latin) +
          ' ' +
          normalizeLatinSearch(d.meaningTr) +
          ' ' +
          normalizeLatinSearch(d.group);
        return hay.includes(q);
      }
      return true;
    });
  }, [category, query, letter, lesson, pos, groupF, struggledIds, masteredIds]);

  const cardDeck = useMemo(
    () => (shuffleSeed === 0 ? filtered : shuffleArray(filtered)),
    [filtered, shuffleSeed]
  );

  const selected: LatinDictEntry | undefined = useMemo(
    () => filtered.find((d) => d.id === selectedId) || filtered[0],
    [filtered, selectedId]
  );

  const vizeMastered = useMemo(
    () => LATIN_VIZE_WORDS.filter((w) => masteredIds.includes(w.id)).length,
    [masteredIds]
  );
  const finalMastered = useMemo(
    () => LATIN_FINAL_NEW_WORDS.filter((w) => masteredIds.includes(w.id)).length,
    [masteredIds]
  );
  const progressPool =
    category === 'vize'
      ? { done: vizeMastered, total: LATIN_VIZE_WORDS.length, label: 'Vize' }
      : category === 'final'
      ? { done: finalMastered, total: LATIN_FINAL_NEW_WORDS.length, label: 'Final Yeni' }
      : { done: masteredIds.length, total: LATIN_DICTIONARY.length, label: 'Toplam' };
  const progressPct = Math.round((progressPool.done / Math.max(1, progressPool.total)) * 100);
  const hasSubFilter = Boolean(letter || lesson !== 0 || pos !== 'all' || groupF !== 'all');

  useEffect(() => {
    if (!cardMode || cardDeck.length === 0) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.code === 'Space') {
        e.preventDefault();
        setFlipped((f) => !f);
      } else if (e.key === 'ArrowRight') {
        setFlipped(false);
        setCardIdx((i) => (i + 1) % cardDeck.length);
      } else if (e.key === 'ArrowLeft') {
        setFlipped(false);
        setCardIdx((i) => (i - 1 + cardDeck.length) % cardDeck.length);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [cardMode, cardDeck.length]);

  const activeCard = cardDeck[cardIdx % Math.max(1, cardDeck.length)];

  return (
    <section className="glass-panel view-enter">
      {/* TOP BAR — Yunanca sözlükle birebir aynı düzen */}
      <div className="panel-topbar">
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: 12,
            flexWrap: 'wrap',
          }}
        >
          {/* KATEGORİ BUTONLARI */}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 7 }}>
            {(
              [
                ['vize', `★ Vize · D1–6 (${counts.vize})`, 'exam'],
                ['final', `◆ Final Yeni · D9–14 (${counts.final})`, ''],
                ['all', `Tümü (${counts.all})`, ''],
                ['struggled', `Zorlandıklarım (${counts.struggled})`, ''],
                ['mastered', `Öğrendiklerim (${counts.mastered})`, ''],
              ] as [CategoryId, string, string][]
            ).map(([id, label, cls]) => {
              const active = category === id;
              return (
                <button
                  key={id}
                  type="button"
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
                <div className="progress-fill" style={{ width: `${progressPct}%` }} />
              </div>
            </div>
            <span style={{ fontSize: 13, color: 'var(--col-exam)', fontWeight: 900 }}>
              {progressPool.label} {progressPool.done}/{progressPool.total}
            </span>
          </div>
        </div>

        {/* ARAMA + FİLTRE + KART ÇALIŞ */}
        <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
          <div style={{ flex: '1 1 280px', position: 'relative' }}>
            <span
              style={{
                position: 'absolute',
                left: 12,
                top: '50%',
                transform: 'translateY(-50%)',
                color: 'var(--text-muted)',
                display: 'flex',
                pointerEvents: 'none',
              }}
            >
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
              placeholder="Latince (agricola, amo, virtus) veya Türkçe (çiftçi, sev-) ara..."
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
            type="button"
            className={`fun-btn ${showFilters || hasSubFilter ? 'active' : 'subtle'}`}
            onClick={() => setShowFilters((v) => !v)}
          >
            <IconSliders size={14} />
            <span>Filtrele{hasSubFilter ? ' •' : ''}</span>
          </button>

          <button
            type="button"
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

        {/* AÇILIR FİLTRE ÇEKMECESİ */}
        {showFilters && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8, paddingTop: 4 }}>
            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                gap: 6,
                alignItems: 'center',
                fontSize: 12.5,
              }}
            >
              <span style={{ color: 'var(--text-muted)' }}>Ders:</span>
              {LATIN_LESSONS.map((l) => (
                <button
                  key={l}
                  type="button"
                  className={`fun-btn subtle ${lesson === l ? 'active' : ''}`}
                  style={{ padding: '4px 9px', fontSize: 12 }}
                  onClick={() => {
                    setLesson(l);
                    setCardIdx(0);
                  }}
                >
                  {l === 0 ? 'Tümü' : `D${l}`}
                </button>
              ))}
            </div>

            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                gap: 6,
                alignItems: 'center',
                fontSize: 12.5,
              }}
            >
              <span style={{ color: 'var(--text-muted)' }}>Tür:</span>
              {(['all', 'isim', 'fiil', 'sifat', 'zarf', 'edat', 'baglac', 'zamir'] as (
                | WordPOS
                | 'all'
              )[]).map((p) => (
                <button
                  key={p}
                  type="button"
                  className={`fun-btn subtle ${pos === p ? 'active' : ''}`}
                  style={{ padding: '4px 9px', fontSize: 12 }}
                  onClick={() => {
                    setPos(p);
                    setCardIdx(0);
                  }}
                >
                  {p === 'all' ? 'Tümü' : LATIN_POS_LABELS[p] || p}
                </button>
              ))}

              <span style={{ color: 'var(--text-muted)', marginLeft: 8 }}>Çekim:</span>
              {(
                [
                  ['all', 'Tümü'],
                  ['isim1', '1. Gr. İsim'],
                  ['isim2', '2. Gr. İsim'],
                  ['isim3', '3. Gr. İsim'],
                  ['fiil', 'Fiiller'],
                ] as [GroupFilter, string][]
              ).map(([gid, glbl]) => (
                <button
                  key={gid}
                  type="button"
                  className={`fun-btn subtle ${groupF === gid ? 'active' : ''}`}
                  style={{ padding: '4px 9px', fontSize: 12 }}
                  onClick={() => {
                    setGroupF(gid);
                    setCardIdx(0);
                  }}
                >
                  {glbl}
                </button>
              ))}

              {hasSubFilter && (
                <button
                  type="button"
                  className="fun-btn warn"
                  style={{ fontSize: 12, padding: '4px 10px' }}
                  onClick={() => {
                    setLetter('');
                    setLesson(0);
                    setPos('all');
                    setGroupF('all');
                  }}
                >
                  Sıfırla
                </button>
              )}
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
              <button
                type="button"
                className={`fun-btn subtle ${letter === '' ? 'active' : ''}`}
                style={{ fontSize: 12, padding: '3px 9px' }}
                onClick={() => setLetter('')}
              >
                Tümü
              </button>
              {LATIN_ALPHABET.map((ch) => (
                <button
                  key={ch}
                  type="button"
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
              <button type="button" className="fun-btn good" onClick={() => setCategory('vize')}>
                ★ Vize Kelimelerine Geç
              </button>
            </div>
          ) : (
            <>
              <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
                <span className="pill-tag pill-cyan">
                  Kart {(cardIdx % cardDeck.length) + 1} / {cardDeck.length}
                </span>
                <button
                  type="button"
                  className={`fun-btn subtle ${cardDir === 'lat2tr' ? 'active' : ''}`}
                  onClick={() => {
                    setCardDir('lat2tr');
                    setFlipped(false);
                  }}
                >
                  Latince → Türkçe
                </button>
                <button
                  type="button"
                  className={`fun-btn subtle ${cardDir === 'tr2lat' ? 'active' : ''}`}
                  onClick={() => {
                    setCardDir('tr2lat');
                    setFlipped(false);
                  }}
                >
                  Türkçe → Latince
                </button>
                <button
                  type="button"
                  className="fun-btn subtle"
                  onClick={() => {
                    setShuffleSeed((n) => n + 1);
                    setCardIdx(0);
                    setFlipped(false);
                  }}
                >
                  <IconShuffle size={13} /> Karıştır
                </button>
              </div>

              <div
                className="flashcard-stage"
                style={{
                  borderColor:
                    activeCard.examPeriod === 'vize'
                      ? 'var(--col-exam)'
                      : 'rgba(192, 132, 252, 0.7)',
                }}
                onClick={() => setFlipped((f) => !f)}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span
                    className={`pill-tag ${
                      activeCard.examPeriod === 'vize' ? 'pill-exam' : 'pill-purple'
                    }`}
                  >
                    {activeCard.examPeriod === 'vize'
                      ? `★ Vize · Ders ${activeCard.firstLesson}`
                      : `◆ Final Yeni · Ders ${activeCard.firstLesson}`}
                  </span>
                  <span className="pill-tag">
                    {activeCard.group || LATIN_POS_LABELS[activeCard.pos] || activeCard.pos}
                  </span>
                </div>

                <div style={{ padding: '16px 0' }}>
                  {cardDir === 'lat2tr' ? (
                    <>
                      <div className="greek-hero" style={{ fontSize: '2.2rem' }}>
                        {activeCard.latin}
                      </div>
                      {genderBadge(activeCard.gender) && (
                        <div style={{ color: 'var(--text-muted)', fontSize: 13.5, marginTop: 4 }}>
                          {genderBadge(activeCard.gender)}
                        </div>
                      )}
                    </>
                  ) : (
                    <div style={{ fontSize: 21, fontWeight: 900, color: '#fff' }}>
                      {activeCard.meaningTr}
                    </div>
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
                        className={cardDir === 'tr2lat' ? 'greek-hero' : ''}
                        style={{
                          color: '#5eead4',
                          fontSize: cardDir === 'tr2lat' ? '1.9rem' : 19,
                          fontWeight: 900,
                        }}
                      >
                        {cardDir === 'lat2tr' ? activeCard.meaningTr : activeCard.latin}
                      </div>
                      <div style={{ marginTop: 8, fontSize: 13, color: '#d8b4fe' }}>
                        ✦ Minerva: {minervaHint(activeCard)}
                      </div>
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
                  type="button"
                  className="fun-btn"
                  onClick={() => {
                    setFlipped(false);
                    setCardIdx((i) => (i - 1 + cardDeck.length) % cardDeck.length);
                  }}
                >
                  ← Önceki
                </button>
                <button
                  type="button"
                  className="fun-btn warn"
                  onClick={() => {
                    if (!struggledIds.includes(activeCard.id)) onToggleStruggled(activeCard.id);
                    setFlipped(false);
                    setCardIdx((i) => (i + 1) % cardDeck.length);
                  }}
                >
                  ! Zorlandım
                </button>
                <button
                  type="button"
                  className="fun-btn good"
                  onClick={() => {
                    if (!masteredIds.includes(activeCard.id)) onToggleMastered(activeCard.id);
                    onCelebrate();
                    setFlipped(false);
                    setCardIdx((i) => (i + 1) % cardDeck.length);
                  }}
                >
                  ✓ Biliyorum!
                </button>
                <button
                  type="button"
                  className="fun-btn"
                  onClick={() => {
                    setFlipped(false);
                    setCardIdx((i) => (i + 1) % cardDeck.length);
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
            {category === 'vize' && (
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
                ★ Minerva ▸ 7–8. hafta Vize müfredatı kelimeleri (Ders 1–6 · {LATIN_VIZE_WORDS.length} sözcük)
              </div>
            )}
            {category === 'final' && (
              <div
                style={{
                  padding: '8px 12px',
                  borderRadius: 12,
                  background: 'rgba(192, 132, 252, 0.14)',
                  color: '#e9d5ff',
                  fontSize: 12.5,
                  marginBottom: 4,
                }}
              >
                ◆ Minerva ▸ Vize sonrası eklenen Final yeni sözcükleri (Ders 9–14 · {LATIN_FINAL_NEW_WORDS.length} sözcük)
              </div>
            )}

            {filtered.length === 0 ? (
              <div style={{ padding: 28, textAlign: 'center', color: 'var(--text-muted)' }}>
                Eşleşen Latince sözcük bulunamadı.
              </div>
            ) : (
              filtered.map((entry) => {
                const isSel = selected?.id === entry.id;
                const isVize = entry.examPeriod === 'vize';
                const isMastered = masteredIds.includes(entry.id);
                const isStruggled = struggledIds.includes(entry.id);
                return (
                  <div
                    key={entry.id}
                    className={`dict-card-row ${isSel ? 'selected' : ''}`}
                    onClick={() => setSelectedId(entry.id)}
                  >
                    <div style={{ display: 'flex', alignItems: 'baseline', gap: 10, minWidth: 0 }}>
                      <span
                        className="greek"
                        style={{
                          fontSize: '1.16rem',
                          color: '#fff',
                          whiteSpace: 'nowrap',
                        }}
                      >
                        {entry.latin}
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
                      {isVize ? (
                        <span className="pill-tag pill-exam" style={{ fontSize: 10.5, padding: '2px 7px' }}>
                          ★ Vize
                        </span>
                      ) : (
                        <span className="pill-tag pill-purple" style={{ fontSize: 10.5, padding: '2px 7px' }}>
                          ◆ Final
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
                      fontSize: '2.0rem',
                      color: '#fff',
                      lineHeight: 1.25,
                    }}
                  >
                    {selected.latin}
                  </div>
                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 8 }}>
                    {selected.group &&
                      selected.group !== (LATIN_POS_LABELS[selected.pos] || selected.pos) && (
                        <span className="pill-tag pill-cyan">{selected.group}</span>
                      )}
                    <span className="pill-tag">{LATIN_POS_LABELS[selected.pos] || selected.pos}</span>
                    {genderBadge(selected.gender) && (
                      <span className="pill-tag pill-purple">{genderBadge(selected.gender)}</span>
                    )}
                    {selected.examPeriod === 'vize' ? (
                      <span className="pill-tag pill-exam">★ Vize · Ders 1–6</span>
                    ) : (
                      <span className="pill-tag pill-purple">◆ Final Yeni · Ders 9–14</span>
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
                  <strong>✦ Minerva Notu:</strong> {minervaHint(selected)}
                </div>

                <div
                  style={{
                    fontSize: 12.5,
                    color: 'var(--text-muted)',
                    marginTop: 'auto',
                    paddingTop: 10,
                    borderTop: '1.5px dashed var(--border-soft)',
                  }}
                >
                  İlk geçtiği ders: Ders {selected.firstLesson} · Tüm dersler: Ders{' '}
                  {selected.lessons.join(', ')}
                </div>

                <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                  <button
                    type="button"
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
                    type="button"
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
