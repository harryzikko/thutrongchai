'use client';

import React, { useState, useEffect } from 'react';
import { Bottle } from '@/lib/types';

interface TimedBottlesModalProps {
  isOpen: boolean;
  onClose: () => void;
  deviceId: string;
}

export const TimedBottlesModal: React.FC<TimedBottlesModalProps> = ({
  isOpen,
  onClose,
  deviceId
}) => {
  const [timedBottles, setTimedBottles] = useState<Bottle[]>([]);
  const [selectedBottle, setSelectedBottle] = useState<Bottle | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);

  // Restore Code Flow
  const [isRestoreOpen, setIsRestoreOpen] = useState(false);
  const [restoreInputCode, setRestoreInputCode] = useState('');
  const [restoreError, setRestoreError] = useState<string | null>(null);
  const [restoreSuccess, setRestoreSuccess] = useState<string | null>(null);

  // Due Date Reflection Flow
  const [reflectionText, setReflectionText] = useState('');
  const [isSubmittingReflection, setIsSubmittingReflection] = useState(false);
  const [revealedLetter, setRevealedLetter] = useState<Bottle | null>(null);

  const fetchTimedBottles = async () => {
    if (!deviceId) return;
    setIsLoading(true);
    try {
      const res = await fetch(`/api/bottles/timed?deviceId=${deviceId}`);
      const data = await res.json();
      if (res.ok) {
        setTimedBottles(data.bottles || []);
        if (data.bottles && data.bottles.length > 0 && !selectedBottle) {
          setSelectedBottle(data.bottles[0]);
        }
      }
    } catch (err) {
      console.error('Lỗi tải danh sách chai hẹn giờ:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen) {
      fetchTimedBottles();
    }
  }, [isOpen, deviceId]);

  if (!isOpen) return null;

  // Active bottle stats
  const activeBottle = selectedBottle || (timedBottles.length > 0 ? timedBottles[0] : null);

  const calculateDays = (bottle: Bottle) => {
    const created = new Date(bottle.createdAt).getTime();
    const open = new Date(bottle.openAt || '').getTime();
    const now = Date.now();

    const diffMs = Math.max(0, open - now);
    const totalMs = Math.max(1000, open - created);
    const passedMs = Math.max(0, Math.min(totalMs, now - created));
    const isDue = now >= open;

    const remainingDays = Math.max(0, Math.ceil(diffMs / 86400000));
    const remainingHours = Math.floor(diffMs / 3600000);
    const remainingMinutes = Math.floor((diffMs % 3600000) / 60000);

    const totalHours = Math.max(1, Math.round(totalMs / 3600000));
    const passedHours = Math.max(0, Math.min(totalHours, Math.round(passedMs / 3600000)));

    const totalDays = bottle.durationDays || Math.max(1, Math.round(totalMs / 86400000));
    const passedDays = Math.max(0, Math.min(totalDays, Math.round(passedMs / 86400000)));

    // Formatted label for remaining time
    let remainingLabel = '';
    if (isDue) {
      remainingLabel = 'Đã đến ngày mở!';
    } else if (remainingDays > 1) {
      remainingLabel = `Còn ${remainingDays} ngày`;
    } else if (remainingHours > 0) {
      remainingLabel = `Còn ${remainingHours} giờ ${remainingMinutes > 0 ? remainingMinutes + 'p' : ''}`;
    } else {
      remainingLabel = `Còn ${Math.max(1, remainingMinutes)} phút`;
    }

    // Formatted headline for remaining note
    let headlineText = '';
    if (isDue) {
      headlineText = 'Lá thư hẹn giờ đã đến ngày trở về với bạn!';
    } else if (remainingDays > 1) {
      headlineText = `Còn ${remainingDays} ngày nữa chai này sẽ trở về với bạn.`;
    } else if (remainingHours > 0) {
      headlineText = `Còn ${remainingHours} giờ ${remainingMinutes > 0 ? remainingMinutes + ' phút ' : ''}nữa chai này sẽ trở về với bạn.`;
    } else {
      headlineText = `Còn ${Math.max(1, remainingMinutes)} phút nữa chai này sẽ trở về với bạn.`;
    }

    // Duration label
    let durationLabel = '';
    if (totalMs < 86400000) {
      durationLabel = `${totalHours} giờ`;
    } else {
      durationLabel = `${Math.round(totalDays)} ngày`;
    }

    // Badge label
    const badgeLabel = totalMs < 86400000
      ? `${passedHours} / ${totalHours} giờ`
      : `${passedDays} / ${Math.round(totalDays)} ngày`;

    const progressRatio = Math.min(1, Math.max(0, passedMs / totalMs));

    const openDateString = new Date(open).toLocaleString('vi-VN', {
      hour: '2-digit',
      minute: '2-digit',
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    });

    return {
      totalDays,
      passedDays,
      remainingDays,
      remainingHours,
      remainingMinutes,
      remainingLabel,
      headlineText,
      durationLabel,
      badgeLabel,
      progressRatio,
      openDateString,
      isDue
    };
  };

  const activeStats = activeBottle
    ? calculateDays(activeBottle)
    : {
        totalDays: 100,
        passedDays: 0,
        remainingDays: 100,
        remainingHours: 2400,
        remainingMinutes: 0,
        remainingLabel: 'Còn 100 ngày',
        headlineText: 'Còn 100 ngày nữa chai này sẽ trở về với bạn.',
        durationLabel: '100 ngày',
        badgeLabel: '0 / 100 ngày',
        progressRatio: 0,
        openDateString: '',
        isDue: false
      };

  // Calculate SVG stroke offset for 240px circle (r=110, circumference = 2 * PI * 110 = 691.15)
  const circumference = 691.15;
  const progressRatio = activeStats.progressRatio;
  const strokeDashoffset = circumference - progressRatio * circumference;

  const handleCopyCode = (code: string) => {
    if (!code) return;
    navigator.clipboard?.writeText(code);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  };

  const handleRestoreSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setRestoreError(null);
    setRestoreSuccess(null);

    if (!restoreInputCode.trim()) {
      setRestoreError('Vui lòng nhập mã khôi phục');
      return;
    }

    try {
      const res = await fetch('/api/bottles/timed', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'restore',
          deviceId,
          recoveryCode: restoreInputCode.trim()
        })
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Khôi phục thất bại');
      }

      setRestoreSuccess('Đã khôi phục thành công chai hẹn giờ!');
      setRestoreInputCode('');
      await fetchTimedBottles();
      if (data.bottle) {
        setSelectedBottle(data.bottle);
      }
      setTimeout(() => {
        setIsRestoreOpen(false);
        setRestoreSuccess(null);
      }, 1500);
    } catch (err: any) {
      setRestoreError(err.message || 'Lỗi khôi phục');
    }
  };

  const handleOpenTimedBottle = async (skipReflection: boolean) => {
    if (!activeBottle) return;
    setIsSubmittingReflection(true);
    try {
      const res = await fetch('/api/bottles/timed', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'open',
          deviceId,
          bottleId: activeBottle.id,
          reflectionResponse: skipReflection ? undefined : reflectionText
        })
      });
      const data = await res.json();
      if (res.ok && data.bottle) {
        setRevealedLetter(data.bottle);
        await fetchTimedBottles();
      }
    } catch (err) {
      console.error('Lỗi khi mở chai hẹn giờ:', err);
    } finally {
      setIsSubmittingReflection(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[1000] bg-[#07152b] font-sans text-cyan-50 flex flex-col min-h-screen overflow-y-auto select-auto animate-fade-in">
      {/* Header matching oceanic design */}
      <header className="fixed top-0 inset-x-0 z-[1000] bg-[#091730]/95 backdrop-blur-xl pt-safe shadow-[0_4px_24px_rgba(0,0,0,0.35)] border-b border-[#2b588c]/40">
        <div className="h-16 px-4 sm:px-6 flex items-center justify-between max-w-lg mx-auto">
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
              Chai Hẹn Giờ
            </h2>
          </div>
          <button
            onClick={onClose}
            aria-label="Đóng"
            className="flex items-center justify-center w-10 h-10 rounded-full bg-[#152e4e]/85 hover:bg-[#1b3d68] border border-[#2b588c]/60 text-cyan-200 hover:text-white transition-all active:scale-95"
          >
            <span className="material-symbols-outlined text-[20px]">close</span>
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex flex-col relative w-full pt-20 pb-safe px-4 sm:px-6 max-w-lg mx-auto">
        <div className="flex flex-col w-full gap-4 pb-16">
          {isLoading ? (
            <div className="flex flex-col items-center justify-center py-20 text-cyan-200/70">
              <span className="material-symbols-outlined text-[#8fe3f0] text-[36px] animate-spin mb-3">
                hourglass_top
              </span>
              <p className="font-serif text-sm">Đang tải danh sách chai hẹn giờ...</p>
            </div>
          ) : timedBottles.length === 0 ? (
            <div className="flex flex-col items-center text-center py-16 px-4 bg-[#0e243f]/50 rounded-2xl border border-[#2b588c]/40 mt-4">
              <div className="w-16 h-16 rounded-full bg-[#152e4e] border border-[#2b588c]/50 flex items-center justify-center text-[#8fe3f0] mb-4">
                <span className="material-symbols-outlined text-[32px]">hourglass_empty</span>
              </div>
              <h2 className="font-serif text-lg text-[#cfe6f5] font-normal">
                Chưa có chai hẹn giờ nào
              </h2>
              <p className="text-xs text-cyan-200/70 mt-2 max-w-xs leading-relaxed font-sans">
                Bạn có thể gửi một lá thư bí mật cho chính mình ở tương lai sau 30, 100 hoặc 365 ngày.
              </p>
              <div className="flex items-center gap-3 mt-6">
                <button
                  type="button"
                  onClick={() => setIsRestoreOpen(true)}
                  className="btn px-5 py-2.5 rounded-full font-serif text-xs border border-[#8fe3f0]/45 bg-[#0a1f44]/80 text-[#cfe6f5] hover:bg-[#8fe3f0]/25 transition-all flex items-center gap-1.5 active:scale-95 shadow-md"
                >
                  <span className="material-symbols-outlined text-[16px] text-cyan-300">key</span>
                  Khôi phục bằng mã
                </button>
              </div>
            </div>
          ) : (
            <>
              {/* SECTION 1: Luminous Floating Bottle Dial visual */}
              <section className="flex flex-col items-center pt-space-sm">
                <div className="relative flex items-center justify-center w-64 h-64">
                  <div className="absolute inset-4 rounded-full bg-primary-container/10 blur-2xl pointer-events-none" />

                  {/* Bottle Visual Orb */}
                  <div className="relative w-52 h-52 rounded-full overflow-hidden shadow-2xl bg-surface-container-low flex items-center justify-center border border-primary/20">
                    {/* Atmospheric Water & Moon Canvas Visual */}
                    <div className="absolute inset-0 bg-gradient-to-b from-[#0e2039] via-[#091c35] to-[#02132c]" />
                    <div className="relative z-10 flex flex-col items-center justify-center text-center p-4">
                      <span
                        className="material-symbols-outlined text-secondary-fixed text-[48px] drop-shadow-[0_0_16px_rgba(236,226,200,0.5)]"
                        style={{ fontVariationSettings: "'FILL' 1" }}
                      >
                        water_bottle
                      </span>
                      <span className="text-secondary-fixed/90 font-label-sm text-label-sm mt-1">
                        Chủ đề: {activeBottle?.topic}
                      </span>
                    </div>
                    <div className="absolute inset-0 bg-gradient-to-t from-surface-container-lowest/80 via-transparent to-surface-container-lowest/30 pointer-events-none" />
                  </div>

                  {/* SVG Countdown Arc */}
                  <svg
                    className="absolute inset-0 w-full h-full -rotate-90 pointer-events-none"
                    viewBox="0 0 240 240"
                  >
                    <circle
                      className="text-secondary-fixed/20"
                      cx="120"
                      cy="120"
                      fill="none"
                      r="110"
                      stroke="currentColor"
                      strokeWidth="4"
                    />
                    <circle
                      className="text-primary-container drop-shadow-[0_0_8px_rgba(95,209,198,0.6)] transition-all duration-700"
                      cx="120"
                      cy="120"
                      fill="none"
                      r="110"
                      stroke="currentColor"
                      strokeWidth="5"
                      strokeLinecap="round"
                      strokeDasharray={circumference}
                      strokeDashoffset={strokeDashoffset}
                    />
                  </svg>

                  {/* Center/Bottom Badge */}
                  <div className="absolute bottom-2 px-3 py-1 rounded-full bg-[#152e4e]/90 backdrop-blur-md shadow-lg flex items-center gap-1.5 border border-cyan-400/40">
                    <span
                      className="material-symbols-outlined text-[15px] text-[#8fe3f0]"
                      style={{ fontVariationSettings: "'FILL' 1" }}
                    >
                      hourglass_top
                    </span>
                    <span className="font-serif text-xs text-[#cfe6f5] font-semibold">
                      {activeStats.badgeLabel}
                    </span>
                  </div>
                </div>

                {/* Subtitle / Days remaining note */}
                <div className="flex flex-col items-center text-center mt-3 gap-2 px-2">
                  <h2 className="font-serif text-base sm:text-lg text-[#cfe6f5] font-normal">
                    {activeStats.headlineText}
                  </h2>
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#0a1d35]/80 backdrop-blur-md shadow-sm border border-[#2b588c]/40 text-xs text-cyan-200/70 font-sans">
                    <span className="material-symbols-outlined text-[14px] text-cyan-300">nights_stay</span>
                    <span>
                      Hẹn mở lúc: {activeStats.openDateString || 'Tương lai'}
                    </span>
                  </div>
                </div>
              </section>

              {/* DUE DATE OPENING SECTION */}
              {activeStats.isDue && !activeBottle?.isOpened && !revealedLetter && (
                <section className="w-full rounded-2xl bg-[#0e243f]/90 backdrop-blur-xl p-4 sm:p-5 border border-cyan-400/40 shadow-2xl flex flex-col gap-3 animate-fade-in">
                  <div className="flex items-center gap-2 text-[#8fe3f0]">
                    <span className="material-symbols-outlined text-[22px]">celebration</span>
                    <h3 className="font-serif text-base font-normal">
                      Mở lại ký ức
                    </h3>
                  </div>
                  <p className="font-serif text-xs sm:text-sm text-cyan-100/90 italic leading-relaxed">
                    &ldquo;Bạn của ngày đó, hôm nay bạn muốn nói gì với họ?&rdquo;
                  </p>
                  <textarea
                    rows={3}
                    placeholder="Viết một lời nhắn dịu dàng cho chính mình ngày trước..."
                    value={reflectionText}
                    onChange={(e) => setReflectionText(e.target.value)}
                    className="w-full p-3 rounded-xl bg-[#061426]/80 text-[#cfe6f5] text-xs sm:text-sm border border-[#2b588c]/50 focus:border-cyan-400/70 outline-none resize-none font-sans"
                  />
                  <div className="flex items-center justify-between gap-3 pt-1">
                    <button
                      type="button"
                      onClick={() => handleOpenTimedBottle(true)}
                      disabled={isSubmittingReflection}
                      className="px-4 py-2 rounded-full text-cyan-200/60 hover:text-white text-xs font-serif transition-colors"
                    >
                      Bỏ qua
                    </button>
                    <button
                      type="button"
                      onClick={() => handleOpenTimedBottle(false)}
                      disabled={isSubmittingReflection}
                      className="btn px-5 py-2 rounded-full font-serif text-xs border border-[#8fe3f0]/45 bg-[#0a1f44]/80 text-[#cfe6f5] hover:bg-[#8fe3f0]/25 transition-all flex items-center gap-1.5 shadow-md active:scale-95"
                    >
                      <span>Mở thư ngay</span>
                      <span className="material-symbols-outlined text-[16px]">drafts</span>
                    </button>
                  </div>
                </section>
              )}

              {/* REVEALED LETTER VIEW */}
              {activeBottle && (activeBottle.isOpened || revealedLetter?.id === activeBottle.id) && (
                <section className="w-full rounded-2xl bg-[#0e243f]/90 backdrop-blur-xl p-4 sm:p-5 border border-cyan-400/40 shadow-xl flex flex-col gap-3">
                  <div className="flex items-center justify-between border-b border-[#2b588c]/40 pb-2">
                    <span className="text-xs text-[#8fe3f0] uppercase tracking-wider font-semibold font-sans">
                      Thư gửi ngày {new Date(activeBottle.createdAt).toLocaleDateString('vi-VN')}
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full bg-cyan-500/20 text-[#8fe3f0] border border-cyan-400/40 text-[11px] font-serif font-semibold">
                      Đã mở
                    </span>
                  </div>
                  <div className="p-4 rounded-xl bg-[#061426]/80 text-[#cfe6f5] font-serif text-sm sm:text-base leading-relaxed whitespace-pre-wrap">
                    “{activeBottle.text}”
                  </div>
                  {activeBottle.openedResponse && (
                    <div className="mt-2 p-3 rounded-xl bg-[#152e4e]/70 border border-[#2b588c]/50 text-cyan-100">
                      <span className="text-xs text-cyan-300 block mb-1 font-serif">
                        Lời nhắn gửi lại bạn của ngày ấy:
                      </span>
                      <p className="text-xs sm:text-sm italic font-serif">
                        &ldquo;{activeBottle.openedResponse}&rdquo;
                      </p>
                    </div>
                  )}
                </section>
              )}

              {/* SECTION 2: Recovery Code Card */}
              {activeBottle && activeBottle.recoveryCode && (
                <section className="w-full">
                  <div className="w-full rounded-2xl bg-[#0e243f]/80 backdrop-blur-xl p-4 sm:p-5 shadow-lg flex flex-col gap-2 border border-[#2b588c]/50">
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex flex-col min-w-0">
                        <span className="text-xs text-cyan-200/70 font-serif">
                          Mã khôi phục
                        </span>
                        <span
                          className="text-base text-cyan-300 tracking-wider mt-1 truncate font-mono font-bold"
                          id="recovery-code"
                        >
                          {activeBottle.recoveryCode}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleCopyCode(activeBottle.recoveryCode || '')}
                        className="btn shrink-0 inline-flex items-center gap-1 px-4 py-2 rounded-full font-serif text-xs border border-[#8fe3f0]/45 bg-[#0a1f44]/80 text-[#cfe6f5] hover:bg-[#8fe3f0]/25 shadow-md active:scale-95 transition-all"
                      >
                        <span className="material-symbols-outlined text-[16px]">
                          {copiedCode ? 'check' : 'content_copy'}
                        </span>
                        <span>{copiedCode ? 'Đã chép' : 'Sao chép'}</span>
                      </button>
                    </div>
                    <div className="flex items-center gap-1.5 pt-1 text-xs text-cyan-200/60 font-sans">
                      <span className="material-symbols-outlined text-[15px] text-cyan-300/70">
                        shield_lock
                      </span>
                      <p>
                        Hãy lưu mã này nếu bạn đổi thiết bị hoặc xóa dữ liệu trình duyệt.
                      </p>
                    </div>
                  </div>
                </section>
              )}

              {/* SECTION 3: Other Timed Bottles List */}
              <section className="flex flex-col gap-3">
                <div className="flex items-center justify-between px-1">
                  <h3 className="font-serif text-base text-[#cfe6f5]">
                    Các chai hẹn giờ khác
                  </h3>
                  <div className="flex items-center gap-2">
                    <span className="px-2.5 py-0.5 rounded-full bg-[#152e4e] text-xs text-[#8fe3f0] border border-[#2b588c]/40 font-serif">
                      {timedBottles.length} chai
                    </span>
                    <button
                      type="button"
                      onClick={() => setIsRestoreOpen(true)}
                      className="px-2.5 py-1 rounded-full bg-[#152e4e]/80 hover:bg-[#1b3d68] text-cyan-200 text-xs border border-[#2b588c]/40 transition-colors flex items-center gap-1 font-serif"
                    >
                      <span className="material-symbols-outlined text-[14px]">key</span>
                      Nhập mã
                    </button>
                  </div>
                </div>

                <div className="flex flex-col gap-2">
                  {timedBottles.map((b) => {
                    const stats = calculateDays(b);
                    const isSelected = activeBottle?.id === b.id;
                    return (
                      <button
                        key={b.id}
                        type="button"
                        onClick={() => {
                          setSelectedBottle(b);
                          setRevealedLetter(null);
                        }}
                        className={`w-full p-3.5 rounded-2xl text-left transition-all duration-200 flex items-center justify-between border ${
                          isSelected
                            ? 'bg-[#122e4d] border-cyan-400 shadow-[0_0_16px_rgba(95,209,198,0.25)]'
                            : 'bg-[#0e243f]/75 border-[#2b588c]/50 hover:border-cyan-400/40 hover:bg-[#122e4d]/70'
                        }`}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
                            isSelected ? 'bg-cyan-500/20 text-[#8fe3f0]' : 'bg-[#152e4e] text-cyan-200/70'
                          }`}>
                            <span className="material-symbols-outlined text-[18px]">
                              {b.isOpened ? 'drafts' : 'hourglass_top'}
                            </span>
                          </div>
                          <div className="flex flex-col min-w-0">
                            <span className="font-serif text-xs sm:text-sm text-[#cfe6f5] truncate">
                              Chai hẹn {stats.durationLabel} ({b.topic})
                            </span>
                            <span className="text-[11px] text-cyan-200/60 font-sans">
                              {b.isOpened
                                ? 'Đã mở xem'
                                : stats.isDue
                                ? 'Đã đến ngày mở!'
                                : stats.remainingLabel}
                            </span>
                          </div>
                        </div>
                        <span className="material-symbols-outlined text-[18px] text-cyan-300/70">
                          chevron_right
                        </span>
                      </button>
                    );
                  })}
                </div>
              </section>
            </>
          )}
        </div>
      </main>

      {/* RESTORE MODAL SHEET */}
      {isRestoreOpen && (
        <div className="fixed inset-0 z-[120] bg-black/70 backdrop-blur-md flex items-center justify-center p-4">
          <div className="rounded-3xl bg-[#0e243f]/95 border border-[#2b588c]/60 p-6 max-w-sm w-full shadow-[0_12px_48px_rgba(0,10,24,0.7)] backdrop-blur-2xl relative animate-fade-in">
            <h3 className="font-serif text-base sm:text-lg text-[#cfe6f5] font-normal tracking-wide mb-2">
              Khôi phục chai hẹn giờ
            </h3>
            <p className="font-serif text-xs text-cyan-200/80 mb-4 leading-relaxed">
              Nhập mã khôi phục 8 ký tự (ví dụ: A7K2-9QXM) mà bạn đã lưu khi tạo chai.
            </p>

            <form onSubmit={handleRestoreSubmit} className="flex flex-col gap-4">
              <input
                type="text"
                placeholder="A7K2-9QXM"
                value={restoreInputCode}
                onChange={(e) => setRestoreInputCode(e.target.value.toUpperCase())}
                className="w-full px-4 py-3 rounded-2xl bg-[#061426]/80 text-[#8fe3f0] font-mono text-center tracking-widest text-lg font-bold border border-[#2b588c]/50 focus:border-[#8fe3f0]/60 outline-none"
              />

              {restoreError && (
                <div className="text-xs text-red-400 font-serif text-center">{restoreError}</div>
              )}
              {restoreSuccess && (
                <div className="text-xs text-[#8fe3f0] font-serif text-center font-medium">{restoreSuccess}</div>
              )}

              <div className="flex items-center gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsRestoreOpen(false)}
                  className="flex-1 py-2.5 rounded-full font-serif text-xs border border-[#2b588c]/60 bg-[#152e4e]/80 text-[#cfe6f5] hover:bg-[#1b3d68] active:scale-95 transition-all text-center"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 rounded-full font-serif text-xs border border-[#8fe3f0]/45 bg-[#0a1f44]/80 text-[#cfe6f5] hover:bg-[#8fe3f0]/25 shadow-[0_0_20px_rgba(143,227,240,0.25)] font-semibold active:scale-95 transition-all"
                >
                  Khôi phục
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
