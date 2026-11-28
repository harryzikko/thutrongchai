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
    const now = ctx.currentTime;

    // 1. Resonant low cork "thump"
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(460, now);
    osc.frequency.exponentialRampToValueAtTime(80, now + 0.09);
    gain.gain.setValueAtTime(0.42, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.1);

    // 2. High sparkle chime
    const sparkleOsc = ctx.createOscillator();
    const sparkleGain = ctx.createGain();
    sparkleOsc.type = 'triangle';
    sparkleOsc.frequency.setValueAtTime(880, now + 0.04);
    sparkleOsc.frequency.exponentialRampToValueAtTime(1760, now + 0.22);
    sparkleGain.gain.setValueAtTime(0.08, now + 0.04);
    sparkleGain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
    sparkleOsc.connect(sparkleGain);
    sparkleGain.connect(ctx.destination);
    sparkleOsc.start(now + 0.04);
    sparkleOsc.stop(now + 0.26);

    // Subtle haptic feedback on supported mobile devices
    if (typeof navigator !== 'undefined' && navigator.vibrate) {
      navigator.vibrate([25, 30, 45]);
    }
  } catch {
    // Graceful fallback
  }
}

function playParchmentRustle() {
  if (typeof window === 'undefined') return;
  try {
    const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioContextClass) return;
    const ctx = new AudioContextClass();
    const now = ctx.currentTime;

    // Filtered noise for paper rustle
    const bufferSize = ctx.sampleRate * 0.25;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1200, now);
    filter.Q.setValueAtTime(1.5, now);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.06, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);

    noise.start(now);
    noise.stop(now + 0.25);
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

    // 1. Cork pops off with physics arc & recoil -> extract scroll
    const t1 = setTimeout(() => {
      setCeremonyStage('scroll_extracting');
    }, 850);

    // 2. Scroll glides up -> unroll parchment with sound
    const t2 = setTimeout(() => {
      playParchmentRustle();
      setCeremonyStage('scroll_unrolling');
    }, 2050);

    // 3. Parchment fully unrolled -> smoothly open letter reading view
    const t3 = setTimeout(() => {
      setCeremonyStage('reading');
    }, 3350);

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

            {/* Main Visual Center Stage (Height 310px) */}
            <div className="relative w-full max-w-sm h-80 flex items-center justify-center z-10 overflow-visible">
              {/* Bottle with Cork & Scroll inside */}
              {(ceremonyStage === 'cork_ready' || ceremonyStage === 'cork_popping' || ceremonyStage === 'scroll_extracting') && (
                <div
                  onClick={handlePopCork}
                  className={`relative cursor-pointer transition-all duration-1000 ${
                    ceremonyStage === 'cork_popping'
                      ? 'animate-bottle-recoil'
                      : ceremonyStage === 'scroll_extracting'
                      ? 'opacity-25 translate-y-16 scale-90 pointer-events-none'
                      : 'animate-bottle-float-ceremony hover:scale-105 active:scale-95'
                  }`}
                  title="Chạm để mở nút chai"
                >
                  <svg
                    width="170"
                    height="270"
                    viewBox="0 0 170 270"
                    fill="none"
                    className="filter drop-shadow-[0_16px_36px_rgba(0,18,40,0.9)] overflow-visible"
                  >
                    <defs>
                      <linearGradient id="unbottle_glass" x1="25" y1="40" x2="145" y2="245" gradientUnits="userSpaceOnUse">
                        <stop offset="0%" stopColor="#67e8f9" stopOpacity="0.85" />
                        <stop offset="35%" stopColor="#0891b2" stopOpacity="0.88" />
                        <stop offset="70%" stopColor="#0e7490" stopOpacity="0.85" />
                        <stop offset="100%" stopColor="#a5f3fc" stopOpacity="0.9" />
                      </linearGradient>

                      <linearGradient id="unbottle_cork" x1="72" y1="18" x2="98" y2="44" gradientUnits="userSpaceOnUse">
                        <stop offset="0%" stopColor="#fef3c7" />
                        <stop offset="40%" stopColor="#d97706" />
                        <stop offset="100%" stopColor="#78350f" />
                      </linearGradient>

                      <linearGradient id="unbottle_scroll" x1="64" y1="100" x2="106" y2="215" gradientUnits="userSpaceOnUse">
                        <stop offset="0%" stopColor="#fffdf8" />
                        <stop offset="45%" stopColor="#fef3c7" />
                        <stop offset="100%" stopColor="#fde68a" />
                      </linearGradient>

                      <filter id="corkGlow" x="-30%" y="-30%" width="160%" height="160%">
                        <feDropShadow dx="0" dy="0" stdDeviation="6" floodColor="#fde68a" floodOpacity="0.8" />
                      </filter>
                    </defs>

                    {/* Cork popping physics: smoke vapor ring */}
                    {ceremonyStage === 'cork_popping' && (
                      <ellipse
                        cx="85"
                        cy="32"
                        rx="24"
                        ry="10"
                        fill="none"
                        stroke="#a5f3fc"
                        strokeWidth="2.5"
                        className="animate-cork-mist pointer-events-none"
                      />
                    )}

                    {/* Radiant Particle & Star Sparkles */}
                    {ceremonyStage === 'cork_popping' && (
                      <g className="animate-cork-sparkle pointer-events-none" style={{ transformOrigin: '85px 32px' }}>
                        <circle cx="85" cy="32" r="36" fill="#fef08a" fillOpacity="0.35" />
                        <circle cx="85" cy="32" r="18" fill="#67e8f9" fillOpacity="0.6" />
                        <path d="M85 6 L85 58 M59 32 L111 32 M67 14 L103 50 M67 50 L103 14" stroke="#ffffff" strokeWidth="2.5" strokeLinecap="round" />
                        <circle cx="71" cy="14" r="3.5" fill="#fde047" />
                        <circle cx="102" cy="18" r="3" fill="#67e8f9" />
                        <circle cx="64" cy="46" r="2.5" fill="#a5f3fc" />
                        <circle cx="105" cy="44" r="3.5" fill="#fef08a" />
                        <circle cx="85" cy="5" r="2.8" fill="#ffffff" />
                      </g>
                    )}

                    {/* Cork Stopper at bottle mouth */}
                    <g
                      className={ceremonyStage === 'cork_popping' ? 'animate-cork-pop' : ''}
                      style={{ transformOrigin: '85px 32px' }}
                    >
                      <path
                        d="M74 20 L96 20 C98 20, 100 22, 99 25 L97 44 C97 46, 95 48, 93 48 L77 48 C75 48, 73 46, 73 44 L71 25 C70 22, 72 20, 74 20 Z"
                        fill="url(#unbottle_cork)"
                        stroke="#5c2e0b"
                        strokeWidth="1.6"
                        filter="url(#corkGlow)"
                      />
                      <line x1="74" y1="27" x2="96" y2="27" stroke="#78350f" strokeWidth="1" strokeOpacity="0.5" />
                      <line x1="75" y1="33" x2="95" y2="33" stroke="#78350f" strokeWidth="1" strokeOpacity="0.5" />
                      <line x1="76" y1="39" x2="94" y2="39" stroke="#78350f" strokeWidth="1" strokeOpacity="0.5" />
                    </g>

                    {/* Glass Bottle Lip & Neck */}
                    <rect x="68" y="44" width="34" height="6" rx="2" fill="url(#unbottle_glass)" stroke="#a5f3fc" strokeWidth="1.6" />
                    <path d="M72 50 L72 78 L98 78 L98 50 Z" fill="url(#unbottle_glass)" stroke="#a5f3fc" strokeWidth="1.6" />

                    {/* Bottle Shoulders & Curvaceous Body */}
                    <path
                      d="M72 78 C58 88, 34 112, 32 140 L32 228 C32 245, 46 256, 85 256 C124 256, 138 245, 138 228 L138 140 C136 112, 112 88, 98 78 Z"
                      fill="url(#unbottle_glass)"
                      stroke="#a5f3fc"
                      strokeWidth="2.2"
                    />

                    {/* Luminous Glass Sheen Refraction */}
                    <path
                      d="M40 144 C40 124, 55 106, 68 96 L70 99 C58 108, 45 126, 45 144 L45 224 C45 235, 52 244, 67 248 L65 251 C48 247, 40 236, 40 224 Z"
                      fill="#ffffff"
                      fillOpacity="0.5"
                    />
                    <line x1="130" y1="140" x2="130" y2="226" stroke="#ffffff" strokeWidth="1.8" strokeOpacity="0.35" strokeLinecap="round" />

                    {/* Rolled Scroll inside bottle (Visible before extraction) */}
                    {ceremonyStage !== 'scroll_extracting' && (
                      <g>
                        <rect x="62" y="118" width="46" height="110" rx="4" fill="url(#unbottle_scroll)" stroke="#b45309" strokeWidth="1.4" />
                        <rect x="60" y="165" width="50" height="11" rx="2" fill="#dc2626" stroke="#991b1b" strokeWidth="1" />
                        <polygon points="85,170 93,182 85,177 77,182" fill="#b91c1c" />
                        <line x1="68" y1="132" x2="102" y2="132" stroke="#78350f" strokeWidth="1.2" strokeOpacity="0.6" strokeLinecap="round" />
                        <line x1="68" y1="145" x2="98" y2="145" stroke="#78350f" strokeWidth="1.2" strokeOpacity="0.6" strokeLinecap="round" />
                        <line x1="68" y1="158" x2="92" y2="158" stroke="#78350f" strokeWidth="1.2" strokeOpacity="0.6" strokeLinecap="round" />
                        <line x1="68" y1="188" x2="100" y2="188" stroke="#78350f" strokeWidth="1.2" strokeOpacity="0.6" strokeLinecap="round" />
                        <line x1="68" y1="201" x2="96" y2="201" stroke="#78350f" strokeWidth="1.2" strokeOpacity="0.6" strokeLinecap="round" />
                        <line x1="68" y1="214" x2="90" y2="214" stroke="#78350f" strokeWidth="1.2" strokeOpacity="0.6" strokeLinecap="round" />
                      </g>
                    )}
                  </svg>
                </div>
              )}

              {/* Scroll Rising Directly Out of Bottle Neck */}
              {ceremonyStage === 'scroll_extracting' && (
                <div className="absolute inset-0 flex items-center justify-center animate-scroll-extract pointer-events-none">
                  <div className="relative filter drop-shadow-[0_0_40px_rgba(253,230,138,0.95)]">
                    <svg width="84" height="190" viewBox="0 0 84 190" fill="none">
                      <defs>
                        <linearGradient id="extract_scroll_grad" x1="0" y1="0" x2="84" y2="190" gradientUnits="userSpaceOnUse">
                          <stop offset="0%" stopColor="#fffdfa" />
                          <stop offset="45%" stopColor="#fef3c7" />
                          <stop offset="100%" stopColor="#fde68a" />
                        </linearGradient>
                      </defs>
                      <rect x="10" y="10" width="64" height="170" rx="7" fill="url(#extract_scroll_grad)" stroke="#b45309" strokeWidth="1.8" />
                      {/* Red Ribbon & Golden Wax Seal */}
                      <rect x="7" y="88" width="70" height="15" rx="2" fill="#dc2626" stroke="#991b1b" strokeWidth="1.2" />
                      <circle cx="42" cy="95.5" r="9" fill="#b91c1c" stroke="#fef08a" strokeWidth="1.2" />
                      <polygon points="42,91 44,94 48,94.5 45,97.5 46,101 42,99 38,101 39,97.5 36,94.5 40,94" fill="#fef08a" />
                      {/* Vintage Letter Text Markings */}
                      <line x1="20" y1="30" x2="64" y2="30" stroke="#78350f" strokeWidth="1.5" strokeOpacity="0.75" strokeLinecap="round" />
                      <line x1="20" y1="48" x2="56" y2="48" stroke="#78350f" strokeWidth="1.5" strokeOpacity="0.75" strokeLinecap="round" />
                      <line x1="20" y1="66" x2="60" y2="66" stroke="#78350f" strokeWidth="1.5" strokeOpacity="0.75" strokeLinecap="round" />
                      <line x1="20" y1="122" x2="64" y2="122" stroke="#78350f" strokeWidth="1.5" strokeOpacity="0.75" strokeLinecap="round" />
                      <line x1="20" y1="140" x2="54" y2="140" stroke="#78350f" strokeWidth="1.5" strokeOpacity="0.75" strokeLinecap="round" />
                      <line x1="20" y1="158" x2="48" y2="158" stroke="#78350f" strokeWidth="1.5" strokeOpacity="0.75" strokeLinecap="round" />
                    </svg>
                  </div>
                </div>
              )}

              {/* Realistic Parchment Scroll Unrolling with 3D Perspective & Scroll Rods */}
              {ceremonyStage === 'scroll_unrolling' && (
                <div
                  onClick={handleSkipToReading}
                  className="w-full max-w-sm relative cursor-pointer filter drop-shadow-[0_24px_64px_rgba(0,0,0,0.85)] animate-scroll-unroll"
                >
                  {/* Top Antique Wooden Rod */}
                  <div className="w-[104%] -ml-[2%] h-4 rounded-full bg-gradient-to-r from-[#451a03] via-[#b45309] to-[#451a03] shadow-md border-y border-[#78350f] flex items-center justify-between px-2 relative z-20">
                    <span className="w-2 h-2 rounded-full bg-[#fde047] shadow-[0_0_6px_#fde047]"></span>
                    <span className="w-2 h-2 rounded-full bg-[#fde047] shadow-[0_0_6px_#fde047]"></span>
                  </div>

                  {/* Parchment Body Canvas */}
                  <div className="relative rounded-sm bg-gradient-to-b from-[#fefbf0] via-[#fbf3db] to-[#f4e4b8] text-[#332211] px-6 py-5 border-x-2 border-[#d97706]/40 shadow-inner overflow-hidden">
                    {/* Antique Deckled Edge & Paper Shadow Overlay */}
                    <div className="absolute top-0 inset-x-0 h-4 bg-gradient-to-b from-[#b45309]/25 to-transparent pointer-events-none"></div>
                    <div className="absolute bottom-0 inset-x-0 h-4 bg-gradient-to-t from-[#b45309]/30 to-transparent pointer-events-none"></div>

                    {/* Wax Seal Snapping Sparkle */}
                    <div className="absolute top-3 right-4 pointer-events-none animate-seal-break">
                      <div className="w-6 h-6 rounded-full bg-[#b91c1c] border border-[#fef08a] shadow-[0_0_12px_#f59e0b] flex items-center justify-center text-[10px] text-[#fef08a] font-serif">
                        ✦
                      </div>
                    </div>

                    <div className="flex items-center justify-between opacity-75 mb-3 border-b border-[#b45309]/20 pb-2">
                      <span className="text-xs uppercase tracking-widest font-semibold text-[#78350f] flex items-center gap-1.5">
                        <span className="material-symbols-outlined text-[16px] text-amber-700">auto_stories</span>
                        Thư Trong Chai
                      </span>
                      <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-[#b45309]/15 text-[#78350f]">
                        #{bottle.topic}
                      </span>
                    </div>

                    <div className="text-center py-3">
                      <p className="font-serif italic text-base leading-relaxed text-[#451a03] line-clamp-3">
                        “{bottle.text}”
                      </p>
                    </div>

                    <div className="mt-2 flex items-center justify-center gap-1.5 text-xs text-[#92400e] font-semibold animate-pulse">
                      <span>Đang mở toàn bộ lá thư...</span>
                      <span className="material-symbols-outlined text-[15px]">arrow_forward</span>
                    </div>
                  </div>

                  {/* Bottom Antique Wooden Rod */}
                  <div className="w-[104%] -ml-[2%] h-4 rounded-full bg-gradient-to-r from-[#451a03] via-[#b45309] to-[#451a03] shadow-lg border-y border-[#78350f] flex items-center justify-between px-2 relative z-20">
                    <span className="w-2 h-2 rounded-full bg-[#fde047] shadow-[0_0_6px_#fde047]"></span>
                    <span className="w-2 h-2 rounded-full bg-[#fde047] shadow-[0_0_6px_#fde047]"></span>
                  </div>
                </div>
              )}
            </div>

            {/* Bottom Unbottling Action */}
            <div className="mt-6 z-10 flex flex-col items-center gap-3">
              {ceremonyStage === 'cork_ready' && (
                <>
                  <button
                    type="button"
                    onClick={handlePopCork}
                    className="px-8 py-3.5 rounded-full bg-gradient-to-r from-[#5fd1c6] via-[#38bdf8] to-[#67e8f9] text-[#002824] font-semibold text-base shadow-[0_0_30px_rgba(95,209,198,0.7)] hover:scale-105 active:scale-95 transition-all flex items-center gap-2.5 animate-bounce"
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
                <div className="flex items-center gap-2 text-xs text-primary/90 font-medium">
                  <span className="w-2.5 h-2.5 rounded-full bg-primary animate-ping"></span>
                  <span>
                    {ceremonyStage === 'cork_popping'
                      ? 'Nút bần vừa bật mở...'
                      : ceremonyStage === 'scroll_extracting'
                      ? 'Cuộn thư đang vươn lên đón gió biển...'
                      : 'Đang trải cuộn giấy cổ kính...'}
                  </span>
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
