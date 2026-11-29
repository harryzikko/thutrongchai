'use client';

import React, { useState, useEffect } from 'react';
import { Bottle, DecisionLog, Report, SafetyPhrase, SafetyTier, SeaAnnouncement } from '@/lib/types';

interface QueueItem {
  bottle: Bottle;
  tier?: SafetyTier;
  matchedPattern?: string;
  reports: Report[];
  priority: number;
}

interface AdminQueueModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const AdminQueueModal: React.FC<AdminQueueModalProps> = ({ isOpen, onClose }) => {
  const [activeTab, setActiveTab] = useState<'queue' | 'logs' | 'phrases' | 'announcement'>('queue');
  const [queue, setQueue] = useState<QueueItem[]>([]);
  const [logs, setLogs] = useState<DecisionLog[]>([]);
  const [phrases, setPhrases] = useState<SafetyPhrase[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [actionReason, setActionReason] = useState('');
  const [selectedBottleId, setSelectedBottleId] = useState<string | null>(null);
  const [newPhraseText, setNewPhraseText] = useState('');
  const [newPhraseTier, setNewPhraseTier] = useState<SafetyTier>(1);

  // Announcement state
  const [announcement, setAnnouncement] = useState<SeaAnnouncement | null>(null);
  const [annTitle, setAnnTitle] = useState('');
  const [annContent, setAnnContent] = useState('');
  const [annType, setAnnType] = useState<'notice' | 'poll'>('notice');
  const [annActive, setAnnActive] = useState(true);
  const [annSuccessMsg, setAnnSuccessMsg] = useState('');
  const [isSavingAnn, setIsSavingAnn] = useState(false);

  const fetchQueueData = async () => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/admin/queue');
      const data = await res.json();
      if (res.ok) {
        setQueue(data.queue || []);
        setLogs(data.logs || []);
      }
    } catch (err) {
      console.error('Lỗi tải hàng chờ admin:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const fetchPhrases = async () => {
    try {
      const res = await fetch('/api/admin/safety-config');
      const data = await res.json();
      if (res.ok) {
        setPhrases(data.phrases || []);
      }
    } catch (err) {
      console.error('Lỗi tải cấu hình cụm từ:', err);
    }
  };

  const fetchAnnouncement = async () => {
    try {
      const res = await fetch('/api/announcement');
      const data = await res.json();
      if (res.ok && data.announcement) {
        setAnnouncement(data.announcement);
        setAnnTitle(data.announcement.title || '');
        setAnnContent(data.announcement.content || '');
        setAnnType(data.announcement.type || 'notice');
        setAnnActive(data.announcement.active !== false);
      }
    } catch (err) {
      console.error('Lỗi tải bản tin biển:', err);
    }
  };

  const handleSaveAnnouncement = async (resetReactions = false) => {
    if (!annTitle.trim() || !annContent.trim()) return;
    setIsSavingAnn(true);
    setAnnSuccessMsg('');
    try {
      const res = await fetch('/api/announcement', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: announcement?.id,
          title: annTitle.trim(),
          content: annContent.trim(),
          type: annType,
          active: annActive,
          resetReactions
        })
      });
      const data = await res.json();
      if (res.ok && data.announcement) {
        setAnnouncement(data.announcement);
        setAnnSuccessMsg('Đã lưu và xuất bản bản tin biển thành công!');
        setTimeout(() => setAnnSuccessMsg(''), 3000);
      }
    } catch (err) {
      console.error('Lỗi lưu bản tin:', err);
    } finally {
      setIsSavingAnn(false);
    }
  };

  useEffect(() => {
    if (isOpen) {
      fetchQueueData();
      fetchPhrases();
      fetchAnnouncement();
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleDecision = async (
    bottleId: string,
    decision: 'approve' | 'keep_held' | 'remove'
  ) => {
    const reason = actionReason.trim() || (decision === 'approve' ? 'Phê duyệt an toàn' : 'Nội dung cần giữ lại hỗ trợ');
    try {
      const res = await fetch('/api/admin/queue', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          bottleId,
          adminId: 'admin-mod-1',
          decision,
          reason
        })
      });
      if (res.ok) {
        setActionReason('');
        setSelectedBottleId(null);
        await fetchQueueData();
      }
    } catch (err) {
      console.error('Lỗi xử lý quyết định:', err);
    }
  };

  const handleAddPhrase = async () => {
    if (!newPhraseText.trim()) return;
    try {
      const res = await fetch('/api/admin/safety-config', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'add',
          phrase: {
            phrase: newPhraseText.trim(),
            tier: newPhraseTier,
            category: 'custom',
            enabled: true
          }
        })
      });
      if (res.ok) {
        setNewPhraseText('');
        await fetchPhrases();
      }
    } catch (err) {
      console.error('Lỗi thêm cụm từ:', err);
    }
  };

  const handleTogglePhrase = async (p: SafetyPhrase) => {
    try {
      const res = await fetch('/api/admin/safety-config', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'update',
          phrase: { ...p, enabled: !p.enabled }
        })
      });
      if (res.ok) {
        await fetchPhrases();
      }
    } catch (err) {
      console.error('Lỗi cập nhật cụm từ:', err);
    }
  };

  return (
    <div className="fixed inset-0 z-[110] bg-[#02132c]/98 backdrop-blur-2xl flex flex-col pt-safe pb-safe px-margin overflow-y-auto">
      <header className="h-16 flex items-center justify-between border-b border-surface-container/60 mb-4 max-w-4xl mx-auto w-full">
        <div className="flex items-center gap-3">
          <span className="material-symbols-outlined text-primary text-[28px]">
            admin_panel_settings
          </span>
          <div>
            <h2 className="font-headline-sm text-headline-sm text-on-surface font-semibold">
              Hàng chờ ưu tiên & An toàn
            </h2>
            <p className="font-label-sm text-label-sm text-on-surface-variant">
              Xem xét nội dung giữ lại (Held) & Nhật ký quyết định
            </p>
          </div>
        </div>
        <button
          onClick={onClose}
          aria-label="Đóng"
          className="flex items-center justify-center w-10 h-10 rounded-full text-on-surface-variant hover:text-on-surface hover:bg-surface-container transition-colors"
        >
          <span className="material-symbols-outlined text-[22px]">close</span>
        </button>
      </header>

      {/* Navigation Tabs */}
      <div className="max-w-4xl mx-auto w-full flex items-center gap-2 mb-6 border-b border-surface-container pb-2">
        <button
          onClick={() => setActiveTab('queue')}
          className={`px-4 py-2 rounded-full font-label-md text-label-md transition-colors flex items-center gap-2 ${
            activeTab === 'queue'
              ? 'bg-primary-container text-on-primary font-semibold'
              : 'text-on-surface-variant hover:text-on-surface'
          }`}
        >
          <span>Hàng chờ ưu tiên</span>
          {queue.length > 0 && (
            <span className="px-2 py-0.5 rounded-full bg-error text-surface text-[11px] font-bold">
              {queue.length}
            </span>
          )}
        </button>
        <button
          onClick={() => setActiveTab('logs')}
          className={`px-4 py-2 rounded-full font-label-md text-label-md transition-colors ${
            activeTab === 'logs'
              ? 'bg-primary-container text-on-primary font-semibold'
              : 'text-on-surface-variant hover:text-on-surface'
          }`}
        >
          Nhật ký quyết định ({logs.length})
        </button>
        <button
          onClick={() => setActiveTab('phrases')}
          className={`px-4 py-2 rounded-full font-label-md text-label-md transition-colors ${
            activeTab === 'phrases'
              ? 'bg-primary-container text-on-primary font-semibold'
              : 'text-on-surface-variant hover:text-on-surface'
          }`}
        >
          Cấu hình cụm từ an toàn ({phrases.length})
        </button>
        <button
          onClick={() => setActiveTab('announcement')}
          className={`px-4 py-2 rounded-full font-label-md text-label-md transition-colors flex items-center gap-1.5 ${
            activeTab === 'announcement'
              ? 'bg-primary-container text-on-primary font-semibold'
              : 'text-on-surface-variant hover:text-on-surface'
          }`}
        >
          <span className="material-symbols-outlined text-[16px]">campaign</span>
          <span>Bảng tin biển cả</span>
        </button>
      </div>

      <div className="max-w-4xl mx-auto w-full flex-1 pb-12">
        {/* TAB 1: QUEUE */}
        {activeTab === 'queue' && (
          <div className="space-y-4">
            {isLoading ? (
              <div className="text-center py-12 text-on-surface-variant">Đang tải danh sách...</div>
            ) : queue.length === 0 ? (
              <div className="text-center py-16 bg-surface-container/40 rounded-2xl border border-outline-variant/20">
                <span className="material-symbols-outlined text-[48px] text-primary/60 mb-2">
                  verified
                </span>
                <p className="font-headline-sm text-headline-sm text-on-surface font-medium">
                  Hàng chờ trống
                </p>
                <p className="font-body-sm text-body-sm text-on-surface-variant mt-1">
                  Hiện không có chai thư nào đang bị giữ lại cần xem xét.
                </p>
              </div>
            ) : (
              queue.map(item => (
                <div
                  key={item.bottle.id}
                  className={`p-5 rounded-2xl border backdrop-blur-md transition-all ${
                    item.priority === 1
                      ? 'bg-surface-container-high/90 border-error/50 shadow-[0_0_20px_rgba(255,180,171,0.08)]'
                      : 'bg-surface-container/70 border-outline-variant/30'
                  }`}
                >
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2">
                      {item.priority === 1 ? (
                        <span className="px-2.5 py-1 rounded-full bg-error-container text-on-error-container font-label-sm text-label-sm font-semibold flex items-center gap-1">
                          <span className="material-symbols-outlined text-[14px]">warning</span>
                          Ưu tiên 1: Nguy cơ cao
                        </span>
                      ) : (
                        <span className="px-2.5 py-1 rounded-full bg-secondary-container text-on-secondary-container font-label-sm text-label-sm font-semibold">
                          Ưu tiên 2: Báo cáo ({item.reports.length})
                        </span>
                      )}
                      <span className="text-on-surface-variant font-label-sm text-label-sm">
                        Chủ đề: {item.bottle.topic} • Tâm trạng: {item.bottle.mood}
                      </span>
                    </div>
                    <span className="font-label-sm text-label-sm text-on-surface-variant">
                      {new Date(item.bottle.createdAt).toLocaleTimeString('vi-VN', {
                        hour: '2-digit',
                        minute: '2-digit',
                        day: '2-digit',
                        month: '2-digit'
                      })}
                    </span>
                  </div>

                  {/* Matched Pattern Warning */}
                  {item.matchedPattern && (
                    <div className="mb-3 p-2.5 rounded-lg bg-surface-container-lowest/80 border border-outline-variant/40 text-on-surface font-body-sm flex items-center gap-2">
                      <span className="material-symbols-outlined text-secondary-fixed text-[18px]">
                        flag
                      </span>
                      <span>
                        Cụm từ phát hiện: <strong className="text-secondary-fixed">"{item.matchedPattern}"</strong>
                      </span>
                    </div>
                  )}

                  {/* Bottle Content */}
                  <div className="p-4 rounded-xl bg-surface-container-lowest/90 text-on-surface font-body-md leading-relaxed whitespace-pre-wrap mb-4">
                    {item.bottle.text}
                  </div>

                  {/* Decision Actions */}
                  <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-2 border-t border-surface-container">
                    <input
                      type="text"
                      placeholder="Lý do ghi nhật ký quyết định (tùy chọn)..."
                      value={selectedBottleId === item.bottle.id ? actionReason : ''}
                      onChange={e => {
                        setSelectedBottleId(item.bottle.id);
                        setActionReason(e.target.value);
                      }}
                      className="flex-1 px-3 py-2 rounded-lg bg-surface-container text-on-surface text-body-sm border border-outline-variant/30 focus:border-primary outline-none"
                    />
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleDecision(item.bottle.id, 'approve')}
                        className="px-3.5 py-2 rounded-lg bg-primary-container text-on-primary font-label-sm text-label-sm font-semibold hover:bg-primary transition-all flex items-center gap-1"
                      >
                        <span className="material-symbols-outlined text-[16px]">check</span>
                        Phê duyệt thả biển
                      </button>
                      <button
                        onClick={() => handleDecision(item.bottle.id, 'keep_held')}
                        className="px-3 py-2 rounded-lg bg-surface-container text-on-surface-variant hover:text-on-surface font-label-sm text-label-sm transition-all"
                      >
                        Giữ lại
                      </button>
                      <button
                        onClick={() => handleDecision(item.bottle.id, 'remove')}
                        className="px-3 py-2 rounded-lg bg-error-container text-on-error-container font-label-sm text-label-sm font-semibold hover:opacity-90 transition-all flex items-center gap-1"
                      >
                        <span className="material-symbols-outlined text-[16px]">delete</span>
                        Gỡ bỏ
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* TAB 2: DECISION LOGS */}
        {activeTab === 'logs' && (
          <div className="space-y-3">
            {logs.length === 0 ? (
              <div className="text-center py-12 text-on-surface-variant">Chưa có nhật ký nào.</div>
            ) : (
              logs.map(log => (
                <div
                  key={log.id}
                  className="p-4 rounded-xl bg-surface-container/60 border border-outline-variant/20 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3"
                >
                  <div className="flex flex-col">
                    <div className="flex items-center gap-2 mb-1">
                      <span
                        className={`px-2 py-0.5 rounded-full font-label-sm text-[11px] font-semibold uppercase ${
                          log.decision === 'approve'
                            ? 'bg-primary-container/20 text-primary border border-primary/30'
                            : log.decision === 'remove'
                            ? 'bg-error-container/20 text-error border border-error/30'
                            : 'bg-surface-container-highest text-on-surface-variant'
                        }`}
                      >
                        {log.decision === 'approve'
                          ? 'Đã duyệt'
                          : log.decision === 'remove'
                          ? 'Đã gỡ'
                          : 'Giữ lại'}
                      </span>
                      <span className="font-label-sm text-label-sm text-on-surface">
                        Chai: {log.bottleId}
                      </span>
                      <span className="font-label-sm text-label-sm text-on-surface-variant">
                        Người duyệt: {log.adminId}
                      </span>
                    </div>
                    <p className="font-body-sm text-body-sm text-on-surface-variant">
                      Lý do: {log.reason}
                    </p>
                  </div>
                  <span className="font-label-sm text-label-sm text-on-surface-variant whitespace-nowrap">
                    {new Date(log.timestamp).toLocaleString('vi-VN')}
                  </span>
                </div>
              ))
            )}
          </div>
        )}

        {/* TAB 3: PHRASES CONFIG */}
        {activeTab === 'phrases' && (
          <div className="space-y-6">
            {/* Add New Phrase Box */}
            <div className="p-4 rounded-xl bg-surface-container/80 border border-outline-variant/30 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              <input
                type="text"
                placeholder="Thêm cụm từ an toàn mới..."
                value={newPhraseText}
                onChange={e => setNewPhraseText(e.target.value)}
                className="flex-1 px-3 py-2 rounded-lg bg-surface-container-lowest text-on-surface font-body-sm border border-outline-variant/30 focus:border-primary outline-none"
              />
              <select
                value={newPhraseTier}
                onChange={e => setNewPhraseTier(Number(e.target.value) as SafetyTier)}
                className="px-3 py-2 rounded-lg bg-surface-container-lowest text-on-surface font-body-sm border border-outline-variant/30 outline-none"
              >
                <option value={1}>Mức 1: Nguy cơ cao (giữ lại)</option>
                <option value={2}>Mức 2: Kiệt sức (nhạy cảm)</option>
                <option value={3}>Mức 3: Vi phạm (chặn)</option>
              </select>
              <button
                onClick={handleAddPhrase}
                className="px-4 py-2 rounded-lg bg-primary text-on-primary font-label-sm text-label-sm font-semibold hover:bg-primary-container transition-all"
              >
                Thêm cụm từ
              </button>
            </div>

            {/* Phrases List */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {phrases.map(p => (
                <div
                  key={p.id}
                  className="p-3 rounded-xl bg-surface-container/50 border border-outline-variant/20 flex items-center justify-between"
                >
                  <div className="flex items-center gap-2">
                    <span
                      className={`w-2.5 h-2.5 rounded-full ${
                        p.tier === 1
                          ? 'bg-error'
                          : p.tier === 2
                          ? 'bg-secondary-fixed'
                          : 'bg-primary'
                      }`}
                    />
                    <span className="font-body-sm text-body-sm text-on-surface font-medium">
                      {p.phrase}
                    </span>
                    <span className="font-label-sm text-[11px] text-on-surface-variant">
                      (Tier {p.tier})
                    </span>
                  </div>
                  <button
                    onClick={() => handleTogglePhrase(p)}
                    className={`px-2.5 py-1 rounded-full text-[11px] font-semibold transition-colors ${
                      p.enabled
                        ? 'bg-primary/20 text-primary border border-primary/30'
                        : 'bg-surface-container-highest text-on-surface-variant'
                    }`}
                  >
                    {p.enabled ? 'Đang bật' : 'Đã tắt'}
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 4: SEA ANNOUNCEMENT */}
        {activeTab === 'announcement' && (
          <div className="space-y-6">
            <div className="p-5 rounded-2xl bg-surface-container/60 border border-outline-variant/30 flex flex-col gap-4">
              <div className="flex items-center justify-between border-b border-surface-container pb-3">
                <div className="flex items-center gap-2 text-primary font-semibold text-base">
                  <span className="material-symbols-outlined text-[20px]">campaign</span>
                  <span>Chỉnh sửa & Phát hành Bản tin biển đêm</span>
                </div>
                {annSuccessMsg && (
                  <span className="text-xs text-primary font-medium animate-fade-in bg-primary/20 px-3 py-1 rounded-full border border-primary/30">
                    {annSuccessMsg}
                  </span>
                )}
              </div>

              {/* Form fields */}
              <div className="flex flex-col gap-3">
                <div>
                  <label className="block text-xs font-semibold text-on-surface-variant mb-1">
                    Tiêu đề bản tin
                  </label>
                  <input
                    type="text"
                    value={annTitle}
                    onChange={(e) => setAnnTitle(e.target.value)}
                    placeholder="VD: Bản tin biển đêm 21:00"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-surface-container-lowest border border-outline-variant/40 text-on-surface text-sm focus:outline-none focus:border-primary"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-on-surface-variant mb-1">
                    Nội dung thông báo (Hiển thị tới mọi người trên biển)
                  </label>
                  <textarea
                    rows={4}
                    value={annContent}
                    onChange={(e) => setAnnContent(e.target.value)}
                    placeholder="Nhập thông điệp ấm áp gửi gắm đến người lữ khách..."
                    className="w-full px-3.5 py-2.5 rounded-xl bg-surface-container-lowest border border-outline-variant/40 text-on-surface text-sm focus:outline-none focus:border-primary resize-none leading-relaxed"
                  />
                </div>

                <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
                  <div className="flex items-center gap-4">
                    <label className="flex items-center gap-2 cursor-pointer text-xs text-on-surface">
                      <input
                        type="checkbox"
                        checked={annActive}
                        onChange={(e) => setAnnActive(e.target.checked)}
                        className="w-4 h-4 accent-primary rounded"
                      />
                      <span>Kích hoạt bản tin (Hiển thị trên mặt biển)</span>
                    </label>

                    <div className="flex items-center gap-2">
                      <span className="text-xs text-on-surface-variant">Phân loại:</span>
                      <select
                        value={annType}
                        onChange={(e) => setAnnType(e.target.value as any)}
                        className="px-2.5 py-1 rounded-lg bg-surface-container text-on-surface text-xs border border-outline-variant/40 focus:outline-none"
                      >
                        <option value="notice">Thông báo chung (Notice)</option>
                        <option value="poll">Thăm dò ý kiến (Poll)</option>
                      </select>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleSaveAnnouncement(true)}
                      title="Đặt lại lượt thả tim, sóng biển, lấp lánh về 0"
                      className="px-3 py-2 rounded-xl bg-surface-container hover:bg-surface-container-highest text-on-surface-variant text-xs border border-outline-variant/30 transition-all"
                    >
                      Đặt lại cảm xúc (0)
                    </button>
                    <button
                      type="button"
                      disabled={isSavingAnn}
                      onClick={() => handleSaveAnnouncement(false)}
                      className="px-5 py-2 rounded-xl bg-primary hover:bg-primary-container text-on-primary font-semibold text-xs transition-all shadow-md active:scale-98 disabled:opacity-50"
                    >
                      {isSavingAnn ? 'Đang lưu...' : 'Lưu & Xuất bản'}
                    </button>
                  </div>
                </div>
              </div>

              {/* Live Preview */}
              <div className="mt-4 pt-4 border-t border-surface-container">
                <span className="text-xs font-semibold text-on-surface-variant block mb-2">
                  Xem trước trực tiếp trên giao diện:
                </span>
                <div className="max-w-md mx-auto rounded-2xl bg-[#0a233f]/92 border border-cyan-400/35 p-3.5 shadow-xl text-left">
                  <div className="flex items-center gap-1.5 text-xs text-cyan-300 font-semibold mb-1">
                    <span className="material-symbols-outlined text-[16px] text-cyan-400">campaign</span>
                    <span>{annTitle || 'Tiêu đề bản tin'}</span>
                    {!annActive && (
                      <span className="ml-auto text-[10px] text-error px-2 py-0.5 rounded-full bg-error-container">
                        Đang ẩn
                      </span>
                    )}
                  </div>
                  <p className="text-[12px] text-cyan-50/90 leading-relaxed font-light mb-2">
                    {annContent || 'Nội dung bản tin sẽ hiển thị ở đây...'}
                  </p>
                  <div className="flex items-center gap-2 pt-1.5 border-t border-cyan-400/15">
                    <span className="text-xs text-pink-200">❤️ {announcement?.reactions?.heart || 0}</span>
                    <span className="text-xs text-cyan-200">🌊 {announcement?.reactions?.wave || 0}</span>
                    <span className="text-xs text-amber-200">✨ {announcement?.reactions?.sparkle || 0}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
