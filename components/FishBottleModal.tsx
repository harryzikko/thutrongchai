'use client';

import React, { useState, useEffect, useRef } from 'react';
import { Bottle, TopicType, BottleReply } from '@/lib/types';
import { TOPICS, COMFORT_REPLY_TEMPLATES } from '@/lib/constants';

type CeremonyStage = 'cork_ready' | 'cork_popping' | 'scroll_extracting' | 'scroll_unrolling' | 'reading';

function playCorkPopSound() {
  if (typeof window === 'undefined') return;
  try {
    const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioContextClass) return;
    const ctx = new AudioContextClass();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    const now = ctx.currentTime;
    osc.type = 'sine';
    osc.frequency.setValueAtTime(430, now);
    osc.frequency.exponentialRampToValueAtTime(110, now + 0.08);

    gain.gain.setValueAtTime(0.35, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + 0.09);
  } catch {
    // Graceful fallback
  }
}

interface FishBottleModalProps {
  isOpen: boolean;
  onClose: () => void;
  deviceId: string;
  onOpenShareCard: (bottle: Bottle) => void;
  onOpenReport: (bottleId: string) => void;
  onSafetyHeld?: (bottleId?: string) => void;
}

export const FishBottleModal: React.FC<FishBottleModalProps> = ({
  isOpen,
  onClose,
  deviceId,
  onOpenShareCard,
  onOpenReport,
  onSafetyHeld
}) => {
  const [selectedTopic, setSelectedTopic] = useState<string>('Tất cả');
  const [optInSensitive, setOptInSensitive] = useState<boolean>(false);
  const [bottle, setBottle] = useState<Bottle | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isHearted, setIsHearted] = useState(false);
  const [heartCount, setHeartCount] = useState(0);
  const [isBookmarked, setIsBookmarked] = useState(false);
  const [replyText, setReplyText] = useState('');
  const [isReplying, setIsReplying] = useState(false);
  const [replySent, setReplySent] = useState(false);
  const [isSubmittingReply, setIsSubmittingReply] = useState(false);
  const [replyError, setReplyError] = useState<string | null>(null);
  const [timeLeft, setTimeLeft] = useState(300); // 5:00 countdown
  const [ceremonyStage, setCeremonyStage] = useState<CeremonyStage>('cork_ready');

  const timerIdsRef = useRef<NodeJS.Timeout[]>([]);

  const clearAllTimers = () => {
    timerIdsRef.current.forEach((t) => clearTimeout(t));
    timerIdsRef.current = [];
  };

  useEffect(() => {
    return () => {
      clearAllTimers();
    };
  }, []);

  const handlePopCork = () => {
    if (ceremonyStage !== 'cork_ready') return;
    clearAllTimers();
    playCorkPopSound();
    setCeremonyStage('cork_popping');

    // 1. Cork pops off -> extract scroll
    const t1 = setTimeout(() => {
      setCeremonyStage('scroll_extracting');
    }, 750);

    // 2. Scroll glides out -> unroll parchment
    const t2 = setTimeout(() => {
      setCeremonyStage('scroll_unrolling');
    }, 1800);

    // 3. Parchment unrolled -> open full letter reading view
    const t3 = setTimeout(() => {
      setCeremonyStage('reading');
    }, 2850);

    timerIdsRef.current = [t1, t2, t3];
  };

  const handleSkipToReading = () => {
    clearAllTimers();
    setCeremonyStage('reading');
  };

  const fetchBottle = async (topic?: string, allowSensitive: boolean = optInSensitive) => {
    clearAllTimers();
    setIsLoading(true);
    setErrorMsg(null);
    setReplySent(false);
    setReplyText('');
    setIsHearted(false);
    setCeremonyStage('cork_ready');

    try {
      const topicParam = topic && topic !== 'Tất cả' ? `&topic=${encodeURIComponent(topic)}` : '';
      const sensitiveParam = allowSensitive ? '&optInSensitive=true' : '';
      const res = await fetch(`/api/bottles?action=fish&deviceId=${deviceId}${topicParam}${sensitiveParam}`);
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Lỗi khi vớt chai');
      }

      if (!data.bottle) {
        setBottle(null);
        setErrorMsg(data.message || 'Hiện không có chai nào phù hợp ngoài khơi xa.');
      } else {
        setBottle(data.bottle);
        setHeartCount(data.bottle.heartsCount || 0);
        setTimeLeft(300);
        setCeremonyStage('cork_ready');
      }
    } catch (e: any) {
      setErrorMsg(e.message || 'Lỗi khi kết nối với đại dương');
      setBottle(null);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen) {
      fetchBottle(selectedTopic, optInSensitive);
    }
  }, [isOpen]);

  // 5:00 countdown timer
  useEffect(() => {
    if (!isOpen || !bottle) return;
    const interval = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          clearInterval(interval);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [isOpen, bottle]);

  if (!isOpen) return null;

  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;
  const timerFormatted = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;

  const handleHeart = async () => {
    if (!bottle || isHearted) return;
    setIsHearted(true);
    setHeartCount(prev => prev + 1);
    try {
      await fetch(`/api/bottles/${bottle.id}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'heart' })
      });
    } catch (e) {
      console.warn('Heart failed:', e);
    }
  };

  const handleSendReply = async () => {
    if (!bottle || !replyText.trim() || isSubmittingReply) return;
    setIsSubmittingReply(true);
    setReplyError(null);

    try {
      const res = await fetch(`/api/bottles/${bottle.id}/replies`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          authorDevice: deviceId,
          text: replyText.trim()
        })
      });
      const data = await res.json();

      if (data.caring && data.tier === 1) {
        setIsReplying(false);
        setReplyText('');
        if (onSafetyHeld) {
          onSafetyHeld(bottle.id);
        }
        return;
      }

      if (!res.ok) {
        throw new Error(data.error || 'Không thể gửi lời nhắn lúc này');
      }

      setReplySent(true);
      if (data.reply) {
        setBottle(prev => prev ? {
          ...prev,
          hopsCount: (prev.hopsCount || 0) + 1,
          replies: [...(prev.replies || []), data.reply]
        } : null);
      }
      setTimeout(() => {
        setIsReplying(false);
        setReplyText('');
        setReplySent(false);
      }, 2000);
    } catch (e: any) {
      setReplyError(e.message || 'Lỗi khi gửi lời nhắn');
    } finally {
      setIsSubmittingReply(false);
    }
  };

  const comfortPrompts = COMFORT_REPLY_TEMPLATES;

  return (
    <div className="fixed inset-0 z-[100] bg-[#02132c]/98 backdrop-blur-2xl flex flex-col justify-between overflow-y-auto pt-safe pb-safe px-margin">
      {/* Header bar matching design/fish */}
      <header className="h-16 flex items-center justify-between border-b border-surface-container/60 mb-2">
        <button
          onClick={onClose}
          aria-label="Quay lại"
          className="flex items-center justify-center w-10 h-10 rounded-full text-on-surface-variant hover:text-on-surface hover:bg-surface-container transition-colors"
        >
          <span className="material-symbols-outlined text-[24px]">arrow_back</span>
        </button>
        <div className="flex flex-col items-center">
          <span className="font-label-sm text-label-sm text-primary tracking-widest uppercase">
            Thư Trong Chai
          </span>
          <span className="font-headline-sm text-headline-sm text-on-surface font-semibold leading-tight">
            Vớt Một Chai
          </span>
        </div>
        {bottle && ceremonyStage !== 'reading' && !isLoading && !errorMsg ? (
          <button
            onClick={handleSkipToReading}
            className="flex items-center gap-1 px-3 py-1.5 rounded-full bg-primary/20 text-primary hover:bg-primary/30 border border-primary/30 text-xs font-semibold shadow-xs transition-all active:scale-95"
            title="Bỏ qua hoạt ảnh và đọc ngay"
          >
            <span>Đọc ngay</span>
            <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
          </button>
        ) : (
          <button
            onClick={onClose}
            aria-label="Đóng"
            className="flex items-center justify-center w-10 h-10 rounded-full text-on-surface-variant hover:text-on-surface hover:bg-surface-container transition-colors"
          >
            <span className="material-symbols-outlined text-[22px]">close</span>
          </button>
        )}
      </header>

      {/* Main body */}
      <div className="flex flex-col space-y-4 pb-8 max-w-lg mx-auto w-full">
        {/* Content Box */}
        {isLoading ? (
          <div className="rounded-xl bg-surface-container-low/90 p-8 flex flex-col items-center justify-center space-y-3 min-h-[300px]">
            <span className="material-symbols-outlined text-primary text-[32px] animate-spin">
              waves
            </span>
            <p className="font-body-md text-secondary text-center">
              Đang lắng nghe tiếng sóng và tìm chai trôi dạt...
            </p>
          </div>
        ) : errorMsg || !bottle ? (
          <div className="rounded-xl bg-surface-container-low/90 p-8 flex flex-col items-center justify-center space-y-3 min-h-[300px] text-center">
            <span className="material-symbols-outlined text-primary text-[36px]">
              water
            </span>
            <p className="font-body-md text-secondary max-w-xs">
              {errorMsg || 'Mặt biển nơi này đang lặng sóng. Không tìm thấy chai nào.'}
            </p>
            <button
              onClick={() => fetchBottle(selectedTopic)}
              className="px-4 py-2 rounded-full bg-primary-container text-on-primary font-label-md font-semibold"
            >
              Thử vớt lại
            </button>
          </div>
        ) : ceremonyStage !== 'reading' ? (
          /* =========================================================================
             UNBOTTLING CEREMONY (Mở nút chai -> Rút cuộn thư -> Mở thư ra đọc)
             ========================================================================= */
          <div className="flex flex-col items-center justify-center min-h-[460px] relative px-4 py-6 select-none">
            {/* Ambient Bioluminescent Glow Halos */}
            <div className="absolute w-72 h-72 rounded-full bg-cyan-500/15 blur-3xl pointer-events-none animate-pulse"></div>
            <div className="absolute w-56 h-56 rounded-full bg-amber-400/10 blur-2xl pointer-events-none"></div>

            {/* Stage Guidance Badge */}
            <div className="mb-6 z-10">
              <span className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-[#0d2645]/85 border border-primary/30 text-xs text-primary font-medium shadow-md backdrop-blur-md">
                {ceremonyStage === 'cork_ready' && (
                  <>
                    <span>🍾</span>
                    <span>Chai thư vừa vớt lên • Chạm để mở nút chai</span>
                  </>
                )}
                {ceremonyStage === 'cork_popping' && (
                  <>
                    <span className="material-symbols-outlined text-[15px] text-amber-300 animate-spin">sparkles</span>
                    <span className="text-amber-200">Đang bật nút bần...</span>
                  </>
                )}
                {ceremonyStage === 'scroll_extracting' && (
                  <>
                    <span className="material-symbols-outlined text-[15px] text-primary animate-bounce">vertical_align_top</span>
                    <span>Đang rút cuộn thư ra khỏi chai...</span>
                  </>
                )}
                {ceremonyStage === 'scroll_unrolling' && (
                  <>
                    <span className="material-symbols-outlined text-[15px] text-amber-300">auto_stories</span>
                    <span className="text-amber-200">Đang mở cuộn thư ra đọc...</span>
                  </>
                )}
              </span>
            </div>

            {/* Main Visual Center Stage (Height 290px) */}
            <div className="relative w-full max-w-sm h-72 flex items-center justify-center z-10">
              {/* Bottle with Cork & Scroll inside (Visible during cork_ready, cork_popping, scroll_extracting) */}
              {(ceremonyStage === 'cork_ready' || ceremonyStage === 'cork_popping' || ceremonyStage === 'scroll_extracting') && (
                <div
                  onClick={handlePopCork}
                  className={`relative cursor-pointer transition-all duration-700 ${
                    ceremonyStage === 'scroll_extracting'
                      ? 'opacity-0 translate-y-16 scale-90 pointer-events-none'
                      : 'animate-bottle-float-ceremony'
                  }`}
                  title="Chạm để mở nút chai"
                >
                  <svg
                    width="160"
                    height="260"
                    viewBox="0 0 160 260"
                    fill="none"
                    className="filter drop-shadow-[0_12px_28px_rgba(0,18,40,0.85)]"
                  >
                    <defs>
                      <linearGradient id="unbottle_glass" x1="20" y1="40" x2="140" y2="240" gradientUnits="userSpaceOnUse">
                        <stop offset="0%" stopColor="#67e8f9" stopOpacity="0.8" />
                        <stop offset="35%" stopColor="#0891b2" stopOpacity="0.85" />
                        <stop offset="70%" stopColor="#0e7490" stopOpacity="0.8" />
                        <stop offset="100%" stopColor="#a5f3fc" stopOpacity="0.85" />
                      </linearGradient>

                      <linearGradient id="unbottle_cork" x1="68" y1="20" x2="92" y2="44" gradientUnits="userSpaceOnUse">
                        <stop offset="0%" stopColor="#f5deb3" />
                        <stop offset="50%" stopColor="#d29960" />
                        <stop offset="100%" stopColor="#8b5025" />
                      </linearGradient>

                      <linearGradient id="unbottle_scroll" x1="60" y1="100" x2="100" y2="210" gradientUnits="userSpaceOnUse">
                        <stop offset="0%" stopColor="#fffdf8" />
                        <stop offset="50%" stopColor="#fef3c7" />
                        <stop offset="100%" stopColor="#fde68a" />
                      </linearGradient>
                    </defs>

                    {/* Sparkle burst when cork pops off */}
                    {ceremonyStage === 'cork_popping' && (
                      <g className="animate-cork-sparkle" style={{ transformOrigin: '80px 35px' }}>
                        <circle cx="80" cy="35" r="32" fill="#ffe082" fillOpacity="0.4" />
                        <circle cx="80" cy="35" r="16" fill="#a5f3fc" fillOpacity="0.7" />
                        <path d="M80 10 L80 60 M55 35 L105 35 M62 17 L98 53 M62 53 L98 17" stroke="#ffffff" strokeWidth="2.5" strokeLinecap="round" />
                        <circle cx="68" cy="18" r="3" fill="#ffe082" />
                        <circle cx="95" cy="22" r="2.5" fill="#67e8f9" />
                        <circle cx="62" cy="48" r="2" fill="#a5f3fc" />
                        <circle cx="98" cy="45" r="3" fill="#ffe082" />
                      </g>
                    )}

                    {/* Cork Stopper at top mouth */}
                    <g
                      className={ceremonyStage === 'cork_popping' ? 'animate-cork-pop' : ''}
                      style={{ transformOrigin: '80px 35px' }}
                    >
                      <path
                        d="M70 24 L90 24 C92 24, 93 25, 93 27 L91 46 C91 47, 90 48, 88 48 L72 48 C70 48, 69 47, 69 46 L67 27 C67 25, 68 24, 70 24 Z"
                        fill="url(#unbottle_cork)"
                        stroke="#5c2e0b"
                        strokeWidth="1.5"
                      />
                      <line x1="70" y1="30" x2="90" y2="30" stroke="#78350f" strokeWidth="1" strokeOpacity="0.5" />
                      <line x1="71" y1="36" x2="89" y2="36" stroke="#78350f" strokeWidth="1" strokeOpacity="0.5" />
                      <line x1="71" y1="42" x2="89" y2="42" stroke="#78350f" strokeWidth="1" strokeOpacity="0.5" />
                    </g>

                    {/* Glass Bottle Body & Lip */}
                    <rect x="64" y="44" width="32" height="6" rx="2" fill="url(#unbottle_glass)" stroke="#a5f3fc" strokeWidth="1.5" />
                    <path d="M68 50 L68 76 L92 76 L92 50 Z" fill="url(#unbottle_glass)" stroke="#a5f3fc" strokeWidth="1.5" />
                    <path
                      d="M68 76 C55 86, 32 108, 30 134 L30 220 C30 236, 42 246, 80 246 C118 246, 130 236, 130 220 L130 134 C128 108, 105 86, 92 76 Z"
                      fill="url(#unbottle_glass)"
                      stroke="#a5f3fc"
                      strokeWidth="2"
                    />

                    {/* Glass sheen highlights */}
                    <path
                      d="M38 138 C38 120, 52 102, 64 94 L66 97 C55 105, 42 122, 42 138 L42 216 C42 226, 48 234, 62 238 L60 241 C44 237, 38 227, 38 216 Z"
                      fill="#ffffff"
                      fillOpacity="0.45"
                    />
                    <line x1="122" y1="136" x2="122" y2="218" stroke="#ffffff" strokeWidth="1.5" strokeOpacity="0.3" strokeLinecap="round" />

                    {/* Rolled Scroll inside bottle (Visible before extraction) */}
                    {ceremonyStage !== 'scroll_extracting' && (
                      <g>
                        <rect x="58" y="112" width="44" height="106" rx="4" fill="url(#unbottle_scroll)" stroke="#b45309" strokeWidth="1.2" />
                        <rect x="56" y="158" width="48" height="10" rx="1.5" fill="#ef4444" stroke="#b91c1c" strokeWidth="0.8" />
                        <polygon points="80,163 87,174 80,170 73,174" fill="#dc2626" />
                        <line x1="64" y1="126" x2="96" y2="126" stroke="#78350f" strokeWidth="1.2" strokeOpacity="0.6" strokeLinecap="round" />
                        <line x1="64" y1="138" x2="92" y2="138" stroke="#78350f" strokeWidth="1.2" strokeOpacity="0.6" strokeLinecap="round" />
                        <line x1="64" y1="150" x2="88" y2="150" stroke="#78350f" strokeWidth="1.2" strokeOpacity="0.6" strokeLinecap="round" />
                        <line x1="64" y1="180" x2="94" y2="180" stroke="#78350f" strokeWidth="1.2" strokeOpacity="0.6" strokeLinecap="round" />
                        <line x1="64" y1="192" x2="90" y2="192" stroke="#78350f" strokeWidth="1.2" strokeOpacity="0.6" strokeLinecap="round" />
                        <line x1="64" y1="204" x2="86" y2="204" stroke="#78350f" strokeWidth="1.2" strokeOpacity="0.6" strokeLinecap="round" />
                      </g>
                    )}
                  </svg>
                </div>
              )}

              {/* Scroll Extracting Upwards (Visible in scroll_extracting) */}
              {ceremonyStage === 'scroll_extracting' && (
                <div className="absolute inset-0 flex items-center justify-center animate-scroll-extract pointer-events-none">
                  <div className="relative filter drop-shadow-[0_0_35px_rgba(253,230,138,0.85)]">
                    <svg width="70" height="170" viewBox="0 0 70 170" fill="none">
                      <defs>
                        <linearGradient id="extract_scroll_grad" x1="0" y1="0" x2="70" y2="170" gradientUnits="userSpaceOnUse">
                          <stop offset="0%" stopColor="#fffdfa" />
                          <stop offset="50%" stopColor="#fef3c7" />
                          <stop offset="100%" stopColor="#fde68a" />
                        </linearGradient>
                      </defs>
                      <rect x="8" y="10" width="54" height="150" rx="6" fill="url(#extract_scroll_grad)" stroke="#b45309" strokeWidth="1.6" />
                      <rect x="5" y="78" width="60" height="14" rx="2" fill="#ef4444" stroke="#b91c1c" strokeWidth="1.2" />
                      <polygon points="35,85 46,102 35,97 24,102" fill="#dc2626" />
                      <line x1="16" y1="28" x2="54" y2="28" stroke="#78350f" strokeWidth="1.5" strokeOpacity="0.7" strokeLinecap="round" />
                      <line x1="16" y1="44" x2="48" y2="44" stroke="#78350f" strokeWidth="1.5" strokeOpacity="0.7" strokeLinecap="round" />
                      <line x1="16" y1="60" x2="52" y2="60" stroke="#78350f" strokeWidth="1.5" strokeOpacity="0.7" strokeLinecap="round" />
                      <line x1="16" y1="108" x2="54" y2="108" stroke="#78350f" strokeWidth="1.5" strokeOpacity="0.7" strokeLinecap="round" />
                      <line x1="16" y1="124" x2="48" y2="124" stroke="#78350f" strokeWidth="1.5" strokeOpacity="0.7" strokeLinecap="round" />
                      <line x1="16" y1="140" x2="44" y2="140" stroke="#78350f" strokeWidth="1.5" strokeOpacity="0.7" strokeLinecap="round" />
                    </svg>
                  </div>
                </div>
              )}

              {/* Scroll Unrolling into Parchment (Visible in scroll_unrolling) */}
              {ceremonyStage === 'scroll_unrolling' && (
                <div
                  onClick={handleSkipToReading}
                  className="w-full max-w-sm rounded-2xl bg-gradient-to-b from-[#fefbf0] via-[#fbf3db] to-[#f4e4b8] text-[#332211] p-6 shadow-[0_20px_60px_rgba(0,0,0,0.6),0_0_40px_rgba(253,230,138,0.5)] border-2 border-[#d97706]/40 animate-scroll-unroll relative overflow-hidden cursor-pointer"
                >
                  <div className="absolute top-0 inset-x-0 h-3 bg-gradient-to-b from-[#e6c888] to-transparent opacity-70"></div>
                  <div className="absolute bottom-0 inset-x-0 h-3 bg-gradient-to-t from-[#c99a4e] to-transparent opacity-80"></div>

                  <div className="flex items-center justify-between opacity-70 mb-3 border-b border-[#b45309]/20 pb-2">
                    <span className="text-xs uppercase tracking-widest font-semibold text-[#78350f] flex items-center gap-1">
                      <span className="material-symbols-outlined text-[15px]">auto_stories</span>
                      Thư Trong Chai
                    </span>
                    <span className="text-xs font-medium text-[#78350f]">
                      {bottle.topic}
                    </span>
                  </div>

                  <div className="text-center py-4">
                    <p className="font-serif italic text-base leading-relaxed text-[#451a03] line-clamp-3">
                      “{bottle.text}”
                    </p>
                  </div>

                  <div className="mt-3 flex items-center justify-center gap-1.5 text-xs text-[#92400e] font-medium animate-pulse">
                    <span>Chạm vào để đọc toàn bộ lá thư</span>
                    <span className="material-symbols-outlined text-[14px]">arrow_forward</span>
                  </div>
                </div>
              )}
            </div>

            {/* Bottom Unbottling Action */}
            <div className="mt-8 z-10 flex flex-col items-center gap-3">
              {ceremonyStage === 'cork_ready' && (
                <>
                  <button
                    type="button"
                    onClick={handlePopCork}
                    className="px-7 py-3.5 rounded-full bg-gradient-to-r from-[#5fd1c6] via-[#38bdf8] to-[#67e8f9] text-[#002824] font-semibold text-base shadow-[0_0_30px_rgba(95,209,198,0.6)] hover:scale-105 active:scale-95 transition-all flex items-center gap-2.5 animate-bounce"
                  >
                    <span className="material-symbols-outlined text-[20px]">eject</span>
                    <span>Mở nút chai</span>
                  </button>
                  <p className="text-xs text-secondary/80 text-center">
                    Chạm vào chai hoặc bấm nút để mở lá thư bí mật
                  </p>
                </>
              )}

              {(ceremonyStage === 'cork_popping' || ceremonyStage === 'scroll_extracting' || ceremonyStage === 'scroll_unrolling') && (
                <div className="flex items-center gap-2 text-xs text-primary/80">
                  <span className="w-2 h-2 rounded-full bg-primary animate-ping"></span>
                  <span>Sóng biển đang thì thầm mở câu chuyện...</span>
                </div>
              )}
            </div>
          </div>
        ) : (
          /* =========================================================================
             FULL LETTER READING VIEW (When ceremony completes or user skips)
             ========================================================================= */
          <>
            {/* P1(b): Topic Filter Bar */}
            <div className="flex flex-col space-y-2">
              <div className="flex items-center justify-between text-xs text-secondary/80">
                <span className="flex items-center gap-1">
                  <span className="material-symbols-outlined text-[14px] text-primary">filter_alt</span>
                  Lọc theo chủ đề muốn đọc:
                </span>
                <span className="text-primary font-medium">{selectedTopic}</span>
              </div>

              <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar -mx-margin px-margin">
                {['Tất cả', ...TOPICS].map((t) => {
                  const active = selectedTopic === t;
                  return (
                    <button
                      key={t}
                      type="button"
                      onClick={() => {
                        setSelectedTopic(t);
                        fetchBottle(t, optInSensitive);
                      }}
                      className={`flex-shrink-0 px-3 py-1.5 rounded-full text-xs transition-all ${
                        active
                          ? 'bg-primary/20 text-secondary-fixed shadow-[0_0_10px_rgba(95,209,198,0.25)] font-semibold'
                          : 'bg-surface-container-high/60 text-secondary hover:bg-surface-container-highest'
                      }`}
                    >
                      {t}
                    </button>
                  );
                })}
              </div>

              {/* Tier 2: Sẵn sàng đọc chai nặng toggle */}
              <div className="pt-1 flex items-center justify-between px-1">
                <label className="flex items-center gap-2 cursor-pointer group">
                  <input
                    type="checkbox"
                    checked={optInSensitive}
                    onChange={(e) => {
                      const val = e.target.checked;
                      setOptInSensitive(val);
                      fetchBottle(selectedTopic, val);
                    }}
                    className="w-4 h-4 rounded border-outline bg-surface-container accent-primary cursor-pointer"
                  />
                  <span className="font-label-sm text-label-sm text-on-surface-variant group-hover:text-on-surface transition-colors flex items-center gap-1">
                    <span className="material-symbols-outlined text-[14px] text-secondary-fixed">
                      psychology
                    </span>
                    Sẵn sàng đọc chai nặng (tâm trạng sâu, bế tắc)
                  </span>
                </label>
              </div>
            </div>

            {/* Ambient audio & drift header */}
            <div className="flex items-center justify-between px-space-xs py-space-xs rounded-xl bg-surface-container-low/70 backdrop-blur-md shadow-sm">
              <div className="flex items-center space-x-2">
                <span className="relative flex h-2.5 w-2.5 ml-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-primary"></span>
                </span>
                <span className="font-label-sm text-label-sm text-primary-fixed tracking-wide">
                  Sóng vỗ êm đềm • Âm thanh biển đêm
                </span>
              </div>
              <div className="flex items-center space-x-1 px-2.5 py-1 rounded-full bg-surface-container-high text-secondary-fixed shadow-sm">
                <span className="material-symbols-outlined text-[15px] text-primary">hourglass_bottom</span>
                <span className="font-label-md text-label-md font-semibold tracking-wider">
                  {timerFormatted}
                </span>
              </div>
            </div>

            {/* Header Provenance */}
            <div className="flex flex-col space-y-2 pt-1">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <div className="w-8 h-8 rounded-full bg-surface-container-highest flex items-center justify-center text-secondary-fixed shadow-inner">
                    <span className="material-symbols-outlined text-[18px]">mark_email_unread</span>
                  </div>
                  <div className="flex flex-col">
                    <span className="font-headline-sm text-headline-sm text-secondary-fixed leading-none">
                      {bottle.nickname ? `Thư từ ${bottle.nickname}` : 'Một người lạ viết'}
                    </span>
                    <span className="font-body-sm text-body-sm text-on-surface-variant/80 mt-0.5">
                      {bottle.nickname ? 'Gửi gắm qua đại dương • Đêm nay' : 'Trôi dạt từ vùng biển xa xôi • Đêm nay'}
                    </span>
                  </div>
                </div>

                {/* Right controls: Replay Unboxing + Topic badge */}
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      clearAllTimers();
                      setCeremonyStage('cork_ready');
                    }}
                    title="Xem lại hoạt ảnh mở chai"
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-surface-container-high hover:bg-surface-bright text-xs text-primary transition-all active:scale-95"
                  >
                    <span className="material-symbols-outlined text-[14px]">replay</span>
                    <span>Mở lại chai</span>
                  </button>

                  <span className="px-3 py-1 rounded-full bg-surface-container-highest text-primary font-label-md text-label-md flex items-center space-x-1">
                    <span className="material-symbols-outlined text-[14px]">nightlight</span>
                    <span>{bottle.topic}</span>
                  </span>
                </div>
              </div>
            </div>

            {/* Central Opened Letter Card (Desktop slight tilt -1.6deg, mobile 0deg) */}
            <div className="relative w-full rounded-2xl bg-[#081b33]/90 border border-cyan-400/20 backdrop-blur-xl p-space-lg shadow-[0_20px_50px_rgba(0,0,0,0.6)] overflow-hidden sm:-rotate-[1.6deg] rotate-0 transition-transform duration-300">
              <div className="relative z-10 flex flex-col space-y-4">
                <div className="flex justify-between items-center opacity-60">
                  <span className="material-symbols-outlined text-primary text-[28px]">
                    format_quote
                  </span>
                  <span className="font-label-sm text-label-sm text-on-surface-variant tracking-widest uppercase">
                    Tâm trạng: {bottle.mood}
                  </span>
                </div>

                {bottle.isSensitive && (
                  <div className="p-3 rounded-xl bg-surface-container border border-secondary-fixed/30 flex items-start gap-2.5 text-on-surface">
                    <span className="material-symbols-outlined text-secondary-fixed text-[18px] shrink-0 mt-0.5">
                      spa
                    </span>
                    <span className="font-label-sm text-label-sm text-secondary-fixed leading-relaxed">
                      Lá thư tâm trạng sâu – Cảm ơn bạn đã sẵn lòng mở rộng trái tim để lắng nghe một tâm sự nhiều trăn trở.
                    </span>
                  </div>
                )}

                <p className="font-body-lg text-body-lg text-secondary-fixed font-normal leading-relaxed text-justify selection:bg-primary-container selection:text-on-primary whitespace-pre-wrap">
                  “{bottle.text}”
                </p>

                {/* Journey Chain Progress (P4) */}
                {(bottle.allowFar || bottle.mode === 'journey') && (
                  <div className="mt-2 p-3 rounded-xl bg-surface-container/60 border border-primary/20 flex flex-col space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-label-sm text-primary flex items-center gap-1.5 font-medium">
                        <span className="material-symbols-outlined text-[15px]">explore</span>
                        Hải trình: Đã qua {bottle.hopsCount || bottle.replies?.length || 0}/5 chặng
                      </span>
                      <span className="text-secondary/70 font-mono text-[11px]">
                        {bottle.distanceNauticalMiles || 3} hải lý
                      </span>
                    </div>

                    {/* Past empathetic replies in chain */}
                    {bottle.replies && bottle.replies.length > 0 && (
                      <div className="space-y-2 pt-1 border-t border-surface-container/50">
                        <span className="text-[11px] font-medium text-secondary-fixed/90">
                          Những lời hồi đáp từ người qua biển trước:
                        </span>
                        <div className="space-y-1.5 max-h-44 overflow-y-auto pr-1">
                          {bottle.replies.map((rep, idx) => (
                            <div
                              key={rep.id || idx}
                              className="p-2 rounded-lg bg-surface-container-low/90 text-xs text-on-surface leading-relaxed flex flex-col gap-0.5"
                            >
                              <div className="flex items-center justify-between text-[10px] text-on-surface-variant">
                                <span className="text-primary font-medium flex items-center gap-1">
                                  <span>{['🌊', '🐚', '⭐', '🏮', '⛵'][idx % 5]}</span>
                                  <span>Người thứ {idx + 1}</span>
                                </span>
                                <span>{new Date(rep.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                              </div>
                              <p className="italic text-secondary-fixed font-normal pl-4">“{rep.text}”</p>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}

                <div className="pt-3 flex items-center justify-between border-t border-surface-container/60">
                  <div className="flex items-center space-x-2">
                    <div className="w-7 h-7 rounded-full bg-surface-container-highest flex items-center justify-center text-primary">
                      <span className="material-symbols-outlined text-[16px]">fingerprint</span>
                    </div>
                    <span className="font-label-sm text-label-sm text-on-surface-variant italic">
                      Ẩn danh tuyệt đối
                    </span>
                  </div>

                  {/* Share Card Trigger (P1(c)) */}
                  {(bottle.allowShare || bottle.authorDevice === deviceId) && (
                    <button
                      type="button"
                      onClick={() => onOpenShareCard(bottle)}
                      className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary/15 hover:bg-primary/25 text-primary text-xs font-semibold transition-colors"
                    >
                      <span className="material-symbols-outlined text-[16px]">share</span>
                      <span>Tạo thẻ chia sẻ</span>
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Action Badges Row */}
            <div className="flex flex-col space-y-3">
              <div className="grid grid-cols-4 gap-2">
                {/* 1. Thả tim */}
                <button
                  type="button"
                  onClick={handleHeart}
                  className={`flex flex-col items-center justify-center py-2.5 px-1 rounded-xl bg-surface-container-high hover:bg-surface-bright active:scale-95 transition-all text-on-surface group ${
                    isHearted ? 'text-primary ring-1 ring-primary/40' : ''
                  }`}
                >
                  <span
                    className={`material-symbols-outlined text-[22px] transition-transform group-hover:scale-110 ${
                      isHearted ? 'text-primary' : 'text-error'
                    }`}
                  >
                    favorite
                  </span>
                  <span className="font-label-sm text-label-sm mt-1 text-secondary-fixed">
                    {heartCount}
                  </span>
                  <span className="font-label-sm text-[10px] text-on-surface-variant">
                    {isHearted ? 'Đã tim' : 'Thả tim'}
                  </span>
                </button>

                {/* 2. Lưu thư */}
                <button
                  type="button"
                  onClick={() => setIsBookmarked(!isBookmarked)}
                  className={`flex flex-col items-center justify-center py-2.5 px-1 rounded-xl bg-surface-container-high hover:bg-surface-bright active:scale-95 transition-all text-on-surface group ${
                    isBookmarked ? 'text-primary ring-1 ring-primary/40' : ''
                  }`}
                >
                  <span className="material-symbols-outlined text-[22px] text-secondary group-hover:scale-110 transition-transform">
                    {isBookmarked ? 'bookmark_added' : 'bookmark'}
                  </span>
                  <span className="font-label-sm text-label-sm mt-1 text-secondary-fixed">
                    {isBookmarked ? 'Đã lưu' : 'Lưu giữ'}
                  </span>
                  <span className="font-label-sm text-[10px] text-on-surface-variant">
                    Vào rương
                  </span>
                </button>

                {/* 3. Thêm lời nhắn */}
                <button
                  type="button"
                  onClick={() => setIsReplying(true)}
                  className="flex flex-col items-center justify-center py-2.5 px-1 rounded-xl bg-surface-container-highest hover:bg-surface-bright active:scale-95 transition-all text-primary shadow-sm group"
                >
                  <span className="material-symbols-outlined text-[22px] group-hover:scale-110 transition-transform">
                    forum
                  </span>
                  <span className="font-label-sm text-label-sm mt-1 text-primary-fixed">
                    Hồi âm
                  </span>
                  <span className="font-label-sm text-[10px] text-primary">
                    Sẵn sàng
                  </span>
                </button>

                {/* 4. Thả lại biển */}
                <button
                  type="button"
                  onClick={() => fetchBottle(selectedTopic)}
                  className="flex flex-col items-center justify-center py-2.5 px-1 rounded-xl bg-surface-container-high hover:bg-surface-bright active:scale-95 transition-all text-on-surface group"
                >
                  <span className="material-symbols-outlined text-[22px] text-tertiary group-hover:scale-110 transition-transform">
                    tsunami
                  </span>
                  <span className="font-label-sm text-label-sm mt-1 text-secondary-fixed">
                    Thả biển
                  </span>
                  <span className="font-label-sm text-[10px] text-on-surface-variant">
                    Vớt chai khác
                  </span>
                </button>
              </div>

              {/* Báo cáo vi phạm */}
              <div className="flex justify-center items-center pt-1">
                <button
                  type="button"
                  onClick={() => onOpenReport(bottle.id)}
                  className="flex items-center space-x-1 text-on-surface-variant/70 hover:text-error transition-colors py-1 px-3 text-xs"
                >
                  <span className="material-symbols-outlined text-[15px]">flag</span>
                  <span className="underline underline-offset-4 decoration-outline-variant">
                    Báo cáo nội dung không phù hợp
                  </span>
                </button>
              </div>
            </div>

            {/* Response Console */}
            {isReplying && (
              <div className="w-full rounded-xl bg-surface-container-high/95 backdrop-blur-2xl p-space-md shadow-2xl flex flex-col space-y-3">
                <div className="w-10 h-1 rounded-full bg-outline-variant/60 mx-auto"></div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <span className="material-symbols-outlined text-primary text-[20px]">
                      volunteer_activism
                    </span>
                    <h3 className="font-headline-sm text-headline-sm text-secondary-fixed">
                      Gửi lời nhắn vỗ về
                    </h3>
                  </div>
                  <span className="px-2 py-0.5 rounded-full bg-surface-container text-primary font-label-sm text-label-sm">
                    Tối đa 140 ký tự
                  </span>
                </div>

                {/* Prompt chips */}
                <div className="flex flex-wrap gap-1.5 pt-0.5">
                  {comfortPrompts.map((p) => (
                    <button
                      key={p}
                      type="button"
                      onClick={() => setReplyText(p + ' ')}
                      className="px-3 py-1.5 rounded-full bg-surface-container text-secondary font-label-md text-label-md hover:bg-surface-bright active:scale-95 transition-all text-left text-xs"
                    >
                      {p}
                    </button>
                  ))}
                </div>

                {/* Composer */}
                <div className="relative w-full rounded-xl bg-surface-container-lowest p-3 shadow-inner">
                  <textarea
                    value={replyText}
                    onChange={(e) => setReplyText(e.target.value)}
                    maxLength={140}
                    rows={3}
                    placeholder="Gửi gắm vài lời ủi an dịu dàng... (Tối đa 140 ký tự)"
                    className="w-full bg-transparent text-secondary-fixed font-body-md text-body-md placeholder:text-on-surface-variant/40 focus:outline-none resize-none leading-relaxed"
                  />
                  <div className="flex justify-between items-center pt-1">
                    {replyError ? (
                      <span className="font-label-sm text-xs text-error">{replyError}</span>
                    ) : <span />}
                    <span className="font-label-sm text-label-sm text-on-surface-variant/70">
                      {replyText.length} / 140
                    </span>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-1">
                  <span className="font-label-sm text-label-sm text-on-surface-variant flex items-center gap-1">
                    <span className="material-symbols-outlined text-[14px] text-primary">lock</span>
                    Ẩn danh hoàn toàn
                  </span>
                  <button
                    type="button"
                    disabled={isSubmittingReply || !replyText.trim()}
                    onClick={handleSendReply}
                    className="flex items-center space-x-1.5 px-4 py-2 rounded-full bg-primary-container text-on-primary font-label-md text-label-md font-semibold active:scale-95 transition-transform disabled:opacity-50"
                  >
                    <span>{isSubmittingReply ? 'Đang gửi...' : replySent ? 'Đã gửi đi ✓' : 'Gửi lời nhắn'}</span>
                    <span className="material-symbols-outlined text-[16px]">send</span>
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};
