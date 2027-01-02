import React, { useState } from 'react';
import { LATIN_GRAMMAR_LESSONS } from '../../data/latin/grammar';
import { LATIN_GLOSSARY } from '../../data/latin/glossary';
import { RichGrammarText } from '../../components/HoverPopup';
import { IconLayers, IconSpark } from '../../components/Icons';

type LabVerbKey = 'amo' | 'moneo' | 'lego' | 'audio' | 'capio' | 'sum' | 'possum';
type LabTense = 'praesens' | 'imperfectum' | 'futurum' | 'imperativus';

const LAB_VERBS: Record<
  LabVerbKey,
  { label: string; group: string; forms: Record<LabTense, string[]> }
> = {
  amo: {
    label: 'amo, amāre (sevmek)',
    group: '1. Grup (-āre)',
    forms: {
      praesens: ['amō', 'amās', 'amat', 'amāmus', 'amātis', 'amant'],
      imperfectum: ['amābam', 'amābas', 'amābat', 'amābamus', 'amābatis', 'amābant'],
      futurum: ['amābo', 'amābis', 'amābit', 'amābimus', 'amābitis', 'amābunt'],
      imperativus: ['amā! (2. tekil)', 'amāte! (2. çoğul)'],
    },
  },
  moneo: {
    label: 'moneo, monēre (uyarmak)',
    group: '2. Grup (-ēre)',
    forms: {
      praesens: ['moneō', 'monēs', 'monet', 'monēmus', 'monētis', 'monent'],
      imperfectum: ['monēbam', 'monēbas', 'monēbat', 'monēbamus', 'monēbatis', 'monēbant'],
      futurum: ['monēbo', 'monēbis', 'monēbit', 'monēbimus', 'monēbitis', 'monēbunt'],
      imperativus: ['monē! (2. tekil)', 'monēte! (2. çoğul)'],
    },
  },
  lego: {
    label: 'lego, legere (okumak)',
    group: '3. Grup (-ere)',
    forms: {
      praesens: ['legō', 'legis', 'legit', 'legimus', 'legitis', 'legunt'],
      imperfectum: ['legēbam', 'legēbas', 'legēbat', 'legēbamus', 'legēbatis', 'legēbant'],
      futurum: ['legam', 'legēs', 'leget', 'legēmus', 'legētis', 'legent'],
      imperativus: ['lege! (2. tekil)', 'legite! (2. çoğul)'],
    },
  },
  audio: {
    label: 'audio, audīre (işitmek)',
    group: '4. Grup (-īre)',
    forms: {
      praesens: ['audiō', 'audīs', 'audit', 'audīmus', 'audītis', 'audiunt'],
      imperfectum: ['audiēbam', 'audiēbas', 'audiēbat', 'audiēbamus', 'audiēbatis', 'audiēbant'],
      futurum: ['audiam', 'audiēs', 'audiet', 'audiēmus', 'audiētis', 'audient'],
      imperativus: ['audī! (2. tekil)', 'audīte! (2. çoğul)'],
    },
  },
  capio: {
    label: 'capio, capere (almak)',
    group: '-io’lu (3. Karma)',
    forms: {
      praesens: ['capiō', 'capis', 'capit', 'capimus', 'capitis', 'capiunt'],
      imperfectum: ['capiēbam', 'capiēbas', 'capiēbat', 'capiēbamus', 'capiēbatis', 'capiēbant'],
      futurum: ['capiam', 'capiēs', 'capiet', 'capiēmus', 'capiētis', 'capient'],
      imperativus: ['cape! (2. tekil)', 'capite! (2. çoğul)'],
    },
  },
  sum: {
    label: 'sum, esse (olmak)',
    group: 'Düzensiz',
    forms: {
      praesens: ['sum', 'es', 'est', 'sumus', 'estis', 'sunt'],
      imperfectum: ['eram', 'eras', 'erat', 'eramus', 'eratis', 'erant'],
      futurum: ['ero', 'eris', 'erit', 'erimus', 'eritis', 'erunt'],
      imperativus: ['es! (2. tekil)', 'este! (2. çoğul)'],
    },
  },
  possum: {
    label: 'possum, posse (-ebilmek)',
    group: 'Düzensiz (+ mastar)',
    forms: {
      praesens: ['possum', 'potes', 'potest', 'possumus', 'potestis', 'possunt'],
      imperfectum: ['poteram', 'poteras', 'poterat', 'poteramus', 'poteratis', 'poterant'],
      futurum: ['potero', 'poteris', 'poterit', 'poterimus', 'poteritis', 'poterunt'],
      imperativus: ['(Emir kipi kullanılmaz)'],
    },
  },
};

const PERSONS = ['1. Tekil (ben)', '2. Tekil (sen)', '3. Tekil (o)', '1. Çoğul (biz)', '2. Çoğul (siz)', '3. Çoğul (onlar)'];

export const LatinGrammarModule: React.FC = () => {
  const [lessonId, setLessonId] = useState(LATIN_GRAMMAR_LESSONS[0].id);
  const [labVerb, setLabVerb] = useState<LabVerbKey>('amo');
  const [labTense, setLabTense] = useState<LabTense>('futurum');

  const activeLesson =
    LATIN_GRAMMAR_LESSONS.find((l) => l.id === lessonId) || LATIN_GRAMMAR_LESSONS[0];
  const vizeLessons = LATIN_GRAMMAR_LESSONS.filter((l) => l.examPeriod === 'vize');
  const finalLessons = LATIN_GRAMMAR_LESSONS.filter((l) => l.examPeriod === 'final');

  return (
    <section className="glass-panel view-enter">
      <div className="panel-topbar" style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
          <span className="pill-tag pill-cyan">
            <IconLayers size={13} /> LATİNCE DERSLER (1. DÖNEM)
          </span>
          <span style={{ fontSize: 12.5, color: 'var(--text-muted)' }}>
            Altı çizili mor terimlerin üzerine gel → <strong style={{ color: '#e9d5ff' }}>Minerva pop-up</strong> açılsın!
          </span>
        </div>
        <span className={`pill-tag ${activeLesson.examPeriod === 'vize' ? 'pill-exam' : 'pill-purple'}`}>
          {activeLesson.examPeriod === 'vize' ? '★ VİZE ÜNİTESİ' : '◆ FİNAL ÜNİTESİ'} · Ders {activeLesson.number}
        </span>
      </div>

      <div className="panel-scroll">
        <div style={{ display: 'grid', gridTemplateColumns: 'minmax(220px, 260px) 1fr', gap: 16, alignItems: 'start' }}>
          {/* SOL DERS LİSTESİ */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div>
              <div style={{ fontSize: 11, fontWeight: 900, color: '#6ee7b7', letterSpacing: '0.06em', marginBottom: 6 }}>
                ★ VİZE (DERS 1–6)
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
                {vizeLessons.map((l) => (
                  <button
                    key={l.id}
                    type="button"
                    className={`text-menu-item ${l.id === activeLesson.id ? 'active' : ''}`}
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

            <div>
              <div style={{ fontSize: 11, fontWeight: 900, color: '#e9d5ff', letterSpacing: '0.06em', marginBottom: 6 }}>
                ◆ FİNAL (DERS 9–14)
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
                {finalLessons.map((l) => (
                  <button
                    key={l.id}
                    type="button"
                    className={`text-menu-item ${l.id === activeLesson.id ? 'active' : ''}`}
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

          {/* SAĞ DERS İÇERİĞİ + CANLI FİİL LABORATUVARI */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div className="grammar-card" style={{ borderColor: 'rgba(192, 132, 252, 0.38)' }}>
              <div className="greek" style={{ fontSize: 13.5, color: '#c084fc' }}>
                Ders {activeLesson.number} · {activeLesson.greekTitle}
              </div>
              <h2 style={{ margin: '4px 0 4px', fontSize: 20, color: '#fff' }}>{activeLesson.title}</h2>
              <div style={{ fontSize: 13.5, color: 'var(--text-muted)' }}>{activeLesson.subtitle}</div>
            </div>

            {activeLesson.blocks.map((blk) => (
              <div key={blk.id} className="grammar-card view-enter">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                  <h3 style={{ margin: 0, fontSize: 16, color: '#fff' }}>{blk.title}</h3>
                  {blk.badge && <span className="pill-tag pill-purple">{blk.badge}</span>}
                </div>

                <p style={{ margin: '0 0 10px', fontSize: 14, color: 'var(--text-body)' }}>
                  <RichGrammarText text={blk.summary} glossary={LATIN_GLOSSARY} assistantName="Minerva" />
                </p>

                {blk.bullets && (
                  <ul style={{ margin: '0 0 10px', paddingLeft: 18, display: 'flex', flexDirection: 'column', gap: 5, fontSize: 13.5 }}>
                    {blk.bullets.map((b, i) => (
                      <li key={i}>{b}</li>
                    ))}
                  </ul>
                )}

                {blk.table && (
                  <div style={{ marginTop: 10, overflowX: 'auto' }}>
                    <div style={{ fontSize: 12.5, fontWeight: 900, color: '#5eead4', marginBottom: 6 }}>
                      {blk.table.title}
                    </div>
                    <table className="fun-table">
                      <thead>
                        <tr>
                          {blk.table.headers.map((h, i) => (
                            <th key={i}>{h}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {blk.table.rows.map((r, ri) => (
                          <tr key={ri}>
                            <td style={{ fontWeight: 900, color: '#e9d5ff' }}>{r.label}</td>
                            {r.cells.map((c, ci) => (
                              <td
                                key={ci}
                                className="greek"
                                style={{
                                  fontSize: 13.5,
                                  color: c.highlight ? '#6ee7b7' : '#fff',
                                  background: c.highlight ? 'rgba(52, 211, 153, 0.08)' : undefined,
                                }}
                              >
                                {c.text}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}

                {blk.examples && (
                  <div style={{ marginTop: 10, display: 'flex', flexDirection: 'column', gap: 6 }}>
                    {blk.examples.map((ex, i) => (
                      <div
                        key={i}
                        style={{
                          padding: '8px 12px',
                          borderRadius: 11,
                          background: 'rgba(255,255,255,0.035)',
                          display: 'flex',
                          justifyContent: 'space-between',
                          gap: 10,
                          flexWrap: 'wrap',
                        }}
                      >
                        <span className="greek" style={{ color: '#fff', fontSize: 15 }}>
                          {ex.greek}
                        </span>
                        <span style={{ color: '#6ee7b7', fontSize: 13 }}>{ex.tr}</span>
                      </div>
                    ))}
                  </div>
                )}

                {blk.watchOut && (
                  <div
                    style={{
                      marginTop: 10,
                      padding: '9px 12px',
                      borderRadius: 11,
                      background: 'rgba(251, 113, 133, 0.10)',
                      borderLeft: '3px solid #fb7185',
                      fontSize: 13,
                      color: '#fda4af',
                    }}
                  >
                    <strong>Minerva Sınav Uyarısı:</strong> {blk.watchOut}
                  </div>
                )}
              </div>
            ))}

            {/* CANLI FİİL ÇEKİM LABORATUVARI */}
            <div className="grammar-card" style={{ borderColor: 'rgba(45, 212, 191, 0.42)', background: 'rgba(45, 212, 191, 0.05)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 10 }}>
                <span style={{ fontWeight: 900, fontSize: 14.5, color: '#5eead4' }}>
                  <IconSpark size={14} /> Canlı Latince Fiil Çekim Laboratuvarı
                </span>
                <span className="pill-tag pill-cyan">{LAB_VERBS[labVerb].group}</span>
              </div>

              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 10 }}>
                {(Object.keys(LAB_VERBS) as LabVerbKey[]).map((k) => (
                  <button
                    key={k}
                    type="button"
                    className={`fun-btn subtle ${labVerb === k ? 'active' : ''}`}
                    style={{ fontSize: 12, padding: '4px 9px' }}
                    onClick={() => setLabVerb(k)}
                  >
                    {k}
                  </button>
                ))}
              </div>

              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 12 }}>
                {(
                  [
                    ['praesens', 'Praesens (Şimdiki)'],
                    ['imperfectum', 'Imperfectum (-yordu)'],
                    ['futurum', 'Futurum I (-ecek)'],
                    ['imperativus', 'Imperativus (Emir)'],
                  ] as [LabTense, string][]
                ).map(([t, lbl]) => (
                  <button
                    key={t}
                    type="button"
                    className={`fun-btn subtle ${labTense === t ? 'good' : ''}`}
                    style={{ fontSize: 12, padding: '4px 9px' }}
                    onClick={() => setLabTense(t)}
                  >
                    {lbl}
                  </button>
                ))}
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 8 }}>
                {LAB_VERBS[labVerb].forms[labTense].map((f, i) => (
                  <div
                    key={i}
                    style={{
                      padding: '8px 12px',
                      borderRadius: 12,
                      background: 'rgba(10, 10, 15, 0.72)',
                      border: '1px solid var(--border-soft)',
                    }}
                  >
                    {labTense !== 'imperativus' && (
                      <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{PERSONS[i]}</div>
                    )}
                    <div className="greek" style={{ fontSize: 17, color: '#fff', marginTop: 2 }}>
                      {f}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
