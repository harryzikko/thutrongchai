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
    <div className="fixed inset-0 z-50 bg-surface-container-lowest/80 backdrop-blur-md flex items-center justify-center p-4">
      <div className="bg-surface-container-high rounded-2xl p-space-lg w-full max-w-sm flex flex-col shadow-2xl relative border border-surface-container-highest">
        <h3 className="font-headline-sm text-headline-sm font-semibold text-secondary-fixed mb-2">
          Khiếu nại mở khóa thiết bị
        </h3>
        <p className="font-body-sm text-body-sm text-secondary mb-4 leading-relaxed">
          Thiết bị của bạn đang bị giới hạn do nhận cảnh báo vi phạm tiêu chuẩn cộng đồng. Hãy gửi lý do để quản trị viên xem xét:
        </p>

        {message ? (
          <div className="p-4 rounded-xl bg-primary/20 text-primary text-center text-sm font-medium">
            {message}
          </div>
        ) : (
          <>
            <textarea
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Giải thích lý do khiếu nại..."
              rows={4}
              className="w-full p-3 rounded-xl bg-surface-container-lowest text-secondary-fixed font-body-sm focus:outline-none mb-4 resize-none"
            />

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 py-2.5 rounded-full bg-surface-container text-secondary text-sm font-semibold"
              >
                Đóng
              </button>
              <button
                type="button"
                disabled={isSubmitting || !reason.trim()}
                onClick={handleSubmit}
                className="flex-1 py-2.5 rounded-full bg-primary-container text-on-primary font-semibold text-sm disabled:opacity-50"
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
