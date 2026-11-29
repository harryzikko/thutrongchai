'use client';

import React, { useState, useEffect } from 'react';
import { Bottle, DayMoodPoint, WarmReplyCard, JournalSummary, SupportTicket } from '@/lib/types';
import { BreathingExerciseModal } from './BreathingExerciseModal';

interface JournalModalProps {
  isOpen: boolean;
  onClose: () => void;
  deviceId: string;
  onOpenBottle?: (bottle: Bottle) => void;
  onOpenWrite?: () => void;
}

export const JournalModal: React.FC<JournalModalProps> = ({
  isOpen,
  onClose,
  deviceId,
  onOpenBottle,
  onOpenWrite
}) => {
  const [activeTab, setActiveTab] = useState<'mood' | 'bottles'>('mood');
  const [bottleFilter, setBottleFilter] = useState<'sent' | 'fished' | 'saved' | 'support'>('sent');
  const [weeklyDays, setWeeklyDays] = useState<DayMoodPoint[]>([]);
  const [summaryTitle, setSummaryTitle] = useState<string>('Bình yên & Lắng đọng');
  const [summaryBadge, setSummaryBadge] = useState<string>('êm ả');
  const [warmReplies, setWarmReplies] = useState<WarmReplyCard[]>([]);
  const [stats, setStats] = useState<JournalSummary>({ sentCount: 0, driftingCount: 0, empathyCount: 0 });
  const [myBottles, setMyBottles] = useState<Bottle[]>([]);
  const [supportTickets, setSupportTickets] = useState<SupportTicket[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isBreathingOpen, setIsBreathingOpen] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const fetchJournalData = async () => {
    if (!deviceId) return;
    setIsLoading(true);
    try {
      const [resJournal, resSupport] = await Promise.all([
        fetch(`/api/journal?deviceId=${deviceId}`),
        fetch(`/api/support?deviceId=${deviceId}`)
      ]);
      const data = await resJournal.json();
      if (resJournal.ok) {
        if (data.weeklyMood?.days) {
          setWeeklyDays(data.weeklyMood.days);
          setSummaryTitle(data.weeklyMood.summaryTitle || 'Bình yên & Lắng đọng');
          setSummaryBadge(data.weeklyMood.summaryBadge || 'êm ả');
        }
        if (data.warmReplies) setWarmReplies(data.warmReplies);
        if (data.stats) setStats(data.stats);
        if (data.myBottles) setMyBottles(data.myBottles);
      }
      if (resSupport.ok) {
        const supportData = await resSupport.json();
        if (supportData.tickets) setSupportTickets(supportData.tickets);
      }
    } catch (e) {
      console.warn('Failed to load journal data:', e);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen) {
      fetchJournalData();
    }
  }, [isOpen, deviceId]);

  if (!isOpen) return null;

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 2400);
  };

  const handleThankReply = async (replyId: string) => {
    try {
      await fetch('/api/journal', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'thank', replyId })
      });
      setWarmReplies(prev =>
        prev.map(r => (r.id === replyId ? { ...r, heartsCount: r.heartsCount + 1 } : r))
      );
      showToast('Đã gửi trao lời cảm ơn ấm áp đến người gửi ✨');
    } catch (e) {
      console.warn('Thank reply failed:', e);
    }
  };

  // Generate SVG path for the 7-day mood wave chart
  // Points x: 10, 60, 110, 160, 210, 260, 310 across viewbox 0 0 320 120
  // y: 110 - (score / 100) * 80 (higher score = higher wave peak = lower y)
  const coords = weeklyDays.map((d, i) => {
    const x = 10 + i * 50;
    const y = Math.round(100 - (d.score / 100) * 70);
    return { x, y };
  });

  let svgLinePath = '';
  let svgAreaPath = '';

  if (coords.length > 0) {
    svgLinePath = `M ${coords[0].x} ${coords[0].y}`;
    for (let i = 1; i < coords.length; i++) {
      const prev = coords[i - 1];
      const curr = coords[i];
      const cx1 = Math.round((prev.x + curr.x) / 2);
      const cy1 = prev.y;
      const cx2 = Math.round((prev.x + curr.x) / 2);
      const cy2 = curr.y;
      svgLinePath += ` C ${cx1} ${cy1}, ${cx2} ${cy2}, ${curr.x} ${curr.y}`;
    }
    const last = coords[coords.length - 1];
    svgAreaPath = `${svgLinePath} L ${last.x} 120 L ${coords[0].x} 120 Z`;
  }

  return (
    <div className="fixed inset-0 z-[1000] bg-[#07152b] font-sans text-cyan-50 flex flex-col min-h-screen overflow-y-auto select-auto animate-fade-in">
      {/* Fixed Header matching oceanic design */}
      <header className="fixed top-0 inset-x-0 z-[1000] bg-[#091730]/95 backdrop-blur-xl pt-safe shadow-[0_4px_24px_rgba(0,0,0,0.35)] border-b border-[#2b588c]/40">
        <div className="h-16 px-4 sm:px-6 flex items-center justify-between max-w-lg mx-auto">
          <button
            type="button"
            onClick={onClose}
            aria-label="Quay lại"
            className="w-10 h-10 flex items-center justify-center rounded-full bg-[#152e4e]/85 hover:bg-[#1b3d68] border border-[#2b588c]/60 text-cyan-200 hover:text-white transition-all active:scale-95"
          >
            <span className="material-symbols-outlined text-[20px]">arrow_back</span>
          </button>
          <div className="flex flex-col items-center">
            <span className="text-[11px] font-sans tracking-widest uppercase text-[#8fe3f0]">
              Thư Trong Chai
            </span>
            <h2 className="font-serif text-lg sm:text-xl text-[#cfe6f5] font-normal tracking-wide drop-shadow-[0_0_20px_rgba(143,227,240,0.3)]">
              Nhật Ký & Cảm Xúc
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng"
            className="w-10 h-10 flex items-center justify-center rounded-full bg-[#152e4e]/85 hover:bg-[#1b3d68] border border-[#2b588c]/60 text-cyan-200 hover:text-white transition-all active:scale-95"
          >
            <span className="material-symbols-outlined text-[20px]">close</span>
          </button>
        </div>
      </header>

      {/* Main Container */}
      <main className="flex-1 flex flex-col relative w-full pt-20 pb-safe px-4 sm:px-6 max-w-lg mx-auto">
        {/* Ambient Glows */}
        <div className="fixed top-12 left-1/2 -translate-x-1/2 w-72 h-44 bg-cyan-500/10 rounded-full blur-[80px] pointer-events-none -z-10"></div>
        <div className="fixed top-80 right-2 w-48 h-48 bg-blue-500/10 rounded-full blur-[70px] pointer-events-none -z-10"></div>

        <div className="flex flex-col w-full space-y-4 pb-16">
          {/* Screen Header */}
          <section className="flex flex-col gap-1.5 pt-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <span className="inline-flex w-2 h-2 rounded-full bg-cyan-400 animate-pulse shadow-[0_0_8px_#5fd1c6]"></span>
                <span className="text-xs font-sans text-cyan-300 tracking-wider uppercase">
                  Hải trình nội tâm
                </span>
              </div>
              <button
                type="button"
                onClick={() => setIsBreathingOpen(true)}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#152e4e]/85 border border-[#2b588c]/60 text-xs text-cyan-200 hover:text-white transition-all active:scale-95"
              >
                <span className="material-symbols-outlined text-[15px] text-cyan-300">air</span>
                <span>Thở 1 phút</span>
              </button>
            </div>
            <h1 className="font-serif text-2xl sm:text-3xl text-[#cfe6f5] font-normal tracking-wide drop-shadow-[0_0_24px_rgba(143,227,240,0.35)]">
              Nhật ký của bạn
            </h1>
            <p className="text-xs sm:text-sm text-cyan-200/70 leading-relaxed font-sans">
              Những hải trình cảm xúc đã qua và những bức thư gửi vào đại dương.
            </p>
          </section>

          {/* Segmented Tab Navigation: Mood Line vs Bottles */}
          <div className="p-1 rounded-full bg-[#0a1d35]/90 border border-[#2b588c]/50 backdrop-blur-xl flex items-center justify-between shadow-inner">
            <button
              type="button"
              onClick={() => setActiveTab('mood')}
              className={`flex-1 py-2 text-center rounded-full font-serif text-xs sm:text-sm transition-all duration-300 flex items-center justify-center space-x-1.5 ${
                activeTab === 'mood'
                  ? 'bg-[#1b3d68] text-[#cfe6f5] border border-cyan-400/40 shadow-[0_0_12px_rgba(143,227,240,0.25)] font-semibold'
                  : 'text-cyan-200/60 hover:text-white'
              }`}
            >
              <span className="material-symbols-outlined text-[17px]">ssid_chart</span>
              <span>Sóng cảm xúc tuần</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('bottles')}
              className={`flex-1 py-2 text-center rounded-full font-serif text-xs sm:text-sm transition-all duration-300 flex items-center justify-center space-x-1.5 ${
                activeTab === 'bottles'
                  ? 'bg-[#1b3d68] text-[#cfe6f5] border border-cyan-400/40 shadow-[0_0_12px_rgba(143,227,240,0.25)] font-semibold'
                  : 'text-cyan-200/60 hover:text-white'
              }`}
            >
              <span className="material-symbols-outlined text-[17px]">history_edu</span>
              <span>Thư trong rương ({myBottles.length})</span>
            </button>
          </div>

          {/* TAB 1: MOOD WAVE & WARM REPLIES */}
          {activeTab === 'mood' && (
            <div className="flex flex-col space-y-4 animate-fade-in">
              {/* Top Mood Wave Summary Card */}
              <section className="relative overflow-hidden rounded-2xl bg-[#0e243f]/80 border border-[#2b588c]/60 backdrop-blur-xl p-4 sm:p-5 shadow-[0_12px_36px_rgba(0,10,24,0.6)]">
                <div className="absolute -right-10 -bottom-10 w-36 h-36 bg-primary-container/10 rounded-full blur-2xl pointer-events-none"></div>
                <div className="flex items-start justify-between mb-space-sm">
                  <div className="flex items-center gap-space-sm">
                    <div className="w-9 h-9 rounded-lg bg-surface-container-high flex items-center justify-center text-primary shadow-[0_0_12px_rgba(95,209,198,0.2)]">
                      <span className="material-symbols-outlined text-[20px]">water_ec</span>
                    </div>
                    <div>
                      <span className="block font-label-md text-label-md text-on-surface-variant">
                        7 ngày lắng nghe lòng mình
                      </span>
                      <span className="block font-headline-sm text-headline-sm text-on-surface font-medium">
                        {summaryTitle}
                      </span>
                    </div>
                  </div>
                  <span className="inline-flex items-center gap-1 font-label-sm text-label-sm text-primary bg-primary/10 px-space-sm py-0.5 rounded-full">
                    <span className="material-symbols-outlined text-[14px]">bedtime</span> {summaryBadge}
                  </span>
                </div>

                {/* Mood Wave Curve SVG matching design/mood */}
                <div className="w-full h-36 my-space-xs relative">
                  <svg className="w-full h-full overflow-visible" fill="none" viewBox="0 0 320 120">
                    <defs>
                      <linearGradient id="waveGradientP5" x1="0" x2="0" y1="0" y2="120" gradientUnits="userSpaceOnUse">
                        <stop offset="0%" stopColor="#5fd1c6" stopOpacity="0.38"></stop>
                        <stop offset="70%" stopColor="#25354f" stopOpacity="0.12"></stop>
                        <stop offset="100%" stopColor="#02132c" stopOpacity="0.0"></stop>
                      </linearGradient>
                      <linearGradient id="strokeGradientP5" x1="0" x2="320" y1="0" y2="0" gradientUnits="userSpaceOnUse">
                        <stop offset="0%" stopColor="#7dede2"></stop>
                        <stop offset="45%" stopColor="#bfdeff"></stop>
                        <stop offset="75%" stopColor="#5fd1c6"></stop>
                        <stop offset="100%" stopColor="#f6ecd2"></stop>
                      </linearGradient>
                      <filter id="glowP5" x="-10%" y="-10%" width="120%" height="120%">
                        <feDropShadow dx="0" dy="0" stdDeviation="3.5" floodColor="#5fd1c6" floodOpacity="0.6"></feDropShadow>
                      </filter>
                    </defs>

                    {/* Horizontal faint water guides */}
                    <line x1="0" y1="25" x2="320" y2="25" stroke="#25354f" strokeDasharray="3 4" strokeWidth="1"></line>
                    <line x1="0" y1="65" x2="320" y2="65" stroke="#25354f" strokeDasharray="3 4" strokeWidth="1"></line>
                    <line x1="0" y1="105" x2="320" y2="105" stroke="#25354f" strokeDasharray="3 4" strokeWidth="1"></line>

                    {/* Area fill */}
                    {svgAreaPath && <path d={svgAreaPath} fill="url(#waveGradientP5)"></path>}

                    {/* Curved wave line */}
                    {svgLinePath && (
                      <path
                        d={svgLinePath}
                        stroke="url(#strokeGradientP5)"
                        strokeWidth="3"
                        strokeLinecap="round"
                        fill="none"
                        filter="url(#glowP5)"
                      ></path>
                    )}

                    {/* Glowing nodes Mon-Sun */}
                    {coords.map((pt, idx) => {
                      const isToday = idx === coords.length - 1;
                      return (
                        <g key={idx}>
                          {isToday && (
                            <circle cx={pt.x} cy={pt.y} r="7" fill="#5fd1c6" className="animate-pulse opacity-75" />
                          )}
                          <circle
                            cx={pt.x}
                            cy={pt.y}
                            r={isToday ? 5 : 4}
                            fill="#091c35"
                            stroke={isToday ? '#85f5e9' : '#7dede2'}
                            strokeWidth="2.5"
                          />
                        </g>
                      );
                    })}
                  </svg>
                </div>

                {/* Day Labels with mood names */}
                <div className="grid grid-cols-7 text-center pt-2">
                  {weeklyDays.map((d, idx) => {
                    const isToday = idx === weeklyDays.length - 1;
                    return (
                      <div key={idx} className="flex flex-col items-center">
                        <span className={`font-label-sm text-[11px] ${isToday ? 'text-primary font-bold' : 'text-on-surface-variant'}`}>
                          {d.dayOfWeek}
                        </span>
                        <span className={`font-label-sm text-[10px] truncate max-w-[42px] mt-0.5 ${isToday ? 'text-primary font-semibold' : 'text-secondary/80'}`}>
                          {d.mood || '—'}
                        </span>
                      </div>
                    );
                  })}
                </div>

                {/* Micro Stats Strip */}
                <div className="mt-space-sm pt-space-xs flex items-center justify-between text-on-surface-variant font-label-sm text-label-sm border-t border-surface-container/50">
                  <div className="flex items-center gap-1.5">
                    <span className="material-symbols-outlined text-[16px] text-primary">mark_email_unread</span>
                    <span>{stats.sentCount} thư đã gửi</span>
                  </div>
                  <div className="w-1 h-1 rounded-full bg-outline-variant"></div>
                  <div className="flex items-center gap-1.5">
                    <span className="material-symbols-outlined text-[16px] text-tertiary">sailing</span>
                    <span>{stats.driftingCount} bức đang trôi</span>
                  </div>
                  <div className="w-1 h-1 rounded-full bg-outline-variant"></div>
                  <div className="flex items-center gap-1.5">
                    <span className="material-symbols-outlined text-[16px] text-secondary">favorite</span>
                    <span>{stats.empathyCount} đồng cảm</span>
                  </div>
                </div>
              </section>

              {/* Breathing Exercise Card Launcher */}
              <div className="p-4 rounded-2xl bg-[#0e243f]/80 backdrop-blur-xl border border-cyan-400/30 flex items-center justify-between shadow-md">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 rounded-full bg-cyan-500/20 text-[#8fe3f0] flex items-center justify-center border border-cyan-400/30">
                    <span className="material-symbols-outlined text-[20px]">air</span>
                  </div>
                  <div>
                    <h4 className="font-serif text-sm text-[#cfe6f5] font-normal">
                      Bài tập thở 1 phút cùng sóng
                    </h4>
                    <p className="text-xs text-cyan-200/70 font-sans">
                      Thả lỏng cơ thể theo nhịp thủy triều êm đềm
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setIsBreathingOpen(true)}
                  className="btn px-4 py-2 rounded-full font-serif text-xs border border-[#8fe3f0]/45 bg-[#0a1f44]/80 text-[#cfe6f5] hover:bg-[#8fe3f0]/25 transition-all active:scale-95 shadow-sm"
                >
                  Bắt đầu
                </button>
              </div>

              {/* Uplifting Stranger Notes ("Những lời ấm áp bạn đã nhận") */}
              <div className="flex flex-col space-y-3 pt-2">
                <div className="flex items-center justify-between px-1">
                  <div className="flex items-center space-x-2">
                    <span className="material-symbols-outlined text-cyan-300 text-[20px]">mark_email_unread</span>
                    <h3 className="font-serif text-base text-[#cfe6f5]">
                      Lời ấm áp từ biển xa
                    </h3>
                  </div>
                  <span className="text-xs text-cyan-200/60 font-sans">
                    {warmReplies.length} lời nhắn vỗ về
                  </span>
                </div>

                {warmReplies.map((reply) => (
                  <div
                    key={reply.id}
                    className="p-4 sm:p-5 rounded-2xl bg-[#0e243f]/80 backdrop-blur-xl shadow-lg relative overflow-hidden group border border-[#2b588c]/50 hover:border-cyan-400/40 transition-all"
                  >
                    <div className="absolute top-0 right-0 w-24 h-24 bg-cyan-400/5 rounded-full blur-2xl pointer-events-none"></div>
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center space-x-2">
                        <div className="w-7 h-7 rounded-full bg-[#152e4e] flex items-center justify-center text-[#8fe3f0]">
                          <span className="material-symbols-outlined text-[15px]">send_and_archive</span>
                        </div>
                        <span className="font-serif text-xs sm:text-sm text-[#cfe6f5]">
                          {reply.senderTag}
                        </span>
                      </div>
                      <span className="text-[11px] text-cyan-200/60 font-sans">
                        {reply.timeAgo}
                      </span>
                    </div>

                    <p className="font-serif text-sm sm:text-base text-cyan-50/95 italic leading-relaxed pt-1">
                      “{reply.text}”
                    </p>

                    <div className="flex items-center justify-between mt-3 pt-2 border-t border-[#2b588c]/40 text-xs text-cyan-200/70">
                      <div className="flex items-center space-x-1 text-pink-300">
                        <span className="material-symbols-outlined text-[15px]">favorite</span>
                        <span className="font-sans">
                          {reply.heartsCount} người đã ôm lấy lá thư này
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleThankReply(reply.id)}
                        className="px-3 py-1 rounded-full bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-400/30 text-cyan-200 hover:text-white transition-all text-xs font-serif flex items-center gap-1 active:scale-95"
                      >
                        <span>Cảm ơn</span>
                        <span className="material-symbols-outlined text-[14px]">arrow_forward</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 2: MY BOTTLES ARCHIVE */}
          {activeTab === 'bottles' && (
            <div className="flex flex-col space-y-4 animate-fade-in">
              {/* Filter tabs matching home page */}
              <div className="grid grid-cols-4 gap-1 p-1 rounded-xl bg-[#0a1d35]/90 border border-[#2b588c]/50 text-center">
                <button
                  type="button"
                  onClick={() => setBottleFilter('sent')}
                  className={`py-1.5 px-1 rounded-lg text-xs font-serif transition-all ${
                    bottleFilter === 'sent'
                      ? 'bg-[#1b3d68] text-[#cfe6f5] border border-cyan-400/40 shadow-sm font-semibold'
                      : 'text-cyan-200/60 hover:text-white'
                  }`}
                >
                  Đã thả ({myBottles.length})
                </button>
                <button
                  type="button"
                  onClick={() => setBottleFilter('fished')}
                  className={`py-1.5 px-1 rounded-lg text-xs font-serif transition-all ${
                    bottleFilter === 'fished'
                      ? 'bg-[#1b3d68] text-[#cfe6f5] border border-cyan-400/40 shadow-sm font-semibold'
                      : 'text-cyan-200/60 hover:text-white'
                  }`}
                >
                  Đã vớt (0)
                </button>
                <button
                  type="button"
                  onClick={() => setBottleFilter('saved')}
                  className={`py-1.5 px-1 rounded-lg text-xs font-serif transition-all ${
                    bottleFilter === 'saved'
                      ? 'bg-[#1b3d68] text-[#cfe6f5] border border-cyan-400/40 shadow-sm font-semibold'
                      : 'text-cyan-200/60 hover:text-white'
                  }`}
                >
                  Đã lưu (0)
                </button>
                <button
                  type="button"
                  onClick={() => setBottleFilter('support')}
                  className={`py-1.5 px-1 rounded-lg text-xs font-serif transition-all ${
                    bottleFilter === 'support'
                      ? 'bg-[#1b3d68] text-[#cfe6f5] border border-cyan-400/40 shadow-sm font-semibold'
                      : 'text-cyan-200/60 hover:text-white'
                  }`}
                >
                  Hỗ trợ ({supportTickets.length})
                </button>
              </div>

              {/* Support Tickets Tab */}
              {bottleFilter === 'support' && (
                <div className="flex flex-col space-y-3">
                  {supportTickets.length === 0 ? (
                    <aside className="relative rounded-2xl bg-[#0e243f]/50 border border-[#2b588c]/40 p-6 text-center flex flex-col items-center justify-center space-y-2 py-10">
                      <div className="w-12 h-12 rounded-full bg-[#152e4e] border border-[#2b588c]/50 flex items-center justify-center text-[#8fe3f0] mb-1">
                        <span className="material-symbols-outlined text-[26px]">support_agent</span>
                      </div>
                      <h3 className="font-serif text-base text-[#cfe6f5] font-normal">
                        Chưa có yêu cầu hỗ trợ nào
                      </h3>
                      <p className="text-xs text-cyan-200/60 max-w-[280px] leading-relaxed font-sans">
                        Nếu bạn gặp sự cố, báo lỗi hoặc có thắc mắc, hãy gửi yêu cầu qua biểu tượng 🛟 ở góc trên.
                      </p>
                    </aside>
                  ) : (
                    supportTickets.map((t) => (
                      <article
                        key={t.id}
                        className="relative rounded-2xl bg-[#0e243f]/80 backdrop-blur-md p-4 shadow-md border border-[#2b588c]/50"
                      >
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-xs text-cyan-200/60 font-sans">
                            {new Date(t.createdAt).toLocaleDateString('vi-VN')} • {new Date(t.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </span>
                          <span
                            className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium ${
                              t.status === 'resolved'
                                ? 'bg-cyan-500/20 text-[#8fe3f0] border border-cyan-400/40'
                                : 'bg-amber-400/15 text-amber-300 border border-amber-400/30'
                            }`}
                          >
                            <span className="w-1.5 h-1.5 rounded-full bg-current"></span>
                            <span>{t.status === 'resolved' ? 'Đã giải quyết' : 'Đang xử lý'}</span>
                          </span>
                        </div>
                        <div className="text-xs text-cyan-300 font-medium mb-1 font-serif">
                          Chủ đề: {t.topic}
                        </div>
                        <p className="text-xs sm:text-sm text-cyan-100/90 leading-relaxed whitespace-pre-wrap font-sans">
                          {t.content}
                        </p>
                      </article>
                    ))
                  )}
                </div>
              )}

              {/* Fished / Saved Empty State Tabs */}
              {(bottleFilter === 'fished' || bottleFilter === 'saved') && (
                <aside className="relative rounded-2xl bg-[#0e243f]/50 border border-[#2b588c]/40 p-6 text-center flex flex-col items-center justify-center space-y-2 py-10">
                  <div className="w-12 h-12 rounded-full bg-[#152e4e] border border-[#2b588c]/50 flex items-center justify-center text-[#8fe3f0] mb-1">
                    <span className="material-symbols-outlined text-[26px]">
                      {bottleFilter === 'fished' ? 'phishing' : 'bookmark'}
                    </span>
                  </div>
                  <h3 className="font-serif text-base text-[#cfe6f5] font-normal">
                    {bottleFilter === 'fished' ? 'Chưa vớt được lá thư nào' : 'Chưa có thư nào được lưu'}
                  </h3>
                  <p className="text-xs text-cyan-200/60 max-w-[280px] leading-relaxed font-sans">
                    {bottleFilter === 'fished'
                      ? 'Hãy thử bấm "Vớt một chai" trên mặt biển để khám phá những tâm sự trôi dạt.'
                      : 'Bạn có thể đánh dấu lưu lại những lá thư lay động lòng mình khi đọc.'}
                  </p>
                </aside>
              )}

              {/* Sent Bottles Tab */}
              {bottleFilter === 'sent' && (
                myBottles.length === 0 ? (
                <aside className="relative rounded-2xl bg-[#0e243f]/50 border border-[#2b588c]/40 p-6 text-center flex flex-col items-center justify-center space-y-2 py-10">
                  <div className="w-12 h-12 rounded-full bg-[#152e4e] border border-[#2b588c]/50 flex items-center justify-center text-[#8fe3f0] mb-1">
                    <span className="material-symbols-outlined text-[26px]">water</span>
                  </div>
                  <h3 className="font-serif text-base text-[#cfe6f5] font-normal">
                    Mặt biển nơi này đang lặng sóng
                  </h3>
                  <p className="text-xs text-cyan-200/60 max-w-[280px] leading-relaxed font-sans">
                    Khi nào bạn sẵn sàng chia sẻ một tâm tư mới, hãy thả một cánh thư vào dòng hải lưu nhé.
                  </p>
                  {onOpenWrite && (
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onOpenWrite();
                      }}
                      className="btn mt-3 inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full font-serif text-xs border border-[#8fe3f0]/45 bg-[#0a1f44]/80 text-[#cfe6f5] hover:bg-[#8fe3f0]/25 active:scale-95 transition-all shadow-md"
                    >
                      <span className="material-symbols-outlined text-[16px]">edit_note</span>
                      <span>Thả thư mới vào biển</span>
                    </button>
                  )}
                </aside>
              ) : (
                <div className="flex flex-col space-y-3">
                  {myBottles.map((b) => {
                    const isDocked = b.status === 'docked' || (b.hopsCount || 0) >= 5;
                    const repliesCount = b.replies?.length || b.hopsCount || 0;

                    return (
                      <article
                        key={b.id}
                        onClick={() => {
                          if (onOpenBottle) {
                            onClose();
                            onOpenBottle(b);
                          }
                        }}
                        className="relative rounded-2xl bg-[#0e243f]/80 backdrop-blur-md p-4 shadow-md hover:bg-[#122e4d] border border-[#2b588c]/50 hover:border-cyan-400/40 transition-all cursor-pointer group"
                      >
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-xs text-cyan-200/60 font-sans">
                            {new Date(b.createdAt).toLocaleDateString('vi-VN')} • {new Date(b.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </span>
                          <span
                            className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-serif ${
                              isDocked
                                ? 'bg-amber-400/15 text-amber-300 border border-amber-400/30'
                                : 'bg-cyan-500/20 text-[#8fe3f0] border border-cyan-400/40 shadow-[0_0_10px_rgba(95,209,198,0.2)]'
                            }`}
                          >
                            <span className="material-symbols-outlined text-[13px]">
                              {isDocked ? 'wb_twilight' : 'waves'}
                            </span>
                            <span>{isDocked ? 'Đã cập bến' : 'Đang trôi'}</span>
                          </span>
                        </div>

                        <div className="flex items-center gap-1.5 mb-2">
                          <span className="px-2.5 py-0.5 rounded-full bg-[#152e4e] text-cyan-200 border border-[#2b588c]/40 text-xs font-serif">
                            #{b.topic}
                          </span>
                          <span className="px-2.5 py-0.5 rounded-full bg-[#152e4e] text-cyan-200 border border-[#2b588c]/40 text-xs font-serif">
                            #{b.mood}
                          </span>
                        </div>

                        <blockquote className="font-serif text-sm text-[#cfe6f5] line-clamp-2 italic leading-relaxed mb-3">
                          “{b.text}”
                        </blockquote>

                        <div className="flex items-center justify-between pt-2 text-xs text-cyan-200/70 border-t border-[#2b588c]/40">
                          <div className="flex items-center gap-3">
                            {repliesCount > 0 ? (
                              <span className="flex items-center gap-1 text-[#8fe3f0] font-medium">
                                <span className="material-symbols-outlined text-[15px]">chat_bubble</span>
                                {repliesCount} hồi đáp ấm áp
                              </span>
                            ) : (
                              <span className="flex items-center gap-1 text-cyan-200/60">
                                <span className="material-symbols-outlined text-[15px]">sailing</span>
                                Đang trôi dạt
                              </span>
                            )}
                            <span className="flex items-center gap-1 text-cyan-200/60">
                              <span className="material-symbols-outlined text-[15px] text-[#8fe3f0]">near_me</span>
                              trôi {b.distanceNauticalMiles || 3} hải lý
                            </span>
                          </div>
                          <span className="material-symbols-outlined text-[18px] text-cyan-300 group-hover:translate-x-1 transition-transform">
                            arrow_forward
                          </span>
                        </div>
                      </article>
                    );
                  })}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Toast */}
        {toastMsg && (
          <div className="fixed bottom-8 left-1/2 -translate-x-1/2 bg-surface-container-highest/95 backdrop-blur-xl text-on-surface px-4 py-2 rounded-full shadow-2xl flex items-center gap-2 z-60 animate-fade-in border border-primary/20 text-xs">
            <span className="material-symbols-outlined text-primary text-[18px]">check</span>
            <span>{toastMsg}</span>
          </div>
        )}
      </main>

      {/* 1-Minute Breathing Exercise Modal */}
      <BreathingExerciseModal
        isOpen={isBreathingOpen}
        onClose={() => setIsBreathingOpen(false)}
      />
    </div>
  );
};
