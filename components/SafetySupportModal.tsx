'use client';

import React, { useState } from 'react';

interface SafetySupportModalProps {
  isOpen: boolean;
  onClose: () => void;
  bottleId?: string;
}

export const SafetySupportModal: React.FC<SafetySupportModalProps> = ({
  isOpen,
  onClose,
  bottleId
}) => {
  const [isAccordionOpen, setIsAccordionOpen] = useState(false);
  const [showTrustedContactModal, setShowTrustedContactModal] = useState(false);
  const [copiedPrompt, setCopiedPrompt] = useState(false);

  if (!isOpen) return null;

  const trustedMessagePrompt =
    'Chào bạn, dạo này mình thấy mọi thứ hơi quá tải và cảm thấy không ổn lắm. Bạn có thể dành cho mình chút thời gian lắng nghe hoặc trò chuyện cùng mình được không?';

  const handleCopyPrompt = () => {
    navigator.clipboard?.writeText(trustedMessagePrompt);
    setCopiedPrompt(true);
    setTimeout(() => setCopiedPrompt(false), 2500);
  };

  return (
    <div className="fixed inset-0 z-[110] bg-[#07152b]/98 backdrop-blur-2xl flex flex-col overflow-y-auto pt-safe pb-safe px-4 sm:px-6 select-auto animate-fade-in">
      {/* Top Header */}
      <header className="h-16 flex items-center justify-between border-b border-[#2b588c]/40 mb-3 max-w-lg mx-auto w-full">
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
            Nơi An Bình
          </h2>
        </div>
        <button
          onClick={onClose}
          aria-label="Đóng"
          className="flex items-center justify-center w-10 h-10 rounded-full bg-[#152e4e]/85 hover:bg-[#1b3d68] border border-[#2b588c]/60 text-cyan-200 hover:text-white transition-all active:scale-95"
        >
          <span className="material-symbols-outlined text-[20px]">close</span>
        </button>
      </header>

      {/* Main Support Sanctuary Canvas */}
      <main className="flex-1 flex flex-col relative w-full pt-2 pb-12 max-w-lg mx-auto">
        {/* Subtle Ambient Glow Orbs */}
        <div className="absolute -top-10 left-1/2 -translate-x-1/2 w-72 h-72 rounded-full bg-[#8fe3f0]/10 blur-3xl pointer-events-none" />
        <div className="absolute top-48 left-1/2 -translate-x-1/2 w-64 h-64 rounded-full bg-[#5fd1c6]/10 blur-[80px] pointer-events-none" />

        {/* Central Sanctuary Visual: Luminous Night Lantern */}
        <div className="relative w-full flex flex-col items-center justify-center py-4">
          <div className="relative w-36 h-36 sm:w-44 sm:h-44 flex items-center justify-center">
            <div
              className="absolute inset-0 rounded-full bg-[#8fe3f0]/10 animate-ping opacity-25"
              style={{ animationDuration: '4s' }}
            />
            <div className="absolute w-32 h-32 rounded-full bg-[#8fe3f0]/20 blur-xl" />

            {/* Lantern Container with Frosted Halo */}
            <div className="relative w-24 h-24 sm:w-28 sm:h-28 rounded-full bg-[#0a1f44]/80 backdrop-blur-md shadow-[0_0_36px_rgba(143,227,240,0.3)] flex items-center justify-center overflow-hidden border border-[#8fe3f0]/40">
              <div className="relative flex flex-col items-center">
                <span
                  className="material-symbols-outlined text-[#8fe3f0] text-[40px] drop-shadow-[0_0_12px_rgba(143,227,240,0.6)]"
                  style={{ fontVariationSettings: "'FILL' 1" }}
                >
                  nightlight
                </span>
                <div className="w-8 h-1 bg-[#8fe3f0]/30 rounded-full mt-1 blur-xs" />
              </div>
              {/* Gentle Floating Bioluminescent Embers */}
              <span className="absolute top-4 right-5 w-1.5 h-1.5 rounded-full bg-[#8fe3f0]/70 blur-[0.5px] animate-pulse" />
              <span
                className="absolute bottom-6 left-6 w-1 h-1 rounded-full bg-[#5fd1c6]/80 blur-[0.5px] animate-pulse"
                style={{ animationDelay: '1.2s' }}
              />
            </div>
          </div>
          {/* Soft Ocean Ripple */}
          <div className="w-24 h-1 rounded-full bg-gradient-to-r from-transparent via-[#8fe3f0]/35 to-transparent mt-2" />
        </div>

        {/* Solace Title & Tender Reassurance */}
        <div className="flex flex-col items-center text-center mt-2 px-2">
          <h1 className="font-serif text-xl sm:text-2xl text-[#cfe6f5] font-normal tracking-wide">
            Mình ở đây với bạn
          </h1>
          <p className="font-serif italic text-xs sm:text-sm text-cyan-100/80 mt-2 leading-relaxed max-w-sm">
            Cảm ơn bạn đã tin tưởng nói ra. Chai này mình giữ lại, chưa thả ra biển, vì bạn xứng đáng nhận được sự đồng hành ấm áp hơn.
          </p>
        </div>

        {/* Action Stack */}
        <div className="flex flex-col gap-3 mt-6 w-full">
          {/* Primary Support: Hotline Action */}
          <a
            href="tel:18001567"
            className="w-full flex items-center justify-between px-5 sm:px-6 py-4 rounded-full border border-[#8fe3f0]/45 bg-[#0a1f44]/80 text-[#cfe6f5] hover:bg-[#8fe3f0]/25 shadow-[0_0_24px_rgba(143,227,240,0.25)] active:scale-95 transition-all group"
          >
            <div className="flex items-center gap-3">
              <span
                className="material-symbols-outlined text-[22px] text-[#8fe3f0]"
                style={{ fontVariationSettings: "'FILL' 1" }}
              >
                call
              </span>
              <span className="font-serif text-sm sm:text-base font-medium tracking-wide">
                Gọi cho ai đó ngay (1800 1567)
              </span>
            </div>
            <span className="material-symbols-outlined text-[20px] text-[#8fe3f0] group-hover:translate-x-1 transition-transform">
              arrow_forward
            </span>
          </a>

          {/* Secondary Support: Gentle Frosted Touch */}
          <button
            type="button"
            onClick={() => setShowTrustedContactModal(true)}
            className="w-full flex items-center justify-between px-5 sm:px-6 py-4 rounded-full border border-[#2b588c]/60 bg-[#152e4e]/70 text-[#cfe6f5] hover:bg-[#1b3d68] active:scale-95 transition-all group"
          >
            <div className="flex items-center gap-3">
              <span
                className="material-symbols-outlined text-[22px] text-[#8fe3f0]"
                style={{ fontVariationSettings: "'FILL' 1" }}
              >
                forum
              </span>
              <span className="font-serif text-sm sm:text-base font-normal">
                Nhắn cho một người thân tin cậy
              </span>
            </div>
            <span className="material-symbols-outlined text-[20px] text-cyan-200/60 group-hover:translate-x-1 transition-transform">
              north_east
            </span>
          </button>

          {/* Tertiary / Quiet Respite */}
          <button
            type="button"
            onClick={onClose}
            className="w-full py-2.5 text-center text-xs font-serif text-cyan-200/60 hover:text-white transition-colors active:opacity-70"
          >
            Mình ổn, quay lại sau
          </button>
        </div>

        {/* Serene Expandable Resources Card */}
        <div className="mt-4 w-full rounded-2xl bg-[#0e243f]/80 border border-[#2b588c]/50 p-4 transition-all">
          <button
            type="button"
            onClick={() => setIsAccordionOpen(!isAccordionOpen)}
            className="w-full flex items-center justify-between text-left group"
          >
            <div className="flex items-center gap-2.5">
              <span className="material-symbols-outlined text-[#8fe3f0] text-[20px]">
                favorite
              </span>
              <span className="font-serif text-xs sm:text-sm text-[#cfe6f5] font-normal">
                Đường dây lắng nghe và đồng hành tâm lý 24/7
              </span>
            </div>
            <span
              className={`material-symbols-outlined text-cyan-200/60 text-[20px] transition-transform duration-300 ${
                isAccordionOpen ? 'rotate-180' : ''
              }`}
            >
              expand_more
            </span>
          </button>

          {/* Accordion Content */}
          {isAccordionOpen && (
            <div className="flex flex-col gap-2.5 mt-3 pt-3 border-t border-[#2b588c]/40">
              {/* Resource 1 */}
              <a
                href="tel:0963061414"
                className="flex items-center justify-between p-3 rounded-xl bg-[#061426]/70 border border-[#2b588c]/40 hover:border-[#8fe3f0]/50 text-[#cfe6f5] transition-all"
              >
                <div className="flex flex-col">
                  <span className="font-serif text-xs font-medium text-[#8fe3f0]">
                    Đường dây Ngày Mai
                  </span>
                  <span className="font-serif text-[11px] text-cyan-100/70">
                    Hỗ trợ người trầm cảm và khủng hoảng tâm lý (13:00 - 20:30)
                  </span>
                </div>
                <div className="flex items-center gap-1 text-[#8fe3f0] font-mono text-xs font-semibold shrink-0 ml-2">
                  <span>096 306 1414</span>
                  <span className="material-symbols-outlined text-[15px]">call</span>
                </div>
              </a>

              {/* Resource 2 */}
              <a
                href="tel:111"
                className="flex items-center justify-between p-3 rounded-xl bg-[#061426]/70 border border-[#2b588c]/40 hover:border-[#8fe3f0]/50 text-[#cfe6f5] transition-all"
              >
                <div className="flex flex-col">
                  <span className="font-serif text-xs font-medium text-[#8fe3f0]">
                    Tổng đài Quốc gia Bảo vệ Trẻ em & Thanh thiếu niên
                  </span>
                  <span className="font-serif text-[11px] text-cyan-100/70">
                    Tư vấn bảo vệ tâm lý miễn cước 24/7
                  </span>
                </div>
                <div className="flex items-center gap-1 text-[#8fe3f0] font-mono text-xs font-semibold shrink-0 ml-2">
                  <span>111</span>
                  <span className="material-symbols-outlined text-[15px]">call</span>
                </div>
              </a>

              {/* Resource 3 */}
              <a
                href="tel:18001567"
                className="flex items-center justify-between p-3 rounded-xl bg-[#061426]/70 border border-[#2b588c]/40 hover:border-[#8fe3f0]/50 text-[#cfe6f5] transition-all"
              >
                <div className="flex flex-col">
                  <span className="font-serif text-xs font-medium text-[#8fe3f0]">
                    Tổng đài Phím Số 3
                  </span>
                  <span className="font-serif text-[11px] text-cyan-100/70">
                    Hỗ trợ can thiệp khủng hoảng tinh thần (Miễn cước 24/7)
                  </span>
                </div>
                <div className="flex items-center gap-1 text-[#8fe3f0] font-mono text-xs font-semibold shrink-0 ml-2">
                  <span>1800 1567</span>
                  <span className="material-symbols-outlined text-[15px]">call</span>
                </div>
              </a>

              {/* Resource 4 */}
              <a
                href="tel:115"
                className="flex items-center justify-between p-3 rounded-xl bg-[#061426]/70 border border-[#2b588c]/40 hover:border-[#8fe3f0]/50 text-[#cfe6f5] transition-all"
              >
                <div className="flex flex-col">
                  <span className="font-serif text-xs font-medium text-[#8fe3f0]">
                    Cấp cứu y tế
                  </span>
                  <span className="font-serif text-[11px] text-cyan-100/70">
                    Hỗ trợ khẩn cấp y tế toàn quốc 24/7
                  </span>
                </div>
                <div className="flex items-center gap-1 text-[#8fe3f0] font-mono text-xs font-semibold shrink-0 ml-2">
                  <span>115</span>
                  <span className="material-symbols-outlined text-[15px]">call</span>
                </div>
              </a>
            </div>
          )}
        </div>

        {/* Quiet Footnote */}
        <div className="mt-4 text-center px-4">
          <p className="font-serif italic text-[11px] text-cyan-200/50 leading-relaxed">
            Thư Trong Chai không thay thế chuyên gia hỗ trợ tâm lý.
          </p>
        </div>
      </main>

      {/* Suggested Message Sheet Modal */}
      {showTrustedContactModal && (
        <div className="fixed inset-0 z-[120] bg-black/70 backdrop-blur-md flex items-center justify-center p-4">
          <div className="rounded-3xl bg-[#0e243f]/95 border border-[#2b588c]/60 p-6 max-w-sm w-full shadow-[0_12px_48px_rgba(0,10,24,0.7)] backdrop-blur-2xl relative animate-fade-in">
            <h3 className="font-serif text-base sm:text-lg text-[#cfe6f5] font-normal tracking-wide mb-2">
              Gợi ý lời nhắn gửi người thân
            </h3>
            <p className="font-serif text-xs text-cyan-200/80 mb-4 leading-relaxed">
              Đôi khi thật khó để bắt đầu. Bạn có thể sao chép câu này và gửi cho người bạn tin tưởng nhất:
            </p>
            <div className="p-3.5 rounded-2xl bg-[#061426]/80 border border-[#8fe3f0]/30 text-cyan-100 font-serif text-xs sm:text-sm mb-4 leading-relaxed italic">
              &ldquo;{trustedMessagePrompt}&rdquo;
            </div>
            <div className="flex flex-col gap-2">
              <button
                onClick={handleCopyPrompt}
                className="w-full py-2.5 rounded-full font-serif text-xs sm:text-sm border border-[#8fe3f0]/45 bg-[#0a1f44]/80 text-[#cfe6f5] hover:bg-[#8fe3f0]/25 shadow-[0_0_20px_rgba(143,227,240,0.25)] font-semibold flex items-center justify-center gap-2 active:scale-95 transition-all"
              >
                <span className="material-symbols-outlined text-[18px]">
                  {copiedPrompt ? 'check' : 'content_copy'}
                </span>
                <span>{copiedPrompt ? 'Đã sao chép vào bộ nhớ!' : 'Sao chép tin nhắn'}</span>
              </button>
              <button
                onClick={() => setShowTrustedContactModal(false)}
                className="w-full py-2 text-center text-xs font-serif text-cyan-200/60 hover:text-white"
              >
                Đóng
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
