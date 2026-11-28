'use client';

import React, { useState, useEffect } from 'react';

interface OceanDriftCanvasProps {
  driftCount: number;
  onFishBottle: () => void;
  isAudioPlaying?: boolean;
}

interface DriftingBottleItem {
  id: number;
  xPercent: number; // 10% to 90%
  yPercent: number; // 25% to 75%
  scale: number; // 0.7 to 1.1
  bobbingDuration: number; // 3s to 6s
  delay: number;
  rotation: number;
  label: string;
}

export const OceanDriftCanvas: React.FC<OceanDriftCanvasProps> = ({
  driftCount,
  onFishBottle,
  isAudioPlaying
}) => {
  const [hoveredBottleId, setHoveredBottleId] = useState<number | null>(null);
  const [ripples, setRipples] = useState<{ id: number; x: number; y: number }[]>([]);

  // 4 floating bottles drifting peacefully at different ocean coordinates
  const bottles: DriftingBottleItem[] = [
    {
      id: 1,
      xPercent: 24,
      yPercent: 48,
      scale: 1.05,
      bobbingDuration: 4.2,
      delay: 0,
      rotation: -8,
      label: 'Một nỗi lòng đêm muộn'
    },
    {
      id: 2,
      xPercent: 68,
      yPercent: 36,
      scale: 0.85,
      bobbingDuration: 5.1,
      delay: 1.2,
      rotation: 12,
      label: 'Lời nhắn gửi phương xa'
    },
    {
      id: 3,
      xPercent: 44,
      yPercent: 62,
      scale: 0.95,
      bobbingDuration: 3.8,
      delay: 0.6,
      rotation: -4,
      label: 'Tâm tư trôi dạt'
    },
    {
      id: 4,
      xPercent: 82,
      yPercent: 55,
      scale: 0.75,
      bobbingDuration: 4.8,
      delay: 1.8,
      rotation: 15,
      label: 'Khơi xa biển vắng'
    }
  ];

  const handleBottleClick = (b: DriftingBottleItem, e: React.MouseEvent) => {
    // Spawn a gentle splash water ripple at click point
    const rect = e.currentTarget.getBoundingClientRect();
    const newRipple = {
      id: Date.now(),
      x: rect.width / 2,
      y: rect.height / 2
    };
    setRipples((prev) => [...prev, newRipple]);
    setTimeout(() => {
      setRipples((prev) => prev.filter((r) => r.id !== newRipple.id));
    }, 1000);

    // Trigger bottle fishing
    onFishBottle();
  };

  return (
    <div className="relative w-full max-w-[360px] h-64 mx-auto my-2 rounded-2xl overflow-hidden bg-gradient-to-b from-[#02132c]/40 via-[#07213e]/60 to-[#02132c]/90 border border-primary/20 shadow-[0_12px_36px_rgba(0,14,36,0.6)] backdrop-blur-md select-none group">
      {/* 1. Moonlight Aura & Star Field */}
      <div className="absolute top-2 left-1/2 -translate-x-1/2 w-48 h-20 bg-secondary-fixed/10 rounded-full blur-2xl pointer-events-none"></div>
      <div className="absolute top-3 right-8 w-7 h-7 opacity-85 pointer-events-none">
        <svg className="w-full h-full text-secondary-fixed" fill="none" viewBox="0 0 40 40">
          <path
            d="M28 8C20 8 13 14 13 22C13 30 19 35 27 36C18 38 7 31 7 20C7 10 16 4 28 8Z"
            fill="currentColor"
            fillOpacity="0.85"
          />
          <circle cx="28" cy="18" fill="#7dede2" r="1.5" className="animate-pulse" />
        </svg>
      </div>

      {/* Bioluminescent Plankton Particles */}
      <div className="absolute top-12 left-10 w-1.5 h-1.5 rounded-full bg-primary/70 blur-[0.5px] animate-pulse"></div>
      <div className="absolute top-20 right-14 w-1 h-1 rounded-full bg-primary/80 blur-[0.5px] animate-ping" style={{ animationDuration: '3s' }}></div>
      <div className="absolute bottom-16 left-20 w-1.5 h-1.5 rounded-full bg-tertiary/60 blur-[0.5px] animate-pulse"></div>
      <div className="absolute top-8 left-1/3 w-1 h-1 rounded-full bg-secondary-fixed/50 animate-ping" style={{ animationDuration: '4s' }}></div>

      {/* 2. Layered Undulating Sea Waves */}
      {/* Far wave layer */}
      <div className="absolute inset-x-0 bottom-10 h-24 opacity-30 pointer-events-none overflow-hidden">
        <svg
          className="w-[200%] h-full animate-[wave_12s_ease-in-out_infinite_alternate]"
          viewBox="0 0 720 80"
          fill="none"
          preserveAspectRatio="none"
        >
          <path
            d="M0 40 C 90 20, 180 55, 270 35 C 360 15, 450 50, 540 30 C 630 15, 720 45, 810 35 L 720 80 L 0 80 Z"
            fill="#092749"
          />
        </svg>
      </div>

      {/* Mid wave layer */}
      <div className="absolute inset-x-0 bottom-4 h-24 opacity-45 pointer-events-none overflow-hidden">
        <svg
          className="w-[200%] h-full animate-[wave_8s_ease-in-out_infinite_alternate]"
          viewBox="0 0 720 80"
          fill="none"
          preserveAspectRatio="none"
          style={{ animationDelay: '-3s' }}
        >
          <path
            d="M0 45 C 120 25, 200 60, 320 40 C 440 20, 520 55, 640 38 C 760 20, 840 50, 960 40 L 720 80 L 0 80 Z"
            fill="#05203d"
          />
        </svg>
      </div>

      {/* Front wave crest layer with bioluminescent edge */}
      <div className="absolute inset-x-0 bottom-0 h-20 opacity-70 pointer-events-none overflow-hidden">
        <svg
          className="w-[200%] h-full animate-[wave_6s_ease-in-out_infinite_alternate]"
          viewBox="0 0 720 80"
          fill="none"
          preserveAspectRatio="none"
          style={{ animationDelay: '-1.5s' }}
        >
          <path
            d="M0 35 C 80 15, 160 45, 240 30 C 320 15, 400 48, 480 28 C 560 12, 640 40, 720 25 L 720 80 L 0 80 Z"
            fill="#02142d"
          />
          <path
            d="M0 35 C 80 15, 160 45, 240 30 C 320 15, 400 48, 480 28 C 560 12, 640 40, 720 25"
            stroke="#5fd1c6"
            strokeOpacity="0.4"
            strokeWidth="1.5"
            fill="none"
          />
        </svg>
      </div>

      {/* 3. Floating Bottles bobbing on the waves */}
      {bottles.map((b) => {
        const isHovered = hoveredBottleId === b.id;

        return (
          <div
            key={b.id}
            onClick={(e) => handleBottleClick(b, e)}
            onMouseEnter={() => setHoveredBottleId(b.id)}
            onMouseLeave={() => setHoveredBottleId(null)}
            style={{
              left: `${b.xPercent}%`,
              top: `${b.yPercent}%`,
              animation: `oceanBob ${b.bobbingDuration}s ease-in-out infinite alternate`,
              animationDelay: `${b.delay}s`,
              transform: `scale(${b.scale}) rotate(${b.rotation}deg)`
            }}
            className="absolute -translate-x-1/2 -translate-y-1/2 cursor-pointer z-20 group/bottle transition-transform duration-300 hover:scale-125"
          >
            {/* Water Ripple Ring under bottle */}
            <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-10 h-3 rounded-full bg-primary/20 blur-[1px] animate-pulse pointer-events-none"></div>

            {/* Glowing Message Bottle Artwork */}
            <div className="relative flex flex-col items-center justify-center p-2 rounded-full">
              {/* Bioluminescent Halo Aura */}
              <div
                className={`absolute inset-0 rounded-full bg-primary/20 blur-md transition-all duration-300 ${
                  isHovered ? 'scale-150 bg-primary/40' : 'animate-pulse'
                }`}
              ></div>

              {/* Glass Bottle Body with Scroll Inside */}
              <div className="relative w-8 h-12 flex flex-col items-center justify-center">
                {/* Cork Stopper */}
                <div className="w-2.5 h-1.5 bg-[#cfc6ad] rounded-t-xs shadow-xs"></div>
                {/* Bottle Neck */}
                <div className="w-3 h-2 bg-primary/30 border border-primary/50 border-b-0 backdrop-blur-xs"></div>
                {/* Main Bottle Body */}
                <div className="relative w-8 h-8 rounded-b-xl rounded-t-md bg-gradient-to-b from-primary/30 via-surface-container-high/60 to-primary/40 border border-primary/60 shadow-[0_0_12px_rgba(95,209,198,0.5)] flex items-center justify-center backdrop-blur-sm overflow-hidden">
                  {/* Parchment Scroll Inside */}
                  <div className="w-3.5 h-5 bg-[#f6ecd2] rounded-xs shadow-inner flex flex-col justify-around py-0.5 px-0.5 transform -rotate-6 opacity-90">
                    <div className="w-full h-0.5 bg-[#4c4734]/40 rounded-full"></div>
                    <div className="w-full h-0.5 bg-[#4c4734]/40 rounded-full"></div>
                    <div className="w-2/3 h-0.5 bg-[#4c4734]/40 rounded-full"></div>
                  </div>
                  {/* Glass Specular Glare */}
                  <div className="absolute top-1 left-1 w-1 h-5 bg-white/40 rounded-full transform -rotate-12 blur-[0.5px]"></div>
                </div>
              </div>
            </div>

            {/* Floating Tooltip Pill on Hover / Tap */}
            <div
              className={`absolute -top-7 left-1/2 -translate-x-1/2 whitespace-nowrap px-2.5 py-0.5 rounded-full bg-surface-container-highest/90 border border-primary/40 text-[10px] text-primary shadow-lg backdrop-blur-md transition-all duration-200 pointer-events-none flex items-center gap-1 ${
                isHovered ? 'opacity-100 -translate-y-1 scale-100' : 'opacity-0 scale-90'
              }`}
            >
              <span className="material-symbols-outlined text-[12px]">sailing</span>
              <span>Vớt chai này</span>
            </div>
          </div>
        );
      })}

      {/* Click Splash Ripples */}
      {ripples.map((r) => (
        <span
          key={r.id}
          className="absolute w-8 h-8 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-primary/60 animate-ping pointer-events-none"
          style={{ left: r.x, top: r.y }}
        ></span>
      ))}

      {/* 4. Bottom Hint Overlay */}
      <div className="absolute bottom-2 inset-x-0 flex items-center justify-between px-3 text-[11px] text-secondary/80 pointer-events-none z-10">
        <span className="flex items-center gap-1 font-label-sm">
          <span className="material-symbols-outlined text-[13px] text-primary animate-pulse">waves</span>
          Biển đêm đang dạt {driftCount} cánh thư
        </span>
        <span className="text-[10px] text-primary/80 font-medium bg-surface-container/60 px-2 py-0.5 rounded-full backdrop-blur-xs">
          Chạm vào chai để vớt
        </span>
      </div>

      {/* Ambient Bobbing Keyframes Style */}
      <style jsx>{`
        @keyframes oceanBob {
          0% {
            transform: translateY(0px) rotate(-6deg);
          }
          50% {
            transform: translateY(-8px) rotate(4deg);
          }
          100% {
            transform: translateY(2px) rotate(-3deg);
          }
        }
        @keyframes wave {
          0% {
            transform: translateX(0);
          }
          100% {
            transform: translateX(-50%);
          }
        }
      `}</style>
    </div>
  );
};
