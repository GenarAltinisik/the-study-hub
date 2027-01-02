import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { GLOSSARY } from '../data/glossary';
import type { GlossaryTerm } from '../data/types';

interface PopupPosition {
  left: number;
  top: number;
  placeAbove: boolean;
}

function computePosition(rect: DOMRect, popupWidth = 370, estHeight = 340): PopupPosition {
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const margin = 14;
  let left = rect.left + rect.width / 2 - popupWidth / 2;
  left = Math.max(margin, Math.min(vw - popupWidth - margin, left));
  const spaceBelow = vh - rect.bottom - margin;
  const spaceAbove = rect.top - margin;
  const placeAbove = spaceBelow < estHeight && spaceAbove > spaceBelow;
  const top = placeAbove
    ? Math.max(margin + 40, rect.top - 10)
    : Math.min(vh - margin - Math.min(estHeight, vh - margin * 2), rect.bottom + 10);
  return { left, top, placeAbove };
}

export const TermTrigger: React.FC<{
  termId: string;
  children: React.ReactNode;
  glossary?: Record<string, GlossaryTerm>;
  assistantName?: string;
}> = ({ termId, children, glossary = GLOSSARY, assistantName = 'Athena' }) => {
  const term: GlossaryTerm | undefined = glossary[termId];
  const triggerRef = useRef<HTMLSpanElement>(null);
  const [open, setOpen] = useState(false);
  const [pinned, setPinned] = useState(false);
  const [pos, setPos] = useState<PopupPosition | null>(null);
  const hideTimer = useRef<number | null>(null);

  const updatePos = () => {
    if (!triggerRef.current) return;
    setPos(computePosition(triggerRef.current.getBoundingClientRect()));
  };

  const show = () => {
    if (hideTimer.current) window.clearTimeout(hideTimer.current);
    updatePos();
    setOpen(true);
  };

  const scheduleHide = () => {
    if (pinned) return;
    hideTimer.current = window.setTimeout(() => setOpen(false), 140);
  };

  useEffect(() => {
    if (!pinned) return;
    const onDocClick = (e: MouseEvent) => {
      if (triggerRef.current?.contains(e.target as Node)) return;
      setPinned(false);
      setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setPinned(false);
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDocClick);
      document.removeEventListener('keydown', onKey);
    };
  }, [pinned]);

  if (!term) return <>{children}</>;

  return (
    <>
      <span
        ref={triggerRef}
        className={`term-trigger ${pinned ? 'pinned' : ''}`}
        onMouseEnter={show}
        onMouseLeave={scheduleHide}
        onClick={(e) => {
          e.stopPropagation();
          updatePos();
          setPinned((p) => {
            const next = !p;
            setOpen(next);
            return next;
          });
        }}
        role="button"
        tabIndex={0}
        onFocus={show}
        onBlur={scheduleHide}
      >
        {children}
      </span>

      {open &&
        pos &&
        createPortal(
          <div
            className="athena-popup"
            style={{
              left: pos.left,
              top: pos.top,
              maxHeight: 'calc(100vh - 28px)',
              overflowY: 'auto',
              transform: pos.placeAbove ? 'translateY(-100%)' : 'none',
            }}
            onMouseEnter={() => {
              if (hideTimer.current) window.clearTimeout(hideTimer.current);
            }}
            onMouseLeave={scheduleHide}
            onMouseDown={(e) => e.stopPropagation()}
          >
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: 8,
                paddingBottom: 8,
                marginBottom: 8,
                borderBottom: '1.5px solid var(--border-soft)',
              }}
            >
              <span style={{ color: '#e9d5ff', fontWeight: 900, fontSize: 14 }}>
                ✦ {assistantName} · {term.label}
              </span>
              {term.greekOrLatin && (
                <span className="pill-tag pill-cyan" style={{ fontSize: 11 }}>
                  {term.greekOrLatin}
                </span>
              )}
            </div>

            <div style={{ color: '#fff', fontWeight: 800, marginBottom: 6 }}>{term.simple}</div>
            <div style={{ color: 'var(--text-body)', fontSize: 13, marginBottom: 8, whiteSpace: 'pre-line', fontWeight: 600 }}>
              {term.detail}
            </div>

            {term.tip && (
              <div
                style={{
                  color: '#6ee7b7',
                  fontSize: 12.5,
                  padding: '6px 10px',
                  borderRadius: 10,
                  background: 'rgba(52, 211, 153, 0.12)',
                  marginBottom: 8,
                }}
              >
                💡 {term.tip}
              </div>
            )}

            {term.examples && term.examples.length > 0 && (
              <div
                style={{
                  marginTop: 6,
                  paddingTop: 8,
                  borderTop: '1.5px dashed var(--border-soft)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 5,
                }}
              >
                {term.examples.map((ex, i) => (
                  <div key={i} style={{ display: 'flex', justifyContent: 'space-between', gap: 10, fontSize: 13 }}>
                    <span className="greek" style={{ fontSize: '1.08em' }}>{ex.greek}</span>
                    <span style={{ color: 'var(--text-muted)', textAlign: 'right' }}>{ex.tr}</span>
                  </div>
                ))}
              </div>
            )}

            <div style={{ marginTop: 8, fontSize: 11, color: 'var(--text-muted)', textAlign: 'right' }}>
              {pinned ? 'Sabitlendi · Esc ile kapat' : 'Sabitlemek için tıkla'}
            </div>
          </div>,
          document.body
        )}
    </>
  );
};

export const RichGrammarText: React.FC<{
  text: string;
  glossary?: Record<string, GlossaryTerm>;
  assistantName?: string;
}> = ({ text, glossary = GLOSSARY, assistantName = 'Athena' }) => {
  const parts = text.split(/(\{\{[^}]+\}\})/g);
  return (
    <>
      {parts.map((part, idx) => {
        const m = /^\{\{([^|}]+)\|([^}]+)\}\}$/.exec(part);
        if (!m) return <React.Fragment key={idx}>{part}</React.Fragment>;
        return (
          <TermTrigger key={idx} termId={m[1].trim()} glossary={glossary} assistantName={assistantName}>
            {m[2]}
          </TermTrigger>
        );
      })}
    </>
  );
};

export const SimpleTooltipWrap: React.FC<{
  tip?: string;
  assistantName?: string;
  className?: string;
  children: React.ReactNode;
}> = ({ tip, assistantName = 'Athena', className = '', children }) => {
  const ref = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState<PopupPosition | null>(null);

  if (!tip) return <div className={className}>{children}</div>;

  return (
    <>
      <div
        ref={ref}
        className={className}
        onMouseEnter={() => {
          if (ref.current) setPos(computePosition(ref.current.getBoundingClientRect(), 310, 120));
        }}
        onMouseLeave={() => setPos(null)}
      >
        {children}
      </div>
      {pos &&
        createPortal(
          <div
            className="athena-popup"
            style={{
              left: pos.left,
              top: pos.top,
              width: 310,
              transform: pos.placeAbove ? 'translateY(-100%)' : 'none',
              pointerEvents: 'none',
              padding: '10px 14px',
            }}
          >
            <div style={{ color: '#e9d5ff', fontSize: 12, fontWeight: 900, marginBottom: 4 }}>
              ✦ {assistantName} İpucu
            </div>
            <div style={{ color: '#fff', fontSize: 13, fontWeight: 700 }}>{tip}</div>
          </div>,
          document.body
        )}
    </>
  );
};
