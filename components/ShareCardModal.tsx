'use client';

import React, { useState, useRef } from 'react';
import { Bottle } from '@/lib/types';
import { maskSensitiveData } from '@/lib/masking';

interface ShareCardModalProps {
  bottle: Bottle;
  isOpen: boolean;
  onClose: () => void;
}

type AspectRatio = 'story' | 'square';
type ColorTheme = 'teal' | 'amber' | 'violet';

export const ShareCardModal: React.FC<ShareCardModalProps> = ({
  bottle,
  isOpen,
  onClose
}) => {
  const [aspectRatio, setAspectRatio] = useState<AspectRatio>('story');
  const [theme, setTheme] = useState<ColorTheme>('teal');
  const [isExporting, setIsExporting] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  if (!isOpen) return null;

  const { maskedText } = maskSensitiveData(bottle.text);

  const themeConfig = {
    teal: {
      bgGradient: 'bg-gradient-to-b from-[#02132c] via-[#052243] to-[#020b18]',
      accentColor: '#5fd1c6',
      accentGlow: 'bg-[#5fd1c6]/15',
      centerGlow: 'bg-[#38bdf8]/10',
      label: 'Calm Teal'
    },
    amber: {
      bgGradient: 'bg-gradient-to-b from-[#1c0f04] via-[#2f190a] to-[#0c0502]',
      accentColor: '#f59e0b',
      accentGlow: 'bg-[#f59e0b]/15',
      centerGlow: 'bg-[#fbbf24]/10',
      label: 'Warm Amber'
    },
    violet: {
      bgGradient: 'bg-gradient-to-b from-[#110726] via-[#1d0d3d] to-[#080214]',
      accentColor: '#a855f7',
      accentGlow: 'bg-[#c084fc]/15',
      centerGlow: 'bg-[#a855f7]/10',
      label: 'Soft Violet'
    }
  }[theme];

  // Render high-res PNG to download (1080x1920 or 1080x1080)
  const handleDownload = async () => {
    setIsExporting(true);
    try {
      const width = 1080;
      const height = aspectRatio === 'story' ? 1920 : 1080;

      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      // 1. Draw Background Gradient
      const grad = ctx.createLinearGradient(0, 0, 0, height);
      if (theme === 'teal') {
        grad.addColorStop(0, '#02132c');
        grad.addColorStop(0.5, '#052243');
        grad.addColorStop(1, '#020b18');
      } else if (theme === 'amber') {
        grad.addColorStop(0, '#1c0f04');
        grad.addColorStop(0.5, '#2f190a');
        grad.addColorStop(1, '#0c0502');
      } else {
        grad.addColorStop(0, '#110726');
        grad.addColorStop(0.5, '#1d0d3d');
        grad.addColorStop(1, '#080214');
      }
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, width, height);

      // 2. Draw Ambient Glowing Blobs
      const drawGlow = (cx: number, cy: number, r: number, color: string) => {
        const glowGrad = ctx.createRadialGradient(cx, cy, 0, cx, cy, r);
        glowGrad.addColorStop(0, color);
        glowGrad.addColorStop(1, 'transparent');
        ctx.fillStyle = glowGrad;
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.fill();
      };

      if (theme === 'teal') {
        drawGlow(200, 200, 450, 'rgba(95, 209, 198, 0.15)');
        drawGlow(width / 2, height / 2, 500, 'rgba(56, 189, 248, 0.10)');
        drawGlow(width - 200, height - 250, 450, 'rgba(95, 209, 198, 0.12)');
      } else if (theme === 'amber') {
        drawGlow(200, 200, 450, 'rgba(245, 158, 11, 0.15)');
        drawGlow(width / 2, height / 2, 500, 'rgba(251, 191, 36, 0.10)');
        drawGlow(width - 200, height - 250, 450, 'rgba(217, 119, 6, 0.12)');
      } else {
        drawGlow(200, 200, 450, 'rgba(192, 132, 252, 0.15)');
        drawGlow(width / 2, height / 2, 500, 'rgba(168, 85, 247, 0.10)');
        drawGlow(width - 200, height - 250, 450, 'rgba(129, 140, 248, 0.12)');
      }

      // 3. Header Chip
      ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.15)';
      ctx.lineWidth = 2;
      const chipW = 340;
      const chipH = 56;
      const chipX = (width - chipW) / 2;
      const chipY = 120;
      ctx.beginPath();
      ctx.roundRect(chipX, chipY, chipW, chipH, 28);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = themeConfig.accentColor;
      ctx.beginPath();
      ctx.arc(chipX + 36, chipY + 28, 6, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#cbd5e1';
      ctx.font = '600 22px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(`THƯ VỚT TỪ BIỂN ĐÊM`, chipX + 56, chipY + 36);

      // 4. Central Glass Card
      const cardMargin = 80;
      const cardW = width - cardMargin * 2;
      const cardH = aspectRatio === 'story' ? 880 : 540;
      const cardX = cardMargin;
      const cardY = (height - cardH) / 2 - 40;

      ctx.fillStyle = 'rgba(9, 28, 53, 0.55)';
      ctx.strokeStyle = 'rgba(95, 209, 198, 0.22)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.roundRect(cardX, cardY, cardW, cardH, 48);
      ctx.fill();
      ctx.stroke();

      // Quotation Mark
      ctx.fillStyle = `${themeConfig.accentColor}44`;
      ctx.font = 'italic 400 120px "Fraunces", serif';
      ctx.textAlign = 'left';
      ctx.fillText('“', cardX + 50, cardY + 110);

      // Quote Text (Word Wrap)
      ctx.fillStyle = '#f8fafc';
      ctx.font = 'italic 400 38px "Fraunces", serif';
      ctx.textAlign = 'center';

      const wrapText = (text: string, x: number, startY: number, maxW: number, lineHeight: number) => {
        const words = text.split(' ');
        let line = '';
        let y = startY;

        for (let n = 0; n < words.length; n++) {
          const testLine = line + words[n] + ' ';
          const metrics = ctx.measureText(testLine);
          if (metrics.width > maxW && n > 0) {
            ctx.fillText(line, x, y);
            line = words[n] + ' ';
            y += lineHeight;
          } else {
            line = testLine;
          }
        }
        ctx.fillText(line, x, y);
      };

      const maxTextWidth = cardW - 120;
      const textStartY = cardY + 200;
      wrapText(maskedText, width / 2, textStartY, maxTextWidth, 64);

      // Author Footer in card
      ctx.fillStyle = `${themeConfig.accentColor}cc`;
      ctx.font = '500 22px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(`— CHỦ ĐỀ: ${bottle.topic.toUpperCase()} • TÂM TRẠNG: ${bottle.mood.toUpperCase()} —`, width / 2, cardY + cardH - 60);

      // 5. Watermark Footer
      ctx.fillStyle = '#94a3b8';
      ctx.font = '600 24px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('🌊 Thư Trong Chai', width / 2, height - 120);

      ctx.fillStyle = '#64748b';
      ctx.font = '400 20px "Plus Jakarta Sans", sans-serif';
      ctx.fillText('bienxanhchualanh.vercel.app', width / 2, height - 80);

      // Trigger download
      const dataUrl = canvas.toDataURL('image/png');
      const a = document.createElement('a');
      a.href = dataUrl;
      a.download = `thu-trong-chai-${aspectRatio}-${Date.now()}.png`;
      a.click();
    } catch (e) {
      console.error('Download card failed:', e);
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[110] bg-[#07152b]/98 backdrop-blur-2xl flex items-center justify-center p-4 overflow-y-auto select-auto animate-fade-in">
      <div className="relative w-full max-w-md my-auto flex flex-col items-center">
        {/* Header toolbar */}
        <div className="w-full flex items-center justify-between mb-3 border-b border-[#2b588c]/40 pb-2">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-[#8fe3f0] text-[20px]">
              share
            </span>
            <span className="font-serif text-base sm:text-lg text-[#cfe6f5] font-normal tracking-wide">
              Thẻ chia sẻ ẩn danh
            </span>
          </div>
          <button
            onClick={onClose}
            aria-label="Đóng"
            className="w-9 h-9 rounded-full bg-[#152e4e]/85 hover:bg-[#1b3d68] border border-[#2b588c]/60 text-cyan-200 hover:text-white flex items-center justify-center transition-all active:scale-95"
          >
            <span className="material-symbols-outlined text-[18px]">close</span>
          </button>
        </div>

        {/* Card Preview Container */}
        <div
          className={`relative w-full overflow-hidden rounded-3xl shadow-2xl flex flex-col justify-between p-6 sm:p-8 select-none transition-all duration-500 border border-white/10 ${
            themeConfig.bgGradient
          } ${aspectRatio === 'story' ? 'aspect-[9/16]' : 'aspect-square'}`}
        >
          {/* Ambient Lighting Orbs */}
          <div
            className={`absolute -top-16 -left-16 w-56 h-56 rounded-full ${themeConfig.accentGlow} blur-3xl pointer-events-none`}
          ></div>
          <div
            className={`absolute -bottom-16 -right-16 w-56 h-56 rounded-full ${themeConfig.centerGlow} blur-3xl pointer-events-none`}
          ></div>

          {/* Top Tag */}
          <div className="relative z-10 flex items-center justify-between">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/5 border border-white/10 backdrop-blur-md">
              <span
                className="w-1.5 h-1.5 rounded-full animate-pulse"
                style={{ backgroundColor: themeConfig.accentColor }}
              ></span>
              <span className="text-[11px] font-sans tracking-wider text-slate-300 uppercase">
                {bottle.topic}
              </span>
            </div>
            <span className="text-xs font-serif text-slate-300/80 tracking-widest italic">
              Biển đêm
            </span>
          </div>

          {/* Center Bottle & Quote */}
          <div className="relative z-10 my-auto flex flex-col items-center text-center">
            {/* Floating bottle icon */}
            <div className="relative mb-3">
              <div
                className="w-12 h-12 rounded-2xl bg-white/10 border border-white/20 backdrop-blur-md flex items-center justify-center shadow-lg"
                style={{ color: themeConfig.accentColor }}
              >
                <span className="material-symbols-outlined text-[24px]">
                  water_bottle
                </span>
              </div>
            </div>

            {/* Glass Quote Card */}
            <div className="w-full glass-card rounded-2xl p-5 sm:p-6 text-center border border-white/15 backdrop-blur-md">
              <span
                className="quote-font text-3xl italic block text-left -mb-2"
                style={{ color: `${themeConfig.accentColor}88` }}
              >
                “
              </span>
              <p className="font-serif text-base sm:text-lg font-normal italic leading-relaxed text-slate-100 tracking-wide">
                {maskedText}
              </p>
              <div className="mt-3 flex items-center justify-center gap-2">
                <span className="h-px w-6 bg-white/20"></span>
                <span className="text-[10px] font-sans uppercase tracking-widest text-slate-300">
                  Gửi từ một người lạ
                </span>
                <span className="h-px w-6 bg-white/20"></span>
              </div>
            </div>
          </div>

          {/* Footer Branding */}
          <div className="relative z-10 text-center pt-2 border-t border-white/10">
            <div className="inline-flex items-center gap-1.5 text-xs font-serif text-[#cfe6f5]">
              <span
                className="material-symbols-outlined text-[16px]"
                style={{ color: themeConfig.accentColor }}
              >
                waves
              </span>
              <span>Thư Trong Chai</span>
            </div>
            <p className="text-[10px] font-sans text-slate-400 tracking-wider">
              bienxanhchualanh.vercel.app
            </p>
          </div>
        </div>

        {/* Toolbar Controls */}
        <div className="w-full mt-4 p-4 rounded-2xl bg-[#0e243f]/90 border border-[#2b588c]/60 backdrop-blur-xl flex flex-col gap-3 shadow-xl">
          {/* Ratio & Themes */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              <span className="text-xs font-serif text-[#cfe6f5]/70 mr-1">Tỷ lệ:</span>
              <button
                onClick={() => setAspectRatio('story')}
                className={`px-3 py-1 rounded-full text-xs font-serif transition-all ${
                  aspectRatio === 'story'
                    ? 'border border-[#8fe3f0] bg-[#8fe3f0]/25 text-[#8fe3f0] shadow-[0_0_10px_rgba(143,227,240,0.3)] font-semibold'
                    : 'border border-[#2b588c]/50 bg-[#152e4e]/70 text-[#cfe6f5]/75 hover:text-white'
                }`}
              >
                Story 9:16
              </button>
              <button
                onClick={() => setAspectRatio('square')}
                className={`px-3 py-1 rounded-full text-xs font-serif transition-all ${
                  aspectRatio === 'square'
                    ? 'border border-[#8fe3f0] bg-[#8fe3f0]/25 text-[#8fe3f0] shadow-[0_0_10px_rgba(143,227,240,0.3)] font-semibold'
                    : 'border border-[#2b588c]/50 bg-[#152e4e]/70 text-[#cfe6f5]/75 hover:text-white'
                }`}
              >
                Vuông 1:1
              </button>
            </div>

            {/* Colors */}
            <div className="flex items-center gap-2">
              <button
                onClick={() => setTheme('teal')}
                className={`w-6 h-6 rounded-full bg-gradient-to-br from-[#02132c] via-[#052243] to-[#5fd1c6] transition-transform ${
                  theme === 'teal' ? 'ring-2 ring-[#8fe3f0] scale-110' : ''
                }`}
                title="Calm Teal"
              />
              <button
                onClick={() => setTheme('amber')}
                className={`w-6 h-6 rounded-full bg-gradient-to-br from-[#1c0f04] via-[#331c0e] to-[#f59e0b] transition-transform ${
                  theme === 'amber' ? 'ring-2 ring-[#f59e0b] scale-110' : ''
                }`}
                title="Warm Amber"
              />
              <button
                onClick={() => setTheme('violet')}
                className={`w-6 h-6 rounded-full bg-gradient-to-br from-[#110726] via-[#211145] to-[#a855f7] transition-transform ${
                  theme === 'violet' ? 'ring-2 ring-[#a855f7] scale-110' : ''
                }`}
                title="Soft Violet"
              />
            </div>
          </div>

          {/* Download button */}
          <button
            onClick={handleDownload}
            disabled={isExporting}
            className="w-full py-3 rounded-full font-serif text-sm border border-[#8fe3f0]/45 bg-[#0a1f44]/80 text-[#cfe6f5] hover:bg-[#8fe3f0]/25 shadow-[0_0_24px_rgba(143,227,240,0.25)] font-semibold flex items-center justify-center gap-2 active:scale-95 transition-all"
          >
            <span className="material-symbols-outlined text-[20px] text-[#8fe3f0]">
              {isExporting ? 'hourglass_top' : 'download'}
            </span>
            <span>
              {isExporting ? 'Đang xuất ảnh 1080px...' : 'Tải thẻ ảnh về máy (PNG)'}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
};
