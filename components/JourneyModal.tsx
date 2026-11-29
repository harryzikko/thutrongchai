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
    <div className="fixed inset-0 z-[1000] bg-[#07152b] text-cyan-50 font-sans flex flex-col min-h-screen overflow-y-auto select-auto animate-fade-in">
      {/* Top Header matching oceanic design */}
      <header className="fixed top-0 inset-x-0 z-[1000] pt-safe bg-[#091730]/95 backdrop-blur-xl shadow-[0_4px_24px_rgba(0,0,0,0.35)] border-b border-[#2b588c]/40">
        <div className="h-16 px-4 sm:px-6 flex items-center justify-between max-w-lg mx-auto">
          <div className="flex items-center gap-2">
            <button
              onClick={onClose}
              aria-label="Quay lại"
              className="w-10 h-10 flex items-center justify-center rounded-full bg-[#152e4e]/85 hover:bg-[#1b3d68] border border-[#2b588c]/60 text-cyan-200 hover:text-white transition-all active:scale-95"
            >
              <span className="material-symbols-outlined text-[20px]">arrow_back</span>
            </button>
            <h1 className="font-serif text-base sm:text-lg text-[#cfe6f5] tracking-wide truncate max-w-[220px]">
              {isDocked ? 'Chai Của Bạn Đã Cập Bến' : 'Hải Trình Của Chai'}
            </h1>
          </div>
          <button
            onClick={onClose}
            aria-label="Đóng"
            className="w-10 h-10 flex items-center justify-center rounded-full bg-[#152e4e]/85 hover:bg-[#1b3d68] border border-[#2b588c]/60 text-cyan-200 hover:text-white transition-all active:scale-95"
          >
            <span className="material-symbols-outlined text-[20px]">close</span>
          </button>
        </div>
      </header>

      {/* Main Container */}
      <main className="flex-1 flex flex-col relative w-full pt-20 pb-safe min-h-screen max-w-lg mx-auto px-4 sm:px-6">
        {/* Ambient Glow Orbs */}
        <div className="absolute -top-10 left-1/2 -translate-x-1/2 w-72 h-72 rounded-full bg-cyan-500/10 blur-[80px] pointer-events-none -z-10"></div>
        <div className="absolute top-[480px] -left-16 w-60 h-60 rounded-full bg-blue-500/10 blur-[70px] pointer-events-none -z-10"></div>

        {isLoading ? (
          <div className="flex-1 flex flex-col items-center justify-center space-y-3 py-24 text-center">
            <span className="material-symbols-outlined text-[#8fe3f0] text-[36px] animate-spin">
              sailing
            </span>
            <p className="font-serif text-cyan-200">Đang đón nhận hải trình từ khơi xa...</p>
          </div>
        ) : bottles.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center space-y-4 py-24 text-center px-4">
            <div className="w-16 h-16 rounded-full bg-[#152e4e] border border-[#2b588c]/50 flex items-center justify-center text-[#8fe3f0]">
              <span className="material-symbols-outlined text-[32px]">explore</span>
            </div>
            <h3 className="font-serif text-lg text-[#cfe6f5]">Chưa có chai hải trình nào</h3>
            <p className="text-xs text-cyan-200/60 max-w-xs leading-relaxed font-sans">
              Khi bạn thả chai và bật “Cho phép chai đi xa”, chai sẽ trôi qua tối đa 5 người lạ để nhận lại những lời nhắn vỗ về.
            </p>
            <button
              onClick={onClose}
              className="btn px-6 py-2.5 rounded-full font-serif text-xs border border-[#8fe3f0]/45 bg-[#0a1f44]/80 text-[#cfe6f5] hover:bg-[#8fe3f0]/25 transition-all shadow-md active:scale-95"
            >
              Thả một chai ngay
            </button>
          </div>
        ) : !activeBottle ? null : (
          <div className="flex flex-col w-full relative space-y-4 pb-16">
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
                    className={`flex-shrink-0 px-3.5 py-1.5 rounded-full text-xs font-serif transition-all flex items-center gap-1.5 ${
                      selectedBottleIndex === idx
                        ? 'bg-[#8fe3f0]/25 text-[#8fe3f0] border border-[#8fe3f0] shadow-[0_0_12px_rgba(143,227,240,0.3)] font-semibold'
                        : 'bg-[#152e4e]/70 border border-[#2b588c]/40 text-[#cfe6f5]/70 hover:text-white'
                    }`}
                  >
                    <span>{b.status === 'docked' ? '🌅' : '⛵'}</span>
                    <span>Chai #{idx + 1} ({b.topic})</span>
                  </button>
                ))}
              </div>
            )}

            {/* 1. Header / Banner chào mừng */}
            <div className="flex flex-col items-center text-center space-y-2 pt-2">
              {/* Status Badge */}
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#152e4e]/90 border border-cyan-400/30 text-[#8fe3f0] shadow-[0_0_16px_rgba(95,209,198,0.2)]">
                <span className="material-symbols-outlined text-[15px]">
                  {isDocked ? 'wb_twilight' : 'sailing'}
                </span>
                <span className="text-xs font-serif tracking-wide">
                  {isDocked
                    ? `Hải trình đã hoàn tất • Trôi dạt ${activeBottle.distanceNauticalMiles || 12} hải lý`
                    : `Hải trình đang tiếp diễn • Trôi dạt ${activeBottle.distanceNauticalMiles || 3} hải lý`}
                </span>
              </div>

              {/* Title & Subtitle */}
              <div className="space-y-1 max-w-sm">
                <h2 className="font-serif text-xl sm:text-2xl text-[#cfe6f5] tracking-wide">
                  {isDocked ? 'Chai của bạn đã cập bến 🌅' : 'Chai đang trên hải trình ⛵'}
                </h2>
                <p className="text-xs text-cyan-200/70 leading-relaxed font-sans">
                  {isDocked
                    ? 'Bức thư bạn thả đêm ấy đã nhận được những lời hồi đáp dịu dàng từ đại dương.'
                    : `Đã có ${replies.length}/5 người lạ qua biển gửi lời nhắn vỗ về vào chai của bạn.`}
                </p>
              </div>

              {/* Dawn Ocean Visual Ambient Strip */}
              <div className="w-full h-24 rounded-2xl overflow-hidden relative shadow-md mt-1 bg-gradient-to-r from-[#02132c] via-[#092b4d] to-[#123e59] border border-cyan-400/30 flex flex-col justify-end p-4">
                <div className="flex items-end justify-between">
                  <span className="font-serif text-xs text-[#8fe3f0] flex items-center gap-1">
                    <span className="material-symbols-outlined text-[15px]">water</span>
                    {isDocked ? 'Bình minh trên biển lặng' : 'Sóng đêm trôi dạt'}
                  </span>
                  <span className="font-serif text-xs text-cyan-200">
                    {replies.length} phong thư hồi âm
                  </span>
                </div>
              </div>
            </div>

            {/* 2. Collapsed Card: Original Bottle Letter */}
            <section className="w-full">
              <div className="bg-[#0e243f]/80 backdrop-blur-md rounded-2xl p-4 sm:p-5 border border-[#2b588c]/50 shadow-lg transition-all duration-300">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-9 h-9 rounded-full bg-cyan-500/15 border border-cyan-400/30 flex items-center justify-center text-[#8fe3f0] flex-shrink-0">
                      <span className="material-symbols-outlined text-[18px]">mark_email_read</span>
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="font-serif text-xs text-cyan-200/80">
                          Bức thư bạn đã gửi
                        </span>
                        <span className="px-2 py-0.5 rounded-full bg-[#152e4e] text-cyan-200 border border-[#2b588c]/40 text-[10px] font-serif">
                          {activeBottle.topic}
                        </span>
                      </div>
                      {!isOriginalExpanded && (
                        <p className="font-serif text-xs sm:text-sm text-[#cfe6f5]/90 italic mt-1 line-clamp-1">
                          “{activeBottle.text}”
                        </p>
                      )}
                    </div>
                  </div>
                  <button
                    aria-label="Mở rộng thư gốc"
                    onClick={() => setIsOriginalExpanded(!isOriginalExpanded)}
                    className="text-cyan-300 hover:text-white p-1 rounded-full flex-shrink-0 transition-transform duration-200"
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
                  <div className="mt-3 pt-3 bg-[#061426]/70 border border-[#2b588c]/40 rounded-xl p-3.5 text-cyan-50">
                    <p className="font-serif text-sm leading-relaxed text-[#cfe6f5] whitespace-pre-wrap">
                      “{activeBottle.text}”
                    </p>
                    <div className="flex items-center justify-between mt-3 pt-2 text-xs text-cyan-200/60 border-t border-[#2b588c]/30 font-sans">
                      <span>Thả trôi vào {new Date(activeBottle.createdAt).toLocaleDateString('vi-VN')}</span>
                      <span className="text-[#8fe3f0] flex items-center gap-1">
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
                          className={`cursor-pointer reply-item transition-all duration-200 rounded-2xl p-4 shadow-md border ${
                            reply.isHidden
                              ? 'bg-[#061426]/50 opacity-60 border-dashed border-[#2b588c]/40'
                              : isSelected
                              ? 'bg-[#122e4d] border-cyan-400 shadow-[0_0_20px_rgba(95,209,198,0.25)]'
                              : 'bg-[#0e243f]/80 backdrop-blur-md border-[#2b588c]/50 hover:border-cyan-400/40 hover:bg-[#122e4d]/70'
                          }`}
                        >
                          <div className="flex items-center justify-between pb-1.5">
                            <div className="flex items-center gap-1.5 min-w-0">
                              <span className="font-serif text-xs text-[#8fe3f0] font-semibold truncate">
                                Người qua biển thứ {idx + 1}
                              </span>
                              <span className="text-cyan-200/60 text-[11px] font-sans">
                                • {new Date(reply.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                              </span>
                              {reply.isHidden && (
                                <span className="px-1.5 py-0.2 rounded bg-red-950/60 text-red-300 text-[10px] font-sans">
                                  Đã ẩn
                                </span>
                              )}
                            </div>
                            <div className="flex items-center gap-1">
                              {/* Heart reply */}
                              <button
                                aria-label="Thả tim phản hồi"
                                onClick={(e) => handleHeartReply(reply, e)}
                                className="w-7 h-7 flex items-center justify-center rounded-full text-cyan-200/60 hover:text-pink-300 transition-colors"
                              >
                                <span className={`material-symbols-outlined text-[16px] ${reply.heartsCount ? 'text-pink-400' : ''}`}>
                                  favorite
                                </span>
                              </button>
                              {/* Hide / Unhide reply */}
                              <button
                                aria-label={reply.isHidden ? 'Hiện lại' : 'Ẩn'}
                                onClick={(e) => handleToggleHideReply(reply, e)}
                                title={reply.isHidden ? 'Hiện lại lời nhắn' : 'Ẩn phản hồi'}
                                className="w-7 h-7 flex items-center justify-center rounded-full text-cyan-200/60 hover:text-white transition-colors"
                              >
                                <span className="material-symbols-outlined text-[16px]">
                                  {reply.isHidden ? 'visibility' : 'visibility_off'}
                                </span>
                              </button>
                            </div>
                          </div>

                          <p className="font-serif text-sm text-[#cfe6f5] leading-relaxed mt-1">
                            "{reply.text}"
                          </p>

                          <div className="mt-2.5 flex items-center justify-between pt-1 text-xs text-cyan-200/70 border-t border-[#2b588c]/30 font-sans">
                            <span className="flex items-center gap-1">
                              <span className="material-symbols-outlined text-[14px] text-cyan-300">{tag.icon}</span>
                              {tag.label}
                            </span>
                            {isSelected && (
                              <span className="text-[#8fe3f0] flex items-center gap-0.5 font-serif">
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

            {/* 4. Khu vực tương tác ở đáy matching oceanic design */}
            {replies.length > 0 && (
              <section className="w-full space-y-3 pt-2">
                {/* Prompt */}
                <div className="text-center px-4 space-y-0.5">
                  <div className="inline-flex items-center gap-1.5 text-[#8fe3f0]">
                    <span className="material-symbols-outlined text-[18px]">favorite</span>
                    <span className="font-serif text-sm font-semibold">
                      Lời nhắn nào làm bạn thấy ấm nhất?
                    </span>
                  </div>
                  <p className="text-xs text-cyan-200/60 font-sans">
                    Chạm vào lá thư bạn yêu thích ở trên để đính kèm vào kỷ niệm đại dương.
                  </p>
                </div>

                {/* Action Buttons */}
                <div className="grid grid-cols-2 gap-3 w-full">
                  {/* Save to Chest Button */}
                  <button
                    onClick={handleSaveToArchive}
                    className="btn w-full h-12 rounded-full border border-[#2b588c]/60 bg-[#152e4e]/85 text-cyan-200 hover:text-white flex items-center justify-center gap-1.5 shadow-md active:scale-95 transition-all font-serif text-xs sm:text-sm"
                  >
                    <span className="material-symbols-outlined text-[18px] text-[#8fe3f0]">bookmark</span>
                    <span>Lưu lại</span>
                  </button>
                  {/* Create Share Card Button */}
                  <button
                    onClick={handleCreateShareCard}
                    className="btn w-full h-12 rounded-full border border-[#8fe3f0]/45 bg-[#0a1f44]/80 text-[#cfe6f5] hover:bg-[#8fe3f0]/25 flex items-center justify-center gap-1.5 shadow-[0_0_20px_rgba(143,227,240,0.3)] active:scale-95 transition-all font-serif text-xs sm:text-sm"
                  >
                    <span className="material-symbols-outlined text-[18px] text-cyan-300">auto_awesome</span>
                    <span>Tạo thẻ chia sẻ</span>
                  </button>
                </div>

                {/* Reassurance / Privacy Note */}
                <div className="flex items-center justify-center gap-1.5 text-center px-2">
                  <span className="material-symbols-outlined text-[15px] text-cyan-200/50">encrypted</span>
                  <span className="text-[11px] text-cyan-200/60 leading-snug font-sans">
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
