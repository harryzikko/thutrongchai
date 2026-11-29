'use client';

import React, { useEffect, useRef } from 'react';

interface NetFishingOverlayProps {
  isDropping: boolean;
}

// Synthesize oceanic water splash & bubble gurgles via Web Audio API
function playOceanPlungeSound() {
  if (typeof window === 'undefined') return;
  try {
    const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioContextClass) return;
    const ctx = new AudioContextClass();
    const now = ctx.currentTime;

    // 1. Water Splash / Plunge (Filtered Noise Burst)
    const bufferSize = ctx.sampleRate * 0.45;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(800, now);
    filter.frequency.exponentialRampToValueAtTime(160, now + 0.4);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.01, now);
    gain.gain.linearRampToValueAtTime(0.22, now + 0.05);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.42);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    noise.start(now);
    noise.stop(now + 0.45);

    // 2. Deep Underwater Bubble Gurgles
    const osc = ctx.createOscillator();
    const oscGain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(260, now + 0.08);
    osc.frequency.exponentialRampToValueAtTime(540, now + 0.22);
    osc.frequency.exponentialRampToValueAtTime(180, now + 0.35);

    oscGain.gain.setValueAtTime(0.12, now + 0.08);
    oscGain.gain.exponentialRampToValueAtTime(0.001, now + 0.38);

    osc.connect(oscGain);
    oscGain.connect(ctx.destination);
    osc.start(now + 0.08);
    osc.stop(now + 0.4);

    // 3. Gentle Rope Tension & Water Drip when hauling up (at +1.1s)
    setTimeout(() => {
      try {
        if (ctx.state === 'closed') return;
        const dripTime = ctx.currentTime;
        const dripOsc = ctx.createOscillator();
        const dripGain = ctx.createGain();
        dripOsc.type = 'sine';
        dripOsc.frequency.setValueAtTime(750, dripTime);
        dripOsc.frequency.exponentialRampToValueAtTime(1150, dripTime + 0.08);

        dripGain.gain.setValueAtTime(0.08, dripTime);
        dripGain.gain.exponentialRampToValueAtTime(0.001, dripTime + 0.1);

        dripOsc.connect(dripGain);
        dripGain.connect(ctx.destination);
        dripOsc.start(dripTime);
        dripOsc.stop(dripTime + 0.12);
      } catch {
        // Fallback
      }
    }, 1100);

    // Haptic feedback if supported on mobile
    if (typeof navigator !== 'undefined' && navigator.vibrate) {
      navigator.vibrate([35, 50, 25]);
    }
  } catch {
    // Graceful fallback
  }
}

export const NetFishingOverlay: React.FC<NetFishingOverlayProps> = ({ isDropping }) => {
  useEffect(() => {
    if (isDropping) {
      // Delay plunge sound slightly to align with net hitting water
      const timer = setTimeout(() => {
        playOceanPlungeSound();
      }, 500);
      return () => clearTimeout(timer);
    }
  }, [isDropping]);

  if (!isDropping) return null;

  return (
    <div className="fixed inset-0 pointer-events-none z-[85] overflow-hidden select-none">
      {/* 1. Atmospheric Ambient Ocean Shadow */}
      <div className="absolute inset-0 bg-gradient-to-b from-[#020b18]/40 via-[#04142b]/60 to-[#020917]/75 backdrop-blur-[1px] animate-fade-in" />

      {/* 2. Concentric Ocean Water Ripples when Net strikes the water surface */}
      <div className="water-ripples-container">
        <div className="ripple ripple-1" />
        <div className="ripple ripple-2" />
        <div className="ripple ripple-3" />
      </div>

      {/* 3. Bioluminescent Splash Droplets */}
      <div className="splash-particles">
        <span className="dot dot-1" />
        <span className="dot dot-2" />
        <span className="dot dot-3" />
        <span className="dot dot-4" />
        <span className="dot dot-5" />
        <span className="dot dot-6" />
      </div>

      {/* 4. Underwater Air Bubbles rising */}
      <div className="rising-bubbles">
        <span className="bubble b1" />
        <span className="bubble b2" />
        <span className="bubble b3" />
        <span className="bubble b4" />
      </div>

      {/* 5. Master Rigged Fishing Net & Captured Bottle SVG */}
      <div className="cinematic-net-rig">
        <svg
          viewBox="0 0 280 720"
          className="w-full h-full overflow-visible drop-shadow-[0_12px_36px_rgba(0,12,28,0.75)]"
        >
          <defs>
            {/* Glowing Net Thread Gradient */}
            <linearGradient id="netThread" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#8fe3f0" stopOpacity="0.95" />
              <stop offset="50%" stopColor="#5fd1c6" stopOpacity="0.8" />
              <stop offset="100%" stopColor="#cfe6f5" stopOpacity="0.9" />
            </linearGradient>

            {/* Nautical Rope Gradient */}
            <linearGradient id="ropeGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#8c6a43" />
              <stop offset="50%" stopColor="#d5aa72" />
              <stop offset="100%" stopColor="#7a552e" />
            </linearGradient>

            {/* Brass Ring Gradient */}
            <linearGradient id="brassGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#ffd98a" />
              <stop offset="50%" stopColor="#c59844" />
              <stop offset="100%" stopColor="#704e17" />
            </linearGradient>

            {/* Glowing Bottle Aura */}
            <radialGradient id="bottleLuminescence" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#8fe3f0" stopOpacity="0.6" />
              <stop offset="40%" stopColor="#5fd1c6" stopOpacity="0.3" />
              <stop offset="100%" stopColor="#0e243f" stopOpacity="0" />
            </radialGradient>

            {/* Lead Sinker Metal Gradient */}
            <linearGradient id="sinkerGrad" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#94a3b8" />
              <stop offset="100%" stopColor="#475569" />
            </linearGradient>

            {/* Filter for ethereal underwater glow */}
            <filter id="glowLight" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="3" result="blur" />
              <feComposite in="SourceGraphic" in2="blur" operator="over" />
            </filter>
          </defs>

          {/* MAIN SUSPENSION ROPE */}
          <line
            x1="140"
            y1="-100"
            x2="140"
            y2="340"
            stroke="url(#ropeGrad)"
            strokeWidth="4.5"
            strokeLinecap="round"
          />

          {/* BRASS HOISTING RING */}
          <circle
            cx="140"
            cy="340"
            r="10"
            fill="none"
            stroke="url(#brassGrad)"
            strokeWidth="3.5"
          />
          <circle cx="140" cy="340" r="5" fill="#041226" />

          {/* 4 BRIDLE SUSPENSION CORDS ANGLING DOWN TO NET HOOP */}
          <line x1="140" y1="348" x2="36" y2="440" stroke="url(#netThread)" strokeWidth="1.8" />
          <line x1="140" y1="348" x2="105" y2="444" stroke="url(#netThread)" strokeWidth="1.8" />
          <line x1="140" y1="348" x2="175" y2="444" stroke="url(#netThread)" strokeWidth="1.8" />
          <line x1="140" y1="348" x2="244" y2="440" stroke="url(#netThread)" strokeWidth="1.8" />

          {/* NET HOOP & CORK FLOATS */}
          <ellipse
            cx="140"
            cy="442"
            rx="105"
            ry="18"
            fill="none"
            stroke="url(#ropeGrad)"
            strokeWidth="3.2"
          />

          {/* CORK FLOATS on the hoop */}
          {[42, 75, 110, 140, 170, 205, 238].map((cx, idx) => (
            <ellipse
              key={idx}
              cx={cx}
              cy={442 + Math.sin((cx / 280) * Math.PI) * 1.5}
              rx="6"
              ry="4.5"
              fill="#b4783f"
              stroke="#6b421a"
              strokeWidth="0.8"
            />
          ))}

          {/* WOVEN DIAMOND NET MESH POCKET */}
          {/* Outer Net Contour Bag */}
          <path
            d="M35 442 C35 560, 95 675, 140 680 C185 675, 245 560, 245 442 Z"
            fill="rgba(14, 36, 63, 0.35)"
            stroke="url(#netThread)"
            strokeWidth="2"
          />

          {/* Longitudinal curved net ribs */}
          <path d="M56 448 C65 540, 105 650, 140 680" stroke="url(#netThread)" strokeWidth="1.3" fill="none" opacity="0.8" />
          <path d="M82 454 C92 535, 118 640, 140 680" stroke="url(#netThread)" strokeWidth="1.3" fill="none" opacity="0.85" />
          <path d="M110 458 C115 530, 130 635, 140 680" stroke="url(#netThread)" strokeWidth="1.3" fill="none" opacity="0.85" />
          <path d="M140 460 V680" stroke="url(#netThread)" strokeWidth="1.5" fill="none" opacity="0.9" />
          <path d="M170 458 C165 530, 150 635, 140 680" stroke="url(#netThread)" strokeWidth="1.3" fill="none" opacity="0.85" />
          <path d="M198 454 C188 535, 162 640, 140 680" stroke="url(#netThread)" strokeWidth="1.3" fill="none" opacity="0.85" />
          <path d="M224 448 C215 540, 175 650, 140 680" stroke="url(#netThread)" strokeWidth="1.3" fill="none" opacity="0.8" />

          {/* Transverse curved net latitudinal rings */}
          <ellipse cx="140" cy="482" rx="92" ry="15" stroke="url(#netThread)" strokeWidth="1.2" fill="none" opacity="0.75" />
          <ellipse cx="140" cy="522" rx="78" ry="14" stroke="url(#netThread)" strokeWidth="1.2" fill="none" opacity="0.8" />
          <ellipse cx="140" cy="564" rx="63" ry="12" stroke="url(#netThread)" strokeWidth="1.2" fill="none" opacity="0.85" />
          <ellipse cx="140" cy="608" rx="46" ry="10" stroke="url(#netThread)" strokeWidth="1.2" fill="none" opacity="0.85" />
          <ellipse cx="140" cy="648" rx="28" ry="7" stroke="url(#netThread)" strokeWidth="1.2" fill="none" opacity="0.9" />

          {/* LEAD WEIGHTED SINKERS on bottom fringe */}
          <circle cx="140" cy="682" r="5" fill="url(#sinkerGrad)" stroke="#1e293b" strokeWidth="0.8" />
          <circle cx="122" cy="672" r="4" fill="url(#sinkerGrad)" stroke="#1e293b" strokeWidth="0.8" />
          <circle cx="158" cy="672" r="4" fill="url(#sinkerGrad)" stroke="#1e293b" strokeWidth="0.8" />

          {/* CAPTURED LUMINESCENT BOTTLE (Appears and glows inside net) */}
          <g className="captured-bottle-group">
            {/* Ambient Bioluminescent Glow around bottle */}
            <circle cx="140" cy="570" r="65" fill="url(#bottleLuminescence)" />

            {/* Glowing Bottle Body */}
            <g transform="translate(140, 565) rotate(-6) translate(-140, -565)">
              {/* Bottle Cork with seal */}
              <rect x="133" y="504" width="14" height="11" rx="2.5" fill="#a47148" stroke="#5c381e" strokeWidth="1" />
              <circle cx="140" cy="509" r="2.5" fill="#dc2626" />

              {/* Glass Bottle Outline */}
              <path
                d="M134 515 h12 v14 c0 6 15 11 15 28 v40 a10 10 0 0 1 -10 10 h-22 a10 10 0 0 1 -10 -10 v-40 c0 -17 15 -22 15 -28 z"
                fill="rgba(143, 227, 240, 0.35)"
                stroke="#bfe9f0"
                strokeWidth="2.2"
                filter="url(#glowLight)"
              />

              {/* Glass Highlights */}
              <path
                d="M130 550 c-4 10 -4 35 0 45"
                stroke="#ffffff"
                strokeWidth="1.5"
                strokeLinecap="round"
                opacity="0.65"
                fill="none"
              />

              {/* Rolled Parchment Scroll inside Bottle */}
              <rect
                x="133"
                y="544"
                width="14"
                height="44"
                rx="3"
                fill="#fde68a"
                stroke="#b45309"
                strokeWidth="1"
                transform="rotate(6 140 566)"
              />
              <path
                d="M135 558 h10 M135 566 h10 M135 574 h7"
                stroke="#92400e"
                strokeWidth="0.9"
                opacity="0.85"
                transform="rotate(6 140 566)"
              />
              {/* Red Wax Ribbon Seal */}
              <rect
                x="132"
                y="563"
                width="16"
                height="3.5"
                fill="#ef4444"
                transform="rotate(6 140 566)"
              />
            </g>
          </g>
        </svg>
      </div>

      <style jsx>{`
        /* Master Net Rig Animation */
        .cinematic-net-rig {
          position: fixed;
          left: 50%;
          top: -70vh;
          height: 85vh;
          width: min(85vw, 360px);
          transform: translateX(-50%);
          pointer-events: none;
          animation: cinematicPlungeAndHaul 2.35s cubic-bezier(0.22, 1, 0.36, 1) both;
          transform-origin: top center;
        }

        /* 3-Stage Cinematic Sequence: Plunge -> Scoop & Catch -> Lift with Water Drips */
        @keyframes cinematicPlungeAndHaul {
          /* 0%: Net poised high in sky */
          0% {
            transform: translateX(-50%) translateY(0) rotate(-3deg);
            opacity: 0.95;
          }
          /* 38%: Net plunges through surface into deep ocean with acceleration */
          38% {
            transform: translateX(-50%) translateY(65vh) rotate(2.5deg);
            opacity: 1;
          }
          /* 48%: Net pauses at seabed, settling softly into ocean currents */
          48% {
            transform: translateX(-50%) translateY(68vh) rotate(0.5deg) scale(1.02);
          }
          /* 58%: Rope snaps taut, scooping bottle upward */
          58% {
            transform: translateX(-50%) translateY(62vh) rotate(-1.5deg) scale(0.98);
          }
          /* 85%: Emerging above water, rising to center viewport */
          85% {
            transform: translateX(-50%) translateY(18vh) rotate(1deg) scale(1.04);
            opacity: 1;
          }
          /* 100%: Resting majestically at center, glowing and presenting bottle */
          100% {
            transform: translateX(-50%) translateY(14vh) rotate(0deg) scale(1.08);
            opacity: 1;
          }
        }

        /* Captured Bottle visibility & emergence timing */
        :global(.captured-bottle-group) {
          animation: bottleEmergence 2.35s ease-out both;
        }

        @keyframes bottleEmergence {
          0%,
          42% {
            opacity: 0;
            transform: scale(0.6) translateY(30px);
          }
          48% {
            opacity: 0.8;
            transform: scale(0.9) translateY(10px);
          }
          65%,
          100% {
            opacity: 1;
            transform: scale(1) translateY(0);
          }
        }

        /* Expanding Ocean Water Surface Ripples */
        .water-ripples-container {
          position: fixed;
          left: 50%;
          top: 50vh;
          transform: translate(-50%, -50%);
          width: 320px;
          height: 120px;
          pointer-events: none;
        }

        .ripple {
          position: absolute;
          left: 50%;
          top: 50%;
          transform: translate(-50%, -50%);
          border-radius: 50%;
          border: 1.5px solid rgba(143, 227, 240, 0.7);
          box-shadow: 0 0 16px rgba(143, 227, 240, 0.4);
          opacity: 0;
        }

        .ripple-1 {
          animation: rippleExpand 1.4s cubic-bezier(0.2, 0.8, 0.4, 1) 0.45s both;
        }
        .ripple-2 {
          animation: rippleExpand 1.5s cubic-bezier(0.2, 0.8, 0.4, 1) 0.65s both;
        }
        .ripple-3 {
          animation: rippleExpand 1.6s cubic-bezier(0.2, 0.8, 0.4, 1) 0.85s both;
        }

        @keyframes rippleExpand {
          0% {
            width: 20px;
            height: 8px;
            opacity: 0.9;
          }
          100% {
            width: 380px;
            height: 130px;
            opacity: 0;
          }
        }

        /* Bioluminescent Splash Droplets */
        .splash-particles {
          position: fixed;
          left: 50%;
          top: 50vh;
          transform: translate(-50%, -50%);
          width: 100px;
          height: 60px;
          pointer-events: none;
        }

        .dot {
          position: absolute;
          width: 4px;
          height: 4px;
          border-radius: 50%;
          background: #8fe3f0;
          box-shadow: 0 0 8px #5fd1c6;
          opacity: 0;
        }

        .dot-1 {
          left: 45%;
          animation: splashUp1 0.9s ease-out 0.48s both;
        }
        .dot-2 {
          left: 55%;
          animation: splashUp2 0.85s ease-out 0.49s both;
        }
        .dot-3 {
          left: 40%;
          animation: splashUp3 0.95s ease-out 0.5s both;
        }
        .dot-4 {
          left: 60%;
          animation: splashUp4 0.9s ease-out 0.51s both;
        }
        .dot-5 {
          left: 48%;
          animation: splashUp1 1s ease-out 0.53s both;
        }
        .dot-6 {
          left: 52%;
          animation: splashUp2 0.92s ease-out 0.52s both;
        }

        @keyframes splashUp1 {
          0% {
            transform: translate(0, 0) scale(1);
            opacity: 1;
          }
          100% {
            transform: translate(-35px, -70px) scale(0.2);
            opacity: 0;
          }
        }

        @keyframes splashUp2 {
          0% {
            transform: translate(0, 0) scale(1);
            opacity: 1;
          }
          100% {
            transform: translate(40px, -65px) scale(0.2);
            opacity: 0;
          }
        }

        @keyframes splashUp3 {
          0% {
            transform: translate(0, 0) scale(1);
            opacity: 1;
          }
          100% {
            transform: translate(-55px, -45px) scale(0.2);
            opacity: 0;
          }
        }

        @keyframes splashUp4 {
          0% {
            transform: translate(0, 0) scale(1);
            opacity: 1;
          }
          100% {
            transform: translate(50px, -50px) scale(0.2);
            opacity: 0;
          }
        }

        /* Underwater Air Bubbles rising */
        .rising-bubbles {
          position: fixed;
          left: 50%;
          bottom: 25vh;
          transform: translateX(-50%);
          width: 80px;
          height: 140px;
          pointer-events: none;
        }

        .bubble {
          position: absolute;
          border-radius: 50%;
          border: 1px solid rgba(143, 227, 240, 0.7);
          background: rgba(143, 227, 240, 0.2);
          opacity: 0;
        }

        .b1 {
          left: 25%;
          width: 8px;
          height: 8px;
          animation: riseBubble 1.2s ease-in 0.7s both;
        }
        .b2 {
          left: 55%;
          width: 11px;
          height: 11px;
          animation: riseBubble 1.3s ease-in 0.85s both;
        }
        .b3 {
          left: 40%;
          width: 6px;
          height: 6px;
          animation: riseBubble 1.1s ease-in 0.95s both;
        }
        .b4 {
          left: 70%;
          width: 9px;
          height: 9px;
          animation: riseBubble 1.25s ease-in 1.05s both;
        }

        @keyframes riseBubble {
          0% {
            transform: translateY(60px) scale(0.6);
            opacity: 0.85;
          }
          100% {
            transform: translateY(-90px) scale(1.4);
            opacity: 0;
          }
        }
      `}</style>
    </div>
  );
};
