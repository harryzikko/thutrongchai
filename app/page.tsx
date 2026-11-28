'use client';

import React, { useState, useEffect } from 'react';
import { MOODS } from '@/lib/constants';
import { MoodType, Bottle } from '@/lib/types';
import { getOrCreateDeviceId } from '@/lib/device';
import { WriteBottleModal } from '@/components/WriteBottleModal';
import { FishBottleModal } from '@/components/FishBottleModal';
import { ShareCardModal } from '@/components/ShareCardModal';
import { ReportModal } from '@/components/ReportModal';
import { SosModal } from '@/components/SosModal';
import { AppealModal } from '@/components/AppealModal';
import { SafetySupportModal } from '@/components/SafetySupportModal';
import { AdminQueueModal } from '@/components/AdminQueueModal';
import { TimedBottlesModal } from '@/components/TimedBottlesModal';
import { JourneyModal } from '@/components/JourneyModal';
import { JournalModal } from '@/components/JournalModal';
import { BreathingExerciseModal } from '@/components/BreathingExerciseModal';

export default function HomePage() {
  const [deviceId, setDeviceId] = useState<string>('');
  const [driftCount, setDriftCount] = useState<number>(128);
  const [selectedMood, setSelectedMood] = useState<string | null>(null);
  const [moodCommunityText, setMoodCommunityText] = useState<string | null>(null);
  const [moodFeedback, setMoodFeedback] = useState<string>('');
  const [isAudioPlaying, setIsAudioPlaying] = useState<boolean>(false);
  const [showSoundToast, setShowSoundToast] = useState<boolean>(false);

  // Modals state
  const [isWriteOpen, setIsWriteOpen] = useState(false);
  const [isFishOpen, setIsFishOpen] = useState(false);
  const [isTimedOpen, setIsTimedOpen] = useState(false);
  const [isJourneyOpen, setIsJourneyOpen] = useState(false);
  const [isJournalOpen, setIsJournalOpen] = useState(false);
  const [isBreathingOpen, setIsBreathingOpen] = useState(false);
  const [isSosOpen, setIsSosOpen] = useState(false);
  const [isSafetySupportOpen, setIsSafetySupportOpen] = useState(false);
  const [isAdminQueueOpen, setIsAdminQueueOpen] = useState(false);
  const [shareBottle, setShareBottle] = useState<Bottle | null>(null);
  const [reportBottleId, setReportBottleId] = useState<string | null>(null);
  const [isAppealOpen, setIsAppealOpen] = useState(false);
  const [deviceLockStatus, setDeviceLockStatus] = useState<{ isLocked: boolean; reason?: string }>({ isLocked: false });
  const [dockedCount, setDockedCount] = useState<number>(0);

  useEffect(() => {
    const id = getOrCreateDeviceId();
    setDeviceId(id);

    // Fetch active bottle count and device status
    fetch('/api/bottles?action=count')
      .then(res => res.json())
      .then(data => {
        if (data.activeCount) setDriftCount(data.activeCount);
      })
      .catch(() => {});

    fetch(`/api/devices?deviceId=${id}`)
      .then(res => res.json())
      .then(data => {
        if (data.isLocked) {
          setDeviceLockStatus({ isLocked: true, reason: data.reason });
        }
      })
      .catch(() => {});

    // Check docked journey bottles
    fetch(`/api/bottles?action=docked&deviceId=${id}`)
      .then(res => res.json())
      .then(data => {
        if (data.bottles) {
          const docked = data.bottles.filter((b: Bottle) => b.status === 'docked');
          setDockedCount(docked.length);
        }
      })
      .catch(() => {});
  }, []);

  // P1(a): Select Daily Mood
  const handleMoodSelect = async (moodItem: typeof MOODS[0]) => {
    setSelectedMood(moodItem.id);
    setMoodFeedback(moodItem.feedbackSentence);

    if (!deviceId) return;

    try {
      const res = await fetch('/api/mood', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ deviceId, mood: moodItem.label })
      });
      const data = await res.json();
      if (res.ok) {
        setMoodCommunityText(data.displayMessage);
      }
    } catch (e) {
      console.warn('Mood check-in failed:', e);
    }
  };

  const handleAudioToggle = () => {
    setIsAudioPlaying(!isAudioPlaying);
    if (!isAudioPlaying) {
      setShowSoundToast(true);
      setTimeout(() => setShowSoundToast(false), 3500);
    }
  };

  return (
    <>
      {/* Top Header matching design/home */}
      <header className="fixed top-0 inset-x-0 z-40 bg-surface-container-lowest/80 backdrop-blur-xl pt-safe shadow-[0_4px_24px_rgba(0,0,0,0.35)]">
        <div className="h-16 px-margin flex items-center justify-between">
          <div className="flex items-center gap-space-sm">
            <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center text-primary">
              <span className="material-symbols-outlined text-[20px]">water_bottle</span>
            </div>
            <div className="flex flex-col">
              <span className="font-label-sm text-label-sm text-primary tracking-widest uppercase">
                Thư Trong Chai
              </span>
              <span className="font-headline-sm text-headline-sm text-on-surface font-semibold leading-tight">
                Ocean Feed
              </span>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setIsAdminQueueOpen(true)}
              title="Hàng chờ kiểm duyệt admin & An toàn"
              aria-label="Hàng chờ admin"
              className="w-8 h-8 rounded-full bg-surface-container flex items-center justify-center text-on-surface-variant hover:text-primary transition-colors"
            >
              <span className="material-symbols-outlined text-[18px]">admin_panel_settings</span>
            </button>
            <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center">
              <span className="material-symbols-outlined text-on-primary text-[18px]">person</span>
            </div>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="flex-1 flex flex-col relative w-full pt-20 pb-28 px-margin bg-surface max-w-lg mx-auto">
        {/* Device Lock Alert Banner */}
        {deviceLockStatus.isLocked && (
          <div className="mb-4 p-4 rounded-2xl bg-error-container/40 border border-error/30 text-error flex items-start justify-between gap-3 shadow-lg">
            <div className="flex items-start gap-2">
              <span className="material-symbols-outlined text-[22px] mt-0.5">lock</span>
              <div className="flex flex-col text-xs leading-relaxed">
                <span className="font-bold text-sm">Thiết bị đang bị tạm khóa</span>
                <span>{deviceLockStatus.reason}</span>
              </div>
            </div>
            <button
              onClick={() => setIsAppealOpen(true)}
              className="px-3 py-1.5 rounded-full bg-surface-container text-secondary text-xs font-semibold shrink-0"
            >
              Khiếu nại
            </button>
          </div>
        )}

        <div className="flex flex-col w-full relative pb-6 select-none overflow-hidden">
          {/* Ambient Atmospheric Backlight Glows */}
          <div className="absolute -top-12 left-1/2 -translate-x-1/2 w-72 h-72 rounded-full bg-primary/10 blur-[80px] pointer-events-none -z-10"></div>
          <div className="absolute top-48 -right-20 w-60 h-60 rounded-full bg-tertiary-container/15 blur-[90px] pointer-events-none -z-10"></div>
          <div className="absolute top-96 -left-24 w-64 h-64 rounded-full bg-primary-container/10 blur-[100px] pointer-events-none -z-10"></div>

          {/* Top Action & Presence Bar */}
          <div className="flex items-center justify-between gap-gutter-sm pt-2 mb-space-lg w-full">
            {/* Live Floating Drift Status Pill */}
            <div className="inline-flex items-center gap-space-xs px-3.5 py-1.5 rounded-full bg-surface-container/60 backdrop-blur-md shadow-sm">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-primary"></span>
              </span>
              <span className="text-secondary font-label-md text-label-md tracking-tight">
                Hôm nay có <strong className="text-primary font-semibold">{driftCount}</strong> chai đang trôi
              </span>
            </div>

            {/* Sanctuary Controls (Soundscape + SOS Care) */}
            <div className="flex items-center gap-space-xs">
              <button
                onClick={handleAudioToggle}
                aria-label="Bật tiếng sóng biển và mưa đêm"
                className={`relative group w-10 h-10 rounded-full bg-surface-container/60 backdrop-blur-md flex items-center justify-center transition-colors duration-300 ${
                  isAudioPlaying ? 'text-primary' : 'text-secondary hover:text-primary'
                }`}
              >
                <span className="material-symbols-outlined text-[20px]">
                  {isAudioPlaying ? 'waves' : 'volume_up'}
                </span>
                {isAudioPlaying && (
                  <span className="absolute inset-0 rounded-full bg-primary/20 animate-ping"></span>
                )}
              </button>

              <button
                onClick={() => setIsSosOpen(true)}
                aria-label="Đường dây nâng đỡ cảm xúc an toàn"
                className="w-10 h-10 rounded-full bg-surface-container/60 backdrop-blur-md flex items-center justify-center text-secondary hover:text-primary transition-colors duration-300"
              >
                <span className="material-symbols-outlined text-[20px]">support</span>
              </button>
            </div>
          </div>

          {/* Discreet Audio Toast */}
          {showSoundToast && (
            <div className="mb-space-md mx-auto px-4 py-2 rounded-full bg-surface-container-high/90 backdrop-blur-lg flex items-center gap-space-xs shadow-md animate-fade-in">
              <span className="material-symbols-outlined text-[16px] text-primary">waves</span>
              <span className="text-secondary font-label-sm text-label-sm">
                Đang mở: Tiếng sóng biển & mưa đêm tĩnh lặng
              </span>
            </div>
          )}

          {/* Central Visual Section: Moonlit Bottle Impression */}
          <div className="relative flex flex-col items-center justify-center mt-space-xs mb-space-lg text-center">
            <div className="relative w-full max-w-[320px] h-48 flex items-center justify-center mb-space-sm">
              <div className="absolute top-2 w-24 h-24 rounded-full bg-secondary-fixed/15 blur-xl"></div>
              {/* Crescent Moon */}
              <div className="absolute top-2 right-12 w-10 h-10 opacity-90">
                <svg className="w-full h-full text-secondary-fixed" fill="none" viewBox="0 0 40 40">
                  <path
                    d="M28 8C20 8 13 14 13 22C13 30 19 35 27 36C18 38 7 31 7 20C7 10 16 4 28 8Z"
                    fill="currentColor"
                    fillOpacity="0.85"
                  />
                  <circle className="animate-pulse" cx="28" cy="18" fill="#7dede2" r="1.5" />
                  <circle cx="34" cy="24" fill="#d6e3ff" r="1" />
                </svg>
              </div>

              {/* Glowing Glass Bottle Artwork Container */}
              <div className="w-44 h-44 rounded-full overflow-hidden relative flex items-center justify-center bg-surface-container-low/40 shadow-inner backdrop-blur-sm border border-primary/20">
                <div className="relative flex flex-col items-center justify-center text-primary">
                  <span className="material-symbols-outlined text-[64px] drop-shadow-[0_0_20px_rgba(95,209,198,0.6)] animate-pulse">
                    water_bottle
                  </span>
                  <div className="w-16 h-1 bg-primary/40 rounded-full blur-xs mt-1"></div>
                </div>
                <div className="absolute inset-0 bg-gradient-to-t from-surface via-transparent to-transparent opacity-80 pointer-events-none"></div>
              </div>
            </div>

            {/* Poetic Headings */}
            <div className="flex flex-col items-center px-gutter-sm max-w-sm">
              <span className="font-headline-lg text-headline-lg text-on-surface tracking-tight mb-space-xs font-semibold drop-shadow-[0_2px_16px_rgba(125,237,226,0.25)]">
                Thư Trong Chai
              </span>
              <p className="font-body-md text-body-md text-secondary leading-relaxed text-center">
                Nói với biển cả. Sẽ không ai biết là bạn.
              </p>
            </div>
          </div>

          {/* P1(a): Mood Check-in Section: "Hôm nay bạn thế nào?" */}
          <div className="w-full flex flex-col mb-space-xl">
            <div className="flex items-center justify-between mb-space-md px-1">
              <h2 className="font-headline-sm text-headline-sm text-on-surface font-medium flex items-center gap-space-xs">
                <span>Hôm nay bạn thế nào?</span>
              </h2>
              <span className="font-label-sm text-label-sm text-on-surface-variant">
                Chọn một tâm trạng
              </span>
            </div>

            {/* 6 Mood Selection Chips Grid */}
            <div
              aria-label="Chọn tâm trạng của bạn hôm nay"
              className="grid grid-cols-3 gap-gutter-sm w-full"
              role="radiogroup"
            >
              {MOODS.map((m) => {
                const isSelected = selectedMood === m.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    role="radio"
                    aria-checked={isSelected}
                    onClick={() => handleMoodSelect(m)}
                    className={`flex flex-col items-center justify-center py-3 px-2 rounded-xl backdrop-blur-md transition-all duration-300 active:scale-95 group text-center ${
                      isSelected
                        ? 'bg-primary/20 shadow-[0_0_16px_rgba(95,209,198,0.25)] ring-1 ring-primary/40'
                        : 'bg-surface-container/70 hover:bg-surface-container-high'
                    }`}
                  >
                    <span className="text-lg mb-1 transition-transform group-hover:scale-110">
                      {m.emoji}
                    </span>
                    <span
                      className={`font-label-md text-label-md transition-colors ${
                        isSelected
                          ? 'text-primary font-semibold'
                          : 'text-secondary group-hover:text-primary'
                      }`}
                    >
                      {m.label}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* P1(a): Community Count & Feedback */}
            {moodCommunityText && (
              <div className="mt-3 p-3 rounded-xl bg-surface-container/80 backdrop-blur-md border border-primary/20 text-center animate-fade-in flex flex-col items-center gap-1">
                <span className="font-label-md text-primary font-medium">
                  {moodCommunityText}
                </span>
                {moodFeedback && (
                  <span className="font-body-sm text-secondary/80 text-xs">
                    {moodFeedback}
                  </span>
                )}
              </div>
            )}
          </div>

          {/* Bottom Primary Actions Area */}
          <div className="w-full flex flex-col items-center gap-space-md">
            {/* Primary CTA: "Thả xuống biển" */}
            <button
              onClick={() => setIsWriteOpen(true)}
              disabled={deviceLockStatus.isLocked}
              className="group relative w-full h-14 rounded-full bg-primary-container hover:bg-primary text-on-primary font-headline-sm text-headline-sm font-semibold flex items-center justify-center gap-space-sm shadow-[0_8px_30px_rgba(95,209,198,0.35)] transition-all duration-300 active:scale-[0.98] disabled:opacity-50"
            >
              <span className="material-symbols-outlined text-[24px] transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:rotate-12">
                send
              </span>
              <span>Thả xuống biển</span>
              <span className="absolute inset-0 rounded-full bg-primary/20 blur-md pointer-events-none group-hover:opacity-100 transition-opacity"></span>
            </button>

            {/* Secondary serendipity CTA: "Vớt một chai trôi dạt" (P1(b)) */}
            <button
              onClick={() => setIsFishOpen(true)}
              className="w-full h-12 rounded-full bg-surface-container-high/60 backdrop-blur-xl text-secondary hover:text-on-surface font-label-lg text-label-lg font-medium flex items-center justify-center gap-space-sm transition-all duration-300 active:scale-[0.98] shadow-sm hover:bg-surface-container-high"
            >
              <span className="material-symbols-outlined text-[20px] text-primary">
                sailing
              </span>
              <span>Vớt một chai trôi dạt</span>
            </button>

            {/* Time-Capsule & Journey Links */}
            <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
              <button
                onClick={() => setIsTimedOpen(true)}
                className="inline-flex items-center gap-space-xs py-2 px-3 rounded-full bg-surface-container/60 text-secondary-fixed hover:text-primary transition-colors duration-200 group border border-outline-variant/30 text-xs"
              >
                <span className="material-symbols-outlined text-[16px] text-primary transition-transform group-hover:rotate-45">
                  hourglass_top
                </span>
                <span className="font-label-md text-label-md">
                  Chai hẹn giờ
                </span>
              </button>

              <button
                onClick={() => setIsJournalOpen(true)}
                className="inline-flex items-center gap-space-xs py-2 px-3.5 rounded-full bg-surface-container/60 text-secondary-fixed hover:text-primary transition-colors duration-200 group border border-outline-variant/30 text-xs relative"
              >
                <span className="material-symbols-outlined text-[16px] text-primary">
                  ssid_chart
                </span>
                <span className="font-label-md text-label-md">
                  Nhật ký & Sóng cảm xúc
                </span>
                {dockedCount > 0 && (
                  <span className="flex h-2 w-2 relative">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-primary"></span>
                  </span>
                )}
              </button>
            </div>
          </div>
        </div>
      </main>

      {/* Bottom Navigation matching design/home */}
      <nav
        className="fixed bottom-0 inset-x-0 z-40 pb-safe bg-surface-container-lowest/85 backdrop-blur-2xl shadow-[0_-8px_32px_rgba(0,0,0,0.45)] border-t border-surface-container/40"
      >
        <div className="flex justify-around items-center h-20 px-space-md max-w-lg mx-auto">
          <button
            type="button"
            className="flex flex-col items-center justify-center min-w-[44px] min-h-[44px] px-space-sm py-space-xs text-primary font-semibold drop-shadow-[0_0_12px_rgba(95,209,198,0.4)]"
          >
            <span className="material-symbols-outlined text-[24px]">waves</span>
            <span className="font-label-sm text-label-sm mt-space-xs">Biển</span>
          </button>
          <button
            type="button"
            onClick={() => setIsJournalOpen(true)}
            className="flex flex-col items-center justify-center min-w-[44px] min-h-[44px] px-space-sm py-space-xs text-on-surface-variant hover:text-on-surface transition-all duration-300 relative"
          >
            <span className="material-symbols-outlined text-[24px]">history_edu</span>
            <span className="font-label-sm text-label-sm mt-space-xs">Nhật ký</span>
            {dockedCount > 0 && (
              <span className="absolute top-1 right-2 w-2 h-2 rounded-full bg-primary"></span>
            )}
          </button>
          <button
            type="button"
            onClick={() => setIsSafetySupportOpen(true)}
            className="flex flex-col items-center justify-center min-w-[44px] min-h-[44px] px-space-sm py-space-xs text-on-surface-variant hover:text-on-surface transition-all duration-300"
          >
            <span className="material-symbols-outlined text-[24px]">explore</span>
            <span className="font-label-sm text-label-sm mt-space-xs">Hỗ trợ</span>
          </button>
        </div>
      </nav>

      {/* Modals */}
      <WriteBottleModal
        isOpen={isWriteOpen}
        onClose={() => setIsWriteOpen(false)}
        deviceId={deviceId}
        onSafetyHeld={() => setIsSafetySupportOpen(true)}
        onShowBreathingExercise={() => setIsBreathingOpen(true)}
        onSuccess={() => {
          fetch('/api/bottles?action=count')
            .then(res => res.json())
            .then(data => {
              if (data.activeCount) setDriftCount(data.activeCount);
            });
        }}
      />

      <FishBottleModal
        isOpen={isFishOpen}
        onClose={() => setIsFishOpen(false)}
        deviceId={deviceId}
        onOpenShareCard={(bottle) => setShareBottle(bottle)}
        onOpenReport={(id) => setReportBottleId(id)}
        onSafetyHeld={() => setIsSafetySupportOpen(true)}
      />

      {shareBottle && (
        <ShareCardModal
          bottle={shareBottle}
          isOpen={!!shareBottle}
          onClose={() => setShareBottle(null)}
        />
      )}

      {reportBottleId && (
        <ReportModal
          bottleId={reportBottleId}
          reporterDevice={deviceId}
          isOpen={!!reportBottleId}
          onClose={() => setReportBottleId(null)}
          onSuccess={() => {
            // refresh
          }}
        />
      )}

      <SosModal
        isOpen={isSosOpen}
        onClose={() => setIsSosOpen(false)}
      />

      <SafetySupportModal
        isOpen={isSafetySupportOpen}
        onClose={() => setIsSafetySupportOpen(false)}
      />

      <AdminQueueModal
        isOpen={isAdminQueueOpen}
        onClose={() => setIsAdminQueueOpen(false)}
      />

      <JourneyModal
        isOpen={isJourneyOpen}
        onClose={() => setIsJourneyOpen(false)}
        deviceId={deviceId}
        onOpenShareCard={(b) => setShareBottle(b)}
      />

      <JournalModal
        isOpen={isJournalOpen}
        onClose={() => setIsJournalOpen(false)}
        deviceId={deviceId}
        onOpenBottle={(b) => {
          setIsJourneyOpen(true);
        }}
        onOpenWrite={() => setIsWriteOpen(true)}
      />

      <BreathingExerciseModal
        isOpen={isBreathingOpen}
        onClose={() => setIsBreathingOpen(false)}
      />

      <TimedBottlesModal
        isOpen={isTimedOpen}
        onClose={() => setIsTimedOpen(false)}
        deviceId={deviceId}
      />

      <AppealModal
        deviceId={deviceId}
        isOpen={isAppealOpen}
        onClose={() => setIsAppealOpen(false)}
        onSubmitted={() => {
          setDeviceLockStatus({ isLocked: false });
        }}
      />
    </>
  );
}
