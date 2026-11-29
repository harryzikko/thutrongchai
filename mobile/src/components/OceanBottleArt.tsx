import React from 'react';
import Svg, { Rect, Path, Line, Circle, G } from 'react-native-svg';

export const GlassBottleSvg: React.FC<{
  width?: number;
  height?: number;
  opacity?: number;
}> = ({ width = 40, height = 90, opacity = 1 }) => {
  return (
    <Svg width={width} height={height} viewBox="0 0 40 90" style={{ opacity }}>
      {/* Cork Stopper */}
      <Rect x="15" y="2" width="10" height="9" rx="2" fill="#b9854f" />
      {/* Glass Bottle Body */}
      <Path
        d="M16 11h8v12c0 4 11 8 11 22v32a8 8 0 0 1-8 8H13a8 8 0 0 1-8-8V45c0-14 11-18 11-22z"
        fill="rgba(180, 230, 240, 0.35)"
        stroke="#bfe9f0"
        strokeWidth="1.6"
      />
      {/* Inner Rolled Parchment Letter */}
      <Rect
        x="14"
        y="40"
        width="12"
        height="34"
        rx="2"
        fill="#f3e8cf"
        transform="rotate(-8, 20, 57)"
      />
      {/* Glass Highlight Glare */}
      <Path
        d="M10 46 Q10 70 12 76"
        stroke="rgba(255, 255, 255, 0.45)"
        strokeWidth="1.5"
        strokeLinecap="round"
        fill="none"
      />
    </Svg>
  );
};

export const SailBoatSvg: React.FC<{
  width?: number;
  height?: number;
  opacity?: number;
}> = ({ width = 70, height = 56, opacity = 0.85 }) => {
  return (
    <Svg width={width} height={height} viewBox="0 0 100 80" style={{ opacity }}>
      <Line x1="50" y1="8" x2="50" y2="64" stroke="#8c7b6e" strokeWidth="2" />
      <Path d="M52 12 L84 58 L52 58 Z" fill="rgba(255, 255, 255, 0.85)" />
      <Path d="M48 20 L22 58 L48 58 Z" fill="rgba(243, 232, 207, 0.65)" />
      <Path d="M50 8 L62 12 L50 15 Z" fill="#d9485f" />
      <Path d="M12 60 Q50 76 88 60 L78 71 Q50 80 22 71 Z" fill="#6b4c3a" />
      <Path d="M14 62 Q50 72 86 62" stroke="#b9854f" strokeWidth="1.5" fill="none" />
    </Svg>
  );
};

export const FishingBoatSvg: React.FC<{
  width?: number;
  height?: number;
  opacity?: number;
}> = ({ width = 60, height = 36, opacity = 0.85 }) => {
  return (
    <Svg width={width} height={height} viewBox="0 0 100 60" style={{ opacity }}>
      <Line x1="34" y1="8" x2="34" y2="40" stroke="#8c7b6e" strokeWidth="2" />
      <Path d="M34 10 L34 14 L58 36" stroke="#8c7b6e" strokeWidth="1.2" fill="none" />
      {/* Warm Glowing Lantern */}
      <Circle cx="34" cy="16" r="4.5" fill="#ffd98a" />
      <Circle cx="34" cy="16" r="9" fill="rgba(255, 217, 138, 0.25)" />
      <Path d="M44 28 h18 v12 h-18 z" fill="#3b2a20" />
      <Path d="M8 40 Q50 56 92 40 L82 52 Q50 60 18 52 Z" fill="#5a3d2e" />
      <Path d="M10 42 Q50 52 90 42" stroke="#c99a5b" strokeWidth="1.5" fill="none" />
    </Svg>
  );
};

export const GlowingFishSvg: React.FC<{
  width?: number;
  height?: number;
  color?: string;
  opacity?: number;
}> = ({ width = 36, height = 18, color = '#8fe3f0', opacity = 0.7 }) => {
  return (
    <Svg width={width} height={height} viewBox="0 0 60 30" style={{ opacity }}>
      <Path d="M12 15 L0 4 Q5 15 0 26 Z" fill={color} opacity={0.85} />
      <Path d="M10 15 Q28 -3 52 15 Q28 33 10 15 Z" fill={color} />
      <Path d="M14 18 Q30 30 50 17 Q30 26 14 18 Z" fill="#ffffff" opacity={0.3} />
      <Path d="M26 8 Q31 0 37 7 Z" fill={color} opacity={0.8} />
      <Path d="M32 6 Q33 15 32 24" stroke="#ffffff" strokeWidth="1" opacity={0.3} fill="none" />
      <Circle cx="43" cy="13" r="2" fill="#050b1f" />
      <Circle cx="43.6" cy="12.4" r="0.7" fill="#ffffff" />
    </Svg>
  );
};
