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
    <div className="fixed inset-0 z-[100] bg-[#02132c] font-body-md text-body-md text-on-surface flex flex-col min-h-screen overflow-y-auto">
      {/* Fixed Header matching design/journal */}
      <header className="fixed top-0 inset-x-0 z-[100] bg-[#02132c]/95 backdrop-blur-xl pt-safe shadow-[0_4px_24px_rgba(0,0,0,0.35)] border-b border-surface-container/60">
        <div className="h-16 px-margin flex items-center justify-between max-w-lg mx-auto">
          <div className="flex items-center gap-space-sm">
            <button
              type="button"
              onClick={onClose}
              aria-label="Quay lại"
              className="w-10 h-10 flex items-center justify-center rounded-full text-on-surface-variant hover:text-primary transition-colors"
            >
              <span className="material-symbols-outlined text-[24px]">arrow_back</span>
            </button>
            <div className="flex flex-col">
              <span className="font-label-sm text-label-sm text-primary tracking-widest uppercase">
                Thư Trong Chai
              </span>
              <span className="font-headline-sm text-headline-sm text-on-surface font-semibold leading-tight">
                Nhật Ký & Cảm Xúc
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng"
            className="w-10 h-10 flex items-center justify-center rounded-full text-on-surface-variant hover:text-primary transition-colors"
          >
            <span className="material-symbols-outlined text-[22px]">close</span>
          </button>
        </div>
      </header>

      {/* Main Container */}
      <main className="flex-1 flex flex-col relative w-full pt-20 pb-safe px-margin bg-surface max-w-lg mx-auto">
        {/* Ambient Glows */}
        <div className="fixed top-12 left-1/2 -translate-x-1/2 w-72 h-44 bg-primary/10 rounded-full blur-[80px] pointer-events-none -z-10"></div>
        <div className="fixed top-80 right-2 w-48 h-48 bg-tertiary-container/15 rounded-full blur-[70px] pointer-events-none -z-10"></div>

        <div className="flex flex-col w-full space-y-space-md pb-16">
          {/* Screen Header */}
          <section className="flex flex-col gap-space-xs pt-space-xs">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-space-xs">
                <span className="inline-flex w-2 h-2 rounded-full bg-primary animate-pulse shadow-[0_0_8px_#5fd1c6]"></span>
                <span className="font-label-md text-label-md text-primary tracking-wider uppercase">
                  Hải trình nội tâm
                </span>
              </div>
              <button
                type="button"
                onClick={() => setIsBreathingOpen(true)}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-surface-container text-xs text-primary hover:bg-surface-container-high transition-colors"
              >
                <span className="material-symbols-outlined text-[15px]">air</span>
                <span>Thở 1 phút</span>
              </button>
            </div>
            <h1 className="font-headline-lg text-headline-lg text-on-surface font-semibold tracking-tight">
              Nhật ký của bạn
            </h1>
            <p className="font-body-sm text-body-sm text-on-surface-variant leading-relaxed">
              Những hải trình cảm xúc đã qua và những bức thư gửi vào đại dương.
            </p>
          </section>

          {/* Segmented Tab Navigation: Mood Line vs Bottles */}
          <div className="p-1 rounded-full bg-surface-container-low/90 backdrop-blur-xl flex items-center justify-between shadow-inner">
            <button
              type="button"
              onClick={() => setActiveTab('mood')}
              className={`flex-1 py-2 text-center rounded-full font-label-md text-label-md transition-all duration-300 flex items-center justify-center space-x-1.5 ${
                activeTab === 'mood'
                  ? 'bg-primary-container text-on-primary shadow-[0_0_16px_rgba(95,209,198,0.35)] font-semibold'
                  : 'text-secondary hover:text-secondary-fixed'
              }`}
            >
              <span className="material-symbols-outlined text-[18px]">ssid_chart</span>
              <span>Sóng cảm xúc tuần này</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('bottles')}
              className={`flex-1 py-2 text-center rounded-full font-label-md text-label-md transition-all duration-300 flex items-center justify-center space-x-1.5 ${
                activeTab === 'bottles'
                  ? 'bg-primary-container text-on-primary shadow-[0_0_16px_rgba(95,209,198,0.35)] font-semibold'
                  : 'text-secondary hover:text-secondary-fixed'
              }`}
            >
              <span className="material-symbols-outlined text-[18px]">history_edu</span>
              <span>Thư trong rương ({myBottles.length})</span>
            </button>
          </div>

          {/* TAB 1: MOOD WAVE & WARM REPLIES (per design/mood.png) */}
          {activeTab === 'mood' && (
            <div className="flex flex-col space-y-space-md animate-fade-in">
              {/* Top Mood Wave Summary Card */}
              <section className="relative overflow-hidden rounded-xl bg-surface-container/70 backdrop-blur-xl p-space-md shadow-[0_12px_32px_-6px_rgba(0,14,36,0.6)]">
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
              <div className="p-4 rounded-xl bg-surface-container-low/80 backdrop-blur-xl border border-primary/20 flex items-center justify-between shadow-sm">
                <div className="flex items-center space-x-3">
                  <div className="w-9 h-9 rounded-full bg-primary/15 text-primary flex items-center justify-center">
                    <span className="material-symbols-outlined text-[20px]">air</span>
                  </div>
                  <div>
                    <h4 className="font-headline-sm text-headline-sm text-secondary-fixed text-sm font-semibold">
                      Bài tập thở 1 phút cùng sóng
                    </h4>
                    <p className="font-body-sm text-xs text-on-surface-variant">
                      Thả lỏng cơ thể theo nhịp thủy triều êm đềm
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setIsBreathingOpen(true)}
                  className="px-3.5 py-1.5 rounded-full bg-primary-container text-on-primary text-xs font-semibold shadow-sm active:scale-95 transition-transform"
                >
                  Bắt đầu
                </button>
              </div>

              {/* Uplifting Stranger Notes ("Những lời ấm áp bạn đã nhận" per /design/mood.png) */}
              <div className="flex flex-col space-y-space-md pt-2">
                <div className="flex items-center justify-between px-1">
                  <div className="flex items-center space-x-2">
                    <span className="material-symbols-outlined text-secondary text-[22px]">mark_email_unread</span>
                    <h3 className="font-headline-sm text-headline-sm text-secondary-fixed">
                      Lời ấm áp từ biển xa
                    </h3>
                  </div>
                  <span className="font-label-sm text-label-sm text-on-surface-variant">
                    {warmReplies.length} lời nhắn vỗ về
                  </span>
                </div>

                {warmReplies.map((reply) => (
                  <div
                    key={reply.id}
                    className="p-space-lg rounded-xl bg-surface-container-low/80 backdrop-blur-xl shadow-lg relative overflow-hidden group border border-outline-variant/30"
                  >
                    <div className="absolute top-0 right-0 w-24 h-24 bg-primary/5 rounded-full blur-2xl pointer-events-none"></div>
                    <div className="flex items-center justify-between mb-space-sm">
                      <div className="flex items-center space-x-2">
                        <div className="w-7 h-7 rounded-full bg-surface-container-high flex items-center justify-center text-primary">
                          <span className="material-symbols-outlined text-[15px]">send_and_archive</span>
                        </div>
                        <span className="font-label-sm text-label-sm text-secondary-fixed font-medium">
                          {reply.senderTag}
                        </span>
                      </div>
                      <span className="font-label-sm text-[11px] text-on-surface-variant">
                        {reply.timeAgo}
                      </span>
                    </div>

                    <p className="font-body-md text-body-md text-secondary-fixed italic leading-relaxed">
                      “{reply.text}”
                    </p>

                    <div className="flex items-center justify-between mt-space-md pt-space-xs border-t border-surface-container/40">
                      <div className="flex items-center space-x-1 text-primary">
                        <span className="material-symbols-outlined text-[16px]">favorite</span>
                        <span className="font-label-sm text-label-sm font-semibold">
                          {reply.heartsCount} người đã ôm lấy lá thư này
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleThankReply(reply.id)}
                        className="font-label-sm text-[12px] text-secondary hover:text-primary transition-colors flex items-center space-x-0.5 group/btn"
                      >
                        <span>Cảm ơn</span>
                        <span className="material-symbols-outlined text-[14px] transition-transform group-hover/btn:translate-x-0.5">
                          arrow_forward
                        </span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 2: MY BOTTLES ARCHIVE (per design/journal.png) */}
          {activeTab === 'bottles' && (
            <div className="flex flex-col space-y-space-md animate-fade-in">
              {/* Filter tabs matching thutrongchai.pages.dev */}
              <div className="grid grid-cols-4 gap-1 p-1 rounded-xl bg-surface-container-low text-center">
                <button
                  type="button"
                  onClick={() => setBottleFilter('sent')}
                  className={`py-1.5 px-1 rounded-lg text-xs font-semibold transition-all ${
                    bottleFilter === 'sent'
                      ? 'bg-surface-container-high text-primary shadow-sm'
                      : 'text-on-surface-variant hover:text-on-surface'
                  }`}
                >
                  Đã thả ({myBottles.length})
                </button>
                <button
                  type="button"
                  onClick={() => setBottleFilter('fished')}
                  className={`py-1.5 px-1 rounded-lg text-xs font-semibold transition-all ${
                    bottleFilter === 'fished'
                      ? 'bg-surface-container-high text-primary shadow-sm'
                      : 'text-on-surface-variant hover:text-on-surface'
                  }`}
                >
                  Đã vớt (0)
                </button>
                <button
                  type="button"
                  onClick={() => setBottleFilter('saved')}
                  className={`py-1.5 px-1 rounded-lg text-xs font-semibold transition-all ${
                    bottleFilter === 'saved'
                      ? 'bg-surface-container-high text-primary shadow-sm'
                      : 'text-on-surface-variant hover:text-on-surface'
                  }`}
                >
                  Đã lưu (0)
                </button>
                <button
                  type="button"
                  onClick={() => setBottleFilter('support')}
                  className={`py-1.5 px-1 rounded-lg text-xs font-semibold transition-all ${
                    bottleFilter === 'support'
                      ? 'bg-surface-container-high text-primary shadow-sm'
                      : 'text-on-surface-variant hover:text-on-surface'
                  }`}
                >
                  Hỗ trợ ({supportTickets.length})
                </button>
              </div>

              {/* Support Tickets Tab */}
              {bottleFilter === 'support' && (
                <div className="flex flex-col space-y-3">
                  {supportTickets.length === 0 ? (
                    <aside className="relative rounded-xl bg-surface-container/40 p-space-md text-center flex flex-col items-center justify-center space-y-space-xs py-10">
                      <div className="w-12 h-12 rounded-full bg-surface-container-high/80 flex items-center justify-center text-primary/80 mb-1">
                        <span className="material-symbols-outlined text-[26px]">support_agent</span>
                      </div>
                      <h3 className="font-headline-sm text-headline-sm text-on-surface font-medium">
                        Chưa có yêu cầu hỗ trợ nào
                      </h3>
                      <p className="font-body-sm text-body-sm text-on-surface-variant max-w-[280px] leading-relaxed">
                        Nếu bạn gặp sự cố, báo lỗi hoặc có thắc mắc, hãy gửi yêu cầu qua biểu tượng 🛟 ở góc trên.
                      </p>
                    </aside>
                  ) : (
                    supportTickets.map((t) => (
                      <article
                        key={t.id}
                        className="relative rounded-xl bg-surface-container/60 backdrop-blur-md p-space-md shadow-md border border-surface-container/70"
                      >
                        <div className="flex items-center justify-between mb-2">
                          <span className="font-label-sm text-label-sm text-on-surface-variant">
                            {new Date(t.createdAt).toLocaleDateString('vi-VN')} • {new Date(t.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </span>
                          <span
                            className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full font-label-sm text-xs font-medium ${
                              t.status === 'resolved'
                                ? 'bg-primary/20 text-primary border border-primary/40'
                                : 'bg-amber-400/15 text-amber-300 border border-amber-400/30'
                            }`}
                          >
                            <span className="w-1.5 h-1.5 rounded-full bg-current"></span>
                            <span>{t.status === 'resolved' ? 'Đã giải quyết' : 'Đang xử lý'}</span>
                          </span>
                        </div>
                        <div className="text-xs text-primary font-medium mb-1">
                          Chủ đề: {t.topic}
                        </div>
                        <p className="font-body-md text-sm text-on-surface leading-relaxed whitespace-pre-wrap">
                          {t.content}
                        </p>
                      </article>
                    ))
                  )}
                </div>
              )}

              {/* Fished / Saved Empty State Tabs */}
              {(bottleFilter === 'fished' || bottleFilter === 'saved') && (
                <aside className="relative rounded-xl bg-surface-container/40 p-space-md text-center flex flex-col items-center justify-center space-y-space-xs py-10">
                  <div className="w-12 h-12 rounded-full bg-surface-container-high/80 flex items-center justify-center text-primary/80 mb-1">
                    <span className="material-symbols-outlined text-[26px]">
                      {bottleFilter === 'fished' ? 'phishing' : 'bookmark'}
                    </span>
                  </div>
                  <h3 className="font-headline-sm text-headline-sm text-on-surface font-medium">
                    {bottleFilter === 'fished' ? 'Chưa vớt được lá thư nào' : 'Chưa có thư nào được lưu'}
                  </h3>
                  <p className="font-body-sm text-body-sm text-on-surface-variant max-w-[280px] leading-relaxed">
                    {bottleFilter === 'fished'
                      ? 'Hãy thử bấm "Vớt một chai" trên mặt biển để khám phá những tâm sự trôi dạt.'
                      : 'Bạn có thể đánh dấu lưu lại những lá thư lay động lòng mình khi đọc.'}
                  </p>
                </aside>
              )}

              {/* Sent Bottles Tab */}
              {bottleFilter === 'sent' && (
                myBottles.length === 0 ? (
                <aside className="relative rounded-xl bg-surface-container/40 p-space-md text-center flex flex-col items-center justify-center space-y-space-xs py-10">
                  <div className="w-12 h-12 rounded-full bg-surface-container-high/80 flex items-center justify-center text-primary/80 mb-1">
                    <span className="material-symbols-outlined text-[26px]">water</span>
                  </div>
                  <h3 className="font-headline-sm text-headline-sm text-on-surface font-medium">
                    Mặt biển nơi này đang lặng sóng
                  </h3>
                  <p className="font-body-sm text-body-sm text-on-surface-variant max-w-[280px] leading-relaxed">
                    Khi nào bạn sẵn sàng chia sẻ một tâm tư mới, hãy thả một cánh thư vào dòng hải lưu nhé.
                  </p>
                  {onOpenWrite && (
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onOpenWrite();
                      }}
                      className="mt-3 inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-primary-container text-on-primary font-label-sm text-label-sm font-semibold active:scale-95 transition-transform"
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
                        className="relative rounded-xl bg-surface-container/60 backdrop-blur-md p-space-md shadow-md hover:bg-surface-container/80 transition-all cursor-pointer group"
                      >
                        <div className="flex items-center justify-between mb-2">
                          <span className="font-label-sm text-label-sm text-on-surface-variant">
                            {new Date(b.createdAt).toLocaleDateString('vi-VN')} • {new Date(b.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </span>
                          <span
                            className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full font-label-sm text-label-sm font-medium ${
                              isDocked
                                ? 'bg-secondary/15 text-secondary'
                                : 'bg-primary/15 text-primary shadow-[0_0_10px_rgba(95,209,198,0.2)]'
                            }`}
                          >
                            <span className="material-symbols-outlined text-[13px]">
                              {isDocked ? 'wb_twilight' : 'waves'}
                            </span>
                            <span>{isDocked ? 'Đã cập bến' : 'Đang trôi'}</span>
                          </span>
                        </div>

                        <div className="flex items-center gap-1.5 mb-2">
                          <span className="px-2 py-0.5 rounded-md bg-surface-container-high text-on-surface-variant font-label-sm text-xs">
                            # {b.topic}
                          </span>
                          <span className="px-2 py-0.5 rounded-md bg-surface-container-high text-on-surface-variant font-label-sm text-xs">
                            # {b.mood}
                          </span>
                        </div>

                        <blockquote className="font-body-md text-body-md text-on-surface line-clamp-2 italic leading-relaxed mb-3">
                          “{b.text}”
                        </blockquote>

                        <div className="flex items-center justify-between pt-1 text-on-surface-variant font-label-sm text-xs border-t border-surface-container/40">
                          <div className="flex items-center gap-3">
                            {repliesCount > 0 ? (
                              <span className="flex items-center gap-1 text-primary font-medium">
                                <span className="material-symbols-outlined text-[15px]">chat_bubble</span>
                                {repliesCount} hồi đáp ấm áp
                              </span>
                            ) : (
                              <span className="flex items-center gap-1 text-on-surface-variant">
                                <span className="material-symbols-outlined text-[15px]">sailing</span>
                                Đang trôi dạt
                              </span>
                            )}
                            <span className="flex items-center gap-1">
                              <span className="material-symbols-outlined text-[15px] text-tertiary">near_me</span>
                              trôi {b.distanceNauticalMiles || 3} hải lý
                            </span>
                          </div>
                          <span className="material-symbols-outlined text-[18px] text-on-surface-variant/60 group-hover:translate-x-0.5 transition-transform">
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
