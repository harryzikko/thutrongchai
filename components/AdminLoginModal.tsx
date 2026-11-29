'use client';

import React, { useState } from 'react';

interface AdminLoginModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export const AdminLoginModal: React.FC<AdminLoginModalProps> = ({ isOpen, onClose, onSuccess }) => {
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!password.trim()) {
      setError('Vui lòng nhập mật mã quản trị');
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const res = await fetch('/api/admin/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ secret: password.trim() })
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Mật mã quản trị không đúng');
      }

      setPassword('');
      onSuccess();
      onClose();
    } catch (err: any) {
      setError(err.message || 'Lỗi xác thực quản trị');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[120] bg-[#07152b]/95 backdrop-blur-2xl flex items-center justify-center p-4 animate-fade-in select-auto">
      <div className="relative w-full max-w-sm rounded-3xl bg-[#0e243f]/95 border border-[#2b588c]/60 p-6 shadow-[0_12px_48px_rgba(0,10,24,0.7)] backdrop-blur-2xl flex flex-col">
        <div className="flex items-center justify-between mb-4 pb-3 border-b border-[#2b588c]/40">
          <div className="flex items-center gap-2 text-[#8fe3f0]">
            <span className="material-symbols-outlined text-[22px]">admin_panel_settings</span>
            <h3 className="font-serif text-base sm:text-lg text-[#cfe6f5] font-normal tracking-wide">
              Xác thực Quản trị viên
            </h3>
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
          Khu vực bảo mật dành riêng cho ban điều hành kiểm duyệt và vận hành đại dương.
        </p>

        <form onSubmit={handleSubmit} className="flex flex-col gap-3">
          <div className="relative w-full">
            <input
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Nhập mật mã quản trị..."
              className="w-full px-4 py-3 rounded-2xl bg-[#061426]/80 text-[#cfe6f5] placeholder:text-cyan-200/40 font-mono text-sm border border-[#2b588c]/50 focus:border-[#8fe3f0]/60 outline-none pr-11 transition-all"
              autoFocus
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-cyan-300/60 hover:text-white p-1"
              title={showPassword ? 'Ẩn mật mã' : 'Hiện mật mã'}
            >
              <span className="material-symbols-outlined text-[18px]">
                {showPassword ? 'visibility_off' : 'visibility'}
              </span>
            </button>
          </div>

          {error && (
            <div className="p-3 rounded-xl bg-red-950/60 border border-red-500/50 text-red-200 text-xs font-serif text-center animate-fade-in">
              {error}
            </div>
          )}

          <div className="flex items-center gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2.5 rounded-full font-serif text-xs border border-[#2b588c]/60 bg-[#152e4e]/80 text-[#cfe6f5] hover:bg-[#1b3d68] active:scale-95 transition-all text-center"
            >
              Hủy
            </button>
            <button
              type="submit"
              disabled={isLoading || !password.trim()}
              className="flex-1 py-2.5 rounded-full font-serif text-xs border border-[#8fe3f0]/45 bg-[#0a1f44]/80 text-[#cfe6f5] hover:bg-[#8fe3f0]/25 shadow-[0_0_20px_rgba(143,227,240,0.25)] font-semibold active:scale-95 disabled:opacity-40 transition-all text-center"
            >
              {isLoading ? 'Đang xác thực...' : 'Mở bảng điều hành'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
