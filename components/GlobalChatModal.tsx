'use client';

import React, { useState, useEffect, useRef } from 'react';
import { GlobalChatMessage } from '@/lib/types';

interface GlobalChatModalProps {
  isOpen: boolean;
  onClose: () => void;
  deviceId: string;
}

export const GlobalChatModal: React.FC<GlobalChatModalProps> = ({
  isOpen,
  onClose,
  deviceId
}) => {
  const [messages, setMessages] = useState<GlobalChatMessage[]>([]);
  const [text, setText] = useState('');
  const [nickname, setNickname] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [cooldown, setCooldown] = useState(0);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  const fetchMessages = async () => {
    try {
      const res = await fetch('/api/chat');
      const data = await res.json();
      if (data.messages) {
        setMessages(data.messages);
      }
    } catch {
      // Non-blocking
    }
  };

  useEffect(() => {
    if (isOpen) {
      setIsLoading(true);
      fetchMessages().finally(() => setIsLoading(false));
      const interval = setInterval(fetchMessages, 8000);
      return () => clearInterval(interval);
    }
  }, [isOpen]);

  useEffect(() => {
    if (isOpen && messages.length > 0) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isOpen]);

  useEffect(() => {
    if (cooldown > 0) {
      const timer = setTimeout(() => setCooldown(prev => prev - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [cooldown]);

  if (!isOpen) return null;

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim() || isSending || cooldown > 0) return;

    setIsSending(true);
    setErrorMsg(null);

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          authorDevice: deviceId,
          text: text.trim(),
          nickname: nickname.trim() || undefined
        })
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Lỗi khi gửi tin nhắn');
      }

      if (data.message) {
        setMessages(prev => [...prev, data.message]);
        setText('');
        setCooldown(5); // 5s anti-flood cooldown
      }
    } catch (e: any) {
      setErrorMsg(e.message || 'Không thể gửi tin nhắn');
    } finally {
      setIsSending(false);
    }
  };

  const handleHeart = async (msgId: string) => {
    setMessages(prev =>
      prev.map(m => (m.id === msgId ? { ...m, heartsCount: (m.heartsCount || 0) + 1 } : m))
    );

    try {
      await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'heart', messageId: msgId })
      });
    } catch {
      // Non-blocking
    }
  };

  const handleDelete = async (msgId: string) => {
    try {
      const res = await fetch('/api/chat', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messageId: msgId, deviceId })
      });
      if (res.ok) {
        setMessages(prev => prev.filter(m => m.id !== msgId));
      }
    } catch {
      // Non-blocking
    }
  };

  const handleReport = async (msgId: string) => {
    try {
      await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'report', messageId: msgId })
      });
      setMessages(prev => prev.filter(m => m.id !== msgId));
    } catch {
      // Non-blocking
    }
  };

  return (
    <div className="fixed inset-0 z-[1000] bg-[#07152b] font-sans text-cyan-50 flex flex-col justify-between overflow-hidden pt-safe pb-safe px-4 sm:px-6 select-auto animate-fade-in">
      {/* Top Header */}
      <header className="h-16 flex items-center justify-between border-b border-[#2b588c]/40 mb-2 max-w-lg mx-auto w-full">
        <button
          onClick={onClose}
          aria-label="Quay lại"
          className="flex items-center justify-center w-10 h-10 rounded-full bg-[#152e4e]/85 hover:bg-[#1b3d68] border border-[#2b588c]/60 text-cyan-200 hover:text-white transition-all active:scale-95"
        >
          <span className="material-symbols-outlined text-[20px]">arrow_back</span>
        </button>
        <div className="flex flex-col items-center">
          <span className="text-[11px] font-sans tracking-widest uppercase text-[#8fe3f0]">
            Cộng Đồng Đại Dương
          </span>
          <h2 className="font-serif text-lg sm:text-xl text-[#cfe6f5] font-normal tracking-wide drop-shadow-[0_0_20px_rgba(143,227,240,0.3)] flex items-center gap-1.5">
            <span>Trò chuyện trên biển</span>
            <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse"></span>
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

      {/* Messages Scroll Area */}
      <div className="flex-1 overflow-y-auto max-w-lg mx-auto w-full py-3 space-y-3 pr-1">
        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-16 text-cyan-200/60 text-sm space-y-2">
            <span className="material-symbols-outlined text-[#8fe3f0] text-[28px] animate-spin">waves</span>
            <p className="font-serif">Đang kết nối với tiếng thì thầm của biển...</p>
          </div>
        ) : messages.length === 0 ? (
          <div className="text-center py-16 text-cyan-200/60 text-xs sm:text-sm font-serif">
            Chưa có tin nhắn nào đêm nay. Hãy là người đầu tiên cất lời!
          </div>
        ) : (
          messages.map((m) => {
            const isMe = m.authorDevice === deviceId;
            const timeStr = new Date(m.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

            return (
              <div
                key={m.id}
                className={`p-3.5 rounded-2xl transition-all duration-200 border shadow-md ${
                  isMe
                    ? 'bg-[#122e4d]/90 border-cyan-400/40 ml-4'
                    : 'bg-[#0e243f]/80 border-[#2b588c]/50 mr-4'
                }`}
              >
                {/* Meta */}
                <div className="flex items-center justify-between text-[11px] mb-1.5 font-sans">
                  <div className="flex items-center gap-1.5 font-medium">
                    <span className="text-cyan-300 font-serif">
                      {isMe ? '⭐ Bạn' : `🌊 ${m.nickname || 'Người ẩn danh'}`}
                    </span>
                    <span className="text-cyan-200/50">• {timeStr}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    {/* Heart button */}
                    <button
                      type="button"
                      onClick={() => handleHeart(m.id)}
                      className="flex items-center gap-0.5 text-xs text-pink-300 hover:text-pink-200 transition-colors"
                      title="Thả tim"
                    >
                      <span className="material-symbols-outlined text-[14px]">favorite</span>
                      <span>{m.heartsCount || 0}</span>
                    </button>

                    {/* Delete if mine */}
                    {isMe ? (
                      <button
                        type="button"
                        onClick={() => handleDelete(m.id)}
                        className="text-[11px] text-cyan-200/50 hover:text-red-400 transition-colors"
                        title="Xóa tin nhắn"
                      >
                        <span className="material-symbols-outlined text-[14px]">delete</span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => handleReport(m.id)}
                        className="text-[11px] text-cyan-200/50 hover:text-amber-400 transition-colors"
                        title="Báo cáo"
                      >
                        <span className="material-symbols-outlined text-[13px]">flag</span>
                      </button>
                    )}
                  </div>
                </div>

                {/* Message Body */}
                <p className="font-serif text-xs sm:text-sm text-[#cfe6f5] leading-relaxed whitespace-pre-wrap">
                  {m.text}
                </p>
              </div>
            );
          })
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Composer Bottom Area */}
      <div className="max-w-lg mx-auto w-full pt-2 pb-4">
        {errorMsg && (
          <p className="text-xs text-red-300 mb-2 px-1 font-sans">{errorMsg}</p>
        )}

        <form onSubmit={handleSend} className="flex flex-col gap-2 rounded-2xl bg-[#0e243f]/90 p-3 border border-[#2b588c]/60 shadow-xl backdrop-blur-xl">
          <div className="flex items-center gap-2">
            <input
              type="text"
              value={nickname}
              onChange={(e) => setNickname(e.target.value)}
              maxLength={20}
              placeholder="Biệt danh (tùy chọn, vd: Gió Biển)"
              className="px-3 py-1.5 rounded-xl bg-[#061426]/80 text-xs text-[#cfe6f5] placeholder:text-cyan-200/40 focus:outline-none flex-1 border border-[#2b588c]/50 font-sans"
            />
            <span className="text-[11px] text-cyan-200/60 font-sans">
              {text.length}/300
            </span>
          </div>

          <div className="flex items-center gap-2">
            <textarea
              rows={2}
              value={text}
              onChange={(e) => setText(e.target.value)}
              maxLength={300}
              placeholder="Nói vài lời dịu dàng gửi vào biển đêm... (tối đa 300 ký tự)"
              className="flex-1 bg-[#061426]/80 rounded-xl p-2.5 text-xs text-[#cfe6f5] placeholder:text-cyan-200/40 focus:outline-none resize-none leading-relaxed border border-[#2b588c]/50 font-sans"
            />
            <button
              type="submit"
              disabled={isSending || cooldown > 0 || !text.trim()}
              className="btn w-10 h-10 rounded-full border border-[#8fe3f0]/45 bg-[#0a1f44]/80 text-[#cfe6f5] hover:bg-[#8fe3f0]/25 flex items-center justify-center shrink-0 transition-all active:scale-95 disabled:opacity-50 shadow-md font-sans text-xs font-semibold"
              title={cooldown > 0 ? `Đợi ${cooldown}s` : 'Gửi'}
            >
              {cooldown > 0 ? (
                <span>{cooldown}s</span>
              ) : isSending ? (
                <span className="material-symbols-outlined text-[16px] animate-spin">refresh</span>
              ) : (
                <span className="material-symbols-outlined text-[18px]">send</span>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
