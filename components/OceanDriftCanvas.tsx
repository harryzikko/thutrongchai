'use client';

import React, { useState } from 'react';

interface OceanDriftCanvasProps {
  driftCount: number;
  onFishBottle: () => void;
  isAudioPlaying?: boolean;
}

interface BottleData {
  id: number;
  xPercent: number; // 0 to 100 across full screen width
  yPercent: number; // vertical position on water surface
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

  // 5 beautifully proportioned bottles floating across the wide ocean expanse
  const bottles: BottleData[] = [
    {
      id: 1,
      xPercent: 18,
      yPercent: 62,
      scale: 1.15,
      animationClass: 'animate-bottle-1',
      title: 'Tâm tư gửi biển',
      sub: 'Chạm để vớt',
      delay: '0s'
    },
    {
      id: 2,
      xPercent: 48,
      yPercent: 72,
      scale: 1.25,
      animationClass: 'animate-bottle-2',
      title: 'Lời nhắn phương xa',
      sub: 'Chạm để vớt',
      delay: '1.4s'
    },
    {
      id: 3,
      xPercent: 78,
      yPercent: 58,
      scale: 1.05,
      animationClass: 'animate-bottle-3',
      title: 'Nỗi lòng đêm muộn',
      sub: 'Chạm để vớt',
      delay: '0.7s'
    },
    {
      id: 4,
      xPercent: 32,
      yPercent: 44,
      scale: 0.82,
      animationClass: 'animate-bottle-4',
      title: 'Khơi xa tĩnh lặng',
      sub: 'Chạm để vớt',
      delay: '2.1s'
    },
    {
      id: 5,
      xPercent: 88,
      yPercent: 46,
      scale: 0.78,
      animationClass: 'animate-bottle-5',
      title: 'Tia sáng vô danh',
      sub: 'Chạm để vớt',
      delay: '1.0s'
    }
  ];

  // Water click ripple physics
  const handleOceanClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const newRipple = { id: Date.now() + Math.random(), x, y };
    setClickRipples((prev) => [...prev.slice(-5), newRipple]);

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
      className="relative w-full -mx-margin w-[calc(100%+2*var(--margin))] sm:-mx-6 sm:w-[calc(100%+3rem)] h-[320px] sm:h-[350px] overflow-hidden select-none cursor-pointer group"
      style={{
        background: 'linear-gradient(180deg, #010814 0%, #02122b 35%, #05264c 65%, #02132c 100%)'
      }}
    >
      {/* =========================================================================
          1. IMMERSIVE CELESTIAL SKY & MOONLIGHT
         ========================================================================= */}
      {/* Expansive Midnight Starfield */}
      <div className="absolute top-5 left-[8%] w-1.5 h-1.5 rounded-full bg-primary/70 blur-[0.5px] animate-pulse"></div>
      <div
        className="absolute top-12 left-[18%] w-1 h-1 rounded-full bg-[#d6e3ff]/80 animate-ping"
        style={{ animationDuration: '4s' }}
      ></div>
      <div className="absolute top-8 left-[38%] w-1.5 h-1.5 rounded-full bg-secondary-fixed/60 blur-[0.5px] animate-pulse"></div>
      <div
        className="absolute top-16 left-[55%] w-1 h-1 rounded-full bg-primary/60 animate-ping"
        style={{ animationDuration: '5s' }}
      ></div>
      <div className="absolute top-6 left-[68%] w-1.5 h-1.5 rounded-full bg-[#9efcf2]/70 blur-[0.5px] animate-pulse"></div>
      <div className="absolute top-14 left-[86%] w-1 h-1 rounded-full bg-secondary-fixed/50"></div>

      {/* Radiant Crescent Moon with Soft Diffuse Aura */}
      <div className="absolute top-2 right-[12%] w-48 h-40 rounded-full bg-primary/12 blur-3xl pointer-events-none"></div>
      <div className="absolute top-4 right-[15%] w-24 h-24 rounded-full bg-secondary-fixed/15 blur-xl pointer-events-none"></div>

      <div className="absolute top-6 right-[16%] w-11 h-11 pointer-events-none drop-shadow-[0_0_16px_rgba(125,237,226,0.8)]">
        <svg viewBox="0 0 40 40" className="w-full h-full text-[#effcf9]" fill="none">
          <path
            d="M28 8C20 8 13 14 13 22C13 30 19 35 27 36C18 38 7 31 7 20C7 10 16 4 28 8Z"
            fill="currentColor"
            fillOpacity="0.95"
          />
          <circle cx="28" cy="18" fill="#7dede2" r="1.5" className="animate-pulse" />
          <circle cx="34" cy="24" fill="#d6e3ff" r="1" />
        </svg>
      </div>

      {/* Vertical Shimmering Moonbeam Path on Ocean Waves */}
      <div className="absolute top-16 right-[15%] w-24 h-56 bg-gradient-to-b from-primary/20 via-primary/8 to-transparent blur-lg pointer-events-none transform -rotate-2"></div>

      {/* =========================================================================
          2. FULL-BLEED MULTI-LAYERED UNDULATING OCEAN WAVES
         ========================================================================= */}

      {/* Deep Swell Horizon Wave (Layer 1) */}
      <div className="absolute inset-x-0 bottom-0 h-44 pointer-events-none overflow-hidden opacity-35">
        <div className="w-[200%] h-full flex wave-drift-slow">
          <svg
            className="w-full h-full"
            viewBox="0 0 1000 140"
            preserveAspectRatio="none"
            fill="none"
          >
            <path
              d="M0 50 C 125 20, 250 75, 375 45 C 500 15, 625 70, 750 40 C 875 15, 1000 65, 1125 40 L 1125 140 L 0 140 Z"
              fill="#062242"
            />
          </svg>
        </div>
      </div>

      {/* Mid Ocean Current Wave with Glowing Edge (Layer 2) */}
      <div className="absolute inset-x-0 bottom-0 h-36 pointer-events-none overflow-hidden opacity-70">
        <div className="w-[200%] h-full flex wave-drift-mid">
          <svg
            className="w-full h-full"
            viewBox="0 0 1000 140"
            preserveAspectRatio="none"
            fill="none"
          >
            <path
              d="M0 55 C 130 25, 260 80, 390 50 C 520 20, 650 75, 780 45 C 910 18, 1040 68, 1170 42 L 1170 140 L 0 140 Z"
              fill="#052c54"
            />
            <path
              d="M0 55 C 130 25, 260 80, 390 50 C 520 20, 650 75, 780 45 C 910 18, 1040 68, 1170 42"
              stroke="#5fd1c6"
              strokeOpacity="0.4"
              strokeWidth="1.8"
              fill="none"
            />
          </svg>
        </div>
      </div>

      {/* Front Surface Tide with Bioluminescent Crest (Layer 3) */}
      <div className="absolute inset-x-0 bottom-0 h-30 pointer-events-none overflow-hidden">
        <div className="w-[200%] h-full flex wave-drift-fast">
          <svg
            className="w-full h-full"
            viewBox="0 0 1000 140"
            preserveAspectRatio="none"
            fill="none"
          >
            <defs>
              <linearGradient id="fullFrontWaveGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#083866" stopOpacity="0.95" />
                <stop offset="45%" stopColor="#04203e" stopOpacity="0.98" />
                <stop offset="100%" stopColor="#02132c" stopOpacity="1" />
              </linearGradient>
              <filter id="fullGlowCrest" x="-20%" y="-20%" width="140%" height="140%">
                <feDropShadow dx="0" dy="0" stdDeviation="4" floodColor="#7dede2" floodOpacity="0.85" />
              </filter>
            </defs>
            <path
              d="M0 52 C 110 18, 220 75, 330 42 C 440 12, 550 70, 660 38 C 770 10, 880 65, 990 32 L 990 140 L 0 140 Z"
              fill="url(#fullFrontWaveGrad)"
            />
            {/* Illuminated Cyan Wave Crest Line */}
            <path
              d="M0 52 C 110 18, 220 75, 330 42 C 440 12, 550 70, 660 38 C 770 10, 880 65, 990 32"
              stroke="#7dede2"
              strokeWidth="2.5"
              filter="url(#fullGlowCrest)"
              fill="none"
            />
          </svg>
        </div>
      </div>

      {/* Shimmering Moonlight Glint on Surface Waves */}
      <div className="absolute bottom-16 right-[14%] w-24 h-5 bg-primary/25 rounded-full blur-xs pointer-events-none animate-pulse"></div>
      <div className="absolute bottom-14 right-[22%] w-14 h-3 bg-[#eefaf8]/30 rounded-full blur-[0.5px] pointer-events-none"></div>

      {/* =========================================================================
          3. BIOLUMINESCENT PLANKTON ORBS (Drifting Across Entire Width)
         ========================================================================= */}
      <div className="absolute bottom-14 left-[12%] w-2 h-2 rounded-full bg-primary/70 blur-[1px] animate-plankton-1 pointer-events-none"></div>
      <div className="absolute bottom-22 left-[30%] w-1.5 h-1.5 rounded-full bg-[#9efcf2]/85 blur-[0.5px] animate-plankton-2 pointer-events-none"></div>
      <div className="absolute bottom-12 left-[52%] w-2 h-2 rounded-full bg-primary/60 blur-[1px] animate-plankton-3 pointer-events-none"></div>
      <div className="absolute bottom-24 right-[32%] w-1.5 h-1.5 rounded-full bg-secondary-fixed/70 animate-plankton-1 pointer-events-none"></div>
      <div className="absolute bottom-16 right-[12%] w-2 h-2 rounded-full bg-[#7dede2]/80 blur-[0.5px] animate-plankton-2 pointer-events-none"></div>

      {/* =========================================================================
          4. 5 FLOATING MESSAGE BOTTLES (Wide Horizon, Tactile & Interactive)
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
            {/* Water Ripple Wake Oval under bottle */}
            <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-14 h-4 rounded-full bg-primary/30 blur-[2px] animate-pulse pointer-events-none"></div>
            <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-9 h-2.5 rounded-full border border-primary/45 pointer-events-none"></div>

            {/* Glowing Bottle Artwork Wrapper */}
            <div
              className={`relative flex flex-col items-center justify-center p-1 rounded-full transition-transform duration-300 ${
                isHovered ? 'scale-130' : 'hover:scale-115'
              }`}
            >
              {/* Bioluminescent Outer Halo Pulse */}
              <div
                className={`absolute inset-0 rounded-full blur-md transition-all duration-300 pointer-events-none ${
                  isHovered
                    ? 'bg-primary/60 scale-160'
                    : 'bg-primary/25 scale-110 animate-pulse'
                }`}
              ></div>

              {/* Handcrafted Glass Message Bottle Vector Graphic */}
              <div
                style={{ transform: `scale(${bottle.scale})` }}
                className="relative filter drop-shadow-[0_8px_18px_rgba(0,18,46,0.95)]"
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
                    <linearGradient id={`fb_glassBody_${bottle.id}`} x1="0" y1="12" x2="38" y2="52" gradientUnits="userSpaceOnUse">
                      <stop offset="0%" stopColor="#7dede2" stopOpacity="0.5" />
                      <stop offset="35%" stopColor="#08294a" stopOpacity="0.75" />
                      <stop offset="70%" stopColor="#0a3966" stopOpacity="0.7" />
                      <stop offset="100%" stopColor="#5fd1c6" stopOpacity="0.6" />
                    </linearGradient>

                    {/* Rolled Parchment Scroll Gradient */}
                    <linearGradient id={`fb_scrollGrad_${bottle.id}`} x1="12" y1="18" x2="26" y2="44" gradientUnits="userSpaceOnUse">
                      <stop offset="0%" stopColor="#fff9e6" />
                      <stop offset="50%" stopColor="#faecd0" />
                      <stop offset="100%" stopColor="#eed5a3" />
                    </linearGradient>

                    {/* Cork Stopper Gradient */}
                    <linearGradient id={`fb_corkGrad_${bottle.id}`} x1="14" y1="0" x2="24" y2="8" gradientUnits="userSpaceOnUse">
                      <stop offset="0%" stopColor="#dfd6c0" />
                      <stop offset="100%" stopColor="#a38863" />
                    </linearGradient>

                    {/* Glass Specular Glare Gradient */}
                    <linearGradient id={`fb_glareGrad_${bottle.id}`} x1="8" y1="14" x2="8" y2="46" gradientUnits="userSpaceOnUse">
                      <stop offset="0%" stopColor="#ffffff" stopOpacity="0.85" />
                      <stop offset="60%" stopColor="#ffffff" stopOpacity="0.35" />
                      <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
                    </linearGradient>
                  </defs>

                  {/* 1. Cork Stopper */}
                  <rect x="15" y="1" width="8" height="5" rx="1.5" fill={`url(#fb_corkGrad_${bottle.id})`} stroke="#6b5536" strokeWidth="0.8" />

                  {/* 2. Glass Bottle Neck & Lip Ring */}
                  <path d="M14 6 C14 5, 24 5, 24 6 L23 13 C23 14, 27 16, 29 19 L9 19 C11 16, 15 14, 15 13 Z" fill={`url(#fb_glassBody_${bottle.id})`} stroke="#7dede2" strokeWidth="1" />
                  <ellipse cx="19" cy="6" rx="5" ry="1.2" stroke="#7dede2" strokeWidth="1.1" fill="none" />

                  {/* 3. Glass Bottle Body */}
                  <path
                    d="M9 19 C6 22, 5 26, 5 32 L5 44 C5 49, 9 53, 15 53 L23 53 C29 53, 33 49, 33 44 L33 32 C33 26, 32 22, 29 19 Z"
                    fill={`url(#fb_glassBody_${bottle.id})`}
                    stroke="#7dede2"
                    strokeWidth="1.3"
                  />

                  {/* 4. Rolled Parchment Scroll Inside with Warm Amber Core */}
                  <g transform="rotate(-6 19 35)">
                    <rect x="12" y="21" width="14" height="24" rx="2" fill={`url(#fb_scrollGrad_${bottle.id})`} stroke="#bda579" strokeWidth="0.8" />
                    {/* Crimson Ribbon Seal */}
                    <rect x="11.5" y="32" width="15" height="2" fill="#d94b41" rx="0.5" />
                    {/* Handwritten Faint Ink Notes */}
                    <line x1="14" y1="25" x2="24" y2="25" stroke="#7a6645" strokeWidth="1" strokeLinecap="round" strokeOpacity="0.5" />
                    <line x1="14" y1="28" x2="22" y2="28" stroke="#7a6645" strokeWidth="1" strokeLinecap="round" strokeOpacity="0.5" />
                    <line x1="14" y1="37" x2="23" y2="37" stroke="#7a6645" strokeWidth="1" strokeLinecap="round" strokeOpacity="0.5" />
                    <line x1="14" y1="40" x2="20" y2="40" stroke="#7a6645" strokeWidth="1" strokeLinecap="round" strokeOpacity="0.5" />
                  </g>

                  {/* 5. Glass Curved Specular Glare (White Curvature Reflection) */}
                  <path d="M8 22 C7 26, 7 38, 8 46" stroke={`url(#fb_glareGrad_${bottle.id})`} strokeWidth="1.8" strokeLinecap="round" />
                  <path d="M30 25 C31 29, 31 38, 30 44" stroke="#7dede2" strokeWidth="1" strokeOpacity="0.55" strokeLinecap="round" />

                  {/* 6. Submerged Refraction Shadow in Bottom Quarter */}
                  <path d="M6 42 C10 44, 28 44, 32 42 L32 44 C32 49, 28 52, 23 52 L15 52 C10 52, 6 49, 6 44 Z" fill="#02132c" fillOpacity="0.65" />
                </svg>
              </div>
            </div>

            {/* Floating Tooltip Pill on Hover */}
            <div
              className={`absolute -top-10 left-1/2 -translate-x-1/2 whitespace-nowrap px-3.5 py-1 rounded-full bg-[#051f3d]/95 border border-primary/50 text-[11px] text-primary font-medium shadow-[0_8px_24px_rgba(0,18,46,0.95)] backdrop-blur-md transition-all duration-200 pointer-events-none flex items-center gap-1.5 z-50 ${
                isHovered
                  ? 'opacity-100 -translate-y-1.5 scale-100'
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
          5. TOUCH / CLICK WATER RIPPLE SHOCKWAVES
         ========================================================================= */}
      {clickRipples.map((r) => (
        <span
          key={r.id}
          className="absolute -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-primary/60 animate-ping pointer-events-none"
          style={{
            left: r.x,
            top: r.y,
            width: '54px',
            height: '26px',
            animationDuration: '1.2s'
          }}
        ></span>
      ))}

      {/* =========================================================================
          6. SEAMLESS ORGANIC MIST FADE INTO NOCTURNAL SANCTUARY PAGE
         ========================================================================= */}
      <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#02132c] via-[#02132c]/80 to-transparent pointer-events-none"></div>

      {/* Subtle Floating Interactive Pill at the Surface Waterline */}
      <div className="absolute bottom-3 inset-x-0 flex items-center justify-center pointer-events-none z-40">
        <button
          onClick={(e) => {
            e.stopPropagation();
            onFishBottle();
          }}
          className="pointer-events-auto text-[11px] text-primary/95 font-medium bg-surface-container-high/85 hover:bg-surface-container hover:text-white px-3.5 py-1.5 rounded-full border border-primary/35 backdrop-blur-lg shadow-[0_4px_16px_rgba(0,18,46,0.8)] transition-all active:scale-95 flex items-center gap-1.5"
        >
          <span className="material-symbols-outlined text-[13px] text-primary animate-pulse">sailing</span>
          <span>Chạm vào bất kỳ chiếc chai nào để vớt thư</span>
        </button>
      </div>

      {/* =========================================================================
          7. FLUID WAVES & HYDRODYNAMIC PITCH KEYFRAMES
         ========================================================================= */}
      <style jsx>{`
        .wave-drift-slow {
          animation: waveMove 18s ease-in-out infinite alternate;
        }
        .wave-drift-mid {
          animation: waveMove 11s ease-in-out infinite alternate-reverse;
        }
        .wave-drift-fast {
          animation: waveMove 7.5s ease-in-out infinite alternate;
        }

        @keyframes waveMove {
          0% {
            transform: translateX(0);
          }
          100% {
            transform: translateX(-50%);
          }
        }

        /* 5 Hydrodynamic Rocking & Bobbing Animations */
        .animate-bottle-1 {
          animation: fullOceanFloat1 4.6s ease-in-out infinite alternate;
        }
        .animate-bottle-2 {
          animation: fullOceanFloat2 5.4s ease-in-out infinite alternate;
        }
        .animate-bottle-3 {
          animation: fullOceanFloat3 4.1s ease-in-out infinite alternate;
        }
        .animate-bottle-4 {
          animation: fullOceanFloat4 5.0s ease-in-out infinite alternate;
        }
        .animate-bottle-5 {
          animation: fullOceanFloat5 4.3s ease-in-out infinite alternate;
        }

        @keyframes fullOceanFloat1 {
          0% {
            transform: translate(-50%, -50%) translateY(0px) rotate(-7deg);
          }
          50% {
            transform: translate(-50%, -50%) translateY(-13px) rotate(5deg);
          }
          100% {
            transform: translate(-50%, -50%) translateY(4px) rotate(-9deg);
          }
        }

        @keyframes fullOceanFloat2 {
          0% {
            transform: translate(-50%, -50%) translateY(-5px) rotate(8deg);
          }
          50% {
            transform: translate(-50%, -50%) translateY(8px) rotate(-6deg);
          }
          100% {
            transform: translate(-50%, -50%) translateY(-11px) rotate(11deg);
          }
        }

        @keyframes fullOceanFloat3 {
          0% {
            transform: translate(-50%, -50%) translateY(3px) rotate(-5deg);
          }
          50% {
            transform: translate(-50%, -50%) translateY(-9px) rotate(6deg);
          }
          100% {
            transform: translate(-50%, -50%) translateY(6px) rotate(-4deg);
          }
        }

        @keyframes fullOceanFloat4 {
          0% {
            transform: translate(-50%, -50%) translateY(-7px) rotate(9deg);
          }
          50% {
            transform: translate(-50%, -50%) translateY(7px) rotate(-5deg);
          }
          100% {
            transform: translate(-50%, -50%) translateY(-3px) rotate(7deg);
          }
        }

        @keyframes fullOceanFloat5 {
          0% {
            transform: translate(-50%, -50%) translateY(2px) rotate(-6deg);
          }
          50% {
            transform: translate(-50%, -50%) translateY(-6px) rotate(4deg);
          }
          100% {
            transform: translate(-50%, -50%) translateY(4px) rotate(-8deg);
          }
        }

        /* Plankton Float Keyframes */
        .animate-plankton-1 {
          animation: fullPlanktonFloat 6s ease-in-out infinite;
        }
        .animate-plankton-2 {
          animation: fullPlanktonFloat 8s ease-in-out infinite 2s;
        }
        .animate-plankton-3 {
          animation: fullPlanktonFloat 7s ease-in-out infinite 1s;
        }

        @keyframes fullPlanktonFloat {
          0% {
            transform: translateY(0px) translateX(0px);
            opacity: 0.25;
          }
          50% {
            transform: translateY(-28px) translateX(10px);
            opacity: 0.85;
          }
          100% {
            transform: translateY(-56px) translateX(-6px);
            opacity: 0;
          }
        }
      `}</style>
    </div>
  );
};
