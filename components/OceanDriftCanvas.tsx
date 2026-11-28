'use client';

import React, { useState } from 'react';

interface OceanDriftCanvasProps {
  driftCount: number;
  onFishBottle: () => void;
  onWriteBottle?: () => void;
  onOpenMoodSheet?: () => void;
  selectedMoodLabel?: string | null;
  isAudioPlaying?: boolean;
}

interface BottleItem {
  id: number;
  xPercent: number; // 0..100
  yPercent: number; // 40..90
  rotation: number;
  scale: number;
  animClass: string;
  delay: string;
  title: string;
}

interface FishItem {
  id: number;
  xPercent: number;
  yPercent: number;
  color: string;
  animClass: string;
}

export const OceanDriftCanvas: React.FC<OceanDriftCanvasProps> = ({
  driftCount,
  onFishBottle,
  onWriteBottle,
  onOpenMoodSheet,
  selectedMoodLabel,
  isAudioPlaying = false
}) => {
  const [hoveredBottleId, setHoveredBottleId] = useState<number | null>(null);
  const [clickRipples, setClickRipples] = useState<{ id: number; x: number; y: number }[]>([]);

  // 6 message bottles positioned exactly per the reference mobile screenshot
  const bottles: BottleItem[] = [
    {
      id: 1,
      xPercent: 30,
      yPercent: 51,
      rotation: -18,
      scale: 1.05,
      animClass: 'animate-mob-bottle-1',
      delay: '0s',
      title: 'Tâm sự đêm muộn'
    },
    {
      id: 2,
      xPercent: 36,
      yPercent: 58,
      rotation: 14,
      scale: 1.1,
      animClass: 'animate-mob-bottle-2',
      delay: '1.2s',
      title: 'Lời nhắn gửi phương xa'
    },
    {
      id: 3,
      xPercent: 14,
      yPercent: 66,
      rotation: -12,
      scale: 1.15,
      animClass: 'animate-mob-bottle-3',
      delay: '0.6s',
      title: 'Tâm tư trôi dạt'
    },
    {
      id: 4,
      xPercent: 86,
      yPercent: 72,
      rotation: 16,
      scale: 1.2,
      animClass: 'animate-mob-bottle-4',
      delay: '1.8s',
      title: 'Gửi người xa lạ'
    },
    {
      id: 5,
      xPercent: 62,
      yPercent: 79,
      rotation: 18,
      scale: 1.25,
      animClass: 'animate-mob-bottle-5',
      delay: '2.4s',
      title: 'Khơi xa biển vắng'
    },
    {
      id: 6,
      xPercent: 22,
      yPercent: 86,
      rotation: 18,
      scale: 1.25,
      animClass: 'animate-mob-bottle-6',
      delay: '0.9s',
      title: 'Bình yên dưới trăng'
    }
  ];

  // 4 colorful swimming fish (matching the mobile screenshot)
  const fishes: FishItem[] = [
    { id: 1, xPercent: 76, yPercent: 52, color: '#64b5f6', animClass: 'animate-mob-fish-1' },
    { id: 2, xPercent: 92, yPercent: 60, color: '#f8bbd0', animClass: 'animate-mob-fish-2' },
    { id: 3, xPercent: 2, yPercent: 68, color: '#ba68c8', animClass: 'animate-mob-fish-3' },
    { id: 4, xPercent: 42, yPercent: 76, color: '#4dd0e1', animClass: 'animate-mob-fish-4' }
  ];

  const handleOceanClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const newRipple = { id: Date.now() + Math.random(), x, y };
    setClickRipples((prev) => [...prev.slice(-4), newRipple]);

    setTimeout(() => {
      setClickRipples((prev) => prev.filter((r) => r.id !== newRipple.id));
    }, 1200);
  };

  const handleBottleClick = (e: React.MouseEvent, bottleId: number) => {
    e.stopPropagation();
    handleOceanClick(e);
    onFishBottle();
  };

  return (
    <div
      onClick={handleOceanClick}
      className="relative w-full h-full min-h-[100dvh] flex flex-col justify-between overflow-hidden select-none cursor-pointer"
      style={{
        background: 'linear-gradient(180deg, #091730 0%, #0d2243 36%, #122f54 44%, #081a2e 100%)'
      }}
    >
      {/* =========================================================================
          1. SKY, MOONLIGHT & STARS
         ========================================================================= */}
      {/* Soft Radiant Moon Halo */}
      <div className="absolute top-[52px] right-[10%] w-48 h-48 rounded-full bg-[#fde3b0]/15 blur-3xl pointer-events-none"></div>
      <div className="absolute top-[64px] right-[14%] w-28 h-28 rounded-full bg-[#fde3b0]/25 blur-xl pointer-events-none"></div>

      {/* Round Warm Glowing Moon (Positioned per mobile screenshot) */}
      <div className="absolute top-[68px] right-[13%] w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-gradient-to-tr from-[#fdd89a] via-[#fde3b0] to-[#fff6e0] shadow-[0_0_40px_rgba(253,227,176,0.7),0_0_90px_rgba(253,227,176,0.35)] pointer-events-none z-10"></div>

      {/* Atmospheric Starry Night Sky */}
      <div className="absolute top-12 left-[12%] w-1.5 h-1.5 rounded-full bg-white/70 blur-[0.5px] animate-pulse"></div>
      <div className="absolute top-28 left-[24%] w-1 h-1 rounded-full bg-white/60 animate-ping" style={{ animationDuration: '4s' }}></div>
      <div className="absolute top-20 left-[38%] w-1.5 h-1.5 rounded-full bg-white/75 blur-[0.5px]"></div>
      <div className="absolute top-36 left-[52%] w-1 h-1 rounded-full bg-white/50 animate-ping" style={{ animationDuration: '5s' }}></div>
      <div className="absolute top-16 left-[68%] w-1.5 h-1.5 rounded-full bg-white/70 blur-[0.5px] animate-pulse"></div>
      <div className="absolute top-32 left-[82%] w-1 h-1 rounded-full bg-white/55"></div>
      <div className="absolute top-24 left-[94%] w-1 h-1 rounded-full bg-white/60 animate-pulse"></div>

      {/* Horizon Stars */}
      <div className="absolute top-[32%] left-[14%] w-1 h-1 rounded-full bg-white/40"></div>
      <div className="absolute top-[35%] left-[48%] w-1 h-1 rounded-full bg-white/50 animate-pulse"></div>
      <div className="absolute top-[33%] left-[78%] w-1 h-1 rounded-full bg-white/45"></div>

      {/* =========================================================================
          2. HEADER SECTION (Centered "Thư Trong Chai", Subtext, Drift Counter Pill)
         ========================================================================= */}
      <div className="relative z-20 pt-10 sm:pt-12 px-4 flex flex-col items-center text-center pointer-events-none">
        <h1 className="font-serif text-3xl sm:text-4xl text-white font-normal tracking-wide drop-shadow-[0_2px_12px_rgba(0,0,0,0.7)]">
          Thư Trong Chai
        </h1>
        <p className="text-xs sm:text-sm text-[#b8ccdf] mt-1.5 font-light tracking-wide max-w-xs">
          Nói với biển cả. Sẽ không ai biết là bạn.
        </p>

        {/* Live Drift Status Pill matching mobile reference */}
        <div className="mt-3.5 inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#162f50]/85 border border-[#244b7d]/60 shadow-[0_4px_16px_rgba(0,12,28,0.5)] backdrop-blur-md pointer-events-auto">
          <span className="material-symbols-outlined text-[15px] text-cyan-300 animate-pulse">
            waves
          </span>
          <span className="text-xs text-cyan-100 font-medium">
            {driftCount} chai đang trôi
          </span>
        </div>

        {/* Optional Mood Pill (Quick tap to select daily mood without leaving sea) */}
        {onOpenMoodSheet && (
          <button
            onClick={(e) => {
              e.stopPropagation();
              onOpenMoodSheet();
            }}
            className="mt-2.5 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#102540]/75 hover:bg-[#153155] border border-primary/25 text-[11px] text-primary/90 shadow-sm backdrop-blur-md transition-all active:scale-95 pointer-events-auto"
          >
            <span>🌿</span>
            <span>{selectedMoodLabel ? `Tâm trạng: ${selectedMoodLabel}` : 'Hôm nay bạn thế nào?'}</span>
            <span className="material-symbols-outlined text-[12px] opacity-70">expand_more</span>
          </button>
        )}
      </div>

      {/* =========================================================================
          3. HORIZON SAILBOATS & ROWBOATS
         ========================================================================= */}
      {/* Sailboat 1 (Large Sailboat on the Right Horizon) */}
      <div className="absolute top-[33%] right-[28%] z-10 pointer-events-none animate-mob-boat-1 filter drop-shadow-[0_4px_8px_rgba(0,0,0,0.6)]">
        <svg width="44" height="48" viewBox="0 0 44 48" fill="none">
          {/* Mast */}
          <line x1="22" y1="4" x2="22" y2="40" stroke="#684f35" strokeWidth="1.6" />
          {/* Main Sail */}
          <path d="M22 6 L9 37 L22 37 Z" fill="#f0f4f8" fillOpacity="0.95" />
          {/* Jib Sail */}
          <path d="M22 8 L34 37 L22 37 Z" fill="#d8e2eb" fillOpacity="0.9" />
          {/* Red Pennant */}
          <polygon points="22,3 17,5.5 22,8" fill="#d32f2f" />
          {/* Hull */}
          <path d="M5 38 C11 38, 34 38, 39 38 L35 45 C31 46, 14 46, 10 45 Z" fill="#422f1d" />
        </svg>
      </div>

      {/* Boat 2 (Small Lantern Boat on Left Horizon) */}
      <div className="absolute top-[39%] left-[18%] z-10 pointer-events-none animate-mob-boat-2 filter drop-shadow-[0_2px_4px_rgba(0,0,0,0.5)]">
        <svg width="34" height="24" viewBox="0 0 34 24" fill="none">
          <line x1="17" y1="4" x2="17" y2="18" stroke="#543e2b" strokeWidth="1.2" />
          <circle cx="17" cy="8" r="2.5" fill="#ffe082" />
          <circle cx="17" cy="8" r="6" fill="#ffe082" fillOpacity="0.35" className="animate-pulse" />
          <path d="M4 16 C8 16, 26 16, 30 16 L27 22 C24 23, 10 23, 7 22 Z" fill="#3d2c1e" />
        </svg>
      </div>

      {/* Boat 3 (Mid-Upper Wave Sailboat) */}
      <div className="absolute top-[46%] left-[28%] z-15 pointer-events-none animate-mob-boat-3 filter drop-shadow-[0_3px_6px_rgba(0,0,0,0.5)]">
        <svg width="36" height="40" viewBox="0 0 36 40" fill="none">
          <line x1="18" y1="4" x2="18" y2="33" stroke="#5a4530" strokeWidth="1.4" />
          <path d="M18 5 L7 31 L18 31 Z" fill="#e8edf2" fillOpacity="0.95" />
          <path d="M18 7 L28 31 L18 31 Z" fill="#d0dbe4" fillOpacity="0.9" />
          <polygon points="18,3 14,5 18,7" fill="#e53935" />
          <path d="M4 32 C8 32, 28 32, 32 32 L29 38 C26 39, 10 39, 7 38 Z" fill="#473423" />
        </svg>
      </div>

      {/* Boat 4 (Small Center Boat on Wave Layer) */}
      <div className="absolute top-[51%] left-[43%] z-15 pointer-events-none opacity-80 animate-mob-boat-2">
        <svg width="24" height="16" viewBox="0 0 24 16" fill="none">
          <circle cx="12" cy="4" r="1.5" fill="#ffe082" />
          <path d="M3 10 C6 10, 18 10, 21 10 L19 14 C17 15, 7 15, 5 14 Z" fill="#332417" />
        </svg>
      </div>

      {/* =========================================================================
          4. 6 STACKED UNDULATING OCEAN WAVE TIERS (Taking up lower 60% of screen)
         ========================================================================= */}
      {/* Wave Tier 1: Horizon Ocean Top Layer (~40%) */}
      <div className="absolute inset-x-0 top-[40%] h-[18%] pointer-events-none overflow-hidden z-0">
        <div className="w-[200%] h-full flex wave-flow-1">
          <svg className="w-full h-full" viewBox="0 0 1200 100" preserveAspectRatio="none" fill="none">
            <path d="M0 25 Q 150 5 300 25 T 600 25 T 900 25 T 1200 25 L 1200 100 L 0 100 Z" fill="#183a60" />
            <path d="M0 25 Q 150 5 300 25 T 600 25 T 900 25 T 1200 25" stroke="#26507c" strokeWidth="1.8" fill="none" />
          </svg>
        </div>
      </div>

      {/* Wave Tier 2: Layer 2 (~49%) */}
      <div className="absolute inset-x-0 top-[49%] h-[20%] pointer-events-none overflow-hidden z-10">
        <div className="w-[200%] h-full flex wave-flow-2">
          <svg className="w-full h-full" viewBox="0 0 1200 100" preserveAspectRatio="none" fill="none">
            <path d="M0 28 Q 150 48 300 28 T 600 28 T 900 28 T 1200 28 L 1200 100 L 0 100 Z" fill="#153457" />
            <path d="M0 28 Q 150 48 300 28 T 600 28 T 900 28 T 1200 28" stroke="#22476e" strokeWidth="2" fill="none" />
          </svg>
        </div>
      </div>

      {/* Wave Tier 3: Layer 3 (~59%) */}
      <div className="absolute inset-x-0 top-[59%] h-[22%] pointer-events-none overflow-hidden z-20">
        <div className="w-[200%] h-full flex wave-flow-3">
          <svg className="w-full h-full" viewBox="0 0 1200 100" preserveAspectRatio="none" fill="none">
            <path d="M0 26 Q 150 6 300 26 T 600 26 T 900 26 T 1200 26 L 1200 100 L 0 100 Z" fill="#122e4e" />
            <path d="M0 26 Q 150 6 300 26 T 600 26 T 900 26 T 1200 26" stroke="#1d3f66" strokeWidth="2" fill="none" />
          </svg>
        </div>
      </div>

      {/* Wave Tier 4: Layer 4 (~69%) */}
      <div className="absolute inset-x-0 top-[69%] h-[24%] pointer-events-none overflow-hidden z-30">
        <div className="w-[200%] h-full flex wave-flow-4">
          <svg className="w-full h-full" viewBox="0 0 1200 100" preserveAspectRatio="none" fill="none">
            <path d="M0 30 Q 150 50 300 30 T 600 30 T 900 30 T 1200 30 L 1200 100 L 0 100 Z" fill="#0f2744" />
            <path d="M0 30 Q 150 50 300 30 T 600 30 T 900 30 T 1200 30" stroke="#19375a" strokeWidth="2.2" fill="none" />
          </svg>
        </div>
      </div>

      {/* Wave Tier 5: Layer 5 (~79%) */}
      <div className="absolute inset-x-0 top-[79%] h-[26%] pointer-events-none overflow-hidden z-40">
        <div className="w-[200%] h-full flex wave-flow-5">
          <svg className="w-full h-full" viewBox="0 0 1200 100" preserveAspectRatio="none" fill="none">
            <path d="M0 28 Q 150 8 300 28 T 600 28 T 900 28 T 1200 28 L 1200 100 L 0 100 Z" fill="#0c213a" />
            <path d="M0 28 Q 150 8 300 28 T 600 28 T 900 28 T 1200 28" stroke="#142f4e" strokeWidth="2.2" fill="none" />
          </svg>
        </div>
      </div>

      {/* Wave Tier 6: Deep Bottom Layer (~89% to bottom) */}
      <div className="absolute inset-x-0 top-[89%] bottom-0 pointer-events-none overflow-hidden z-45">
        <div className="w-[200%] h-full flex wave-flow-6">
          <svg className="w-full h-full" viewBox="0 0 1200 120" preserveAspectRatio="none" fill="none">
            <path d="M0 30 Q 150 50 300 30 T 600 30 T 900 30 T 1200 30 L 1200 120 L 0 120 Z" fill="#081a2e" />
          </svg>
        </div>
      </div>

      {/* =========================================================================
          5. SPARKLING PLANKTON PIXELS IN THE WATER
         ========================================================================= */}
      <div className="absolute top-[49%] left-[44%] w-1.5 h-1.5 bg-[#80deea]/80 rounded-2xs pointer-events-none animate-pulse"></div>
      <div className="absolute top-[48%] right-[20%] w-1.5 h-1.5 bg-[#b2ebf2]/75 rounded-2xs pointer-events-none animate-ping" style={{ animationDuration: '3.5s' }}></div>
      <div className="absolute top-[62%] left-[24%] w-1 h-1 bg-[#80deea]/60 rounded-2xs pointer-events-none"></div>
      <div className="absolute top-[57%] right-[14%] w-1.5 h-1.5 bg-[#b2ebf2]/80 rounded-2xs pointer-events-none"></div>
      <div className="absolute top-[76%] left-[47%] w-1 h-1 bg-[#80deea]/70 rounded-2xs pointer-events-none animate-pulse"></div>
      <div className="absolute top-[70%] right-[32%] w-1.5 h-1.5 bg-[#b2ebf2]/60 rounded-2xs pointer-events-none"></div>

      {/* =========================================================================
          6. COLORFUL SWIMMING FISH
         ========================================================================= */}
      {fishes.map((fish) => (
        <div
          key={fish.id}
          style={{ left: `${fish.xPercent}%`, top: `${fish.yPercent}%` }}
          className={`absolute pointer-events-none z-35 ${fish.animClass}`}
        >
          <svg width="22" height="13" viewBox="0 0 22 13" fill="none">
            <path d="M17 6.5 C15 2.5, 7 2.5, 3 6.5 C7 10.5, 15 10.5, 17 6.5 Z" fill={fish.color} />
            <polygon points="17,6.5 22,2.5 21,6.5 22,10.5" fill={fish.color} />
            <circle cx="6" cy="6" r="0.9" fill="#061324" />
          </svg>
        </div>
      ))}

      {/* =========================================================================
          7. 6 FLOATING MESSAGE BOTTLES (Exact coordinates from mobile screenshot)
         ========================================================================= */}
      {bottles.map((b) => {
        const isHovered = hoveredBottleId === b.id;

        return (
          <div
            key={b.id}
            onClick={(e) => handleBottleClick(e, b.id)}
            onMouseEnter={() => setHoveredBottleId(b.id)}
            onMouseLeave={() => setHoveredBottleId(null)}
            style={{
              left: `${b.xPercent}%`,
              top: `${b.yPercent}%`,
              animationDelay: b.delay
            }}
            className={`absolute -translate-x-1/2 -translate-y-1/2 cursor-pointer z-50 group/bottle ${b.animClass}`}
            aria-label={`Vớt chai: ${b.title}`}
          >
            {/* Water Ripple Wake under bottle */}
            <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-14 h-4 rounded-full bg-cyan-400/20 blur-[1px] animate-pulse pointer-events-none"></div>

            {/* Glowing Bottle Artwork Wrapper */}
            <div
              style={{
                transform: `rotate(${b.rotation}deg) scale(${isHovered ? b.scale * 1.25 : b.scale})`
              }}
              className="relative transition-transform duration-300 filter drop-shadow-[0_4px_12px_rgba(0,14,32,0.85)]"
            >
              {/* Outer Cyan Halo Glow */}
              <div
                className={`absolute -inset-2 rounded-full blur-md transition-all duration-300 pointer-events-none ${
                  isHovered ? 'bg-cyan-400/50 scale-140' : 'bg-cyan-400/15 animate-pulse'
                }`}
              ></div>

              {/* Handcrafted Glass Message Bottle SVG (Floating Horizontally) */}
              <svg
                width="48"
                height="28"
                viewBox="0 0 48 28"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <defs>
                  <linearGradient id={`m_glass_${b.id}`} x1="0" y1="5" x2="48" y2="23" gradientUnits="userSpaceOnUse">
                    <stop offset="0%" stopColor="#4dd0e1" stopOpacity="0.45" />
                    <stop offset="35%" stopColor="#0e3a60" stopOpacity="0.75" />
                    <stop offset="70%" stopColor="#144d7d" stopOpacity="0.65" />
                    <stop offset="100%" stopColor="#80deea" stopOpacity="0.55" />
                  </linearGradient>

                  <linearGradient id={`m_scroll_${b.id}`} x1="14" y1="9" x2="38" y2="19" gradientUnits="userSpaceOnUse">
                    <stop offset="0%" stopColor="#fffaf0" />
                    <stop offset="50%" stopColor="#f7ebd2" />
                    <stop offset="100%" stopColor="#edd8b0" />
                  </linearGradient>

                  <linearGradient id={`m_cork_${b.id}`} x1="0" y1="10" x2="6" y2="18" gradientUnits="userSpaceOnUse">
                    <stop offset="0%" stopColor="#dfd2b5" />
                    <stop offset="100%" stopColor="#9e8058" />
                  </linearGradient>
                </defs>

                {/* 1. Cork Stopper (Left) */}
                <rect x="2" y="10.5" width="5.5" height="7" rx="1.5" fill={`url(#m_cork_${b.id})`} stroke="#634c30" strokeWidth="0.8" />

                {/* 2. Bottle Neck & Lip */}
                <path d="M6 10 C6 9, 13 8, 14 9 L15 19 C14 20, 6 19, 6 18 Z" fill={`url(#m_glass_${b.id})`} stroke="#80deea" strokeWidth="0.9" />

                {/* 3. Main Glass Body (Horizontal Cylinder) */}
                <path
                  d="M14 8 C17 6, 20 6, 24 6 L40 6 C44 6, 46 9, 46 14 C46 19, 44 22, 40 22 L24 22 C20 22, 17 22, 14 20 Z"
                  fill={`url(#m_glass_${b.id})`}
                  stroke="#80deea"
                  strokeWidth="1.2"
                />

                {/* 4. Rolled Parchment Scroll Sealed Inside */}
                <g>
                  <rect x="18" y="9" width="22" height="10" rx="2" fill={`url(#m_scroll_${b.id})`} stroke="#b59c70" strokeWidth="0.7" />
                  <line x1="28" y1="9" x2="28" y2="19" stroke="#d32f2f" strokeWidth="1.5" />
                  <line x1="20" y1="12" x2="26" y2="12" stroke="#7a6240" strokeWidth="0.8" strokeOpacity="0.5" strokeLinecap="round" />
                  <line x1="20" y1="15" x2="25" y2="15" stroke="#7a6240" strokeWidth="0.8" strokeOpacity="0.5" strokeLinecap="round" />
                  <line x1="30" y1="12" x2="38" y2="12" stroke="#7a6240" strokeWidth="0.8" strokeOpacity="0.5" strokeLinecap="round" />
                  <line x1="30" y1="15" x2="36" y2="15" stroke="#7a6240" strokeWidth="0.8" strokeOpacity="0.5" strokeLinecap="round" />
                </g>

                {/* 5. Glass Curved Specular Glare */}
                <path d="M16 8 C22 7, 36 7, 42 8" stroke="#ffffff" strokeWidth="1.5" strokeLinecap="round" strokeOpacity="0.85" />
                <path d="M18 21 C24 21.5, 36 21.5, 41 21" stroke="#80deea" strokeWidth="0.9" strokeLinecap="round" strokeOpacity="0.4" />
              </svg>
            </div>

            {/* Hover Tooltip Pill */}
            <div
              className={`absolute -top-8 left-1/2 -translate-x-1/2 whitespace-nowrap px-3 py-0.8 rounded-full bg-[#0a2039]/95 border border-cyan-400/50 text-[11px] text-cyan-200 font-medium shadow-[0_4px_16px_rgba(0,0,0,0.8)] backdrop-blur-md transition-all duration-200 pointer-events-none flex items-center gap-1.5 z-50 ${
                isHovered ? 'opacity-100 -translate-y-1 scale-100' : 'opacity-0 scale-90 pointer-events-none'
              }`}
            >
              <span className="material-symbols-outlined text-[12px] text-cyan-300 animate-pulse">sailing</span>
              <span>{b.title}</span>
              <span className="text-[10px] text-cyan-400 bg-cyan-950/60 px-1.5 py-0.2 rounded-full">Vớt chai</span>
            </div>
          </div>
        );
      })}

      {/* =========================================================================
          8. TOUCH / CLICK WATER RIPPLE SHOCKWAVES
         ========================================================================= */}
      {clickRipples.map((r) => (
        <span
          key={r.id}
          className="absolute -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-cyan-300/60 animate-ping pointer-events-none z-40"
          style={{
            left: r.x,
            top: r.y,
            width: '54px',
            height: '24px',
            animationDuration: '1.2s'
          }}
        ></span>
      ))}

      {/* =========================================================================
          9. BOTTOM ACTION BUTTONS (Exact pills matching mobile reference)
         ========================================================================= */}
      <div className="relative z-50 mt-auto pb-7 pt-4 flex items-center justify-center gap-3 px-4">
        {/* "Thả xuống biển" CTA */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            if (onWriteBottle) onWriteBottle();
          }}
          className="w-40 sm:w-44 py-3 rounded-full bg-[#0e2744]/90 hover:bg-[#14365d] border border-[#23507d]/70 text-white font-serif text-sm shadow-[0_4px_20px_rgba(0,10,24,0.7)] backdrop-blur-md transition-all duration-200 active:scale-95 flex items-center justify-center"
        >
          <span>Thả xuống biển</span>
        </button>

        {/* "Vớt một chai" CTA */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            onFishBottle();
          }}
          className="w-40 sm:w-44 py-3 rounded-full bg-[#0e2744]/90 hover:bg-[#14365d] border border-[#23507d]/70 text-white font-serif text-sm shadow-[0_4px_20px_rgba(0,10,24,0.7)] backdrop-blur-md transition-all duration-200 active:scale-95 flex items-center justify-center"
        >
          <span>Vớt một chai</span>
        </button>
      </div>

      {/* =========================================================================
          10. CSS KEYFRAMES & WAVES DRIFT
         ========================================================================= */}
      <style jsx>{`
        .wave-flow-1 {
          animation: waveShift 18s ease-in-out infinite alternate;
        }
        .wave-flow-2 {
          animation: waveShift 13s ease-in-out infinite alternate-reverse;
        }
        .wave-flow-3 {
          animation: waveShift 16s ease-in-out infinite alternate;
        }
        .wave-flow-4 {
          animation: waveShift 11s ease-in-out infinite alternate-reverse;
        }
        .wave-flow-5 {
          animation: waveShift 15s ease-in-out infinite alternate;
        }
        .wave-flow-6 {
          animation: waveShift 12s ease-in-out infinite alternate-reverse;
        }

        @keyframes waveShift {
          0% {
            transform: translateX(0);
          }
          100% {
            transform: translateX(-50%);
          }
        }

        /* Sailboat Gentle Horizon Bobbing */
        .animate-mob-boat-1 {
          animation: mobBoatBob1 4.8s ease-in-out infinite alternate;
        }
        .animate-mob-boat-2 {
          animation: mobBoatBob2 5.4s ease-in-out infinite alternate;
        }
        .animate-mob-boat-3 {
          animation: mobBoatBob1 3.9s ease-in-out infinite alternate;
        }

        @keyframes mobBoatBob1 {
          0% {
            transform: translateY(0px) rotate(-2deg);
          }
          50% {
            transform: translateY(-6px) rotate(3deg);
          }
          100% {
            transform: translateY(2px) rotate(-1deg);
          }
        }

        @keyframes mobBoatBob2 {
          0% {
            transform: translateY(-2px) rotate(3deg);
          }
          50% {
            transform: translateY(5px) rotate(-2deg);
          }
          100% {
            transform: translateY(-4px) rotate(2deg);
          }
        }

        /* 6 Floating Bottle Bobbing Keyframes */
        .animate-mob-bottle-1 {
          animation: mobBottleBob1 4.6s ease-in-out infinite alternate;
        }
        .animate-mob-bottle-2 {
          animation: mobBottleBob2 5.2s ease-in-out infinite alternate;
        }
        .animate-mob-bottle-3 {
          animation: mobBottleBob3 4.0s ease-in-out infinite alternate;
        }
        .animate-mob-bottle-4 {
          animation: mobBottleBob4 5.0s ease-in-out infinite alternate;
        }
        .animate-mob-bottle-5 {
          animation: mobBottleBob1 4.3s ease-in-out infinite alternate;
        }
        .animate-mob-bottle-6 {
          animation: mobBottleBob2 5.5s ease-in-out infinite alternate;
        }

        @keyframes mobBottleBob1 {
          0% {
            transform: translateY(0px) rotate(0deg);
          }
          50% {
            transform: translateY(-8px) rotate(4deg);
          }
          100% {
            transform: translateY(3px) rotate(-3deg);
          }
        }

        @keyframes mobBottleBob2 {
          0% {
            transform: translateY(-3px) rotate(2deg);
          }
          50% {
            transform: translateY(6px) rotate(-4deg);
          }
          100% {
            transform: translateY(-7px) rotate(3deg);
          }
        }

        @keyframes mobBottleBob3 {
          0% {
            transform: translateY(2px) rotate(-3deg);
          }
          50% {
            transform: translateY(-7px) rotate(3deg);
          }
          100% {
            transform: translateY(4px) rotate(-2deg);
          }
        }

        @keyframes mobBottleBob4 {
          0% {
            transform: translateY(-5px) rotate(4deg);
          }
          50% {
            transform: translateY(5px) rotate(-3deg);
          }
          100% {
            transform: translateY(-2px) rotate(3deg);
          }
        }

        /* Fish Swimming Animations */
        .animate-mob-fish-1 {
          animation: mobFishSwim1 9s ease-in-out infinite alternate;
        }
        .animate-mob-fish-2 {
          animation: mobFishSwim2 11s ease-in-out infinite alternate;
        }
        .animate-mob-fish-3 {
          animation: mobFishSwim1 8s ease-in-out infinite alternate-reverse;
        }
        .animate-mob-fish-4 {
          animation: mobFishSwim2 10s ease-in-out infinite alternate-reverse;
        }

        @keyframes mobFishSwim1 {
          0% {
            transform: translateX(0px) translateY(0px) rotate(0deg);
          }
          50% {
            transform: translateX(18px) translateY(-4px) rotate(-6deg);
          }
          100% {
            transform: translateX(36px) translateY(2px) rotate(4deg);
          }
        }

        @keyframes mobFishSwim2 {
          0% {
            transform: translateX(0px) translateY(0px) rotate(0deg);
          }
          50% {
            transform: translateX(-16px) translateY(3px) rotate(5deg);
          }
          100% {
            transform: translateX(-32px) translateY(-3px) rotate(-4deg);
          }
        }
      `}</style>
    </div>
  );
};
