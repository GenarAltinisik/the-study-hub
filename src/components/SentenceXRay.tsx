import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { ROLE_META } from '../data/syntaxAnalyzer';
import type { AnalyzedSentence, ClauseRole, SyntaxLink, SyntaxLinkType, SyntaxToken } from '../data/types';

export type XRayLens = 'focus' | 'roles' | 'art_adj' | 'kalip_edat' | 'morph' | 'anim';

interface Props {
  analysis: AnalyzedSentence;
  lens: XRayLens;
  animStep: number; // 1..5 when lens === 'anim'
  selectedIdx: number | null;
  hoveredIdx: number | null;
  onSelectToken: (idx: number | null) => void;
  onHoverToken: (idx: number | null) => void;
}

interface ChipRect {
  left: number;
  top: number;
  right: number;
  bottom: number;
  cx: number;
  cy: number;
  w: number;
  h: number;
}

interface ComputedArc {
  link: SyntaxLink;
  pillText: string;
  d: string;
  labelX: number;
  labelY: number;
  startX: number;
  startY: number;
  endX: number;
  endY: number;
  showLabel: boolean;
  isHot: boolean;
  isDimmed: boolean;
}

function shortArcLabel(link: SyntaxLink): string {
  switch (link.type) {
    case 'artikel_isim':
      return 'Articulus';
    case 'tamlayan':
      return 'Genetivus';
    case 'ozne_yuklem':
      return 'Subiectum → Praed.';
    case 'yuklem_nesne':
      return 'Obiectum dir.';
    case 'mastar':
      return 'Infinitivus';
    case 'sifat_isim':
      if (link.label.startsWith('Yüklem') || link.label.startsWith('Nomen')) return 'Nomen praed.';
      if (link.label.startsWith('Ortaç') || link.label.startsWith('Part')) return 'Participium';
      return 'Adiectivum';
    case 'kalip':
      return link.label.replace(' kalıbı', '').replace(' (hem…hem)', '').replace(' (ne…ne)', '');
    default:
      return link.label;
  }
}

const ANIM_STEP_ROLES: Record<number, ClauseRole[]> = {
  1: ['yuklem'],
  2: ['yuklem', 'ozne'],
  3: ['yuklem', 'ozne', 'artikel', 'sifat', 'nesne'],
  4: ['yuklem', 'ozne', 'artikel', 'sifat', 'nesne', 'kalip', 'edat', 'yer_yon', 'zarf', 'seslenme'],
  5: ['yuklem', 'ozne', 'artikel', 'sifat', 'nesne', 'kalip', 'edat', 'yer_yon', 'zarf', 'seslenme'],
};

const ANIM_STEP_LINKS: Record<number, SyntaxLinkType[]> = {
  1: [],
  2: ['ozne_yuklem'],
  3: ['artikel_isim', 'sifat_isim', 'tamlayan', 'yuklem_nesne'],
  4: ['kalip', 'edat_hal', 'mastar'],
  5: ['kalip', 'sifat_isim', 'tamlayan', 'mastar', 'edat_hal', 'artikel_isim', 'ozne_yuklem', 'yuklem_nesne'],
};

export const ANIM_STEP_DESC: Record<number, { title: string; text: string; color: string }> = {
  1: {
    title: '1. Adım · Praedicatum (Yüklem)',
    text: 'Cümleyi çözmeye hep yüklemden başla: Praedicatum verbale (çekimli fiil) veya Verbum copulativum (bağ fiil) kişi ve sayıyı hemen ele verir.',
    color: '#fb7185',
  },
  2: {
    title: '2. Adım · Subiectum (Özne)',
    text: 'Casus Nominativus’taki isim veya zamirler yükleme zümrüt yayla bağlanır: Subiectum (özne) kim/ne?',
    color: '#34d399',
  },
  3: {
    title: '3. Adım · Obiectum directum, Adiectivum & Genetivus',
    text: 'Accusativus düz tümleç (Obiectum directum), niteleyen sıfat (Adiectivum), Nomen praedicativum ve Genetivus tamlayan bağlarını takip et!',
    color: '#c084fc',
  },
  4: {
    title: '4. Adım · Coniunctio, Praepositio & Infinitivus',
    text: 'Bağlaç kalıpları (Coniunctio), edat+hâl bağları (Praepositio) ve mastar tümleçleri (Infinitivus) cümlenin iskeletini tamamlar.',
    color: '#2dd4bf',
  },
  5: {
    title: '5. Adım · Syntaxis (Tam Çözümleme)',
    text: 'Tüm öğeler ve bağlar açıldı! İstediğin kelimenin üzerine gelerek yalnızca ona bağlı sözdizimi yaylarını ışıklandırabilirsin.',
    color: '#e879f9',
  },
};

function linkVisibleInLens(link: SyntaxLink, lens: XRayLens, animStep: number, activeIdx: number | null): boolean {
  // Bir kelimeye odaklanıldıysa o kelimeye değen TÜM bağları mutlaka göster!
  if (activeIdx !== null && (link.from === activeIdx || link.to === activeIdx)) {
    return true;
  }

  switch (lens) {
    case 'focus':
      // Görsel kalabalık olmadan en öğretici yapısal bağlar (uzun atlamalı artikeller dahil!)
      if (link.type === 'kalip' || link.type === 'sifat_isim' || link.type === 'tamlayan' || link.type === 'mastar') {
        return true;
      }
      if (link.type === 'edat_hal') return true;
      if (link.type === 'artikel_isim' && Math.abs(link.to - link.from) > 1) return true;
      return false;
    case 'roles':
      return link.type === 'ozne_yuklem' || link.type === 'yuklem_nesne';
    case 'art_adj':
      return link.type === 'artikel_isim' || link.type === 'sifat_isim' || link.type === 'tamlayan';
    case 'kalip_edat':
      return link.type === 'kalip' || link.type === 'edat_hal' || link.type === 'mastar';
    case 'morph':
      // Kök+ek modunda çipler zaten parçalanır; sadece üst düzey kalıp/tamlama yaylarını hafif tut
      return link.type === 'kalip' || link.type === 'tamlayan';
    case 'anim':
      return (ANIM_STEP_LINKS[animStep] || []).includes(link.type);
  }
}

function linkPriority(t: SyntaxLinkType): number {
  switch (t) {
    case 'kalip': return 10;
    case 'tamlayan': return 9;
    case 'sifat_isim': return 8;
    case 'mastar': return 7;
    case 'edat_hal': return 6;
    case 'artikel_isim': return 5;
    case 'ozne_yuklem': return 4;
    case 'yuklem_nesne': return 3;
  }
}

export const SentenceXRay: React.FC<Props> = ({
  analysis,
  lens,
  animStep,
  selectedIdx,
  hoveredIdx,
  onSelectToken,
  onHoverToken,
}) => {
  const stageRef = useRef<HTMLDivElement>(null);
  const chipRefs = useRef<Record<number, HTMLButtonElement | null>>({});
  const leaveTimerRef = useRef<number | null>(null);
  const [rects, setRects] = useState<Record<number, ChipRect>>({});
  const [stageSize, setStageSize] = useState({ w: 800, h: 200 });

  useEffect(() => {
    return () => {
      if (leaveTimerRef.current) window.clearTimeout(leaveTimerRef.current);
    };
  }, []);

  const handleChipEnter = (idx: number) => {
    if (leaveTimerRef.current) {
      window.clearTimeout(leaveTimerRef.current);
      leaveTimerRef.current = null;
    }
    onHoverToken(idx);
  };

  const handleChipLeave = () => {
    if (leaveTimerRef.current) window.clearTimeout(leaveTimerRef.current);
    leaveTimerRef.current = window.setTimeout(() => {
      onHoverToken(null);
    }, 65);
  };

  const activeIdx = hoveredIdx !== null ? hoveredIdx : selectedIdx;

  // Aktif kelimeye doğrudan bağlı tüm komşu indeksleri topla
  const connectedSet = useMemo(() => {
    const s = new Set<number>();
    if (activeIdx === null) return s;
    s.add(activeIdx);
    for (const l of analysis.links) {
      if (l.from === activeIdx) s.add(l.to);
      if (l.to === activeIdx) s.add(l.from);
    }
    return s;
  }, [analysis.links, activeIdx]);

  const measure = () => {
    const stage = stageRef.current;
    if (!stage) return;
    const sr = stage.getBoundingClientRect();
    const next: Record<number, ChipRect> = {};
    for (const tok of analysis.tokens) {
      const el = chipRefs.current[tok.idx];
      if (!el) continue;
      const r = el.getBoundingClientRect();
      const left = r.left - sr.left;
      const top = r.top - sr.top;
      next[tok.idx] = {
        left,
        top,
        right: left + r.width,
        bottom: top + r.height,
        cx: left + r.width / 2,
        cy: top + r.height / 2,
        w: r.width,
        h: r.height,
      };
    }
    setStageSize({ w: sr.width, h: sr.height });
    setRects(next);
  };

  useLayoutEffect(() => {
    measure();
    const raf = requestAnimationFrame(measure);
    return () => cancelAnimationFrame(raf);
  }, [analysis.sentence.id, lens, animStep]);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const ro = new ResizeObserver(() => measure());
    ro.observe(stage);
    document.fonts?.ready?.then(() => measure());
    return () => ro.disconnect();
  }, [analysis.sentence.id]);

  // Görünür bağları hesapla ve matematiksel olarak %100 çakışmasız SVG Bezier yaylarına dönüştür
  const computedArcs: ComputedArc[] = useMemo(() => {
    const visible = analysis.links.filter((l) => linkVisibleInLens(l, lens, animStep, activeIdx));
    // Kısa yaylar önce (iç kavis), uzun yaylar sonra (dış kavis)
    const sorted = [...visible].sort((a, b) => {
      const spanA = Math.abs(a.to - a.from);
      const spanB = Math.abs(b.to - b.from);
      return spanA - spanB || linkPriority(b.type) - linkPriority(a.type);
    });

    const placedLabels: { x: number; y: number; w: number; h: number }[] = [];
    const upperSlots: { rowY: number; x1: number; x2: number; level: number }[] = [];
    const lowerSlots: { rowY: number; x1: number; x2: number; level: number }[] = [];
    const anchorHits: Record<string, number> = {};

    const nextAnchorOffset = (tokenIdx: number, side: 'top' | 'bottom') => {
      const key = `${tokenIdx}_${side}`;
      const n = anchorHits[key] || 0;
      anchorHits[key] = n + 1;
      if (n === 0) return 0;
      const mag = Math.ceil(n / 2) * 8;
      return n % 2 === 1 ? mag : -mag;
    };

    const arcs: ComputedArc[] = [];

    for (const link of sorted) {
      const ra = rects[link.from];
      const rb = rects[link.to];
      if (!ra || !rb) continue;

      const isHot = activeIdx !== null && (link.from === activeIdx || link.to === activeIdx);
      const isDimmed = activeIdx !== null && !isHot;
      const pillText = shortArcLabel(link);
      const estW = Math.max(54, pillText.length * 6.5 + 18);
      const estH = 21;

      const eligible =
        isHot ||
        (activeIdx === null &&
          (link.type === 'kalip' ||
            link.type === 'tamlayan' ||
            link.type === 'sifat_isim' ||
            link.type === 'mastar' ||
            (lens === 'art_adj' && Math.abs(link.to - link.from) > 1) ||
            (lens === 'kalip_edat' && link.type === 'edat_hal')));

      const sameRow = Math.abs(ra.cy - rb.cy) < 30;
      // Üst şerit: Kalıp, Sıfat, Mastar · Alt şerit: Artikel, Tamlayan, Özne→Fiil, Nesne, Edat
      const preferBottom =
        link.type === 'artikel_isim' ||
        link.type === 'tamlayan' ||
        link.type === 'ozne_yuklem' ||
        link.type === 'yuklem_nesne' ||
        link.type === 'edat_hal';

      let d = '';
      let startX = ra.cx;
      let startY = ra.top;
      let endX = rb.cx;
      let endY = rb.top;
      let labelX = (ra.cx + rb.cx) / 2;
      let labelY = ra.top - 26;
      let showLabel = false;

      if (sameRow) {
        const x1 = Math.min(ra.cx, rb.cx);
        const x2 = Math.max(ra.cx, rb.cx);
        const slots = preferBottom ? lowerSlots : upperSlots;
        const side = preferBottom ? 'bottom' : 'top';
        const dir = preferBottom ? 1 : -1;

        let level = 0;
        for (const s of slots) {
          if (Math.abs(s.rowY - ra.cy) < 30 && !(x2 < s.x1 + 8 || x1 > s.x2 - 8)) {
            level = Math.max(level, s.level + 1);
          }
        }

        const offA = nextAnchorOffset(link.from, side);
        const offB = nextAnchorOffset(link.to, side);
        const hasFloatingBelow = preferBottom && lens !== 'roles' && lens !== 'anim' && isHot;
        const bottomStartPad = hasFloatingBelow ? 26 : 3;
        startX = Math.max(ra.left + 8, Math.min(ra.right - 8, ra.cx + offA));
        endX = Math.max(rb.left + 8, Math.min(rb.right - 8, rb.cx + offB));
        startY = preferBottom ? ra.bottom + bottomStartPad : ra.top - 2;
        endY = preferBottom ? rb.bottom + bottomStartPad : rb.top - 2;

        const baseY = preferBottom ? Math.max(startY, endY) : Math.min(ra.top, rb.top);
        const midX = (startX + endX) / 2;
        const clampX = Math.max(estW / 2 + 6, Math.min(stageSize.w - estW / 2 - 6, midX));

        // Alt şerit doğrudan rol rozetinin altından başlar; üst şerit çipin üstünden kavis alır
        const baseApex = preferBottom ? (hasFloatingBelow ? 22 : 34) : 26;
        const tierStep = 26;

        // Etiket başka bir etiketle çakışıyorsa, yayı bir kademe daha aç — ASLA üst üste binmesin!
        let apex = baseApex + level * tierStep;
        if (eligible) {
          for (let tries = 0; tries < 5; tries++) {
            const candY = baseY + dir * apex;
            const collides = placedLabels.some(
              (b) => Math.abs(b.x - clampX) < (b.w + estW) / 2 + 6 && Math.abs(b.y - candY) < estH + 5
            );
            if (!collides) break;
            level++;
            apex = baseApex + level * tierStep;
          }
        }

        slots.push({ rowY: ra.cy, x1, x2, level });

        // Quadratic Bezier: ctrlY = baseY + dir * 2 * apex -> t=0.5 tepe noktası TAM baseY + dir * apex!
        const ctrlY = baseY + dir * (apex * 2);
        d = `M ${startX.toFixed(1)} ${startY.toFixed(1)} Q ${midX.toFixed(1)} ${ctrlY.toFixed(1)} ${endX.toFixed(1)} ${endY.toFixed(1)}`;
        labelX = clampX;
        labelY = baseY + dir * apex;

        if (eligible) {
          showLabel = true;
          placedLabels.push({ x: labelX, y: labelY, w: estW, h: estH });
        }
      } else {
        // Satırlar arası zarif S-yay
        const upper = ra.cy < rb.cy ? ra : rb;
        const lower = ra.cy < rb.cy ? rb : ra;
        const aIsUpper = ra.cy < rb.cy;

        startX = aIsUpper ? upper.cx : lower.cx;
        startY = aIsUpper ? upper.bottom + 3 : lower.top - 3;
        endX = aIsUpper ? lower.cx : upper.cx;
        endY = aIsUpper ? lower.top - 3 : upper.bottom + 3;

        const midY = (upper.bottom + lower.top) / 2;
        d = `M ${startX.toFixed(1)} ${startY.toFixed(1)} C ${startX.toFixed(1)} ${midY.toFixed(1)}, ${endX.toFixed(1)} ${midY.toFixed(1)}, ${endX.toFixed(1)} ${endY.toFixed(1)}`;

        const clampX = Math.max(estW / 2 + 6, Math.min(stageSize.w - estW / 2 - 6, (startX + endX) / 2));
        labelX = clampX;
        labelY = upper.bottom + (lower.top - upper.bottom) * 0.65;

        if (eligible) {
          const collides = placedLabels.some(
            (b) => Math.abs(b.x - labelX) < (b.w + estW) / 2 + 6 && Math.abs(b.y - labelY) < estH + 4
          );
          if (!collides) {
            showLabel = true;
            placedLabels.push({ x: labelX, y: labelY, w: estW, h: estH });
          } else if (isHot) {
            labelY += 24;
            showLabel = true;
            placedLabels.push({ x: labelX, y: labelY, w: estW, h: estH });
          }
        }
      }

      arcs.push({
        link,
        pillText,
        d,
        labelX,
        labelY,
        startX,
        startY,
        endX,
        endY,
        showLabel,
        isHot,
        isDimmed,
      });
    }

    // Sıcak yaylar en üst katmanda çizilsin!
    arcs.sort((a, b) => Number(a.isHot) - Number(b.isHot));
    return arcs;
  }, [analysis.links, rects, lens, animStep, activeIdx, stageSize.w]);

  const isTokenHighlightedInAnim = (tok: SyntaxToken) => {
    if (lens !== 'anim') return true;
    return (ANIM_STEP_ROLES[animStep] || []).includes(tok.role);
  };

  return (
    <div
      ref={stageRef}
      className="xray-stage"
      onClick={(e) => {
        if (e.target === stageRef.current) onSelectToken(null);
      }}
    >
      {/* ANIMATED SVG CONNECTION ARCS LAYER */}
      <svg
        className="xray-svg"
        width={stageSize.w}
        height={stageSize.h}
        viewBox={`0 0 ${Math.max(1, stageSize.w)} ${Math.max(1, stageSize.h)}`}
      >
        <defs>
          <filter id="arcGlow" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="2.6" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {computedArcs.map((arc) => {
          const opacity = arc.isDimmed ? 0.12 : arc.isHot ? 1 : 0.84;
          const strokeW = arc.isHot ? 3 : 2.1;
          return (
            <g key={arc.link.id} className="arc-group" style={{ opacity }}>
              {/* Koyu ayırıcı halo — yaylar asla birbirine karışmaz */}
              {!arc.isDimmed && (
                <path
                  d={arc.d}
                  fill="none"
                  stroke="#0e0e13"
                  strokeWidth={arc.isHot ? 7 : 5}
                  strokeOpacity={0.78}
                  strokeLinecap="round"
                />
              )}
              {/* Yumuşak parlama yolu */}
              {arc.isHot && (
                <path
                  d={arc.d}
                  fill="none"
                  stroke={arc.link.color}
                  strokeWidth={6.5}
                  strokeOpacity={0.26}
                  strokeLinecap="round"
                />
              )}
              <path
                d={arc.d}
                className={`arc-path ${arc.link.dashed || arc.isHot ? 'animated' : ''}`}
                stroke={arc.link.color}
                strokeWidth={strokeW}
                filter={arc.isHot ? 'url(#arcGlow)' : undefined}
              />
              {/* Başlangıç & bitiş bağlantı noktaları */}
              <circle
                cx={arc.startX}
                cy={arc.startY}
                r={arc.isHot ? 4 : 2.8}
                fill={arc.link.bidirectional ? arc.link.color : '#0e0e13'}
                stroke={arc.link.color}
                strokeWidth={2}
              />
              <circle
                cx={arc.endX}
                cy={arc.endY}
                r={arc.isHot ? 4.4 : 3.3}
                fill={arc.link.color}
              />
            </g>
          );
        })}

        {/* Floating Pill Labels (drawn strictly ON TOP of all curves!) */}
        {computedArcs.map((arc) => {
          if (!arc.showLabel || arc.isDimmed) return null;
          const estW = Math.max(54, arc.pillText.length * 6.5 + 18);
          return (
            <g
              key={`lbl_${arc.link.id}`}
              className="arc-label-group"
              transform={`translate(${arc.labelX.toFixed(1)}, ${arc.labelY.toFixed(1)})`}
            >
              <rect
                x={-estW / 2}
                y={-10.5}
                width={estW}
                height={21}
                rx={10.5}
                fill="#111117"
                fillOpacity={0.96}
                stroke={arc.link.color}
                strokeWidth={arc.isHot ? 1.8 : 1.2}
              />
              <text
                x={0}
                y={0.5}
                textAnchor="middle"
                dominantBaseline="central"
                fill={arc.link.color}
                fontSize={10.5}
                fontWeight={900}
                fontFamily="Nunito, Noto Sans, sans-serif"
              >
                {arc.pillText}
              </text>
            </g>
          );
        })}
      </svg>

      {/* INTERACTIVE WORD CHIPS */}
      <div className="xray-words">
        {analysis.tokens.map((tok) => {
          const roleColor = ROLE_META[tok.role].color;
          const isActive = activeIdx === tok.idx;
          const isLinked = activeIdx !== null && !isActive && connectedSet.has(tok.idx);
          const animOn = isTokenHighlightedInAnim(tok);
          const isDimmed = (activeIdx !== null && !connectedSet.has(tok.idx)) || !animOn;

          const showRoleColor =
            lens === 'roles' ||
            (lens === 'anim' && animOn) ||
            (lens === 'art_adj' && (tok.role === 'artikel' || tok.role === 'sifat' || tok.role === 'ozne' || tok.role === 'nesne' || tok.role === 'yer_yon')) ||
            (lens === 'kalip_edat' && (tok.role === 'kalip' || tok.role === 'edat'));

          const inlineRoleMode = lens === 'roles' || lens === 'anim';
          const showInlinePill = lens === 'roles' || (lens === 'anim' && animOn);
          const showFloatingPill = !inlineRoleMode && (isActive || isLinked);
          const showMorphBlocks = lens === 'morph' && tok.parts && tok.parts.length > 1;

          return (
            <button
              key={tok.idx}
              ref={(el) => {
                chipRefs.current[tok.idx] = el;
              }}
              type="button"
              className={[
                'word-chip',
                isActive ? 'is-active' : '',
                isLinked ? 'is-linked' : '',
                isDimmed ? 'is-dimmed' : '',
                showRoleColor ? 'role-colored' : '',
                tok.examFlag === 'orange' ? 'is-orange-word' : '',
              ]
                .filter(Boolean)
                .join(' ')}
              style={
                {
                  '--chip-color': roleColor,
                  '--chip-glow': `${roleColor}66`,
                } as React.CSSProperties
              }
              onMouseEnter={() => handleChipEnter(tok.idx)}
              onMouseLeave={handleChipLeave}
              onClick={(e) => {
                e.stopPropagation();
                onSelectToken(selectedIdx === tok.idx ? null : tok.idx);
              }}
            >
              {showMorphBlocks ? (
                <span className="morph-row">
                  {tok.parts!.map((mp, pi) => (
                    <span key={pi} className={`morph-piece ${mp.kind}`}>
                      <span>{mp.text}</span>
                      <small>{mp.label}</small>
                    </span>
                  ))}
                </span>
              ) : (
                <span className="chip-text">{tok.display}</span>
              )}

              {inlineRoleMode ? (
                <span
                  className="chip-role-badge"
                  style={{ opacity: showInlinePill ? 1 : 0, transition: 'opacity 0.28s ease' }}
                >
                  {tok.roleLabel}
                </span>
              ) : (
                <span
                  className={`chip-role-badge is-floating ${showFloatingPill ? 'is-visible' : ''}`}
                  aria-hidden={!showFloatingPill}
                >
                  {tok.roleLabel}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
};
