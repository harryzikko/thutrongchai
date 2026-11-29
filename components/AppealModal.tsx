'use client';

import React, { useState } from 'react';

interface AppealModalProps {
  deviceId: string;
  isOpen: boolean;
  onClose: () => void;
  onSubmitted: () => void;
}

export const AppealModal: React.FC<AppealModalProps> = ({
  deviceId,
  isOpen,
  onClose,
  onSubmitted
}) => {
  const [reason, setReason] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSubmit = async () => {
    if (!reason.trim()) return;
    setIsSubmitting(true);
    try {
      const res = await fetch('/api/appeals', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ deviceId, reason })
      });
      const data = await res.json();
      setMessage(data.message || 'Đơn khiếu nại đã được ghi nhận.');
      setTimeout(() => {
        onSubmitted();
        onClose();
      }, 2000);
    } catch (e) {
      setMessage('Lỗi gửi khiếu nại.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[110] bg-[#07152b]/95 backdrop-blur-2xl flex items-center justify-center p-4">
      <div className="relative w-full max-w-sm rounded-3xl bg-[#0e243f]/95 border border-[#2b588c]/60 p-6 shadow-[0_12px_48px_rgba(0,10,24,0.7)] backdrop-blur-2xl flex flex-col animate-fade-in">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-[#8fe3f0] text-[20px]">shield</span>
            <h3 className="font-serif text-base sm:text-lg text-[#cfe6f5] font-normal tracking-wide">
              Khiếu nại mở khóa
            </h3>
          </div>
          <button
            onClick={onClose}
            aria-label="Đóng"
            className="w-8 h-8 rounded-full bg-[#152e4e]/85 hover:bg-[#1b3d68] border border-[#2b588c]/60 text-cyan-200 hover:text-white flex items-center justify-center transition-all active:scale-95"
          >
            <span className="material-symbols-outlined text-[18px]">close</span>
          </button>
        </div>

        <p className="font-serif text-xs text-cyan-200/80 mb-4 leading-relaxed">
          Thiết bị của bạn đang bị giới hạn do nhận cảnh báo. Hãy gửi lý do để ban điều hành biển cả xem xét và hỗ trợ:
        </p>

        {message ? (
          <div className="p-4 rounded-2xl bg-[#0a1f44]/90 border border-[#8fe3f0]/40 text-[#8fe3f0] text-center font-serif text-xs sm:text-sm">
            {message}
          </div>
        ) : (
          <>
            <textarea
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Giải thích lý do khiếu nại của bạn..."
              rows={4}
              className="w-full p-3.5 rounded-2xl bg-[#061426]/80 border border-[#2b588c]/50 text-[#cfe6f5] placeholder:text-cyan-200/40 font-sans text-xs sm:text-sm focus:outline-none focus:border-[#8fe3f0]/60 mb-4 resize-none transition-all"
            />

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 py-2.5 rounded-full font-serif text-xs border border-[#2b588c]/60 bg-[#152e4e]/80 text-[#cfe6f5] hover:bg-[#1b3d68] active:scale-95 transition-all"
              >
                Đóng
              </button>
              <button
                type="button"
                disabled={isSubmitting || !reason.trim()}
                onClick={handleSubmit}
                className="flex-1 py-2.5 rounded-full font-serif text-xs border border-[#8fe3f0]/45 bg-[#0a1f44]/80 text-[#cfe6f5] hover:bg-[#8fe3f0]/25 shadow-[0_0_20px_rgba(143,227,240,0.25)] font-semibold active:scale-95 disabled:opacity-40 transition-all"
              >
                {isSubmitting ? 'Đang gửi...' : 'Gửi đơn'}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};
