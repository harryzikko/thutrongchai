'use client';

import React, { useState } from 'react';
import { TOPICS, MOODS } from '@/lib/constants';
import { MoodType, TopicType } from '@/lib/types';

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
  const [timedDuration, setTimedDuration] = useState('100');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [createdRecoveryCode, setCreatedRecoveryCode] = useState<string | null>(null);
  const [copiedCode, setCopiedCode] = useState(false);

  if (!isOpen) return null;

  const charCount = message.length;

  const handleSubmit = async () => {
    if (!message.trim()) {
      setError('Hãy viết điều gì đó đang nằm trong lòng bạn...');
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
          durationDays: mode === 'timed' ? Number(timedDuration) : undefined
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
    <div className="fixed inset-0 z-[100] bg-[#02132c]/98 backdrop-blur-2xl flex flex-col justify-between overflow-y-auto pt-safe pb-safe px-margin">
      {/* Header bar matching design/write */}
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
            Viết Chai Của Bạn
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

      {/* Main body form */}
      <div className="flex flex-col space-y-5 pb-8 max-w-lg mx-auto w-full">
        {/* Subtitle & prompt */}
        <div className="flex items-center justify-between pt-1">
          <div className="flex items-center space-x-2">
            <span className="w-2 h-2 rounded-full bg-primary shadow-[0_0_8px_#5fd1c6] animate-pulse"></span>
            <p className="font-body-sm text-body-sm text-secondary tracking-wide">
              Đêm nay, biển rất dịu dàng và lắng nghe bạn...
            </p>
          </div>
          <span className="material-symbols-outlined text-[18px] text-secondary/60">
            nights_stay
          </span>
        </div>

        {error && (
          <div className="p-3 rounded-xl bg-error-container/30 border border-error/20 text-error text-body-sm">
            {error}
          </div>
        )}

        {/* Section 1: Topic Selector (P1(b)) */}
        <div className="flex flex-col space-y-2.5">
          <div className="flex items-center justify-between">
            <label className="font-label-lg text-label-lg text-secondary-fixed flex items-center gap-1.5">
              <span className="material-symbols-outlined text-[16px] text-primary">waves</span>
              Chọn chủ đề tâm sự
            </label>
            <span className="font-label-sm text-label-sm text-on-surface-variant">Bắt buộc</span>
          </div>

          {/* Chips scroll wrap */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar -mx-margin px-margin">
            {TOPICS.map((topic) => {
              const isSelected = selectedTopic === topic;
              return (
                <button
                  key={topic}
                  type="button"
                  onClick={() => setSelectedTopic(topic)}
                  className={`flex-shrink-0 px-4 py-2 rounded-full font-label-md text-label-md transition-all duration-200 ${
                    isSelected
                      ? 'bg-primary/20 text-secondary-fixed shadow-[0_0_12px_rgba(95,209,198,0.25)] font-semibold'
                      : 'bg-surface-container-high/60 text-secondary hover:bg-surface-container-highest'
                  }`}
                >
                  {topic}
                </button>
              );
            })}
          </div>
        </div>

        {/* Section 2: Large Translucent Bottle Parchment Area */}
        <div className="relative w-full rounded-2xl bg-surface-container-low/75 backdrop-blur-xl p-5 shadow-[0_16px_36px_-8px_rgba(0,0,0,0.5),0_0_24px_0_rgba(95,209,198,0.08)] flex flex-col justify-between min-h-[250px] transition-all">
          <div className="flex items-center justify-between pb-3">
            <div className="flex items-center space-x-2">
              <span className="material-symbols-outlined text-[18px] text-primary/70">
                water_bottle
              </span>
              <span className="font-label-sm text-label-sm text-secondary/70 uppercase tracking-widest">
                Mảnh giấy cuộn tròn
              </span>
            </div>
            {/* Mood tag badge */}
            <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-surface-container/60 text-secondary">
              <span className="material-symbols-outlined text-[14px] text-primary">
                eco
              </span>
              <span className="font-label-sm text-label-sm">{selectedMood}</span>
            </div>
          </div>

          {/* Textarea */}
          <textarea
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            maxLength={800}
            rows={6}
            placeholder="Điều gì đang nằm trong lòng bạn? Hãy thả lỏng và viết ra thật tự nhiên..."
            className="w-full bg-transparent text-secondary-fixed placeholder:text-secondary/40 font-body-md text-body-md focus:outline-none resize-none leading-relaxed selection:bg-primary-container selection:text-on-primary"
          />

          {/* Optional Nickname input */}
          <div className="pt-2 pb-1 border-t border-surface-container/40 flex items-center gap-2">
            <span className="material-symbols-outlined text-[15px] text-primary/70">badge</span>
            <input
              type="text"
              value={nickname}
              onChange={(e) => setNickname(e.target.value)}
              maxLength={20}
              placeholder="Biệt danh ký tên (tùy chọn, để trống = Ẩn danh)"
              className="bg-transparent text-secondary-fixed text-xs placeholder:text-secondary/40 focus:outline-none flex-1 font-body-sm"
            />
          </div>

          {/* Card footer */}
          <div className="flex items-center justify-between pt-2 border-t border-surface-container/30">
            <div className="flex items-center space-x-1 text-secondary/60">
              <span className="material-symbols-outlined text-[16px]">fingerprint</span>
              <span className="font-label-sm text-label-sm">Bảo mật hoàn toàn</span>
            </div>
            <span
              className={`font-label-sm text-label-sm tabular-nums ${
                charCount > 700 ? 'text-primary' : 'text-secondary/70'
              }`}
            >
              {charCount} / 800
            </span>
          </div>
        </div>

        {/* Section 3: Privacy & Delivery Settings */}
        <div className="flex flex-col space-y-3.5">
          <div className="flex items-center space-x-2">
            <span className="material-symbols-outlined text-[18px] text-primary">
              sailing
            </span>
            <h3 className="font-label-lg text-label-lg text-secondary-fixed">
              Hải trình của chai
            </h3>
          </div>

          {/* Segmented Mode: Drift vs Timed */}
          <div className="grid grid-cols-2 p-1 rounded-xl bg-surface-container-lowest/80 backdrop-blur-md gap-1">
            <button
              type="button"
              onClick={() => setMode('drift')}
              className={`py-2.5 px-3 rounded-lg font-label-md text-label-md font-semibold flex items-center justify-center gap-1.5 transition-all ${
                mode === 'drift'
                  ? 'bg-surface-container-high text-primary shadow-[0_2px_8px_rgba(0,0,0,0.3)]'
                  : 'text-on-surface-variant hover:text-secondary'
              }`}
            >
              <span className="material-symbols-outlined text-[18px]">near_me</span>
              Thả ra biển
            </button>
            <button
              type="button"
              onClick={() => setMode('timed')}
              className={`py-2.5 px-3 rounded-lg font-label-md text-label-md flex items-center justify-center gap-1.5 transition-all ${
                mode === 'timed'
                  ? 'bg-surface-container-high text-primary shadow-[0_2px_8px_rgba(0,0,0,0.3)] font-semibold'
                  : 'text-on-surface-variant hover:text-secondary'
              }`}
            >
              <span className="material-symbols-outlined text-[18px]">hourglass_top</span>
              Hẹn giờ mở lại
            </button>
          </div>

          {mode === 'timed' && (
            <div className="flex flex-col space-y-2 p-4 rounded-xl bg-surface-container/60 backdrop-blur-md">
              <span className="font-label-sm text-label-sm text-secondary/80 flex items-center gap-1">
                <span className="material-symbols-outlined text-[14px] text-primary">alarm</span>
                Thời gian chai tự trôi về bờ của bạn
              </span>
              <div className="grid grid-cols-3 gap-2 pt-1">
                {['30', '100', '365'].map((days) => (
                  <button
                    key={days}
                    type="button"
                    onClick={() => setTimedDuration(days)}
                    className={`py-2 rounded-lg font-label-sm text-label-sm text-center transition-colors ${
                      timedDuration === days
                        ? 'bg-primary/20 text-secondary-fixed shadow-[0_0_10px_rgba(95,209,198,0.2)] font-semibold'
                        : 'bg-surface-container-highest text-secondary hover:bg-surface-bright'
                    }`}
                  >
                    {days} ngày
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Toggles */}
          <div className="flex flex-col space-y-2.5 pt-1">
            {/* Toggle 1: Cho phép chai đi xa */}
            <div className="flex items-center justify-between p-3.5 rounded-xl bg-surface-container-low/70 backdrop-blur-md">
              <div className="flex items-start space-x-3 pr-3">
                <div className="w-8 h-8 rounded-full bg-surface-container-high flex items-center justify-center flex-shrink-0 mt-0.5 text-primary">
                  <span className="material-symbols-outlined text-[18px]">explore</span>
                </div>
                <div className="flex flex-col">
                  <span className="font-label-md text-label-md text-secondary-fixed">
                    Cho phép chai đi xa
                  </span>
                  <span className="font-body-sm text-body-sm text-on-surface-variant leading-snug">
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
                  allowFar ? 'bg-primary-container' : 'bg-surface-container-highest'
                }`}
              >
                <span
                  className={`pointer-events-none inline-block h-5 w-5 transform rounded-full shadow ring-0 transition duration-200 ease-in-out mt-0.5 ${
                    allowFar
                      ? 'translate-x-5 bg-on-primary'
                      : 'translate-x-0.5 bg-on-surface-variant'
                  }`}
                />
              </button>
            </div>

            {/* Toggle 2: Cho phép chia sẻ thẻ (P1(c)) */}
            <div className="flex items-center justify-between p-3.5 rounded-xl bg-surface-container-low/70 backdrop-blur-md">
              <div className="flex items-start space-x-3 pr-3">
                <div className="w-8 h-8 rounded-full bg-surface-container-high flex items-center justify-center flex-shrink-0 mt-0.5 text-primary">
                  <span className="material-symbols-outlined text-[18px]">format_quote</span>
                </div>
                <div className="flex flex-col">
                  <span className="font-label-md text-label-md text-secondary-fixed">
                    Cho phép chia sẻ thẻ
                  </span>
                  <span className="font-body-sm text-body-sm text-on-surface-variant leading-snug">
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
                  allowShare ? 'bg-primary-container' : 'bg-surface-container-highest'
                }`}
              >
                <span
                  className={`pointer-events-none inline-block h-5 w-5 transform rounded-full shadow ring-0 transition duration-200 ease-in-out mt-0.5 ${
                    allowShare
                      ? 'translate-x-5 bg-on-primary'
                      : 'translate-x-0.5 bg-on-surface-variant'
                  }`}
                />
              </button>
            </div>
          </div>
        </div>

        {/* Reassurance */}
        <div className="relative overflow-hidden rounded-xl bg-surface-container-lowest/60 p-3.5 flex items-center space-x-3 shadow-inner">
          <div className="w-9 h-9 rounded-full bg-surface-container-high/80 flex items-center justify-center text-primary flex-shrink-0">
            <span className="material-symbols-outlined text-[20px]">no_accounts</span>
          </div>
          <div className="flex flex-col">
            <p className="font-label-md text-label-md text-secondary-fixed font-medium">
              Không tên, không tài khoản
            </p>
            <p className="font-body-sm text-body-sm text-on-surface-variant">
              Không ai biết người gửi là ai. Chỉ có những dòng tâm tình được gởi gắm cho đại dương.
            </p>
          </div>
        </div>

        {/* Bottom Actions */}
        <div className="flex flex-col space-y-3 pt-2">
          <button
            type="button"
            disabled={isSubmitting}
            onClick={handleSubmit}
            className="group relative w-full py-4 px-6 rounded-full bg-primary-container hover:bg-primary text-on-primary font-headline-sm text-headline-sm font-semibold flex items-center justify-center space-x-2 shadow-[0_4px_24px_rgba(95,209,198,0.4)] active:scale-[0.98] transition-all"
          >
            <span className="material-symbols-outlined text-[22px] transition-transform group-hover:translate-x-1 group-hover:-translate-y-1">
              send
            </span>
            <span>
              {isSubmitting
                ? 'Đang niêm phong...'
                : mode === 'timed'
                ? `Niêm phong chai (${timedDuration} ngày)`
                : 'Thả xuống biển'}
            </span>
          </button>
          <button
            type="button"
            onClick={onClose}
            className="w-full py-2 font-label-lg text-label-lg text-secondary/70 hover:text-secondary transition-colors text-center"
          >
            Lưu nháp & Huỷ
          </button>
        </div>
      </div>

      {/* Timed Bottle Recovery Code Confirmation Modal */}
      {createdRecoveryCode && (
        <div className="fixed inset-0 z-60 bg-surface-container-lowest/90 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-surface-container border border-outline-variant/40 rounded-2xl p-6 max-w-sm w-full shadow-2xl flex flex-col gap-4 text-center">
            <div className="w-14 h-14 rounded-full bg-primary/20 text-primary mx-auto flex items-center justify-center">
              <span className="material-symbols-outlined text-[32px]">lock_clock</span>
            </div>
            <h3 className="font-headline-sm text-headline-sm text-secondary-fixed font-semibold">
              Đã niêm phong chai hẹn giờ!
            </h3>
            <p className="font-body-sm text-body-sm text-on-surface-variant leading-relaxed">
              Chai sẽ mở lại sau {timedDuration} ngày. Hãy lưu lại mã khôi phục 8 ký tự này để mở lại trên thiết bị khác:
            </p>
            <div className="p-4 rounded-xl bg-surface-container-lowest border border-primary/40 flex items-center justify-between">
              <span className="font-headline-sm text-headline-sm text-primary font-mono font-bold tracking-widest">
                {createdRecoveryCode}
              </span>
              <button
                type="button"
                onClick={handleCopyCode}
                className="px-3 py-1.5 rounded-full bg-primary-container text-on-primary font-label-sm font-semibold flex items-center gap-1"
              >
                <span className="material-symbols-outlined text-[16px]">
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
              className="w-full py-3 rounded-full bg-secondary-fixed text-on-secondary-fixed font-label-lg font-semibold hover:opacity-90 transition-all mt-2"
            >
              Tôi đã lưu mã này
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
