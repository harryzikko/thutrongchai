'use client';

import React, { useState } from 'react';

interface ReportModalProps {
  bottleId: string | null;
  reporterDevice: string;
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export const ReportModal: React.FC<ReportModalProps> = ({
  bottleId,
  reporterDevice,
  isOpen,
  onClose,
  onSuccess
}) => {
  const [reason, setReason] = useState('Quấy rối hoặc ngôn từ thô tục');
  const [customText, setCustomText] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  if (!isOpen || !bottleId) return null;

  const reasons = [
    'Quấy rối hoặc ngôn từ thô tục',
    'Lộ thông tin cá nhân (SĐT, địa chỉ, tài khoản)',
    'Nội dung tiêu cực độc hại hoặc tự hại',
    'Spam, quảng cáo thương mại',
    'Khác'
  ];

  const handleSubmit = async () => {
    setIsSubmitting(true);
    try {
      const finalReason = reason === 'Khác' ? customText : reason;
      await fetch(`/api/bottles/${bottleId}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'report',
          reporterDevice,
          reason: finalReason || 'Báo cáo vi phạm'
        })
      });

      setSubmitted(true);
      setTimeout(() => {
        setSubmitted(false);
        onSuccess();
        onClose();
      }, 1500);
    } catch (e) {
      console.warn('Report error:', e);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[110] bg-[#07152b]/95 backdrop-blur-2xl flex items-center justify-center p-4">
      <div className="relative w-full max-w-sm rounded-3xl bg-[#0e243f]/95 border border-[#2b588c]/60 p-6 shadow-[0_12px_48px_rgba(0,10,24,0.7)] backdrop-blur-2xl flex flex-col animate-fade-in">
        <div className="flex items-center justify-between mb-3 text-cyan-200">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-[22px] text-red-400">flag</span>
            <h3 className="font-serif text-base sm:text-lg text-[#cfe6f5] font-normal tracking-wide">
              Báo cáo vi phạm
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

        {submitted ? (
          <div className="py-8 text-center text-[#8fe3f0] flex flex-col items-center gap-3">
            <span className="material-symbols-outlined text-[40px] text-[#8fe3f0]">check_circle</span>
            <p className="font-serif text-sm text-[#cfe6f5] leading-relaxed">
              Cảm ơn bạn. Chai này đã được giữ lại để ban điều hành xem xét.
            </p>
          </div>
        ) : (
          <>
            <p className="font-serif text-xs text-cyan-200/80 mb-4 leading-relaxed">
              Hãy cho chúng mình biết lý do bức thư này không phù hợp với không gian bình yên:
            </p>

            <div className="flex flex-col gap-2 mb-4">
              {reasons.map((r) => (
                <label
                  key={r}
                  className={`p-3 rounded-2xl flex items-center gap-2.5 cursor-pointer transition-all text-xs font-serif ${
                    reason === r
                      ? 'bg-[#8fe3f0]/20 text-[#8fe3f0] border border-[#8fe3f0]/60 font-medium'
                      : 'bg-[#061426]/70 border border-[#2b588c]/40 text-[#cfe6f5]/80 hover:bg-[#152e4e]/70'
                  }`}
                >
                  <input
                    type="radio"
                    name="reportReason"
                    checked={reason === r}
                    onChange={() => setReason(r)}
                    className="accent-[#8fe3f0]"
                  />
                  <span>{r}</span>
                </label>
              ))}

              {reason === 'Khác' && (
                <textarea
                  value={customText}
                  onChange={(e) => setCustomText(e.target.value)}
                  placeholder="Ghi rõ lý do của bạn..."
                  className="w-full mt-1 p-3 rounded-2xl bg-[#061426]/80 border border-[#2b588c]/50 text-[#cfe6f5] placeholder:text-cyan-200/40 font-sans text-xs focus:outline-none focus:border-[#8fe3f0]/60 resize-none transition-all"
                  rows={2}
                />
              )}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 py-2.5 rounded-full font-serif text-xs border border-[#2b588c]/60 bg-[#152e4e]/80 text-[#cfe6f5] hover:bg-[#1b3d68] active:scale-95 transition-all"
              >
                Huỷ
              </button>
              <button
                type="button"
                disabled={isSubmitting}
                onClick={handleSubmit}
                className="flex-1 py-2.5 rounded-full font-serif text-xs border border-red-500/50 bg-red-950/70 text-red-200 hover:bg-red-900/80 font-semibold active:scale-95 disabled:opacity-40 transition-all"
              >
                {isSubmitting ? 'Đang gửi...' : 'Gửi báo cáo'}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};
