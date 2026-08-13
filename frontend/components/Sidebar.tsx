'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ChevronDown, LayoutGrid, FolderKanban, X } from 'lucide-react';
import clsx from 'clsx';
import { Avatar } from './Avatar';
import { ProfileMenu } from './ProfileMenu';
import { useAuth } from '@/lib/auth-context';

const NAV_ITEMS = [
  { href: '/tasks', label: 'Tasks', icon: LayoutGrid },
  { href: '/projects', label: 'Projects', icon: FolderKanban },
];

export function Sidebar({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const pathname = usePathname();
  const { user } = useAuth();
  const [profileOpen, setProfileOpen] = useState(false);

  return (
    <>
      {/* mobile overlay */}
      {open && (
        <div
          className="fixed inset-0 z-30 bg-black/40 md:hidden"
          onClick={onClose}
        />
      )}

      <aside
        className={clsx(
          'fixed inset-y-0 left-0 z-40 flex w-64 shrink-0 flex-col border-r border-border bg-surface transition-transform duration-200 md:static md:translate-x-0',
          open ? 'translate-x-0' : '-translate-x-full',
        )}
      >
        <div className="relative flex items-center justify-between px-4 py-4">
          <button
            onClick={() => setProfileOpen((v) => !v)}
            className="flex flex-1 items-center gap-2 rounded-lg px-2 py-1.5 text-left hover:bg-surface-muted"
          >
            <Avatar name={user?.name ?? 'Dexter'} size={26} />
            <span className="flex-1 truncate text-sm font-semibold text-text-primary">
              Dexter
            </span>
            <ChevronDown className="h-4 w-4 text-text-muted" />
          </button>
          <button
            className="ml-1 rounded-md p-1.5 text-text-muted hover:bg-surface-muted md:hidden"
            onClick={onClose}
          >
            <X className="h-4 w-4" />
          </button>

          {profileOpen && <ProfileMenu onClose={() => setProfileOpen(false)} />}
        </div>

        <nav className="flex-1 overflow-y-auto px-3">
          <button className="flex w-full items-center justify-between rounded-md px-2 py-1.5 text-xs font-semibold uppercase tracking-wide text-text-muted hover:text-text-secondary">
            Workspace
            <ChevronDown className="h-3.5 w-3.5" />
          </button>

          <div className="mt-1 flex flex-col gap-0.5">
            {NAV_ITEMS.map((item) => {
              const active = pathname?.startsWith(item.href);
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={onClose}
                  className={clsx(
                    'flex items-center gap-2.5 rounded-md px-2.5 py-2 text-sm font-medium transition-colors',
                    active
                      ? 'bg-accent-50 text-accent-700 dark:bg-accent-500/15 dark:text-accent-100'
                      : 'text-text-secondary hover:bg-surface-muted',
                  )}
                >
                  <Icon className="h-4 w-4" />
                  {item.label}
                </Link>
              );
            })}
          </div>
        </nav>
      </aside>
    </>
  );
}
