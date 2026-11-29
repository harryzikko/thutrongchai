'use client';

import React, { useState, useRef, useEffect } from 'react';
import { TOPICS, MOODS } from '@/lib/constants';
import { MoodType, TopicType } from '@/lib/types';

const PRESET_DURATIONS = [
  { id: '1h', label: '1 giờ', ms: 3600000, days: 1 / 24 },
  { id: '6h', label: '6 giờ', ms: 6 * 3600000, days: 6 / 24 },
  { id: '12h', label: '12 giờ', ms: 12 * 3600000, days: 12 / 24 },
  { id: '24h', label: '24 giờ', ms: 24 * 3600000, days: 1 },
  { id: '7d', label: '7 ngày', ms: 7 * 86400000, days: 7 },
  { id: '30d', label: '30 ngày', ms: 30 * 86400000, days: 30 },
  { id: '100d', label: '100 ngày', ms: 100 * 86400000, days: 100 },
  { id: '365d', label: '365 ngày', ms: 365 * 86400000, days: 365 },
] as const;

interface WriteBottleModalProps {
  isOpen: boolean;
  onClose: () => void;
  deviceId: string;
  onSuccess: () => void;
  onSafetyHeld?: (bottleId?: string) => void;
  onShowBreathingExercise?: () => void;
}

export const WriteBottleModal: React.FC<WriteBottleModalProps> = ({
  isOpen,
  onClose,
  deviceId,
  onSuccess,
  onSafetyHeld,
  onShowBreathingExercise
}) => {
  const [selectedTopic, setSelectedTopic] = useState<TopicType>('Tình cảm');
  const [selectedMood, setSelectedMood] = useState<MoodType>('Bình yên');
  const [message, setMessage] = useState('');
  const [nickname, setNickname] = useState('');
  const [allowFar, setAllowFar] = useState(true);
  const [allowShare, setAllowShare] = useState(false);
  const [mode, setMode] = useState<'drift' | 'timed'>('drift');
  const [timedPreset, setTimedPreset] = useState<string>('100d');
  const [isCustomTime, setIsCustomTime] = useState(false);
  const [customTimedType, setCustomTimedType] = useState<'duration' | 'datetime'>('duration');
  const [customValue, setCustomValue] = useState('3');
  const [customUnit, setCustomUnit] = useState<'hours' | 'days'>('hours');
  const [customDateTime, setCustomDateTime] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [createdRecoveryCode, setCreatedRecoveryCode] = useState<string | null>(null);
  const [copiedCode, setCopiedCode] = useState(false);

  // Desktop horizontal drag & scroll for topic strip
  const topicScrollRef = useRef<HTMLDivElement>(null);
  const [isTopicDragging, setIsTopicDragging] = useState(false);
  const [topicStartX, setTopicStartX] = useState(0);
  const [topicScrollLeft, setTopicScrollLeft] = useState(0);
  const [hasTopicDragged, setHasTopicDragged] = useState(false);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  const updateTopicScrollButtons = () => {
    const el = topicScrollRef.current;
    if (!el) return;
    setCanScrollLeft(el.scrollLeft > 5);
    setCanScrollRight(el.scrollLeft < el.scrollWidth - el.clientWidth - 5);
  };

  useEffect(() => {
    updateTopicScrollButtons();
    const t = setTimeout(updateTopicScrollButtons, 120);
    window.addEventListener('resize', updateTopicScrollButtons);
    return () => {
      clearTimeout(t);
      window.removeEventListener('resize', updateTopicScrollButtons);
    };
  }, [isOpen]);

  const handleTopicMouseDown = (e: React.MouseEvent) => {
    const el = topicScrollRef.current;
    if (!el) return;
    setIsTopicDragging(true);
    setTopicStartX(e.pageX - el.offsetLeft);
    setTopicScrollLeft(el.scrollLeft);
    setHasTopicDragged(false);
  };

  const handleTopicMouseMove = (e: React.MouseEvent) => {
    if (!isTopicDragging) return;
    e.preventDefault();
    const el = topicScrollRef.current;
    if (!el) return;
    const x = e.pageX - el.offsetLeft;
    const walk = (x - topicStartX) * 1.5;
    if (Math.abs(walk) > 4) {
      setHasTopicDragged(true);
    }
    el.scrollLeft = topicScrollLeft - walk;
    updateTopicScrollButtons();
  };

  const handleTopicMouseUpOrLeave = () => {
    setIsTopicDragging(false);
  };

  const handleTopicWheel = (e: React.WheelEvent) => {
    const el = topicScrollRef.current;
    if (!el) return;
    if (e.deltaY !== 0) {
      el.scrollLeft += e.deltaY;
      updateTopicScrollButtons();
    }
  };

  const scrollTopicsBy = (offset: number) => {
    const el = topicScrollRef.current;
    if (!el) return;
    el.scrollBy({ left: offset, behavior: 'smooth' });
    setTimeout(updateTopicScrollButtons, 250);
  };

  const getMinDateTimeLocal = () => {
    const d = new Date(Date.now() + 10 * 60000); // Tối thiểu 10 phút sau
    const pad = (n: number) => n.toString().padStart(2, '0');
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
  };

  const getTimedOpenTarget = () => {
    const now = Date.now();
    if (!isCustomTime) {
      const preset = PRESET_DURATIONS.find((p) => p.id === timedPreset) || PRESET_DURATIONS[6]; // default 100d
      const targetDate = new Date(now + preset.ms);
      return {
        targetDate,
        summary: preset.label,
        durationDays: preset.days,
        isValid: true,
        openAtIso: targetDate.toISOString()
      };
    }

    // Custom mode
    if (customTimedType === 'duration') {
      const num = parseFloat(customValue);
      if (isNaN(num) || num <= 0) {
        return {
          targetDate: new Date(now),
          summary: '',
          durationDays: 1,
          isValid: false,
          errorMsg: 'Vui lòng nhập một số hợp lệ lớn hơn 0'
        };
      }
      const ms = customUnit === 'hours' ? num * 3600000 : num * 86400000;
      if (ms < 5 * 60000) {
        return {
          targetDate: new Date(now),
          summary: '',
          durationDays: 1,
          isValid: false,
          errorMsg: 'Thời gian hẹn giờ tối thiểu là 5 phút'
        };
      }
      const targetDate = new Date(now + ms);
      const unitLabel = customUnit === 'hours' ? `${num} giờ` : `${num} ngày`;
      const days = customUnit === 'hours' ? num / 24 : num;
      return {
        targetDate,
        summary: unitLabel,
        durationDays: days,
        isValid: true,
        openAtIso: targetDate.toISOString()
      };
    } else {
      // Datetime input
      if (!customDateTime) {
        return {
          targetDate: new Date(now),
          summary: '',
          durationDays: 1,
          isValid: false,
          errorMsg: 'Vui lòng chọn ngày và giờ muốn mở lại'
        };
      }
      const targetDate = new Date(customDateTime);
      if (isNaN(targetDate.getTime())) {
        return {
          targetDate: new Date(now),
          summary: '',
          durationDays: 1,
          isValid: false,
          errorMsg: 'Ngày giờ không hợp lệ'
        };
      }
      const diffMs = targetDate.getTime() - now;
      if (diffMs < 5 * 60000) {
        return {
          targetDate: new Date(now),
          summary: '',
          durationDays: 1,
          isValid: false,
          errorMsg: 'Thời gian mở lại phải sau thời điểm hiện tại ít nhất 5 phút'
        };
      }
      const days = diffMs / 86400000;
      const hours = Math.round(diffMs / 3600000);
      const summary = days >= 2 ? `${Math.round(days)} ngày` : `${hours} giờ`;
      return {
        targetDate,
        summary,
        durationDays: days,
        isValid: true,
        openAtIso: targetDate.toISOString()
      };
    }
  };

  const formatOpenAtPreview = (d: Date) => {
    return d.toLocaleString('vi-VN', {
      hour: '2-digit',
      minute: '2-digit',
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    });
  };

  const formatRelativeDiff = (target: Date) => {
    const diffMs = target.getTime() - Date.now();
    if (diffMs <= 0) return 'ngay bây giờ';
    const totalMinutes = Math.floor(diffMs / 60000);
    const days = Math.floor(totalMinutes / (24 * 60));
    const hours = Math.floor((totalMinutes % (24 * 60)) / 60);
    const mins = totalMinutes % 60;

    const parts = [];
    if (days > 0) parts.push(`${days} ngày`);
    if (hours > 0) parts.push(`${hours} giờ`);
    if (mins > 0 && days === 0) parts.push(`${mins} phút`);
    return parts.length > 0 ? `sau khoảng ${parts.join(' ')}` : 'sau khoảng 1 phút';
  };

  if (!isOpen) return null;

  const charCount = message.length;
  const currentTimedInfo = mode === 'timed' ? getTimedOpenTarget() : null;

  const handleSubmit = async () => {
    if (!message.trim()) {
      setError('Hãy viết điều gì đó đang nằm trong lòng bạn...');
      return;
    }

    if (mode === 'timed' && currentTimedInfo && !currentTimedInfo.isValid) {
      setError(currentTimedInfo.errorMsg || 'Thời gian hẹn giờ không hợp lệ');
      return;
    }

    setError(null);
    setIsSubmitting(true);

    try {
      const res = await fetch('/api/bottles', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          authorDevice: deviceId,
          text: message,
          nickname: nickname.trim() || undefined,
          topic: selectedTopic,
          mood: selectedMood,
          allowFar: mode === 'drift' ? allowFar : false,
          allowShare,
          mode: mode === 'drift' ? (allowFar ? 'journey' : 'normal') : 'timed',
          durationDays: mode === 'timed' && currentTimedInfo ? Number(currentTimedInfo.durationDays.toFixed(2)) : undefined,
          openAt: mode === 'timed' && currentTimedInfo ? currentTimedInfo.openAtIso : undefined
        })
      });

      const data = await res.json();

      // Tier 1 High risk: held with caring screen, NEVER as an error or ban
      if (data.caring && data.tier === 1) {
        setMessage('');
        onClose();
        if (onSafetyHeld) {
          onSafetyHeld(data.bottle?.id);
        }
        return;
      }

      if (!res.ok) {
        throw new Error(data.error || 'Không thể thả chai lúc này');
      }

      if (mode === 'timed' && data.bottle?.recoveryCode) {
        setCreatedRecoveryCode(data.bottle.recoveryCode);
        setMessage('');
        onSuccess();
        return;
      }

      setMessage('');
      onSuccess();
      onClose();
      if (onShowBreathingExercise) {
        onShowBreathingExercise();
      }
    } catch (err: any) {
      setError(err.message || 'Lỗi gửi chai thư');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCopyCode = () => {
    if (!createdRecoveryCode) return;
    navigator.clipboard?.writeText(createdRecoveryCode);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-[1000] bg-[#07152b]/98 backdrop-blur-2xl flex flex-col justify-between overflow-y-auto pt-safe pb-safe px-4 sm:px-6 select-auto animate-fade-in">
      {/* Header bar matching oceanic design */}
      <header className="h-16 flex items-center justify-between border-b border-[#2b588c]/40 mb-3 max-w-lg mx-auto w-full">
        <button
          onClick={onClose}
          aria-label="Quay lại"
          className="flex items-center justify-center w-10 h-10 rounded-full bg-[#152e4e]/85 hover:bg-[#1b3d68] border border-[#2b588c]/60 text-cyan-200 hover:text-white transition-all active:scale-95"
        >
          <span className="material-symbols-outlined text-[20px]">arrow_back</span>
        </button>
        <div className="flex flex-col items-center">
          <span className="text-[11px] font-sans tracking-widest uppercase text-[#8fe3f0]">
            Thư Trong Chai
          </span>
          <h2 className="font-serif text-lg sm:text-xl text-[#cfe6f5] font-normal tracking-wide drop-shadow-[0_0_20px_rgba(143,227,240,0.3)]">
            Viết Chai Của Bạn
          </h2>
        </div>
        <button
          onClick={onClose}
          aria-label="Đóng"
          className="flex items-center justify-center w-10 h-10 rounded-full bg-[#152e4e]/85 hover:bg-[#1b3d68] border border-[#2b588c]/60 text-cyan-200 hover:text-white transition-all active:scale-95"
        >
          <span className="material-symbols-outlined text-[20px]">close</span>
        </button>
      </header>

      {/* Main body form */}
      <div className="flex flex-col space-y-4 pb-8 max-w-lg mx-auto w-full">
        {/* Subtitle & prompt */}
        <div className="flex items-center justify-between pt-1">
          <div className="flex items-center space-x-2">
            <span className="w-2 h-2 rounded-full bg-cyan-400 shadow-[0_0_8px_#5fd1c6] animate-pulse"></span>
            <p className="font-serif italic text-xs sm:text-sm text-cyan-100/80 tracking-wide">
              Đêm nay, biển rất dịu dàng và lắng nghe bạn...
            </p>
          </div>
          <span className="material-symbols-outlined text-[18px] text-cyan-300/60">
            nights_stay
          </span>
        </div>

        {error && (
          <div className="p-3 rounded-xl bg-red-950/40 border border-red-500/40 text-red-200 text-xs sm:text-sm">
            {error}
          </div>
        )}

        {/* Section 1: Topic Selector (P1(b)) */}
        <div className="flex flex-col space-y-2">
          <div className="flex items-center justify-between">
            <label className="font-serif text-sm text-[#cfe6f5] flex items-center gap-1.5">
              <span className="material-symbols-outlined text-[16px] text-cyan-300">waves</span>
              Chọn chủ đề tâm sự
            </label>
            <div className="flex items-center gap-2">
              <span className="text-[10px] text-cyan-300/50 hidden sm:inline-block font-sans">
                Kéo chuột hoặc lăn bánh xe để xem thêm
              </span>
              <span className="text-[11px] text-cyan-300/60">Bắt buộc</span>
            </div>
          </div>

          {/* Chips scroll wrap with navigation arrows & drag */}
          <div className="relative group/topic">
            {/* Left arrow button */}
            {canScrollLeft && (
              <div className="absolute left-0 top-0 bottom-1 z-10 flex items-center pr-3 bg-gradient-to-r from-[#0a182e] via-[#0a182e]/80 to-transparent">
                <button
                  type="button"
                  onClick={() => scrollTopicsBy(-160)}
                  className="w-7 h-7 rounded-full bg-[#122b4d]/90 hover:bg-cyan-500/30 text-cyan-200 border border-cyan-400/40 flex items-center justify-center shadow-lg transition-all active:scale-90"
                  aria-label="Cuộn sang trái"
                >
                  <span className="material-symbols-outlined text-[16px]">chevron_left</span>
                </button>
              </div>
            )}

            {/* Right arrow button */}
            {canScrollRight && (
              <div className="absolute right-0 top-0 bottom-1 z-10 flex items-center pl-3 bg-gradient-to-l from-[#0a182e] via-[#0a182e]/80 to-transparent">
                <button
                  type="button"
                  onClick={() => scrollTopicsBy(160)}
                  className="w-7 h-7 rounded-full bg-[#122b4d]/90 hover:bg-cyan-500/30 text-cyan-200 border border-cyan-400/40 flex items-center justify-center shadow-lg transition-all active:scale-90"
                  aria-label="Cuộn sang phải"
                >
                  <span className="material-symbols-outlined text-[16px]">chevron_right</span>
                </button>
              </div>
            )}

            <div
              ref={topicScrollRef}
              onMouseDown={handleTopicMouseDown}
              onMouseMove={handleTopicMouseMove}
              onMouseUp={handleTopicMouseUpOrLeave}
              onMouseLeave={handleTopicMouseUpOrLeave}
              onWheel={handleTopicWheel}
              onScroll={updateTopicScrollButtons}
              className={`flex items-center gap-2 overflow-x-auto pb-1.5 pt-0.5 no-scrollbar -mx-4 px-4 sm:-mx-0 sm:px-0 select-none transition-colors ${
                isTopicDragging ? 'cursor-grabbing' : 'cursor-grab'
              }`}
            >
              {TOPICS.map((topic) => {
                const isSelected = selectedTopic === topic;
                return (
                  <button
                    key={topic}
                    type="button"
                    onClick={(e) => {
                      if (hasTopicDragged) {
                        e.preventDefault();
                        return;
                      }
                      setSelectedTopic(topic);
                    }}
                    className={`flex-shrink-0 px-3.5 py-1.5 rounded-full text-xs font-serif transition-all duration-200 ${
                      isSelected
                        ? 'bg-[#8fe3f0]/25 text-[#8fe3f0] border border-[#8fe3f0] shadow-[0_0_12px_rgba(143,227,240,0.35)] font-semibold scale-105'
                        : 'bg-[#152e4e]/70 border border-[#2b588c]/50 text-[#cfe6f5]/75 hover:text-white hover:bg-[#1b3d68]'
                    }`}
                  >
                    {topic}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Section 2: Large Translucent Bottle Parchment Area */}
        <div className="relative w-full rounded-2xl bg-[#0e243f]/80 border border-[#2b588c]/60 backdrop-blur-xl p-4 sm:p-5 shadow-[0_12px_36px_rgba(0,10,24,0.6)] flex flex-col justify-between min-h-[250px] transition-all">
          <div className="flex items-center justify-between pb-3 border-b border-[#2b588c]/40">
            <div className="flex items-center space-x-2">
              <span className="material-symbols-outlined text-[18px] text-[#8fe3f0]">
                water_bottle
              </span>
              <span className="text-[11px] font-sans text-cyan-200/70 uppercase tracking-widest">
                Mảnh giấy cuộn tròn
              </span>
            </div>
            {/* Mood tag badge */}
            <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#152e4e]/80 border border-cyan-400/30 text-xs text-cyan-200">
              <span className="material-symbols-outlined text-[14px] text-cyan-300">
                eco
              </span>
              <span>{selectedMood}</span>
            </div>
          </div>

          {/* Textarea */}
          <textarea
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            maxLength={800}
            rows={6}
            placeholder="Điều gì đang nằm trong lòng bạn? Hãy thả lỏng và viết ra thật tự nhiên..."
            className="w-full bg-transparent text-[#e0f2fe] placeholder:text-cyan-200/40 text-sm sm:text-base focus:outline-none resize-none leading-relaxed selection:bg-cyan-500/30 selection:text-white pt-2 font-sans"
          />

          {/* Optional Nickname input */}
          <div className="pt-2 pb-1 border-t border-[#2b588c]/40 flex items-center gap-2">
            <span className="material-symbols-outlined text-[15px] text-[#8fe3f0]/70">badge</span>
            <input
              type="text"
              value={nickname}
              onChange={(e) => setNickname(e.target.value)}
              maxLength={20}
              placeholder="Biệt danh ký tên (tùy chọn, để trống = Ẩn danh)"
              className="bg-transparent text-[#e0f2fe] text-xs placeholder:text-cyan-200/40 focus:outline-none flex-1 font-sans"
            />
          </div>

          {/* Card footer */}
          <div className="flex items-center justify-between pt-2 border-t border-[#2b588c]/30 text-xs text-cyan-200/60">
            <div className="flex items-center space-x-1">
              <span className="material-symbols-outlined text-[15px]">fingerprint</span>
              <span>Bảo mật hoàn toàn</span>
            </div>
            <span
              className={`tabular-nums ${
                charCount > 700 ? 'text-amber-300 font-semibold' : 'text-cyan-200/70'
              }`}
            >
              {charCount} / 800
            </span>
          </div>
        </div>

        {/* Section 3: Privacy & Delivery Settings */}
        <div className="flex flex-col space-y-3 pt-1">
          <div className="flex items-center space-x-2">
            <span className="material-symbols-outlined text-[18px] text-[#8fe3f0]">
              sailing
            </span>
            <h3 className="font-serif text-sm text-[#cfe6f5]">
              Hải trình của chai
            </h3>
          </div>

          {/* Segmented Mode: Drift vs Timed */}
          <div className="grid grid-cols-2 p-1 rounded-xl bg-[#0a1d35]/90 border border-[#2b588c]/50 backdrop-blur-md gap-1">
            <button
              type="button"
              onClick={() => setMode('drift')}
              className={`py-2 px-3 rounded-lg text-xs font-serif flex items-center justify-center gap-1.5 transition-all ${
                mode === 'drift'
                  ? 'bg-[#1b3d68] text-[#cfe6f5] border border-cyan-400/40 shadow-sm font-semibold'
                  : 'text-cyan-200/60 hover:text-white'
              }`}
            >
              <span className="material-symbols-outlined text-[16px]">near_me</span>
              Thả ra biển
            </button>
            <button
              type="button"
              onClick={() => setMode('timed')}
              className={`py-2 px-3 rounded-lg text-xs font-serif flex items-center justify-center gap-1.5 transition-all ${
                mode === 'timed'
                  ? 'bg-[#1b3d68] text-[#cfe6f5] border border-cyan-400/40 shadow-sm font-semibold'
                  : 'text-cyan-200/60 hover:text-white'
              }`}
            >
              <span className="material-symbols-outlined text-[16px]">hourglass_top</span>
              Hẹn giờ mở lại
            </button>
          </div>

          {mode === 'timed' && (
            <div className="flex flex-col space-y-3 p-3.5 rounded-2xl bg-[#0a1f3a]/90 border border-cyan-400/40 backdrop-blur-md shadow-lg">
              <div className="flex items-center justify-between">
                <span className="text-xs text-cyan-200/90 flex items-center gap-1.5 font-serif font-semibold">
                  <span className="material-symbols-outlined text-[16px] text-[#8fe3f0]">hourglass_top</span>
                  Thời gian chai tự trôi về bờ của bạn
                </span>
                <span className="text-[10px] text-cyan-300/70 font-sans">
                  {isCustomTime ? 'Tự nhập giờ' : 'Mốc nhanh'}
                </span>
              </div>

              {/* Preset buttons */}
              <div className="grid grid-cols-4 gap-1.5">
                {PRESET_DURATIONS.map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => {
                      setIsCustomTime(false);
                      setTimedPreset(preset.id);
                    }}
                    className={`py-1.5 px-1 rounded-lg text-[11px] font-serif text-center transition-all ${
                      !isCustomTime && timedPreset === preset.id
                        ? 'bg-[#8fe3f0]/25 text-[#8fe3f0] border border-[#8fe3f0]/70 shadow-[0_0_10px_rgba(143,227,240,0.25)] font-semibold'
                        : 'bg-[#152e4e]/70 border border-[#2b588c]/40 text-cyan-200/70 hover:text-white hover:bg-[#1b3d68]'
                    }`}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>

              {/* Custom trigger toggle */}
              <button
                type="button"
                onClick={() => setIsCustomTime(!isCustomTime)}
                className={`w-full py-2 px-3 rounded-xl text-xs font-serif flex items-center justify-center gap-1.5 transition-all border ${
                  isCustomTime
                    ? 'bg-gradient-to-r from-cyan-900/60 to-blue-900/60 text-cyan-200 border-cyan-400/60 shadow-[0_0_12px_rgba(95,209,198,0.2)] font-semibold'
                    : 'bg-[#122847]/60 border-[#2b588c]/50 text-cyan-200/70 hover:text-white hover:border-cyan-400/40'
                }`}
              >
                <span className="material-symbols-outlined text-[16px] text-cyan-300">edit_calendar</span>
                <span>Tự nhập giờ hoặc ngày muốn mở lại</span>
                <span className="material-symbols-outlined text-[15px] ml-auto text-cyan-300 transition-transform duration-200">
                  {isCustomTime ? 'keyboard_arrow_up' : 'keyboard_arrow_down'}
                </span>
              </button>

              {/* Custom input fields */}
              {isCustomTime && (
                <div className="flex flex-col space-y-2.5 p-3 rounded-xl bg-[#061426]/70 border border-cyan-500/30 animate-fade-in">
                  {/* Mode tabs: Số giờ/ngày vs Ngày giờ cụ thể */}
                  <div className="grid grid-cols-2 gap-1.5 bg-[#0a1d35] p-1 rounded-lg border border-[#2b588c]/40">
                    <button
                      type="button"
                      onClick={() => setCustomTimedType('duration')}
                      className={`py-1 rounded-md text-[11px] font-serif transition-all ${
                        customTimedType === 'duration'
                          ? 'bg-[#1b3d68] text-cyan-100 font-semibold shadow-sm'
                          : 'text-cyan-200/60 hover:text-white'
                      }`}
                    >
                      Nhập số giờ / ngày
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setCustomTimedType('datetime');
                        if (!customDateTime) {
                          setCustomDateTime(getMinDateTimeLocal());
                        }
                      }}
                      className={`py-1 rounded-md text-[11px] font-serif transition-all ${
                        customTimedType === 'datetime'
                          ? 'bg-[#1b3d68] text-cyan-100 font-semibold shadow-sm'
                          : 'text-cyan-200/60 hover:text-white'
                      }`}
                    >
                      Chọn ngày & giờ cụ thể
                    </button>
                  </div>

                  {customTimedType === 'duration' ? (
                    <div className="flex items-center gap-2">
                      <div className="flex-1 relative">
                        <input
                          type="number"
                          min="1"
                          max="9999"
                          step="1"
                          value={customValue}
                          onChange={(e) => setCustomValue(e.target.value)}
                          placeholder="VD: 3, 12, 45..."
                          className="w-full px-3 py-2 rounded-xl bg-[#0c1f38] text-cyan-100 text-xs sm:text-sm border border-[#2b588c]/60 focus:border-cyan-400 outline-none font-sans"
                        />
                      </div>
                      <div className="flex rounded-xl bg-[#0c1f38] border border-[#2b588c]/60 p-0.5">
                        <button
                          type="button"
                          onClick={() => setCustomUnit('hours')}
                          className={`px-3 py-1.5 rounded-lg text-xs font-serif transition-all ${
                            customUnit === 'hours'
                              ? 'bg-[#1b3d68] text-cyan-200 font-semibold'
                              : 'text-cyan-200/60 hover:text-white'
                          }`}
                        >
                          Giờ
                        </button>
                        <button
                          type="button"
                          onClick={() => setCustomUnit('days')}
                          className={`px-3 py-1.5 rounded-lg text-xs font-serif transition-all ${
                            customUnit === 'days'
                              ? 'bg-[#1b3d68] text-cyan-200 font-semibold'
                              : 'text-cyan-200/60 hover:text-white'
                          }`}
                        >
                          Ngày
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex flex-col space-y-1">
                      <label className="text-[11px] text-cyan-200/70 font-sans flex items-center gap-1">
                        <span className="material-symbols-outlined text-[13px] text-cyan-300">event</span>
                        Thời điểm mở khóa mong muốn:
                      </label>
                      <input
                        type="datetime-local"
                        value={customDateTime}
                        min={getMinDateTimeLocal()}
                        onChange={(e) => setCustomDateTime(e.target.value)}
                        style={{ colorScheme: 'dark' }}
                        className="w-full px-3 py-2 rounded-xl bg-[#0c1f38] text-cyan-100 text-xs sm:text-sm border border-[#2b588c]/60 focus:border-cyan-400 outline-none font-sans"
                      />
                    </div>
                  )}
                </div>
              )}

              {/* Dynamic Live Preview Card */}
              {(() => {
                const target = getTimedOpenTarget();
                if (!target.isValid) {
                  return (
                    <div className="p-2.5 rounded-xl bg-amber-950/40 border border-amber-500/40 text-[11px] text-amber-200 flex items-center gap-1.5">
                      <span className="material-symbols-outlined text-[16px] text-amber-400">warning</span>
                      <span>{target.errorMsg}</span>
                    </div>
                  );
                }
                return (
                  <div className="p-2.5 rounded-xl bg-[#0c2444]/90 border border-[#8fe3f0]/30 flex flex-col gap-1">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="text-cyan-200/70 flex items-center gap-1 font-serif">
                        <span className="material-symbols-outlined text-[14px] text-cyan-300">schedule</span>
                        Dự kiến mở lại:
                      </span>
                      <span className="text-[#8fe3f0] font-semibold font-sans">
                        {formatRelativeDiff(target.targetDate)}
                      </span>
                    </div>
                    <span className="text-xs text-white font-medium pl-4">
                      {formatOpenAtPreview(target.targetDate)}
                    </span>
                  </div>
                );
              })()}
            </div>
          )}

          {/* Toggles */}
          <div className="flex flex-col space-y-2 pt-0.5">
            {/* Toggle 1: Cho phép chai đi xa */}
            <div className="flex items-center justify-between p-3 rounded-xl bg-[#0e243f]/70 border border-[#2b588c]/50 backdrop-blur-md">
              <div className="flex items-start space-x-3 pr-3">
                <div className="w-8 h-8 rounded-full bg-[#152e4e] border border-[#2b588c]/50 flex items-center justify-center flex-shrink-0 mt-0.5 text-[#8fe3f0]">
                  <span className="material-symbols-outlined text-[17px]">explore</span>
                </div>
                <div className="flex flex-col">
                  <span className="font-serif text-xs sm:text-sm text-[#cfe6f5]">
                    Cho phép chai đi xa
                  </span>
                  <span className="text-[11px] text-cyan-200/60 leading-snug">
                    Để sóng biển đưa chai đến những vùng biển xa xôi hơn
                  </span>
                </div>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={allowFar}
                onClick={() => setAllowFar(!allowFar)}
                className={`relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full transition-colors duration-200 ease-in-out focus:outline-none ${
                  allowFar ? 'bg-cyan-500' : 'bg-[#152e4e] border border-[#2b588c]/60'
                }`}
              >
                <span
                  className={`pointer-events-none inline-block h-5 w-5 transform rounded-full shadow ring-0 transition duration-200 ease-in-out mt-0.5 ${
                    allowFar
                      ? 'translate-x-5 bg-white'
                      : 'translate-x-0.5 bg-cyan-200/60'
                  }`}
                />
              </button>
            </div>

            {/* Toggle 2: Cho phép chia sẻ thẻ (P1(c)) */}
            <div className="flex items-center justify-between p-3 rounded-xl bg-[#0e243f]/70 border border-[#2b588c]/50 backdrop-blur-md">
              <div className="flex items-start space-x-3 pr-3">
                <div className="w-8 h-8 rounded-full bg-[#152e4e] border border-[#2b588c]/50 flex items-center justify-center flex-shrink-0 mt-0.5 text-[#8fe3f0]">
                  <span className="material-symbols-outlined text-[17px]">format_quote</span>
                </div>
                <div className="flex flex-col">
                  <span className="font-serif text-xs sm:text-sm text-[#cfe6f5]">
                    Cho phép chia sẻ thẻ
                  </span>
                  <span className="text-[11px] text-cyan-200/60 leading-snug">
                    Cho phép lưu lại dưới dạng thẻ trích dẫn ẩn danh
                  </span>
                </div>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={allowShare}
                onClick={() => setAllowShare(!allowShare)}
                className={`relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full transition-colors duration-200 ease-in-out focus:outline-none ${
                  allowShare ? 'bg-cyan-500' : 'bg-[#152e4e] border border-[#2b588c]/60'
                }`}
              >
                <span
                  className={`pointer-events-none inline-block h-5 w-5 transform rounded-full shadow ring-0 transition duration-200 ease-in-out mt-0.5 ${
                    allowShare
                      ? 'translate-x-5 bg-white'
                      : 'translate-x-0.5 bg-cyan-200/60'
                  }`}
                />
              </button>
            </div>
          </div>
        </div>

        {/* Reassurance */}
        <div className="relative overflow-hidden rounded-xl bg-[#0a1d35]/60 border border-[#2b588c]/40 p-3 flex items-center space-x-3">
          <div className="w-8 h-8 rounded-full bg-[#152e4e] flex items-center justify-center text-[#8fe3f0] flex-shrink-0">
            <span className="material-symbols-outlined text-[18px]">no_accounts</span>
          </div>
          <div className="flex flex-col">
            <p className="font-serif text-xs text-[#cfe6f5]">
              Không tên, không tài khoản
            </p>
            <p className="text-[11px] text-cyan-200/60 leading-snug">
              Không ai biết người gửi là ai. Chỉ có những dòng tâm tình được gởi gắm cho đại dương.
            </p>
          </div>
        </div>

        {/* Bottom Actions */}
        <div className="flex flex-col space-y-2.5 pt-2">
          <button
            type="button"
            disabled={isSubmitting}
            onClick={handleSubmit}
            className="btn w-full py-3.5 px-6 rounded-full text-center font-serif text-base border border-[#8fe3f0]/45 bg-[#0a1f44]/80 text-[#cfe6f5] backdrop-blur-md shadow-[0_0_24px_rgba(143,227,240,0.25)] hover:bg-[#8fe3f0]/25 hover:shadow-[0_0_30px_rgba(143,227,240,0.4)] active:scale-98 transition-all flex items-center justify-center space-x-2"
          >
            <span className="material-symbols-outlined text-[20px]">
              send
            </span>
            <span>
              {isSubmitting
                ? 'Đang niêm phong...'
                : mode === 'timed'
                ? `Niêm phong chai (${currentTimedInfo?.summary || 'Hẹn giờ'})`
                : 'Thả xuống biển'}
            </span>
          </button>
          <button
            type="button"
            onClick={onClose}
            className="w-full py-1.5 text-xs text-cyan-200/60 hover:text-white transition-colors text-center font-serif"
          >
            Lưu nháp & Huỷ
          </button>
        </div>
      </div>

      {/* Timed Bottle Recovery Code Confirmation Modal */}
      {createdRecoveryCode && (
        <div className="fixed inset-0 z-[1050] bg-black/75 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-[#0e243f]/95 border border-[#2b588c]/70 rounded-3xl p-6 max-w-sm w-full shadow-[0_16px_48px_rgba(0,10,24,0.9)] flex flex-col gap-4 text-center">
            <div className="w-14 h-14 rounded-full bg-cyan-500/20 text-[#8fe3f0] mx-auto flex items-center justify-center border border-cyan-400/40">
              <span className="material-symbols-outlined text-[32px]">lock_clock</span>
            </div>
            <h3 className="font-serif text-lg text-[#cfe6f5] font-normal">
              Đã niêm phong chai hẹn giờ!
            </h3>
            <p className="text-xs text-cyan-200/70 leading-relaxed font-sans">
              Chai sẽ mở lại vào <span className="text-cyan-200 font-semibold">{currentTimedInfo ? formatOpenAtPreview(currentTimedInfo.targetDate) : ''}</span> ({currentTimedInfo ? formatRelativeDiff(currentTimedInfo.targetDate) : ''}). Hãy lưu lại mã khôi phục 8 ký tự này để mở lại trên thiết bị khác:
            </p>
            <div className="p-3.5 rounded-xl bg-[#061426]/80 border border-cyan-400/40 flex items-center justify-between">
              <span className="text-base text-cyan-300 font-mono font-bold tracking-widest">
                {createdRecoveryCode}
              </span>
              <button
                type="button"
                onClick={handleCopyCode}
                className="px-3 py-1.5 rounded-full bg-cyan-500/30 hover:bg-cyan-500/40 text-cyan-100 text-xs font-semibold flex items-center gap-1 border border-cyan-400/40 transition-all active:scale-95"
              >
                <span className="material-symbols-outlined text-[15px]">
                  {copiedCode ? 'check' : 'content_copy'}
                </span>
                <span>{copiedCode ? 'Đã chép' : 'Sao chép'}</span>
              </button>
            </div>
            <button
              type="button"
              onClick={() => {
                setCreatedRecoveryCode(null);
                onClose();
              }}
              className="btn w-full py-3 rounded-full font-serif text-sm border border-[#8fe3f0]/45 bg-[#0a1f44]/80 text-[#cfe6f5] hover:bg-[#8fe3f0]/25 transition-all mt-1"
            >
              Tôi đã lưu mã này
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
