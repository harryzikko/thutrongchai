'use client';

import React, { useState, useEffect } from 'react';
import { Bottle, BottleReply } from '@/lib/types';

interface JourneyModalProps {
  isOpen: boolean;
  onClose: () => void;
  deviceId: string;
  onOpenShareCard: (bottle: Bottle) => void;
}

export const JourneyModal: React.FC<JourneyModalProps> = ({
  isOpen,
  onClose,
  deviceId,
  onOpenShareCard
}) => {
  const [bottles, setBottles] = useState<Bottle[]>([]);
  const [selectedBottleIndex, setSelectedBottleIndex] = useState<number>(0);
  const [isLoading, setIsLoading] = useState(false);
  const [isOriginalExpanded, setIsOriginalExpanded] = useState(false);
  const [selectedReplyIndex, setSelectedReplyIndex] = useState<number>(0);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [toastIcon, setToastIcon] = useState<string>('check');

  const fetchJourneyBottles = async () => {
    if (!deviceId) return;
    setIsLoading(true);
    try {
      const res = await fetch(`/api/bottles?action=docked&deviceId=${deviceId}`);
      const data = await res.json();
      if (res.ok && data.bottles) {
        setBottles(data.bottles);
      }
    } catch (e) {
      console.warn('Failed to load journey bottles:', e);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen) {
      fetchJourneyBottles();
    }
  }, [isOpen, deviceId]);

  if (!isOpen) return null;

  const showToast = (msg: string, icon: string = 'check') => {
    setToastMessage(msg);
    setToastIcon(icon);
    setTimeout(() => {
      setToastMessage(null);
    }, 2800);
  };

  const activeBottle = bottles[selectedBottleIndex] || null;
  const replies = activeBottle?.replies || [];
  const isDocked = activeBottle?.status === 'docked' || (activeBottle?.hopsCount || 0) >= 5;

  const handleHeartReply = async (reply: BottleReply, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!activeBottle) return;

    try {
      const res = await fetch(`/api/bottles/${activeBottle.id}/replies`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'heart', replyId: reply.id })
      });
      if (res.ok) {
        setBottles(prev => {
          return prev.map((b, bIdx) => {
            if (bIdx !== selectedBottleIndex) return b;
            return {
              ...b,
              replies: (b.replies || []).map(r => {
                if (r.id !== reply.id) return r;
                return { ...r, heartsCount: (r.heartsCount || 0) + 1 };
              })
            };
          });
        });
        showToast('Đã gửi trao rung cảm ấm áp ✨', 'sparkles');
      }
    } catch (err) {
      console.warn('Heart reply failed:', err);
    }
  };

  const handleToggleHideReply = async (reply: BottleReply, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!activeBottle) return;

    const action = reply.isHidden ? 'unhide' : 'hide';
    try {
      const res = await fetch(`/api/bottles/${activeBottle.id}/replies`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action,
          replyId: reply.id,
          authorDevice: deviceId
        })
      });
      if (res.ok) {
        setBottles(prev => {
          return prev.map((b, bIdx) => {
            if (bIdx !== selectedBottleIndex) return b;
            return {
              ...b,
              replies: (b.replies || []).map(r => {
                if (r.id !== reply.id) return r;
                return { ...r, isHidden: !reply.isHidden };
              })
            };
          });
        });
        showToast(
          action === 'hide' ? 'Đã ẩn phản hồi khỏi hải trình' : 'Đã hiện lại phản hồi',
          action === 'hide' ? 'visibility_off' : 'visibility'
        );
      }
    } catch (err) {
      console.warn('Toggle hide reply failed:', err);
    }
  };

  const handleSaveToArchive = () => {
    showToast(`Đã cất giữ ${replies.length} lời hồi đáp vào rương kỷ vật 🌊`, 'bookmark_added');
  };

  const handleCreateShareCard = () => {
    if (!activeBottle) return;
    const chosenReply = replies[selectedReplyIndex];
    if (chosenReply) {
      // Synthesize bottle representation using selected empathetic reply
      const shareData: Bottle = {
        ...activeBottle,
        text: `“${activeBottle.text}”\n\n— Lời hồi đáp từ biển:\n“${chosenReply.text}”`,
        allowShare: true
      };
      onOpenShareCard(shareData);
    } else {
      onOpenShareCard(activeBottle);
    }
  };

  const replyNodeIcons = ['🌊', '🐚', '⭐', '🏮', '⛵'];
  const replyTags = [
    { label: 'Ấm áp dịu dàng', icon: 'spa' },
    { label: 'Đồng điệu', icon: 'water_drop' },
    { label: 'Chữa lành', icon: 'volunteer_activism' },
    { label: 'Hy vọng', icon: 'light_mode' },
    { label: 'Bình minh mới', icon: 'sunny' }
  ];

  return (
    <div className="fixed inset-0 z-[100] bg-[#02132c] text-on-surface font-body-md text-body-md flex flex-col min-h-screen overflow-y-auto">
      {/* Top Header matching design/journey */}
      <header className="fixed top-0 inset-x-0 z-[100] pt-safe bg-[#02132c]/95 backdrop-blur-xl shadow-[0_1px_8px_rgba(0,0,0,0.15)] border-b border-surface-container/60">
        <div className="h-16 px-gutter flex items-center justify-between max-w-lg mx-auto">
          <div className="flex items-center gap-space-sm">
            <button
              onClick={onClose}
              aria-label="Quay lại"
              className="w-11 h-11 flex items-center justify-center rounded-full text-on-surface-variant hover:text-primary transition-colors"
            >
              <span className="material-symbols-outlined text-[24px]">arrow_back</span>
            </button>
            <h1 className="font-headline-sm text-headline-sm text-on-surface tracking-tight truncate max-w-[220px]">
              {isDocked ? 'Chai Của Bạn Đã Cập Bến' : 'Hải Trình Của Chai'}
            </h1>
          </div>
          <div className="flex items-center gap-space-xs">
            <button
              onClick={onClose}
              aria-label="Đóng"
              className="w-10 h-10 flex items-center justify-center rounded-full text-on-surface-variant hover:text-primary transition-colors"
            >
              <span className="material-symbols-outlined text-[22px]">close</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="flex-1 flex flex-col relative w-full pt-20 pb-safe bg-surface min-h-screen max-w-lg mx-auto px-gutter">
        {/* Ambient Glow Orbs */}
        <div className="absolute -top-10 left-1/2 -translate-x-1/2 w-72 h-72 rounded-full bg-primary/10 blur-[80px] pointer-events-none -z-10"></div>
        <div className="absolute top-[480px] -left-16 w-60 h-60 rounded-full bg-tertiary-container/10 blur-[70px] pointer-events-none -z-10"></div>

        {isLoading ? (
          <div className="flex-1 flex flex-col items-center justify-center space-y-3 py-24 text-center">
            <span className="material-symbols-outlined text-primary text-[36px] animate-spin">
              sailing
            </span>
            <p className="font-body-md text-secondary">Đang đón nhận hải trình từ khơi xa...</p>
          </div>
        ) : bottles.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center space-y-4 py-24 text-center px-4">
            <div className="w-16 h-16 rounded-full bg-surface-container flex items-center justify-center text-primary">
              <span className="material-symbols-outlined text-[32px]">explore</span>
            </div>
            <h3 className="font-headline-sm text-secondary-fixed">Chưa có chai hải trình nào</h3>
            <p className="font-body-sm text-on-surface-variant max-w-xs leading-relaxed">
              Khi bạn thả chai và bật “Cho phép chai đi xa”, chai sẽ trôi qua tối đa 5 người lạ để nhận lại những lời nhắn vỗ về.
            </p>
            <button
              onClick={onClose}
              className="px-5 py-2.5 rounded-full bg-primary-container text-on-primary font-label-md font-semibold"
            >
              Thả một chai ngay
            </button>
          </div>
        ) : !activeBottle ? null : (
          <div className="flex flex-col w-full relative space-y-space-lg pb-space-xl">
            {/* Multiple bottles switcher if author has > 1 */}
            {bottles.length > 1 && (
              <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar pt-1">
                {bottles.map((b, idx) => (
                  <button
                    key={b.id}
                    onClick={() => {
                      setSelectedBottleIndex(idx);
                      setSelectedReplyIndex(0);
                    }}
                    className={`flex-shrink-0 px-3.5 py-1.5 rounded-full text-xs font-label-md transition-all flex items-center gap-1.5 ${
                      selectedBottleIndex === idx
                        ? 'bg-primary/20 text-secondary-fixed shadow-[0_0_10px_rgba(95,209,198,0.25)] font-semibold'
                        : 'bg-surface-container text-secondary hover:bg-surface-container-high'
                    }`}
                  >
                    <span>{b.status === 'docked' ? '🌅' : '⛵'}</span>
                    <span>Chai #{idx + 1} ({b.topic})</span>
                  </button>
                ))}
              </div>
            )}

            {/* 1. Header / Banner chào mừng matching design/journey */}
            <div className="flex flex-col items-center text-center space-y-space-sm pt-space-xs">
              {/* Status Badge */}
              <div className="inline-flex items-center gap-space-xs px-space-md py-1 rounded-full bg-surface-container-high/90 text-primary shadow-[0_0_16px_rgba(95,209,198,0.18)]">
                <span className="material-symbols-outlined text-[16px]">
                  {isDocked ? 'wb_twilight' : 'sailing'}
                </span>
                <span className="font-label-sm text-label-sm tracking-wide text-primary">
                  {isDocked
                    ? `Hải trình đã hoàn tất • Trôi dạt ${activeBottle.distanceNauticalMiles || 12} hải lý`
                    : `Hải trình đang tiếp diễn • Trôi dạt ${activeBottle.distanceNauticalMiles || 3} hải lý`}
                </span>
              </div>

              {/* Title & Subtitle */}
              <div className="space-y-1 max-w-sm">
                <h2 className="font-headline-md text-headline-md text-on-surface tracking-tight">
                  {isDocked ? 'Chai của bạn đã cập bến 🌅' : 'Chai đang trên hải trình ⛵'}
                </h2>
                <p className="font-body-sm text-body-sm text-on-surface-variant leading-relaxed">
                  {isDocked
                    ? 'Bức thư bạn thả đêm ấy đã nhận được những lời hồi đáp dịu dàng từ đại dương.'
                    : `Đã có ${replies.length}/5 người lạ qua biển gửi lời nhắn vỗ về vào chai của bạn.`}
                </p>
              </div>

              {/* Dawn Ocean Visual Ambient Strip */}
              <div className="w-full h-24 rounded-xl overflow-hidden relative shadow-md mt-space-xs bg-gradient-to-r from-[#02132c] via-[#092b4d] to-[#123e59] border border-primary/20 flex flex-col justify-end p-space-md">
                <div className="flex items-end justify-between">
                  <span className="font-label-sm text-label-sm text-primary flex items-center gap-1">
                    <span className="material-symbols-outlined text-[14px]">water</span>
                    {isDocked ? 'Bình minh trên biển lặng' : 'Sóng đêm trôi dạt'}
                  </span>
                  <span className="font-label-sm text-label-sm text-secondary">
                    {replies.length} phong thư hồi âm
                  </span>
                </div>
              </div>
            </div>

            {/* 2. Collapsed Card: Original Bottle Letter */}
            <section className="w-full">
              <div className="bg-surface-container/70 backdrop-blur-md rounded-xl p-space-md shadow-[0_8px_24px_rgba(0,0,0,0.3)] transition-all duration-300">
                <div className="flex items-start justify-between gap-space-sm">
                  <div className="flex items-center gap-space-sm min-w-0">
                    <div className="w-9 h-9 rounded-full bg-primary/15 flex items-center justify-center text-primary flex-shrink-0">
                      <span className="material-symbols-outlined text-[20px]">mark_email_read</span>
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-space-xs flex-wrap">
                        <span className="font-label-sm text-label-sm text-on-surface-variant">
                          Bức thư bạn đã gửi
                        </span>
                        <span className="px-2 py-0.5 rounded-full bg-secondary-container text-secondary text-[10px] font-label-sm">
                          {activeBottle.topic}
                        </span>
                      </div>
                      {!isOriginalExpanded && (
                        <p className="font-body-sm text-body-sm text-secondary italic mt-1 line-clamp-1">
                          “{activeBottle.text}”
                        </p>
                      )}
                    </div>
                  </div>
                  <button
                    aria-label="Mở rộng thư gốc"
                    onClick={() => setIsOriginalExpanded(!isOriginalExpanded)}
                    className="text-primary hover:text-primary-fixed p-1 rounded-full flex-shrink-0 transition-transform duration-200"
                  >
                    <span
                      className={`material-symbols-outlined text-[20px] transition-transform duration-200 ${
                        isOriginalExpanded ? 'rotate-180' : 'rotate-0'
                      }`}
                    >
                      expand_more
                    </span>
                  </button>
                </div>

                {/* Expandable Original Content */}
                {isOriginalExpanded && (
                  <div className="mt-space-sm pt-space-sm bg-surface-container-lowest/60 rounded-lg p-space-md text-on-surface">
                    <p className="font-body-sm text-body-sm leading-relaxed text-secondary whitespace-pre-wrap">
                      “{activeBottle.text}”
                    </p>
                    <div className="flex items-center justify-between mt-space-sm pt-space-xs font-label-sm text-label-sm text-on-surface-variant border-t border-surface-container/40">
                      <span>Thả trôi vào {new Date(activeBottle.createdAt).toLocaleDateString('vi-VN')}</span>
                      <span className="text-primary flex items-center gap-1">
                        <span className="material-symbols-outlined text-[13px]">lock</span> Ẩn danh tuyệt đối
                      </span>
                    </div>
                  </div>
                )}
              </div>
            </section>

            {/* 3. Vertical Timeline: 5 Responses */}
            <section className="w-full space-y-space-md">
              <div className="flex items-center justify-between px-space-xs">
                <div className="flex items-center gap-space-xs">
                  <span className="material-symbols-outlined text-primary text-[18px]">waves</span>
                  <span className="font-headline-sm text-headline-sm text-on-surface">
                    Tiếng vọng từ biển khơi
                  </span>
                </div>
                <span className="font-label-sm text-label-sm text-on-surface-variant">
                  {replies.length}/5 đã mở
                </span>
              </div>

              {replies.length === 0 ? (
                <div className="p-6 rounded-xl bg-surface-container-low/60 text-center text-secondary text-sm">
                  Chưa có người lạ nào gửi hồi âm vào chai này. Sóng biển đang đưa chai trôi tiếp...
                </div>
              ) : (
                /* Timeline Root Container */
                <div className="relative pl-7 space-y-space-md">
                  {/* Continuous Glowing Line */}
                  <div className="absolute left-3 top-3 bottom-5 w-0.5 bg-gradient-to-b from-primary via-primary-container/40 to-surface-variant rounded-full"></div>

                  {replies.map((reply, idx) => {
                    const nodeIcon = replyNodeIcons[idx % replyNodeIcons.length];
                    const tag = replyTags[idx % replyTags.length];
                    const isSelected = selectedReplyIndex === idx;

                    return (
                      <div key={reply.id || idx} className="relative group">
                        {/* Timeline Node */}
                        <div className="absolute -left-7 top-3 w-6 h-6 rounded-full bg-surface-container-high flex items-center justify-center shadow-[0_0_10px_rgba(95,209,198,0.4)] z-10">
                          <span className="text-[13px] leading-none">{nodeIcon}</span>
                        </div>

                        {/* Glass Card Bubble */}
                        <div
                          onClick={() => {
                            setSelectedReplyIndex(idx);
                            showToast(`Đã chọn lời nhắn thứ ${idx + 1} để chia sẻ 💌`, 'favorite');
                          }}
                          className={`cursor-pointer reply-item transition-all duration-200 rounded-xl p-space-md shadow-md ${
                            reply.isHidden
                              ? 'bg-surface-container-lowest/50 opacity-60 border border-dashed border-outline-variant/40'
                              : isSelected
                              ? 'bg-surface-container-high shadow-[0_0_20px_rgba(95,209,198,0.22)] ring-1 ring-primary/40'
                              : 'bg-surface-container-low/80 backdrop-blur-md hover:bg-surface-container-high/90'
                          }`}
                        >
                          <div className="flex items-center justify-between pb-space-xs">
                            <div className="flex items-center gap-space-xs min-w-0">
                              <span className="font-label-md text-label-md text-primary font-semibold truncate">
                                Người qua biển thứ {idx + 1}
                              </span>
                              <span className="text-on-surface-variant text-[11px]">
                                • {new Date(reply.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                              </span>
                              {reply.isHidden && (
                                <span className="px-1.5 py-0.2 rounded bg-error-container/60 text-error text-[10px]">
                                  Đã ẩn
                                </span>
                              )}
                            </div>
                            <div className="flex items-center gap-space-xs">
                              {/* Heart reply */}
                              <button
                                aria-label="Thả tim phản hồi"
                                onClick={(e) => handleHeartReply(reply, e)}
                                className="w-7 h-7 flex items-center justify-center rounded-full text-on-surface-variant hover:text-error transition-colors"
                              >
                                <span className={`material-symbols-outlined text-[16px] ${reply.heartsCount ? 'text-error' : ''}`}>
                                  favorite
                                </span>
                              </button>
                              {/* Hide / Unhide reply */}
                              <button
                                aria-label={reply.isHidden ? 'Hiện lại' : 'Ẩn'}
                                onClick={(e) => handleToggleHideReply(reply, e)}
                                title={reply.isHidden ? 'Hiện lại lời nhắn' : 'Ẩn phản hồi'}
                                className="w-7 h-7 flex items-center justify-center rounded-full text-on-surface-variant hover:text-on-surface transition-colors"
                              >
                                <span className="material-symbols-outlined text-[16px]">
                                  {reply.isHidden ? 'visibility' : 'visibility_off'}
                                </span>
                              </button>
                            </div>
                          </div>

                          <p className="font-body-md text-body-md text-on-surface leading-relaxed mt-1">
                            "{reply.text}"
                          </p>

                          <div className="mt-space-sm flex items-center justify-between pt-1">
                            <span className="font-label-sm text-label-sm text-secondary flex items-center gap-1">
                              <span className="material-symbols-outlined text-[14px]">{tag.icon}</span>
                              {tag.label}
                            </span>
                            {isSelected && (
                              <span className="font-label-sm text-label-sm text-primary flex items-center gap-0.5">
                                <span className="material-symbols-outlined text-[14px]">check_circle</span>
                                Đã chọn
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>

            {/* 4. Khu vực tương tác ở đáy (Bottom Section) matching design/journey */}
            {replies.length > 0 && (
              <section className="w-full space-y-space-md pt-space-xs">
                {/* Prompt */}
                <div className="text-center px-space-md space-y-0.5">
                  <div className="inline-flex items-center gap-1.5 text-primary">
                    <span className="material-symbols-outlined text-[18px]">favorite</span>
                    <span className="font-label-lg text-label-lg font-semibold">
                      Lời nhắn nào làm bạn thấy ấm nhất?
                    </span>
                  </div>
                  <p className="font-body-sm text-body-sm text-on-surface-variant">
                    Chạm vào lá thư bạn yêu thích ở trên để đính kèm vào kỷ niệm đại dương.
                  </p>
                </div>

                {/* Action Buttons */}
                <div className="grid grid-cols-2 gap-space-sm w-full">
                  {/* Save to Chest Button */}
                  <button
                    onClick={handleSaveToArchive}
                    className="w-full h-12 rounded-full bg-surface-container-high/90 hover:bg-surface-variant text-secondary flex items-center justify-center gap-space-xs shadow-md active:scale-95 transition-all"
                  >
                    <span className="material-symbols-outlined text-[20px] text-primary">bookmark</span>
                    <span className="font-label-lg text-label-lg font-semibold">Lưu lại</span>
                  </button>
                  {/* Create Share Card Button */}
                  <button
                    onClick={handleCreateShareCard}
                    className="w-full h-12 rounded-full bg-primary-container text-on-primary hover:bg-primary-fixed flex items-center justify-center gap-space-xs shadow-[0_4px_20px_rgba(95,209,198,0.35)] active:scale-95 transition-all"
                  >
                    <span className="material-symbols-outlined text-[20px] text-on-primary">auto_awesome</span>
                    <span className="font-label-lg text-label-lg font-semibold text-on-primary">
                      Tạo thẻ chia sẻ
                    </span>
                  </button>
                </div>

                {/* Reassurance / Privacy Note */}
                <div className="flex items-center justify-center gap-space-xs text-center px-space-sm">
                  <span className="material-symbols-outlined text-[15px] text-on-surface-variant">encrypted</span>
                  <span className="font-label-sm text-label-sm text-on-surface-variant leading-snug">
                    Những lời hồi đáp này được lưu giữ riêng tư trong nhật ký đại dương của bạn.
                  </span>
                </div>
              </section>
            )}
          </div>
        )}

        {/* Interactive Toast Notification matching design/journey */}
        {toastMessage && (
          <div className="fixed bottom-8 left-1/2 -translate-x-1/2 bg-surface-container-highest/95 backdrop-blur-xl text-on-surface px-space-lg py-2.5 rounded-full shadow-2xl flex items-center gap-space-sm z-60 animate-fade-in border border-primary/20">
            <span className="material-symbols-outlined text-primary text-[20px]">
              {toastIcon}
            </span>
            <span className="font-body-sm text-body-sm">{toastMessage}</span>
          </div>
        )}
      </main>
    </div>
  );
};
