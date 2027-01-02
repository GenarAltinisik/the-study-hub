import React, { useState } from 'react';
import { GRAMMAR_LESSONS } from '../data/grammar';
import { GLOSSARY } from '../data/glossary';
import { RichGrammarText, SimpleTooltipWrap, TermTrigger } from '../components/HoverPopup';
import { GrammarLessonQuiz } from '../components/GrammarLessonQuiz';
import { GREEK_ALPHABET_GUIDE } from '../components/GreekAlphabetPad';
import { IconBolt, IconLayers, IconPuzzle, IconSpark, IconTarget } from '../components/Icons';

const QUICK_TERMS = [
  'linear_b',
  'lehceler',
  'phoinikeia',
  'digamma',
  'polis_asty',
  'agora_khora',
  'panhellenizm',
  'eu_zen',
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

const VOWEL_SPIRITUS: Record<string, { lenis?: string; asper: string; lenisRead?: string; asperRead: string; note?: string }> = {
  Α: { lenis: 'Ἀ / ἀ', asper: 'Ἁ / ἁ', lenisRead: 'a', asperRead: 'ha' },
  Ε: { lenis: 'Ἐ / ἐ', asper: 'Ἑ / ἑ', lenisRead: 'e', asperRead: 'he' },
  Η: { lenis: 'Ἠ / ἠ', asper: 'Ἡ / ἡ', lenisRead: 'ē', asperRead: 'hē' },
  Ι: { lenis: 'Ἰ / ἰ', asper: 'Ἱ / ἱ', lenisRead: 'i', asperRead: 'hi' },
  Ο: { lenis: 'Ὀ / ὀ', asper: 'Ὁ / ὁ', lenisRead: 'o', asperRead: 'ho' },
  Υ: { asper: 'Ὑ / ὑ', asperRead: 'hü', note: 'Kelime başındaki Ypsilon DAİMA spiritus asper (῾) alır!' },
  Ω: { lenis: 'Ὠ / ὠ', asper: 'Ὡ / ὡ', lenisRead: 'ō', asperRead: 'hō' },
};

type PolisLayerId = 'akropolis' | 'asty' | 'agora' | 'khora' | 'polis_vs_asty';

const POLIS_LAYERS: Record<
  PolisLayerId,
  { title: string; greek: string; badge: string; desc: string; examTip: string; color: string }
> = {
  akropolis: {
    title: 'Akropolis (En Üst Kent)',
    greek: 'ἀκρόπολις (ἄκρος + πόλις)',
    badge: 'SURLARIN İÇİ · TEPE',
    desc: 'Polis’in en yüksek ve en korunaklı tepesi. Dinsel yaşamın merkezi olan tapınaklar buradadır; savaş durumunda halkın çekildiği son sığınaktır ve çevresi surlarla korunur.',
    examTip: 'Etimoloji: ἄκρος (“en üstteki, en tepedeki”) + πόλις.',
    color: '#e879f9',
  },
  asty: {
    title: 'Asty (Kent Merkezi)',
    greek: 'ἄστυ',
    badge: 'SURLARIN İÇİ · MERKEZ',
    desc: 'Akropolis’in altında yer alan surlarla çevrili kent merkezi. Evler, kamu binaları, tiyatro, stadion, dükkânlar, liman, Prytaneis’in yuvarlak kamu binası (tholos) ve agora buradadır.',
    examTip: 'Atinalılar kent anlamında ἄστυ kullanmıştır (tıpkı Romalıların “urbs” demesi gibi).',
    color: '#2dd4bf',
  },
  agora: {
    title: 'Agora & Tholos',
    greek: 'ἀγορά · θόλος',
    badge: 'ASTY’NİN KALBİ',
    desc: 'Agora; yurttaşların buluştuğu, ticari/ekonomik etkinliklerin yürütüldüğü, politik konuşmaların yapıldığı, kamu gösterilerinin sunulduğu etrafı dükkânlarla çevrili kent meydanıdır. Tholos ise Prytaneis’in yuvarlak kamu binasıdır.',
    examTip: 'Elçilik kurumu = proksenia; Prytaneis’in yuvarlak binası = tholos!',
    color: '#f472b6',
  },
  khora: {
    title: 'Khora & Agroslar (Kırsal Alan)',
    greek: 'χώρα · ἀγρός',
    badge: 'SURLARIN DIŞI · TARIM',
    desc: 'Surların dışında kalan, içinde ekim-dikim işlerinin yapıldığı ἀγρός’ların (tarlaların) bulunduğu kırsal alandır. Polis’e dâhildir ve surların içi kadar yaşamsal öneme sahiptir!',
    examTip: 'Formül: πόλις = ἀκρόπολις + ἄστυ + χώρα (üçünün toplamı!).',
    color: '#34d399',
  },
  polis_vs_asty: {
    title: 'Polis vs Asty & Eu Zēn',
    greek: 'πόλις ↔ ἄστυ · εὖ ζῆν',
    badge: 'SINAV AYRIMI',
    desc: 'Eğer ἄστυ ve πόλις birlikte kullanılmışsa: ἄστυ maddi anlamda içinde binalar bulunan kenti, πόλις ise yurttaş topluluğunu ifade eder. Aristoteles’e göre polis yalnız yaşam değil “iyi bir yaşam” (eu zēn) uğruna vardır!',
    examTip: 'M.Ö. 5. yy’da nüfusu 300.000’i aşan yalnız iki polis vardı: Atina ve Sparta!',
    color: '#c084fc',
  },
};

/**
 * Her dersin başında konuyu görsel efektlerle sezdiren minik interaktif laboratuvar!
 */
const InteractiveGrammarLab: React.FC<{ lessonNum: number }> = ({ lessonNum }) => {
  const [alphaIdx, setAlphaIdx] = useState(0);
  const [polisLayer, setPolisLayer] = useState<PolisLayerId>('akropolis');
  const [contractIdx, setContractIdx] = useState(0);
  const [adjMode, setAdjMode] = useState<'attr' | 'pred'>('attr');
  const [prepIdx, setPrepIdx] = useState(0);
  const [caseIdx, setCaseIdx] = useState(0);
  const [l5Mode, setL5Mode] = useState<'contract' | 'autos'>('contract');
  const [l5Idx, setL5Idx] = useState(0);

  if (lessonNum === 0) {
    const ch = GREEK_ALPHABET_GUIDE[alphaIdx];
    const sp = VOWEL_SPIRITUS[ch.upper];
    return (
      <div className="grammar-card" style={{ borderColor: 'rgba(192, 132, 252, 0.5)', background: 'rgba(192, 132, 252, 0.08)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 10 }}>
          <span style={{ color: '#e9d5ff', fontWeight: 900, fontSize: 13.5, display: 'inline-flex', alignItems: 'center', gap: 6 }}>
            <IconSpark size={14} /> Canlı 24 Harf & Spīritus İnceleyici (Harfe Tıkla!)
          </span>
          <span className="pill-tag pill-cyan">
            {ch.kind === 'vocalis' ? `7 Ünlü (Vocalis) · ${ch.length}` : '17 Ünsüz (Consonans)'}
          </span>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5, marginBottom: 12 }}>
          {GREEK_ALPHABET_GUIDE.map((item, i) => (
            <button
              key={item.upper}
              type="button"
              className={`fun-btn subtle greek ${i === alphaIdx ? 'active' : item.kind === 'vocalis' ? '' : ''}`}
              style={{
                minWidth: 42,
                padding: '3px 6px',
                fontSize: 14,
                borderColor: i !== alphaIdx && item.kind === 'vocalis' ? 'rgba(52, 211, 153, 0.45)' : undefined,
              }}
              onClick={() => setAlphaIdx(i)}
            >
              {item.upper}{item.lower}
            </button>
          ))}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 14, flexWrap: 'wrap' }}>
          <span
            className="greek"
            style={{
              fontSize: '2.1rem',
              padding: '6px 16px',
              borderRadius: 14,
              background: 'rgba(10, 10, 16, 0.85)',
              border: '2px solid rgba(192, 132, 252, 0.55)',
              color: '#fff',
            }}
          >
            {ch.upper} {ch.lower}{ch.alt ? ` · ${ch.alt}` : ''}
          </span>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 4, flex: '1 1 280px' }}>
            <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
              <span className="greek" style={{ color: '#5eead4', fontSize: 17 }}>{ch.greekName}</span>
              <span style={{ color: '#fff', fontWeight: 900 }}>{ch.name}</span>
              <span className="pill-tag pill-exam">Okunuş: “{ch.sound}”</span>
            </div>
            <div style={{ fontSize: 13.2, color: 'var(--text-body)' }}>{ch.tip}</div>
            {sp && (
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 4 }}>
                {sp.lenis && (
                  <span className="pill-tag">
                    Lenis (᾿): <strong className="greek" style={{ marginLeft: 4, color: '#fff' }}>{sp.lenis}</strong> = {sp.lenisRead}
                  </span>
                )}
                <span className="pill-tag pill-purple">
                  Asper (῾): <strong className="greek" style={{ marginLeft: 4, color: '#fff' }}>{sp.asper}</strong> = {sp.asperRead}
                </span>
                {sp.note && <span className="pill-tag pill-orange">{sp.note}</span>}
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  if (lessonNum === 6) {
    const active = POLIS_LAYERS[polisLayer];
    return (
      <div className="grammar-card" style={{ borderColor: 'rgba(45, 212, 191, 0.5)', background: 'rgba(45, 212, 191, 0.06)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 10 }}>
          <span style={{ color: '#5eead4', fontWeight: 900, fontSize: 13.5, display: 'inline-flex', alignItems: 'center', gap: 6 }}>
            <IconTarget size={14} /> İnteraktif Polis Katman Haritası (Bölgelere Tıkla!)
          </span>
          <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap' }}>
            {(
              [
                ['akropolis', 'Akropolis'],
                ['asty', 'Asty'],
                ['agora', 'Agora & Tholos'],
                ['khora', 'Khora (Tarlalar)'],
                ['polis_vs_asty', 'Polis vs Asty'],
              ] as [PolisLayerId, string][]
            ).map(([id, lbl]) => (
              <button
                key={id}
                type="button"
                className={`fun-btn subtle ${polisLayer === id ? 'active' : ''}`}
                style={{ fontSize: 12, padding: '4px 9px' }}
                onClick={() => setPolisLayer(id)}
              >
                {lbl}
              </button>
            ))}
          </div>
        </div>

        <div className="polis-lab-grid">
          {/* Özel İnteraktif SVG Polis Şeması (Mavi/Sarı YOK!) */}
          <svg viewBox="0 0 360 220" style={{ width: '100%', height: 'auto', borderRadius: 14, background: 'rgba(9, 9, 14, 0.92)', border: '1px solid var(--border-soft)' }}>
            {/* Dış Bölge: KHORA (Kırsal alan + tarlalar) */}
            <rect
              x="10" y="10" width="340" height="200" rx="16"
              fill={polisLayer === 'khora' ? 'rgba(52, 211, 153, 0.22)' : 'rgba(52, 211, 153, 0.08)'}
              stroke={polisLayer === 'khora' ? '#34d399' : 'rgba(52, 211, 153, 0.4)'}
              strokeWidth={polisLayer === 'khora' ? 2.5 : 1.2}
              style={{ cursor: 'pointer', transition: 'all 0.2s' }}
              onClick={() => setPolisLayer('khora')}
            />
            <text x="24" y="30" fill="#6ee7b7" fontSize="11" fontWeight="900" style={{ pointerEvents: 'none' }}>χώρα · KHORA (sur dışı ἀγρός tarlaları)</text>

            {/* Orta Surlu Alan: ASTY */}
            <rect
              x="44" y="44" width="272" height="148" rx="16"
              fill={polisLayer === 'asty' ? 'rgba(45, 212, 191, 0.22)' : 'rgba(45, 212, 191, 0.08)'}
              stroke={polisLayer === 'asty' ? '#2dd4bf' : 'rgba(45, 212, 191, 0.48)'}
              strokeWidth={polisLayer === 'asty' ? 2.5 : 1.5}
              strokeDasharray="6 4"
              style={{ cursor: 'pointer', transition: 'all 0.2s' }}
              onClick={() => setPolisLayer('asty')}
            />
            <text x="58" y="64" fill="#5eead4" fontSize="11" fontWeight="900" style={{ pointerEvents: 'none' }}>ἄστυ · ASTY (surlar, evler, tiyatro, stadion, liman)</text>

            {/* Üst Tepe Surlu Alan: AKROPOLIS */}
            <rect
              x="74" y="76" width="110" height="58" rx="12"
              fill={polisLayer === 'akropolis' ? 'rgba(232, 121, 249, 0.28)' : 'rgba(232, 121, 249, 0.11)'}
              stroke={polisLayer === 'akropolis' ? '#e879f9' : 'rgba(232, 121, 249, 0.5)'}
              strokeWidth={polisLayer === 'akropolis' ? 2.5 : 1.4}
              style={{ cursor: 'pointer', transition: 'all 0.2s' }}
              onClick={() => setPolisLayer('akropolis')}
            />
            <text x="129" y="102" textAnchor="middle" fill="#f5d0fe" fontSize="11.5" fontWeight="900" style={{ pointerEvents: 'none' }}>ἀκρόπολις</text>
            <text x="129" y="118" textAnchor="middle" fill="#e9d5ff" fontSize="9.5" style={{ pointerEvents: 'none' }}>Dinsel tepe · Sığınak</text>

            {/* AGORA & THOLOS */}
            <rect
              x="198" y="84" width="102" height="58" rx="12"
              fill={polisLayer === 'agora' ? 'rgba(244, 114, 182, 0.28)' : 'rgba(244, 114, 182, 0.11)'}
              stroke={polisLayer === 'agora' ? '#f472b6' : 'rgba(244, 114, 182, 0.5)'}
              strokeWidth={polisLayer === 'agora' ? 2.5 : 1.4}
              style={{ cursor: 'pointer', transition: 'all 0.2s' }}
              onClick={() => setPolisLayer('agora')}
            />
            <text x="249" y="110" textAnchor="middle" fill="#fbcfe8" fontSize="11.5" fontWeight="900" style={{ pointerEvents: 'none' }}>ἀγορά · θόλος</text>
            <text x="249" y="126" textAnchor="middle" fill="#fce7f3" fontSize="9.5" style={{ pointerEvents: 'none' }}>Meydan & Prytaneis</text>

            {/* Alt Özet Şeridi: POLIS */}
            <rect
              x="64" y="152" width="232" height="28" rx="9"
              fill={polisLayer === 'polis_vs_asty' ? 'rgba(192, 132, 252, 0.30)' : 'rgba(192, 132, 252, 0.12)'}
              stroke={polisLayer === 'polis_vs_asty' ? '#c084fc' : 'rgba(192, 132, 252, 0.4)'}
              strokeWidth="1.5"
              style={{ cursor: 'pointer' }}
              onClick={() => setPolisLayer('polis_vs_asty')}
            />
            <text x="180" y="170" textAnchor="middle" fill="#fff" fontSize="10.5" fontWeight="900" style={{ pointerEvents: 'none' }}>
              πόλις = ἀκρόπολις + ἄστυ + χώρα (Yurttaş Topluluğu)
            </text>
          </svg>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
              <span className="pill-tag pill-purple" style={{ borderColor: active.color, color: active.color }}>{active.badge}</span>
              <span className="greek" style={{ color: '#fff', fontSize: 17 }}>{active.greek}</span>
            </div>
            <div style={{ fontSize: 16.5, fontWeight: 900, color: '#fff' }}>{active.title}</div>
            <div style={{ fontSize: 13.8, color: 'var(--text-body)', lineHeight: 1.6 }}>{active.desc}</div>
            <div style={{ fontSize: 12.8, color: '#6ee7b7', background: 'rgba(52, 211, 153, 0.10)', padding: '7px 11px', borderRadius: 10, borderLeft: '3px solid #34d399' }}>
              ✦ Sınav İpucu: {active.examTip}
            </div>
          </div>
        </div>
      </div>
    );
  }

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
  const [lessonId, setLessonId] = useState(GRAMMAR_LESSONS[0].id);
  const [showTerms, setShowTerms] = useState(false);
  const lesson = GRAMMAR_LESSONS.find((l) => l.id === lessonId) || GRAMMAR_LESSONS[0];

  const introLessons = GRAMMAR_LESSONS.filter((l) => l.number === 0 || l.number === 6);
  const grammarLessons = GRAMMAR_LESSONS.filter((l) => l.number >= 1 && l.number <= 5);
  const isIntro = lesson.number === 0 || lesson.number === 6;

  return (
    <section className="glass-panel view-enter">
      {/* TOP BAR — Latince Dersler ile birebir aynı tek satır düzen */}
      <div
        className="panel-topbar"
        style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap' }}
      >
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
          <span className="pill-tag pill-purple"><IconLayers size={13} /> YUNANCA DERSLER</span>
          <span className={`pill-tag ${isIntro ? 'pill-exam' : 'pill-cyan'}`}>
            {lesson.number === 0
              ? '★ GİRİŞ & ALFABE'
              : lesson.number === 6
              ? '★ POLİS, ASTY & PANHELLENİZM'
              : `◆ ATHENAZE · ${lesson.number}. DERS`}
          </span>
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

        <div className="grammar-split">
          {/* SOL DERS MENÜSÜ — Latince Dersler ile birebir aynı yan menü */}
          <div className="grammar-sidebar">
            <div>
              <div
                style={{
                  fontSize: 11,
                  fontWeight: 900,
                  color: '#6ee7b7',
                  letterSpacing: '0.06em',
                  marginBottom: 6,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 5,
                }}
              >
                <IconTarget size={12} /> ★ GİRİŞ & KÜLTÜR
              </div>
              <div className="grammar-sidebar-list">
                {introLessons.map((l) => (
                  <button
                    key={l.id}
                    type="button"
                    className={`text-menu-item ${l.id === lesson.id ? 'active' : ''}`}
                    onClick={() => setLessonId(l.id)}
                  >
                    <div style={{ fontSize: 12.5, fontWeight: 900, color: '#fff', textAlign: 'left' }}>
                      {l.number === 0 ? 'Giriş & Alfabe' : 'Polis, Asty & Panhellenizm'}
                    </div>
                    <div className="greek" style={{ fontSize: 11.5, color: 'var(--text-muted)', textAlign: 'left' }}>
                      {l.greekTitle}
                    </div>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div
                style={{
                  fontSize: 11,
                  fontWeight: 900,
                  color: '#e9d5ff',
                  letterSpacing: '0.06em',
                  marginBottom: 6,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 5,
                }}
              >
                <IconPuzzle size={12} /> ◆ ATHENAZE (DERS 1–5)
              </div>
              <div className="grammar-sidebar-list">
                {grammarLessons.map((l) => (
                  <button
                    key={l.id}
                    type="button"
                    className={`text-menu-item ${l.id === lesson.id ? 'active' : ''}`}
                    onClick={() => setLessonId(l.id)}
                  >
                    <div style={{ fontSize: 12.5, fontWeight: 900, color: '#fff', textAlign: 'left' }}>
                      Ders {l.number} · {l.title}
                    </div>
                    <div className="greek" style={{ fontSize: 11.5, color: 'var(--text-muted)', textAlign: 'left' }}>
                      {l.greekTitle}
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* SAĞ DERS İÇERİĞİ */}
          <div style={{ minWidth: 0 }}>
            {/* BAŞLIK */}
            <div style={{ marginBottom: 14 }}>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: 12, flexWrap: 'wrap' }}>
                <h2 style={{ margin: 0, fontSize: 21, fontWeight: 900, color: '#fff' }}>{lesson.title}</h2>
                <span className="greek" style={{ color: '#5eead4', fontSize: '1.1rem' }}>{lesson.greekTitle}</span>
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
        </div>
      </div>
    </section>
  );
};
