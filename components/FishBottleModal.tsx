'use client';

import React, { useState, useEffect, useRef } from 'react';
import { Bottle, TopicType, BottleReply } from '@/lib/types';
import { TOPICS, COMFORT_REPLY_TEMPLATES } from '@/lib/constants';

function playCorkPopSound() {
  if (typeof window === 'undefined') return;
  try {
    const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioContextClass) return;
    const ctx = new AudioContextClass();
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(460, now);
    osc.frequency.exponentialRampToValueAtTime(80, now + 0.09);
    gain.gain.setValueAtTime(0.35, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.1);

    if (typeof navigator !== 'undefined' && navigator.vibrate) {
      navigator.vibrate([20, 30]);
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

    const bufferSize = ctx.sampleRate * 0.2;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1400, now);
    filter.Q.setValueAtTime(1.8, now);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.05, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);

    noise.start(now);
    noise.stop(now + 0.2);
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
  const [isLeaving, setIsLeaving] = useState(false);
  const [floatingHearts, setFloatingHearts] = useState<{ id: number; x: string; dx: string }[]>([]);

  const fetchBottle = async (topic?: string, allowSensitive: boolean = optInSensitive) => {
    setIsLoading(true);
    setErrorMsg(null);
    setReplySent(false);
    setReplyText('');
    setIsHearted(false);
    setIsLeaving(false);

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
        playCorkPopSound();
        playParchmentRustle();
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
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          handleThrowBack();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [isOpen, bottle]);

  const handleThrowBack = () => {
    if (isLeaving) return;
    setIsLeaving(true);
    setTimeout(() => {
      setIsLeaving(false);
      onClose();
    }, 600);
  };

  const handleHeart = async () => {
    if (isHearted || !bottle) return;
    setIsHearted(true);
    setHeartCount((c) => c + 1);

    // Spawn 2-3 floating hearts
    const newHearts = Array.from({ length: 3 }, (_, i) => ({
      id: Date.now() + i,
      x: `${40 + Math.random() * 20}%`,
      dx: `${(Math.random() - 0.5) * 60}px`
    }));
    setFloatingHearts((prev) => [...prev, ...newHearts]);
    setTimeout(() => {
      setFloatingHearts((prev) => prev.filter((h) => !newHearts.some((nh) => nh.id === h.id)));
    }, 1500);

    try {
      await fetch('/api/bottles', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'heart', bottleId: bottle.id, deviceId })
      });
    } catch (e) {
      console.warn('Heart failed:', e);
    }
  };

  const handleSendReply = async () => {
    if (!replyText.trim() || !bottle || isSubmittingReply) return;
    setIsSubmittingReply(true);
    setReplyError(null);

    try {
      const res = await fetch('/api/bottles', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'reply',
          bottleId: bottle.id,
          deviceId,
          text: replyText.trim()
        })
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Không thể gửi phản hồi lúc này');
      }

      setReplySent(true);
      if (data.reply) {
        setBottle((prev) => (prev ? { ...prev, replies: [...(prev.replies || []), data.reply] } : prev));
      }
      setTimeout(() => {
        setIsReplying(false);
        setReplySent(false);
        setReplyText('');
      }, 1500);
    } catch (e: any) {
      setReplyError(e.message || 'Lỗi gửi tin nhắn');
    } finally {
      setIsSubmittingReply(false);
    }
  };

  if (!isOpen) return null;

  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;
  const timerDisplay = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;

  const comfortPrompts = [
    'Bạn đã làm rất tốt hôm nay rồi.',
    'Biển lớn sẽ ôm lấy nỗi niềm của bạn.',
    'Mọi giông bão rồi sẽ tan, bình yên sẽ đến.'
  ];

  return (
    <div className="card-stage" style={{ zIndex: 1000 }}>
      {/* Dim Backdrop that closes on outside tap */}
      <div
        onClick={handleThrowBack}
        className="fixed inset-0 bg-[#030818]/70 backdrop-blur-sm pointer-events-auto transition-opacity"
        style={{ zIndex: -1 }}
      />

      {/* Floating Hearts Container */}
      {floatingHearts.map((h) => (
        <span
          key={h.id}
          className="fh"
          style={{ '--x': h.x, '--dx': h.dx } as any}
        >
          ❤️
        </span>
      ))}

      {isLoading ? (
        <div className="rounded-2xl bg-[#0a1f44]/95 border border-[#8fe3f0]/30 p-8 flex flex-col items-center justify-center space-y-3 min-h-[260px] text-center shadow-2xl">
          <span className="material-symbols-outlined text-[#8fe3f0] text-[36px] animate-spin">
            waves
          </span>
          <p className="font-serif text-[#cfe6f5] text-base">
            Đang kéo lưới và lắng nghe lời thì thầm từ biển khơi...
          </p>
        </div>
      ) : errorMsg || !bottle ? (
        <div className="rounded-2xl bg-[#0a1f44]/95 border border-[#8fe3f0]/30 p-8 flex flex-col items-center justify-center space-y-3 min-h-[260px] text-center shadow-2xl max-w-sm">
          <span className="text-3xl">🌊</span>
          <p className="font-serif text-[#cfe6f5] text-sm leading-relaxed">
            {errorMsg || 'Mặt biển nơi này đang lặng sóng. Chưa tìm thấy lá thư nào.'}
          </p>
          <div className="flex gap-2 pt-2">
            <button
              onClick={() => fetchBottle(selectedTopic)}
              className="btn px-5 py-2 text-xs rounded-full border border-[#8fe3f0]/40 text-[#cfe6f5] hover:bg-[#8fe3f0]/20"
            >
              Vớt lại
            </button>
            <button
              onClick={handleThrowBack}
              className="btn px-5 py-2 text-xs rounded-full border border-white/20 text-[#cbd5e1] hover:bg-white/10"
            >
              Đóng
            </button>
          </div>
        </div>
      ) : (
        /* The Parchment Letter Card matching thutrongchai.pages.dev */
        <article className={`parchment-card ${isLeaving ? 'card-leave' : ''}`}>
          {/* Card Header Row */}
          <div className="flex items-center justify-between pb-2 mb-2 border-b border-[#2a2018]/15">
            <div className="flex items-center gap-2">
              <span className="font-serif italic text-base text-[#2a2018] font-medium">
                {bottle.nickname ? `${bottle.nickname} viết:` : 'Một người lạ viết:'}
              </span>
              <span className="text-[11px] font-sans px-2 py-0.5 rounded-full bg-[#2a2018]/10 text-[#451a03] font-medium">
                #{bottle.topic}
              </span>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-xs font-mono font-semibold px-2 py-0.5 rounded-full bg-[#2a2018]/10 text-[#2a2018]">
                ⏳ {timerDisplay}
              </span>
              <button
                type="button"
                onClick={handleThrowBack}
                aria-label="Thả lại biển"
                className="w-7 h-7 rounded-full flex items-center justify-center text-[#2a2018]/70 hover:text-[#2a2018] hover:bg-[#2a2018]/10 transition-colors"
              >
                ✕
              </button>
            </div>
          </div>

          {/* Letter Body */}
          <div className="my-2 max-h-[38vh] overflow-y-auto pr-1 text-[#2a2018] font-serif text-base sm:text-lg leading-relaxed whitespace-pre-wrap select-text">
            “{bottle.text}”
          </div>

          {/* If Journey Bottle (Chai hải trình 5 chặng) */}
          {bottle.mode === 'journey' && (
            <div className="my-2 p-2.5 rounded-lg bg-[#2a2018]/5 border border-[#2a2018]/10 text-xs">
              <div className="flex items-center justify-between mb-1 font-sans text-[#78350f] font-semibold">
                <span>⛵ Hải trình: Chặng {(bottle.hopsCount || 0) + 1}/5</span>
                <span>{bottle.distanceNauticalMiles || 3} hải lý</span>
              </div>
              {bottle.replies && bottle.replies.length > 0 && (
                <div className="space-y-1 mt-2 max-h-24 overflow-y-auto">
                  {bottle.replies.map((rep, idx) => (
                    <div key={rep.id || idx} className="italic text-xs text-[#451a03]">
                      — “{rep.text}”
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Replies Thread Section */}
          {bottle.replies && bottle.replies.length > 0 && (
            <div className="mt-2 pt-2 border-t border-[#2a2018]/15">
              <div className="text-xs font-semibold text-[#78350f] mb-1.5 flex items-center gap-1">
                <span>💬 Lời hồi đáp ({bottle.replies.length})</span>
              </div>
              <div className="space-y-1.5 max-h-28 overflow-y-auto pr-1">
                {bottle.replies.map((rep, idx) => (
                  <div
                    key={rep.id || idx}
                    className="p-1.5 rounded-md bg-[#2a2018]/5 text-xs text-[#2a2018] leading-relaxed flex flex-col"
                  >
                    <span className="text-[10px] text-[#78350f]/80 font-sans">
                      Người qua biển • {new Date(rep.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                    <span className="italic">“{rep.text}”</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Inline Reply Composer */}
          {isReplying && (
            <div className="mt-3 p-2.5 rounded-xl bg-white/40 border border-[#2a2018]/20 flex flex-col gap-2">
              <div className="flex flex-wrap gap-1">
                {comfortPrompts.map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => setReplyText(p + ' ')}
                    className="text-[11px] px-2 py-0.5 rounded-full bg-[#2a2018]/10 hover:bg-[#2a2018]/20 text-[#2a2018] text-left"
                  >
                    {p}
                  </button>
                ))}
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  maxLength={140}
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                  placeholder="Gửi một lời nhắn ấm áp (tối đa 140 ký tự)..."
                  className="flex-1 px-3 py-1.5 rounded-lg border border-[#2a2018]/30 bg-white/70 text-xs font-serif text-[#2a2018] focus:outline-none"
                />
                <button
                  type="button"
                  disabled={isSubmittingReply || !replyText.trim()}
                  onClick={handleSendReply}
                  className="px-3 py-1.5 rounded-lg bg-[#2a2018] text-[#f3e8cf] text-xs font-semibold hover:opacity-90 active:scale-95 disabled:opacity-40 transition-all"
                >
                  {isSubmittingReply ? '...' : replySent ? '✓ Đã gửi' : 'Gửi'}
                </button>
              </div>
              {replyError && <span className="text-[11px] text-red-600">{replyError}</span>}
            </div>
          )}

          {/* Action Bar Footer */}
          <div className="mt-3 pt-2 border-t border-[#2a2018]/15 flex flex-wrap items-center justify-between gap-1.5 text-xs font-sans">
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={handleHeart}
                className={`paper-btn text-xs py-1 px-2.5 rounded-full border border-[#2a2018]/30 bg-white/30 hover:bg-white/50 active:scale-95 transition-all flex items-center gap-1 ${
                  isHearted ? 'text-[#d9485f] font-bold' : 'text-[#2a2018]'
                }`}
              >
                <span>❤️</span>
                <span>{heartCount}</span>
              </button>

              <button
                type="button"
                onClick={() => setIsBookmarked(!isBookmarked)}
                className={`paper-btn text-xs py-1 px-2.5 rounded-full border border-[#2a2018]/30 bg-white/30 hover:bg-white/50 active:scale-95 transition-all flex items-center gap-1 ${
                  isBookmarked ? 'font-bold text-amber-800' : 'text-[#2a2018]'
                }`}
              >
                <span>🔖</span>
                <span>{isBookmarked ? 'Đã lưu' : 'Lưu'}</span>
              </button>

              <button
                type="button"
                onClick={() => setIsReplying(!isReplying)}
                className="paper-btn text-xs py-1 px-2.5 rounded-full border border-[#2a2018]/30 bg-white/30 hover:bg-white/50 active:scale-95 transition-all flex items-center gap-1 text-[#2a2018]"
              >
                <span>💬</span>
                <span>Trả lời</span>
              </button>
            </div>

            <div className="flex items-center gap-1.5">
              {(bottle.allowShare || bottle.authorDevice === deviceId) && (
                <button
                  type="button"
                  onClick={() => onOpenShareCard(bottle)}
                  className="paper-btn text-xs py-1 px-2 rounded-full border border-[#2a2018]/25 bg-white/20 hover:bg-white/40 text-[#2a2018] flex items-center gap-1"
                  title="Tạo thẻ chia sẻ ảnh"
                >
                  <span>📷</span>
                  <span className="hidden sm:inline">Chia sẻ</span>
                </button>
              )}

              <button
                type="button"
                onClick={handleThrowBack}
                className="paper-btn text-xs py-1 px-3 rounded-full border border-[#2a2018]/40 bg-white/40 hover:bg-white/60 active:scale-95 transition-all font-semibold text-[#2a2018] flex items-center gap-1"
              >
                <span>🌊</span>
                <span>Thả lại biển</span>
              </button>

              <button
                type="button"
                onClick={() => onOpenReport(bottle.id)}
                className="text-[11px] text-[#2a2018]/60 hover:text-red-700 px-1 py-0.5"
                title="Báo cáo nội dung vi phạm"
              >
                ⚠️
              </button>
            </div>
          </div>
        </article>
      )}
    </div>
  );
};
