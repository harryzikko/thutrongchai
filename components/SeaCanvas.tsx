'use client';

import React, { useEffect, useRef } from 'react';

interface SeaCanvasProps {
  className?: string;
}

export const SeaCanvas: React.FC<SeaCanvasProps> = ({ className = '' }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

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

    interface Fog {
      x: number;
      y: number;
      r: number;
      a: number;
    }

    let stars: Star[] = [];
    let parts: Particle[] = [];
    let fog: Fog[] = [];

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

      const starCount = isMobile ? 60 : 100;
      stars = Array.from({ length: starCount }, () => ({
        x: Math.random() * W,
        y: Math.random() * HOR,
        r: Math.random() * 1.1 + 0.3,
        p: Math.random() * 6.28,
        twinkle: Math.random() > 0.65
      }));

      const partCount = isMobile ? 18 : 32;
      parts = Array.from({ length: partCount }, () => newPart(true));

      fog = Array.from({ length: 6 }, () => ({
        x: Math.random() * W,
        y: HOR + Math.random() * (H - HOR),
        r: Math.random() * 70 + 40,
        a: Math.random() * 0.07
      }));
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

      // Moon & Aura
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

      // Low night sea fog
      if (isNight && hour < 4 && fog.length) {
        ctx.globalCompositeOperation = 'screen';
        for (let i = 0; i < fog.length; i++) {
          const f = fog[i];
          f.x += 0.1;
          if (f.x > W + f.r) f.x = -f.r;
          const rg = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, f.r);
          rg.addColorStop(0, `rgba(200, 220, 255, ${f.a})`);
          rg.addColorStop(1, 'transparent');
          ctx.fillStyle = rg;
          ctx.beginPath();
          ctx.arc(f.x, f.y, f.r, 0, 6.28);
          ctx.fill();
        }
      }

      // Bioluminescent marine fireflies / plankton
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
    <canvas
      id="sea"
      ref={canvasRef}
      aria-hidden="true"
      className={`fixed inset-0 w-full h-full block pointer-events-none ${className}`}
      style={{ zIndex: 0 }}
    />
  );
};
