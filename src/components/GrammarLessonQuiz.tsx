import React, { useEffect, useState } from 'react';
import type { GrammarQuickCheck } from '../data/types';
import { IconCheck, IconTarget } from './Icons';

interface Props {
  lessonId: string;
  checks?: GrammarQuickCheck[];
  assistantName?: 'Athena' | 'Minerva';
}

export const GrammarLessonQuiz: React.FC<Props> = ({
  lessonId,
  checks,
  assistantName = 'Athena',
}) => {
  const [picked, setPicked] = useState<Record<number, number>>({});

  useEffect(() => {
    setPicked({});
  }, [lessonId]);

  if (!checks || checks.length === 0) return null;

  const answeredCount = Object.keys(picked).length;
  const correctCount = checks.reduce(
    (acc, q, idx) => acc + (picked[idx] === q.answerIdx ? 1 : 0),
    0
  );

  return (
    <div
      className="grammar-card"
      style={{
        borderColor: 'rgba(192, 132, 252, 0.42)',
        background: 'linear-gradient(180deg, rgba(192, 132, 252, 0.08), rgba(20, 20, 28, 0.85))',
      }}
    >
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: 10,
          flexWrap: 'wrap',
          marginBottom: 12,
        }}
      >
        <span
          style={{
            color: '#e9d5ff',
            fontWeight: 900,
            fontSize: 14.5,
            display: 'inline-flex',
            alignItems: 'center',
            gap: 7,
          }}
        >
          <IconTarget size={15} /> {assistantName} · Dersi {checks.length} Soruda Kontrol Et
        </span>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span className={`pill-tag ${answeredCount === checks.length && correctCount === checks.length ? 'pill-exam' : 'pill-purple'}`}>
            Skor: {correctCount} / {checks.length}
          </span>
          {answeredCount > 0 && (
            <button
              type="button"
              className="fun-btn subtle"
              style={{ fontSize: 11.5, padding: '3px 9px' }}
              onClick={() => setPicked({})}
            >
              Sıfırla
            </button>
          )}
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {checks.map((item, qi) => {
          const chosen = picked[qi];
          const isAnswered = chosen !== undefined;
          const isRight = chosen === item.answerIdx;
          return (
            <div
              key={qi}
              style={{
                padding: '12px 14px',
                borderRadius: 14,
                background: 'var(--bg-inset)',
                border: '1px solid var(--border-soft)',
              }}
            >
              <div style={{ fontSize: 14, fontWeight: 800, color: '#fff', marginBottom: 9 }}>
                <span style={{ color: '#c084fc', marginRight: 6 }}>{qi + 1}.</span>
                {item.q}
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 7 }}>
                {item.options.map((opt, oi) => {
                  const isThisChosen = chosen === oi;
                  const isThisCorrect = oi === item.answerIdx;
                  let cls = 'fun-btn subtle';
                  if (isAnswered) {
                    if (isThisCorrect) cls = 'fun-btn good';
                    else if (isThisChosen) cls = 'fun-btn warn';
                  }
                  return (
                    <button
                      key={oi}
                      type="button"
                      className={cls}
                      style={{
                        fontSize: 13,
                        padding: '5px 12px',
                        opacity: isAnswered && !isThisCorrect && !isThisChosen ? 0.55 : 1,
                      }}
                      onClick={() => {
                        if (isAnswered) return;
                        setPicked((prev) => ({ ...prev, [qi]: oi }));
                      }}
                    >
                      {isAnswered && isThisCorrect && <IconCheck size={12} />}
                      <span className="greek" style={{ fontSize: '1.02em' }}>{opt}</span>
                    </button>
                  );
                })}
              </div>
              {isAnswered && (
                <div
                  className="view-enter"
                  style={{
                    marginTop: 9,
                    padding: '7px 11px',
                    borderRadius: 10,
                    fontSize: 12.8,
                    background: isRight
                      ? 'rgba(52, 211, 153, 0.12)'
                      : 'rgba(251, 113, 133, 0.12)',
                    color: isRight ? '#6ee7b7' : '#fda4af',
                    borderLeft: `3px solid ${isRight ? '#34d399' : '#fb7185'}`,
                  }}
                >
                  <strong>{isRight ? '✓ Doğru!' : '× Dikkat:'}</strong> {item.explain}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
