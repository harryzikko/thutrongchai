'use client';

import React from 'react';

interface SosModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const SosModal: React.FC<SosModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[110] bg-[#07152b]/95 backdrop-blur-2xl flex items-center justify-center p-4 transition-all duration-300">
      <div className="relative w-full max-w-sm rounded-3xl bg-[#0e243f]/95 border border-[#2b588c]/60 p-6 shadow-[0_12px_48px_rgba(0,10,24,0.7)] backdrop-blur-2xl flex flex-col animate-fade-in">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2 text-[#8fe3f0]">
            <span className="material-symbols-outlined text-[22px]">health_and_safety</span>
            <span className="font-serif text-base sm:text-lg text-[#cfe6f5] font-normal tracking-wide">
              Bạn không đơn độc
            </span>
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
          Nếu đêm nay quá nặng nề hoặc bạn có ý nghĩ muốn làm hại bản thân, hãy chia sẻ ngay với những người sẵn sàng lắng nghe và bảo vệ bạn:
        </p>

        <div className="flex flex-col gap-2 mb-4">
          {/* Đường dây Ngày Mai */}
          <a
            className="p-3 rounded-2xl bg-[#061426]/70 border border-[#2b588c]/40 hover:border-[#8fe3f0]/50 hover:bg-[#152e4e]/80 flex items-center justify-between transition-all group"
            href="tel:0963061414"
          >
            <div className="flex flex-col">
              <span className="font-mono text-sm font-semibold text-[#8fe3f0]">
                096 306 1414
              </span>
              <span className="font-serif text-xs text-cyan-100/70">
                Đường dây Ngày Mai (Người trầm cảm & Khủng hoảng)
              </span>
            </div>
            <span className="material-symbols-outlined text-[#8fe3f0] text-[20px] group-hover:scale-110 transition-transform">
              call
            </span>
          </a>

          {/* Tổng đài 111 */}
          <a
            className="p-3 rounded-2xl bg-[#061426]/70 border border-[#2b588c]/40 hover:border-[#8fe3f0]/50 hover:bg-[#152e4e]/80 flex items-center justify-between transition-all group"
            href="tel:111"
          >
            <div className="flex flex-col">
              <span className="font-mono text-sm font-semibold text-[#8fe3f0]">
                111
              </span>
              <span className="font-serif text-xs text-cyan-100/70">
                Tổng đài Quốc gia Bảo vệ Trẻ em (Miễn phí 24/7)
              </span>
            </div>
            <span className="material-symbols-outlined text-[#8fe3f0] text-[20px] group-hover:scale-110 transition-transform">
              call
            </span>
          </a>

          {/* Tổng đài 1800 1567 */}
          <a
            className="p-3 rounded-2xl bg-[#061426]/70 border border-[#2b588c]/40 hover:border-[#8fe3f0]/50 hover:bg-[#152e4e]/80 flex items-center justify-between transition-all group"
            href="tel:18001567"
          >
            <div className="flex flex-col">
              <span className="font-mono text-sm font-semibold text-[#8fe3f0]">
                1800 1567
              </span>
              <span className="font-serif text-xs text-cyan-100/70">
                Tổng đài Phím Số 3 (Can thiệp khủng hoảng tinh thần)
              </span>
            </div>
            <span className="material-symbols-outlined text-[#8fe3f0] text-[20px] group-hover:scale-110 transition-transform">
              call
            </span>
          </a>

          {/* Cấp cứu 115 */}
          <a
            className="p-3 rounded-2xl bg-[#061426]/70 border border-[#2b588c]/40 hover:border-[#8fe3f0]/50 hover:bg-[#152e4e]/80 flex items-center justify-between transition-all group"
            href="tel:115"
          >
            <div className="flex flex-col">
              <span className="font-mono text-sm font-semibold text-[#8fe3f0]">
                115
              </span>
              <span className="font-serif text-xs text-cyan-100/70">
                Cấp cứu Y tế khẩn cấp
              </span>
            </div>
            <span className="material-symbols-outlined text-[#8fe3f0] text-[20px] group-hover:scale-110 transition-transform">
              call
            </span>
          </a>
        </div>

        <p className="font-serif italic text-[11px] text-cyan-200/50 text-center mb-3">
          Thư Trong Chai không thay thế chuyên gia hỗ trợ tâm lý.
        </p>

        <button
          onClick={onClose}
          className="w-full py-2.5 rounded-full font-serif text-sm border border-[#8fe3f0]/45 bg-[#0a1f44]/80 text-[#cfe6f5] hover:bg-[#8fe3f0]/25 shadow-[0_0_20px_rgba(143,227,240,0.25)] font-semibold text-center active:scale-95 transition-all"
        >
          Tôi sẽ ổn thôi, cảm ơn bạn
        </button>
      </div>
    </div>
  );
};
