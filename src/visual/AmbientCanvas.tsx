import React, { useEffect, useRef } from 'react';
import type { ThemePalette } from '../data/types';

interface Props {
  celebrateSignal: number;
  glitchSignal: number;
  palette: ThemePalette;
}

interface Spark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  color: string;
  life: number;
  maxLife: number;
}

const BURST_COLORS = ['#34d399', '#2dd4bf', '#c084fc', '#e879f9', '#fb7185', '#f472b6'];

const ORB_PALETTES: Record<ThemePalette, string[]> = {
  obsidian: ['rgba(168, 85, 247, 0.14)', 'rgba(236, 72, 153, 0.11)', 'rgba(45, 212, 191, 0.09)'],
  emerald: ['rgba(16, 185, 129, 0.16)', 'rgba(45, 212, 191, 0.12)', 'rgba(134, 239, 172, 0.08)'],
  crimson: ['rgba(244, 63, 94, 0.15)', 'rgba(232, 121, 249, 0.12)', 'rgba(244, 114, 182, 0.10)'],
};

/**
 * Yumuşak karanlık arka plan parlamaları + doğru cevaplarda kıvılcım efekti
 */
export const AmbientCanvas: React.FC<Props> = ({ celebrateSignal, glitchSignal, palette }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const sparksRef = useRef<Spark[]>([]);
  const paletteRef = useRef<ThemePalette>(palette);
  const mouseRef = useRef({ x: 0.5, y: 0.4 });
  const shakeRef = useRef(0);

  useEffect(() => {
    paletteRef.current = palette;
  }, [palette]);

  useEffect(() => {
    if (celebrateSignal <= 0) return;
    const w = window.innerWidth;
    const h = window.innerHeight;
    const cx = w * (0.35 + Math.random() * 0.3);
    const cy = h * (0.32 + Math.random() * 0.25);
    for (let i = 0; i < 34; i++) {
      const a = (i / 34) * Math.PI * 2 + (Math.random() - 0.5) * 0.3;
      const spd = 110 + Math.random() * 260;
      const life = 0.65 + Math.random() * 0.65;
      sparksRef.current.push({
        x: cx,
        y: cy,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd - 70,
        r: 3 + Math.random() * 4.5,
        color: BURST_COLORS[i % BURST_COLORS.length],
        life,
        maxLife: life,
      });
    }
  }, [celebrateSignal]);

  useEffect(() => {
    if (glitchSignal > 0) {
      shakeRef.current = performance.now() + 260;
    }
  }, [glitchSignal]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let w = window.innerWidth;
    let h = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      w = window.innerWidth;
      h = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(w * dpr));
      canvas.height = Math.max(1, Math.floor(h * dpr));
    };
    resize();

    const onMove = (e: PointerEvent) => {
      mouseRef.current = { x: e.clientX / Math.max(1, w), y: e.clientY / Math.max(1, h) };
    };

    window.addEventListener('resize', resize);
    window.addEventListener('pointermove', onMove, { passive: true });

    let raf = 0;
    let last = performance.now();
    let t = 0;

    const orbs = [
      { fx: 0.16, fy: 0.22, r: 340, spx: 0.22, spy: 0.17 },
      { fx: 0.84, fy: 0.28, r: 380, spx: 0.16, spy: 0.24 },
      { fx: 0.52, fy: 0.82, r: 360, spx: 0.19, spy: 0.15 },
    ];

    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      t += dt;

      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, w, h);

      const cols = ORB_PALETTES[paletteRef.current] || ORB_PALETTES.obsidian;
      const mx = (mouseRef.current.x - 0.5) * 45;
      const my = (mouseRef.current.y - 0.5) * 35;

      orbs.forEach((o, i) => {
        const cx = o.fx * w + Math.sin(t * o.spx + i * 2) * 55 + mx * (i % 2 === 0 ? 1 : -0.7);
        const cy = o.fy * h + Math.cos(t * o.spy + i * 1.7) * 45 + my * (i % 2 === 0 ? 1 : -0.7);
        const g = ctx.createRadialGradient(cx, cy, 10, cx, cy, o.r);
        g.addColorStop(0, cols[i]);
        g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(cx, cy, o.r, 0, Math.PI * 2);
        ctx.fill();
      });

      if (now < shakeRef.current) {
        const f = (shakeRef.current - now) / 260;
        ctx.fillStyle = `rgba(251, 113, 133, ${0.12 * f})`;
        ctx.fillRect(0, 0, w, h);
      }

      if (sparksRef.current.length > 0) {
        sparksRef.current = sparksRef.current.filter((sp) => {
          sp.life -= dt;
          if (sp.life <= 0) return false;
          sp.vy += 380 * dt;
          sp.vx *= Math.exp(-dt * 1.8);
          sp.x += sp.vx * dt;
          sp.y += sp.vy * dt;
          const a = Math.max(0, sp.life / sp.maxLife);
          ctx.globalAlpha = a;
          ctx.fillStyle = sp.color;
          ctx.beginPath();
          ctx.arc(sp.x, sp.y, sp.r * (0.4 + 0.6 * a), 0, Math.PI * 2);
          ctx.fill();
          return true;
        });
        ctx.globalAlpha = 1;
      }

      ctx.restore();
    };

    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onMove);
    };
  }, []);

  return <canvas ref={canvasRef} className="ambient-canvas" aria-hidden="true" />;
};
