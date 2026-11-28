'use client';

import React from 'react';

interface NetFishingOverlayProps {
  isDropping: boolean;
}

export const NetFishingOverlay: React.FC<NetFishingOverlayProps> = ({ isDropping }) => {
  if (!isDropping) return null;

  return (
    <div className="net drop" id="net" aria-hidden="true" style={{ zIndex: 70 }}>
      <svg
        viewBox="0 0 200 600"
        preserveAspectRatio="xMidYMax meet"
        fill="none"
        stroke="rgba(230,240,250,.85)"
        strokeWidth="1.5"
      >
        <line x1="100" y1="0" x2="100" y2="440" />
        <path d="M100 440L20 440M100 440L180 440M100 440L50 520M100 440L150 520" />
        <path d="M20 440Q100 640 180 440Z" />
        <path d="M34 478Q100 520 166 478M52 516Q100 548 148 516M72 548Q100 566 128 548" />
        <path d="M60 440Q56 520 100 590M100 440V600M140 440Q144 520 100 590" />
        <g className="cargo">
          {/* Bottle Symbol Cargo */}
          <rect x="95" y="492" width="10" height="9" rx="2" fill="#b9854f" />
          <path
            d="M96 501h8v12c0 4 11 8 11 22v32a8 8 0 0 1-8 8H93a8 8 0 0 1-8-8v-32c0-14 11-18 11-22z"
            fill="rgba(180,230,240,.45)"
            stroke="#bfe9f0"
            strokeWidth="1.6"
          />
          <rect
            x="94"
            y="530"
            width="12"
            height="30"
            rx="2"
            fill="#f3e8cf"
            transform="rotate(-8 100 545)"
          />
        </g>
      </svg>

      <style jsx>{`
        .net {
          position: fixed;
          left: 50%;
          top: -72vh;
          height: 70vh;
          width: min(70vw, 280px);
          margin-left: calc(min(70vw, 280px) / -2);
          pointer-events: none;
          transform-origin: top center;
        }

        .net.drop {
          animation: netdrop 1.8s ease-in-out both;
        }

        .net :global(.cargo) {
          animation: cargo 1.8s steps(1) both;
        }

        @keyframes netdrop {
          0% {
            transform: translateY(0);
          }
          38% {
            transform: translateY(58vh);
          }
          55% {
            transform: translateY(56vh) rotate(1.5deg);
          }
          100% {
            transform: translateY(0);
          }
        }

        @keyframes cargo {
          0%,
          54% {
            opacity: 0;
          }
          55%,
          100% {
            opacity: 1;
          }
        }
      `}</style>
    </div>
  );
};
