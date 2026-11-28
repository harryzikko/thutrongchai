'use client';

import React, { useState } from 'react';

interface OceanDriftCanvasProps {
  driftCount: number;
  onFishBottle: () => void;
  isAudioPlaying?: boolean;
}

interface BottleData {
  id: number;
  xPercent: number;
  yPercent: number;
  scale: number;
  animationClass: string;
  title: string;
  sub: string;
  delay: string;
}

export const OceanDriftCanvas: React.FC<OceanDriftCanvasProps> = ({
  driftCount,
  onFishBottle,
  isAudioPlaying = false
}) => {
  const [hoveredBottleId, setHoveredBottleId] = useState<number | null>(null);
  const [clickRipples, setClickRipples] = useState<{ id: number; x: number; y: number }[]>([]);

  // 4 thoughtfully placed message bottles drifting across the moonlit sea
  const bottles: BottleData[] = [
    {
      id: 1,
      xPercent: 26,
      yPercent: 54,
      scale: 1.15,
      animationClass: 'animate-bottle-1',
      title: 'Tâm tư gửi biển',
      sub: 'Chạm để vớt',
      delay: '0s'
    },
    {
      id: 2,
      xPercent: 62,
      yPercent: 44,
      scale: 0.95,
      animationClass: 'animate-bottle-2',
      title: 'Lời nhắn phương xa',
      sub: 'Chạm để vớt',
      delay: '1.2s'
    },
    {
      id: 3,
      xPercent: 44,
      yPercent: 66,
      scale: 1.05,
      animationClass: 'animate-bottle-3',
      title: 'Nỗi lòng đêm muộn',
      sub: 'Chạm để vớt',
      delay: '0.6s'
    },
    {
      id: 4,
      xPercent: 82,
      yPercent: 56,
      scale: 0.85,
      animationClass: 'animate-bottle-4',
      title: 'Khơi xa tĩnh lặng',
      sub: 'Chạm để vớt',
      delay: '1.8s'
    }
  ];

  // Handle click on the ocean water surface to trigger expanding ripple waves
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
      className="relative w-full max-w-[360px] h-[250px] mx-auto my-2 rounded-3xl overflow-hidden select-none cursor-pointer border border-primary/25 shadow-[0_16px_40px_rgba(0,18,46,0.85),0_0_30px_rgba(95,209,198,0.15)] group"
      style={{
        background: 'linear-gradient(180deg, #020b18 0%, #031836 45%, #052348 75%, #021226 100%)'
      }}
    >
      {/* =========================================================================
          1. CELESTIAL SKY & MOONLIGHT
         ========================================================================= */}
      {/* Soft Moonlight Radial Aura */}
      <div className="absolute top-0 right-6 w-44 h-36 rounded-full bg-primary/15 blur-2xl pointer-events-none"></div>
      <div className="absolute top-2 right-12 w-20 h-20 rounded-full bg-secondary-fixed/20 blur-xl pointer-events-none"></div>

      {/* Crescent Moon Artwork */}
      <div className="absolute top-4 right-10 w-9 h-9 pointer-events-none drop-shadow-[0_0_12px_rgba(125,237,226,0.7)]">
        <svg viewBox="0 0 40 40" className="w-full h-full text-[#eefaf8]" fill="none">
          <path
            d="M28 8C20 8 13 14 13 22C13 30 19 35 27 36C18 38 7 31 7 20C7 10 16 4 28 8Z"
            fill="currentColor"
            fillOpacity="0.95"
          />
          <circle cx="28" cy="18" fill="#7dede2" r="1.5" className="animate-pulse" />
          <circle cx="34" cy="24" fill="#d6e3ff" r="1" />
        </svg>
      </div>

      {/* Atmospheric Star Dust Orbs */}
      <div className="absolute top-6 left-12 w-1.5 h-1.5 rounded-full bg-primary/80 blur-[0.5px] animate-pulse"></div>
      <div
        className="absolute top-14 left-24 w-1 h-1 rounded-full bg-[#d6e3ff]/70 animate-ping"
        style={{ animationDuration: '3.5s' }}
      ></div>
      <div className="absolute top-8 left-1/2 w-1.5 h-1.5 rounded-full bg-secondary-fixed/60 blur-[0.5px] animate-pulse"></div>
      <div
        className="absolute top-18 right-28 w-1 h-1 rounded-full bg-primary/70 animate-ping"
        style={{ animationDuration: '4.5s' }}
      ></div>

      {/* Vertical Moonbeam Reflection Column on Water */}
      <div className="absolute top-16 right-9 w-14 h-44 bg-gradient-to-b from-primary/20 via-primary/8 to-transparent blur-md pointer-events-none transform -rotate-3"></div>

      {/* =========================================================================
          2. MULTI-LAYERED UNDULATING OCEAN WAVES (SVG Waves with CSS Animation)
         ========================================================================= */}

      {/* Back Wave (Deep Navy Swell) */}
      <div className="absolute inset-x-0 bottom-0 h-32 pointer-events-none overflow-hidden opacity-45">
        <div className="w-[200%] h-full flex wave-drift-slow">
          <svg
            className="w-full h-full"
            viewBox="0 0 720 120"
            preserveAspectRatio="none"
            fill="none"
          >
            <path
              d="M0 45 C 90 20, 180 65, 270 40 C 360 15, 450 60, 540 35 C 630 15, 720 50, 810 35 L 810 120 L 0 120 Z"
              fill="#062547"
            />
          </svg>
        </div>
      </div>

      {/* Mid Wave (Ocean Current with Glowing Edge) */}
      <div className="absolute inset-x-0 bottom-0 h-28 pointer-events-none overflow-hidden opacity-75">
        <div className="w-[200%] h-full flex wave-drift-mid">
          <svg
            className="w-full h-full"
            viewBox="0 0 720 120"
            preserveAspectRatio="none"
            fill="none"
          >
            <path
              d="M0 50 C 100 25, 190 70, 290 45 C 390 20, 480 65, 580 40 C 680 15, 770 55, 870 35 L 870 120 L 0 120 Z"
              fill="#052c54"
            />
            <path
              d="M0 50 C 100 25, 190 70, 290 45 C 390 20, 480 65, 580 40 C 680 15, 770 55, 870 35"
              stroke="#5fd1c6"
              strokeOpacity="0.3"
              strokeWidth="1.5"
              fill="none"
            />
          </svg>
        </div>
      </div>

      {/* Front Surface Tide (Crisp Bioluminescent Wave with Glowing Foam Crest) */}
      <div className="absolute inset-x-0 bottom-0 h-24 pointer-events-none overflow-hidden">
        <div className="w-[200%] h-full flex wave-drift-fast">
          <svg
            className="w-full h-full"
            viewBox="0 0 720 120"
            preserveAspectRatio="none"
            fill="none"
          >
            <defs>
              <linearGradient id="frontWaveGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#083866" stopOpacity="0.95" />
                <stop offset="40%" stopColor="#04203e" stopOpacity="0.98" />
                <stop offset="100%" stopColor="#010e1e" stopOpacity="1" />
              </linearGradient>
              <filter id="glowCrest" x="-20%" y="-20%" width="140%" height="140%">
                <feDropShadow dx="0" dy="0" stdDeviation="3" floodColor="#7dede2" floodOpacity="0.8" />
              </filter>
            </defs>
            <path
              d="M0 45 C 80 15, 160 60, 240 35 C 320 10, 400 55, 480 30 C 560 10, 640 50, 720 28 L 720 120 L 0 120 Z"
              fill="url(#frontWaveGrad)"
            />
            {/* Glowing Bioluminescent Crest Line */}
            <path
              d="M0 45 C 80 15, 160 60, 240 35 C 320 10, 400 55, 480 30 C 560 10, 640 50, 720 28"
              stroke="#7dede2"
              strokeWidth="2.2"
              filter="url(#glowCrest)"
              fill="none"
            />
          </svg>
        </div>
      </div>

      {/* Shimmering Moonlight Water Glimmer on Front Crest */}
      <div className="absolute bottom-12 right-8 w-18 h-4 bg-primary/20 rounded-full blur-xs pointer-events-none animate-pulse"></div>

      {/* =========================================================================
          3. BIOLUMINESCENT PLANKTON PARTICLES (Floating Orbs)
         ========================================================================= */}
      <div className="absolute bottom-10 left-10 w-2 h-2 rounded-full bg-primary/60 blur-[1px] animate-plankton-float-1 pointer-events-none"></div>
      <div className="absolute bottom-16 left-32 w-1.5 h-1.5 rounded-full bg-[#9efcf2]/80 blur-[0.5px] animate-plankton-float-2 pointer-events-none"></div>
      <div className="absolute bottom-8 right-24 w-2 h-2 rounded-full bg-primary/50 blur-[1px] animate-plankton-float-3 pointer-events-none"></div>
      <div className="absolute bottom-20 right-14 w-1 h-1 rounded-full bg-secondary-fixed/70 animate-plankton-float-1 pointer-events-none"></div>

      {/* =========================================================================
          4. FLOATING MESSAGE BOTTLES (Interactive, Floating, Bobbing & Rocking)
         ========================================================================= */}
      {bottles.map((bottle) => {
        const isHovered = hoveredBottleId === bottle.id;

        return (
          <div
            key={bottle.id}
            onClick={(e) => handleBottleClick(e, bottle.id)}
            onMouseEnter={() => setHoveredBottleId(bottle.id)}
            onMouseLeave={() => setHoveredBottleId(null)}
            style={{
              left: `${bottle.xPercent}%`,
              top: `${bottle.yPercent}%`,
              animationDelay: bottle.delay
            }}
            className={`absolute -translate-x-1/2 -translate-y-1/2 cursor-pointer z-30 group/bottle ${bottle.animationClass}`}
            aria-label={`Vớt chai: ${bottle.title}`}
          >
            {/* Water Ripple Ring under bottle waterline */}
            <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-12 h-3.5 rounded-full bg-primary/30 blur-[1.5px] animate-pulse pointer-events-none"></div>
            <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-8 h-2 rounded-full border border-primary/40 pointer-events-none"></div>

            {/* Glowing Bottle Artwork Wrapper */}
            <div
              className={`relative flex flex-col items-center justify-center p-1 rounded-full transition-transform duration-300 ${
                isHovered ? 'scale-125' : 'hover:scale-110'
              }`}
            >
              {/* Bioluminescent Outer Flare Aura */}
              <div
                className={`absolute inset-0 rounded-full blur-md transition-all duration-300 pointer-events-none ${
                  isHovered
                    ? 'bg-primary/55 scale-150'
                    : 'bg-primary/25 scale-110 animate-pulse'
                }`}
              ></div>

              {/* Handcrafted Glass Message Bottle SVG (Crisp Vector Graphic) */}
              <div
                style={{ transform: `scale(${bottle.scale})` }}
                className="relative filter drop-shadow-[0_6px_14px_rgba(0,18,46,0.95)]"
              >
                <svg
                  width="38"
                  height="56"
                  viewBox="0 0 38 56"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                  className="transition-transform duration-300"
                >
                  <defs>
                    {/* Glass Body Shading Gradient */}
                    <linearGradient id={`glassBody_${bottle.id}`} x1="0" y1="12" x2="38" y2="52" gradientUnits="userSpaceOnUse">
                      <stop offset="0%" stopColor="#7dede2" stopOpacity="0.45" />
                      <stop offset="35%" stopColor="#08294a" stopOpacity="0.7" />
                      <stop offset="70%" stopColor="#0a3966" stopOpacity="0.65" />
                      <stop offset="100%" stopColor="#5fd1c6" stopOpacity="0.55" />
                    </linearGradient>

                    {/* Rolled Parchment Scroll Gradient */}
                    <linearGradient id={`scrollGrad_${bottle.id}`} x1="12" y1="18" x2="26" y2="44" gradientUnits="userSpaceOnUse">
                      <stop offset="0%" stopColor="#fff9e6" />
                      <stop offset="50%" stopColor="#faecd0" />
                      <stop offset="100%" stopColor="#eed5a3" />
                    </linearGradient>

                    {/* Cork Stopper Gradient */}
                    <linearGradient id={`corkGrad_${bottle.id}`} x1="14" y1="0" x2="24" y2="8" gradientUnits="userSpaceOnUse">
                      <stop offset="0%" stopColor="#dfd6c0" />
                      <stop offset="100%" stopColor="#a38863" />
                    </linearGradient>

                    {/* Glass Specular Glare Gradient */}
                    <linearGradient id={`glareGrad_${bottle.id}`} x1="8" y1="14" x2="8" y2="46" gradientUnits="userSpaceOnUse">
                      <stop offset="0%" stopColor="#ffffff" stopOpacity="0.8" />
                      <stop offset="60%" stopColor="#ffffff" stopOpacity="0.3" />
                      <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
                    </linearGradient>
                  </defs>

                  {/* 1. Cork Stopper */}
                  <rect x="15" y="1" width="8" height="5" rx="1.5" fill={`url(#corkGrad_${bottle.id})`} stroke="#6b5536" strokeWidth="0.8" />

                  {/* 2. Glass Bottle Neck & Lip Ring */}
                  <path d="M14 6 C14 5, 24 5, 24 6 L23 13 C23 14, 27 16, 29 19 L9 19 C11 16, 15 14, 15 13 Z" fill={`url(#glassBody_${bottle.id})`} stroke="#7dede2" strokeWidth="0.9" />
                  <ellipse cx="19" cy="6" rx="5" ry="1.2" stroke="#7dede2" strokeWidth="1" fill="none" />

                  {/* 3. Glass Bottle Body */}
                  <path
                    d="M9 19 C6 22, 5 26, 5 32 L5 44 C5 49, 9 53, 15 53 L23 53 C29 53, 33 49, 33 44 L33 32 C33 26, 32 22, 29 19 Z"
                    fill={`url(#glassBody_${bottle.id})`}
                    stroke="#7dede2"
                    strokeWidth="1.2"
                  />

                  {/* 4. Rolled Parchment Scroll Inside */}
                  <g transform="rotate(-6 19 35)">
                    {/* Parchment Scroll Body */}
                    <rect x="12" y="21" width="14" height="24" rx="2" fill={`url(#scrollGrad_${bottle.id})`} stroke="#bda579" strokeWidth="0.8" />
                    {/* Tied Crimson Ribbon Thread */}
                    <rect x="11.5" y="32" width="15" height="2" fill="#d94b41" rx="0.5" />
                    {/* Handwritten Faint Ink Markings */}
                    <line x1="14" y1="25" x2="24" y2="25" stroke="#7a6645" strokeWidth="1" strokeLinecap="round" strokeOpacity="0.5" />
                    <line x1="14" y1="28" x2="22" y2="28" stroke="#7a6645" strokeWidth="1" strokeLinecap="round" strokeOpacity="0.5" />
                    <line x1="14" y1="37" x2="23" y2="37" stroke="#7a6645" strokeWidth="1" strokeLinecap="round" strokeOpacity="0.5" />
                    <line x1="14" y1="40" x2="20" y2="40" stroke="#7a6645" strokeWidth="1" strokeLinecap="round" strokeOpacity="0.5" />
                  </g>

                  {/* 5. Glass Curved Specular Glare (White Reflection) */}
                  <path d="M8 22 C7 26, 7 38, 8 46" stroke={`url(#glareGrad_${bottle.id})`} strokeWidth="1.8" strokeLinecap="round" />
                  <path d="M30 25 C31 29, 31 38, 30 44" stroke="#7dede2" strokeWidth="1" strokeOpacity="0.5" strokeLinecap="round" />

                  {/* 6. Submerged Refraction Shadow in Bottom Quarter */}
                  <path d="M6 42 C10 44, 28 44, 32 42 L32 44 C32 49, 28 52, 23 52 L15 52 C10 52, 6 49, 6 44 Z" fill="#02132c" fillOpacity="0.6" />
                </svg>
              </div>
            </div>

            {/* Floating Tooltip Badge on Hover */}
            <div
              className={`absolute -top-9 left-1/2 -translate-x-1/2 whitespace-nowrap px-3 py-1 rounded-full bg-[#051f3d]/95 border border-primary/50 text-[11px] text-primary font-medium shadow-[0_8px_24px_rgba(0,18,46,0.9)] backdrop-blur-md transition-all duration-200 pointer-events-none flex items-center gap-1.5 z-50 ${
                isHovered
                  ? 'opacity-100 -translate-y-1 scale-100'
                  : 'opacity-0 scale-90 pointer-events-none'
              }`}
            >
              <span className="material-symbols-outlined text-[13px] text-primary animate-pulse">
                sailing
              </span>
              <span>{bottle.title}</span>
              <span className="text-[10px] text-secondary bg-primary/15 px-1.5 py-0.2 rounded-full">
                {bottle.sub}
              </span>
            </div>
          </div>
        );
      })}

      {/* =========================================================================
          5. CLICK RIPPLES (Expanding Water Shockwaves on Touch)
         ========================================================================= */}
      {clickRipples.map((r) => (
        <span
          key={r.id}
          className="absolute -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-primary/60 animate-ping pointer-events-none"
          style={{
            left: r.x,
            top: r.y,
            width: '48px',
            height: '24px',
            animationDuration: '1s'
          }}
        ></span>
      ))}

      {/* =========================================================================
          6. SEAMLESS BOTTOM VIGNETTE & STATUS OVERLAY
         ========================================================================= */}
      <div className="absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-[#02132c] via-[#02132c]/70 to-transparent pointer-events-none"></div>

      <div className="absolute bottom-2.5 inset-x-0 flex items-center justify-between px-4 text-[11px] text-secondary/90 pointer-events-none z-40">
        <span className="flex items-center gap-1.5 font-label-sm drop-shadow-sm">
          <span className="material-symbols-outlined text-[14px] text-primary animate-pulse">
            waves
          </span>
          <span className="tracking-wide">Biển đêm đang trôi {driftCount} cánh thư</span>
        </span>
        <button
          onClick={(e) => {
            e.stopPropagation();
            onFishBottle();
          }}
          className="pointer-events-auto text-[10px] text-primary font-medium bg-surface-container-high/90 hover:bg-surface-container hover:text-white px-2.5 py-1 rounded-full border border-primary/30 backdrop-blur-md shadow-sm transition-all active:scale-95 flex items-center gap-1"
        >
          <span className="material-symbols-outlined text-[11px]">sailing</span>
          <span>Chạm vào chai để vớt</span>
        </button>
      </div>

      {/* =========================================================================
          7. HARDWARE-ACCELERATED KEYFRAMES & FLUID STYLES
         ========================================================================= */}
      <style jsx>{`
        /* Wave scrolling animations */
        .wave-drift-slow {
          animation: waveMove 16s ease-in-out infinite alternate;
        }
        .wave-drift-mid {
          animation: waveMove 10s ease-in-out infinite alternate-reverse;
        }
        .wave-drift-fast {
          animation: waveMove 7s ease-in-out infinite alternate;
        }

        @keyframes waveMove {
          0% {
            transform: translateX(0);
          }
          100% {
            transform: translateX(-50%);
          }
        }

        /* 4 Natural Hydrodynamic Bobbing & Pitching Animations */
        .animate-bottle-1 {
          animation: oceanFloat1 4.5s ease-in-out infinite alternate;
        }
        .animate-bottle-2 {
          animation: oceanFloat2 5.2s ease-in-out infinite alternate;
        }
        .animate-bottle-3 {
          animation: oceanFloat3 3.9s ease-in-out infinite alternate;
        }
        .animate-bottle-4 {
          animation: oceanFloat4 4.8s ease-in-out infinite alternate;
        }

        @keyframes oceanFloat1 {
          0% {
            transform: translate(-50%, -50%) translateY(0px) rotate(-6deg);
          }
          50% {
            transform: translate(-50%, -50%) translateY(-11px) rotate(4deg);
          }
          100% {
            transform: translate(-50%, -50%) translateY(3px) rotate(-8deg);
          }
        }

        @keyframes oceanFloat2 {
          0% {
            transform: translate(-50%, -50%) translateY(-4px) rotate(8deg);
          }
          50% {
            transform: translate(-50%, -50%) translateY(7px) rotate(-5deg);
          }
          100% {
            transform: translate(-50%, -50%) translateY(-9px) rotate(10deg);
          }
        }

        @keyframes oceanFloat3 {
          0% {
            transform: translate(-50%, -50%) translateY(2px) rotate(-4deg);
          }
          50% {
            transform: translate(-50%, -50%) translateY(-8px) rotate(5deg);
          }
          100% {
            transform: translate(-50%, -50%) translateY(5px) rotate(-3deg);
          }
        }

        @keyframes oceanFloat4 {
          0% {
            transform: translate(-50%, -50%) translateY(-6px) rotate(10deg);
          }
          50% {
            transform: translate(-50%, -50%) translateY(6px) rotate(-4deg);
          }
          100% {
            transform: translate(-50%, -50%) translateY(-2px) rotate(8deg);
          }
        }

        /* Plankton Floating Animations */
        .animate-plankton-float-1 {
          animation: planktonFloat 6s ease-in-out infinite;
        }
        .animate-plankton-float-2 {
          animation: planktonFloat 8s ease-in-out infinite 2s;
        }
        .animate-plankton-float-3 {
          animation: planktonFloat 7s ease-in-out infinite 1s;
        }

        @keyframes planktonFloat {
          0% {
            transform: translateY(0px) translateX(0px);
            opacity: 0.3;
          }
          50% {
            transform: translateY(-24px) translateX(8px);
            opacity: 0.8;
          }
          100% {
            transform: translateY(-48px) translateX(-4px);
            opacity: 0;
          }
        }
      `}</style>
    </div>
  );
};
