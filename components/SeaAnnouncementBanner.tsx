'use client';

import React, { useState, useEffect } from 'react';
import { SeaAnnouncement } from '@/lib/types';

interface SeaAnnouncementBannerProps {
  onDismiss?: () => void;
}

export const SeaAnnouncementBanner: React.FC<SeaAnnouncementBannerProps> = ({ onDismiss }) => {
  const [announcement, setAnnouncement] = useState<SeaAnnouncement | null>(null);
  const [reacted, setReacted] = useState<{ [key: string]: boolean }>({});
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    fetch('/api/announcement')
      .then((res) => res.json())
      .then((data) => {
        if (data.announcement && data.announcement.active !== false) {
          setAnnouncement(data.announcement);
        } else {
          setAnnouncement(null);
        }
      })
      .catch(() => {});
  }, []);

  if (!isVisible || !announcement || announcement.active === false) return null;

  const reactions = announcement.reactions || { heart: 0, wave: 0, sparkle: 0 };

  const handleReact = async (reaction: 'heart' | 'wave' | 'sparkle') => {
    if (reacted[reaction]) return;
    setReacted((prev) => ({ ...prev, [reaction]: true }));

    if (announcement.reactions) {
      setAnnouncement({
        ...announcement,
        reactions: {
          ...announcement.reactions,
          [reaction]: (announcement.reactions[reaction] || 0) + 1
        }
      });
    }

    try {
      await fetch('/api/announcement', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: announcement.id, reaction })
      });
    } catch {
      // Non-blocking
    }
  };

  const handleClose = () => {
    setIsVisible(false);
    if (onDismiss) onDismiss();
  };

  return (
    <div className="relative mx-auto max-w-sm sm:max-w-md w-[92vw] sm:w-[420px] my-1 z-30 animate-fade-in pointer-events-auto">
      <div className="rounded-2xl bg-[#0a233f]/92 border border-cyan-400/35 p-3 sm:p-3.5 shadow-[0_8px_30px_rgba(0,10,24,0.7)] backdrop-blur-xl flex flex-col gap-1.5 text-left">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5 text-xs text-cyan-300 font-semibold tracking-wide">
            <span className="material-symbols-outlined text-[16px] text-cyan-400 animate-pulse">campaign</span>
            <span>{announcement.title}</span>
          </div>
          <button
            type="button"
            onClick={handleClose}
            className="text-cyan-200/70 hover:text-white transition-colors p-0.5 rounded-full hover:bg-white/10"
            title="Đóng bản tin"
          >
            <span className="material-symbols-outlined text-[16px]">close</span>
          </button>
        </div>

        <p className="text-[12px] text-cyan-50/90 leading-relaxed font-light">
          {announcement.content}
        </p>

        {/* Reaction Buttons */}
        <div className="flex items-center gap-2 pt-1.5 border-t border-cyan-400/15">
          <button
            type="button"
            onClick={() => handleReact('heart')}
            className={`flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs transition-all ${
              reacted.heart
                ? 'bg-pink-500/30 text-pink-200 ring-1 ring-pink-400/50'
                : 'bg-surface-container/60 hover:bg-surface-container text-secondary hover:text-white'
            }`}
          >
            <span>❤️</span>
            <span className="font-mono text-[11px]">{reactions.heart}</span>
          </button>

          <button
            type="button"
            onClick={() => handleReact('wave')}
            className={`flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs transition-all ${
              reacted.wave
                ? 'bg-cyan-500/30 text-cyan-200 ring-1 ring-cyan-400/50'
                : 'bg-surface-container/60 hover:bg-surface-container text-secondary hover:text-white'
            }`}
          >
            <span>🌊</span>
            <span className="font-mono text-[11px]">{reactions.wave}</span>
          </button>

          <button
            type="button"
            onClick={() => handleReact('sparkle')}
            className={`flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs transition-all ${
              reacted.sparkle
                ? 'bg-amber-500/30 text-amber-200 ring-1 ring-amber-400/50'
                : 'bg-surface-container/60 hover:bg-surface-container text-secondary hover:text-white'
            }`}
          >
            <span>✨</span>
            <span className="font-mono text-[11px]">{reactions.sparkle}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
