'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { useAuth } from '@/components/AuthProvider';
import { useI18n } from '@/components/I18nProvider';
import LanguageSelector from '@/components/LanguageSelector';

export default function Navbar({
  variant = 'light',
}: {
  variant?: 'light' | 'dark';
}) {
  const isDark = variant === 'dark';
  const { user, loading, signOut } = useAuth();
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onClick = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', onClick);
    return () => document.removeEventListener('mousedown', onClick);
  }, [open]);

  return (
    <header
      className={`relative w-full ${
        isDark
          ? 'bg-transparent'
          : 'bg-white/80 backdrop-blur-md border-b border-slate-200'
      } sticky top-0 z-50`}
    >
      <nav className="max-w-7xl mx-auto flex items-center justify-between px-6 py-4">
        <Link href="/" className="flex items-center gap-2 group">
          <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-coral text-white font-bold text-lg shadow-sm group-hover:scale-105 transition-transform">
            W
          </span>
          <span
            className={`font-bold text-xl tracking-tight ${
              isDark ? 'text-white' : 'text-navy'
            }`}
          >
            WanderAI
          </span>
        </Link>

        <div className="flex items-center gap-2 sm:gap-3">
          <LanguageSelector dark={isDark} />

          {loading ? (
            <div
              className={`h-9 w-9 rounded-full ${
                isDark ? 'bg-white/10' : 'bg-slate-200'
              } animate-pulse`}
            />
          ) : user ? (
            <div className="relative" ref={menuRef}>
              <button
                onClick={() => setOpen((v) => !v)}
                className={`flex items-center gap-2 rounded-full pl-1.5 pr-3 py-1.5 transition-colors ${
                  isDark
                    ? 'bg-white/10 hover:bg-white/20 text-white border border-white/20'
                    : 'bg-white hover:bg-slate-50 border border-slate-200 text-navy'
                }`}
                aria-haspopup="menu"
                aria-expanded={open}
              >
                <span
                  className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-coral text-white font-bold text-sm"
                  aria-hidden
                >
                  {getInitials(user.name)}
                </span>
                <span className="text-sm font-medium hidden sm:inline">
                  {firstName(user.name)}
                </span>
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className={`transition-transform ${open ? 'rotate-180' : ''}`}
                >
                  <polyline points="6 9 12 15 18 9" />
                </svg>
              </button>
              {open && (
                <div
                  role="menu"
                  className="absolute right-0 mt-2 w-60 rounded-2xl bg-white border border-slate-200 shadow-xl overflow-hidden z-50"
                >
                  <div className="px-4 py-3 border-b border-slate-100">
                    <div className="text-sm font-semibold text-navy truncate">
                      {user.name}
                    </div>
                    <div className="text-xs text-slate-500 truncate">
                      {user.email}
                    </div>
                  </div>
                  <button
                    onClick={async () => {
                      setOpen(false);
                      await signOut();
                    }}
                    className="w-full text-left px-4 py-2.5 text-sm font-medium text-slategray hover:bg-slate-50 hover:text-navy transition-colors flex items-center gap-2"
                  >
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/>
                      <polyline points="16 17 21 12 16 7"/>
                      <line x1="21" y1="12" x2="9" y2="12"/>
                    </svg>
                    {t('nav.signOut')}
                  </button>
                </div>
              )}
            </div>
          ) : (
            <>
              <Link
                href="/sign-in"
                className={`hidden sm:inline-block text-sm font-medium px-3 py-2 rounded-lg transition-colors ${
                  isDark
                    ? 'text-white/80 hover:text-white'
                    : 'text-slategray hover:text-navy'
                }`}
              >
                {t('nav.signIn')}
              </Link>
              <Link
                href="/sign-up"
                className="inline-flex items-center justify-center rounded-full bg-coral px-4 sm:px-5 py-2 sm:py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-orange-600 hover:shadow-md transition-all"
              >
                {t('nav.signUp')}
              </Link>
            </>
          )}
        </div>
      </nav>
    </header>
  );
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 0) return '?';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

function firstName(name: string): string {
  return name.trim().split(/\s+/)[0] || name;
}
