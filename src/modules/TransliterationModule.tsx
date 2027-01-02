import React, { useMemo, useState } from 'react';
import { TRANSLIT_ITEMS, TRANSLIT_RULES } from '../data/transliteration';
import type { TranslitItem } from '../data/types';
import { GreekAlphabetPad } from '../components/GreekAlphabetPad';
import { IconCheck, IconPen, IconSliders } from '../components/Icons';

interface Props {
  onCelebrate: () => void;
  onGlitch: () => void;
}

type GroupId = TranslitItem['group'] | 'alphabet_pad';

const GROUPS: { id: GroupId; label: string }[] = [
  { id: 'alphabet_pad', label: 'Alfabe Yazım (24 Harf)' },
  { id: 'pdf1_roots', label: 'Kökler & -λογος' },
  { id: 'pdf1_gods', label: '12 Olympos Tanrısı' },
  { id: 'pdf2_gr_to_lat', label: 'Diftonglar (Gr→Lat)' },
  { id: 'pdf2_lat_to_gr', label: 'Yazım (Lat→Gr)' },
];

const MACRON_KEYS = ['ā', 'ē', 'ī', 'ō', 'ū', 'Ā', 'Ē', 'Ō'];
const GREEK_KEYS = [
  'α', 'β', 'γ', 'δ', 'ε', 'ζ', 'η', 'θ', 'ι', 'κ', 'λ', 'μ',
  'ν', 'ξ', 'ο', 'π', 'ρ', 'σ', 'ς', 'τ', 'υ', 'φ', 'χ', 'ψ', 'ω',
  'ᾳ', 'ῃ', 'ῳ', 'ἁ', 'ἑ', 'ἡ', 'ἱ', 'ὁ', 'ὑ', 'ὡ', 'ῥ', 'Ῥ', 'Ἅ', 'Ὠ', 'Ἱ',
];

function normAns(s: string) {
  return s.trim().replace(/\s*-\s*/g, ' - ').replace(/\s+/g, ' ');
}

export const TransliterationModule: React.FC<Props> = ({ onCelebrate, onGlitch }) => {
  const [group, setGroup] = useState<GroupId>('pdf1_roots');
  const [idx, setIdx] = useState(0);
  const [input, setInput] = useState('');
  const [status, setStatus] = useState<'idle' | 'ok' | 'wrong'>('idle');
  const [shakeTick, setShakeTick] = useState(0);
  const [showRules, setShowRules] = useState(false);
  const [solved, setSolved] = useState<Record<string, boolean>>({});

  const items = useMemo(
    () => (group === 'alphabet_pad' ? [] : TRANSLIT_ITEMS.filter((x) => x.group === group)),
    [group]
  );
  const current = items[idx % Math.max(1, items.length)];
  const isLatToGr = group === 'pdf2_lat_to_gr';

  const check = () => {
    const expected = isLatToGr ? current.greek : current.latin;
    const given = normAns(input);
    const alts = [expected, ...(current.acceptedLatin || [])].map(normAns);
    const ok =
      alts.some((a) => a === given) ||
      (!isLatToGr && alts.some((a) => a.toLowerCase() === given.toLowerCase() && group !== 'pdf1_gods'));

    if (ok) {
      setStatus('ok');
      setSolved((m) => ({ ...m, [current.id]: true }));
      onCelebrate();
    } else {
      setStatus('wrong');
      setShakeTick((n) => n + 1);
      onGlitch();
    }
  };

  const next = () => {
    setIdx((i) => (i + 1) % items.length);
    setInput('');
    setStatus('idle');
  };

  const solvedCount = items.filter((it) => solved[it.id]).length;
  const pct = Math.round((solvedCount / Math.max(1, items.length)) * 100);

  return (
    <section className="glass-panel view-enter">
      {/* TOP BAR */}
      <div
        className="panel-topbar"
        style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap' }}
      >
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
          <span className="pill-tag pill-cyan"><IconPen size={13} /> YAZIM</span>
          <div className="seg-dock">
            {GROUPS.map((g) => (
              <button
                key={g.id}
                className={`seg-btn ${group === g.id ? 'active' : ''}`}
                onClick={() => {
                  setGroup(g.id);
                  setIdx(0);
                  setInput('');
                  setStatus('idle');
                }}
              >
                {g.label}
              </button>
            ))}
          </div>
        </div>

        {group !== 'alphabet_pad' && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{ width: 80 }}>
              <div className="progress-track">
                <div className="progress-fill" style={{ width: `${pct}%` }} />
              </div>
            </div>
            <span style={{ fontSize: 12.5, color: 'var(--col-exam)', fontWeight: 900 }}>
              {solvedCount}/{items.length}
            </span>
            <button
              type="button"
              className={`fun-btn subtle ${showRules ? 'gold-solid' : ''}`}
              onClick={() => setShowRules((v) => !v)}
            >
              <IconSliders size={13} />
              <span>{showRules ? 'Kuralları Gizle' : 'Kurallar'}</span>
            </button>
          </div>
        )}
      </div>

      {/* BODY */}
      <div className="panel-scroll">
        {group === 'alphabet_pad' ? (
          <GreekAlphabetPad />
        ) : (
        <>
        {showRules && (
          <div
            className="grammar-card"
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))',
              gap: 16,
              background: 'rgba(192, 132, 252, 0.08)',
              borderColor: 'rgba(192, 132, 252, 0.38)',
            }}
          >
            {TRANSLIT_RULES.map((box) => (
              <div key={box.title}>
                <div style={{ color: '#5eead4', fontWeight: 900, marginBottom: 6, fontSize: 13.5 }}>
                  {box.title}
                </div>
                {box.items.map((it, i) => (
                  <div key={i} style={{ display: 'flex', justifyContent: 'space-between', gap: 8, padding: '2px 0', fontSize: 13.5 }}>
                    <span className="greek" style={{ fontSize: '1.08em' }}>{it.greek}</span>
                    <span style={{ color: '#e9d5ff', fontWeight: 800 }}>→ {it.latin}</span>
                  </div>
                ))}
              </div>
            ))}
          </div>
        )}

        <div
          key={shakeTick}
          className={status === 'wrong' ? 'shake-wrong' : ''}
          style={{
            maxWidth: 660,
            width: '100%',
            margin: '16px auto 0',
            display: 'flex',
            flexDirection: 'column',
            gap: 16,
          }}
        >
          <div
            className="grammar-card"
            style={{
              textAlign: 'center',
              padding: '26px 22px',
              marginBottom: 0,
              borderColor: status === 'ok' ? '#34d399' : status === 'wrong' ? '#fb7185' : 'var(--border-strong)',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
              <span className="pill-tag pill-purple">
                Soru {(idx % items.length) + 1} / {items.length}
              </span>
              <span style={{ fontSize: 12.5, color: 'var(--text-muted)' }}>
                {isLatToGr ? 'Yunan harflerine çevir' : 'Latin harflerine çevir (ē/ō ve h dikkat!)'}
              </span>
            </div>

            <div
              className={isLatToGr ? '' : 'greek-hero'}
              style={{ fontSize: isLatToGr ? 32 : '2.5rem', fontWeight: 900, color: '#fff', lineHeight: 1.25 }}
            >
              {isLatToGr ? current.latin : current.greek}
            </div>

            {current.meaningTr && (
              <div style={{ color: '#5eead4', fontSize: 15, marginTop: 8, fontWeight: 800 }}>
                {current.meaningTr}
              </div>
            )}
            {current.ruleTip && (
              <div style={{ color: '#f0abfc', fontSize: 13, marginTop: 6 }}>
                ✦ Athena: {current.ruleTip}
              </div>
            )}
          </div>

          <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
            <input
              className={`fun-input ${isLatToGr ? 'greek' : ''}`}
              style={{ flex: '1 1 280px', fontSize: isLatToGr ? 20 : 16 }}
              value={input}
              onChange={(e) => {
                setInput(e.target.value);
                if (status !== 'idle') setStatus('idle');
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  if (status === 'ok') next();
                  else check();
                }
              }}
              placeholder={isLatToGr ? 'Yunanca yaz...' : 'Latin harf çevirisini yaz...'}
            />
            <button className="fun-btn active" onClick={check}>
              <IconCheck size={14} /> Kontrol Et
            </button>
            <button className="fun-btn" onClick={next}>
              Sonraki →
            </button>
          </div>

          {/* KLAVYE TUŞLARI */}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, alignItems: 'center' }}>
            {(isLatToGr ? GREEK_KEYS : MACRON_KEYS).map((k) => (
              <button
                key={k}
                type="button"
                className={`fun-btn subtle ${isLatToGr ? 'greek' : ''}`}
                style={{ minWidth: 36, padding: '6px 9px', fontSize: 16 }}
                onClick={() => setInput((v) => v + k)}
              >
                {k}
              </button>
            ))}
            <button
              type="button"
              className="fun-btn warn"
              style={{ fontSize: 12.5, padding: '6px 12px' }}
              onClick={() => setInput((v) => v.slice(0, -1))}
            >
              ⌫ Sil
            </button>
          </div>

          {status === 'ok' && (
            <div
              style={{
                padding: '12px 16px',
                borderRadius: 14,
                background: 'rgba(52, 211, 153, 0.16)',
                border: '2px solid #34d399',
                color: '#6ee7b7',
                fontSize: 14.5,
              }}
            >
              <strong style={{ color: '#34d399' }}>✓ Doğru!</strong> <span className="greek" style={{ color: '#fff' }}>{current.greek}</span> ={' '}
              <strong style={{ color: '#fff' }}>{current.latin}</strong>
              {current.cognateHint && <span style={{ color: '#e9d5ff', marginLeft: 8 }}>({current.cognateHint})</span>}
            </div>
          )}

          {status === 'wrong' && (
            <div
              style={{
                padding: '12px 16px',
                borderRadius: 14,
                background: 'rgba(251, 113, 133, 0.16)',
                border: '2px solid #fb7185',
                color: '#fda4af',
                fontSize: 14.5,
              }}
            >
              × Doğru yazım:{' '}
              <strong className={isLatToGr ? 'greek' : ''} style={{ color: '#5eead4', fontSize: '1.15em' }}>
                {isLatToGr ? current.greek : current.latin}
              </strong>
              {current.cognateHint && <span style={{ color: 'var(--text-body)', marginLeft: 8 }}>({current.cognateHint})</span>}
            </div>
          )}
        </div>
        </>
        )}
      </div>
    </section>
  );
};
