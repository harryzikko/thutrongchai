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
    <div className="fixed inset-0 z-[110] bg-[#02132c]/98 backdrop-blur-2xl flex flex-col overflow-y-auto pt-safe pb-safe px-margin">
      {/* Top Header */}
      <header className="h-16 flex items-center justify-between border-b border-surface-container/60 mb-2">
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
            Nơi An Bình
          </span>
        </div>
        <button
          onClick={onClose}
          aria-label="Đóng"
          className="flex items-center justify-center w-10 h-10 rounded-full text-on-surface-variant hover:text-on-surface hover:bg-surface-container transition-colors"
        >
          <span className="material-symbols-outlined text-[22px]">close</span>
        </button>
      </header>

      {/* Main Support Sanctuary Canvas */}
      <main className="flex-1 flex flex-col relative w-full pt-4 pb-space-xl max-w-lg mx-auto">
        {/* Subtle Ambient Glow Orbs */}
        <div className="absolute -top-10 left-1/2 -translate-x-1/2 w-72 h-72 rounded-full bg-primary-container/10 blur-3xl pointer-events-none" />
        <div className="absolute top-48 left-1/2 -translate-x-1/2 w-64 h-64 rounded-full bg-secondary-fixed/10 blur-[80px] pointer-events-none" />

        {/* Central Sanctuary Visual: Luminous Night Lantern */}
        <div className="relative w-full flex flex-col items-center justify-center pt-space-sm pb-space-sm">
          <div className="relative w-44 h-44 flex items-center justify-center">
            <div
              className="absolute inset-0 rounded-full bg-surface-container-high/40 animate-ping opacity-25"
              style={{ animationDuration: '4s' }}
            />
            <div className="absolute w-36 h-36 rounded-full bg-secondary-fixed/15 blur-xl" />
            <div className="absolute w-28 h-28 rounded-full bg-primary/10 blur-lg" />

            {/* Lantern Container with Frosted Halo */}
            <div className="relative w-28 h-28 rounded-full bg-surface-container/80 backdrop-blur-md shadow-[0_0_36px_rgba(207,198,173,0.22)] flex items-center justify-center overflow-hidden border border-secondary-fixed/20">
              <div className="absolute inset-0 bg-gradient-to-b from-secondary-fixed/20 via-primary-fixed-dim/10 to-transparent" />
              <div className="relative flex flex-col items-center">
                <span
                  className="material-symbols-outlined text-secondary-fixed text-[44px] drop-shadow-[0_0_12px_rgba(236,226,200,0.6)]"
                  style={{ fontVariationSettings: "'FILL' 1" }}
                >
                  nightlight
                </span>
                <div className="w-8 h-1 bg-secondary-fixed/30 rounded-full mt-1 blur-xs" />
              </div>
              {/* Gentle Floating Bioluminescent Embers */}
              <span className="absolute top-4 right-5 w-1.5 h-1.5 rounded-full bg-secondary-fixed/70 blur-[0.5px] animate-pulse" />
              <span
                className="absolute bottom-6 left-6 w-1 h-1 rounded-full bg-primary/80 blur-[0.5px] animate-pulse"
                style={{ animationDelay: '1.2s' }}
              />
              <span className="absolute top-8 left-7 w-1 h-1 rounded-full bg-secondary-fixed/50" />
            </div>
          </div>
          {/* Soft Ocean Ripple */}
          <div className="w-24 h-1.5 rounded-full bg-gradient-to-r from-transparent via-primary/25 to-transparent mt-2" />
        </div>

        {/* Solace Title & Tender Reassurance */}
        <div className="flex flex-col items-center text-center mt-space-sm px-space-xs">
          <h1 className="font-headline-lg text-headline-lg text-secondary-fixed tracking-tight font-semibold">
            Mình ở đây với bạn
          </h1>
          <p className="font-body-md text-body-md text-on-surface-variant/90 mt-space-sm leading-relaxed max-w-[320px]">
            Cảm ơn bạn đã tin tưởng nói ra. Chai này mình giữ lại, chưa thả ra biển, vì bạn xứng đáng nhận được sự đồng hành tốt hơn.
          </p>
        </div>

        {/* Action Stack */}
        <div className="flex flex-col gap-space-sm mt-space-lg w-full">
          {/* Primary Support: Warm Amber/Cream Glowing Action */}
          <a
            href="tel:18001567"
            className="w-full flex items-center justify-between px-space-lg py-4 rounded-full bg-secondary-fixed text-on-secondary-fixed shadow-[0_4px_24px_rgba(236,226,200,0.22)] active:scale-[0.99] transition-all group"
          >
            <div className="flex items-center gap-space-sm">
              <span
                className="material-symbols-outlined text-[22px] text-on-secondary-fixed"
                style={{ fontVariationSettings: "'FILL' 1" }}
              >
                call
              </span>
              <span className="font-label-lg text-label-lg font-semibold tracking-wide">
                Gọi cho ai đó ngay (1800 1567)
              </span>
            </div>
            <span className="material-symbols-outlined text-[20px] text-on-secondary-fixed opacity-70 group-hover:translate-x-0.5 transition-transform">
              arrow_forward
            </span>
          </a>

          {/* Secondary Support: Gentle Frosted Touch */}
          <button
            type="button"
            onClick={() => setShowTrustedContactModal(true)}
            className="w-full flex items-center justify-between px-space-lg py-4 rounded-full bg-surface-container-high/60 backdrop-blur-md text-on-surface hover:bg-surface-container-highest/80 active:scale-[0.99] transition-all group border border-outline-variant/30"
          >
            <div className="flex items-center gap-space-sm">
              <span
                className="material-symbols-outlined text-[22px] text-primary"
                style={{ fontVariationSettings: "'FILL' 1" }}
              >
                forum
              </span>
              <span className="font-label-lg text-label-lg font-medium">
                Nhắn cho một người thân tin cậy
              </span>
            </div>
            <span className="material-symbols-outlined text-[20px] text-on-surface-variant opacity-70 group-hover:translate-x-0.5 transition-transform">
              north_east
            </span>
          </button>

          {/* Tertiary / Quiet Respite */}
          <button
            type="button"
            onClick={onClose}
            className="w-full flex items-center justify-center py-3 text-center text-on-surface-variant/80 hover:text-on-surface transition-colors active:opacity-70"
          >
            <span className="font-label-md text-label-md tracking-wider">
              Mình ổn, quay lại sau
            </span>
          </button>
        </div>

        {/* Serene Expandable Resources Card */}
        <div className="mt-space-md w-full bg-surface-container-low/80 backdrop-blur-md rounded-xl p-space-md transition-all border border-outline-variant/20">
          <button
            type="button"
            onClick={() => setIsAccordionOpen(!isAccordionOpen)}
            className="w-full flex items-center justify-between text-left group"
          >
            <div className="flex items-center gap-space-sm">
              <span className="material-symbols-outlined text-primary text-[20px]">
                favorite
              </span>
              <span className="font-label-md text-label-md text-on-surface font-medium">
                Đường dây lắng nghe và đồng hành tâm lý 24/7
              </span>
            </div>
            <span
              className={`material-symbols-outlined text-on-surface-variant text-[20px] transition-transform duration-300 ${
                isAccordionOpen ? 'rotate-180' : ''
              }`}
            >
              expand_more
            </span>
          </button>

          {/* Accordion Content */}
          {isAccordionOpen && (
            <div className="flex flex-col gap-space-sm mt-space-md pt-space-xs">
              {/* Resource 1 */}
              <a
                href="tel:0963061414"
                className="flex items-center justify-between p-space-sm rounded-lg bg-surface-container/60 hover:bg-surface-container text-on-surface transition-colors border border-outline-variant/15"
              >
                <div className="flex flex-col">
                  <span className="font-label-md text-label-md font-semibold text-secondary-fixed">
                    Đường dây Ngày Mai
                  </span>
                  <span className="font-body-sm text-body-sm text-on-surface-variant">
                    Hỗ trợ người trầm cảm và khủng hoảng tâm lý (13:00 - 20:30)
                  </span>
                </div>
                <div className="flex items-center gap-1 text-primary font-label-md text-label-md font-medium shrink-0 ml-2">
                  <span>096 306 1414</span>
                  <span className="material-symbols-outlined text-[16px]">call</span>
                </div>
              </a>

              {/* Resource 2 */}
              <a
                href="tel:111"
                className="flex items-center justify-between p-space-sm rounded-lg bg-surface-container/60 hover:bg-surface-container text-on-surface transition-colors border border-outline-variant/15"
              >
                <div className="flex flex-col">
                  <span className="font-label-md text-label-md font-semibold text-secondary-fixed">
                    Tổng đài Quốc gia Bảo vệ Trẻ em & Thanh thiếu niên
                  </span>
                  <span className="font-body-sm text-body-sm text-on-surface-variant">
                    Tư vấn bảo vệ tâm lý miễn cước 24/7
                  </span>
                </div>
                <div className="flex items-center gap-1 text-primary font-label-md text-label-md font-medium shrink-0 ml-2">
                  <span>111</span>
                  <span className="material-symbols-outlined text-[16px]">call</span>
                </div>
              </a>

              {/* Resource 3 */}
              <a
                href="tel:18001567"
                className="flex items-center justify-between p-space-sm rounded-lg bg-surface-container/60 hover:bg-surface-container text-on-surface transition-colors border border-outline-variant/15"
              >
                <div className="flex flex-col">
                  <span className="font-label-md text-label-md font-semibold text-secondary-fixed">
                    Tổng đài Phím Số 3
                  </span>
                  <span className="font-body-sm text-body-sm text-on-surface-variant">
                    Hỗ trợ can thiệp khủng hoảng tinh thần (Miễn cước 24/7)
                  </span>
                </div>
                <div className="flex items-center gap-1 text-primary font-label-md text-label-md font-medium shrink-0 ml-2">
                  <span>1800 1567</span>
                  <span className="material-symbols-outlined text-[16px]">call</span>
                </div>
              </a>

              {/* Resource 4 */}
              <a
                href="tel:115"
                className="flex items-center justify-between p-space-sm rounded-lg bg-surface-container/60 hover:bg-surface-container text-on-surface transition-colors border border-outline-variant/15"
              >
                <div className="flex flex-col">
                  <span className="font-label-md text-label-md font-semibold text-secondary-fixed">
                    Cấp cứu y tế
                  </span>
                  <span className="font-body-sm text-body-sm text-on-surface-variant">
                    Hỗ trợ khẩn cấp y tế toàn quốc 24/7
                  </span>
                </div>
                <div className="flex items-center gap-1 text-primary font-label-md text-label-md font-medium shrink-0 ml-2">
                  <span>115</span>
                  <span className="material-symbols-outlined text-[16px]">call</span>
                </div>
              </a>
            </div>
          )}
        </div>

        {/* Quiet Footnote */}
        <div className="mt-space-lg text-center px-space-md">
          <p className="font-label-sm text-label-sm text-on-surface-variant/60 leading-relaxed">
            Thư Trong Chai không thay thế chuyên gia hỗ trợ tâm lý.
          </p>
        </div>
      </main>

      {/* Suggested Message Sheet Modal */}
      {showTrustedContactModal && (
        <div className="fixed inset-0 z-60 bg-surface-container-lowest/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-surface-container border border-outline-variant/30 rounded-2xl p-6 max-w-sm w-full shadow-2xl relative">
            <h3 className="font-headline-sm text-headline-sm text-secondary-fixed font-semibold mb-2">
              Gợi ý lời nhắn gửi người thân
            </h3>
            <p className="font-body-sm text-body-sm text-on-surface-variant mb-4">
              Đôi khi thật khó để bắt đầu. Bạn có thể sao chép câu này và gửi cho người bạn tin tưởng nhất:
            </p>
            <div className="p-3 rounded-xl bg-surface-container-low border border-primary/20 text-on-surface font-body-sm mb-4 leading-relaxed italic">
              &ldquo;{trustedMessagePrompt}&rdquo;
            </div>
            <div className="flex flex-col gap-2">
              <button
                onClick={handleCopyPrompt}
                className="w-full py-3 rounded-full bg-primary text-on-primary font-label-lg font-semibold flex items-center justify-center gap-2 hover:bg-primary-container transition-all"
              >
                <span className="material-symbols-outlined text-[18px]">
                  {copiedPrompt ? 'check' : 'content_copy'}
                </span>
                <span>{copiedPrompt ? 'Đã sao chép vào bộ nhớ!' : 'Sao chép tin nhắn'}</span>
              </button>
              <button
                onClick={() => setShowTrustedContactModal(false)}
                className="w-full py-2.5 text-center text-on-surface-variant font-label-md hover:text-on-surface"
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
