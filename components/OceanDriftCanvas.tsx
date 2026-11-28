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
  yPercent: number; // 42..88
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
  direction: 'left' | 'right';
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

  // 13 message bottles distributed abundantly across all ocean depths (no empty dead zones)
  const bottles: BottleItem[] = [
    // --- Upper Sea (Tier 1 & 2: 43% - 55%) ---
    {
      id: 1,
      xPercent: 18,
      yPercent: 45,
      rotation: -12,
      scale: 0.95,
      animClass: 'animate-peaceful-bottle-1',
      delay: '0s',
      title: 'Tâm sự đêm muộn'
    },
    {
      id: 2,
      xPercent: 40,
      yPercent: 48,
      rotation: 14,
      scale: 1.0,
      animClass: 'animate-peaceful-bottle-2',
      delay: '1.8s',
      title: 'Biển đêm vỗ về'
    },
    {
      id: 3,
      xPercent: 66,
      yPercent: 44,
      rotation: -8,
      scale: 0.95,
      animClass: 'animate-peaceful-bottle-3',
      delay: '3.2s',
      title: 'Gửi ngàn vì sao'
    },
    {
      id: 4,
      xPercent: 88,
      yPercent: 49,
      rotation: 15,
      scale: 1.02,
      animClass: 'animate-peaceful-bottle-4',
      delay: '0.9s',
      title: 'Lời nhắn gửi phương xa'
    },

    // --- Mid Sea (Tier 3: 56% - 69%) ---
    {
      id: 5,
      xPercent: 10,
      yPercent: 58,
      rotation: -14,
      scale: 1.1,
      animClass: 'animate-peaceful-bottle-5',
      delay: '2.4s',
      title: 'Tâm tư trôi dạt'
    },
    {
      id: 6,
      xPercent: 32,
      yPercent: 62,
      rotation: 12,
      scale: 1.15,
      animClass: 'animate-peaceful-bottle-6',
      delay: '0.5s',
      title: 'Một chút bình yên'
    },
    {
      id: 7,
      xPercent: 54,
      yPercent: 58,
      rotation: -10,
      scale: 1.12,
      animClass: 'animate-peaceful-bottle-1',
      delay: '2.0s',
      title: 'Khơi xa tĩnh lặng'
    },
    {
      id: 8,
      xPercent: 78,
      yPercent: 64,
      rotation: 16,
      scale: 1.15,
      animClass: 'animate-peaceful-bottle-2',
      delay: '1.4s',
      title: 'Gửi người xa lạ'
    },

    // --- Lower Sea & Foreground (Tier 4 & 5: 70% - 88%) ---
    {
      id: 9,
      xPercent: 22,
      yPercent: 73,
      rotation: -15,
      scale: 1.2,
      animClass: 'animate-peaceful-bottle-3',
      delay: '3.0s',
      title: 'Bình yên dưới trăng'
    },
    {
      id: 10,
      xPercent: 46,
      yPercent: 79,
      rotation: 10,
      scale: 1.25,
      animClass: 'animate-peaceful-bottle-4',
      delay: '1.1s',
      title: 'Gió biển thì thầm'
    },
    {
      id: 11,
      xPercent: 70,
      yPercent: 75,
      rotation: -12,
      scale: 1.22,
      animClass: 'animate-peaceful-bottle-5',
      delay: '2.6s',
      title: 'Kỷ niệm xưa cũ'
    },
    {
      id: 12,
      xPercent: 88,
      yPercent: 83,
      rotation: 15,
      scale: 1.28,
      animClass: 'animate-peaceful-bottle-6',
      delay: '0.3s',
      title: 'Hẹn một ngày mai'
    },
    {
      id: 13,
      xPercent: 35,
      yPercent: 87,
      rotation: -8,
      scale: 1.26,
      animClass: 'animate-peaceful-bottle-1',
      delay: '1.7s',
      title: 'Ước nguyện trôi xa'
    }
  ];

  // 12 colorful pastel fish swimming across tiers in schools and pairs
  const fishes: FishItem[] = [
    // Upper school
    { id: 1, xPercent: 14, yPercent: 44, color: '#4dd0e1', direction: 'right', animClass: 'animate-peaceful-fish-1' },
    { id: 2, xPercent: 20, yPercent: 46, color: '#80deea', direction: 'right', animClass: 'animate-peaceful-fish-2' },
    { id: 3, xPercent: 52, yPercent: 46, color: '#ffe082', direction: 'left', animClass: 'animate-peaceful-fish-3' },
    { id: 4, xPercent: 82, yPercent: 45, color: '#f48fb1', direction: 'left', animClass: 'animate-peaceful-fish-1' },

    // Mid school
    { id: 5, xPercent: 26, yPercent: 56, color: '#ce93d8', direction: 'left', animClass: 'animate-peaceful-fish-2' },
    { id: 6, xPercent: 62, yPercent: 57, color: '#4fc3f7', direction: 'right', animClass: 'animate-peaceful-fish-3' },
    { id: 7, xPercent: 8, yPercent: 66, color: '#ffb74d', direction: 'right', animClass: 'animate-peaceful-fish-1' },
    { id: 8, xPercent: 44, yPercent: 67, color: '#a7ffeb', direction: 'left', animClass: 'animate-peaceful-fish-2' },
    { id: 9, xPercent: 85, yPercent: 65, color: '#f8bbd0', direction: 'left', animClass: 'animate-peaceful-fish-3' },

    // Deep ocean school
    { id: 10, xPercent: 18, yPercent: 79, color: '#81d4fa', direction: 'right', animClass: 'animate-peaceful-fish-1' },
    { id: 11, xPercent: 58, yPercent: 81, color: '#ffe082', direction: 'left', animClass: 'animate-peaceful-fish-2' },
    { id: 12, xPercent: 80, yPercent: 83, color: '#b39ddb', direction: 'right', animClass: 'animate-peaceful-fish-3' }
  ];

  const handleOceanClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const newRipple = { id: Date.now() + Math.random(), x, y };
    setClickRipples((prev) => [...prev.slice(-3), newRipple]);

    setTimeout(() => {
      setClickRipples((prev) => prev.filter((r) => r.id !== newRipple.id));
    }, 1400);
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
        background: 'linear-gradient(180deg, #050f1d 0%, #0a1c36 26%, #0d2547 38%, #07172b 100%)'
      }}
    >
      {/* =========================================================================
          1. SKY, MOONLIGHT & STARS
         ========================================================================= */}
      {/* Ethereal Moonlight Radial Aura */}
      <div className="hidden sm:block absolute top-0 right-[12%] w-88 h-88 rounded-full bg-[#fde5b4]/12 blur-3xl pointer-events-none"></div>
      <div className="hidden sm:block absolute top-[20px] right-[16%] w-48 h-48 rounded-full bg-[#fde5b4]/20 blur-2xl pointer-events-none"></div>
      <div className="sm:hidden absolute top-[12%] right-[2%] w-48 h-48 rounded-full bg-[#fde5b4]/15 blur-2xl pointer-events-none"></div>
      <div className="sm:hidden absolute top-[15%] right-[5%] w-28 h-28 rounded-full bg-[#fde5b4]/22 blur-xl pointer-events-none"></div>

      {/* Luminous Warm Full Moon Disc */}
      <div className="absolute top-[17%] right-[7%] sm:top-[32px] sm:right-[22%] w-16 h-16 sm:w-22 sm:h-22 rounded-full bg-gradient-to-tr from-[#fdd694] via-[#fde5b4] to-[#fffaf0] shadow-[0_0_35px_rgba(253,229,180,0.65),0_0_80px_rgba(253,229,180,0.3)] pointer-events-none z-10 animate-moon-breath">
        <div className="absolute top-2.5 left-3 w-3 h-3 rounded-full bg-[#e8c783]/20 blur-[0.5px]"></div>
        <div className="absolute top-6 left-6 w-4 h-4 rounded-full bg-[#e8c783]/18 blur-[0.5px]"></div>
        <div className="absolute top-4 left-9 w-2.5 h-2.5 rounded-full bg-[#e8c783]/15 blur-[0.5px]"></div>
      </div>

      {/* Soft Vertical Moonlight Sheen on Water */}
      <div className="absolute top-[calc(17%+64px)] right-[9%] sm:top-[calc(32px+88px)] sm:right-[24%] w-12 sm:w-16 h-[calc(38%-17%-50px)] sm:h-[calc(38%-115px)] bg-gradient-to-b from-[#fde5b4]/14 via-[#fde5b4]/6 to-transparent blur-md pointer-events-none z-5"></div>

      {/* Gentle Twinkling Stars */}
      <div className="absolute top-10 left-[10%] w-1.5 h-1.5 rounded-full bg-white/70 blur-[0.4px] animate-gentle-star-1"></div>
      <div className="absolute top-24 left-[22%] w-1 h-1 rounded-full bg-white/60 animate-gentle-star-2"></div>
      <div className="absolute top-14 left-[36%] w-1.5 h-1.5 rounded-full bg-white/75 blur-[0.4px] animate-gentle-star-1"></div>
      <div className="absolute top-28 left-[48%] w-1 h-1 rounded-full bg-white/50 animate-gentle-star-3"></div>
      <div className="absolute top-12 left-[62%] w-1.5 h-1.5 rounded-full bg-white/65 animate-gentle-star-2"></div>
      <div className="absolute top-22 left-[82%] w-1 h-1 rounded-full bg-white/55 animate-gentle-star-1"></div>
      <div className="absolute top-16 left-[92%] w-1.5 h-1.5 rounded-full bg-white/60 animate-gentle-star-3"></div>

      {/* =========================================================================
          2. POETIC APP HEADER
         ========================================================================= */}
      <div className="relative z-20 pt-8 sm:pt-12 px-4 flex flex-col items-center text-center pointer-events-none">
        <h1 className="font-serif text-2xl sm:text-3xl text-white font-normal tracking-wide drop-shadow-[0_2px_14px_rgba(0,0,0,0.8)]">
          Thư Trong Chai
        </h1>
        <p className="text-xs sm:text-sm text-[#b2c8de] mt-1 font-light tracking-wide max-w-xs drop-shadow-[0_1px_8px_rgba(0,0,0,0.6)]">
          Nói với biển cả. Sẽ không ai biết là bạn.
        </p>

        {/* Live Drift Status Pill */}
        <div className="mt-3 inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-[#102744]/85 border border-[#234d7d]/60 shadow-[0_4px_16px_rgba(0,10,24,0.5)] backdrop-blur-md pointer-events-auto">
          <span className="material-symbols-outlined text-[14px] text-cyan-300">
            waves
          </span>
          <span className="text-xs text-cyan-100 font-medium tracking-wide">
            {driftCount} chai đang trôi
          </span>
        </div>

        {/* Discreet Mood Check-in Pill */}
        {onOpenMoodSheet && (
          <button
            onClick={(e) => {
              e.stopPropagation();
              onOpenMoodSheet();
            }}
            className="mt-2 inline-flex items-center gap-1.5 px-3 py-0.8 rounded-full bg-[#0d223c]/75 hover:bg-[#143358] border border-primary/20 text-[11px] text-primary/90 shadow-sm backdrop-blur-md transition-all active:scale-95 pointer-events-auto"
          >
            <span>🌿</span>
            <span>{selectedMoodLabel ? `Tâm trạng: ${selectedMoodLabel}` : 'Hôm nay bạn thế nào?'}</span>
            <span className="material-symbols-outlined text-[12px] opacity-70">expand_more</span>
          </button>
        )}
      </div>

      {/* =========================================================================
          3. OCEAN WATER HORIZON BASE (Guarantees Solid Water From 38% Downwards)
         ========================================================================= */}
      {/* Horizon begins strictly at 38%. Zero sky gap underneath boats! */}
      <div className="absolute inset-x-0 top-[38%] bottom-0 bg-gradient-to-b from-[#143457] via-[#0f2947] to-[#07172b] z-0 pointer-events-none"></div>

      {/* =========================================================================
          4. 4 BOATS NATURALLY GROUNDED AND SUBMERGED IN THE WATER
         ========================================================================= */}
      {/* Boat 1: Left Horizon Sailboat (Hull submerged 8px into the horizon water) */}
      <div
        style={{ top: 'calc(38% - 24px)', left: '12%' }}
        className="absolute z-15 pointer-events-none animate-peaceful-boat-1 filter drop-shadow-[0_2px_4px_rgba(0,8,18,0.7)]"
      >
        <svg width="36" height="34" viewBox="0 0 36 34" fill="none">
          {/* Mast */}
          <line x1="18" y1="2" x2="18" y2="26" stroke="#5d442d" strokeWidth="1.3" />
          {/* Main Sail (White) */}
          <path d="M18 4 L7 24 L18 24 Z" fill="#f4f8fc" fillOpacity="0.95" />
          {/* Jib Sail */}
          <path d="M18 6 L28 24 L18 24 Z" fill="#dce6f0" fillOpacity="0.9" />
          {/* Red Flag */}
          <polygon points="18,1 14,3 18,5" fill="#e53935" />
          {/* Wooden Hull sitting in water */}
          <path d="M4 24 C9 24, 27 24, 32 24 L28 30 C25 31, 11 31, 8 30 Z" fill="#3a2818" />
          {/* Water Surface Lapping Line & Ripple Wake */}
          <path d="M2 25 Q 18 28 34 25" stroke="#25507d" strokeWidth="1.4" fill="none" />
          <ellipse cx="18" cy="27" rx="15" ry="1.8" fill="#4dd0e1" fillOpacity="0.3" />
        </svg>
      </div>

      {/* Boat 2: Mid-ground Sailboat riding Wave Tier 2 Crest (Nestled at 47%) */}
      <div
        style={{ top: 'calc(47% - 28px)', left: '48%' }}
        className="absolute z-25 pointer-events-none animate-peaceful-boat-2 filter drop-shadow-[0_3px_6px_rgba(0,8,18,0.7)]"
      >
        <svg width="42" height="40" viewBox="0 0 42 40" fill="none">
          {/* Mast */}
          <line x1="21" y1="2" x2="21" y2="31" stroke="#543e2b" strokeWidth="1.4" />
          {/* Sails */}
          <path d="M21 4 L8 28 L21 28 Z" fill="#e8edf2" fillOpacity="0.95" />
          <path d="M21 6 L33 28 L21 28 Z" fill="#cfdbe6" fillOpacity="0.9" />
          {/* Flag */}
          <polygon points="21,1 16,3 21,5" fill="#d32f2f" />
          {/* Warm Golden Lantern on Mast */}
          <circle cx="21" cy="14" r="2" fill="#ffe082" />
          <circle cx="21" cy="14" r="5" fill="#ffe082" fillOpacity="0.35" className="animate-pulse" />
          {/* Hull submerged in wave crest */}
          <path d="M4 28 C10 28, 32 28, 38 28 L34 34 C30 35, 12 35, 8 34 Z" fill="#352415" />
          {/* Water Lapping around Hull */}
          <path d="M2 29 Q 21 32 40 29" stroke="#1f456c" strokeWidth="1.6" fill="none" />
          <ellipse cx="21" cy="31" rx="18" ry="2" fill="#ffe082" fillOpacity="0.35" />
        </svg>
      </div>

      {/* Boat 3: Right Distant Fishing Boat with Lantern on Horizon */}
      <div
        style={{ top: 'calc(38% - 10px)', right: '14%' }}
        className="absolute z-15 pointer-events-none animate-peaceful-boat-3 filter drop-shadow-[0_2px_4px_rgba(0,8,18,0.5)]"
      >
        <svg width="28" height="18" viewBox="0 0 28 18" fill="none">
          <line x1="14" y1="2" x2="14" y2="12" stroke="#483321" strokeWidth="1.1" />
          {/* Golden Lantern Light */}
          <circle cx="14" cy="5" r="1.8" fill="#ffe082" />
          <circle cx="14" cy="5" r="4" fill="#ffe082" fillOpacity="0.35" className="animate-pulse" />
          {/* Small Hull sitting in water */}
          <path d="M3 10 C6 10, 22 10, 25 10 L23 15 C20 16, 8 16, 5 15 Z" fill="#2d1c10" />
          {/* Reflection */}
          <ellipse cx="14" cy="13" rx="11" ry="1.5" fill="#ffe082" fillOpacity="0.3" />
        </svg>
      </div>

      {/* Boat 4: Left-Center Distant Small Sailboat on Horizon */}
      <div
        style={{ top: 'calc(38% - 18px)', left: '32%' }}
        className="absolute z-15 pointer-events-none opacity-85 animate-peaceful-boat-1 filter drop-shadow-[0_2px_4px_rgba(0,8,18,0.5)]"
      >
        <svg width="26" height="26" viewBox="0 0 26 26" fill="none">
          <line x1="13" y1="2" x2="13" y2="20" stroke="#543e2b" strokeWidth="1" />
          <path d="M13 3 L5 18 L13 18 Z" fill="#dce6f0" fillOpacity="0.9" />
          <path d="M13 5 L20 18 L13 18 Z" fill="#b8ccdf" fillOpacity="0.85" />
          <path d="M3 18 C7 18, 19 18, 23 18 L20 22 C18 23, 8 23, 6 22 Z" fill="#2a1d13" />
          <ellipse cx="13" cy="20" rx="10" ry="1.2" fill="#4dd0e1" fillOpacity="0.25" />
        </svg>
      </div>

      {/* =========================================================================
          5. 5 CONTINUOUS UNDULATING OCEAN WAVES (Calm, Silk-Smooth Rhythm)
         ========================================================================= */}
      {/* Wave Tier 1: Horizon Top Layer (38% to 52%) */}
      <div className="absolute inset-x-0 top-[38%] h-[16%] pointer-events-none overflow-hidden z-10">
        <div className="w-[200%] h-full flex wave-flow-slow-1">
          <svg className="w-full h-full" viewBox="0 0 1200 80" preserveAspectRatio="none" fill="none">
            <path d="M0 6 Q 150 0 300 6 T 600 6 T 900 6 T 1200 6 L 1200 80 L 0 80 Z" fill="#16395e" />
            <path d="M0 6 Q 150 0 300 6 T 600 6 T 900 6 T 1200 6" stroke="#25507d" strokeWidth="2" fill="none" opacity="0.85" />
          </svg>
        </div>
      </div>

      {/* Wave Tier 2: Layer 2 (47% to 63%) */}
      <div className="absolute inset-x-0 top-[47%] h-[18%] pointer-events-none overflow-hidden z-20">
        <div className="w-[200%] h-full flex wave-flow-slow-2">
          <svg className="w-full h-full" viewBox="0 0 1200 90" preserveAspectRatio="none" fill="none">
            <path d="M0 12 Q 150 26 300 12 T 600 12 T 900 12 T 1200 12 L 1200 90 L 0 90 Z" fill="#133254" />
            <path d="M0 12 Q 150 26 300 12 T 600 12 T 900 12 T 1200 12" stroke="#1f456c" strokeWidth="2" fill="none" opacity="0.8" />
          </svg>
        </div>
      </div>

      {/* Wave Tier 3: Layer 3 (57% to 74%) */}
      <div className="absolute inset-x-0 top-[57%] h-[20%] pointer-events-none overflow-hidden z-30">
        <div className="w-[200%] h-full flex wave-flow-slow-3">
          <svg className="w-full h-full" viewBox="0 0 1200 100" preserveAspectRatio="none" fill="none">
            <path d="M0 14 Q 150 0 300 14 T 600 14 T 900 14 T 1200 14 L 1200 100 L 0 100 Z" fill="#102b4a" />
            <path d="M0 14 Q 150 0 300 14 T 600 14 T 900 14 T 1200 14" stroke="#1a3d62" strokeWidth="2.1" fill="none" opacity="0.8" />
          </svg>
        </div>
      </div>

      {/* Wave Tier 4: Layer 4 (67% to 85%) */}
      <div className="absolute inset-x-0 top-[67%] h-[22%] pointer-events-none overflow-hidden z-40">
        <div className="w-[200%] h-full flex wave-flow-slow-4">
          <svg className="w-full h-full" viewBox="0 0 1200 100" preserveAspectRatio="none" fill="none">
            <path d="M0 16 Q 150 30 300 16 T 600 16 T 900 16 T 1200 16 L 1200 100 L 0 100 Z" fill="#0d243f" />
            <path d="M0 16 Q 150 30 300 16 T 600 16 T 900 16 T 1200 16" stroke="#153454" strokeWidth="2.2" fill="none" opacity="0.75" />
          </svg>
        </div>
      </div>

      {/* Wave Tier 5: Foreground Layer 5 (77% to bottom) */}
      <div className="absolute inset-x-0 top-[77%] bottom-0 pointer-events-none overflow-hidden z-50">
        <div className="w-[200%] h-full flex wave-flow-slow-5">
          <svg className="w-full h-full" viewBox="0 0 1200 120" preserveAspectRatio="none" fill="none">
            <path d="M0 16 Q 150 2 300 16 T 600 16 T 900 16 T 1200 16 L 1200 120 L 0 120 Z" fill="#091a31" />
            <path d="M0 16 Q 150 2 300 16 T 600 16 T 900 16 T 1200 16" stroke="#112b48" strokeWidth="2.4" fill="none" opacity="0.75" />
          </svg>
        </div>
      </div>

      {/* =========================================================================
          6. SPARKLING PLANKTON DUST (16 Ambient Bioluminescent Specks)
         ========================================================================= */}
      <div className="absolute top-[44%] left-[28%] w-1.5 h-1.5 bg-[#80deea]/75 rounded-full pointer-events-none animate-pulse z-15"></div>
      <div className="absolute top-[46%] left-[60%] w-1.5 h-1.5 bg-[#b2ebf2]/70 rounded-full pointer-events-none animate-gentle-star-2 z-15"></div>
      <div className="absolute top-[48%] right-[18%] w-1.5 h-1.5 bg-[#80deea]/80 rounded-full pointer-events-none animate-pulse z-15"></div>
      <div className="absolute top-[52%] left-[45%] w-1 h-1 bg-[#b2ebf2]/60 rounded-full pointer-events-none z-25"></div>
      <div className="absolute top-[55%] left-[82%] w-1.5 h-1.5 bg-[#80deea]/70 rounded-full pointer-events-none animate-gentle-star-1 z-25"></div>
      <div className="absolute top-[61%] left-[18%] w-1.5 h-1.5 bg-[#80deea]/75 rounded-full pointer-events-none animate-pulse z-35"></div>
      <div className="absolute top-[64%] left-[50%] w-1 h-1 bg-[#b2ebf2]/65 rounded-full pointer-events-none z-35"></div>
      <div className="absolute top-[66%] right-[25%] w-1.5 h-1.5 bg-[#80deea]/70 rounded-full pointer-events-none animate-gentle-star-3 z-35"></div>
      <div className="absolute top-[71%] left-[30%] w-1.5 h-1.5 bg-[#b2ebf2]/75 rounded-full pointer-events-none animate-pulse z-45"></div>
      <div className="absolute top-[74%] right-[12%] w-1.5 h-1.5 bg-[#80deea]/70 rounded-full pointer-events-none animate-gentle-star-2 z-45"></div>
      <div className="absolute top-[78%] left-[62%] w-1 h-1 bg-[#80deea]/65 rounded-full pointer-events-none z-55"></div>
      <div className="absolute top-[82%] left-[15%] w-1.5 h-1.5 bg-[#b2ebf2]/70 rounded-full pointer-events-none animate-pulse z-55"></div>
      <div className="absolute top-[85%] right-[35%] w-1.5 h-1.5 bg-[#80deea]/75 rounded-full pointer-events-none animate-gentle-star-1 z-55"></div>
      <div className="absolute top-[88%] left-[75%] w-1 h-1 bg-[#b2ebf2]/60 rounded-full pointer-events-none z-55"></div>

      {/* =========================================================================
          7. 12 COLORFUL PASTEL FISH (Schools of peaceful swimming fish)
         ========================================================================= */}
      {fishes.map((fish) => (
        <div
          key={fish.id}
          style={{ left: `${fish.xPercent}%`, top: `${fish.yPercent}%` }}
          className={`absolute pointer-events-none z-35 ${fish.animClass}`}
        >
          <svg
            width="22"
            height="13"
            viewBox="0 0 22 13"
            fill="none"
            style={{ transform: fish.direction === 'left' ? 'scaleX(-1)' : 'scaleX(1)' }}
          >
            <path d="M17 6.5 C15 2.5, 7 2.5, 3 6.5 C7 10.5, 15 10.5, 17 6.5 Z" fill={fish.color} />
            <polygon points="17,6.5 22,2.5 21,6.5 22,10.5" fill={fish.color} />
            <circle cx="6" cy="6" r="0.9" fill="#061324" />
          </svg>
        </div>
      ))}

      {/* =========================================================================
          8. 13 ABUNDANT MESSAGE BOTTLES (Drifting, Glowing, Interactive)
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
            {/* Water Ripple Wake under bottle */}
            <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-14 h-4 rounded-full bg-cyan-400/25 blur-[1px] animate-pulse pointer-events-none"></div>

            {/* Glowing Bottle Artwork Wrapper */}
            <div
              style={{
                transform: `rotate(${b.rotation}deg) scale(${isHovered ? b.scale * 1.25 : b.scale})`
              }}
              className="relative transition-transform duration-300 filter drop-shadow-[0_4px_12px_rgba(0,14,32,0.85)]"
            >
              {/* Soft Cyan Halo Glow */}
              <div
                className={`absolute -inset-2 rounded-full blur-md transition-all duration-300 pointer-events-none ${
                  isHovered ? 'bg-cyan-400/55 scale-140' : 'bg-cyan-400/20 animate-pulse'
                }`}
              ></div>

              {/* Handcrafted Glass Message Bottle SVG */}
              <svg
                width="48"
                height="28"
                viewBox="0 0 48 28"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <defs>
                  <linearGradient id={`p_glass_${b.id}`} x1="0" y1="5" x2="48" y2="23" gradientUnits="userSpaceOnUse">
                    <stop offset="0%" stopColor="#4dd0e1" stopOpacity="0.45" />
                    <stop offset="35%" stopColor="#0e3a60" stopOpacity="0.75" />
                    <stop offset="70%" stopColor="#144d7d" stopOpacity="0.65" />
                    <stop offset="100%" stopColor="#80deea" stopOpacity="0.55" />
                  </linearGradient>

                  <linearGradient id={`p_scroll_${b.id}`} x1="14" y1="9" x2="38" y2="19" gradientUnits="userSpaceOnUse">
                    <stop offset="0%" stopColor="#fffaf0" />
                    <stop offset="50%" stopColor="#f7ebd2" />
                    <stop offset="100%" stopColor="#edd8b0" />
                  </linearGradient>

                  <linearGradient id={`p_cork_${b.id}`} x1="0" y1="10" x2="6" y2="18" gradientUnits="userSpaceOnUse">
                    <stop offset="0%" stopColor="#dfd2b5" />
                    <stop offset="100%" stopColor="#9e8058" />
                  </linearGradient>
                </defs>

                {/* 1. Cork Stopper (Left) */}
                <rect x="2" y="10.5" width="5.5" height="7" rx="1.5" fill={`url(#p_cork_${b.id})`} stroke="#634c30" strokeWidth="0.8" />

                {/* 2. Bottle Neck & Lip */}
                <path d="M6 10 C6 9, 13 8, 14 9 L15 19 C14 20, 6 19, 6 18 Z" fill={`url(#p_glass_${b.id})`} stroke="#80deea" strokeWidth="0.9" />

                {/* 3. Main Glass Body (Horizontal Cylinder) */}
                <path
                  d="M14 8 C17 6, 20 6, 24 6 L40 6 C44 6, 46 9, 46 14 C46 19, 44 22, 40 22 L24 22 C20 22, 17 22, 14 20 Z"
                  fill={`url(#p_glass_${b.id})`}
                  stroke="#80deea"
                  strokeWidth="1.2"
                />

                {/* 4. Rolled Parchment Scroll Sealed Inside */}
                <g>
                  <rect x="18" y="9" width="22" height="10" rx="2" fill={`url(#p_scroll_${b.id})`} stroke="#b59c70" strokeWidth="0.7" />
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
          9. TOUCH / CLICK WATER RIPPLE SHOCKWAVES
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
          10. BOTTOM ACTION BUTTONS (Grounded, Side-by-side Pills)
         ========================================================================= */}
      <div className="relative z-50 mt-auto pb-7 pt-3 flex items-center justify-center gap-3 px-4">
        {/* "Thả xuống biển" CTA */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            if (onWriteBottle) onWriteBottle();
          }}
          className="w-38 sm:w-44 py-3 rounded-full bg-[#0d2745]/90 hover:bg-[#13355c] border border-[#23507d]/70 text-white font-serif text-sm shadow-[0_4px_20px_rgba(0,10,24,0.7)] backdrop-blur-md transition-all duration-200 active:scale-95 flex items-center justify-center tracking-wide"
        >
          <span>Thả xuống biển</span>
        </button>

        {/* "Vớt một chai" CTA */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            onFishBottle();
          }}
          className="w-38 sm:w-44 py-3 rounded-full bg-[#0d2745]/90 hover:bg-[#13355c] border border-[#23507d]/70 text-white font-serif text-sm shadow-[0_4px_20px_rgba(0,10,24,0.7)] backdrop-blur-md transition-all duration-200 active:scale-95 flex items-center justify-center tracking-wide"
        >
          <span>Vớt một chai</span>
        </button>
      </div>

      {/* =========================================================================
          11. CSS KEYFRAMES (Deeply Meditative, Slow Breathing, Butter-Smooth)
         ========================================================================= */}
      <style jsx>{`
        /* Slow, Majestic Wave Shift (19s to 26s periods) */
        .wave-flow-slow-1 {
          animation: peacefulWaveShift 22s cubic-bezier(0.4, 0.0, 0.6, 1.0) infinite alternate;
        }
        .wave-flow-slow-2 {
          animation: peacefulWaveShift 19s cubic-bezier(0.4, 0.0, 0.6, 1.0) infinite alternate-reverse;
        }
        .wave-flow-slow-3 {
          animation: peacefulWaveShift 25s cubic-bezier(0.4, 0.0, 0.6, 1.0) infinite alternate;
        }
        .wave-flow-slow-4 {
          animation: peacefulWaveShift 21s cubic-bezier(0.4, 0.0, 0.6, 1.0) infinite alternate-reverse;
        }
        .wave-flow-slow-5 {
          animation: peacefulWaveShift 24s cubic-bezier(0.4, 0.0, 0.6, 1.0) infinite alternate;
        }

        @keyframes peacefulWaveShift {
          0% {
            transform: translateX(0);
          }
          100% {
            transform: translateX(-50%);
          }
        }

        /* Moon Gentle Breathing Glow */
        .animate-moon-breath {
          animation: moonBreath 8s ease-in-out infinite alternate;
        }
        @keyframes moonBreath {
          0% {
            transform: scale(1);
            filter: drop-shadow(0 0 35px rgba(253, 229, 180, 0.65));
          }
          100% {
            transform: scale(1.02);
            filter: drop-shadow(0 0 50px rgba(253, 229, 180, 0.8));
          }
        }

        /* Calm Stars Fading */
        .animate-gentle-star-1 {
          animation: gentleStar 5s ease-in-out infinite alternate;
        }
        .animate-gentle-star-2 {
          animation: gentleStar 6.5s ease-in-out infinite alternate 1s;
        }
        .animate-gentle-star-3 {
          animation: gentleStar 8s ease-in-out infinite alternate 2s;
        }
        @keyframes gentleStar {
          0% {
            opacity: 0.3;
          }
          100% {
            opacity: 0.95;
          }
        }

        /* Sailboat Natural Waterline Rocking */
        .animate-peaceful-boat-1 {
          animation: peacefulBoatBob1 11s ease-in-out infinite alternate;
        }
        .animate-peaceful-boat-2 {
          animation: peacefulBoatBob2 13s ease-in-out infinite alternate;
        }
        .animate-peaceful-boat-3 {
          animation: peacefulBoatBob3 9s ease-in-out infinite alternate;
        }

        @keyframes peacefulBoatBob1 {
          0% {
            transform: translateY(0px) rotate(-1.2deg);
          }
          50% {
            transform: translateY(-2px) rotate(1.4deg);
          }
          100% {
            transform: translateY(1.5px) rotate(-0.8deg);
          }
        }

        @keyframes peacefulBoatBob2 {
          0% {
            transform: translateY(-1.5px) rotate(1.4deg);
          }
          50% {
            transform: translateY(2px) rotate(-1.2deg);
          }
          100% {
            transform: translateY(-2px) rotate(1.0deg);
          }
        }

        @keyframes peacefulBoatBob3 {
          0% {
            transform: translateY(0px) rotate(0.8deg);
          }
          50% {
            transform: translateY(-1.5px) rotate(-1.0deg);
          }
          100% {
            transform: translateY(1.0px) rotate(0.6deg);
          }
        }

        /* 13 Floating Bottle Gentle Wave Rhythms */
        .animate-peaceful-bottle-1 {
          animation: peacefulBottleBob1 6.2s ease-in-out infinite alternate;
        }
        .animate-peaceful-bottle-2 {
          animation: peacefulBottleBob2 7.1s ease-in-out infinite alternate;
        }
        .animate-peaceful-bottle-3 {
          animation: peacefulBottleBob3 5.8s ease-in-out infinite alternate;
        }
        .animate-peaceful-bottle-4 {
          animation: peacefulBottleBob4 7.5s ease-in-out infinite alternate;
        }
        .animate-peaceful-bottle-5 {
          animation: peacefulBottleBob1 6.6s ease-in-out infinite alternate;
        }
        .animate-peaceful-bottle-6 {
          animation: peacefulBottleBob2 8.0s ease-in-out infinite alternate;
        }

        @keyframes peacefulBottleBob1 {
          0% {
            transform: translateY(0px) rotate(0deg);
          }
          50% {
            transform: translateY(-4px) rotate(1.8deg);
          }
          100% {
            transform: translateY(2px) rotate(-1.5deg);
          }
        }

        @keyframes peacefulBottleBob2 {
          0% {
            transform: translateY(-2px) rotate(1.2deg);
          }
          50% {
            transform: translateY(4px) rotate(-1.8deg);
          }
          100% {
            transform: translateY(-3px) rotate(1.4deg);
          }
        }

        @keyframes peacefulBottleBob3 {
          0% {
            transform: translateY(2px) rotate(-1.5deg);
          }
          50% {
            transform: translateY(-4px) rotate(1.5deg);
          }
          100% {
            transform: translateY(2px) rotate(-1.0deg);
          }
        }

        @keyframes peacefulBottleBob4 {
          0% {
            transform: translateY(-2px) rotate(1.8deg);
          }
          50% {
            transform: translateY(3px) rotate(-1.4deg);
          }
          100% {
            transform: translateY(-1.5px) rotate(1.5deg);
          }
        }

        /* Meditative Swimming Fish Glides */
        .animate-peaceful-fish-1 {
          animation: peacefulFish1 14s ease-in-out infinite alternate;
        }
        .animate-peaceful-fish-2 {
          animation: peacefulFish2 16s ease-in-out infinite alternate;
        }
        .animate-peaceful-fish-3 {
          animation: peacefulFish1 13s ease-in-out infinite alternate-reverse;
        }

        @keyframes peacefulFish1 {
          0% {
            transform: translateX(0px) translateY(0px) rotate(0deg);
          }
          50% {
            transform: translateX(18px) translateY(-2.5px) rotate(-3deg);
          }
          100% {
            transform: translateX(36px) translateY(2px) rotate(2deg);
          }
        }

        @keyframes peacefulFish2 {
          0% {
            transform: translateX(0px) translateY(0px) rotate(0deg);
          }
          50% {
            transform: translateX(-16px) translateY(2px) rotate(2deg);
          }
          100% {
            transform: translateX(-32px) translateY(-2px) rotate(-2deg);
          }
        }
      `}</style>
    </div>
  );
};
