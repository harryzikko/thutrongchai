'use client';

import React, { useState, useEffect } from 'react';
import { Bottle, TopicType, BottleReply } from '@/lib/types';
import { TOPICS, COMFORT_REPLY_TEMPLATES } from '@/lib/constants';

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

  const fetchBottle = async (topic?: string, allowSensitive: boolean = optInSensitive) => {
    setIsLoading(true);
    setErrorMsg(null);
    setReplySent(false);
    setReplyText('');
    setIsHearted(false);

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
    <div className="fixed inset-0 z-50 bg-surface-container-lowest/85 backdrop-blur-xl flex flex-col justify-between overflow-y-auto pt-safe pb-safe px-margin">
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
        <button
          onClick={onClose}
          aria-label="Đóng"
          className="flex items-center justify-center w-10 h-10 rounded-full text-on-surface-variant hover:text-on-surface hover:bg-surface-container transition-colors"
        >
          <span className="material-symbols-outlined text-[22px]">close</span>
        </button>
      </header>

      {/* Main body */}
      <div className="flex flex-col space-y-4 pb-8 max-w-lg mx-auto w-full">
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

        {/* Content Box */}
        {isLoading ? (
          <div className="rounded-xl bg-surface-container-low/90 p-8 flex flex-col items-center justify-center space-y-3 min-h-[260px]">
            <span className="material-symbols-outlined text-primary text-[32px] animate-spin">
              waves
            </span>
            <p className="font-body-md text-secondary text-center">
              Đang lắng nghe tiếng sóng và tìm chai trôi dạt...
            </p>
          </div>
        ) : errorMsg || !bottle ? (
          <div className="rounded-xl bg-surface-container-low/90 p-8 flex flex-col items-center justify-center space-y-3 min-h-[260px] text-center">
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
        ) : (
          <>
            {/* Header Provenance */}
            <div className="flex flex-col space-y-2 pt-1">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <div className="w-8 h-8 rounded-full bg-surface-container-highest flex items-center justify-center text-secondary-fixed shadow-inner">
                    <span className="material-symbols-outlined text-[18px]">mark_email_unread</span>
                  </div>
                  <div className="flex flex-col">
                    <span className="font-headline-sm text-headline-sm text-secondary-fixed leading-none">
                      Một người lạ viết
                    </span>
                    <span className="font-body-sm text-body-sm text-on-surface-variant/80 mt-0.5">
                      Trôi dạt từ vùng biển xa xôi • Đêm nay
                    </span>
                  </div>
                </div>

                {/* Topic badge */}
                <span className="px-3 py-1 rounded-full bg-surface-container-highest text-primary font-label-md text-label-md flex items-center space-x-1">
                  <span className="material-symbols-outlined text-[14px]">nightlight</span>
                  <span>{bottle.topic}</span>
                </span>
              </div>
            </div>

            {/* Central Opened Letter Card */}
            <div className="relative w-full rounded-xl bg-surface-container-low/90 backdrop-blur-xl p-space-lg shadow-xl overflow-hidden">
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
