import React, { useEffect, useRef, useState } from 'react';
import { IconCheck, IconChevronLeft, IconChevronRight, IconPen, IconRefresh } from './Icons';

export interface GreekAlphabetChar {
  upper: string;
  lower: string;
  alt?: string;
  greekName: string;
  name: string;
  sound: string;
  kind: 'vocalis' | 'consonans';
  length?: string;
  zone: 'middle' | 'ascend' | 'descend' | 'full';
  tip: string;
}

export const GREEK_ALPHABET_GUIDE: GreekAlphabetChar[] = [
  { upper: 'Α', lower: 'α', greekName: 'ἄλφα', name: 'alpha', sound: 'a', kind: 'vocalis', length: 'kısa / uzun', zone: 'middle', tip: 'Küçük α orta iki çizgi arasında kalır; tek hamlede balık/kurdele gibi çizilir.' },
  { upper: 'Β', lower: 'β', alt: 'ϐ', greekName: 'βῆτα', name: 'bēta', sound: 'b', kind: 'consonans', zone: 'full', tip: 'β üstten alta uzanır (alt çizgiye iner). ϐ biçimi asla kelime başında kullanılmaz (βέϐηλος).' },
  { upper: 'Γ', lower: 'γ', greekName: 'γάμμα', name: 'gamma', sound: 'g', kind: 'consonans', zone: 'descend', tip: 'Alt kuyruğu taban çizgisinin altına iner. γ, κ, χ, ξ önünde “ng” okunur.' },
  { upper: 'Δ', lower: 'δ', greekName: 'δέλτα', name: 'delta', sound: 'd', kind: 'consonans', zone: 'ascend', tip: 'Üst kıvrımı tavan çizgisine kadar yükselir; yuvarlak gövdesi orta satıra oturur.' },
  { upper: 'Ε', lower: 'ε', greekName: 'ἒ ψιλόν', name: 'epsilon', sound: 'e', kind: 'vocalis', length: 'DAİMA kısa (ĕ)', zone: 'middle', tip: 'Orta satırda yuvarlak ters 3 gibi yazılır; her zaman kısa ünlüdür!' },
  { upper: 'Ζ', lower: 'ζ', greekName: 'ζῆτα', name: 'zēta', sound: 'z (ds/dz)', kind: 'consonans', zone: 'full', tip: 'Üstten kıvrılıp tabanın altına küçük bir kanca ile iner.' },
  { upper: 'Η', lower: 'η', greekName: 'ἦτα', name: 'ēta', sound: 'ē', kind: 'vocalis', length: 'DAİMA uzun', zone: 'descend', tip: 'Türkçe n’ye benzer ama sağ bacağı taban çizgisinin altına uzanır! Daima uzun ünlüdür.' },
  { upper: 'Θ', lower: 'θ', alt: 'ϑ', greekName: 'θῆτα', name: 'thēta', sound: 'th', kind: 'consonans', zone: 'ascend', tip: 'Tavan çizgisine kadar uzanan dikey oval + ortadan yatay çizgi (peltek “t”).' },
  { upper: 'Ι', lower: 'ι', greekName: 'ἰῶτα', name: 'iōta', sound: 'i', kind: 'vocalis', length: 'kısa / uzun', zone: 'middle', tip: 'Noktasız! Yalnızca orta çizgi aralığında durur (altta küçük kıvrım).' },
  { upper: 'Κ', lower: 'κ', greekName: 'κάππα', name: 'kappa', sound: 'k', kind: 'consonans', zone: 'middle', tip: 'Orta iki çizgi arasında duran küçük k.' },
  { upper: 'Λ', lower: 'λ', greekName: 'λάμβδα', name: 'lambda', sound: 'l', kind: 'consonans', zone: 'ascend', tip: 'Tepe noktası üst çizgiye yükselir, iki bacağı tabana oturur.' },
  { upper: 'Μ', lower: 'μ', greekName: 'μῦ', name: 'my (mü)', sound: 'm', kind: 'consonans', zone: 'descend', tip: 'Sol dikey bacağı taban çizgisinin altına iner (İngilizce u + sol kuyruk gibi).' },
  { upper: 'Ν', lower: 'ν', greekName: 'νῦ', name: 'ny (nü)', sound: 'n', kind: 'consonans', zone: 'middle', tip: 'Latin v harfine benzer ama sağ ucu hafif kıvrıktır; orta satırda kalır.' },
  { upper: 'Ξ', lower: 'ξ', greekName: 'ξῖ', name: 'ksi', sound: 'ks', kind: 'consonans', zone: 'full', tip: 'Üstten küçük kıvrım, ortada iki yay ve altta taban altına inen kuyruk!' },
  { upper: 'Ο', lower: 'ο', greekName: 'ὂ μικρόν', name: 'omikron', sound: 'o', kind: 'vocalis', length: 'DAİMA kısa (ŏ)', zone: 'middle', tip: 'Orta satırda tam daire; her zaman kısa ünlüdür!' },
  { upper: 'Π', lower: 'π', greekName: 'πῖ', name: 'pi', sound: 'p', kind: 'consonans', zone: 'middle', tip: 'Üst yatay şapka orta üst çizgiye oturur, iki bacak tabana iner.' },
  { upper: 'Ρ', lower: 'ρ', greekName: 'ῥῶ', name: 'rhō', sound: 'r', kind: 'consonans', zone: 'descend', tip: 'Yuvarlağı orta satırda, sol kuyruğu tabanın altına iner! Kelime başında ῥ (rh) olur.' },
  { upper: 'Σ', lower: 'σ', alt: 'ς', greekName: 'σῖγμα', name: 'sigma', sound: 's', kind: 'consonans', zone: 'middle', tip: 'Başta/içte σ (orta satırda), KELİME SONUNDA ς (Final Sigma — kuyruğu alta iner!): σεισμός!' },
  { upper: 'Τ', lower: 'τ', greekName: 'ταῦ', name: 'tau', sound: 't', kind: 'consonans', zone: 'middle', tip: 'Orta satırda kalır; büyük Τ’nin yarısı yüksekliğindedir.' },
  { upper: 'Υ', lower: 'υ', greekName: 'ὖ ψιλόν', name: 'ypsilon (üpsilon)', sound: 'y (ü)', kind: 'vocalis', length: 'kısa / uzun', zone: 'middle', tip: 'Orta satırda yuvarlak tabanlı u (ν’den farklı olarak sivri değil yuvarlaktır!). Kelime başında DAİMA Ὑ/ὑ!' },
  { upper: 'Φ', lower: 'φ', greekName: 'φῖ', name: 'phi', sound: 'ph', kind: 'consonans', zone: 'descend', tip: 'Gövdesi orta satırda, dikey çizgisi taban çizgisinin altına iner.' },
  { upper: 'Χ', lower: 'χ', greekName: 'χῖ', name: 'khi', sound: 'kh', kind: 'consonans', zone: 'descend', tip: 'Çapraz kolları orta çizgiden başlayıp tabanın altına uzanır.' },
  { upper: 'Ψ', lower: 'ψ', greekName: 'ψῖ', name: 'psi', sound: 'ps', kind: 'consonans', zone: 'descend', tip: 'Üç dişli yaba biçiminde; orta dikey sapı tabanın altına iner.' },
  { upper: 'Ω', lower: 'ω', greekName: 'ὦ μέγα', name: 'ōmega', sound: 'ō', kind: 'vocalis', length: 'DAİMA uzun', zone: 'middle', tip: 'Orta satırda yuvarlak çift kavis (w değil yuvarlak ω); daima uzun ünlüdür!' },
];

const ZONE_LABELS: Record<GreekAlphabetChar['zone'], string> = {
  middle: 'Orta satır (2–3. çizgi arası)',
  ascend: 'Üst uzantılı (1–3. çizgi)',
  descend: 'Alt kuyruklu (2–4. çizgi)',
  full: 'Tam boy (1–4. çizgi)',
};

export const GreekAlphabetPad: React.FC = () => {
  const [idx, setIdx] = useState(0);
  const [showGhost, setShowGhost] = useState(true);
  const [practiced, setPracticed] = useState<Record<string, boolean>>({});
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const drawingRef = useRef(false);
  const hasStrokeRef = useRef(false);

  const ch = GREEK_ALPHABET_GUIDE[idx];

  const clearCanvas = () => {
    const cvs = canvasRef.current;
    if (!cvs) return;
    const ctx = cvs.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, cvs.width, cvs.height);
    hasStrokeRef.current = false;
  };

  useEffect(() => {
    clearCanvas();
  }, [idx]);

  const getPoint = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const cvs = canvasRef.current!;
    const rect = cvs.getBoundingClientRect();
    const scaleX = cvs.width / rect.width;
    const scaleY = cvs.height / rect.height;
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY,
    };
  };

  const onDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const cvs = canvasRef.current;
    if (!cvs) return;
    cvs.setPointerCapture(e.pointerId);
    const ctx = cvs.getContext('2d');
    if (!ctx) return;
    const pt = getPoint(e);
    drawingRef.current = true;
    ctx.strokeStyle = '#e879f9';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(pt.x, pt.y);
  };

  const onMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawingRef.current) return;
    const cvs = canvasRef.current;
    if (!cvs) return;
    const ctx = cvs.getContext('2d');
    if (!ctx) return;
    const pt = getPoint(e);
    ctx.lineTo(pt.x, pt.y);
    ctx.stroke();
    hasStrokeRef.current = true;
  };

  const onUp = () => {
    if (!drawingRef.current) return;
    drawingRef.current = false;
    if (hasStrokeRef.current) {
      setPracticed((p) => (p[ch.upper] ? p : { ...p, [ch.upper]: true }));
    }
  };

  const doneCount = Object.keys(practiced).length;

  return (
    <div style={{ maxWidth: 820, width: '100%', margin: '8px auto 0', display: 'flex', flexDirection: 'column', gap: 14 }}>
      {/* 24 HARF SEÇİCİ */}
      <div className="grammar-card" style={{ marginBottom: 0, padding: '12px 14px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8, flexWrap: 'wrap', gap: 8 }}>
          <span style={{ fontSize: 13, fontWeight: 900, color: '#e9d5ff' }}>
            <IconPen size={13} /> Alfabe Alıştırmaları · 4-Çizgili Harf Boyut & Çizim Tahtası
          </span>
          <span className="pill-tag pill-exam">Çalışılan: {doneCount} / 24</span>
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5 }}>
          {GREEK_ALPHABET_GUIDE.map((item, i) => {
            const active = i === idx;
            const done = practiced[item.upper];
            return (
              <button
                key={item.upper}
                type="button"
                className={`fun-btn subtle greek ${active ? 'active' : done ? 'good' : ''}`}
                style={{ minWidth: 50, padding: '4px 7px', fontSize: 14.5 }}
                onClick={() => setIdx(i)}
              >
                {item.upper}{item.lower}
              </button>
            );
          })}
        </div>
      </div>

      {/* AKTİF HARF BİLGİSİ + 4 ÇİZGİLİ ÇİZİM ALANI */}
      <div className="grammar-card" style={{ marginBottom: 0 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10, marginBottom: 12 }}>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 12, flexWrap: 'wrap' }}>
            <span className="greek-hero" style={{ fontSize: '2.2rem', color: '#fff' }}>
              {ch.upper} {ch.lower}{ch.alt ? ` / ${ch.alt}` : ''}
            </span>
            <span className="greek" style={{ color: '#5eead4', fontSize: '1.2rem' }}>{ch.greekName}</span>
            <span className="pill-tag pill-purple">{ch.name} → “{ch.sound}”</span>
            <span className={`pill-tag ${ch.kind === 'vocalis' ? 'pill-exam' : 'pill-cyan'}`}>
              {ch.kind === 'vocalis' ? `Vocalis · ${ch.length}` : 'Consonans'}
            </span>
          </div>

          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            <button
              type="button"
              className={`fun-btn subtle ${showGhost ? 'active' : ''}`}
              onClick={() => setShowGhost((v) => !v)}
            >
              {showGhost ? 'Kılavuz Açık' : 'Kılavuz Kapalı'}
            </button>
            <button type="button" className="fun-btn subtle" onClick={clearCanvas}>
              <IconRefresh size={13} /> Temizle
            </button>
          </div>
        </div>

        {/* 4-ÇİZGİLİ KILAVUZ + INTERAKTİF CANVAS (Alfabe Alıştırmaları.pdf birebir satır düzeni!) */}
        <div
          style={{
            position: 'relative',
            width: '100%',
            height: 210,
            borderRadius: 16,
            background: 'rgba(10, 10, 16, 0.92)',
            border: '1.5px solid var(--border-mid)',
            overflow: 'hidden',
            touchAction: 'none',
          }}
        >
          {/* 4 Kılavuz Çizgisi */}
          <svg
            viewBox="0 0 800 210"
            preserveAspectRatio="none"
            style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none' }}
          >
            {/* 1. Üst çizgi (Büyük harf & δ, θ, λ tavanı) */}
            <line x1="0" y1="34" x2="800" y2="34" stroke="rgba(192,132,252,0.45)" strokeWidth="1.5" />
            {/* 2. Orta üst kesikli çizgi (x-height) */}
            <line x1="0" y1="86" x2="800" y2="86" stroke="rgba(45,212,191,0.55)" strokeWidth="1.5" strokeDasharray="7 6" />
            {/* 3. Taban çizgisi (baseline) */}
            <line x1="0" y1="146" x2="800" y2="146" stroke="rgba(52,211,153,0.75)" strokeWidth="2" />
            {/* 4. Alt kuyruk çizgisi (β, γ, ζ, η, μ, ξ, ρ, ς, φ, χ, ψ) */}
            <line x1="0" y1="190" x2="800" y2="190" stroke="rgba(244,114,182,0.45)" strokeWidth="1.5" />
          </svg>

          {/* Sol kenar çizgi etiketleri */}
          <div style={{ position: 'absolute', left: 10, top: 18, fontSize: 10, color: '#c084fc', fontWeight: 800, pointerEvents: 'none' }}>Üst</div>
          <div style={{ position: 'absolute', left: 10, top: 70, fontSize: 10, color: '#5eead4', fontWeight: 800, pointerEvents: 'none' }}>Orta</div>
          <div style={{ position: 'absolute', left: 10, top: 130, fontSize: 10, color: '#34d399', fontWeight: 800, pointerEvents: 'none' }}>Taban</div>
          <div style={{ position: 'absolute', left: 10, top: 174, fontSize: 10, color: '#f9a8d4', fontWeight: 800, pointerEvents: 'none' }}>Alt</div>

          {/* Örnek referans + hayalet kılavuz harfler */}
          <div
            className="greek"
            style={{
              position: 'absolute',
              inset: 0,
              display: 'flex',
              alignItems: 'flex-start',
              paddingLeft: 56,
              paddingTop: 22,
              gap: 34,
              pointerEvents: 'none',
              userSelect: 'none',
            }}
          >
            <span style={{ fontSize: 112, lineHeight: '124px', color: 'rgba(255,255,255,0.88)' }}>
              {ch.upper}
            </span>
            <span style={{ fontSize: 112, lineHeight: '124px', color: 'rgba(94,234,212,0.9)' }}>
              {ch.lower}
            </span>
            {ch.alt && (
              <span style={{ fontSize: 112, lineHeight: '124px', color: 'rgba(240,171,252,0.75)' }}>
                {ch.alt}
              </span>
            )}
            {showGhost && (
              <>
                <span style={{ fontSize: 112, lineHeight: '124px', color: 'rgba(255,255,255,0.12)', marginLeft: 18 }}>
                  {ch.upper}
                </span>
                <span style={{ fontSize: 112, lineHeight: '124px', color: 'rgba(232,121,249,0.14)' }}>
                  {ch.lower}
                </span>
                <span style={{ fontSize: 112, lineHeight: '124px', color: 'rgba(232,121,249,0.10)' }}>
                  {ch.alt || ch.lower}
                </span>
              </>
            )}
          </div>

          {/* Etkileşimli çizim tuvali */}
          <canvas
            ref={canvasRef}
            width={800}
            height={210}
            style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', cursor: 'crosshair' }}
            onPointerDown={onDown}
            onPointerMove={onMove}
            onPointerUp={onUp}
            onPointerCancel={onUp}
          />
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10, marginTop: 12 }}>
          <div style={{ fontSize: 13.5, color: 'var(--text-body)' }}>
            <span className="pill-tag" style={{ marginRight: 8 }}>{ZONE_LABELS[ch.zone]}</span>
            <span style={{ color: '#e9d5ff' }}>✦ Athena:</span> {ch.tip}
          </div>

          <div style={{ display: 'flex', gap: 8 }}>
            <button
              type="button"
              className="fun-btn subtle"
              onClick={() => setIdx((i) => (i - 1 + GREEK_ALPHABET_GUIDE.length) % GREEK_ALPHABET_GUIDE.length)}
            >
              <IconChevronLeft size={14} /> Önceki
            </button>
            <button
              type="button"
              className="fun-btn good"
              onClick={() => {
                setPracticed((p) => ({ ...p, [ch.upper]: true }));
                setIdx((i) => (i + 1) % GREEK_ALPHABET_GUIDE.length);
              }}
            >
              <IconCheck size={14} /> Sonraki Harf <IconChevronRight size={14} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
