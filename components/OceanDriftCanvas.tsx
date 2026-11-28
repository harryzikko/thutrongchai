'use client';

import React, { useState } from 'react';

interface OceanDriftCanvasProps {
  driftCount: number;
  onFishBottle: () => void;
  onWriteBottle?: () => void;
  isAudioPlaying?: boolean;
}

interface BottleItem {
  id: number;
  xPercent: number; // 0..100
  yPercent: number; // 40..85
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
  isAudioPlaying = false
}) => {
  const [hoveredBottleId, setHoveredBottleId] = useState<number | null>(null);
  const [clickRipples, setClickRipples] = useState<{ id: number; x: number; y: number }[]>([]);

  // 7 message bottles drifting peacefully across the stacked ocean wave layers (matching reference)
  const bottles: BottleItem[] = [
    {
      id: 1,
      xPercent: 12,
      yPercent: 57,
      rotation: -14,
      scale: 1.05,
      animClass: 'animate-bottle-drift-1',
      delay: '0s',
      title: 'Tâm sự đêm muộn'
    },
    {
      id: 2,
      xPercent: 33,
      yPercent: 65,
      rotation: 12,
      scale: 1.1,
      animClass: 'animate-bottle-drift-2',
      delay: '1.2s',
      title: 'Lời nhắn gửi phương xa'
    },
    {
      id: 3,
      xPercent: 41,
      yPercent: 51,
      rotation: -8,
      scale: 0.9,
      animClass: 'animate-bottle-drift-3',
      delay: '0.6s',
      title: 'Tâm tư trôi dạt'
    },
    {
      id: 4,
      xPercent: 57,
      yPercent: 72,
      rotation: 10,
      scale: 1.15,
      animClass: 'animate-bottle-drift-4',
      delay: '1.8s',
      title: 'Gửi người xa lạ'
    },
    {
      id: 5,
      xPercent: 76,
      yPercent: 54,
      rotation: -12,
      scale: 0.95,
      animClass: 'animate-bottle-drift-5',
      delay: '2.4s',
      title: 'Khơi xa biển vắng'
    },
    {
      id: 6,
      xPercent: 86,
      yPercent: 79,
      rotation: 16,
      scale: 1.2,
      animClass: 'animate-bottle-drift-6',
      delay: '0.9s',
      title: 'Bình yên dưới trăng'
    },
    {
      id: 7,
      xPercent: 20,
      yPercent: 48,
      rotation: 6,
      scale: 0.8,
      animClass: 'animate-bottle-drift-7',
      delay: '1.5s',
      title: 'Hy vọng giữa sóng'
    }
  ];

  // Colorful little fish swimming through the wave depths
  const fishes: FishItem[] = [
    { id: 1, xPercent: 28, yPercent: 53, color: '#64b5f6', animClass: 'animate-fish-swim-1' },
    { id: 2, xPercent: 89, yPercent: 68, color: '#ce93d8', animClass: 'animate-fish-swim-2' },
    { id: 3, xPercent: 86, yPercent: 75, color: '#4dd0e1', animClass: 'animate-fish-swim-3' },
    { id: 4, xPercent: 69, yPercent: 85, color: '#ffe082', animClass: 'animate-fish-swim-4' }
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
      className="relative w-full -mx-margin w-[calc(100%+2*var(--margin))] sm:-mx-6 sm:w-[calc(100%+3rem)] min-h-[520px] sm:min-h-[580px] flex flex-col justify-between overflow-hidden select-none cursor-pointer group"
      style={{
        background: 'linear-gradient(180deg, #091830 0%, #0d2345 35%, #0f2a4e 42%, #0a1f3a 100%)'
      }}
    >
      {/* =========================================================================
          1. SKY, MOONLIGHT & STARS
         ========================================================================= */}
      {/* Soft Radiant Halo around Moon */}
      <div className="absolute top-2 right-[10%] w-56 h-56 rounded-full bg-[#fde3b0]/15 blur-3xl pointer-events-none"></div>
      <div className="absolute top-6 right-[14%] w-32 h-32 rounded-full bg-[#fde3b0]/25 blur-2xl pointer-events-none"></div>

      {/* Large Glowing Full Moon */}
      <div className="absolute top-8 right-[15%] w-18 h-18 sm:w-22 sm:h-22 rounded-full bg-gradient-to-tr from-[#fdd89a] via-[#fde3b0] to-[#fff6e0] shadow-[0_0_50px_rgba(253,227,176,0.7),0_0_100px_rgba(253,227,176,0.35)] pointer-events-none"></div>

      {/* Atmospheric Starry Night Sky */}
      <div className="absolute top-6 left-[10%] w-1.5 h-1.5 rounded-full bg-white/70 blur-[0.5px] animate-pulse"></div>
      <div className="absolute top-14 left-[22%] w-1 h-1 rounded-full bg-white/60 animate-ping" style={{ animationDuration: '4s' }}></div>
      <div className="absolute top-9 left-[35%] w-1.5 h-1.5 rounded-full bg-white/75 blur-[0.5px]"></div>
      <div className="absolute top-18 left-[48%] w-1 h-1 rounded-full bg-white/50 animate-ping" style={{ animationDuration: '5s' }}></div>
      <div className="absolute top-7 left-[65%] w-1.5 h-1.5 rounded-full bg-white/70 blur-[0.5px] animate-pulse"></div>
      <div className="absolute top-16 left-[78%] w-1 h-1 rounded-full bg-white/55"></div>
      <div className="absolute top-11 left-[92%] w-1 h-1 rounded-full bg-white/60 animate-pulse"></div>

      {/* Horizon Stars right above the sea */}
      <div className="absolute top-[32%] left-[16%] w-1 h-1 rounded-full bg-white/40"></div>
      <div className="absolute top-[34%] left-[45%] w-1 h-1 rounded-full bg-white/50 animate-pulse"></div>
      <div className="absolute top-[31%] left-[82%] w-1 h-1 rounded-full bg-white/45"></div>

      {/* =========================================================================
          2. HORIZON SAILBOATS (Peaceful, drifting, bobbing)
         ========================================================================= */}
      {/* Sailboat 1 (Far Left Horizon) */}
      <div className="absolute top-[35%] left-[9%] z-10 pointer-events-none animate-boat-bob-1 filter drop-shadow-[0_2px_4px_rgba(0,0,0,0.5)]">
        <svg width="32" height="34" viewBox="0 0 32 34" fill="none">
          {/* Mast */}
          <line x1="16" y1="4" x2="16" y2="27" stroke="#7a6042" strokeWidth="1.2" />
          {/* Triangular Sail */}
          <path d="M16 5 L6 25 L16 25 Z" fill="#e8edf2" fillOpacity="0.95" />
          <path d="M16 7 L24 25 L16 25 Z" fill="#d2dbe3" fillOpacity="0.9" />
          {/* Red Flag */}
          <polygon points="16,3 12,5 16,7" fill="#e53935" />
          {/* Hull */}
          <path d="M3 26 C7 26, 25 26, 29 26 L26 31 C23 32, 9 32, 6 31 Z" fill="#543e2b" />
        </svg>
      </div>

      {/* Sailboat 2 (Center-Left Horizon with Mast Light) */}
      <div className="absolute top-[30%] left-[33%] z-10 pointer-events-none animate-boat-bob-2 filter drop-shadow-[0_4px_8px_rgba(0,0,0,0.6)]">
        <svg width="42" height="46" viewBox="0 0 42 46" fill="none">
          {/* Mast */}
          <line x1="21" y1="4" x2="21" y2="38" stroke="#684f35" strokeWidth="1.5" />
          {/* Main Sail */}
          <path d="M21 6 L8 35 L21 35 Z" fill="#f0f4f8" fillOpacity="0.95" />
          {/* Jib Sail */}
          <path d="M21 8 L32 35 L21 35 Z" fill="#d8e2eb" fillOpacity="0.9" />
          {/* Red Pennant */}
          <polygon points="21,3 16,5.5 21,8" fill="#d32f2f" />
          {/* Golden Lantern Glow at Cabin */}
          <circle cx="21" cy="34" r="2" fill="#ffe082" />
          <circle cx="21" cy="34" r="5" fill="#ffe082" fillOpacity="0.4" className="animate-pulse" />
          {/* Hull */}
          <path d="M5 36 C10 36, 32 36, 37 36 L33 43 C29 44, 13 44, 9 43 Z" fill="#422f1d" />
        </svg>
      </div>

      {/* Sailboat 3 (Distant Horizon Silhouette) */}
      <div className="absolute top-[37%] left-[55%] z-10 pointer-events-none animate-boat-bob-3 opacity-70">
        <svg width="22" height="24" viewBox="0 0 22 24" fill="none">
          <line x1="11" y1="3" x2="11" y2="19" stroke="#4a3826" strokeWidth="1" />
          <path d="M11 4 L4 18 L11 18 Z" fill="#ccd7e0" />
          <path d="M11 6 L17 18 L11 18 Z" fill="#b0c0ce" />
          <path d="M2 19 L20 19 L18 23 L4 23 Z" fill="#362516" />
        </svg>
      </div>

      {/* =========================================================================
          3. 5 STACKED UNDULATING OCEAN WAVE TIERS (Horizontal Layers with Crests)
         ========================================================================= */}
      {/* Wave Tier 1: Horizon Top Wave */}
      <div className="absolute inset-x-0 top-[38%] h-[20%] pointer-events-none overflow-hidden z-0">
        <div className="w-[200%] h-full flex wave-flow-1">
          <svg className="w-full h-full" viewBox="0 0 1200 100" preserveAspectRatio="none" fill="none">
            <path
              d="M0 25 Q 150 5 300 25 T 600 25 T 900 25 T 1200 25 L 1200 100 L 0 100 Z"
              fill="#183a60"
            />
            <path
              d="M0 25 Q 150 5 300 25 T 600 25 T 900 25 T 1200 25"
              stroke="#2a5784"
              strokeWidth="1.8"
              fill="none"
            />
          </svg>
        </div>
      </div>

      {/* Wave Tier 2: Upper Mid Wave */}
      <div className="absolute inset-x-0 top-[46%] h-[22%] pointer-events-none overflow-hidden z-10">
        <div className="w-[200%] h-full flex wave-flow-2">
          <svg className="w-full h-full" viewBox="0 0 1200 100" preserveAspectRatio="none" fill="none">
            <path
              d="M0 28 Q 150 48 300 28 T 600 28 T 900 28 T 1200 28 L 1200 100 L 0 100 Z"
              fill="#143354"
            />
            <path
              d="M0 28 Q 150 48 300 28 T 600 28 T 900 28 T 1200 28"
              stroke="#224b74"
              strokeWidth="2"
              fill="none"
            />
          </svg>
        </div>
      </div>

      {/* Wave Tier 3: Middle Ocean Wave */}
      <div className="absolute inset-x-0 top-[56%] h-[24%] pointer-events-none overflow-hidden z-20">
        <div className="w-[200%] h-full flex wave-flow-3">
          <svg className="w-full h-full" viewBox="0 0 1200 100" preserveAspectRatio="none" fill="none">
            <path
              d="M0 26 Q 150 6 300 26 T 600 26 T 900 26 T 1200 26 L 1200 100 L 0 100 Z"
              fill="#102b48"
            />
            <path
              d="M0 26 Q 150 6 300 26 T 600 26 T 900 26 T 1200 26"
              stroke="#1b4169"
              strokeWidth="2"
              fill="none"
            />
          </svg>
        </div>
      </div>

      {/* Wave Tier 4: Lower Deep Wave */}
      <div className="absolute inset-x-0 top-[66%] h-[26%] pointer-events-none overflow-hidden z-30">
        <div className="w-[200%] h-full flex wave-flow-4">
          <svg className="w-full h-full" viewBox="0 0 1200 100" preserveAspectRatio="none" fill="none">
            <path
              d="M0 30 Q 150 50 300 30 T 600 30 T 900 30 T 1200 30 L 1200 100 L 0 100 Z"
              fill="#0d233d"
            />
            <path
              d="M0 30 Q 150 50 300 30 T 600 30 T 900 30 T 1200 30"
              stroke="#17385c"
              strokeWidth="2.2"
              fill="none"
            />
          </svg>
        </div>
      </div>

      {/* Wave Tier 5: Deep Foreground Wave (Bottom) */}
      <div className="absolute inset-x-0 top-[76%] bottom-0 pointer-events-none overflow-hidden z-40">
        <div className="w-[200%] h-full flex wave-flow-5">
          <svg className="w-full h-full" viewBox="0 0 1200 120" preserveAspectRatio="none" fill="none">
            <path
              d="M0 28 Q 150 8 300 28 T 600 28 T 900 28 T 1200 28 L 1200 120 L 0 120 Z"
              fill="#091b31"
            />
            <path
              d="M0 28 Q 150 8 300 28 T 600 28 T 900 28 T 1200 28"
              stroke="#143050"
              strokeWidth="2.2"
              fill="none"
            />
          </svg>
        </div>
      </div>

      {/* =========================================================================
          4. SPARKLING PLANKTON PIXELS IN THE WATER
         ========================================================================= */}
      <div className="absolute top-[48%] left-[19%] w-1.5 h-1.5 bg-[#80deea]/80 rounded-2xs pointer-events-none animate-pulse"></div>
      <div className="absolute top-[58%] left-[27%] w-1 h-1 bg-[#b2ebf2]/70 rounded-2xs pointer-events-none animate-ping" style={{ animationDuration: '3s' }}></div>
      <div className="absolute top-[68%] left-[50%] w-1.5 h-1.5 bg-[#80deea]/60 rounded-2xs pointer-events-none"></div>
      <div className="absolute top-[54%] left-[69%] w-1.5 h-1.5 bg-[#b2ebf2]/80 rounded-2xs pointer-events-none animate-pulse"></div>
      <div className="absolute top-[64%] left-[76%] w-1 h-1 bg-[#80deea]/70 rounded-2xs pointer-events-none"></div>
      <div className="absolute top-[74%] left-[84%] w-1.5 h-1.5 bg-[#b2ebf2]/60 rounded-2xs pointer-events-none"></div>

      {/* =========================================================================
          5. CUTE COLORFUL SWIMMING FISH
         ========================================================================= */}
      {fishes.map((fish) => (
        <div
          key={fish.id}
          style={{ left: `${fish.xPercent}%`, top: `${fish.yPercent}%` }}
          className={`absolute pointer-events-none z-35 ${fish.animClass}`}
        >
          <svg width="22" height="13" viewBox="0 0 22 13" fill="none">
            {/* Fish Body */}
            <path
              d="M17 6.5 C15 2.5, 7 2.5, 3 6.5 C7 10.5, 15 10.5, 17 6.5 Z"
              fill={fish.color}
            />
            {/* Tail */}
            <polygon points="17,6.5 22,2.5 21,6.5 22,10.5" fill={fish.color} />
            {/* Eye */}
            <circle cx="6" cy="6" r="0.9" fill="#061324" />
          </svg>
        </div>
      ))}

      {/* =========================================================================
          6. FLOATING MESSAGE BOTTLES (Interactive, Bobbing on Wave Tiers)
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
            className={`absolute -translate-x-1/2 -translate-y-1/2 cursor-pointer z-45 group/bottle ${b.animClass}`}
            aria-label={`Vớt chai: ${b.title}`}
          >
            {/* Water Ripple Ring under bottle */}
            <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-14 h-4 rounded-full bg-cyan-400/20 blur-[1px] animate-pulse pointer-events-none"></div>

            {/* Glowing Bottle Artwork Wrapper */}
            <div
              style={{
                transform: `rotate(${b.rotation}deg) scale(${isHovered ? b.scale * 1.25 : b.scale})`
              }}
              className="relative transition-transform duration-300 filter drop-shadow-[0_4px_12px_rgba(0,14,32,0.85)]"
            >
              {/* Outer Bioluminescent Halo on Hover */}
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
                  {/* Glass Shading */}
                  <linearGradient id={`glassH_${b.id}`} x1="0" y1="5" x2="48" y2="23" gradientUnits="userSpaceOnUse">
                    <stop offset="0%" stopColor="#4dd0e1" stopOpacity="0.4" />
                    <stop offset="35%" stopColor="#0e3a60" stopOpacity="0.75" />
                    <stop offset="70%" stopColor="#144d7d" stopOpacity="0.65" />
                    <stop offset="100%" stopColor="#80deea" stopOpacity="0.5" />
                  </linearGradient>

                  {/* Parchment Scroll Inside */}
                  <linearGradient id={`scrollH_${b.id}`} x1="14" y1="9" x2="38" y2="19" gradientUnits="userSpaceOnUse">
                    <stop offset="0%" stopColor="#fffaf0" />
                    <stop offset="50%" stopColor="#f7ebd2" />
                    <stop offset="100%" stopColor="#edd8b0" />
                  </linearGradient>

                  {/* Cork Stopper */}
                  <linearGradient id={`corkH_${b.id}`} x1="0" y1="10" x2="6" y2="18" gradientUnits="userSpaceOnUse">
                    <stop offset="0%" stopColor="#dfd2b5" />
                    <stop offset="100%" stopColor="#9e8058" />
                  </linearGradient>
                </defs>

                {/* 1. Cork Stopper (Left) */}
                <rect x="2" y="10.5" width="5.5" height="7" rx="1.5" fill={`url(#corkH_${b.id})`} stroke="#634c30" strokeWidth="0.8" />

                {/* 2. Bottle Neck & Lip */}
                <path d="M6 10 C6 9, 13 8, 14 9 L15 19 C14 20, 6 19, 6 18 Z" fill={`url(#glassH_${b.id})`} stroke="#80deea" strokeWidth="0.9" />

                {/* 3. Main Glass Body (Horizontal Cylinder) */}
                <path
                  d="M14 8 C17 6, 20 6, 24 6 L40 6 C44 6, 46 9, 46 14 C46 19, 44 22, 40 22 L24 22 C20 22, 17 22, 14 20 Z"
                  fill={`url(#glassH_${b.id})`}
                  stroke="#80deea"
                  strokeWidth="1.2"
                />

                {/* 4. Rolled Parchment Scroll Sealed Inside */}
                <g>
                  <rect x="18" y="9" width="22" height="10" rx="2" fill={`url(#scrollH_${b.id})`} stroke="#b59c70" strokeWidth="0.7" />
                  {/* Crimson Ribbon Seal */}
                  <line x1="28" y1="9" x2="28" y2="19" stroke="#d32f2f" strokeWidth="1.5" />
                  {/* Faint Text Markings */}
                  <line x1="20" y1="12" x2="26" y2="12" stroke="#7a6240" strokeWidth="0.8" strokeOpacity="0.5" strokeLinecap="round" />
                  <line x1="20" y1="15" x2="25" y2="15" stroke="#7a6240" strokeWidth="0.8" strokeOpacity="0.5" strokeLinecap="round" />
                  <line x1="30" y1="12" x2="38" y2="12" stroke="#7a6240" strokeWidth="0.8" strokeOpacity="0.5" strokeLinecap="round" />
                  <line x1="30" y1="15" x2="36" y2="15" stroke="#7a6240" strokeWidth="0.8" strokeOpacity="0.5" strokeLinecap="round" />
                </g>

                {/* 5. Glass Curved Specular Glare (White Reflection along top) */}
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
          7. TOUCH / CLICK WATER RIPPLE SHOCKWAVES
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
          8. BOTTOM ACTION BUTTONS (Side-by-side matching the reference)
         ========================================================================= */}
      <div className="relative z-50 mt-auto pb-6 pt-4 flex items-center justify-center gap-3 px-4">
        {/* "Thả xuống biển" CTA */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            if (onWriteBottle) onWriteBottle();
          }}
          className="px-6 py-3 rounded-full bg-[#0f2c4e]/85 hover:bg-[#163b66] border border-[#23588a]/70 text-white font-medium text-sm shadow-[0_4px_20px_rgba(0,10,24,0.6)] backdrop-blur-md transition-all duration-200 active:scale-95 flex items-center gap-2"
        >
          <span>Thả xuống biển</span>
        </button>

        {/* "Vớt một chai" CTA */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            onFishBottle();
          }}
          className="px-6 py-3 rounded-full bg-[#0f2c4e]/85 hover:bg-[#163b66] border border-[#23588a]/70 text-white font-medium text-sm shadow-[0_4px_20px_rgba(0,10,24,0.6)] backdrop-blur-md transition-all duration-200 active:scale-95 flex items-center gap-2"
        >
          <span>Vớt một chai</span>
        </button>
      </div>

      {/* =========================================================================
          9. CSS ANIMATIONS & CONTINUOUS HORIZONTAL WAVE FLOW
         ========================================================================= */}
      <style jsx>{`
        /* Continuous Smooth Wave Flow Across Screen */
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

        @keyframes waveShift {
          0% {
            transform: translateX(0);
          }
          100% {
            transform: translateX(-50%);
          }
        }

        /* Sailboat Gentle Horizon Bobbing */
        .animate-boat-bob-1 {
          animation: boatBob1 4.5s ease-in-out infinite alternate;
        }
        .animate-boat-bob-2 {
          animation: boatBob2 5.2s ease-in-out infinite alternate;
        }
        .animate-boat-bob-3 {
          animation: boatBob1 3.8s ease-in-out infinite alternate;
        }

        @keyframes boatBob1 {
          0% {
            transform: translateY(0px) rotate(-2deg);
          }
          50% {
            transform: translateY(-5px) rotate(3deg);
          }
          100% {
            transform: translateY(2px) rotate(-1deg);
          }
        }

        @keyframes boatBob2 {
          0% {
            transform: translateY(-2px) rotate(3deg);
          }
          50% {
            transform: translateY(4px) rotate(-2deg);
          }
          100% {
            transform: translateY(-4px) rotate(2deg);
          }
        }

        /* 7 Floating Bottle Bobbing Keyframes */
        .animate-bottle-drift-1 {
          animation: bottleBob1 4.8s ease-in-out infinite alternate;
        }
        .animate-bottle-drift-2 {
          animation: bottleBob2 5.4s ease-in-out infinite alternate;
        }
        .animate-bottle-drift-3 {
          animation: bottleBob3 4.2s ease-in-out infinite alternate;
        }
        .animate-bottle-drift-4 {
          animation: bottleBob4 5.0s ease-in-out infinite alternate;
        }
        .animate-bottle-drift-5 {
          animation: bottleBob1 4.4s ease-in-out infinite alternate;
        }
        .animate-bottle-drift-6 {
          animation: bottleBob2 5.6s ease-in-out infinite alternate;
        }
        .animate-bottle-drift-7 {
          animation: bottleBob3 4.0s ease-in-out infinite alternate;
        }

        @keyframes bottleBob1 {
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

        @keyframes bottleBob2 {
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

        @keyframes bottleBob3 {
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

        @keyframes bottleBob4 {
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
        .animate-fish-swim-1 {
          animation: fishSwim1 9s ease-in-out infinite alternate;
        }
        .animate-fish-swim-2 {
          animation: fishSwim2 11s ease-in-out infinite alternate;
        }
        .animate-fish-swim-3 {
          animation: fishSwim1 8s ease-in-out infinite alternate-reverse;
        }
        .animate-fish-swim-4 {
          animation: fishSwim2 10s ease-in-out infinite alternate-reverse;
        }

        @keyframes fishSwim1 {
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

        @keyframes fishSwim2 {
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
