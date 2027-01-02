import React, { useState } from 'react';
import { GRAMMAR_LESSONS } from '../data/grammar';
import { GLOSSARY } from '../data/glossary';
import { RichGrammarText, SimpleTooltipWrap, TermTrigger } from '../components/HoverPopup';
import { GrammarLessonQuiz } from '../components/GrammarLessonQuiz';
import { IconBolt, IconLayers, IconPuzzle, IconSpark, IconTarget } from '../components/Icons';

const QUICK_TERMS = [
  'accentus',
  'spiritus',
  'contractio',
  'contractio_alpha',
  'enklitik',
  'proklitik',
  'elisio',
  'postpositivum',
  'articulus',
  'praedicatum_nominale',
  'obiectum',
  'alpha_purum',
  'neutrum_cogul',
  'sifat_konumu',
  'autos',
  'participium',
  'men_de',
];

/**
 * Her dersin başında konuyu görsel efektlerle sezdiren minik interaktif laboratuvar!
 */
const InteractiveGrammarLab: React.FC<{ lessonNum: number }> = ({ lessonNum }) => {
  const [contractIdx, setContractIdx] = useState(0);
  const [adjMode, setAdjMode] = useState<'attr' | 'pred'>('attr');
  const [prepIdx, setPrepIdx] = useState(0);
  const [caseIdx, setCaseIdx] = useState(0);
  const [l5Mode, setL5Mode] = useState<'contract' | 'autos'>('contract');
  const [l5Idx, setL5Idx] = useState(0);

  if (lessonNum === 1) {
    const demos = [
      { left: 'ποιέ', plus: 'ει', result: 'ποιεῖ', rule: 'ε + ει → εῖ (Praes. 3. sg.)' },
      { left: 'ποιέ', plus: 'ομεν', result: 'ποιοῦμεν', rule: 'ε + ο → οῦ (Praes. 1. pl.)' },
      { left: 'ποιέ', plus: 'ουσι', result: 'ποιοῦσι', rule: 'ε + ου → οῦ (Praes. 3. pl.)' },
      { left: 'πόνε', plus: 'ε', result: 'πόνει', rule: 'ε + ε → ει (Imperativus 2. sg.!)' },
      { left: 'ὁρά', plus: 'ει', result: 'ὁρᾷ', rule: 'α + ει → ᾷ (iota alta iner!)' },
    ];
    const d = demos[contractIdx];
    return (
      <div className="grammar-card" style={{ borderColor: 'rgba(45, 212, 191, 0.48)', background: 'rgba(45, 212, 191, 0.08)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 10 }}>
          <span style={{ color: '#5eead4', fontWeight: 900, fontSize: 13.5, display: 'inline-flex', alignItems: 'center', gap: 6 }}>
            <IconBolt size={14} /> Canlı Kaynaşma (Contractio) Laboratuvarı
          </span>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            {demos.map((x, i) => (
              <button
                key={i}
                type="button"
                className={`fun-btn subtle ${i === contractIdx ? 'gold-solid' : ''}`}
                onClick={() => setContractIdx(i)}
              >
                <span className="greek">{x.result}</span>
              </button>
            ))}
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
          <span className="morph-piece stem" style={{ fontSize: '1.35rem', padding: '5px 12px' }}>{d.left}-</span>
          <span style={{ fontSize: 20, color: '#5eead4', fontWeight: 900 }}>+</span>
          <span className="morph-piece ending" style={{ fontSize: '1.35rem', padding: '5px 12px' }}>-{d.plus}</span>
          <span style={{ fontSize: 22, color: '#34d399', fontWeight: 900 }}>⟶</span>
          <span
            className="greek"
            style={{
              fontSize: '1.75rem',
              padding: '4px 16px',
              borderRadius: 14,
              background: 'rgba(52, 211, 153, 0.2)',
              border: '2px solid #34d399',
              color: '#fff',
            }}
          >
            {d.result}
          </span>
          <span style={{ color: '#e9d5ff', fontSize: 13.5 }}>{d.rule}</span>
        </div>
      </div>
    );
  }

  if (lessonNum === 2) {
    return (
      <div className="grammar-card" style={{ borderColor: 'rgba(192, 132, 252, 0.55)', background: 'rgba(192, 132, 252, 0.08)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 10 }}>
          <span style={{ color: '#e9d5ff', fontWeight: 900, fontSize: 13.5, display: 'inline-flex', alignItems: 'center', gap: 6 }}>
            <IconTarget size={14} /> Adiectivum Konumu — Tamlama mı, Nomen praedicativum mu?
          </span>
          <div style={{ display: 'flex', gap: 8 }}>
            <button
              type="button"
              className={`fun-btn subtle ${adjMode === 'attr' ? 'active' : ''}`}
              onClick={() => setAdjMode('attr')}
            >
              Articulus İÇİNDE (Adiectivum)
            </button>
            <button
              type="button"
              className={`fun-btn subtle ${adjMode === 'pred' ? 'gold-solid' : ''}`}
              onClick={() => setAdjMode('pred')}
            >
              Articulus DIŞINDA (Nomen praed.!)
            </button>
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
          {adjMode === 'attr' ? (
            <>
              <span className="morph-piece prefix" style={{ fontSize: '1.4rem', padding: '5px 12px' }}>ὁ <small>ARTICULUS</small></span>
              <span className="morph-piece stem" style={{ fontSize: '1.4rem', padding: '5px 12px', borderColor: '#c084fc' }}>μικρὸς <small>ADIECTIVUM (İÇERİDE)</small></span>
              <span className="morph-piece ending" style={{ fontSize: '1.4rem', padding: '5px 12px' }}>οἶκος <small>SUBSTANTIVUM</small></span>
              <span style={{ fontSize: 18, color: '#c084fc' }}>⇒</span>
              <span style={{ fontSize: 16, fontWeight: 900, color: '#fff' }}>“küçük ev” (Sadece sıfat tamlaması, fiil yok!)</span>
            </>
          ) : (
            <>
              <span className="morph-piece stem" style={{ fontSize: '1.4rem', padding: '5px 12px', borderColor: '#fb7185' }}>μικρὸς <small>NOM. PRAED. (DIŞARIDA!)</small></span>
              <span className="morph-piece prefix" style={{ fontSize: '1.4rem', padding: '5px 12px' }}>ὁ <small>ARTICULUS</small></span>
              <span className="morph-piece ending" style={{ fontSize: '1.4rem', padding: '5px 12px' }}>οἶκος <small>SUBIECTUM</small></span>
              <span style={{ fontSize: 18, color: '#2dd4bf' }}>⇒</span>
              <span style={{ fontSize: 16, fontWeight: 900, color: '#5eead4' }}>“Ev küçüktür!” (Copula ἐστί gizli — Praedicatum nominale!)</span>
            </>
          )}
        </div>
      </div>
    );
  }

  if (lessonNum === 3) {
    const preps = [
      { prep: 'εἰς', art: 'τὸν', noun: 'ἀγρόν', cas: '+ACCUSATIVUS', tr: 'tarlanın içine doğru (hareket ⟶)', col: '#f472b6' },
      { prep: 'ἐν', art: 'τῷ', noun: 'ἀγρῷ', cas: '+DAT. LOCATIVUS', tr: 'tarlada (sabit konum ●)', col: '#c084fc' },
      { prep: 'ἐκ', art: 'τοῦ', noun: 'ἀγροῦ', cas: '+GENETIVUS', tr: 'tarladan dışarı (ayrılma ⟵)', col: '#a78bfa' },
      { prep: 'ὑπὸ', art: 'τῷ', noun: 'δένδρῳ', cas: '+DAT. LOCATIVUS', tr: 'ağacın altında (sabit konum)', col: '#2dd4bf' },
      { prep: 'ὑπὸ', art: 'τὸ', noun: 'ζυγόν', cas: '+ACCUSATIVUS', tr: 'boyunduruğun altına (hareket)', col: '#34d399' },
    ];
    const pr = preps[prepIdx];
    return (
      <div className="grammar-card" style={{ borderColor: 'rgba(45, 212, 191, 0.5)', background: 'rgba(45, 212, 191, 0.08)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 10 }}>
          <span style={{ color: '#5eead4', fontWeight: 900, fontSize: 13.5, display: 'inline-flex', alignItems: 'center', gap: 6 }}>
            <IconSpark size={14} /> Praepositio & Casus Pusulası — Aynı İsim, Farklı Hâl
          </span>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            {preps.map((x, i) => (
              <button
                key={i}
                type="button"
                className={`fun-btn subtle ${i === prepIdx ? 'active' : ''}`}
                onClick={() => setPrepIdx(i)}
              >
                <span className="greek">{x.prep} {x.art}</span>
              </button>
            ))}
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
          <span className="morph-piece prefix" style={{ fontSize: '1.4rem', padding: '5px 12px', borderColor: pr.col }}>{pr.prep} <small>PRAEPOSITIO</small></span>
          <span className="morph-piece stem" style={{ fontSize: '1.4rem', padding: '5px 12px' }}>{pr.art} <small>ARTICULUS</small></span>
          <span className="morph-piece ending" style={{ fontSize: '1.4rem', padding: '5px 12px' }}>{pr.noun} <small>{pr.cas}</small></span>
          <span style={{ color: pr.col, fontSize: 16, fontWeight: 900 }}>⇒ {pr.tr}</span>
        </div>
      </div>
    );
  }

  if (lessonNum === 4) {
    const cases = [
      { stem: 'ὑδρί', end: '-ᾱ', art: 'ἡ', role: 'Nom. sg. · Subiectum (ε,ι,ρ sonrası ᾱ!)', tr: 'su testisi' },
      { stem: 'ὑδρί', end: '-ᾱν', art: 'τὴν', role: 'Acc. sg. · Obiectum directum', tr: 'testiyi' },
      { stem: 'ὑδρι', end: '-ῶν', art: 'τῶν', role: 'Gen. pl. · HER ZAMAN -ῶν!', tr: 'testilerin' },
      { stem: 'ὑδρί', end: '-ᾱς', art: 'τὰς', role: 'Acc. pl. · Obiectum directum', tr: 'testileri' },
    ];
    const cs = cases[caseIdx];
    return (
      <div className="grammar-card" style={{ borderColor: 'rgba(244, 114, 182, 0.5)', background: 'rgba(244, 114, 182, 0.08)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 10 }}>
          <span style={{ color: '#f9a8d4', fontWeight: 900, fontSize: 13.5, display: 'inline-flex', alignItems: 'center', gap: 6 }}>
            <IconPuzzle size={14} /> 1. Çekim (Femininum) Kök + Ek İnceleyici (α purum)
          </span>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            {cases.map((c, i) => (
              <button
                key={i}
                type="button"
                className={`fun-btn subtle ${i === caseIdx ? 'active' : ''}`}
                onClick={() => setCaseIdx(i)}
              >
                <span className="greek">{c.art} {c.stem}{c.end.slice(1)}</span>
              </button>
            ))}
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
          <span className="morph-piece prefix" style={{ fontSize: '1.35rem', padding: '5px 12px' }}>{cs.art} <small>ARTICULUS</small></span>
          <span className="morph-piece stem" style={{ fontSize: '1.35rem', padding: '5px 12px' }}>{cs.stem} <small>KÖK</small></span>
          <span className="morph-piece ending" style={{ fontSize: '1.35rem', padding: '5px 12px' }}>{cs.end} <small>EK</small></span>
          <span style={{ color: '#fff', fontSize: 15, fontWeight: 900 }}>⇒ {cs.tr}</span>
          <span className="pill-tag pill-gold">{cs.role}</span>
        </div>
      </div>
    );
  }

  // 5. Ders Lab: -άω Contractio & αὐτός 3 Görevi
  const aContracts = [
    { left: 'ὁρά', plus: 'ει', result: 'ὁρᾷ', rule: 'α + ει → ᾷ (3. sg. · altta iota!)' },
    { left: 'ὁρά', plus: 'ομεν', result: 'ὁρῶμεν', rule: 'α + ο → ῶ (o kazanır · 1. pl.)' },
    { left: 'ὁρά', plus: 'ουσι', result: 'ὁρῶσι', rule: 'α + ου → ῶ (3. pl.)' },
    { left: 'ὁρά', plus: 'ειν', result: 'ὁρᾶν', rule: 'Infinitivus: ALTTA IOTA YOK!' },
    { left: 'βοά', plus: 'ει', result: 'βοᾷ', rule: 'α + ει → ᾷ (“bağırıyor”)' },
  ];
  const autosModes = [
    { chips: [{ t: 'οἱ ἄνδρες', s: 'SUBIECTUM', k: 'prefix' as const }, { t: 'αὐτοί', s: 'DIŞARIDA (NOM.)', k: 'stem' as const }], tr: '“Adamların BİZZAT KENDİLERİ” (vurgulayıcı)' },
    { chips: [{ t: 'ὁρᾷ', s: 'PRAEDICATUM', k: 'prefix' as const }, { t: 'αὐτόν', s: 'OBIECTUM DIR.', k: 'ending' as const }], tr: '“ONU görüyor” (3. şahıs zamiri!)' },
    { chips: [{ t: 'ὁ', s: 'ARTICULUS', k: 'prefix' as const }, { t: 'αὐτὸς', s: 'İÇERİDE!', k: 'stem' as const }, { t: 'ἀνήρ', s: 'SUBSTANTIVUM', k: 'ending' as const }], tr: '“AYNI adam” (artikelin hemen arkasında!)' },
  ];

  const ac = aContracts[l5Idx % aContracts.length];
  const am = autosModes[l5Idx % autosModes.length];

  return (
    <div className="grammar-card" style={{ borderColor: 'rgba(192, 132, 252, 0.5)', background: 'rgba(192, 132, 252, 0.08)' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 10 }}>
        <span style={{ color: '#e9d5ff', fontWeight: 900, fontSize: 13.5, display: 'inline-flex', alignItems: 'center', gap: 6 }}>
          <IconBolt size={14} /> 5. Ders Laboratuvarı — -άω Kaynaşması & αὐτός’un 3 Görevi
        </span>
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          <button
            type="button"
            className={`fun-btn subtle ${l5Mode === 'contract' ? 'active' : ''}`}
            onClick={() => { setL5Mode('contract'); setL5Idx(0); }}
          >
            -άω Kaynaşması
          </button>
          <button
            type="button"
            className={`fun-btn subtle ${l5Mode === 'autos' ? 'gold-solid' : ''}`}
            onClick={() => { setL5Mode('autos'); setL5Idx(0); }}
          >
            αὐτός’un 3 Anlamı
          </button>
        </div>
      </div>

      {l5Mode === 'contract' ? (
        <>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 10 }}>
            {aContracts.map((x, i) => (
              <button
                key={i}
                type="button"
                className={`fun-btn subtle ${i === l5Idx % aContracts.length ? 'good' : ''}`}
                onClick={() => setL5Idx(i)}
              >
                <span className="greek">{x.result}</span>
              </button>
            ))}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
            <span className="morph-piece stem" style={{ fontSize: '1.35rem', padding: '5px 12px' }}>{ac.left}-</span>
            <span style={{ fontSize: 20, color: '#5eead4', fontWeight: 900 }}>+</span>
            <span className="morph-piece ending" style={{ fontSize: '1.35rem', padding: '5px 12px' }}>-{ac.plus}</span>
            <span style={{ fontSize: 22, color: '#34d399', fontWeight: 900 }}>⟶</span>
            <span
              className="greek"
              style={{
                fontSize: '1.75rem',
                padding: '4px 16px',
                borderRadius: 14,
                background: 'rgba(52, 211, 153, 0.2)',
                border: '2px solid #34d399',
                color: '#fff',
              }}
            >
              {ac.result}
            </span>
            <span style={{ color: '#e9d5ff', fontSize: 13.5 }}>{ac.rule}</span>
          </div>
        </>
      ) : (
        <>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 10 }}>
            {['1. Bizzat kendisi', '2. Onu (3. şahıs)', '3. Aynı (artikel içi)'].map((lbl, i) => (
              <button
                key={i}
                type="button"
                className={`fun-btn subtle ${i === l5Idx % autosModes.length ? 'good' : ''}`}
                onClick={() => setL5Idx(i)}
              >
                {lbl}
              </button>
            ))}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
            {am.chips.map((c, i) => (
              <span key={i} className={`morph-piece ${c.k}`} style={{ fontSize: '1.35rem', padding: '5px 12px' }}>
                {c.t} <small>{c.s}</small>
              </span>
            ))}
            <span style={{ fontSize: 18, color: '#5eead4', fontWeight: 900 }}>⇒</span>
            <span style={{ fontSize: 15.5, fontWeight: 900, color: '#6ee7b7' }}>{am.tr}</span>
          </div>
        </>
      )}
    </div>
  );
};

export const GrammarModule: React.FC = () => {
  const [lessonIdx, setLessonIdx] = useState(0);
  const [showTerms, setShowTerms] = useState(false);
  const lesson = GRAMMAR_LESSONS[lessonIdx];

  return (
    <section className="glass-panel view-enter">
      {/* TOP BAR */}
      <div
        className="panel-topbar"
        style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap' }}
      >
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
          <span className="pill-tag pill-purple"><IconLayers size={13} /> DERS NOTLARI</span>
          <div className="seg-dock">
            {GRAMMAR_LESSONS.map((l, i) => (
              <button
                key={l.id}
                type="button"
                className={`seg-btn ${i === lessonIdx ? 'active' : ''}`}
                onClick={() => setLessonIdx(i)}
              >
                {l.number}. Ders
              </button>
            ))}
          </div>
        </div>

        <button
          type="button"
          className={`fun-btn subtle ${showTerms ? 'gold-solid' : ''}`}
          onClick={() => setShowTerms((v) => !v)}
        >
          <IconSpark size={13} />
          <span>{showTerms ? 'Hızlı Terimleri Gizle' : 'Athena Pop-up Terimler'}</span>
        </button>
      </div>

      {/* SCROLLABLE LESSON CONTENT */}
      <div className="panel-scroll">
        {showTerms && (
          <div
            className="grammar-card"
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: '8px 12px',
              alignItems: 'center',
              background: 'rgba(192, 132, 252, 0.08)',
              borderColor: 'rgba(192, 132, 252, 0.4)',
            }}
          >
            <span style={{ fontSize: 12.5, color: '#e9d5ff', fontWeight: 900 }}>Üzerine gel →</span>
            {QUICK_TERMS.map((tid) => (
              <TermTrigger key={tid} termId={tid}>
                {GLOSSARY[tid]?.label.split(' ')[0]}
              </TermTrigger>
            ))}
          </div>
        )}

        {/* BAŞLIK */}
        <div style={{ marginBottom: 14 }}>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 12, flexWrap: 'wrap' }}>
            <h2 style={{ margin: 0, fontSize: 22, fontWeight: 900, color: '#fff' }}>{lesson.title}</h2>
            <span className="greek" style={{ color: '#5eead4', fontSize: '1.15rem' }}>{lesson.greekTitle}</span>
          </div>
          <div style={{ color: 'var(--text-muted)', fontSize: 14, marginTop: 3 }}>
            {lesson.subtitle} · <span style={{ color: '#f0abfc' }}>Mor altı çizili terimlerin üzerine gelince Athena pop-up açılır!</span>
          </div>
        </div>

        {/* CANLI İNTERAKTİF LABORATUVAR */}
        <InteractiveGrammarLab lessonNum={lesson.number} />

        {/* SADELEŞTİRİLMİŞ DERS KARTLARI */}
        {lesson.blocks.map((b) => (
          <div key={b.id} className="grammar-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, marginBottom: 10, flexWrap: 'wrap' }}>
              <h3 style={{ margin: 0, fontSize: 17, fontWeight: 900, color: '#fff' }}>{b.title}</h3>
              {b.badge && <span className="pill-tag pill-cyan">{b.badge}</span>}
            </div>

            <p style={{ margin: '0 0 10px', color: 'var(--text-body)', lineHeight: 1.7 }}>
              <RichGrammarText text={b.summary} />
            </p>

            {b.formula && (
              <div
                style={{
                  padding: '9px 14px',
                  borderRadius: 12,
                  background: 'rgba(45, 212, 191, 0.11)',
                  borderLeft: '4px solid #2dd4bf',
                  color: '#99f6e4',
                  fontWeight: 800,
                  margin: '10px 0',
                  fontSize: 14,
                }}
              >
                {b.formula}
              </div>
            )}

            {b.bullets && (
              <ul style={{ margin: '8px 0 12px', paddingLeft: 20, display: 'flex', flexDirection: 'column', gap: 7 }}>
                {b.bullets.map((item, i) => (
                  <li key={i} style={{ color: 'var(--text-body)', lineHeight: 1.65 }}>
                    <RichGrammarText text={item} />
                  </li>
                ))}
              </ul>
            )}

            {b.table && (
              <div style={{ margin: '12px 0', overflowX: 'auto' }}>
                <div style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 6, fontWeight: 800 }}>
                  {b.table.title} <span style={{ color: '#f0abfc' }}>(? işaretli hücrelerin üzerine gel!)</span>
                </div>
                <table className="fun-table">
                  <thead>
                    <tr>
                      {b.table.headers.map((h, i) => (
                        <th key={i}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {b.table.rows.map((r, ri) => (
                      <tr key={ri}>
                        <td className={r.labelTip ? 'has-tip' : ''}>
                          <SimpleTooltipWrap tip={r.labelTip}>{r.label}</SimpleTooltipWrap>
                        </td>
                        {r.cells.map((cell, ci) => (
                          <td
                            key={ci}
                            className={`${cell.highlight ? 'hi' : ''} ${cell.tip ? 'has-tip' : ''}`}
                          >
                            <SimpleTooltipWrap tip={cell.tip}>
                              <span className="greek" style={{ fontSize: '1.15rem' }}>
                                {cell.text}
                              </span>
                              {cell.tip && (
                                <span
                                  style={{
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    width: 17,
                                    height: 17,
                                    borderRadius: '50%',
                                    background: 'rgba(232, 121, 249, 0.20)',
                                    color: '#f0abfc',
                                    fontSize: 11,
                                    marginLeft: 6,
                                    fontWeight: 900,
                                  }}
                                >
                                  ?
                                </span>
                              )}
                            </SimpleTooltipWrap>
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {b.examples && (
              <div style={{ marginTop: 10, display: 'flex', flexDirection: 'column', gap: 6 }}>
                {b.examples.map((ex, ei) => (
                  <div
                    key={ei}
                    style={{
                      display: 'flex',
                      flexWrap: 'wrap',
                      gap: '4px 12px',
                      alignItems: 'baseline',
                      padding: '6px 12px',
                      borderRadius: 12,
                      background: 'var(--bg-inset)',
                    }}
                  >
                    <span className="greek" style={{ fontSize: '1.15rem' }}>{ex.greek}</span>
                    <span style={{ color: '#6ee7b7', fontSize: 14 }}>
                      → <RichGrammarText text={ex.tr} />
                      {ex.note && (
                        <span style={{ color: 'var(--text-muted)', marginLeft: 8, fontSize: 12.5 }}>
                          (<RichGrammarText text={ex.note} />)
                        </span>
                      )}
                    </span>
                  </div>
                ))}
              </div>
            )}

            {b.watchOut && (
              <div
                style={{
                  marginTop: 12,
                  padding: '9px 14px',
                  borderRadius: 12,
                  background: 'rgba(244, 114, 182, 0.11)',
                  borderLeft: '4px solid #f472b6',
                  fontSize: 13.5,
                  color: '#fce7f3',
                }}
              >
                <strong style={{ color: '#f9a8d4' }}>✦ Athena Uyarısı: </strong>
                {b.watchOut}
              </div>
            )}
          </div>
        ))}

        {/* 3 SORULUK DERS SONU KONTROLÜ */}
        <GrammarLessonQuiz lessonId={lesson.id} checks={lesson.quickChecks} assistantName="Athena" />
      </div>
    </section>
  );
};
