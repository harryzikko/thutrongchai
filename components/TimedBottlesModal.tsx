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

    const totalDays = bottle.durationDays || Math.max(1, Math.round((open - created) / 86400000));
    const passedDays = Math.max(0, Math.min(totalDays, Math.round((now - created) / 86400000)));
    const remainingDays = Math.max(0, Math.ceil((open - now) / 86400000));
    const isDue = now >= open;

    return { totalDays, passedDays, remainingDays, isDue };
  };

  const activeStats = activeBottle
    ? calculateDays(activeBottle)
    : { totalDays: 100, passedDays: 0, remainingDays: 100, isDue: false };

  // Calculate SVG stroke offset for 240px circle (r=110, circumference = 2 * PI * 110 = 691.15)
  const circumference = 691.15;
  const progressRatio = Math.min(1, Math.max(0, activeStats.passedDays / activeStats.totalDays));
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
    <div className="fixed inset-0 z-[100] bg-[#02132c] font-body-md text-body-md text-on-surface antialiased flex flex-col min-h-screen overflow-y-auto selection:bg-primary-container selection:text-on-primary">
      {/* Header matching design/timed */}
      <header className="fixed top-0 inset-x-0 z-[100] bg-[#02132c]/95 backdrop-blur-xl pt-safe shadow-[0_4px_24px_rgba(0,0,0,0.35)]">
        <div className="h-16 px-margin flex items-center justify-between">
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
              Chai Hẹn Giờ
            </span>
          </div>
          <button
            onClick={onClose}
            aria-label="Đóng"
            className="flex items-center justify-center w-10 h-10 rounded-full text-on-surface-variant hover:text-on-surface hover:bg-surface-container transition-colors"
          >
            <span className="material-symbols-outlined text-[22px]">close</span>
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex flex-col relative w-full pt-20 pb-safe px-margin bg-surface max-w-lg mx-auto">
        <div className="flex flex-col w-full gap-space-lg pb-space-xl">
          {isLoading ? (
            <div className="flex flex-col items-center justify-center py-20 text-on-surface-variant">
              <span className="material-symbols-outlined text-primary text-[36px] animate-spin mb-3">
                hourglass_top
              </span>
              <p>Đang tải danh sách chai hẹn giờ...</p>
            </div>
          ) : timedBottles.length === 0 ? (
            <div className="flex flex-col items-center text-center py-16 px-4 bg-surface-container/40 rounded-2xl border border-outline-variant/20 mt-4">
              <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center text-primary mb-4">
                <span className="material-symbols-outlined text-[32px]">hourglass_empty</span>
              </div>
              <h2 className="font-headline-sm text-headline-sm text-on-surface font-semibold">
                Chưa có chai hẹn giờ nào
              </h2>
              <p className="font-body-md text-body-md text-on-surface-variant mt-2 max-w-xs leading-relaxed">
                Bạn có thể gửi một lá thư bí mật cho chính mình ở tương lai sau 30, 100 hoặc 365 ngày.
              </p>
              <div className="flex items-center gap-3 mt-6">
                <button
                  type="button"
                  onClick={() => setIsRestoreOpen(true)}
                  className="px-4 py-2.5 rounded-full bg-surface-container-high text-primary font-label-md text-label-md font-semibold hover:bg-surface-container-highest transition-colors flex items-center gap-1.5"
                >
                  <span className="material-symbols-outlined text-[18px]">key</span>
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
                  <div className="absolute bottom-2 px-space-md py-space-xs rounded-full bg-surface-container-high/90 backdrop-blur-md shadow-lg flex items-center gap-space-xs border border-outline-variant/30">
                    <span
                      className="material-symbols-outlined text-[16px] text-primary"
                      style={{ fontVariationSettings: "'FILL' 1" }}
                    >
                      hourglass_top
                    </span>
                    <span className="font-label-md text-label-md text-secondary-fixed font-semibold">
                      {activeStats.passedDays} / {activeStats.totalDays} ngày
                    </span>
                  </div>
                </div>

                {/* Subtitle / Days remaining note */}
                <div className="flex flex-col items-center text-center mt-space-lg gap-space-sm px-space-sm">
                  <h2 className="font-headline-sm text-headline-sm text-on-surface font-semibold">
                    {activeStats.isDue
                      ? 'Lá thư hẹn giờ đã đến ngày trở về với bạn!'
                      : `Còn ${activeStats.remainingDays} ngày nữa chai này sẽ trở về với bạn.`}
                  </h2>
                  <div className="inline-flex items-center gap-space-xs px-space-md py-space-xs rounded-full bg-surface-container/75 backdrop-blur-md shadow-sm border border-outline-variant/20">
                    <span className="material-symbols-outlined text-[14px] text-primary">nights_stay</span>
                    <span className="font-label-md text-label-md text-on-surface-variant">
                      Niêm phong {activeStats.passedDays} ngày trước • Hẹn mở sau {activeStats.totalDays} ngày
                    </span>
                  </div>
                </div>
              </section>

              {/* DUE DATE OPENING SECTION (SPEC Line 58-59) */}
              {activeStats.isDue && !activeBottle?.isOpened && !revealedLetter && (
                <section className="w-full rounded-2xl bg-surface-container-high/90 backdrop-blur-xl p-space-lg border border-primary/40 shadow-2xl flex flex-col gap-4 animate-fade-in">
                  <div className="flex items-center gap-2 text-primary">
                    <span className="material-symbols-outlined text-[24px]">celebration</span>
                    <h3 className="font-headline-sm text-headline-sm font-semibold">
                      Mở lại ký ức
                    </h3>
                  </div>
                  <p className="font-body-md text-body-md text-secondary-fixed italic leading-relaxed">
                    &ldquo;Bạn của ngày đó, hôm nay bạn muốn nói gì với họ?&rdquo;
                  </p>
                  <textarea
                    rows={3}
                    placeholder="Viết một lời nhắn dịu dàng cho chính mình ngày trước..."
                    value={reflectionText}
                    onChange={(e) => setReflectionText(e.target.value)}
                    className="w-full p-3 rounded-xl bg-surface-container-lowest text-on-surface font-body-sm border border-outline-variant/30 focus:border-primary outline-none resize-none"
                  />
                  <div className="flex items-center justify-between gap-3 pt-2">
                    <button
                      type="button"
                      onClick={() => handleOpenTimedBottle(true)}
                      disabled={isSubmittingReflection}
                      className="px-4 py-2.5 rounded-full text-on-surface-variant hover:text-on-surface font-label-md transition-colors"
                    >
                      Bỏ qua
                    </button>
                    <button
                      type="button"
                      onClick={() => handleOpenTimedBottle(false)}
                      disabled={isSubmittingReflection}
                      className="px-5 py-2.5 rounded-full bg-primary text-on-primary font-label-lg font-semibold hover:bg-primary-container transition-all flex items-center gap-2"
                    >
                      <span>Mở thư ngay</span>
                      <span className="material-symbols-outlined text-[18px]">drafts</span>
                    </button>
                  </div>
                </section>
              )}

              {/* REVEALED LETTER VIEW */}
              {activeBottle && (activeBottle.isOpened || revealedLetter?.id === activeBottle.id) && (
                <section className="w-full rounded-2xl bg-surface-container/90 backdrop-blur-xl p-space-lg border border-primary/30 shadow-xl flex flex-col gap-3">
                  <div className="flex items-center justify-between border-b border-surface-container pb-2">
                    <span className="font-label-sm text-label-sm text-primary uppercase tracking-wider font-semibold">
                      Thư gửi ngày {new Date(activeBottle.createdAt).toLocaleDateString('vi-VN')}
                    </span>
                    <span className="px-2 py-0.5 rounded-full bg-primary/20 text-primary font-label-sm text-[11px] font-semibold">
                      Đã mở
                    </span>
                  </div>
                  <div className="p-4 rounded-xl bg-surface-container-lowest/90 text-secondary-fixed font-body-lg leading-relaxed whitespace-pre-wrap">
                    “{activeBottle.text}”
                  </div>
                  {activeBottle.openedResponse && (
                    <div className="mt-2 p-3 rounded-xl bg-surface-container-high/70 border border-secondary-fixed/20 text-on-surface">
                      <span className="font-label-sm text-label-sm text-secondary-fixed block mb-1">
                        Lời nhắn gửi lại bạn của ngày ấy:
                      </span>
                      <p className="font-body-sm text-body-sm italic">
                        &ldquo;{activeBottle.openedResponse}&rdquo;
                      </p>
                    </div>
                  )}
                </section>
              )}

              {/* SECTION 2: Recovery Code Card matching design/timed */}
              {activeBottle && activeBottle.recoveryCode && (
                <section className="w-full">
                  <div className="w-full rounded-xl bg-surface-container/80 backdrop-blur-xl p-space-lg shadow-xl flex flex-col gap-space-sm border border-outline-variant/30">
                    <div className="flex items-center justify-between gap-space-md">
                      <div className="flex flex-col min-w-0">
                        <span className="font-label-md text-label-md text-on-surface-variant">
                          Mã khôi phục
                        </span>
                        <span
                          className="font-headline-sm text-headline-sm text-primary tracking-wider mt-space-xs truncate font-mono font-bold"
                          id="recovery-code"
                        >
                          {activeBottle.recoveryCode}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleCopyCode(activeBottle.recoveryCode || '')}
                        className={`shrink-0 inline-flex items-center gap-space-xs px-space-md py-space-sm rounded-full font-label-lg text-label-lg shadow-md active:scale-95 transition-all ${
                          copiedCode
                            ? 'bg-secondary-fixed text-on-secondary-fixed'
                            : 'bg-primary-container text-on-primary-container hover:bg-primary'
                        }`}
                      >
                        <span className="material-symbols-outlined text-[18px]">
                          {copiedCode ? 'check' : 'content_copy'}
                        </span>
                        <span>{copiedCode ? 'Đã chép' : 'Sao chép'}</span>
                      </button>
                    </div>
                    <div className="flex items-center gap-space-xs pt-space-xs">
                      <span className="material-symbols-outlined text-[16px] text-secondary-fixed/80">
                        shield_lock
                      </span>
                      <p className="font-body-sm text-body-sm text-on-surface-variant">
                        Hãy lưu mã này nếu bạn đổi thiết bị hoặc xóa dữ liệu trình duyệt.
                      </p>
                    </div>
                  </div>
                </section>
              )}

              {/* SECTION 3: Other Timed Bottles List */}
              <section className="flex flex-col gap-space-md">
                <div className="flex items-center justify-between px-space-xs">
                  <h3 className="font-headline-sm text-headline-sm text-on-surface font-semibold">
                    Các chai hẹn giờ khác
                  </h3>
                  <div className="flex items-center gap-2">
                    <span className="px-space-sm py-space-xs rounded-full bg-surface-container-high font-label-sm text-label-sm text-primary font-semibold">
                      {timedBottles.length} chai
                    </span>
                    <button
                      type="button"
                      onClick={() => setIsRestoreOpen(true)}
                      className="px-2.5 py-1 rounded-full bg-surface-container-highest text-secondary-fixed text-xs hover:text-primary transition-colors flex items-center gap-1"
                    >
                      <span className="material-symbols-outlined text-[14px]">key</span>
                      Nhập mã
                    </button>
                  </div>
                </div>

                <div className="flex flex-col gap-space-sm">
                  {timedBottles.map((b) => {
                    const stats = calculateDays(b);
                    const isSelected = activeBottle?.id === b.id;
                    return (
                      <button
                        key={b.id}
                        type="button"
                        onClick={() => setSelectedBottle(b)}
                        className={`w-full text-left rounded-xl backdrop-blur-md p-space-md shadow-md flex items-center gap-space-md active:scale-[0.99] transition-all border ${
                          isSelected
                            ? 'bg-surface-container-high border-primary/50'
                            : 'bg-surface-container/70 border-outline-variant/20 hover:bg-surface-container-high/60'
                        }`}
                      >
                        <div className="w-11 h-11 rounded-full bg-surface-container-high flex items-center justify-center shrink-0 text-primary">
                          <span
                            className="material-symbols-outlined text-[22px]"
                            style={{ fontVariationSettings: "'FILL' 1" }}
                          >
                            {stats.isDue ? 'drafts' : 'hourglass_bottom'}
                          </span>
                        </div>
                        <div className="flex flex-col flex-1 min-w-0">
                          <span className="font-body-md text-body-md text-on-surface font-semibold truncate">
                            {b.topic} • {b.mood}
                          </span>
                          <span className="font-body-sm text-body-sm text-on-surface-variant truncate">
                            Mở lại:{' '}
                            {new Date(b.openAt || '').toLocaleDateString('vi-VN')} •{' '}
                            {stats.isDue ? 'Đã đến ngày mở' : `Còn ${stats.remainingDays} ngày`}
                          </span>
                        </div>
                        <span className="material-symbols-outlined text-[20px] text-on-surface-variant shrink-0">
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
        <div className="fixed inset-0 z-60 bg-surface-container-lowest/85 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-surface-container border border-outline-variant/30 rounded-2xl p-6 max-w-sm w-full shadow-2xl relative">
            <h3 className="font-headline-sm text-headline-sm text-secondary-fixed font-semibold mb-2">
              Khôi phục chai hẹn giờ
            </h3>
            <p className="font-body-sm text-body-sm text-on-surface-variant mb-4 leading-relaxed">
              Nhập mã khôi phục 8 ký tự (ví dụ: A7K2-9QXM) mà bạn đã lưu khi tạo chai.
            </p>

            <form onSubmit={handleRestoreSubmit} className="flex flex-col gap-4">
              <input
                type="text"
                placeholder="A7K2-9QXM"
                value={restoreInputCode}
                onChange={(e) => setRestoreInputCode(e.target.value.toUpperCase())}
                className="w-full px-4 py-3 rounded-xl bg-surface-container-lowest text-primary font-mono text-center tracking-widest text-lg font-bold border border-outline-variant/40 focus:border-primary outline-none"
              />

              {restoreError && (
                <div className="text-xs text-error text-center">{restoreError}</div>
              )}
              {restoreSuccess && (
                <div className="text-xs text-primary text-center font-medium">{restoreSuccess}</div>
              )}

              <div className="flex items-center gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsRestoreOpen(false)}
                  className="flex-1 py-2.5 rounded-full text-on-surface-variant hover:text-on-surface font-label-md text-center"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 rounded-full bg-primary text-on-primary font-label-lg font-semibold hover:bg-primary-container transition-all"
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
