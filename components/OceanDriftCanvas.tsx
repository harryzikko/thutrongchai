'use client';

import React, { useState } from 'react';

interface OceanDriftCanvasProps {
  driftCount: number;
  onFishBottle: () => void;
  onWriteBottle?: () => void;
  onOpenMoodSheet?: () => void;
  selectedMoodLabel?: string | null;
  isAudioPlaying?: boolean;
  isModalOpen?: boolean;
  announcementBanner?: React.ReactNode;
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
  finColor: string;
  scale: number;
  direction: 'left' | 'right';
  animClass: string;
  delay: string;
}

export const OceanDriftCanvas: React.FC<OceanDriftCanvasProps> = ({
  driftCount,
  onFishBottle,
  onWriteBottle,
  onOpenMoodSheet,
  selectedMoodLabel,
  isAudioPlaying = false,
  isModalOpen = false,
  announcementBanner
}) => {
  const [hoveredBottleId, setHoveredBottleId] = useState<number | null>(null);
  const [clickRipples, setClickRipples] = useState<{ id: number; x: number; y: number }[]>([]);
  const [fishingBottleId, setFishingBottleId] = useState<number | null>(null);
  const [fishingSplashPos, setFishingSplashPos] = useState<{ x: number; y: number } | null>(null);

  // 14 glowing message bottles drifting back and forth across the ocean
  const bottles: BottleItem[] = [
    // --- Upper Sea (Tier 1 & 2: 43% - 53%) ---
    {
      id: 1,
      xPercent: 16,
      yPercent: 44,
      rotation: -12,
      scale: 0.95,
      animClass: 'animate-bottle-drift-1',
      delay: '0s',
      title: 'Tâm sự đêm muộn'
    },
    {
      id: 2,
      xPercent: 38,
      yPercent: 47,
      rotation: 14,
      scale: 1.0,
      animClass: 'animate-bottle-drift-2',
      delay: '1.8s',
      title: 'Biển đêm vỗ về'
    },
    {
      id: 3,
      xPercent: 64,
      yPercent: 45,
      rotation: -8,
      scale: 0.95,
      animClass: 'animate-bottle-drift-3',
      delay: '3.2s',
      title: 'Gửi ngàn vì sao'
    },
    {
      id: 4,
      xPercent: 86,
      yPercent: 48,
      rotation: 15,
      scale: 1.02,
      animClass: 'animate-bottle-drift-4',
      delay: '0.9s',
      title: 'Lời nhắn gửi phương xa'
    },

    // --- Mid Sea (Tier 3: 55% - 68%) ---
    {
      id: 5,
      xPercent: 10,
      yPercent: 57,
      rotation: -14,
      scale: 1.1,
      animClass: 'animate-bottle-drift-1',
      delay: '2.4s',
      title: 'Tâm tư trôi dạt'
    },
    {
      id: 6,
      xPercent: 28,
      yPercent: 62,
      rotation: 12,
      scale: 1.15,
      animClass: 'animate-bottle-drift-2',
      delay: '0.5s',
      title: 'Một chút bình yên'
    },
    {
      id: 7,
      xPercent: 52,
      yPercent: 58,
      rotation: -10,
      scale: 1.12,
      animClass: 'animate-bottle-drift-3',
      delay: '2.0s',
      title: 'Khơi xa tĩnh lặng'
    },
    {
      id: 8,
      xPercent: 74,
      yPercent: 63,
      rotation: 16,
      scale: 1.15,
      animClass: 'animate-bottle-drift-4',
      delay: '1.4s',
      title: 'Gửi người xa lạ'
    },
    {
      id: 9,
      xPercent: 92,
      yPercent: 59,
      rotation: -12,
      scale: 1.08,
      animClass: 'animate-bottle-drift-1',
      delay: '2.8s',
      title: 'Ngọn đèn hy vọng'
    },

    // --- Lower Sea & Foreground (Tier 4 & 5: 70% - 88%) ---
    {
      id: 10,
      xPercent: 20,
      yPercent: 72,
      rotation: -15,
      scale: 1.2,
      animClass: 'animate-bottle-drift-2',
      delay: '3.0s',
      title: 'Bình yên dưới trăng'
    },
    {
      id: 11,
      xPercent: 44,
      yPercent: 78,
      rotation: 10,
      scale: 1.25,
      animClass: 'animate-bottle-drift-3',
      delay: '1.1s',
      title: 'Gió biển thì thầm'
    },
    {
      id: 12,
      xPercent: 68,
      yPercent: 74,
      rotation: -12,
      scale: 1.22,
      animClass: 'animate-bottle-drift-4',
      delay: '2.6s',
      title: 'Kỷ niệm xưa cũ'
    },
    {
      id: 13,
      xPercent: 88,
      yPercent: 82,
      rotation: 15,
      scale: 1.28,
      animClass: 'animate-bottle-drift-1',
      delay: '0.3s',
      title: 'Hẹn một ngày mai'
    },
    {
      id: 14,
      xPercent: 32,
      yPercent: 86,
      rotation: -8,
      scale: 1.26,
      animClass: 'animate-bottle-drift-2',
      delay: '1.7s',
      title: 'Ước nguyện trôi xa'
    }
  ];

  // 12 colorful pastel fish swimming naturally head-first across wide ocean paths
  const fishes: FishItem[] = [
    // Upper school (38% to 50%)
    { id: 1, xPercent: 12, yPercent: 43, color: '#00e5ff', finColor: '#00b0ff', scale: 1.1, direction: 'right', animClass: 'animate-fish-patrol-r1', delay: '0s' },
    { id: 2, xPercent: 22, yPercent: 45, color: '#80deea', finColor: '#4dd0e1', scale: 0.9, direction: 'right', animClass: 'animate-fish-patrol-r2', delay: '1.2s' },
    { id: 3, xPercent: 54, yPercent: 46, color: '#ffd54f', finColor: '#ffb300', scale: 1.15, direction: 'left', animClass: 'animate-fish-patrol-l1', delay: '2.5s' },
    { id: 4, xPercent: 82, yPercent: 44, color: '#ff4081', finColor: '#f50057', scale: 1.05, direction: 'left', animClass: 'animate-fish-patrol-l2', delay: '3.8s' },

    // Mid school (52% to 68%)
    { id: 5, xPercent: 22, yPercent: 55, color: '#e040fb', finColor: '#aa00ff', scale: 1.1, direction: 'left', animClass: 'animate-fish-patrol-l1', delay: '0.8s' },
    { id: 6, xPercent: 62, yPercent: 56, color: '#00e676', finColor: '#00c853', scale: 1.0, direction: 'right', animClass: 'animate-fish-patrol-r1', delay: '1.9s' },
    { id: 7, xPercent: 10, yPercent: 65, color: '#ff9100', finColor: '#ff6d00', scale: 1.2, direction: 'right', animClass: 'animate-fish-patrol-r2', delay: '2.7s' },
    { id: 8, xPercent: 44, yPercent: 66, color: '#69f0ae', finColor: '#00e676', scale: 0.95, direction: 'left', animClass: 'animate-fish-patrol-l2', delay: '4.1s' },
    { id: 9, xPercent: 86, yPercent: 64, color: '#ff80ab', finColor: '#ff4081', scale: 1.05, direction: 'left', animClass: 'animate-fish-patrol-l1', delay: '0.4s' },

    // Deep ocean school (72% to 84%)
    { id: 10, xPercent: 18, yPercent: 78, color: '#40c4ff', finColor: '#00b0ff', scale: 1.2, direction: 'right', animClass: 'animate-fish-patrol-r1', delay: '1.5s' },
    { id: 11, xPercent: 58, yPercent: 80, color: '#ffd740', finColor: '#ffab00', scale: 1.15, direction: 'left', animClass: 'animate-fish-patrol-l2', delay: '3.1s' },
    { id: 12, xPercent: 76, yPercent: 82, color: '#b388ff', finColor: '#7c4dff', scale: 1.25, direction: 'right', animClass: 'animate-fish-patrol-r2', delay: '2.2s' }
  ];

  // Natural concentric water ripples with bioluminescent bloom
  const handleOceanClick = (e: React.MouseEvent<any>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const newRipple = { id: Date.now() + Math.random(), x, y };
    setClickRipples((prev) => [...prev.slice(-4), newRipple]);

    setTimeout(() => {
      setClickRipples((prev) => prev.filter((r) => r.id !== newRipple.id));
    }, 1800);
  };

  // Silky-smooth interactive fishing animation
  const handleBottleClick = (e: React.MouseEvent, bottle: BottleItem) => {
    e.stopPropagation();
    if (fishingBottleId) return;

    setFishingBottleId(bottle.id);
    setFishingSplashPos({ x: bottle.xPercent, y: bottle.yPercent });
    handleOceanClick(e);

    setTimeout(() => {
      onFishBottle();
      setFishingBottleId(null);
      setFishingSplashPos(null);
    }, 900);
  };

  // Bottom "Vớt một chai" CTA animation
  const handleBottomFishClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (fishingBottleId) return;

    const target = bottles[5] || bottles[0];
    setFishingBottleId(target.id);
    setFishingSplashPos({ x: target.xPercent, y: target.yPercent });

    setTimeout(() => {
      onFishBottle();
      setFishingBottleId(null);
      setFishingSplashPos(null);
    }, 900);
  };

  return (
    <div
      onClick={handleOceanClick}
      className="relative w-full h-full max-h-[100dvh] flex flex-col justify-between overflow-hidden select-none cursor-pointer"
      style={{
        background: 'linear-gradient(180deg, #050f1d 0%, #0a1c36 26%, #0d2547 38%, #07172b 100%)'
      }}
    >
      {/* =========================================================================
          1. SKY, MOONLIGHT, 24 TWINKLING STARS & 3 DOWNWARD SHOOTING STARS
         ========================================================================= */}
      {/* Moonlight Radial Aura */}
      <div className="hidden sm:block absolute top-0 right-[12%] w-88 h-88 rounded-full bg-[#fde5b4]/12 blur-3xl pointer-events-none" style={{ zIndex: 4 }}></div>
      <div className="hidden sm:block absolute top-[20px] right-[16%] w-48 h-48 rounded-full bg-[#fde5b4]/20 blur-2xl pointer-events-none" style={{ zIndex: 4 }}></div>
      <div className="sm:hidden absolute top-[12%] right-[2%] w-48 h-48 rounded-full bg-[#fde5b4]/15 blur-2xl pointer-events-none" style={{ zIndex: 4 }}></div>
      <div className="sm:hidden absolute top-[15%] right-[5%] w-28 h-28 rounded-full bg-[#fde5b4]/22 blur-xl pointer-events-none" style={{ zIndex: 4 }}></div>

      {/* Luminous Warm Full Moon Disc */}
      <div
        className="absolute top-[17%] right-[7%] sm:top-[32px] sm:right-[22%] w-16 h-16 sm:w-22 sm:h-22 rounded-full bg-gradient-to-tr from-[#fdd694] via-[#fde5b4] to-[#fffaf0] shadow-[0_0_35px_rgba(253,229,180,0.65),0_0_80px_rgba(253,229,180,0.3)] pointer-events-none animate-moon-breath"
        style={{ zIndex: 6 }}
      >
        <div className="absolute top-2.5 left-3 w-3 h-3 rounded-full bg-[#e8c783]/20 blur-[0.5px]"></div>
        <div className="absolute top-6 left-6 w-4 h-4 rounded-full bg-[#e8c783]/18 blur-[0.5px]"></div>
        <div className="absolute top-4 left-9 w-2.5 h-2.5 rounded-full bg-[#e8c783]/15 blur-[0.5px]"></div>
      </div>

      {/* Soft Vertical Moonlight Sheen on Water */}
      <div
        className="absolute top-[calc(17%+64px)] right-[9%] sm:top-[calc(32px+88px)] sm:right-[24%] w-12 sm:w-16 h-[calc(38%-17%-50px)] sm:h-[calc(38%-115px)] bg-gradient-to-b from-[#fde5b4]/14 via-[#fde5b4]/6 to-transparent blur-md pointer-events-none"
        style={{ zIndex: 5 }}
      ></div>

      {/* --- 24 Twinkling Sky Stars --- */}
      <div className="absolute top-8 left-[6%] w-1.5 h-1.5 rounded-full bg-white/80 blur-[0.3px] animate-gentle-star-1" style={{ zIndex: 5 }}></div>
      <div className="absolute top-16 left-[14%] w-1 h-1 rounded-full bg-white/60 animate-gentle-star-2" style={{ zIndex: 5 }}></div>
      <div className="absolute top-11 left-[22%] w-2 h-2 rounded-full bg-white/85 blur-[0.5px] animate-gentle-star-3" style={{ zIndex: 5 }}></div>
      <div className="absolute top-26 left-[28%] w-1 h-1 rounded-full bg-white/50 animate-gentle-star-1" style={{ zIndex: 5 }}></div>
      <div className="absolute top-9 left-[35%] w-1.5 h-1.5 rounded-full bg-white/75 blur-[0.3px] animate-gentle-star-2" style={{ zIndex: 5 }}></div>
      <div className="absolute top-22 left-[41%] w-1 h-1 rounded-full bg-white/60 animate-gentle-star-3" style={{ zIndex: 5 }}></div>
      <div className="absolute top-14 left-[48%] w-1.5 h-1.5 rounded-full bg-white/70 animate-gentle-star-1" style={{ zIndex: 5 }}></div>
      <div className="absolute top-29 left-[54%] w-1 h-1 rounded-full bg-white/55 animate-gentle-star-2" style={{ zIndex: 5 }}></div>
      <div className="absolute top-8 left-[61%] w-2 h-2 rounded-full bg-white/80 blur-[0.4px] animate-gentle-star-3" style={{ zIndex: 5 }}></div>
      <div className="absolute top-20 left-[68%] w-1 h-1 rounded-full bg-white/65 animate-gentle-star-1" style={{ zIndex: 5 }}></div>
      <div className="absolute top-12 left-[75%] w-1.5 h-1.5 rounded-full bg-white/70 animate-gentle-star-2" style={{ zIndex: 5 }}></div>
      <div className="absolute top-25 left-[81%] w-1 h-1 rounded-full bg-white/60 animate-gentle-star-3" style={{ zIndex: 5 }}></div>
      <div className="absolute top-10 left-[89%] w-2 h-2 rounded-full bg-white/85 blur-[0.4px] animate-gentle-star-1" style={{ zIndex: 5 }}></div>
      <div className="absolute top-22 left-[95%] w-1 h-1 rounded-full bg-white/55 animate-gentle-star-2" style={{ zIndex: 5 }}></div>
      <div className="absolute top-[32%] left-[10%] w-1 h-1 rounded-full bg-white/50 animate-gentle-star-3" style={{ zIndex: 5 }}></div>
      <div className="absolute top-[34%] left-[25%] w-1.5 h-1.5 rounded-full bg-white/65 blur-[0.3px] animate-gentle-star-1" style={{ zIndex: 5 }}></div>
      <div className="absolute top-[33%] left-[45%] w-1 h-1 rounded-full bg-white/45 animate-gentle-star-2" style={{ zIndex: 5 }}></div>
      <div className="absolute top-[35%] left-[65%] w-1.5 h-1.5 rounded-full bg-white/70 blur-[0.3px] animate-gentle-star-3" style={{ zIndex: 5 }}></div>
      <div className="absolute top-[33%] left-[84%] w-1 h-1 rounded-full bg-white/50 animate-gentle-star-1" style={{ zIndex: 5 }}></div>

      {/* --- 3 DOWNWARD PLUNGING SHOOTING STARS (Sao Băng Bay Chéo Xuống) --- */}
      {/* Meteor 1: Plunges diagonally DOWN and LEFT (145deg) every 7.5s */}
      <div className="meteor-down meteor-down-1 pointer-events-none" style={{ top: '6%', left: '55%', zIndex: 8 }}></div>
      {/* Meteor 2: Plunges diagonally DOWN and LEFT (142deg) every 9.2s */}
      <div className="meteor-down meteor-down-2 pointer-events-none" style={{ top: '10%', left: '80%', zIndex: 8 }}></div>
      {/* Meteor 3: Plunges diagonally DOWN and RIGHT (35deg) every 8.4s */}
      <div className="meteor-down-right pointer-events-none" style={{ top: '4%', left: '22%', zIndex: 8 }}></div>

      {/* =========================================================================
          2. POETIC APP HEADER
         ========================================================================= */}
      <div
        className={`relative pt-14 sm:pt-7 px-4 flex flex-col items-center text-center pointer-events-none transition-opacity duration-300 ${
          isModalOpen ? 'opacity-0 pointer-events-none invisible' : 'opacity-100'
        }`}
        style={{ zIndex: 60 }}
      >
        <h1 className="font-serif text-2xl sm:text-3xl text-white font-normal tracking-wide drop-shadow-[0_2px_14px_rgba(0,0,0,0.8)]">
          Thư Trong Chai
        </h1>
        <p className="text-xs sm:text-sm text-[#b2c8de] mt-1 font-light tracking-wide max-w-xs drop-shadow-[0_1px_8px_rgba(0,0,0,0.6)]">
          Nói với biển cả. Sẽ không ai biết là bạn.
        </p>

        {/* Live Drift Status Pill */}
        <div className="mt-2.5 inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-[#102744]/85 border border-[#234d7d]/60 shadow-[0_4px_16px_rgba(0,10,24,0.5)] backdrop-blur-md pointer-events-auto">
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

        {/* Sea Announcement Banner in Natural Flow */}
        {announcementBanner && (
          <div className="mt-2 w-full flex justify-center pointer-events-auto">
            {announcementBanner}
          </div>
        )}
      </div>

      {/* =========================================================================
          3. OCEAN WATER HORIZON BASE (Solid Water Background from 38% Down)
         ========================================================================= */}
      <div
        className="absolute inset-x-0 top-[38%] bottom-0 bg-gradient-to-b from-[#143457] via-[#0f2947] to-[#07172b] pointer-events-none"
        style={{ zIndex: 0 }}
      ></div>

      {/* =========================================================================
          4. 5 CONTINUOUS UNDULATING OCEAN WAVES (Z-Index 10..30)
         ========================================================================= */}
      {/* Wave Tier 1: Horizon Top Layer (38% to 52%) */}
      <div
        className="absolute inset-x-0 top-[38%] h-[16%] pointer-events-none overflow-hidden"
        style={{ zIndex: 10 }}
      >
        <div className="w-[200%] h-full flex wave-flow-slow-1">
          <svg className="w-full h-full" viewBox="0 0 1200 80" preserveAspectRatio="none" fill="none">
            <path d="M0 6 Q 150 0 300 6 T 600 6 T 900 6 T 1200 6 L 1200 80 L 0 80 Z" fill="#16395e" />
            <path d="M0 6 Q 150 0 300 6 T 600 6 T 900 6 T 1200 6" stroke="#25507d" strokeWidth="2" fill="none" opacity="0.85" />
          </svg>
        </div>
      </div>

      {/* Wave Tier 2: Layer 2 (47% to 63%) */}
      <div
        className="absolute inset-x-0 top-[47%] h-[18%] pointer-events-none overflow-hidden"
        style={{ zIndex: 15 }}
      >
        <div className="w-[200%] h-full flex wave-flow-slow-2">
          <svg className="w-full h-full" viewBox="0 0 1200 90" preserveAspectRatio="none" fill="none">
            <path d="M0 12 Q 150 26 300 12 T 600 12 T 900 12 T 1200 12 L 1200 90 L 0 90 Z" fill="#133254" />
            <path d="M0 12 Q 150 26 300 12 T 600 12 T 900 12 T 1200 12" stroke="#1f456c" strokeWidth="2" fill="none" opacity="0.8" />
          </svg>
        </div>
      </div>

      {/* Wave Tier 3: Layer 3 (57% to 74%) */}
      <div
        className="absolute inset-x-0 top-[57%] h-[20%] pointer-events-none overflow-hidden"
        style={{ zIndex: 20 }}
      >
        <div className="w-[200%] h-full flex wave-flow-slow-3">
          <svg className="w-full h-full" viewBox="0 0 1200 100" preserveAspectRatio="none" fill="none">
            <path d="M0 14 Q 150 0 300 14 T 600 14 T 900 14 T 1200 14 L 1200 100 L 0 100 Z" fill="#102b4a" />
            <path d="M0 14 Q 150 0 300 14 T 600 14 T 900 14 T 1200 14" stroke="#1a3d62" strokeWidth="2.1" fill="none" opacity="0.8" />
          </svg>
        </div>
      </div>

      {/* Wave Tier 4: Layer 4 (67% to 85%) */}
      <div
        className="absolute inset-x-0 top-[67%] h-[22%] pointer-events-none overflow-hidden"
        style={{ zIndex: 25 }}
      >
        <div className="w-[200%] h-full flex wave-flow-slow-4">
          <svg className="w-full h-full" viewBox="0 0 1200 100" preserveAspectRatio="none" fill="none">
            <path d="M0 16 Q 150 30 300 16 T 600 16 T 900 16 T 1200 16 L 1200 100 L 0 100 Z" fill="#0d243f" />
            <path d="M0 16 Q 150 30 300 16 T 600 16 T 900 16 T 1200 16" stroke="#153454" strokeWidth="2.2" fill="none" opacity="0.75" />
          </svg>
        </div>
      </div>

      {/* Wave Tier 5: Foreground Layer 5 (77% to bottom) */}
      <div
        className="absolute inset-x-0 top-[77%] bottom-0 pointer-events-none overflow-hidden"
        style={{ zIndex: 30 }}
      >
        <div className="w-[200%] h-full flex wave-flow-slow-5">
          <svg className="w-full h-full" viewBox="0 0 1200 120" preserveAspectRatio="none" fill="none">
            <path d="M0 16 Q 150 2 300 16 T 600 16 T 900 16 T 1200 16 L 1200 120 L 0 120 Z" fill="#091a31" />
            <path d="M0 16 Q 150 2 300 16 T 600 16 T 900 16 T 1200 16" stroke="#112b48" strokeWidth="2.4" fill="none" opacity="0.75" />
          </svg>
        </div>
      </div>

      {/* =========================================================================
          5. 4 BOATS (Z-Index 40 - Sailing Actively Back and Forth Across Waves)
         ========================================================================= */}
      {/* Boat 1: Left Horizon Sailboat (Sailing across 45px path) */}
      <div
        style={{ top: 'calc(38% - 24px)', left: '12%', zIndex: 40 }}
        className="absolute pointer-events-none animate-boat-sail-1 filter drop-shadow-[0_2px_4px_rgba(0,8,18,0.7)]"
      >
        <svg width="38" height="34" viewBox="0 0 38 34" fill="none">
          <line x1="19" y1="2" x2="19" y2="26" stroke="#5d442d" strokeWidth="1.4" />
          <path d="M19 4 L7 24 L19 24 Z" fill="#f4f8fc" fillOpacity="0.95" />
          <path d="M19 6 L29 24 L19 24 Z" fill="#dce6f0" fillOpacity="0.9" />
          <polygon points="19,1 15,3 19,5" fill="#e53935" />
          <path d="M4 24 C9 24, 29 24, 34 24 L30 30 C26 31, 12 31, 8 30 Z" fill="#3a2818" />
          <path d="M2 25 Q 19 28 36 25" stroke="#25507d" strokeWidth="1.4" fill="none" />
          <ellipse cx="19" cy="27" rx="16" ry="1.8" fill="#4dd0e1" fillOpacity="0.35" />
        </svg>
      </div>

      {/* Boat 2: Mid-ground Sailboat riding Wave Tier 2 Crest (Gliding across 55px path) */}
      <div
        style={{ top: 'calc(47% - 28px)', left: '52%', zIndex: 40 }}
        className="absolute pointer-events-none animate-boat-sail-2 filter drop-shadow-[0_3px_6px_rgba(0,8,18,0.7)]"
      >
        <svg width="44" height="40" viewBox="0 0 44 40" fill="none">
          <line x1="22" y1="2" x2="22" y2="31" stroke="#543e2b" strokeWidth="1.5" />
          <path d="M22 4 L9 28 L22 28 Z" fill="#e8edf2" fillOpacity="0.95" />
          <path d="M22 6 L35 28 L22 28 Z" fill="#cfdbe6" fillOpacity="0.9" />
          <polygon points="22,1 17,3 22,5" fill="#d32f2f" />
          <circle cx="22" cy="14" r="2.2" fill="#ffe082" />
          <circle cx="22" cy="14" r="5.5" fill="#ffe082" fillOpacity="0.4" className="animate-pulse" />
          <path d="M4 28 C11 28, 33 28, 40 28 L36 34 C31 35, 13 35, 8 34 Z" fill="#352415" />
          <path d="M2 29 Q 22 32 42 29" stroke="#1f456c" strokeWidth="1.6" fill="none" />
          <ellipse cx="22" cy="31" rx="19" ry="2" fill="#ffe082" fillOpacity="0.35" />
        </svg>
      </div>

      {/* Boat 3: Right Distant Fishing Boat with Lantern (Drifting across 35px path) */}
      <div
        style={{ top: 'calc(38% - 10px)', right: '14%', zIndex: 40 }}
        className="absolute pointer-events-none animate-boat-sail-3 filter drop-shadow-[0_2px_4px_rgba(0,8,18,0.5)]"
      >
        <svg width="28" height="18" viewBox="0 0 28 18" fill="none">
          <line x1="14" y1="2" x2="14" y2="12" stroke="#483321" strokeWidth="1.1" />
          <circle cx="14" cy="5" r="2" fill="#ffe082" />
          <circle cx="14" cy="5" r="4.5" fill="#ffe082" fillOpacity="0.4" className="animate-pulse" />
          <path d="M3 10 C6 10, 22 10, 25 10 L23 15 C20 16, 8 16, 5 15 Z" fill="#2d1c10" />
          <ellipse cx="14" cy="13" rx="11" ry="1.5" fill="#ffe082" fillOpacity="0.35" />
        </svg>
      </div>

      {/* Boat 4: Left-Center Distant Small Sailboat on Horizon */}
      <div
        style={{ top: 'calc(38% - 18px)', left: '32%', zIndex: 40 }}
        className="absolute pointer-events-none opacity-85 animate-boat-sail-4 filter drop-shadow-[0_2px_4px_rgba(0,8,18,0.5)]"
      >
        <svg width="26" height="26" viewBox="0 0 26 26" fill="none">
          <line x1="13" y1="2" x2="13" y2="20" stroke="#543e2b" strokeWidth="1" />
          <path d="M13 3 L5 18 L13 18 Z" fill="#dce6f0" fillOpacity="0.9" />
          <path d="M13 5 L20 18 L13 18 Z" fill="#b8ccdf" fillOpacity="0.85" />
          <path d="M3 18 C7 18, 19 18, 23 18 L20 22 C18 23, 8 23, 6 22 Z" fill="#2a1d13" />
          <ellipse cx="13" cy="20" rx="10" ry="1.2" fill="#4dd0e1" fillOpacity="0.3" />
        </svg>
      </div>

      {/* =========================================================================
          6. SPARKLING PLANKTON DUST (Z-Index 42)
         ========================================================================= */}
      <div className="absolute top-[44%] left-[28%] w-1.5 h-1.5 bg-[#80deea] rounded-full pointer-events-none animate-pulse" style={{ zIndex: 42 }}></div>
      <div className="absolute top-[46%] left-[60%] w-1.5 h-1.5 bg-[#b2ebf2] rounded-full pointer-events-none animate-gentle-star-2" style={{ zIndex: 42 }}></div>
      <div className="absolute top-[48%] right-[18%] w-1.5 h-1.5 bg-[#80deea] rounded-full pointer-events-none animate-pulse" style={{ zIndex: 42 }}></div>
      <div className="absolute top-[52%] left-[45%] w-1 h-1 bg-[#b2ebf2] rounded-full pointer-events-none" style={{ zIndex: 42 }}></div>
      <div className="absolute top-[55%] left-[82%] w-1.5 h-1.5 bg-[#80deea] rounded-full pointer-events-none animate-gentle-star-1" style={{ zIndex: 42 }}></div>
      <div className="absolute top-[61%] left-[18%] w-1.5 h-1.5 bg-[#80deea] rounded-full pointer-events-none animate-pulse" style={{ zIndex: 42 }}></div>
      <div className="absolute top-[64%] left-[50%] w-1 h-1 bg-[#b2ebf2] rounded-full pointer-events-none" style={{ zIndex: 42 }}></div>
      <div className="absolute top-[66%] right-[25%] w-1.5 h-1.5 bg-[#80deea] rounded-full pointer-events-none animate-gentle-star-3" style={{ zIndex: 42 }}></div>
      <div className="absolute top-[71%] left-[30%] w-1.5 h-1.5 bg-[#b2ebf2] rounded-full pointer-events-none animate-pulse" style={{ zIndex: 42 }}></div>
      <div className="absolute top-[74%] right-[12%] w-1.5 h-1.5 bg-[#80deea] rounded-full pointer-events-none animate-gentle-star-2" style={{ zIndex: 42 }}></div>
      <div className="absolute top-[78%] left-[62%] w-1 h-1 bg-[#80deea] rounded-full pointer-events-none" style={{ zIndex: 42 }}></div>
      <div className="absolute top-[82%] left-[15%] w-1.5 h-1.5 bg-[#b2ebf2] rounded-full pointer-events-none animate-pulse" style={{ zIndex: 42 }}></div>
      <div className="absolute top-[85%] right-[35%] w-1.5 h-1.5 bg-[#80deea] rounded-full pointer-events-none animate-gentle-star-1" style={{ zIndex: 42 }}></div>
      <div className="absolute top-[88%] left-[75%] w-1 h-1 bg-[#b2ebf2] rounded-full pointer-events-none" style={{ zIndex: 42 }}></div>

      {/* =========================================================================
          7. 12 COLORFUL PASTEL FISH (Swimming Head-First with Organic Heading Turns)
         ========================================================================= */}
      {fishes.map((fish) => (
        <div
          key={fish.id}
          style={{
            left: `${fish.xPercent}%`,
            top: `${fish.yPercent}%`,
            animationDelay: fish.delay,
            zIndex: 45
          }}
          className={`absolute pointer-events-none filter drop-shadow-[0_2px_4px_rgba(0,0,0,0.5)] ${fish.animClass}`}
        >
          <svg
            width="32"
            height="18"
            viewBox="0 0 32 18"
            fill="none"
            style={{
              transform: `scale(${fish.scale})`
            }}
          >
            {/* Main Fish Body (Facing RIGHT: Snout at x=28, Tail at x=6) */}
            <path d="M6 9 C11 3, 22 3, 28 9 C22 15, 11 15, 6 9 Z" fill={fish.color} />
            {/* Animated Wiggling Tail Fin */}
            <polygon
              points="6,9 0,3 2.5,9 0,15"
              fill={fish.finColor}
              className="animate-fish-tail-wag"
              style={{ transformOrigin: '6px 9px' }}
            />
            {/* Dorsal Fin */}
            <path d="M14 4 Q 18 1 22 4" stroke={fish.finColor} strokeWidth="1.6" fill="none" />
            {/* Pectoral Fin */}
            <path d="M16 10 Q 14 13 12 12" stroke={fish.finColor} strokeWidth="1.3" fill="none" />
            {/* Eye (Front right: cx=23) */}
            <circle cx="23" cy="7.5" r="1.3" fill="#ffffff" />
            <circle cx="23.4" cy="7.5" r="0.75" fill="#061324" />
          </svg>
        </div>
      ))}

      {/* =========================================================================
          8. 14 GLOWING MESSAGE BOTTLES (Smooth Drift + Non-Jarring Fluid Lift)
         ========================================================================= */}
      {bottles.map((b) => {
        const isHovered = hoveredBottleId === b.id;
        const isBeingFished = fishingBottleId === b.id;

        return (
          <div
            key={b.id}
            onClick={(e) => handleBottleClick(e, b)}
            onMouseEnter={() => setHoveredBottleId(b.id)}
            onMouseLeave={() => setHoveredBottleId(null)}
            style={{
              left: `${b.xPercent}%`,
              top: `${b.yPercent}%`,
              animationDelay: b.delay,
              zIndex: isBeingFished ? 70 : 50
            }}
            className={`absolute -translate-x-1/2 -translate-y-1/2 cursor-pointer group/bottle ${b.animClass}`}
            aria-label={`Vớt chai: ${b.title}`}
          >
            {/* Inner fluid lifting wrapper to guarantee zero snap/stutter */}
            <div
              style={{
                transition: isBeingFished
                  ? 'transform 0.85s cubic-bezier(0.2, 0.9, 0.3, 1), filter 0.7s ease-out'
                  : 'none',
                transform: isBeingFished ? 'translateY(-110px) scale(1.55)' : 'none',
                filter: isBeingFished
                  ? 'drop-shadow(0 0 35px #00e5ff) drop-shadow(0 0 70px #ffe082)'
                  : undefined
              }}
            >
              {/* Glowing Water Ripple Wake under bottle */}
              <div
                className={`absolute -bottom-1.5 left-1/2 -translate-x-1/2 w-16 h-5 rounded-full blur-[2px] pointer-events-none transition-all duration-500 ${
                  isBeingFished ? 'scale-175 bg-cyan-300/80 animate-ping' : 'bg-cyan-400/35 animate-pulse'
                }`}
              ></div>

              {/* Glowing Bottle Artwork Wrapper */}
              <div
                style={{
                  transform: `rotate(${isBeingFished ? 0 : b.rotation}deg) scale(${isHovered ? b.scale * 1.25 : b.scale})`
                }}
                className="relative transition-transform duration-300 filter drop-shadow-[0_4px_14px_rgba(0,18,40,0.95)]"
              >
                {/* Vibrant Cyan / Turquoise Halo Glow */}
                <div
                  className={`absolute -inset-2.5 rounded-full blur-md transition-all duration-300 pointer-events-none ${
                    isBeingFished
                      ? 'bg-cyan-300/90 scale-160 blur-lg animate-pulse'
                      : isHovered
                      ? 'bg-cyan-300/60 scale-140'
                      : 'bg-cyan-400/30 animate-pulse'
                  }`}
                ></div>

                {/* Handcrafted Glass Message Bottle SVG (54x32) */}
                <svg
                  width="54"
                  height="32"
                  viewBox="0 0 54 32"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <defs>
                    <linearGradient id={`p_glass_${b.id}`} x1="0" y1="6" x2="54" y2="26" gradientUnits="userSpaceOnUse">
                      <stop offset="0%" stopColor="#67e8f9" stopOpacity="0.75" />
                      <stop offset="35%" stopColor="#0891b2" stopOpacity="0.85" />
                      <stop offset="70%" stopColor="#0e7490" stopOpacity="0.8" />
                      <stop offset="100%" stopColor="#a5f3fc" stopOpacity="0.75" />
                    </linearGradient>

                    <linearGradient id={`p_scroll_${b.id}`} x1="16" y1="10" x2="42" y2="22" gradientUnits="userSpaceOnUse">
                      <stop offset="0%" stopColor="#fffdfa" />
                      <stop offset="50%" stopColor="#fef3c7" />
                      <stop offset="100%" stopColor="#fde68a" />
                    </linearGradient>

                    <linearGradient id={`p_cork_${b.id}`} x1="0" y1="11" x2="8" y2="21" gradientUnits="userSpaceOnUse">
                      <stop offset="0%" stopColor="#f5deb3" />
                      <stop offset="100%" stopColor="#a0522d" />
                    </linearGradient>
                  </defs>

                  {/* 1. Cork Stopper (Left) */}
                  <rect x="2" y="11.5" width="6.5" height="9" rx="1.5" fill={`url(#p_cork_${b.id})`} stroke="#5c2e0b" strokeWidth="1" />

                  {/* 2. Bottle Neck & Lip */}
                  <path d="M7 11 C7 10, 14 9, 16 10 L17 22 C15 23, 7 22, 7 21 Z" fill={`url(#p_glass_${b.id})`} stroke="#a5f3fc" strokeWidth="1.2" />

                  {/* 3. Main Glass Body (Horizontal Cylinder) */}
                  <path
                    d="M16 9 C19 7, 23 7, 28 7 L45 7 C50 7, 52 10, 52 16 C52 22, 50 25, 45 25 L28 25 C23 25, 19 25, 16 23 Z"
                    fill={`url(#p_glass_${b.id})`}
                    stroke="#a5f3fc"
                    strokeWidth="1.4"
                  />

                  {/* 4. Rolled Parchment Scroll with Red Ribbon Tied Inside */}
                  <g>
                    <rect x="20" y="10.5" width="25" height="11" rx="2" fill={`url(#p_scroll_${b.id})`} stroke="#b45309" strokeWidth="0.8" />
                    <line x1="31" y1="10.5" x2="31" y2="21.5" stroke="#ef4444" strokeWidth="2" />
                    <line x1="22" y1="13.5" x2="29" y2="13.5" stroke="#78350f" strokeWidth="0.9" strokeOpacity="0.6" strokeLinecap="round" />
                    <line x1="22" y1="17.5" x2="28" y2="17.5" stroke="#78350f" strokeWidth="0.9" strokeOpacity="0.6" strokeLinecap="round" />
                    <line x1="33" y1="13.5" x2="42" y2="13.5" stroke="#78350f" strokeWidth="0.9" strokeOpacity="0.6" strokeLinecap="round" />
                    <line x1="33" y1="17.5" x2="40" y2="17.5" stroke="#78350f" strokeWidth="0.9" strokeOpacity="0.6" strokeLinecap="round" />
                  </g>

                  {/* 5. Glass Curved Specular Glare Highlights */}
                  <path d="M18 9 C25 8, 40 8, 48 9" stroke="#ffffff" strokeWidth="1.8" strokeLinecap="round" strokeOpacity="0.95" />
                  <path d="M20 24 C27 24.5, 40 24.5, 47 24" stroke="#a5f3fc" strokeWidth="1.2" strokeLinecap="round" strokeOpacity="0.5" />
                </svg>
              </div>

              {/* Hover Tooltip Pill */}
              {!isBeingFished && (
                <div
                  className={`absolute -top-9 left-1/2 -translate-x-1/2 whitespace-nowrap px-3 py-1 rounded-full bg-[#0a2039]/95 border border-cyan-300 text-[11px] text-cyan-100 font-medium shadow-[0_4px_16px_rgba(0,0,0,0.85)] backdrop-blur-md transition-all duration-200 pointer-events-none flex items-center gap-1.5 ${
                    isHovered ? 'opacity-100 -translate-y-1 scale-100' : 'opacity-0 scale-90 pointer-events-none'
                  }`}
                  style={{ zIndex: 65 }}
                >
                  <span className="material-symbols-outlined text-[13px] text-cyan-300 animate-pulse">sailing</span>
                  <span>{b.title}</span>
                  <span className="text-[10px] text-cyan-300 bg-cyan-950/80 px-1.5 py-0.2 rounded-full font-bold">Vớt chai</span>
                </div>
              )}
            </div>
          </div>
        );
      })}

      {/* Floating Ethereal Water Bubbles & Splash Burst when a bottle is fished */}
      {fishingSplashPos && (
        <div
          className="absolute pointer-events-none"
          style={{
            left: `${fishingSplashPos.x}%`,
            top: `${fishingSplashPos.y}%`,
            zIndex: 65
          }}
        >
          {/* Water rings expanding at surface */}
          <span className="absolute -translate-x-1/2 -translate-y-1/2 w-24 h-9 rounded-full border-2 border-cyan-300 animate-ping"></span>
          <span className="absolute -translate-x-1/2 -translate-y-1/2 w-36 h-12 rounded-full border border-teal-200/80 animate-ping" style={{ animationDelay: '0.15s' }}></span>
          {/* Luminous water spray pearls */}
          <div className="absolute -translate-x-1/2 -translate-y-1/2 w-2 h-2 rounded-full bg-white shadow-[0_0_8px_#67e8f9] animate-droplet-rise-1"></div>
          <div className="absolute -translate-x-1/2 -translate-y-1/2 w-2.5 h-2.5 rounded-full bg-cyan-200 shadow-[0_0_10px_#67e8f9] animate-droplet-rise-2"></div>
          <div className="absolute -translate-x-1/2 -translate-y-1/2 w-2 h-2 rounded-full bg-teal-100 shadow-[0_0_8px_#67e8f9] animate-droplet-rise-3"></div>
        </div>
      )}

      {/* =========================================================================
          9. REALISTIC BIOLUMINESCENT WATER RIPPLES ON CLICK
         ========================================================================= */}
      {clickRipples.map((r) => (
        <div
          key={r.id}
          className="water-ripple-container pointer-events-none"
          style={{
            left: r.x,
            top: r.y,
            zIndex: 55
          }}
        >
          {/* 1. Central Droplet Pop & Splash Spark */}
          <div className="water-droplet-pop"></div>

          {/* 2. Bioluminescent Plankton Flare Bloom */}
          <div className="water-bio-bloom"></div>

          {/* 3. Three Perspective Concentric Wave Rings */}
          <div className="water-ring water-ring-1"></div>
          <div className="water-ring water-ring-2"></div>
          <div className="water-ring water-ring-3"></div>
        </div>
      ))}

      {/* =========================================================================
          10. BOTTOM ACTION BUTTONS
         ========================================================================= */}
      <div
        className={`relative pb-6 sm:pb-8 pt-2 flex items-center justify-center gap-3 px-4 transition-opacity duration-300 ${
          isModalOpen ? 'opacity-0 pointer-events-none invisible' : 'opacity-100'
        }`}
        style={{ zIndex: 60 }}
      >
        {/* "Thả xuống biển" CTA */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            if (onWriteBottle) onWriteBottle();
          }}
          className="px-5 sm:px-8 py-3 rounded-full min-w-[140px] sm:min-w-[176px] bg-[#0d2745]/95 hover:bg-[#13355c] border border-[#2b588c] text-white font-serif text-sm shadow-[0_4px_22px_rgba(0,10,24,0.85)] ring-1 ring-cyan-400/20 backdrop-blur-md transition-all duration-200 active:scale-95 flex items-center justify-center tracking-wide whitespace-nowrap"
        >
          <span>Thả xuống biển</span>
        </button>

        {/* "Vớt một chai" CTA with Animated Fishing Effect */}
        <button
          onClick={handleBottomFishClick}
          className="px-5 sm:px-8 py-3 rounded-full min-w-[140px] sm:min-w-[176px] bg-[#0d2745]/95 hover:bg-[#13355c] border border-[#2b588c] text-white font-serif text-sm shadow-[0_4px_22px_rgba(0,10,24,0.85)] ring-1 ring-cyan-400/20 backdrop-blur-md transition-all duration-200 active:scale-95 flex items-center justify-center tracking-wide whitespace-nowrap"
        >
          <span>Vớt một chai</span>
        </button>
      </div>

      {/* =========================================================================
          11. CSS KEYFRAMES (Downward Meteors, Gliding Ships, Multi-Ring Ripples)
         ========================================================================= */}
      <style jsx>{`
        /* Slow, Majestic Wave Shift */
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
          animation: gentleStar 4.5s ease-in-out infinite alternate;
        }
        .animate-gentle-star-2 {
          animation: gentleStar 6.0s ease-in-out infinite alternate 1s;
        }
        .animate-gentle-star-3 {
          animation: gentleStar 7.5s ease-in-out infinite alternate 2s;
        }
        @keyframes gentleStar {
          0% {
            opacity: 0.25;
            transform: scale(0.85);
          }
          100% {
            opacity: 0.95;
            transform: scale(1.15);
          }
        }

        /* =========================================================================
           DOWNWARD PLUNGING SHOOTING STARS (Sao Băng Bay Chéo Xuống)
           ========================================================================= */
        /* Shooting Star Plunging Down-Left */
        .meteor-down {
          position: absolute;
          width: 95px;
          height: 1.6px;
          background: linear-gradient(90deg, transparent 0%, rgba(125, 237, 226, 0.6) 60%, #ffffff 100%);
          border-radius: 9999px;
          opacity: 0;
          box-shadow: 0 0 8px rgba(255, 255, 255, 0.9), 0 0 16px rgba(125, 237, 226, 0.6);
        }
        .meteor-down::after {
          content: '';
          position: absolute;
          right: -2px;
          top: -1.5px;
          width: 4.5px;
          height: 4.5px;
          border-radius: 50%;
          background: #ffffff;
          box-shadow: 0 0 8px #ffffff, 0 0 16px #67e8f9;
        }

        /* Meteor 1: 145deg (Plunges DOWN and LEFT) */
        .meteor-down-1 {
          animation: meteorPlungeDown1 7.5s cubic-bezier(0.15, 0.85, 0.25, 1) infinite;
          animation-delay: 1.2s;
        }
        @keyframes meteorPlungeDown1 {
          0% {
            transform: rotate(145deg) translateX(0) scale(0);
            opacity: 0;
          }
          4% {
            transform: rotate(145deg) translateX(30px) scale(1);
            opacity: 1;
          }
          18% {
            transform: rotate(145deg) translateX(260px) scale(0.9);
            opacity: 0.9;
          }
          26% {
            transform: rotate(145deg) translateX(380px) scale(0.15);
            opacity: 0;
          }
          100% {
            transform: rotate(145deg) translateX(380px) scale(0);
            opacity: 0;
          }
        }

        /* Meteor 2: 142deg (Plunges DOWN and LEFT) */
        .meteor-down-2 {
          animation: meteorPlungeDown2 9.2s cubic-bezier(0.15, 0.85, 0.25, 1) infinite;
          animation-delay: 4.5s;
        }
        @keyframes meteorPlungeDown2 {
          0% {
            transform: rotate(142deg) translateX(0) scale(0);
            opacity: 0;
          }
          4% {
            transform: rotate(142deg) translateX(25px) scale(1);
            opacity: 1;
          }
          17% {
            transform: rotate(142deg) translateX(250px) scale(0.9);
            opacity: 0.85;
          }
          25% {
            transform: rotate(142deg) translateX(370px) scale(0.15);
            opacity: 0;
          }
          100% {
            transform: rotate(142deg) translateX(370px) scale(0);
            opacity: 0;
          }
        }

        /* Meteor 3: 35deg (Plunges DOWN and RIGHT) */
        .meteor-down-right {
          position: absolute;
          width: 95px;
          height: 1.6px;
          background: linear-gradient(90deg, transparent 0%, rgba(125, 237, 226, 0.6) 60%, #ffffff 100%);
          border-radius: 9999px;
          opacity: 0;
          box-shadow: 0 0 8px rgba(255, 255, 255, 0.9), 0 0 16px rgba(125, 237, 226, 0.6);
          animation: meteorPlungeDownRight 8.4s cubic-bezier(0.15, 0.85, 0.25, 1) infinite;
          animation-delay: 6.8s;
        }
        .meteor-down-right::after {
          content: '';
          position: absolute;
          right: -2px;
          top: -1.5px;
          width: 4.5px;
          height: 4.5px;
          border-radius: 50%;
          background: #ffffff;
          box-shadow: 0 0 8px #ffffff, 0 0 16px #67e8f9;
        }
        @keyframes meteorPlungeDownRight {
          0% {
            transform: rotate(35deg) translateX(0) scale(0);
            opacity: 0;
          }
          4% {
            transform: rotate(35deg) translateX(25px) scale(1);
            opacity: 1;
          }
          18% {
            transform: rotate(35deg) translateX(240px) scale(0.9);
            opacity: 0.9;
          }
          26% {
            transform: rotate(35deg) translateX(350px) scale(0.15);
            opacity: 0;
          }
          100% {
            transform: rotate(35deg) translateX(350px) scale(0);
            opacity: 0;
          }
        }

        /* --- 4 Boats Sailing Back and Forth Across Waves --- */
        .animate-boat-sail-1 {
          animation: boatSail1 16s ease-in-out infinite alternate;
        }
        .animate-boat-sail-2 {
          animation: boatSail2 20s ease-in-out infinite alternate;
        }
        .animate-boat-sail-3 {
          animation: boatSail3 14s ease-in-out infinite alternate;
        }
        .animate-boat-sail-4 {
          animation: boatSail4 18s ease-in-out infinite alternate;
        }

        @keyframes boatSail1 {
          0% {
            transform: translateX(-20px) translateY(0px) rotate(-1.6deg);
          }
          50% {
            transform: translateX(10px) translateY(-2.5px) rotate(1.8deg);
          }
          100% {
            transform: translateX(32px) translateY(1.5px) rotate(-1.0deg);
          }
        }

        @keyframes boatSail2 {
          0% {
            transform: translateX(25px) translateY(-2px) rotate(1.6deg);
          }
          50% {
            transform: translateX(-8px) translateY(2.5px) rotate(-1.6deg);
          }
          100% {
            transform: translateX(-30px) translateY(-1.5px) rotate(1.2deg);
          }
        }

        @keyframes boatSail3 {
          0% {
            transform: translateX(-16px) translateY(0px) rotate(1.0deg);
          }
          50% {
            transform: translateX(8px) translateY(-2px) rotate(-1.2deg);
          }
          100% {
            transform: translateX(22px) translateY(1.5px) rotate(0.8deg);
          }
        }

        @keyframes boatSail4 {
          0% {
            transform: translateX(18px) translateY(1px) rotate(-1.2deg);
          }
          50% {
            transform: translateX(-6px) translateY(-2px) rotate(1.2deg);
          }
          100% {
            transform: translateX(-24px) translateY(1px) rotate(-0.8deg);
          }
        }

        /* --- 14 Bottles Drifting Back and Forth along Current --- */
        .animate-bottle-drift-1 {
          animation: bottleDrift1 8.5s ease-in-out infinite alternate;
        }
        .animate-bottle-drift-2 {
          animation: bottleDrift2 10.2s ease-in-out infinite alternate;
        }
        .animate-bottle-drift-3 {
          animation: bottleDrift3 9.0s ease-in-out infinite alternate;
        }
        .animate-bottle-drift-4 {
          animation: bottleDrift4 11.0s ease-in-out infinite alternate;
        }

        @keyframes bottleDrift1 {
          0% {
            transform: translateX(-22px) translateY(0px) rotate(-2deg);
          }
          50% {
            transform: translateX(8px) translateY(-6px) rotate(3deg);
          }
          100% {
            transform: translateX(26px) translateY(3px) rotate(-2.5deg);
          }
        }

        @keyframes bottleDrift2 {
          0% {
            transform: translateX(22px) translateY(-3px) rotate(2.5deg);
          }
          50% {
            transform: translateX(-8px) translateY(5px) rotate(-3.5deg);
          }
          100% {
            transform: translateX(-26px) translateY(-2px) rotate(2deg);
          }
        }

        @keyframes bottleDrift3 {
          0% {
            transform: translateX(-18px) translateY(3px) rotate(-3deg);
          }
          50% {
            transform: translateX(12px) translateY(-5px) rotate(3deg);
          }
          100% {
            transform: translateX(28px) translateY(4px) rotate(-1.5deg);
          }
        }

        @keyframes bottleDrift4 {
          0% {
            transform: translateX(18px) translateY(-3px) rotate(3deg);
          }
          50% {
            transform: translateX(-10px) translateY(4px) rotate(-2.5deg);
          }
          100% {
            transform: translateX(-22px) translateY(-2px) rotate(2.5deg);
          }
        }

        /* --- Realistic Fish Patrol Swimming: ALWAYS Head-First with Natural Heading Turns --- */
        .animate-fish-patrol-r1 {
          animation: fishPatrolR1 16s ease-in-out infinite;
        }
        .animate-fish-patrol-r2 {
          animation: fishPatrolR2 19s ease-in-out infinite;
        }
        .animate-fish-patrol-l1 {
          animation: fishPatrolL1 17s ease-in-out infinite;
        }
        .animate-fish-patrol-l2 {
          animation: fishPatrolL2 21s ease-in-out infinite;
        }

        /* Continuous gentle tail flutter */
        .animate-fish-tail-wag {
          animation: fishTailWag 0.5s ease-in-out infinite alternate;
        }
        @keyframes fishTailWag {
          0% {
            transform: rotate(-10deg);
          }
          100% {
            transform: rotate(10deg);
          }
        }

        /* Fish starting moving Right (scaleX(1)), turns at right extremity and swims Left (scaleX(-1)) */
        @keyframes fishPatrolR1 {
          0% {
            transform: translateX(-45px) translateY(0px) scaleX(1);
          }
          24% {
            transform: translateX(15px) translateY(-5px) scaleX(1);
          }
          46% {
            transform: translateX(65px) translateY(2px) scaleX(1);
          }
          49% {
            transform: translateX(70px) translateY(0px) scaleX(1);
          }
          52% {
            transform: translateX(68px) translateY(-1px) scaleX(-1);
          }
          75% {
            transform: translateX(10px) translateY(-4px) scaleX(-1);
          }
          96% {
            transform: translateX(-40px) translateY(3px) scaleX(-1);
          }
          98% {
            transform: translateX(-45px) translateY(1px) scaleX(-1);
          }
          100% {
            transform: translateX(-45px) translateY(0px) scaleX(1);
          }
        }

        @keyframes fishPatrolR2 {
          0% {
            transform: translateX(-35px) translateY(2px) scaleX(1);
          }
          24% {
            transform: translateX(20px) translateY(-4px) scaleX(1);
          }
          46% {
            transform: translateX(75px) translateY(3px) scaleX(1);
          }
          49% {
            transform: translateX(80px) translateY(1px) scaleX(1);
          }
          52% {
            transform: translateX(78px) translateY(0px) scaleX(-1);
          }
          75% {
            transform: translateX(18px) translateY(-3px) scaleX(-1);
          }
          96% {
            transform: translateX(-30px) translateY(2px) scaleX(-1);
          }
          98% {
            transform: translateX(-35px) translateY(1px) scaleX(-1);
          }
          100% {
            transform: translateX(-35px) translateY(2px) scaleX(1);
          }
        }

        /* Fish starting moving Left (scaleX(-1)), turns at left extremity and swims Right (scaleX(1)) */
        @keyframes fishPatrolL1 {
          0% {
            transform: translateX(45px) translateY(0px) scaleX(-1);
          }
          24% {
            transform: translateX(-5px) translateY(4px) scaleX(-1);
          }
          46% {
            transform: translateX(-65px) translateY(-3px) scaleX(-1);
          }
          49% {
            transform: translateX(-70px) translateY(-1px) scaleX(-1);
          }
          52% {
            transform: translateX(-68px) translateY(0px) scaleX(1);
          }
          75% {
            transform: translateX(-10px) translateY(3px) scaleX(1);
          }
          96% {
            transform: translateX(40px) translateY(-2px) scaleX(1);
          }
          98% {
            transform: translateX(45px) translateY(0px) scaleX(1);
          }
          100% {
            transform: translateX(45px) translateY(0px) scaleX(-1);
          }
        }

        @keyframes fishPatrolL2 {
          0% {
            transform: translateX(55px) translateY(-2px) scaleX(-1);
          }
          24% {
            transform: translateX(10px) translateY(5px) scaleX(-1);
          }
          46% {
            transform: translateX(-70px) translateY(-2px) scaleX(-1);
          }
          49% {
            transform: translateX(-75px) translateY(0px) scaleX(-1);
          }
          52% {
            transform: translateX(-72px) translateY(1px) scaleX(1);
          }
          75% {
            transform: translateX(-15px) translateY(4px) scaleX(1);
          }
          96% {
            transform: translateX(50px) translateY(-3px) scaleX(1);
          }
          98% {
            transform: translateX(55px) translateY(-1px) scaleX(1);
          }
          100% {
            transform: translateX(55px) translateY(-2px) scaleX(-1);
          }
        }

        /* --- Rising Water Droplets Animation during Fishing Lift --- */
        @keyframes dropletRise1 {
          0% {
            transform: translate(-50%, -50%) scale(0.5);
            opacity: 1;
          }
          100% {
            transform: translate(-18px, -70px) scale(1.3);
            opacity: 0;
          }
        }
        @keyframes dropletRise2 {
          0% {
            transform: translate(-50%, -50%) scale(0.5);
            opacity: 1;
          }
          100% {
            transform: translate(14px, -90px) scale(1.4);
            opacity: 0;
          }
        }
        @keyframes dropletRise3 {
          0% {
            transform: translate(-50%, -50%) scale(0.5);
            opacity: 1;
          }
          100% {
            transform: translate(-6px, -110px) scale(1.2);
            opacity: 0;
          }
        }
        .animate-droplet-rise-1 {
          animation: dropletRise1 0.8s ease-out forwards;
        }
        .animate-droplet-rise-2 {
          animation: dropletRise2 0.85s ease-out forwards 0.05s;
        }
        .animate-droplet-rise-3 {
          animation: dropletRise3 0.9s ease-out forwards 0.1s;
        }

        /* --- Realistic Concentric Water Ripple Classes --- */
        .water-ripple-container {
          position: absolute;
          transform: translate(-50%, -50%);
          pointer-events: none;
        }

        .water-droplet-pop {
          position: absolute;
          left: 50%;
          top: 50%;
          width: 5px;
          height: 5px;
          border-radius: 50%;
          background: #e0f7fa;
          box-shadow: 0 0 10px #80deea;
          transform: translate(-50%, -50%);
          animation: dropletPop 0.6s ease-out forwards;
        }

        @keyframes dropletPop {
          0% {
            transform: translate(-50%, -50%) scale(0) translateY(0);
            opacity: 1;
          }
          40% {
            transform: translate(-50%, -50%) scale(1.3) translateY(-14px);
            opacity: 0.9;
          }
          100% {
            transform: translate(-50%, -50%) scale(0.3) translateY(2px);
            opacity: 0;
          }
        }

        .water-bio-bloom {
          position: absolute;
          left: 50%;
          top: 50%;
          width: 130px;
          height: 44px;
          border-radius: 50%;
          background: radial-gradient(ellipse at center, rgba(125, 237, 226, 0.45) 0%, rgba(14, 116, 144, 0.18) 45%, transparent 75%);
          transform: translate(-50%, -50%);
          animation: bioBloom 1.4s ease-out forwards;
        }

        @keyframes bioBloom {
          0% {
            transform: translate(-50%, -50%) scale(0.2);
            opacity: 0.9;
          }
          50% {
            opacity: 0.7;
          }
          100% {
            transform: translate(-50%, -50%) scale(1.5);
            opacity: 0;
          }
        }

        .water-ring {
          position: absolute;
          left: 50%;
          top: 50%;
          border-radius: 50%;
          border: 1.5px solid rgba(125, 237, 226, 0.85);
          box-shadow: 0 0 8px rgba(77, 208, 225, 0.4);
          transform: translate(-50%, -50%);
        }

        .water-ring-1 {
          width: 65px;
          height: 22px;
          animation: waterWaveRing 1.1s cubic-bezier(0.1, 0.5, 0.2, 1) forwards;
        }

        .water-ring-2 {
          width: 125px;
          height: 40px;
          border-color: rgba(77, 208, 225, 0.7);
          animation: waterWaveRing 1.4s cubic-bezier(0.1, 0.5, 0.2, 1) forwards;
          animation-delay: 0.12s;
        }

        .water-ring-3 {
          width: 180px;
          height: 56px;
          border-color: rgba(38, 166, 154, 0.5);
          border-width: 1px;
          animation: waterWaveRing 1.7s cubic-bezier(0.1, 0.5, 0.2, 1) forwards;
          animation-delay: 0.25s;
        }

        @keyframes waterWaveRing {
          0% {
            transform: translate(-50%, -50%) scale(0.1);
            opacity: 0.95;
          }
          55% {
            opacity: 0.55;
          }
          100% {
            transform: translate(-50%, -50%) scale(1.3);
            opacity: 0;
          }
        }
      `}</style>
    </div>
  );
};
