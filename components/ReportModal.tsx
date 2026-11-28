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
    <div className="fixed inset-0 z-50 bg-surface-container-lowest/80 backdrop-blur-md flex items-center justify-center p-4">
      <div className="bg-surface-container-high rounded-2xl p-space-lg w-full max-w-sm flex flex-col shadow-2xl relative border border-surface-container-highest">
        <div className="flex items-center justify-between mb-3 text-primary">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-[22px] text-error">flag</span>
            <span className="font-headline-sm text-headline-sm font-semibold text-secondary-fixed">
              Báo cáo vi phạm
            </span>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-surface-container flex items-center justify-center text-on-surface-variant hover:text-on-surface"
          >
            <span className="material-symbols-outlined text-[18px]">close</span>
          </button>
        </div>

        {submitted ? (
          <div className="py-6 text-center text-primary flex flex-col items-center gap-2">
            <span className="material-symbols-outlined text-[36px]">check_circle</span>
            <p className="font-body-md text-secondary-fixed">
              Cảm ơn bạn. Chai này đã được gỡ khỏi biển để ban quản trị xem xét.
            </p>
          </div>
        ) : (
          <>
            <p className="font-body-sm text-body-sm text-secondary mb-4 leading-relaxed">
              Hãy cho chúng mình biết lý do bức thư này không phù hợp với không gian bình yên:
            </p>

            <div className="flex flex-col gap-2 mb-4">
              {reasons.map((r) => (
                <label
                  key={r}
                  className={`p-3 rounded-xl flex items-center gap-2 cursor-pointer transition-colors text-sm ${
                    reason === r
                      ? 'bg-primary/20 text-secondary-fixed font-medium'
                      : 'bg-surface-container text-on-surface-variant hover:bg-surface-container-highest'
                  }`}
                >
                  <input
                    type="radio"
                    name="reportReason"
                    checked={reason === r}
                    onChange={() => setReason(r)}
                    className="accent-primary"
                  />
                  <span>{r}</span>
                </label>
              ))}

              {reason === 'Khác' && (
                <textarea
                  value={customText}
                  onChange={(e) => setCustomText(e.target.value)}
                  placeholder="Ghi rõ lý do..."
                  className="w-full mt-1 p-2.5 rounded-xl bg-surface-container-lowest text-secondary-fixed text-xs focus:outline-none"
                  rows={2}
                />
              )}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 py-2.5 rounded-full bg-surface-container text-secondary text-sm font-semibold"
              >
                Huỷ
              </button>
              <button
                type="button"
                disabled={isSubmitting}
                onClick={handleSubmit}
                className="flex-1 py-2.5 rounded-full bg-error-container text-on-error-container hover:brightness-110 text-sm font-semibold"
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
