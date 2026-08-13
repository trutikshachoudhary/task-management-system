'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { ChevronRight, Check, Sun, Palette, Settings, LogOut } from 'lucide-react';
import clsx from 'clsx';
import { Avatar } from './Avatar';
import { useAuth } from '@/lib/auth-context';
import { ACCENT_COLORS, AccentColor, useTheme } from '@/lib/theme-context';

export function ProfileMenu({ onClose }: { onClose: () => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const router = useRouter();
  const { user, logout } = useAuth();
  const { theme, setTheme, accent, setAccent } = useTheme();
  const [subMenu, setSubMenu] = useState<'theme' | 'color' | null>(null);

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) onClose();
    }
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, [onClose]);

  return (
    <div
      ref={ref}
      className="animate-fade-in absolute left-3 top-16 z-40 w-64 rounded-card border border-border bg-surface p-1.5 shadow-popover"
    >
      <div className="flex flex-col items-center gap-2 border-b border-border px-3 py-4">
        <Avatar name={user?.name} size={48} />
        <div className="text-center">
          <p className="text-sm font-semibold text-text-primary">
            {user?.name ?? 'Guest'}
          </p>
          <p className="text-xs text-text-muted">
            {user?.email ?? `${user?.name?.toLowerCase().replace(/\s+/g, '.')}@guest.local`}
          </p>
        </div>
      </div>

      <div className="flex flex-col py-1.5">
        <div
          className="relative"
          onMouseEnter={() => setSubMenu('theme')}
        >
          <button
            onClick={() => setSubMenu((v) => (v === 'theme' ? null : 'theme'))}
            className="flex w-full items-center justify-between rounded-md px-2.5 py-2 text-sm text-text-secondary hover:bg-surface-muted"
          >
            <span className="flex items-center gap-2.5">
              <Sun className="h-4 w-4" />
              Change Theme
            </span>
            <ChevronRight className="h-3.5 w-3.5 text-text-muted" />
          </button>
          {subMenu === 'theme' && (
            <div className="absolute left-full top-0 z-50 ml-1 w-36 rounded-card border border-border bg-surface p-1.5 shadow-popover">
              {(['light', 'dark'] as const).map((t) => (
                <button
                  key={t}
                  onClick={() => setTheme(t)}
                  className="flex w-full items-center justify-between rounded-md px-2 py-1.5 text-sm capitalize text-text-secondary hover:bg-surface-muted"
                >
                  {t}
                  {theme === t && <Check className="h-3.5 w-3.5 text-accent-500" />}
                </button>
              ))}
            </div>
          )}
        </div>

        <div
          className="relative"
          onMouseEnter={() => setSubMenu('color')}
        >
          <button
            onClick={() => setSubMenu((v) => (v === 'color' ? null : 'color'))}
            className="flex w-full items-center justify-between rounded-md px-2.5 py-2 text-sm text-text-secondary hover:bg-surface-muted"
          >
            <span className="flex items-center gap-2.5">
              <Palette className="h-4 w-4" style={{ color: ACCENT_COLORS.find((c) => c.value === accent)?.hex }} />
              Color Mode
            </span>
            <ChevronRight className="h-3.5 w-3.5 text-text-muted" />
          </button>
          {subMenu === 'color' && (
            <div className="absolute left-full top-0 z-50 ml-1 w-40 rounded-card border border-border bg-surface p-1.5 shadow-popover">
              {ACCENT_COLORS.map((c) => (
                <button
                  key={c.value}
                  onClick={() => setAccent(c.value)}
                  className="flex w-full items-center justify-between rounded-md px-2 py-1.5 text-sm text-text-secondary hover:bg-surface-muted"
                >
                  <span className="flex items-center gap-2">
                    <span
                      className="h-3 w-3 rounded-sm"
                      style={{ backgroundColor: c.hex }}
                    />
                    {c.label}
                  </span>
                  {accent === c.value && (
                    <Check className="h-3.5 w-3.5 text-accent-500" />
                  )}
                </button>
              ))}
            </div>
          )}
        </div>

        <button
          onClick={() => {
            onClose();
            router.push('/settings');
          }}
          className="flex w-full items-center gap-2.5 rounded-md px-2.5 py-2 text-sm text-text-secondary hover:bg-surface-muted"
        >
          <Settings className="h-4 w-4" />
          Settings
        </button>
      </div>

      <div className="border-t border-border pt-1.5">
        <button
          onClick={logout}
          className="flex w-full items-center gap-2.5 rounded-md px-2.5 py-2 text-sm text-priority-high hover:bg-surface-muted"
        >
          <LogOut className="h-4 w-4" />
          Log out
        </button>
      </div>
    </div>
  );
}
