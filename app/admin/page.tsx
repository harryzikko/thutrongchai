'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { AdminQueueModal } from '@/components/AdminQueueModal';

export default function AdminPage() {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean | null>(null);
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const checkAuth = async () => {
    try {
      const res = await fetch('/api/admin/auth');
      const data = await res.json();
      setIsAuthenticated(data.authenticated === true);
    } catch {
      setIsAuthenticated(false);
    }
  };

  useEffect(() => {
    checkAuth();
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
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

      setIsAuthenticated(true);
      setPassword('');
    } catch (err: any) {
      setError(err.message || 'Lỗi xác thực quản trị');
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogout = async () => {
    try {
      await fetch('/api/admin/auth', { method: 'DELETE' });
    } finally {
      setIsAuthenticated(false);
    }
  };

  if (isAuthenticated === null) {
    return (
      <div className="min-h-screen bg-[#07152b] flex items-center justify-center p-4">
        <div className="flex flex-col items-center gap-3">
          <span className="material-symbols-outlined text-[36px] text-[#8fe3f0] animate-spin">
            waves
          </span>
          <span className="font-serif text-[#cfe6f5] text-sm">Đang kiểm tra quyền truy cập...</span>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-[#07152b] flex flex-col justify-between p-4 sm:p-6 select-auto">
        <header className="max-w-md mx-auto w-full pt-4 flex items-center justify-between">
          <Link
            href="/"
            className="flex items-center gap-2 text-xs font-serif text-cyan-200/70 hover:text-white transition-colors"
          >
            <span className="material-symbols-outlined text-[16px]">arrow_back</span>
            <span>Về đại dương</span>
          </Link>
          <span className="text-[11px] font-sans uppercase tracking-widest text-[#8fe3f0]">
            Bảo mật hệ thống
          </span>
        </header>

        <main className="max-w-sm mx-auto w-full my-auto py-8">
          <div className="rounded-3xl bg-[#0e243f]/95 border border-[#2b588c]/60 p-6 sm:p-8 shadow-[0_12px_48px_rgba(0,10,24,0.7)] backdrop-blur-2xl flex flex-col animate-fade-in">
            <div className="w-14 h-14 rounded-full bg-[#152e4e] border border-[#2b588c]/60 flex items-center justify-center text-[#8fe3f0] mx-auto mb-4 shadow-[0_0_24px_rgba(143,227,240,0.25)]">
              <span className="material-symbols-outlined text-[28px]">admin_panel_settings</span>
            </div>

            <h1 className="font-serif text-xl sm:text-2xl text-[#cfe6f5] font-normal text-center tracking-wide">
              Cổng Quản Trị Biển Cả
            </h1>
            <p className="font-serif italic text-xs text-cyan-200/70 text-center mt-2 mb-6 leading-relaxed">
              Trang chỉ dành cho ban điều hành kiểm duyệt, quản lý cụm từ an toàn và phát hành bản tin.
            </p>

            <form onSubmit={handleLogin} className="flex flex-col gap-4">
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

              <button
                type="submit"
                disabled={isLoading || !password.trim()}
                className="w-full py-3 rounded-full font-serif text-sm border border-[#8fe3f0]/45 bg-[#0a1f44]/80 text-[#cfe6f5] hover:bg-[#8fe3f0]/25 shadow-[0_0_24px_rgba(143,227,240,0.25)] font-semibold active:scale-95 disabled:opacity-40 transition-all text-center"
              >
                {isLoading ? 'Đang xác thực...' : 'Đăng nhập Quản trị'}
              </button>
            </form>
          </div>
        </main>

        <footer className="text-center text-[11px] font-serif text-cyan-200/40 pb-4">
          Thư Trong Chai • Hệ thống điều hành & An toàn
        </footer>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#07152b] text-[#cfe6f5] flex flex-col select-auto">
      <AdminQueueModal
        isOpen={true}
        onClose={() => {
          window.location.href = '/';
        }}
      />
    </div>
  );
}
