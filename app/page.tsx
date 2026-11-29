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
import { OceanWorld } from '@/components/OceanWorld';
import { GlobalChatModal } from '@/components/GlobalChatModal';
import { SeaAnnouncementBanner } from '@/components/SeaAnnouncementBanner';
import { SupportModal } from '@/components/SupportModal';
import { NetFishingOverlay } from '@/components/NetFishingOverlay';
import { AdminLoginModal } from '@/components/AdminLoginModal';

export default function HomePage() {
  const [deviceId, setDeviceId] = useState<string>('');
  const [driftCount, setDriftCount] = useState<number>(128);
  const [selectedMood, setSelectedMood] = useState<string | null>(null);
  const [moodCommunityText, setMoodCommunityText] = useState<string | null>(null);
  const [moodFeedback, setMoodFeedback] = useState<string>('');
  const [isAudioPlaying, setIsAudioPlaying] = useState<boolean>(false);
  const [showSoundToast, setShowSoundToast] = useState<boolean>(false);
  const audioRef = React.useRef<HTMLAudioElement | null>(null);

  // Modals state
  const [isWriteOpen, setIsWriteOpen] = useState(false);
  const [isFishOpen, setIsFishOpen] = useState(false);
  const [isNetDropping, setIsNetDropping] = useState(false);
  const [isGlobalChatOpen, setIsGlobalChatOpen] = useState(false);
  const [isTimedOpen, setIsTimedOpen] = useState(false);
  const [isJourneyOpen, setIsJourneyOpen] = useState(false);
  const [isJournalOpen, setIsJournalOpen] = useState(false);
  const [isBreathingOpen, setIsBreathingOpen] = useState(false);
  const [isSosOpen, setIsSosOpen] = useState(false);
  const [isSupportOpen, setIsSupportOpen] = useState(false);
  const [isSafetySupportOpen, setIsSafetySupportOpen] = useState(false);
  const [isAdminQueueOpen, setIsAdminQueueOpen] = useState(false);
  const [shareBottle, setShareBottle] = useState<Bottle | null>(null);
  const [reportBottleId, setReportBottleId] = useState<string | null>(null);
  const [isAppealOpen, setIsAppealOpen] = useState(false);
  const [deviceLockStatus, setDeviceLockStatus] = useState<{ isLocked: boolean; reason?: string }>({ isLocked: false });
  const [dockedCount, setDockedCount] = useState<number>(0);
  const [isMoodSheetOpen, setIsMoodSheetOpen] = useState(false);
  const [isMoreMenuOpen, setIsMoreMenuOpen] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [isAdminLoginOpen, setIsAdminLoginOpen] = useState(false);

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

    // Check admin session
    fetch('/api/admin/auth')
      .then(res => res.json())
      .then(data => {
        if (data.authenticated) setIsAdmin(true);
      })
      .catch(() => {});

    // Secret shortcut Ctrl+Shift+A or Cmd+Shift+A
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && (e.key === 'A' || e.key === 'a')) {
        e.preventDefault();
        setIsAdminLoginOpen(true);
      }
    };
    window.addEventListener('keydown', handleKeyDown);

    // Check ?admin=1 query param
    if (typeof window !== 'undefined' && window.location.search.includes('admin=1')) {
      setIsAdminLoginOpen(true);
    }

    return () => window.removeEventListener('keydown', handleKeyDown);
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
    if (audioRef.current) {
      if (audioRef.current.paused) {
        audioRef.current.play()
          .then(() => setIsAudioPlaying(true))
          .catch(() => setIsAudioPlaying(false));
        setShowSoundToast(true);
        setTimeout(() => setShowSoundToast(false), 3500);
      } else {
        audioRef.current.pause();
        setIsAudioPlaying(false);
      }
    } else {
      setIsAudioPlaying(!isAudioPlaying);
      if (!isAudioPlaying) {
        setShowSoundToast(true);
        setTimeout(() => setShowSoundToast(false), 3500);
      }
    }
  };

  const triggerFishBottle = () => {
    if (isNetDropping || isFishOpen) return;
    setIsNetDropping(true);
    setTimeout(() => {
      setIsNetDropping(false);
      setIsFishOpen(true);
    }, 2350);
  };

  const isAnyModalOpen =
    isWriteOpen ||
    isFishOpen ||
    isNetDropping ||
    isGlobalChatOpen ||
    isJourneyOpen ||
    isJournalOpen ||
    isTimedOpen ||
    isSosOpen ||
    isSupportOpen ||
    isSafetySupportOpen ||
    isAdminQueueOpen ||
    isBreathingOpen ||
    isAppealOpen ||
    isMoodSheetOpen ||
    Boolean(shareBottle) ||
    Boolean(reportBottleId);

  return (
    <>
      <div className="relative w-full h-[100dvh] overflow-hidden bg-[#091730] flex flex-col justify-between select-none">
      {/* Top Right Floating Actions Row matching mobile & desktop layout */}
      {!isAnyModalOpen && (
        <div
          className="fixed top-3 right-3 sm:top-4 sm:right-6 z-40 flex items-center gap-1.5 sm:gap-2.5 transition-opacity duration-300"
        >
          {/* 1. Global Chat ("Trò chuyện trên biển") with unread indicator badge */}
          <button
            onClick={() => setIsGlobalChatOpen(true)}
            title="Trò chuyện trên biển (Cộng đồng ẩn danh)"
            aria-label="Trò chuyện trên biển"
            className="relative w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-[#152e4e]/85 hover:bg-[#1b3d68] border border-[#2b588c]/60 shadow-[0_4px_16px_rgba(0,12,28,0.5)] backdrop-blur-md flex items-center justify-center text-cyan-200 hover:text-white transition-all active:scale-95"
          >
            <span className="material-symbols-outlined text-[17px] sm:text-[19px]">forum</span>
            <span className="absolute -top-1 -right-1 w-3.5 h-3.5 sm:w-4 sm:h-4 rounded-full bg-[#00e5ff] text-[#002228] text-[8px] sm:text-[9px] font-bold flex items-center justify-center shadow-xs animate-pulse">
              ●
            </span>
          </button>

          {/* 2. Scroll note button (Nhật ký & Rương thư) */}
          <button
            onClick={() => setIsJournalOpen(true)}
            title="Nhật ký & Rương thư"
            aria-label="Nhật ký"
            className="relative w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-[#152e4e]/85 hover:bg-[#1b3d68] border border-[#2b588c]/60 shadow-[0_4px_16px_rgba(0,12,28,0.5)] backdrop-blur-md flex items-center justify-center text-amber-200 hover:text-white transition-all active:scale-95"
          >
            <span className="material-symbols-outlined text-[17px] sm:text-[19px]">article</span>
            <span className="absolute -top-1 -right-1 w-3.5 h-3.5 sm:w-4 sm:h-4 rounded-full bg-[#29b6f6] text-white text-[8px] sm:text-[9px] font-bold flex items-center justify-center shadow-xs">
              1
            </span>
          </button>

          {/* 3. Journey chain button (Chai hải trình 5 chặng) */}
          <button
            onClick={() => setIsJourneyOpen(true)}
            title="Chai hải trình trôi dạt"
            aria-label="Chai hải trình"
            className="relative w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-[#152e4e]/85 hover:bg-[#1b3d68] border border-[#2b588c]/60 shadow-[0_4px_16px_rgba(0,12,28,0.5)] backdrop-blur-md flex items-center justify-center text-cyan-200 hover:text-white transition-all active:scale-95"
          >
            <span className="material-symbols-outlined text-[17px] sm:text-[19px]">explore</span>
            {dockedCount > 0 && (
              <span className="absolute -top-1 -right-1 w-3.5 h-3.5 sm:w-4 sm:h-4 rounded-full bg-[#ff5722] text-white text-[8px] sm:text-[9px] font-bold flex items-center justify-center shadow-xs">
                {dockedCount}
              </span>
            )}
          </button>

          {/* 4. Soundscape toggle button (Waves & Rain) */}
          <button
            onClick={handleAudioToggle}
            title={isAudioPlaying ? 'Tắt tiếng sóng biển' : 'Bật tiếng sóng biển & mưa đêm'}
            aria-label="Tiếng sóng biển"
            className={`relative w-8 h-8 sm:w-10 sm:h-10 rounded-full border shadow-[0_4px_16px_rgba(0,12,28,0.5)] backdrop-blur-md flex items-center justify-center transition-all active:scale-95 ${
              isAudioPlaying
                ? 'bg-primary/25 border-primary text-primary'
                : 'bg-[#152e4e]/85 hover:bg-[#1b3d68] border-[#2b588c]/60 text-pink-200 hover:text-white'
            }`}
          >
            <span className="material-symbols-outlined text-[17px] sm:text-[19px]">
              {isAudioPlaying ? 'waves' : 'volume_up'}
            </span>
            {isAudioPlaying && (
              <span className="absolute inset-0 rounded-full bg-primary/20 animate-ping pointer-events-none"></span>
            )}
          </button>

          {/* 5. Support & Guidance Modal (Matching thutrongchai.pages.dev) */}
          <button
            onClick={() => setIsSupportOpen(true)}
            title="Hỗ trợ & Hướng dẫn đại dương"
            aria-label="Hỗ trợ & Hướng dẫn"
            className="relative w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-[#152e4e]/85 hover:bg-[#1b3d68] border border-cyan-400/50 shadow-[0_4px_16px_rgba(0,12,28,0.5)] backdrop-blur-md flex items-center justify-center text-cyan-200 hover:text-white transition-all active:scale-95"
          >
            <span className="material-symbols-outlined text-[17px] sm:text-[19px]">help_center</span>
          </button>

          {/* 6. Timed Bottles / Capsule Button (Direct on desktop, popover on mobile) */}
          <button
            onClick={() => setIsTimedOpen(true)}
            title="Chai hẹn giờ tương lai"
            aria-label="Chai hẹn giờ"
            className="hidden sm:flex w-10 h-10 rounded-full bg-[#152e4e]/85 hover:bg-[#1b3d68] border border-[#2b588c]/60 shadow-[0_4px_16px_rgba(0,12,28,0.5)] backdrop-blur-md items-center justify-center text-secondary hover:text-white transition-all active:scale-95"
          >
            <span className="material-symbols-outlined text-[18px]">hourglass_top</span>
          </button>

          {/* 7. Admin Queue Button (ONLY VISIBLE TO AUTHENTICATED ADMIN) */}
          {isAdmin && (
            <button
              onClick={() => setIsAdminQueueOpen(true)}
              title="Hàng chờ kiểm duyệt admin & An toàn"
              aria-label="Hàng chờ admin"
              className="w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-[#152e4e]/85 hover:bg-[#1b3d68] border border-cyan-400/60 shadow-[0_0_16px_rgba(143,227,240,0.3)] backdrop-blur-md flex items-center justify-center text-[#8fe3f0] hover:text-white transition-all active:scale-95"
            >
              <span className="material-symbols-outlined text-[17px] sm:text-[18px]">admin_panel_settings</span>
            </button>
          )}

          {/* Mobile More Actions Menu Toggle */}
          <div className="relative sm:hidden">
            <button
              onClick={() => setIsMoreMenuOpen(!isMoreMenuOpen)}
              title="Tùy chọn khác"
              aria-label="Tùy chọn khác"
              className="w-8 h-8 rounded-full bg-[#152e4e]/85 hover:bg-[#1b3d68] border border-[#2b588c]/60 shadow-[0_4px_16px_rgba(0,12,28,0.5)] backdrop-blur-md flex items-center justify-center text-cyan-200 transition-all active:scale-95"
            >
              <span className="material-symbols-outlined text-[17px]">more_horiz</span>
            </button>

            {/* Discreet Mobile Floating Popover */}
            {isMoreMenuOpen && (
              <div className="absolute right-0 top-10 w-48 rounded-2xl bg-[#0e243f]/95 border border-[#2b588c]/60 shadow-[0_8px_32px_rgba(0,0,0,0.8)] backdrop-blur-xl p-1.5 flex flex-col gap-1 z-50 animate-fade-in">
                <button
                  onClick={() => {
                    setIsMoreMenuOpen(false);
                    setIsTimedOpen(true);
                  }}
                  className="w-full px-3 py-2 rounded-xl hover:bg-[#18395f] flex items-center gap-2 text-xs text-secondary hover:text-white transition-all text-left"
                >
                  <span className="material-symbols-outlined text-[16px] text-amber-200">hourglass_top</span>
                  <span>Chai hẹn giờ tương lai</span>
                </button>
                <button
                  onClick={() => {
                    setIsMoreMenuOpen(false);
                    setIsBreathingOpen(true);
                  }}
                  className="w-full px-3 py-2 rounded-xl hover:bg-[#18395f] flex items-center gap-2 text-xs text-secondary hover:text-white transition-all text-left"
                >
                  <span className="material-symbols-outlined text-[16px] text-cyan-300">air</span>
                  <span>Bài tập thở 1 phút</span>
                </button>
                {isAdmin && (
                  <button
                    onClick={() => {
                      setIsMoreMenuOpen(false);
                      setIsAdminQueueOpen(true);
                    }}
                    className="w-full px-3 py-2 rounded-xl hover:bg-[#18395f] flex items-center gap-2 text-xs text-[#8fe3f0] hover:text-white transition-all text-left"
                  >
                    <span className="material-symbols-outlined text-[16px] text-[#8fe3f0]">admin_panel_settings</span>
                    <span>Kiểm duyệt & An toàn</span>
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Device Lock Alert Banner */}
      {deviceLockStatus.isLocked && (
        <div className="fixed top-16 inset-x-4 z-50 p-4 rounded-2xl bg-red-950/90 border border-red-500/60 text-red-200 flex items-start justify-between gap-3 shadow-[0_8px_32px_rgba(0,0,0,0.8)] backdrop-blur-xl max-w-md mx-auto animate-fade-in">
          <div className="flex items-start gap-2.5">
            <span className="material-symbols-outlined text-[22px] mt-0.5 text-red-400">lock</span>
            <div className="flex flex-col text-xs leading-relaxed font-serif">
              <span className="font-semibold text-sm text-red-100">Thiết bị đang bị tạm khóa</span>
              <span className="text-red-200/80">{deviceLockStatus.reason}</span>
            </div>
          </div>
          <button
            onClick={() => setIsAppealOpen(true)}
            className="px-3.5 py-1.5 rounded-full bg-[#152e4e] hover:bg-[#1b3d68] border border-[#2b588c]/60 text-[#cfe6f5] text-xs font-serif shrink-0 transition-all active:scale-95"
          >
            Khiếu nại
          </button>
        </div>
      )}

      {/* Discreet Audio Toast */}
      {showSoundToast && (
        <div className="fixed top-16 left-1/2 -translate-x-1/2 z-50 px-4 py-2 rounded-full bg-[#0a1e36]/90 border border-[#8fe3f0]/30 backdrop-blur-lg flex items-center gap-2 shadow-xl animate-fade-in pointer-events-none">
          <span className="material-symbols-outlined text-[16px] text-[#8fe3f0]">waves</span>
          <span className="text-[#cfe6f5] font-serif text-xs">
            Đang mở: Tiếng sóng biển & mưa đêm tĩnh lặng
          </span>
        </div>
      )}

      {/* Audio element for real ambient ocean waves matching thutrongchai.pages.dev */}
      <audio ref={audioRef} id="bgMusic" loop preload="none" src="/songbien.mp3" />

      {/* Unified 60fps Hardware-Accelerated Ocean World matching thutrongchai.pages.dev */}
      <OceanWorld
        driftCount={driftCount}
        onFishBottle={triggerFishBottle}
        onWriteBottle={() => setIsWriteOpen(true)}
        onOpenMoodSheet={() => setIsMoodSheetOpen(true)}
        selectedMoodLabel={selectedMood ? MOODS.find(m => m.id === selectedMood)?.label : null}
        isModalOpen={isAnyModalOpen}
        announcementBanner={!isAnyModalOpen ? <SeaAnnouncementBanner /> : null}
      />

      {/* SVG Fishing Net Animation */}
      <NetFishingOverlay isDropping={isNetDropping} />

      {/* P1(a): Slide-up Mood Check-in Sheet */}
      {isMoodSheetOpen && (
        <div className="fixed inset-0 z-50 bg-[#07152b]/85 backdrop-blur-md flex items-end justify-center p-3 sm:p-4 animate-fade-in">
          <div className="w-full max-w-sm rounded-3xl bg-[#0e243f]/95 border border-[#2b588c]/60 p-5 shadow-[0_-12px_48px_rgba(0,10,24,0.8)] backdrop-blur-2xl flex flex-col">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <span className="text-lg">🌿</span>
                <span className="font-serif text-base sm:text-lg text-[#cfe6f5] font-normal">Hôm nay bạn thế nào?</span>
              </div>
              <button
                onClick={() => setIsMoodSheetOpen(false)}
                className="w-8 h-8 rounded-full bg-[#152e4e]/85 hover:bg-[#1b3d68] border border-[#2b588c]/60 flex items-center justify-center text-cyan-200 hover:text-white transition-all active:scale-95"
              >
                <span className="material-symbols-outlined text-[18px]">close</span>
              </button>
            </div>

            {/* 6 Mood Selection Chips Grid */}
            <div
              aria-label="Chọn tâm trạng của bạn hôm nay"
              className="grid grid-cols-3 gap-2.5 w-full mb-3"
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
                    className={`flex flex-col items-center justify-center py-3 px-2 rounded-2xl backdrop-blur-md transition-all duration-200 active:scale-95 text-center ${
                      isSelected
                        ? 'bg-[#8fe3f0]/25 text-[#8fe3f0] border border-[#8fe3f0] shadow-[0_0_12px_rgba(143,227,240,0.35)] scale-105 font-semibold'
                        : 'bg-[#061426]/70 border border-[#2b588c]/40 text-[#cfe6f5]/75 hover:bg-[#152e4e]/70'
                    }`}
                  >
                    <span className="text-lg mb-1">{m.emoji}</span>
                    <span
                      className={`text-xs font-serif transition-colors ${
                        isSelected ? 'text-[#8fe3f0]' : 'text-[#cfe6f5]/80'
                      }`}
                    >
                      {m.label}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Community count feedback */}
            {moodCommunityText && (
              <div className="p-3 rounded-2xl bg-[#061426]/80 border border-[#2b588c]/40 text-center flex flex-col items-center gap-1 mb-3">
                <span className="text-xs text-[#8fe3f0] font-serif font-medium">{moodCommunityText}</span>
                {moodFeedback && (
                  <span className="text-[11px] text-cyan-200/70 font-serif italic">{moodFeedback}</span>
                )}
              </div>
            )}

            <button
              onClick={() => setIsMoodSheetOpen(false)}
              className="w-full py-2.5 rounded-full font-serif text-sm border border-[#8fe3f0]/45 bg-[#0a1f44]/80 text-[#cfe6f5] hover:bg-[#8fe3f0]/25 shadow-[0_0_20px_rgba(143,227,240,0.25)] font-semibold transition-all active:scale-95"
            >
              Xong
            </button>
          </div>
        </div>
      )}
    </div>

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

      <SupportModal
        isOpen={isSupportOpen}
        onClose={() => setIsSupportOpen(false)}
        deviceId={deviceId}
        isLocked={deviceLockStatus.isLocked}
        lockReason={deviceLockStatus.reason}
        onOpenAppeal={() => setIsAppealOpen(true)}
      />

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

      <GlobalChatModal
        isOpen={isGlobalChatOpen}
        onClose={() => setIsGlobalChatOpen(false)}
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

      <AdminLoginModal
        isOpen={isAdminLoginOpen}
        onClose={() => setIsAdminLoginOpen(false)}
        onSuccess={() => {
          setIsAdmin(true);
          setIsAdminQueueOpen(true);
        }}
      />
    </>
  );
}
