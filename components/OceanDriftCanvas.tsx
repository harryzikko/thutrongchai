'use client';

import React, { useRef, useEffect, useState, useCallback } from 'react';

interface OceanDriftCanvasProps {
  driftCount: number;
  onFishBottle: () => void;
  isAudioPlaying?: boolean;
}

interface BottlePhysics {
  id: number;
  baseXPercent: number; // 0..100
  baseYOffset: number; // base Y position offset
  layer: 'mid' | 'front';
  scale: number;
  driftSpeed: number;
  driftAmplitude: number;
  phaseOffset: number;
  title: string;
  hint: string;
}

interface Ripple {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  opacity: number;
  speed: number;
}

interface Plankton {
  x: number;
  y: number;
  radius: number;
  baseAlpha: number;
  pulseSpeed: number;
  vy: number;
  vx: number;
  color: string;
}

export const OceanDriftCanvas: React.FC<OceanDriftCanvasProps> = ({
  driftCount,
  onFishBottle,
  isAudioPlaying = false
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  const [hoveredBottleId, setHoveredBottleId] = useState<number | null>(null);
  const [bottleTransforms, setBottleTransforms] = useState<
    Record<number, { x: number; y: number; angle: number; scale: number; opacity: number }>
  >({});

  // 4 thoughtfully spaced message bottles drifting on the open ocean
  const bottlesRef = useRef<BottlePhysics[]>([
    {
      id: 1,
      baseXPercent: 22,
      baseYOffset: 15,
      layer: 'front',
      scale: 1.05,
      driftSpeed: 0.4,
      driftAmplitude: 10,
      phaseOffset: 0.2,
      title: 'Tâm tư gửi biển',
      hint: 'Chạm để vớt'
    },
    {
      id: 2,
      baseXPercent: 46,
      baseYOffset: 32,
      layer: 'front',
      scale: 0.95,
      driftSpeed: 0.5,
      driftAmplitude: 14,
      phaseOffset: 2.1,
      title: 'Lời nhắn vô danh',
      hint: 'Chạm để vớt'
    },
    {
      id: 3,
      baseXPercent: 72,
      baseYOffset: -4,
      layer: 'mid',
      scale: 0.88,
      driftSpeed: 0.35,
      driftAmplitude: 8,
      phaseOffset: 4.3,
      title: 'Gửi người xa lạ',
      hint: 'Chạm để vớt'
    },
    {
      id: 4,
      baseXPercent: 88,
      baseYOffset: 24,
      layer: 'front',
      scale: 0.8,
      driftSpeed: 0.6,
      driftAmplitude: 12,
      phaseOffset: 1.4,
      title: 'Khơi xa tĩnh lặng',
      hint: 'Chạm để vớt'
    }
  ]);

  // Click ripples state
  const ripplesRef = useRef<Ripple[]>([]);
  // Bioluminescent plankton particles
  const planktonRef = useRef<Plankton[]>([]);

  // Initialize plankton
  useEffect(() => {
    const colors = ['#7dede2', '#5fd1c6', '#9efcf2', '#d6e3ff'];
    const particles: Plankton[] = [];
    for (let i = 0; i < 28; i++) {
      particles.push({
        x: Math.random() * 400,
        y: Math.random() * 260,
        radius: Math.random() * 1.6 + 0.6,
        baseAlpha: Math.random() * 0.7 + 0.2,
        pulseSpeed: Math.random() * 2 + 1,
        vy: -(Math.random() * 0.25 + 0.1),
        vx: (Math.random() - 0.5) * 0.2,
        color: colors[Math.floor(Math.random() * colors.length)]
      });
    }
    planktonRef.current = particles;
  }, []);

  // Main rendering animation loop using HTML5 Canvas & synchronized bottle transforms
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    let startTime = performance.now();

    // Responsive Canvas sizing with Device Pixel Ratio for ultra-crisp rendering
    const handleResize = () => {
      const container = containerRef.current;
      if (!container || !canvas) return;
      const rect = container.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);

      canvas.width = rect.width * dpr;
      canvas.height = rect.height * dpr;
      canvas.style.width = `${rect.width}px`;
      canvas.style.height = `${rect.height}px`;
      ctx.scale(dpr, dpr);
    };

    handleResize();
    window.addEventListener('resize', handleResize);

    // Multi-harmonic fluid wave function
    const getWaveY = (x: number, t: number, layer: 'back' | 'mid' | 'front'): number => {
      const container = containerRef.current;
      const h = container ? container.clientHeight : 256;
      const baseHorizon = h * 0.48;

      if (layer === 'back') {
        const w1 = Math.sin(x * 0.01 + t * 0.7) * 9;
        const w2 = Math.sin(x * 0.022 - t * 0.5 + 1.2) * 5;
        const w3 = Math.cos(x * 0.005 + t * 0.3) * 6;
        return baseHorizon - 14 + w1 + w2 + w3;
      } else if (layer === 'mid') {
        const w1 = Math.sin(x * 0.013 + t * 1.1 + 0.8) * 11;
        const w2 = Math.sin(x * 0.028 - t * 0.8 + 2.4) * 6;
        const w3 = Math.cos(x * 0.008 + t * 0.4) * 7;
        return baseHorizon + 4 + w1 + w2 + w3;
      } else {
        // front surface wave
        const audioBoost = isAudioPlaying ? 1.25 : 1.0;
        const w1 = Math.sin(x * 0.015 + t * 1.4) * 13 * audioBoost;
        const w2 = Math.sin(x * 0.032 - t * 1.0 + 1.8) * 7 * audioBoost;
        const w3 = Math.cos(x * 0.009 + t * 0.6) * 8;

        // Apply ripple disturbances
        let rippleDelta = 0;
        for (const rip of ripplesRef.current) {
          const dist = Math.abs(x - rip.x);
          if (dist < rip.radius + 20) {
            const factor = Math.cos(((dist - rip.radius) / 20) * (Math.PI / 2));
            rippleDelta += Math.sin((dist - rip.radius) * 0.3) * 6 * rip.opacity * Math.max(0, factor);
          }
        }

        return baseHorizon + 22 + w1 + w2 + w3 + rippleDelta;
      }
    };

    // Render loop
    const render = (now: number) => {
      const elapsed = (now - startTime) / 1000;
      const container = containerRef.current;
      if (!container) return;

      const width = container.clientWidth;
      const height = container.clientHeight;

      ctx.clearRect(0, 0, width, height);

      // --- 1. Atmospheric Sky & Moonlight Gradient ---
      const skyGrad = ctx.createLinearGradient(0, 0, 0, height);
      skyGrad.addColorStop(0, '#020b18');
      skyGrad.addColorStop(0.35, '#031733');
      skyGrad.addColorStop(0.65, '#052244');
      skyGrad.addColorStop(1, '#021024');
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, width, height);

      // Moon position
      const moonX = width * 0.82;
      const moonY = height * 0.18;

      // Moonlight Soft Diffuse Halo
      const moonGlow = ctx.createRadialGradient(moonX, moonY, 2, moonX, moonY, 110);
      moonGlow.addColorStop(0, 'rgba(125, 237, 226, 0.28)');
      moonGlow.addColorStop(0.4, 'rgba(95, 209, 198, 0.10)');
      moonGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = moonGlow;
      ctx.beginPath();
      ctx.arc(moonX, moonY, 110, 0, Math.PI * 2);
      ctx.fill();

      // Delicate Crescent Moon
      ctx.save();
      ctx.shadowColor = 'rgba(125, 237, 226, 0.6)';
      ctx.shadowBlur = 12;
      ctx.fillStyle = '#eaf8f6';
      ctx.beginPath();
      ctx.arc(moonX, moonY, 13, 0, Math.PI * 2);
      ctx.fill();
      // Cut moon circle to form crescent
      ctx.globalCompositeOperation = 'destination-out';
      ctx.beginPath();
      ctx.arc(moonX - 6, moonY - 4, 12, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Atmospheric Star Dust Twinkles
      for (let s = 0; s < 18; s++) {
        const sx = ((s * 47) % width) + 8;
        const sy = ((s * 31) % (height * 0.4)) + 10;
        const alpha = 0.25 + 0.35 * Math.sin(elapsed * 2 + s * 1.5);
        ctx.fillStyle = `rgba(214, 227, 255, ${alpha})`;
        ctx.beginPath();
        ctx.arc(sx, sy, s % 3 === 0 ? 1.2 : 0.8, 0, Math.PI * 2);
        ctx.fill();
      }

      // Vertical Moonbeam Reflection Column on Ocean Surface
      const beamGrad = ctx.createLinearGradient(moonX - 35, 0, moonX + 35, 0);
      beamGrad.addColorStop(0, 'rgba(95, 209, 198, 0)');
      beamGrad.addColorStop(0.5, 'rgba(125, 237, 226, 0.08)');
      beamGrad.addColorStop(1, 'rgba(95, 209, 198, 0)');
      ctx.fillStyle = beamGrad;
      ctx.fillRect(moonX - 45, height * 0.35, 90, height * 0.65);

      // --- 2. Ocean Waves Rendering (3 Depth Layers) ---

      // A. Back Wave (Deepest Navy)
      ctx.save();
      const backGrad = ctx.createLinearGradient(0, height * 0.4, 0, height);
      backGrad.addColorStop(0, '#031c3b');
      backGrad.addColorStop(1, '#010a17');
      ctx.fillStyle = backGrad;
      ctx.beginPath();
      ctx.moveTo(0, height);
      ctx.lineTo(0, getWaveY(0, elapsed, 'back'));
      for (let x = 0; x <= width; x += 12) {
        ctx.lineTo(x, getWaveY(x, elapsed, 'back'));
      }
      ctx.lineTo(width, height);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      // B. Mid Wave (Ocean Current with Teal Glimmer)
      ctx.save();
      const midGrad = ctx.createLinearGradient(0, height * 0.45, 0, height);
      midGrad.addColorStop(0, '#06294d');
      midGrad.addColorStop(0.6, '#03172e');
      midGrad.addColorStop(1, '#020b16');
      ctx.fillStyle = midGrad;
      ctx.beginPath();
      ctx.moveTo(0, height);
      ctx.lineTo(0, getWaveY(0, elapsed, 'mid'));
      for (let x = 0; x <= width; x += 10) {
        ctx.lineTo(x, getWaveY(x, elapsed, 'mid'));
      }
      ctx.lineTo(width, height);
      ctx.closePath();
      ctx.fill();

      // Mid wave soft crest glow
      ctx.strokeStyle = 'rgba(95, 209, 198, 0.22)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      for (let x = 0; x <= width; x += 10) {
        const y = getWaveY(x, elapsed, 'mid');
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
      ctx.restore();

      // C. Front Wave (Surface Tide with Bioluminescent Edge)
      ctx.save();
      const frontGrad = ctx.createLinearGradient(0, height * 0.5, 0, height);
      frontGrad.addColorStop(0, 'rgba(8, 41, 74, 0.96)');
      frontGrad.addColorStop(0.5, 'rgba(4, 23, 44, 0.98)');
      frontGrad.addColorStop(1, '#020d1c');
      ctx.fillStyle = frontGrad;
      ctx.beginPath();
      ctx.moveTo(0, height);
      ctx.lineTo(0, getWaveY(0, elapsed, 'front'));
      for (let x = 0; x <= width; x += 8) {
        ctx.lineTo(x, getWaveY(x, elapsed, 'front'));
      }
      ctx.lineTo(width, height);
      ctx.closePath();
      ctx.fill();

      // Front Wave Bioluminescent Crest Highlight Stroke
      ctx.strokeStyle = 'rgba(125, 237, 226, 0.65)';
      ctx.lineWidth = 1.8;
      ctx.shadowColor = '#5fd1c6';
      ctx.shadowBlur = 8;
      ctx.beginPath();
      for (let x = 0; x <= width; x += 8) {
        const y = getWaveY(x, elapsed, 'front');
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
      ctx.restore();

      // Moon specular shimmer on front wave crests
      ctx.save();
      ctx.fillStyle = 'rgba(234, 248, 246, 0.7)';
      for (let i = -3; i <= 3; i++) {
        const cx = moonX + i * 16 + Math.sin(elapsed * 2 + i) * 6;
        if (cx > 0 && cx < width) {
          const cy = getWaveY(cx, elapsed, 'front');
          ctx.beginPath();
          ctx.ellipse(cx, cy, 5 + Math.abs(i), 1.2, 0, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.restore();

      // --- 3. Ripples Animation & Drawing ---
      const activeRipples: Ripple[] = [];
      for (const rip of ripplesRef.current) {
        rip.radius += rip.speed;
        rip.opacity = Math.max(0, 1 - rip.radius / rip.maxRadius);

        if (rip.opacity > 0.01) {
          activeRipples.push(rip);

          ctx.save();
          ctx.strokeStyle = `rgba(125, 237, 226, ${rip.opacity * 0.7})`;
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.ellipse(rip.x, rip.y, rip.radius, rip.radius * 0.35, 0, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }
      }
      ripplesRef.current = activeRipples;

      // --- 4. Bioluminescent Plankton Particles ---
      ctx.save();
      for (const p of planktonRef.current) {
        p.y += p.vy;
        p.x += p.vx + Math.sin(elapsed * 1.5 + p.y * 0.05) * 0.2;

        if (p.y < 20) {
          p.y = height - 10;
          p.x = Math.random() * width;
        }
        if (p.x < 0) p.x = width;
        if (p.x > width) p.x = 0;

        const pulse = 0.4 + 0.6 * Math.sin(elapsed * p.pulseSpeed + p.x);
        const alpha = p.baseAlpha * pulse;

        ctx.fillStyle = p.color;
        ctx.globalAlpha = alpha;
        ctx.shadowColor = p.color;
        ctx.shadowBlur = 6;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      // --- 5. Compute Precise Physics & Transforms for Each Floating Bottle ---
      const newTransforms: Record<
        number,
        { x: number; y: number; angle: number; scale: number; opacity: number }
      > = {};

      for (const b of bottlesRef.current) {
        // Natural horizontal swaying drift
        const drift = Math.sin(elapsed * b.driftSpeed + b.phaseOffset) * b.driftAmplitude;
        const currentX = (b.baseXPercent / 100) * width + drift;

        // Wave height & derivative for physics-accurate tilt angle
        const currentY = getWaveY(currentX, elapsed, b.layer) + b.baseYOffset;

        const delta = 4;
        const yBefore = getWaveY(currentX - delta, elapsed, b.layer);
        const yAfter = getWaveY(currentX + delta, elapsed, b.layer);
        const slope = (yAfter - yBefore) / (delta * 2);
        // Tilt with wave slope + gentle secondary rocking
        const waveAngle = Math.atan(slope);
        const rockAngle = Math.sin(elapsed * 2.2 + b.phaseOffset * 2) * 0.08;
        const finalAngle = (waveAngle * 0.95 + rockAngle) * (180 / Math.PI);

        newTransforms[b.id] = {
          x: currentX,
          y: currentY,
          angle: finalAngle,
          scale: b.scale,
          opacity: 1
        };

        // Draw water froth / ripple ring around the floating bottle's waterline
        ctx.save();
        ctx.strokeStyle = 'rgba(125, 237, 226, 0.45)';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.ellipse(currentX, currentY + 12, 16 * b.scale, 4.5 * b.scale, (finalAngle * Math.PI) / 180, 0, Math.PI * 2);
        ctx.stroke();

        // Soft bioluminescent glow beneath bottle in water
        const glow = ctx.createRadialGradient(
          currentX,
          currentY + 6,
          2,
          currentX,
          currentY + 6,
          22 * b.scale
        );
        glow.addColorStop(0, 'rgba(95, 209, 198, 0.35)');
        glow.addColorStop(1, 'rgba(95, 209, 198, 0)');
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(currentX, currentY + 6, 22 * b.scale, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      setBottleTransforms(newTransforms);

      animationFrameId = requestAnimationFrame(render);
    };

    animationFrameId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', handleResize);
    };
  }, [isAudioPlaying]);

  // Click handler to trigger ripple splash & fish bottle
  const handleContainerClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const container = containerRef.current;
    if (!container) return;
    const rect = container.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const clickY = e.clientY - rect.top;

    // Spawn 2 expanding splash ripples
    ripplesRef.current.push({
      x: clickX,
      y: clickY,
      radius: 4,
      maxRadius: 45,
      opacity: 0.85,
      speed: 1.8
    });
    ripplesRef.current.push({
      x: clickX,
      y: clickY,
      radius: 2,
      maxRadius: 65,
      opacity: 0.5,
      speed: 1.2
    });
  };

  const handleBottleClick = (e: React.MouseEvent, id: number) => {
    e.stopPropagation();
    handleContainerClick(e);
    onFishBottle();
  };

  return (
    <div
      ref={containerRef}
      onClick={handleContainerClick}
      className="relative w-full max-w-[360px] h-[260px] mx-auto my-2 rounded-3xl overflow-hidden shadow-[0_16px_48px_rgba(0,18,46,0.85),0_0_35px_rgba(95,209,198,0.18)] border border-primary/25 backdrop-blur-md select-none group cursor-pointer"
      style={{
        background: 'radial-gradient(circle at 50% 30%, #031b3b 0%, #020f23 65%, #010814 100%)'
      }}
    >
      {/* 1. Underlying 60fps Fluid Ocean Canvas */}
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full pointer-events-none" />

      {/* 2. Seamless Vignette / Atmosphere Overlays */}
      <div className="absolute inset-0 bg-gradient-to-t from-[#02132c] via-transparent to-transparent opacity-80 pointer-events-none"></div>
      <div className="absolute inset-0 bg-gradient-to-b from-[#02132c]/50 via-transparent to-transparent pointer-events-none"></div>

      {/* 3. Physics-Synchronized Floating Glass Message Bottles */}
      {bottlesRef.current.map((bottle) => {
        const transform = bottleTransforms[bottle.id];
        if (!transform) return null;

        const isHovered = hoveredBottleId === bottle.id;

        return (
          <div
            key={bottle.id}
            onClick={(e) => handleBottleClick(e, bottle.id)}
            onMouseEnter={() => setHoveredBottleId(bottle.id)}
            onMouseLeave={() => setHoveredBottleId(null)}
            style={{
              position: 'absolute',
              left: `${transform.x}px`,
              top: `${transform.y}px`,
              transform: `translate(-50%, -65%) rotate(${transform.angle}deg) scale(${
                isHovered ? transform.scale * 1.22 : transform.scale
              })`,
              transition: isHovered
                ? 'transform 0.2s cubic-bezier(0.34, 1.56, 0.64, 1)'
                : 'transform 0.05s linear',
              zIndex: isHovered ? 40 : bottle.layer === 'front' ? 30 : 20
            }}
            className="cursor-pointer group/bottle"
            aria-label={`Vớt chai: ${bottle.title}`}
          >
            {/* Bioluminescent Outer Flare Aura */}
            <div
              className={`absolute -inset-2.5 rounded-full blur-md transition-all duration-300 pointer-events-none ${
                isHovered
                  ? 'bg-primary/50 scale-140 opacity-100'
                  : 'bg-primary/20 scale-100 opacity-60 animate-pulse'
              }`}
            ></div>

            {/* Hand-crafted Aesthetic Glass Message Bottle */}
            <div className="relative w-8 h-13 flex flex-col items-center justify-center filter drop-shadow-[0_4px_12px_rgba(0,18,46,0.9)]">
              {/* Natural Cork Stopper */}
              <div className="w-2.5 h-1.5 rounded-t-xs bg-gradient-to-b from-[#dfd7c2] to-[#b89f7a] shadow-[0_1px_2px_rgba(0,0,0,0.5)] border border-[#7a684c]/40"></div>

              {/* Glass Bottle Neck with Lip Ring */}
              <div className="relative w-3.5 h-2 bg-gradient-to-r from-primary/30 via-white/40 to-primary/30 border border-primary/50 border-b-0 rounded-t-xs backdrop-blur-xs">
                <div className="absolute -top-0.5 inset-x-0 h-0.5 bg-primary/60 rounded-full"></div>
              </div>

              {/* Glass Bottle Body with Scroll Sealed Inside */}
              <div className="relative w-8 h-9 rounded-b-2xl rounded-t-sm bg-gradient-to-b from-primary/25 via-surface-container-high/40 to-primary/45 border border-primary/70 shadow-[inset_0_1px_3px_rgba(255,255,255,0.4),0_0_15px_rgba(95,209,198,0.45)] backdrop-blur-sm flex items-center justify-center overflow-hidden">
                {/* Parchment Scroll Inside with Warm Amber Core */}
                <div className="relative w-4 h-6 bg-gradient-to-b from-[#fff7e6] via-[#f7e9c8] to-[#eed7a1] rounded-xs shadow-[0_1px_4px_rgba(0,0,0,0.4)] flex flex-col justify-around py-0.5 px-0.5 transform -rotate-6 border border-[#c5af82]/60">
                  {/* Crimson Ribbon Thread on Scroll */}
                  <div className="absolute top-1/2 -translate-y-1/2 inset-x-0 h-0.5 bg-[#e05d52] shadow-xs"></div>
                  {/* Faint Handwritten Ink Lines */}
                  <div className="w-full h-0.5 bg-[#6b5836]/40 rounded-full"></div>
                  <div className="w-full h-0.5 bg-[#6b5836]/40 rounded-full"></div>
                  <div className="w-3/4 h-0.5 bg-[#6b5836]/40 rounded-full"></div>
                </div>

                {/* Glass Curvature Specular Reflection Glares */}
                <div className="absolute top-1 left-1 w-1 h-6 bg-gradient-to-b from-white/70 via-white/30 to-transparent rounded-full transform -rotate-12 blur-[0.3px] pointer-events-none"></div>
                <div className="absolute bottom-1 right-1 w-0.5 h-4 bg-primary/40 rounded-full pointer-events-none"></div>

                {/* Submerged Water Refraction Tint */}
                <div className="absolute inset-x-0 bottom-0 h-3 bg-gradient-to-t from-[#02132c]/80 to-transparent pointer-events-none"></div>
              </div>
            </div>

            {/* Floating Tooltip Pill on Hover / Tap */}
            <div
              className={`absolute -top-9 left-1/2 -translate-x-1/2 whitespace-nowrap px-3 py-1 rounded-full bg-surface-container-highest/95 border border-primary/50 text-[11px] text-primary font-medium shadow-[0_8px_20px_rgba(0,0,0,0.6)] backdrop-blur-md transition-all duration-200 pointer-events-none flex items-center gap-1.5 ${
                isHovered
                  ? 'opacity-100 -translate-y-1.5 scale-100'
                  : 'opacity-0 scale-90 pointer-events-none'
              }`}
            >
              <span className="material-symbols-outlined text-[13px] text-primary animate-pulse">
                sailing
              </span>
              <span>{bottle.title}</span>
              <span className="text-[10px] text-secondary/90 bg-primary/10 px-1.5 py-0.2 rounded-full">
                {bottle.hint}
              </span>
            </div>
          </div>
        );
      })}

      {/* 4. Elegant Bottom Ambient Status Bar */}
      <div className="absolute bottom-2.5 inset-x-0 flex items-center justify-between px-4 text-[11px] text-secondary/90 pointer-events-none z-10">
        <span className="flex items-center gap-1.5 font-label-sm drop-shadow-sm">
          <span className="material-symbols-outlined text-[14px] text-primary animate-pulse">
            waves
          </span>
          <span className="tracking-wide">Biển đêm đang trôi {driftCount} cánh thư</span>
        </span>
        <span className="text-[10px] text-primary font-medium bg-surface-container-high/80 px-2.5 py-0.5 rounded-full border border-primary/30 backdrop-blur-md shadow-xs">
          Chạm vào chai để vớt
        </span>
      </div>
    </div>
  );
};
