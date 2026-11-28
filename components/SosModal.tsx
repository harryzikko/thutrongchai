'use client';

import React from 'react';

interface SosModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const SosModal: React.FC<SosModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-surface-container-lowest/80 backdrop-blur-md flex items-end sm:items-center justify-center p-gutter transition-all duration-300">
      <div className="bg-surface-container-high rounded-2xl p-space-lg w-full max-w-sm flex flex-col shadow-2xl relative border border-surface-container-highest">
        <div className="flex items-center justify-between mb-space-sm">
          <div className="flex items-center gap-space-xs text-primary">
            <span className="material-symbols-outlined text-[22px]">health_and_safety</span>
            <span className="font-headline-sm text-headline-sm font-semibold">
              Bạn không đơn độc
            </span>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-surface-container flex items-center justify-center text-on-surface-variant hover:text-on-surface"
          >
            <span className="material-symbols-outlined text-[18px]">close</span>
          </button>
        </div>

        <p className="font-body-sm text-body-sm text-secondary mb-space-md leading-relaxed">
          Nếu đêm nay quá nặng nề hoặc bạn có ý nghĩ muốn làm hại bản thân, hãy chia sẻ ngay với những người sẵn sàng lắng nghe và bảo vệ bạn:
        </p>

        <div className="flex flex-col gap-space-xs mb-space-md">
          {/* Đường dây Ngày Mai */}
          <a
            className="p-3 rounded-xl bg-surface-container flex items-center justify-between text-on-surface hover:bg-surface-container-highest transition-colors"
            href="tel:0963061414"
          >
            <div className="flex flex-col">
              <span className="font-label-lg text-label-lg font-semibold text-primary">
                096 306 1414
              </span>
              <span className="font-label-sm text-label-sm text-on-surface-variant">
                Đường dây Ngày Mai (Người trầm cảm & Khủng hoảng)
              </span>
            </div>
            <span className="material-symbols-outlined text-primary text-[20px]">call</span>
          </a>

          {/* Tổng đài 111 */}
          <a
            className="p-3 rounded-xl bg-surface-container flex items-center justify-between text-on-surface hover:bg-surface-container-highest transition-colors"
            href="tel:111"
          >
            <div className="flex flex-col">
              <span className="font-label-lg text-label-lg font-semibold text-primary">
                111
              </span>
              <span className="font-label-sm text-label-sm text-on-surface-variant">
                Tổng đài Quốc gia Bảo vệ Trẻ em (Miễn phí 24/7)
              </span>
            </div>
            <span className="material-symbols-outlined text-primary text-[20px]">call</span>
          </a>

          {/* Tổng đài 1800 1567 */}
          <a
            className="p-3 rounded-xl bg-surface-container flex items-center justify-between text-on-surface hover:bg-surface-container-highest transition-colors"
            href="tel:18001567"
          >
            <div className="flex flex-col">
              <span className="font-label-lg text-label-lg font-semibold text-primary">
                1800 1567
              </span>
              <span className="font-label-sm text-label-sm text-on-surface-variant">
                Tổng đài Phím Số 3 (Can thiệp khủng hoảng tinh thần)
              </span>
            </div>
            <span className="material-symbols-outlined text-primary text-[20px]">call</span>
          </a>

          {/* Cấp cứu 115 */}
          <a
            className="p-3 rounded-xl bg-surface-container flex items-center justify-between text-on-surface hover:bg-surface-container-highest transition-colors"
            href="tel:115"
          >
            <div className="flex flex-col">
              <span className="font-label-lg text-label-lg font-semibold text-primary">
                115
              </span>
              <span className="font-label-sm text-label-sm text-on-surface-variant">
                Cấp cứu Y tế khẩn cấp
              </span>
            </div>
            <span className="material-symbols-outlined text-primary text-[20px]">call</span>
          </a>
        </div>

        <p className="font-label-sm text-label-sm text-on-surface-variant/60 text-center mb-3">
          Thư Trong Chai không thay thế chuyên gia hỗ trợ tâm lý.
        </p>

        <button
          onClick={onClose}
          className="w-full py-2.5 rounded-full bg-primary-container text-on-primary font-label-lg text-label-lg font-semibold text-center"
        >
          Tôi sẽ ổn thôi, cảm ơn bạn
        </button>
      </div>
    </div>
  );
};
