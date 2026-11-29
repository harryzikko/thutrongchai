'use client';

import React, { useState, useEffect } from 'react';
import { SupportTicket } from '@/lib/types';

interface SupportModalProps {
  isOpen: boolean;
  onClose: () => void;
  deviceId: string;
  isLocked?: boolean;
  lockReason?: string;
  onOpenAppeal?: () => void;
}

export const SupportModal: React.FC<SupportModalProps> = ({
  isOpen,
  onClose,
  deviceId,
  isLocked = false,
  lockReason = '',
  onOpenAppeal
}) => {
  const [topic, setTopic] = useState('Báo lỗi kỹ thuật');
  const [content, setContent] = useState('');
  const [quota, setQuota] = useState<{ usedToday: number; maxPerDay: number; remaining: number }>({
    usedToday: 0,
    maxPerDay: 2,
    remaining: 2
  });
  const [tickets, setTickets] = useState<SupportTicket[]>([]);
  const [showTicketsList, setShowTicketsList] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3000);
  };

  const fetchTicketsAndQuota = async () => {
    if (!deviceId) return;
    try {
      const res = await fetch(`/api/support?deviceId=${encodeURIComponent(deviceId)}`);
      const data = await res.json();
      if (res.ok) {
        if (data.quota) setQuota(data.quota);
        if (data.tickets) setTickets(data.tickets);
      }
    } catch {
      // Non-blocking
    }
  };

  useEffect(() => {
    if (isOpen) {
      fetchTicketsAndQuota();
      if (isLocked) {
        setTopic('Khiếu nại khóa thiết bị');
      }
    }
  }, [isOpen, deviceId, isLocked]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = content.trim();
    if (trimmed.length < 5) {
      showToast('Vui lòng mô tả ít nhất 5 ký tự.');
      return;
    }
    if (trimmed.length > 1000) {
      showToast('Nội dung tối đa 1000 ký tự.');
      return;
    }
    if (quota.remaining <= 0) {
      showToast('Hết lượt gửi hôm nay (2/2). Vui lòng thử lại vào ngày mai!');
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch('/api/support', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ deviceId, topic, content: trimmed })
      });
      const data = await res.json();
      if (res.ok) {
        setContent('');
        showToast('Yêu cầu hỗ trợ đã được gửi thành công! Ban quản trị sẽ sớm xem xét.');
        if (data.quota) setQuota(data.quota);
        if (data.ticket) setTickets((prev) => [data.ticket, ...prev]);
      } else {
        showToast(data.error || 'Có lỗi xảy ra, vui lòng thử lại.');
      }
    } catch {
      showToast('Không thể kết nối đến máy chủ.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[1000] flex items-center justify-center p-3 sm:p-4 bg-black/75 backdrop-blur-md animate-fade-in select-none">
      <div
        role="dialog"
        aria-modal="true"
        className="w-full max-w-[480px] max-h-[calc(100dvh-24px)] rounded-3xl bg-[#0e243f]/95 border border-[#2b588c]/70 shadow-[0_16px_48px_rgba(0,10,24,0.9)] backdrop-blur-2xl p-4 sm:p-5 flex flex-col box-border overflow-hidden text-cyan-50"
      >
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-[#2b588c]/40 shrink-0">
          <h2 className="text-base sm:text-lg font-serif font-normal text-[#cfe6f5] flex items-center gap-2">
            <span>🛟</span> Hỗ Trợ & Hướng Dẫn
          </h2>
          <button
            onClick={onClose}
            type="button"
            className="w-9 h-9 rounded-full bg-[#152e4e]/85 hover:bg-[#1b3d68] border border-[#2b588c]/60 text-cyan-200 hover:text-white flex items-center justify-center transition-all active:scale-95"
            aria-label="Đóng"
          >
            <span className="material-symbols-outlined text-[18px]">close</span>
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto overflow-x-hidden pr-1.5 py-3 flex flex-col gap-3 text-xs sm:text-[13px] leading-relaxed custom-scrollbar font-sans">
          {/* Banned Alert Banner */}
          {isLocked && (
            <div className="p-3 rounded-2xl bg-red-950/40 border border-red-500/40 text-red-200 flex flex-col gap-1.5">
              <div className="font-semibold flex items-center gap-1.5 text-red-300">
                <span>⚠️</span> Thiết bị đang bị khóa tính năng cộng đồng
              </div>
              {lockReason && (
                <div className="text-[11px] bg-black/30 p-2 rounded text-red-300/90 font-mono">
                  {lockReason}
                </div>
              )}
              {onOpenAppeal && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenAppeal();
                  }}
                  className="mt-1 py-1.5 px-3 rounded-full bg-amber-500/20 hover:bg-amber-500/30 text-amber-200 border border-amber-500/40 text-xs font-serif transition-all text-center"
                >
                  📩 Gửi đơn khiếu nại mở khóa
                </button>
              )}
            </div>
          )}

          {/* Section 1: Hướng dẫn Thả & Vớt chai */}
          <div className="p-3.5 rounded-2xl bg-[#0a1d35]/80 border border-[#2b588c]/50 flex flex-col gap-1.5">
            <h3 className="font-serif text-[#8fe3f0] flex items-center gap-1.5 text-xs sm:text-sm">
              <span>🌊</span> Hướng dẫn Thả & Vớt chai
            </h3>
            <ul className="list-disc pl-4 space-y-1 text-cyan-100/80 text-[12px]">
              <li>
                <strong>Thả chai:</strong> Bấm nút <em>&ldquo;Thả xuống biển&rdquo;</em> để giãi bày tâm sự (tối đa 800 ký tự). Bạn có thể ký biệt danh hoặc để trống để ẩn danh.
              </li>
              <li>
                <strong>Vớt chai:</strong> Bấm <em>&ldquo;Vớt một chai&rdquo;</em> để ngẫu nhiên đọc được thông điệp từ một người lạ giữa đại dương.
              </li>
            </ul>
          </div>

          {/* Section 2: Quy tắc Biển Cả */}
          <div className="p-3.5 rounded-2xl bg-[#0a1d35]/80 border border-[#2b588c]/50 flex flex-col gap-1.5">
            <h3 className="font-serif text-amber-300 flex items-center gap-1.5 text-xs sm:text-sm">
              <span>📜</span> Quy tắc Biển Cả (Văn minh & Tôn trọng)
            </h3>
            <ul className="list-disc pl-4 space-y-1 text-cyan-100/80 text-[12px]">
              <li>Biển là nơi chia sẻ nỗi niềm, hãy luôn giữ thái độ tôn trọng, tích cực và đồng cảm.</li>
              <li>Nghiêm cấm ngôn từ xúc phạm, thô tục, quấy rối, nội dung khiêu dâm hoặc spam.</li>
              <li>Không chia sẻ các thông tin cá nhân nhạy cảm (SĐT, địa chỉ, tài khoản) lên biển cả.</li>
            </ul>
          </div>

          {/* Section 3: Báo cáo sự cố & Góp ý */}
          <div className="p-3.5 rounded-2xl bg-[#0a1d35]/80 border border-[#2b588c]/50 flex flex-col gap-1.5">
            <h3 className="font-serif text-sky-300 flex items-center gap-1.5 text-xs sm:text-sm">
              <span>🚨</span> Báo cáo sự cố & Góp ý
            </h3>
            <p className="text-cyan-100/80 text-[12px]">
              Khi vớt được lá thư vi phạm tiêu chuẩn cộng đồng, bạn hãy bấm nút <strong>&ldquo;⚠️ Báo cáo&rdquo;</strong> ngay dưới chân lá thư đó để gửi đến Admin xử lý lập tức.
            </p>
          </div>

          {/* Section 4: Gửi Yêu Cầu Hỗ Trợ */}
          <div className="p-4 rounded-2xl bg-[#0a1d35]/90 border border-[#2b588c]/60 flex flex-col gap-2.5">
            <div className="flex items-center justify-between flex-wrap gap-1">
              <h3 className="font-serif text-[#cfe6f5] flex items-center gap-1.5 text-xs sm:text-sm">
                <span>✉️</span> Gửi Yêu Cầu Hỗ Trợ
              </h3>
              <span
                className={`text-[11px] font-mono px-2.5 py-0.5 rounded-full ${
                  quota.remaining > 0 ? 'bg-cyan-500/20 text-[#8fe3f0] border border-cyan-400/30' : 'bg-red-500/20 text-red-300 border border-red-400/30'
                }`}
              >
                {quota.remaining > 0
                  ? `Còn ${quota.remaining}/${quota.maxPerDay} lượt hôm nay`
                  : 'Hết lượt gửi hôm nay (2/2)'}
              </span>
            </div>
            <p className="text-[11px] text-cyan-200/70 font-sans">
              Khiếu nại tài khoản, báo lỗi kỹ thuật hoặc góp ý trực tiếp đến ban quản trị (Tối đa 2 yêu cầu/ngày).
            </p>

            <form onSubmit={handleSubmit} className="flex flex-col gap-2.5 mt-1 font-sans">
              <div>
                <label className="text-[11px] text-cyan-200/70 block mb-1">Mã thiết bị (Device ID)</label>
                <input
                  type="text"
                  readOnly
                  value={deviceId || 'Đang lấy mã...'}
                  className="w-full bg-[#061426]/80 border border-[#2b588c]/50 rounded-xl px-3 py-1.5 text-[11px] font-mono text-cyan-200/90 select-all"
                />
              </div>

              <div>
                <label className="text-[11px] text-cyan-200/70 block mb-1 font-sans">Chủ đề hỗ trợ</label>
                <select
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  className="w-full bg-[#061426]/80 border border-[#2b588c]/50 rounded-xl px-3 py-2 text-xs text-[#cfe6f5] font-serif"
                >
                  <option value="Báo lỗi kỹ thuật">Báo lỗi kỹ thuật / sự cố</option>
                  <option value="Khiếu nại khóa thiết bị">Khiếu nại khóa thiết bị</option>
                  <option value="Góp ý / Đề xuất">Góp ý & Đề xuất tính năng</option>
                  <option value="Hỗ trợ chung">Hỗ trợ chung</option>
                </select>
              </div>

              <div>
                <label className="text-[11px] text-cyan-200/70 block mb-1 font-sans">
                  Mô tả chi tiết (5 - 1000 ký tự)
                </label>
                <textarea
                  rows={3}
                  maxLength={1000}
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  placeholder="Mô tả cụ thể vấn đề bạn gặp phải để ban quản trị hỗ trợ..."
                  className="w-full bg-[#061426]/80 border border-[#2b588c]/50 rounded-xl p-3 text-xs text-[#cfe6f5] resize-none placeholder:text-cyan-200/40 focus:border-cyan-400 focus:outline-none font-sans"
                />
                <div className="flex justify-end text-[10px] text-cyan-200/60 mt-0.5">
                  <span className={content.length >= 950 ? 'text-red-400 font-bold' : ''}>
                    {content.length} / 1000
                  </span>
                </div>
              </div>

              <button
                type="submit"
                disabled={isSubmitting || quota.remaining <= 0}
                className="btn w-full py-2.5 rounded-full font-serif text-xs border border-[#8fe3f0]/45 bg-[#0a1f44]/80 text-[#cfe6f5] hover:bg-[#8fe3f0]/25 transition-all active:scale-98 disabled:opacity-50 disabled:cursor-not-allowed shadow-md"
              >
                {isSubmitting
                  ? 'Đang gửi yêu cầu...'
                  : quota.remaining <= 0
                  ? 'Hết lượt gửi hôm nay (2/2)'
                  : 'Gửi Yêu Cầu Hỗ Trợ'}
              </button>

              <button
                type="button"
                onClick={() => setShowTicketsList(!showTicketsList)}
                className="w-full py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-cyan-200 text-xs transition-all flex items-center justify-center gap-1.5"
              >
                <span>📋</span>
                <span>{showTicketsList ? 'Ẩn danh sách yêu cầu' : `Xem yêu cầu đã gửi (${tickets.length})`}</span>
              </button>
            </form>

            {/* Submitted tickets viewer */}
            {showTicketsList && (
              <div className="mt-2 pt-2 border-t border-[#234d7d]/40 flex flex-col gap-2 max-h-48 overflow-y-auto custom-scrollbar">
                {tickets.length === 0 ? (
                  <div className="text-[11px] text-secondary/60 text-center py-2">
                    Chưa có yêu cầu hỗ trợ nào được gửi từ thiết bị này.
                  </div>
                ) : (
                  tickets.map((t) => (
                    <div key={t.id} className="p-2.5 rounded-lg bg-black/30 border border-[#234d7d]/50 flex flex-col gap-1 text-[11px]">
                      <div className="flex items-center justify-between text-secondary">
                        <span className="font-semibold text-cyan-300">{t.topic}</span>
                        <span className="font-mono text-[10px]">{new Date(t.createdAt).toLocaleDateString('vi-VN')}</span>
                      </div>
                      <p className="text-secondary-fixed/90 whitespace-pre-wrap">{t.content}</p>
                      <div className="flex justify-end">
                        <span
                          className={`text-[9px] px-2 py-0.5 rounded-full font-medium ${
                            t.status === 'resolved'
                              ? 'bg-emerald-500/20 text-emerald-300'
                              : 'bg-amber-500/20 text-amber-300'
                          }`}
                        >
                          {t.status === 'resolved' ? 'Đã phản hồi' : 'Đang xử lý'}
                        </span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="pt-3 border-t border-[#234d7d]/50 shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="w-full py-2.5 rounded-full bg-[#122e4e] hover:bg-[#183c66] border border-[#2b588c]/70 text-cyan-100 font-medium text-xs transition-all active:scale-98"
          >
            Tôi đã hiểu
          </button>
        </div>
      </div>

      {/* Floating discreet toast */}
      {toastMsg && (
        <div className="fixed bottom-8 left-1/2 -translate-x-1/2 z-[120] px-4 py-2 rounded-full bg-[#0a1e38]/95 border border-cyan-400/50 shadow-2xl backdrop-blur-xl text-xs text-cyan-100 text-center animate-fade-in pointer-events-none max-w-sm">
          {toastMsg}
        </div>
      )}
    </div>
  );
};
