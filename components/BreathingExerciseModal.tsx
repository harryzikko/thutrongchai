'use client';

import React, { useState, useEffect, useRef } from 'react';

interface BreathingExerciseModalProps {
  isOpen: boolean;
  onClose: () => void;
  onComplete?: () => void;
}

export const BreathingExerciseModal: React.FC<BreathingExerciseModalProps> = ({
  isOpen,
  onClose,
  onComplete
}) => {
  const [timeLeft, setTimeLeft] = useState<number>(60);
  const [isActive, setIsActive] = useState<boolean>(true); // Auto-starts for gentle post-posting calm
  const [isSoundOn, setIsSoundOn] = useState<boolean>(true);
  const [phase, setPhase] = useState<'inhale' | 'exhale'>('inhale');
  const [isDone, setIsDone] = useState<boolean>(false);
  const audioContextRef = useRef<AudioContext | null>(null);
  const noiseNodeRef = useRef<AudioNode | null>(null);

  // Breathing timer & phase cycle
  useEffect(() => {
    if (!isOpen) {
      setTimeLeft(60);
      setIsActive(false);
      setIsDone(false);
      setPhase('inhale');
      return;
    }

    setIsActive(true);
    setIsDone(false);
    setTimeLeft(60);

    const interval = setInterval(() => {
      setTimeLeft((prev) => {
        if (!isActive) return prev;

        if (prev <= 1) {
          setIsDone(true);
          setIsActive(false);
          if (onComplete) onComplete();
          return 0;
        }

        const next = prev - 1;
        // 4s inhale / 4s exhale cycle
        const step = next % 8;
        if (step >= 4) {
          setPhase('inhale');
        } else {
          setPhase('exhale');
        }
        return next;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [isOpen, isActive]);

  if (!isOpen) return null;

  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;
  const timerFormatted = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;

  const handleSkip = () => {
    setIsActive(false);
    onClose();
  };

  const toggleSound = () => {
    setIsSoundOn(!isSoundOn);
  };

  const togglePlayPause = () => {
    if (isDone) {
      setTimeLeft(60);
      setIsDone(false);
      setIsActive(true);
      setPhase('inhale');
      return;
    }
    setIsActive(!isActive);
  };

  return (
    <div className="fixed inset-0 z-60 bg-surface-container-lowest/85 backdrop-blur-xl flex items-center justify-center p-4">
      <div className="relative w-full max-w-md rounded-2xl bg-surface-container-low/95 border border-primary/20 p-6 shadow-2xl overflow-hidden animate-fade-in flex flex-col justify-between">
        {/* Subtle Ambient Bioluminescent Orbs */}
        <div className="absolute -top-16 -right-16 w-48 h-48 bg-primary/15 rounded-full blur-3xl pointer-events-none"></div>
        <div className="absolute -bottom-16 -left-16 w-52 h-52 bg-tertiary/15 rounded-full blur-3xl pointer-events-none"></div>

        {/* Header Bar */}
        <div className="flex items-center justify-between pb-2 border-b border-surface-container/60">
          <div className="flex items-center space-x-2">
            <span className="material-symbols-outlined text-primary text-[22px]">air</span>
            <h3 className="font-headline-sm text-headline-sm text-secondary-fixed">
              Bài tập thở 1 phút cùng sóng
            </h3>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={toggleSound}
              className={`flex items-center space-x-1 px-2.5 py-1 rounded-full text-xs transition-colors ${
                isSoundOn
                  ? 'bg-primary/15 text-primary'
                  : 'bg-surface-container-highest/60 text-on-surface-variant'
              }`}
            >
              <span className="material-symbols-outlined text-[15px]">
                {isSoundOn ? 'volume_up' : 'volume_off'}
              </span>
              <span className="font-label-sm text-[11px]">Sóng vỗ</span>
            </button>
            <button
              type="button"
              onClick={handleSkip}
              aria-label="Đóng"
              className="w-8 h-8 rounded-full flex items-center justify-center text-on-surface-variant hover:text-on-surface hover:bg-surface-container transition-colors"
            >
              <span className="material-symbols-outlined text-[20px]">close</span>
            </button>
          </div>
        </div>

        <p className="font-body-sm text-body-sm text-on-surface-variant mt-2 text-center">
          Điều hòa nhịp tim theo nhịp thủy triều đêm dịu mát.
        </p>

        {/* Pulsing Radial Ocean Wave Interactive Guide */}
        <div className="flex flex-col items-center justify-center my-6 relative py-4">
          {/* Outermost halo */}
          <div
            className={`w-56 h-56 rounded-full flex items-center justify-center transition-all duration-1000 ease-in-out ${
              phase === 'inhale' && isActive
                ? 'bg-primary/10 scale-110 shadow-[0_0_40px_rgba(95,209,198,0.2)]'
                : 'bg-primary/5 scale-95'
            }`}
          >
            {/* Middle halo */}
            <div
              className={`w-44 h-44 rounded-full flex items-center justify-center transition-all duration-1000 ease-in-out ${
                phase === 'inhale' && isActive
                  ? 'bg-primary/20 scale-105'
                  : 'bg-primary/10 scale-90'
              }`}
            >
              {/* Core breathing pearl */}
              <div
                className={`w-32 h-32 rounded-full bg-surface-container-high/90 flex flex-col items-center justify-center shadow-[0_0_30px_rgba(95,209,198,0.25)] text-center p-2 transition-transform duration-1000 ${
                  isDone
                    ? 'scale-100 ring-2 ring-primary/60'
                    : phase === 'inhale' && isActive
                    ? 'scale-115'
                    : 'scale-90'
                }`}
              >
                <span className="material-symbols-outlined text-primary text-[28px] animate-pulse">
                  waves
                </span>
                <span className="font-label-md text-label-md font-semibold text-secondary-fixed mt-1">
                  {isDone ? 'An yên 🌊' : phase === 'inhale' ? 'Hít vào...' : 'Thở ra...'}
                </span>
                <span className="font-label-sm text-[11px] text-primary tracking-widest mt-0.5">
                  {timerFormatted}
                </span>
              </div>
            </div>
          </div>

          <p className="font-label-sm text-label-sm text-secondary mt-4 italic text-center">
            {isDone
              ? 'Tâm trí bạn giờ đây đã dịu êm như mặt biển phẳng lặng.'
              : phase === 'inhale'
              ? 'Hít vào sâu khi sóng dâng lên...'
              : 'Thở ra chậm rãi khi sóng lùi xa...'}
          </p>
        </div>

        {/* Action Row matching design */}
        <div className="flex items-center justify-between pt-2 border-t border-surface-container/60">
          {/* Always prominent Skip Button */}
          <button
            type="button"
            onClick={handleSkip}
            className="font-label-md text-label-md text-on-surface-variant hover:text-secondary-fixed px-4 py-2 rounded-full transition-colors font-medium"
          >
            Bỏ qua
          </button>

          {isDone ? (
            <button
              type="button"
              onClick={onClose}
              className="px-6 py-2.5 rounded-full bg-primary-container text-on-primary font-semibold font-label-lg text-label-lg shadow-[0_0_20px_rgba(95,209,198,0.35)] active:scale-95 transition-transform"
            >
              Hoàn tất
            </button>
          ) : (
            <button
              type="button"
              onClick={togglePlayPause}
              className="px-6 py-2.5 rounded-full bg-primary-container text-on-primary font-semibold font-label-lg text-label-lg shadow-[0_0_20px_rgba(95,209,198,0.35)] flex items-center space-x-2 active:scale-95 transition-transform"
            >
              <span className="material-symbols-outlined text-[18px]">
                {isActive ? 'pause' : 'play_arrow'}
              </span>
              <span>{isActive ? 'Tạm dừng' : 'Bắt đầu thở'}</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
