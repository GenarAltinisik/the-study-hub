import React, { useEffect, useMemo, useState } from 'react';
import { LATIN_TRANSLATIONS } from '../../data/latin/dictionary';
import { shuffleArray } from '../../data/prosodyGenerator';
import { stripLatinMacrons } from '../../data/latin/inflectionGenerator';
import {
  IconCheck,
  IconChevronLeft,
  IconChevronRight,
  IconEye,
  IconPen,
  IconShuffle,
  IconSpark,
} from '../../components/Icons';

interface Props {
  onCelebrate: () => void;
  onGlitch: () => void;
}

function normCompare(raw: string): string[] {
  return stripLatinMacrons(raw)
    .replace(/İ/g, 'i')
    .replace(/I/g, 'ı')
    .toLowerCase()
    .replace(/ğ/g, 'g')
    .replace(/ş/g, 's')
    .replace(/ı/g, 'i')
    .replace(/ö/g, 'o')
    .replace(/ü/g, 'u')
    .replace(/ç/g, 'c')
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length >= 2);
}

function scoreTranslation(guess: string, target: string): { ratio: number; ok: boolean } {
  const gWords = normCompare(guess);
  const tWords = normCompare(target);
  if (gWords.length === 0 || tWords.length === 0) return { ratio: 0, ok: false };
  let hits = 0;
  for (const tw of tWords) {
    const stem = tw.slice(0, Math.min(4, tw.length));
    if (gWords.some((gw) => gw === tw || (stem.length >= 3 && gw.startsWith(stem)))) {
      hits++;
    }
  }
  const ratio = hits / tWords.length;
  return { ratio, ok: ratio >= 0.58 };
}

export const LatinTranslationModule: React.FC<Props> = ({ onCelebrate, onGlitch }) => {
  const [dir, setDir] = useState<'lat2tr' | 'tr2lat'>('lat2tr');
  const [period, setPeriod] = useState<'all' | 'vize' | 'final'>('all');
  const [seed, setSeed] = useState(0);
  const [idx, setIdx] = useState(0);
  const [input, setInput] = useState('');
  const [checked, setChecked] = useState<{ ratio: number; ok: boolean } | null>(null);
  const [showAnswer, setShowAnswer] = useState(false);
  const [solved, setSolved] = useState<Record<string, boolean>>({});

  const pool = useMemo(() => {
    const filtered = LATIN_TRANSLATIONS.filter((x) => {
      if (x.direction !== dir) return false;
      if (period !== 'all' && x.examPeriod !== period) return false;
      return true;
    });
    return shuffleArray(filtered.length > 0 ? filtered : LATIN_TRANSLATIONS);
  }, [dir, period, seed]);

  const item = pool[idx % Math.max(1, pool.length)];

  useEffect(() => {
    setInput('');
    setChecked(null);
    setShowAnswer(false);
  }, [item.id]);

  const promptText = dir === 'lat2tr' ? item.latin : item.turkish;
  const expectedText = dir === 'lat2tr' ? item.turkish : item.latin;

  const handleCheck = () => {
    if (!input.trim()) return;
    const res = scoreTranslation(input, expectedText);
    setChecked(res);
    setShowAnswer(true);
    if (res.ok) {
      setSolved((m) => ({ ...m, [item.id]: true }));
      onCelebrate();
    } else {
      onGlitch();
    }
  };

  return (
    <section className="glass-panel view-enter">
      <div className="panel-topbar" style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
        <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
          <span className="pill-tag pill-cyan">
            <IconPen size={13} /> ÇEVİRİ ATÖLYESİ
          </span>
          <div className="seg-dock">
            <button
              type="button"
              className={`seg-btn ${dir === 'lat2tr' ? 'active' : ''}`}
              onClick={() => { setDir('lat2tr'); setIdx(0); }}
            >
              Latince → Türkçe ({LATIN_TRANSLATIONS.filter((x) => x.direction === 'lat2tr').length})
            </button>
            <button
              type="button"
              className={`seg-btn ${dir === 'tr2lat' ? 'active-teal' : ''}`}
              onClick={() => { setDir('tr2lat'); setIdx(0); }}
            >
              Türkçe → Latince ({LATIN_TRANSLATIONS.filter((x) => x.direction === 'tr2lat').length})
            </button>
          </div>
        </div>

        <div style={{ display: 'flex', gap: 6, alignItems: 'center', flexWrap: 'wrap' }}>
          {(
            [
              ['all', 'Tümü'],
              ['vize', '★ Vize'],
              ['final', '◆ Final'],
            ] as const
          ).map(([pid, plbl]) => (
            <button
              key={pid}
              type="button"
              className={`fun-btn subtle ${period === pid ? (pid === 'vize' ? 'good' : 'active') : ''}`}
              style={{ padding: '4px 9px', fontSize: 12 }}
              onClick={() => { setPeriod(pid); setIdx(0); }}
            >
              {plbl}
            </button>
          ))}
          <button type="button" className="fun-btn subtle" onClick={() => { setSeed((n) => n + 1); setIdx(0); }}>
            <IconShuffle size={13} /> Karıştır
          </button>
          <span className="pill-tag">
            {(idx % pool.length) + 1} / {pool.length}
          </span>
          <button type="button" className="fun-btn subtle" onClick={() => setIdx((i) => (i - 1 + pool.length) % pool.length)}>
            <IconChevronLeft size={14} />
          </button>
          <button type="button" className="fun-btn subtle" onClick={() => setIdx((i) => (i + 1) % pool.length)}>
            <IconChevronRight size={14} />
          </button>
        </div>
      </div>

      <div className="panel-scroll">
        <div style={{ maxWidth: 820, margin: '8px auto', display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div className="prosody-stage" style={{ padding: '26px 24px', textAlign: 'center' }}>
            <div style={{ display: 'flex', justifyContent: 'center', gap: 8, marginBottom: 14 }}>
              <span className={`pill-tag ${item.examPeriod === 'vize' ? 'pill-exam' : 'pill-purple'}`}>
                {item.examPeriod === 'vize' ? '★ Vize' : '◆ Final'} · Ders {item.lesson}
              </span>
              <span className="pill-tag">Slayt {item.sourceDeck}</span>
            </div>

            <div
              className={dir === 'lat2tr' ? 'greek' : undefined}
              style={{
                fontSize: dir === 'lat2tr' ? '1.85rem' : '1.35rem',
                color: '#fff',
                fontWeight: 900,
                lineHeight: 1.45,
              }}
            >
              {promptText}
            </div>

            <div style={{ marginTop: 22, maxWidth: 640, marginLeft: 'auto', marginRight: 'auto' }}>
              <textarea
                rows={2}
                value={input}
                onChange={(e) => { setInput(e.target.value); setChecked(null); }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    if (checked?.ok) setIdx((i) => (i + 1) % pool.length);
                    else handleCheck();
                  }
                }}
                placeholder={
                  dir === 'lat2tr'
                    ? 'Türkçe çevirini buraya yaz (Enter ile kontrol et)...'
                    : 'Latince cümleyi buraya yaz (Enter ile kontrol et)...'
                }
                style={{
                  width: '100%',
                  padding: '12px 15px',
                  borderRadius: 14,
                  border: '1.5px solid var(--border-mid)',
                  background: 'rgba(10, 10, 15, 0.78)',
                  color: '#fff',
                  fontSize: 15,
                  fontWeight: 700,
                  fontFamily: dir === 'tr2lat' ? 'var(--font-greek)' : 'var(--font-ui)',
                  resize: 'vertical',
                }}
              />
            </div>

            <div style={{ marginTop: 16, display: 'flex', justifyContent: 'center', gap: 10, flexWrap: 'wrap' }}>
              <button
                type="button"
                className="fun-btn subtle"
                onClick={() => setShowAnswer((v) => !v)}
              >
                <IconEye size={13} /> {showAnswer ? 'Cevabı Gizle' : 'Cevabı Göster'}
              </button>
              <button type="button" className="fun-btn good" onClick={handleCheck}>
                <IconCheck size={14} /> Kontrol Et
              </button>
              <button type="button" className="fun-btn active" onClick={() => setIdx((i) => (i + 1) % pool.length)}>
                Sonraki Cümle →
              </button>
            </div>
          </div>

          {showAnswer && (
            <div
              className="view-enter"
              style={{
                padding: '15px 18px',
                borderRadius: 15,
                background: checked
                  ? checked.ok
                    ? 'rgba(52, 211, 153, 0.13)'
                    : 'rgba(251, 113, 133, 0.12)'
                  : 'rgba(192, 132, 252, 0.10)',
                border: `1px solid ${
                  checked
                    ? checked.ok
                      ? 'rgba(52, 211, 153, 0.5)'
                      : 'rgba(251, 113, 133, 0.5)'
                    : 'rgba(192, 132, 252, 0.4)'
                }`,
              }}
            >
              <div style={{ fontWeight: 900, fontSize: 13.5, color: checked?.ok ? '#6ee7b7' : '#e9d5ff', marginBottom: 6 }}>
                <IconSpark size={13} />{' '}
                {checked
                  ? checked.ok
                    ? `✓ Harika çeviri! (%${Math.round(checked.ratio * 100)} eşleşme)`
                    : `Minerva · Ders slaytındaki karşılık (%${Math.round(checked.ratio * 100)} eşleşme):`
                  : 'Minerva · Ders slaytındaki karşılık:'}
              </div>
              <div
                className={dir === 'tr2lat' ? 'greek' : undefined}
                style={{ fontSize: dir === 'tr2lat' ? '1.35rem' : '1.05rem', color: '#fff', fontWeight: 800 }}
              >
                {expectedText}
              </div>
            </div>
          )}

          <div style={{ textAlign: 'right', fontSize: 12, color: 'var(--text-muted)' }}>
            Tamamlanan çeviri: {Object.keys(solved).length} / {pool.length}
          </div>
        </div>
      </div>
    </section>
  );
};
