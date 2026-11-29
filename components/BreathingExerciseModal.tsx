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
    <div className="fixed inset-0 z-[110] bg-[#07152b]/95 backdrop-blur-2xl flex items-center justify-center p-4">
      <div className="relative w-full max-w-md rounded-3xl bg-[#0e243f]/95 border border-[#2b588c]/60 p-6 shadow-[0_12px_48px_rgba(0,10,24,0.7)] backdrop-blur-2xl overflow-hidden animate-fade-in flex flex-col justify-between">
        {/* Subtle Ambient Bioluminescent Orbs */}
        <div className="absolute -top-16 -right-16 w-48 h-48 bg-[#8fe3f0]/15 rounded-full blur-3xl pointer-events-none"></div>
        <div className="absolute -bottom-16 -left-16 w-52 h-52 bg-[#5fd1c6]/15 rounded-full blur-3xl pointer-events-none"></div>

        {/* Header Bar */}
        <div className="flex items-center justify-between pb-3 border-b border-[#2b588c]/40">
          <div className="flex items-center space-x-2">
            <span className="material-symbols-outlined text-[#8fe3f0] text-[22px]">air</span>
            <h3 className="font-serif text-base sm:text-lg text-[#cfe6f5] font-normal tracking-wide">
              Bài tập thở 1 phút cùng sóng
            </h3>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={toggleSound}
              className={`flex items-center space-x-1 px-3 py-1 rounded-full text-xs font-serif transition-all ${
                isSoundOn
                  ? 'bg-[#8fe3f0]/20 text-[#8fe3f0] border border-[#8fe3f0]/40'
                  : 'bg-[#152e4e]/80 border border-[#2b588c]/50 text-cyan-200/50'
              }`}
            >
              <span className="material-symbols-outlined text-[15px]">
                {isSoundOn ? 'volume_up' : 'volume_off'}
              </span>
              <span className="text-[11px]">Sóng vỗ</span>
            </button>
            <button
              type="button"
              onClick={handleSkip}
              aria-label="Đóng"
              className="w-9 h-9 rounded-full bg-[#152e4e]/85 hover:bg-[#1b3d68] border border-[#2b588c]/60 text-cyan-200 hover:text-white flex items-center justify-center transition-all active:scale-95"
            >
              <span className="material-symbols-outlined text-[18px]">close</span>
            </button>
          </div>
        </div>

        <p className="font-serif italic text-xs sm:text-sm text-cyan-100/80 mt-3 text-center">
          Điều hòa nhịp tim theo nhịp thủy triều đêm dịu mát.
        </p>

        {/* Pulsing Radial Ocean Wave Interactive Guide */}
        <div className="flex flex-col items-center justify-center my-6 relative py-4">
          {/* Outermost halo */}
          <div
            className={`w-56 h-56 rounded-full flex items-center justify-center transition-all duration-1000 ease-in-out ${
              phase === 'inhale' && isActive
                ? 'bg-[#8fe3f0]/15 scale-110 shadow-[0_0_40px_rgba(143,227,240,0.25)]'
                : 'bg-[#8fe3f0]/5 scale-95'
            }`}
          >
            {/* Middle halo */}
            <div
              className={`w-44 h-44 rounded-full flex items-center justify-center transition-all duration-1000 ease-in-out ${
                phase === 'inhale' && isActive
                  ? 'bg-[#8fe3f0]/25 scale-105'
                  : 'bg-[#8fe3f0]/10 scale-90'
              }`}
            >
              {/* Core breathing pearl */}
              <div
                className={`w-32 h-32 rounded-full bg-[#0a1f44]/90 border border-[#8fe3f0]/40 flex flex-col items-center justify-center shadow-[0_0_30px_rgba(143,227,240,0.3)] text-center p-2 transition-transform duration-1000 ${
                  isDone
                    ? 'scale-100 ring-2 ring-[#8fe3f0]/60'
                    : phase === 'inhale' && isActive
                    ? 'scale-115'
                    : 'scale-90'
                }`}
              >
                <span className="material-symbols-outlined text-[#8fe3f0] text-[28px] animate-pulse">
                  waves
                </span>
                <span className="font-serif text-sm font-medium text-[#cfe6f5] mt-1">
                  {isDone ? 'An yên 🌊' : phase === 'inhale' ? 'Hít vào...' : 'Thở ra...'}
                </span>
                <span className="font-mono text-[11px] text-[#8fe3f0] tracking-widest mt-0.5">
                  {timerFormatted}
                </span>
              </div>
            </div>
          </div>

          <p className="font-serif text-xs text-cyan-200/80 mt-4 italic text-center">
            {isDone
              ? 'Tâm trí bạn giờ đây đã dịu êm như mặt biển phẳng lặng.'
              : phase === 'inhale'
              ? 'Hít vào sâu khi sóng dâng lên...'
              : 'Thở ra chậm rãi khi sóng lùi xa...'}
          </p>
        </div>

        {/* Action Row matching design */}
        <div className="flex items-center justify-between pt-3 border-t border-[#2b588c]/40">
          {/* Always prominent Skip Button */}
          <button
            type="button"
            onClick={handleSkip}
            className="font-serif text-xs sm:text-sm text-cyan-200/70 hover:text-white px-4 py-2 rounded-full transition-colors font-medium"
          >
            Bỏ qua
          </button>

          {isDone ? (
            <button
              type="button"
              onClick={onClose}
              className="py-2.5 px-6 rounded-full font-serif text-sm border border-[#8fe3f0]/45 bg-[#0a1f44]/80 text-[#cfe6f5] hover:bg-[#8fe3f0]/25 shadow-[0_0_20px_rgba(143,227,240,0.25)] active:scale-95 transition-all"
            >
              Hoàn tất
            </button>
          ) : (
            <button
              type="button"
              onClick={togglePlayPause}
              className="py-2.5 px-6 rounded-full font-serif text-sm border border-[#8fe3f0]/45 bg-[#0a1f44]/80 text-[#cfe6f5] hover:bg-[#8fe3f0]/25 shadow-[0_0_20px_rgba(143,227,240,0.25)] flex items-center space-x-2 active:scale-95 transition-all"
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
