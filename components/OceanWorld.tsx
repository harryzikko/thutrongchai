'use client';

import React, { useEffect, useRef } from 'react';

interface OceanWorldProps {
  driftCount: number;
  onFishBottle: () => void;
  onWriteBottle: () => void;
  onOpenMoodSheet?: () => void;
  selectedMoodLabel?: string | null;
  isModalOpen?: boolean;
  announcementBanner?: React.ReactNode;
}

export const OceanWorld: React.FC<OceanWorldProps> = ({
  driftCount,
  onFishBottle,
  onWriteBottle,
  onOpenMoodSheet,
  selectedMoodLabel,
  isModalOpen = false,
  announcementBanner
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // High-performance Canvas waves, moon, stars, and plankton
  useEffect(() => {
    const cv = canvasRef.current;
    if (!cv) return;
    const ctx = cv.getContext('2d');
    if (!ctx) return;

    let animId: number;
    let W = window.innerWidth;
    let H = window.innerHeight;
    let HOR = H * 0.4;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const hour = new Date().getHours();
    const isNight = hour < 5 || hour > 18;
    const isDawn = hour >= 5 && hour <= 7;

    let skyGradient: CanvasGradient | null = null;
    let seaGradient: CanvasGradient | null = null;
    let moonGradient: CanvasGradient | null = null;

    interface Star {
      x: number;
      y: number;
      r: number;
      p: number;
      twinkle: boolean;
    }

    interface Particle {
      x: number;
      y: number;
      r: number;
      vy: number;
      ph: number;
      a: number;
    }

    let stars: Star[] = [];
    let parts: Particle[] = [];

    const newPart = (initial: boolean): Particle => ({
      x: Math.random() * W,
      y: initial ? HOR + Math.random() * (H - HOR) : H + 10,
      r: Math.random() * 2.2 + 0.6,
      vy: Math.random() * 0.25 + 0.06,
      ph: Math.random() * 6.28,
      a: Math.random() * 0.5 + 0.25
    });

    const resize = () => {
      const isMobile = window.innerWidth <= 768;
      const dpr = isMobile
        ? Math.min(window.devicePixelRatio || 1, 1.25)
        : Math.min(window.devicePixelRatio || 1, 1.5);

      W = window.innerWidth;
      H = window.innerHeight;
      HOR = H * 0.4;

      cv.width = Math.floor(W * dpr);
      cv.height = Math.floor(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const skyTop = isNight ? '#030818' : isDawn ? '#1a2a5e' : '#0b1d4d';
      const skyBot = isNight ? '#12306a' : isDawn ? '#e88a6b' : '#1d4580';
      skyGradient = ctx.createLinearGradient(0, 0, 0, HOR);
      skyGradient.addColorStop(0, skyTop);
      skyGradient.addColorStop(1, skyBot);

      seaGradient = ctx.createLinearGradient(0, HOR, 0, H);
      seaGradient.addColorStop(0, isNight ? '#0e2a5c' : '#1d3a6e');
      seaGradient.addColorStop(1, '#040a1c');

      const mx = W * 0.72;
      const my = HOR * (isNight ? 0.5 : isDawn ? 0.8 : 0.2);
      const mr = Math.max(26, Math.min(W, H) * 0.045);
      moonGradient = ctx.createRadialGradient(mx, my, mr * 0.5, mx, my, mr * 5);
      moonGradient.addColorStop(0, isNight ? 'rgba(190,225,255,.32)' : 'rgba(255,180,100,.32)');
      moonGradient.addColorStop(1, 'rgba(190,225,255,0)');

      const starCount = isMobile ? 50 : 90;
      stars = Array.from({ length: starCount }, () => ({
        x: Math.random() * W,
        y: Math.random() * HOR,
        r: Math.random() * 1.1 + 0.3,
        p: Math.random() * 6.28,
        twinkle: Math.random() > 0.65
      }));

      const partCount = isMobile ? 16 : 28;
      parts = Array.from({ length: partCount }, () => newPart(true));
    };

    const drawWave = (i: number, t: number) => {
      const base = HOR + (i * (H - HOR)) / 6 + 6;
      const amp = 3 + i * 3.5;
      const step = W < 768 ? 16 : 14;

      ctx.beginPath();
      ctx.moveTo(0, H);
      for (let x = 0; x <= W + step; x += step) {
        const y =
          base +
          Math.sin(x * 0.012 * (1 + i * 0.15) + t * (0.6 + i * 0.15) + i * 2) * amp +
          Math.sin(x * 0.027 + t * 0.9 + i) * amp * 0.4;
        ctx.lineTo(x, y);
      }
      ctx.lineTo(W, H);
      ctx.closePath();

      ctx.fillStyle = isNight
        ? `hsla(214,72%,${20 - i * 2.6}%,.82)`
        : `hsla(210,60%,${30 - i * 2.6}%,.82)`;
      ctx.fill();

      ctx.beginPath();
      for (let x = 0; x <= W + step; x += step) {
        const y =
          base +
          Math.sin(x * 0.012 * (1 + i * 0.15) + t * (0.6 + i * 0.15) + i * 2) * amp +
          Math.sin(x * 0.027 + t * 0.9 + i) * amp * 0.4;
        x === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
      }
      ctx.strokeStyle = `rgba(150,210,255,${0.07 + i * 0.015})`;
      ctx.lineWidth = 1.2;
      ctx.stroke();
    };

    const frame = (ms: number) => {
      if (document.hidden) {
        animId = requestAnimationFrame(frame);
        return;
      }

      const t = (ms / 1000) * (reduced ? 0.3 : 1);
      ctx.globalCompositeOperation = 'source-over';

      // Sky
      if (skyGradient) {
        ctx.fillStyle = skyGradient;
        ctx.fillRect(0, 0, W, HOR + 2);
      }

      // Stars
      if (isNight && stars.length) {
        ctx.fillStyle = 'rgba(255,255,255,0.72)';
        ctx.beginPath();
        for (let i = 0; i < stars.length; i++) {
          const s = stars[i];
          if (!s.twinkle) {
            ctx.rect(s.x, s.y, s.r * 1.5, s.r * 1.5);
          }
        }
        ctx.fill();

        for (let i = 0; i < stars.length; i++) {
          const s = stars[i];
          if (s.twinkle) {
            const alpha = 0.35 + 0.65 * Math.abs(Math.sin(t * 0.8 + s.p));
            ctx.fillStyle = `rgba(255,255,255,${alpha.toFixed(2)})`;
            ctx.fillRect(s.x, s.y, s.r * 1.8, s.r * 1.8);
          }
        }
      }

      // Moon & Radial Aura
      const mx = W * 0.72;
      const my = HOR * (isNight ? 0.5 : isDawn ? 0.8 : 0.2);
      const mr = Math.max(26, Math.min(W, H) * 0.045);
      if (moonGradient) {
        ctx.fillStyle = moonGradient;
        ctx.fillRect(mx - mr * 5, my - mr * 5, mr * 10, mr * 10);
      }
      ctx.fillStyle = isNight ? '#e8f2ff' : '#ffdca8';
      ctx.beginPath();
      ctx.arc(mx, my, mr, 0, 6.28);
      ctx.fill();

      // Sea background
      if (seaGradient) {
        ctx.fillStyle = seaGradient;
        ctx.fillRect(0, HOR, W, H - HOR);
      }

      // 6 Waves
      for (let i = 0; i < 6; i++) {
        drawWave(i, t);
      }

      // Plankton particles
      ctx.globalCompositeOperation = 'lighter';
      ctx.fillStyle = 'rgba(143,227,240,0.42)';
      ctx.beginPath();
      for (let i = 0; i < parts.length; i++) {
        const p = parts[i];
        p.y -= p.vy * (reduced ? 0.3 : 1);
        p.x += Math.sin(t * 0.7 + p.ph) * 0.25;
        if (p.y < HOR * 0.3) parts[i] = newPart(false);
        ctx.rect(p.x, p.y, p.r * 2.2, p.r * 2.2);
      }
      ctx.fill();

      animId = requestAnimationFrame(frame);
    };

    window.addEventListener('resize', resize);
    resize();
    animId = requestAnimationFrame(frame);

    return () => {
      window.removeEventListener('resize', resize);
      cancelAnimationFrame(animId);
    };
  }, []);

  return (
    <div className="fixed inset-0 w-full h-full overflow-hidden select-none" style={{ zIndex: 0 }}>
      {/* 1. Canvas Horizon */}
      <canvas
        id="sea"
        ref={canvasRef}
        aria-hidden="true"
        className="fixed inset-0 w-full h-full block pointer-events-none"
        style={{ zIndex: 0 }}
      />

      {/* 2. Hidden SVG Symbols matching thutrongchai.pages.dev */}
      <svg width="0" height="0" style={{ position: 'absolute' }}>
        {/* Sailboat */}
        <symbol id="sailboat" viewBox="0 0 100 80">
          <line x1="50" y1="8" x2="50" y2="64" stroke="#8c7b6e" strokeWidth="2" />
          <path d="M52 12 L84 58 L52 58 Z" fill="rgba(255,255,255,.8)" />
          <path d="M48 20 L22 58 L48 58 Z" fill="rgba(243,232,207,.6)" />
          <path d="M50 8 L62 12 L50 15 Z" fill="#d9485f" />
          <path d="M12 60 Q50 76 88 60 L78 71 Q50 80 22 71 Z" fill="#6b4c3a" />
          <path d="M14 62 Q50 72 86 62" stroke="#b9854f" strokeWidth="1.5" fill="none" />
        </symbol>

        {/* Fishing Boat with Lantern */}
        <symbol id="fishboat" viewBox="0 0 100 60">
          <line x1="34" y1="8" x2="34" y2="40" stroke="#8c7b6e" strokeWidth="2" />
          <path d="M34 10 L34 14 L58 36" stroke="#8c7b6e" strokeWidth="1.2" fill="none" />
          <circle className="lamp" cx="34" cy="16" r="3.5" fill="#ffd98a" />
          <path d="M44 28 h18 v12 h-18 z" fill="#3b2a20" />
          <path d="M8 40 Q50 56 92 40 L82 52 Q50 60 18 52 Z" fill="#5a3d2e" />
          <path d="M10 42 Q50 52 90 42" stroke="#c99a5b" strokeWidth="1.5" fill="none" />
        </symbol>

        {/* Fish */}
        <symbol id="fish" viewBox="0 0 60 30">
          <path d="M12 15 L0 4 Q5 15 0 26 Z" fill="currentColor" opacity=".85" />
          <path d="M10 15 Q28 -3 52 15 Q28 33 10 15 Z" fill="currentColor" />
          <path d="M14 18 Q30 30 50 17 Q30 26 14 18 Z" fill="#fff" opacity=".25" />
          <path d="M26 8 Q31 0 37 7 Z" fill="currentColor" opacity=".8" />
          <path d="M32 6 Q33 15 32 24" stroke="#fff" strokeWidth="1" opacity=".25" fill="none" />
          <circle cx="43" cy="13" r="2" fill="#050b1f" />
          <circle cx="43.6" cy="12.4" r=".7" fill="#fff" />
        </symbol>

        {/* Glass Bottle */}
        <symbol id="bottle" viewBox="0 0 40 90">
          <rect x="15" y="2" width="10" height="9" rx="2" fill="#b9854f" />
          <path
            d="M16 11h8v12c0 4 11 8 11 22v32a8 8 0 0 1-8 8H13a8 8 0 0 1-8-8V45c0-14 11-18 11-22z"
            fill="rgba(180,230,240,.32)"
            stroke="#bfe9f0"
            strokeWidth="1.6"
          />
          <rect x="14" y="40" width="12" height="34" rx="2" fill="#f3e8cf" transform="rotate(-8 20 57)" />
        </symbol>
      </svg>

      {/* 3. GPU-Accelerated Floaters (Drifting Bottles) */}
      <div className="floaters">
        <div className="fb" style={{ '--top': '46%', '--size': '16px', '--dur': '150s', '--delay': '-30s', '--bob': '5.5s', '--tilt': '78deg', '--o': '0.5' } as any}>
          <svg viewBox="0 0 40 90"><use href="#bottle" /></svg>
        </div>
        <div className="fb rev" style={{ '--top': '49%', '--size': '18px', '--dur': '170s', '--delay': '-90s', '--bob': '6.5s', '--tilt': '-74deg', '--o': '0.55' } as any}>
          <svg viewBox="0 0 40 90"><use href="#bottle" /></svg>
        </div>
        <div className="fb" style={{ '--top': '55%', '--size': '24px', '--dur': '120s', '--delay': '-15s', '--bob': '4.8s', '--tilt': '70deg', '--o': '0.7' } as any}>
          <svg viewBox="0 0 40 90"><use href="#bottle" /></svg>
        </div>
        <div className="fb rev" style={{ '--top': '62%', '--size': '30px', '--dur': '105s', '--delay': '-60s', '--bob': '5.2s', '--tilt': '-80deg', '--o': '0.8' } as any}>
          <svg viewBox="0 0 40 90"><use href="#bottle" /></svg>
        </div>
        <div className="fb" style={{ '--top': '68%', '--size': '36px', '--dur': '95s', '--delay': '-45s', '--bob': '6s', '--tilt': '76deg', '--o': '0.85' } as any}>
          <svg viewBox="0 0 40 90"><use href="#bottle" /></svg>
        </div>
        <div className="fb rev" style={{ '--top': '74%', '--size': '42px', '--dur': '85s', '--delay': '-10s', '--bob': '5s', '--tilt': '-72deg', '--o': '0.9' } as any}>
          <svg viewBox="0 0 40 90"><use href="#bottle" /></svg>
        </div>
        <div className="fb" style={{ '--top': '80%', '--size': '48px', '--dur': '80s', '--delay': '-70s', '--bob': '6.8s', '--tilt': '82deg', '--o': '0.95' } as any}>
          <svg viewBox="0 0 40 90"><use href="#bottle" /></svg>
        </div>
      </div>

      {/* 4. GPU-Accelerated Sea-life (4 Boats & 5 Fish) */}
      <div className="sea-life">
        {/* Boats */}
        <div className="boat" style={{ '--top': '32%', '--size': '88px', '--dur': '130s', '--delay': '-40s', '--o': '0.65' } as any}>
          <div className="flip"><svg viewBox="0 0 100 80"><use href="#sailboat" /></svg></div>
        </div>
        <div className="boat rev" style={{ '--top': '38%', '--size': '68px', '--dur': '170s', '--delay': '-100s', '--o': '0.75' } as any}>
          <div className="flip"><svg viewBox="0 0 100 60"><use href="#fishboat" /></svg></div>
        </div>
        <div className="boat" style={{ '--top': '45%', '--size': '75px', '--dur': '150s', '--delay': '-20s', '--o': '0.7' } as any}>
          <div className="flip"><svg viewBox="0 0 100 80"><use href="#sailboat" /></svg></div>
        </div>
        <div className="boat rev" style={{ '--top': '50%', '--size': '52px', '--dur': '190s', '--delay': '-80s', '--o': '0.55' } as any}>
          <div className="flip"><svg viewBox="0 0 100 60"><use href="#fishboat" /></svg></div>
        </div>

        {/* Fish */}
        <div className="fish" style={{ '--top': '52%', '--size': '34px', '--dur': '60s', '--delay': '-12s', '--c': '#8fe3f0', '--o': '0.55', '--wig': '1.4s' } as any}>
          <div className="flip"><svg viewBox="0 0 60 30"><use href="#fish" /></svg></div>
        </div>
        <div className="fish rev" style={{ '--top': '59%', '--size': '26px', '--dur': '48s', '--delay': '-30s', '--c': '#ffb88a', '--o': '0.6', '--wig': '1.1s' } as any}>
          <div className="flip"><svg viewBox="0 0 60 30"><use href="#fish" /></svg></div>
        </div>
        <div className="fish" style={{ '--top': '67%', '--size': '44px', '--dur': '72s', '--delay': '-50s', '--c': '#b8a8ff', '--o': '0.7', '--wig': '1.8s' } as any}>
          <div className="flip"><svg viewBox="0 0 60 30"><use href="#fish" /></svg></div>
        </div>
        <div className="fish rev" style={{ '--top': '75%', '--size': '38px', '--dur': '55s', '--delay': '-5s', '--c': '#7fe8c4', '--o': '0.8', '--wig': '1.3s' } as any}>
          <div className="flip"><svg viewBox="0 0 60 30"><use href="#fish" /></svg></div>
        </div>
        <div className="fish" style={{ '--top': '84%', '--size': '54px', '--dur': '66s', '--delay': '-35s', '--c': '#ffd98a', '--o': '0.9', '--wig': '2s' } as any}>
          <div className="flip"><svg viewBox="0 0 60 30"><use href="#fish" /></svg></div>
        </div>
      </div>

      {/* 5. Poetic App Header */}
      <div
        className={`fixed top-0 inset-x-0 pt-7 px-4 flex flex-col items-center text-center pointer-events-none transition-all duration-300 ${
          isModalOpen ? 'opacity-0 pointer-events-none invisible' : 'opacity-100'
        }`}
        style={{ zIndex: 10 }}
      >
        <h1 className="font-serif text-3xl sm:text-4xl text-[#cfe6f5] font-normal tracking-wide drop-shadow-[0_0_30px_rgba(143,227,240,0.35)]">
          Thư Trong Chai
        </h1>
        <p className="text-sm sm:text-base text-[#cfe6f5] mt-1 font-light tracking-wide max-w-sm opacity-75">
          Nói với biển cả. Sẽ không ai biết là bạn.
        </p>

        {/* Live Drift Status Pill */}
        <div className="mt-3 inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-[#0a1f44]/65 border border-[#8fe3f0]/35 shadow-md backdrop-blur-md pointer-events-auto text-[#cfe6f5] text-xs sm:text-sm">
          <span>🌊</span>
          <span>{driftCount} chai đang trôi</span>
        </div>

        {/* Mood Check-in Pill */}
        {onOpenMoodSheet && (
          <button
            onClick={(e) => {
              e.stopPropagation();
              onOpenMoodSheet();
            }}
            className="mt-2 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#0a1f44]/60 hover:bg-[#0a1f44]/90 border border-[#8fe3f0]/25 text-xs text-[#8fe3f0] shadow-sm backdrop-blur-md transition-all active:scale-95 pointer-events-auto"
          >
            <span>🌿</span>
            <span>{selectedMoodLabel ? `Tâm trạng: ${selectedMoodLabel}` : 'Hôm nay bạn thế nào?'}</span>
            <span className="material-symbols-outlined text-[13px] opacity-75">expand_more</span>
          </button>
        )}

        {/* Announcement Banner */}
        {announcementBanner && (
          <div className="mt-2 w-full flex justify-center pointer-events-auto">
            {announcementBanner}
          </div>
        )}
      </div>

      {/* 6. Bottom Controls Group */}
      <div
        className={`fixed bottom-0 inset-x-0 pb-7 sm:pb-9 pt-3 flex items-center justify-center gap-3 px-4 transition-all duration-300 ${
          isModalOpen ? 'opacity-0 pointer-events-none invisible' : 'opacity-100'
        }`}
        style={{ zIndex: 10 }}
      >
        <button
          onClick={(e) => {
            e.stopPropagation();
            onWriteBottle();
          }}
          className="btn flex-1 max-w-[200px] py-3.5 px-5 rounded-full text-center font-serif text-base sm:text-lg border border-[#8fe3f0]/45 bg-[#0a1f44]/65 text-[#cfe6f5] backdrop-blur-md shadow-[0_0_24px_rgba(143,227,240,0.15)] hover:bg-[#8fe3f0]/20 hover:shadow-[0_0_30px_rgba(143,227,240,0.35)] active:scale-95 transition-all"
        >
          Thả xuống biển
        </button>

        <button
          onClick={(e) => {
            e.stopPropagation();
            onFishBottle();
          }}
          className="btn flex-1 max-w-[200px] py-3.5 px-5 rounded-full text-center font-serif text-base sm:text-lg border border-[#8fe3f0]/45 bg-[#0a1f44]/65 text-[#cfe6f5] backdrop-blur-md shadow-[0_0_24px_rgba(143,227,240,0.15)] hover:bg-[#8fe3f0]/20 hover:shadow-[0_0_30px_rgba(143,227,240,0.35)] active:scale-95 transition-all"
        >
          Vớt một chai
        </button>
      </div>
    </div>
  );
};
